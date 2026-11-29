// POST /api/thanh-toan/tao-don {goi} — tạo đơn nạp Sao. Số tiền + Sao do hàm SQL tao_don_nap lấy từ bảng goi_sao
// (KHÔNG tin trình duyệt). Pay2S: tạo link thanh toán (trang Pay2S có mã VietQR, quét bằng app ngân hàng) rồi trả checkoutUrl.
// SAO-HV (0028): {loai: "hoi_vien", hang?: "thuong" | "chuyen_gia"} → đơn hội viên qua tao_don_hoi_vien (giá — kể cả giá
// nâng hạng — tính ở máy chủ); cùng luồng QR / cổng giả, kết quả về /nap-sao/ket-qua rồi trang kết quả đưa về /tai-khoan.
import { NextResponse } from "next/server";
import { z } from "zod";
import { congDangBat, khachDichVu, khachNguoiMua } from "@/lib/thanh-toan/cong";
import { cauHinhPay2s, maPay2s, taoLink } from "@/lib/thanh-toan/pay2s";
import { siteUrl } from "@/lib/seo";
import { ghiMetaDon } from "@/lib/meta-capi";
import { ghiGoogleDon } from "@/lib/google-offline";
import { thongTinChuyenKhoan } from "@/lib/thanh-toan/chuyen-khoan";

const Vao = z.union([
  z.object({ goi: z.string().regex(/^[a-z0-9_]{2,30}$/) }),
  z.object({ loai: z.literal("hoi_vien"), hang: z.enum(["thuong", "chuyen_gia"]).default("thuong") }),
]);

const LOI: Record<string, [string, number]> = {
  goi_khong_hop_le: ["Gói này không còn bán cho tài khoản của bạn (gói Lần đầu chỉ dành cho lần nạp đầu). Bạn chọn gói khác giúp nhé.", 422],
  cong_khong_hop_le: ["Cổng thanh toán chưa sẵn sàng.", 503],
  qua_nhieu_don: ["Bạn đang có nhiều đơn chờ thanh toán. Hoàn tất hoặc chờ 15 phút rồi thử lại.", 429],
  chua_mo: ["Hạng hội viên này chưa mở bán.", 503],
  da_la_hoi_vien: ["Bạn đang là hội viên. Gia hạn được khi còn 30 ngày trở xuống.", 409],
  ha_hang_khi_het_han: ["Bạn đang ở hạng Chuyên gia. Muốn chuyển về hạng thường thì mua sau khi hết hạn.", 409],
  hang_khong_hop_le: ["Hạng hội viên không hợp lệ.", 422],
};

export async function POST(req: Request) {
  const cong = congDangBat();
  if (!cong) return NextResponse.json({ error: "Nạp Sao chưa mở." }, { status: 503 });
  const tho: unknown = await req.json().catch(() => null);
  // META-CAPI: trình duyệt báo người mua chưa tắt cookie đo lường → được ghi mã khớp cho API chuyển đổi Meta.
  const dongYMeta = typeof tho === "object" && tho !== null && (tho as { meta?: unknown }).meta === true;
  const vao = Vao.safeParse(tho);
  if (!vao.success) return NextResponse.json({ error: "Đầu vào không hợp lệ" }, { status: 422 });
  const nm = await khachNguoiMua(req);
  if (!nm) return NextResponse.json({ error: "Hãy đăng nhập để nạp Sao.", can: "dang_nhap" }, { status: 401 });

  const v = vao.data;
  const hoiVien = "loai" in v;
  const { data, error } = "loai" in v
    ? await nm.sb.rpc("tao_don_hoi_vien", { p_cong: cong, p_hang: v.hang })
    : await nm.sb.rpc("tao_don_nap", { p_goi: v.goi, p_cong: cong });
  if (error) return NextResponse.json({ error: "Chưa tạo được đơn, thử lại sau ít phút." }, { status: 502 });
  const d = data as { ket_qua: string; ma_don: number; so_tien: number; sao: number; ten_goi: string; het_han: string; gia_han?: boolean;
    hang?: string; nang_hang?: boolean };
  if (d.ket_qua !== "da_tao") {
    const [msg, st] = LOI[d.ket_qua] ?? ["Chưa tạo được đơn.", 400];
    return NextResponse.json({ error: msg }, { status: st });
  }

  await ghiMetaDon(khachDichVu(), d.ma_don, req, dongYMeta);
  // QC-G: mã lượt bấm quảng cáo Google (gclid…) — trình duyệt chỉ gửi khi người mua chưa tắt cookie đo lường (cùng cờ meta).
  await ghiGoogleDon(khachDichVu(), d.ma_don, (tho as { google?: unknown } | null)?.google as never, dongYMeta);
  const ketQua = `${siteUrl()}/nap-sao/ket-qua?ma=${d.ma_don}`;
  const loai = hoiVien ? "hoi_vien" : "sao";
  // NAP-QR: thông tin để hộp nạp tự hiện mã VietQR ngay trong site (trình duyệt cũ vẫn dùng checkoutUrl).
  const chuyen_khoan = thongTinChuyenKhoan({ ...d, loai }, cong);
  if (cong === "gia") {
    return NextResponse.json({ ma_don: d.ma_don, so_tien: d.so_tien, sao: d.sao, cong, loai, hang: d.hang, nang_hang: d.nang_hang,
      checkoutUrl: `/nap-sao/gia?ma=${d.ma_don}`, chuyen_khoan });
  }
  const c = cauHinhPay2s()!;
  try {
    const ma = maPay2s(d.ma_don);
    const link = await taoLink(c, {
      orderId: ma, orderInfo: ma, amount: d.so_tien,
      tenDon: hoiVien ? `Hiểu Bản Thân · ${d.ten_goi} · 365 ngày` : `Hiểu Bản Thân · Gói ${d.ten_goi} · ${d.sao} Sao`,
      redirectUrl: ketQua, ipnUrl: `${siteUrl()}/api/thanh-toan/webhook/pay2s`,
    });
    await khachDichVu()?.rpc("gan_link_don", { p_ma_don: d.ma_don, p_link_id: ma });
    return NextResponse.json({ ma_don: d.ma_don, so_tien: d.so_tien, sao: d.sao, cong, loai, hang: d.hang, nang_hang: d.nang_hang,
      checkoutUrl: link.payUrl, chuyen_khoan });
  } catch {
    await nm.sb.rpc("huy_don_nap", { p_ma_don: d.ma_don });
    return NextResponse.json({ error: "Cổng thanh toán đang bận, thử lại sau ít phút." }, { status: 502 });
  }
}
