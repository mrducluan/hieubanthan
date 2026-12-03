// POST /api/chia-se/cua-hang — CN-BV: mã có KÝ cho thẻ "Sơ đồ cửa hàng". Máy chủ tự gọi engine đọc lại MỘT mặt bằng
// (client không tự khai khu / mức được) rồi ký: mã CHỈ mang tên mặt bằng, hướng cửa (8 hướng), loại hình, năm sao năm,
// ≤ 6 khu [khu, phương, mức] và phương Thành Môn. Ngày sinh chủ, độ la bàn, năm xây, kích thước chỉ đi qua lượt gọi để engine
// tính — không ghi vào mã, không lưu.
import { NextResponse } from "next/server";
import { z } from "zod";
import { dauNguoiGoi, goiEngineDaKiem } from "@/lib/proxy";
import { CUNG_9, HUONG_8, KHU_THE, kyMaCuaHang, LOAI_HINH_THE, MUC_THE, tuTuMa } from "@/lib/ma-moi";
import { traLoiChiaSe } from "@/lib/loi-chia-se";

const Input = z.object({
  ten_hien_thi: z.string().trim().max(24).default(""),
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gioi_tinh: z.enum(["nam", "nu"]).default("nam"),
  mat_bang: z.object({
    ten_diem: z.string().trim().max(80).default(""),
    loai_hinh: z.enum(LOAI_HINH_THE).default("cua_hang"),
    do_huong: z.number().min(0).lt(360),
    nam_xay: z.number().int().min(1864).max(2043).nullable().optional(),
    rong: z.number().min(1).max(200).optional(),
    sau: z.number().min(1).max(300).optional(),
  }).strict(),
}).strict();

const KetQua = z.object({
  chon_dia_diem_cua_hang: z.object({
    so_sanh_mat_bang: z.array(z.object({
      nam_xem: z.number().int().optional(),
      so_do: z.array(z.object({ phuong_ma: z.string(), cua: z.boolean(), thanh_mon: z.boolean().optional() }).passthrough()).optional(),
      danh_sach_khu_vuc: z.array(z.object({ ma: z.string(), phuong_ma: z.string().optional(), muc: z.string().nullable().optional() }).passthrough()),
    }).passthrough()).min(1),
  }).passthrough(),
}).passthrough();

const trong = <T extends readonly string[]>(ds: T, v: string | null | undefined): T[number] | null =>
  v != null && (ds as readonly string[]).includes(v) ? (v as T[number]) : null;
const mucThe = (m: string | null | undefined) => trong(MUC_THE, m === "can_chu_y" ? "can_chu_dong" : m);

export async function POST(req: Request): Promise<NextResponse> {
  const p = Input.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Đầu vào không hợp lệ" }, { status: 422 });
  const { ten_hien_thi, ngay_sinh, gioi_tinh, mat_bang } = p.data;
  const nam = Number(ngay_sinh.slice(0, 4));
  if (nam < 1930 || nam > 2025) return NextResponse.json({ error: "Ngày sinh không hợp lệ" }, { status: 422 });
  const r = await goiEngineDaKiem({ ngay_sinh, gioi_tinh, mat_bang_ung_vien: [mat_bang] }, "/v1/doanh-chu/cam-nang-kinh-doanh", dauNguoiGoi(req));
  if (!r.ok) return r.res;
  const kq = KetQua.safeParse(r.body);
  const mb = kq.success ? kq.data.chon_dia_diem_cua_hang.so_sanh_mat_bang[0] : null;
  const cua = mb?.so_do?.find((o) => o.cua);
  const h = trong(HUONG_8, cua?.phuong_ma);
  if (!mb || !h) return NextResponse.json({ error: "Thẻ cần sơ đồ mặt bằng — lập sơ đồ rồi thử lại." }, { status: 422 });
  const khu = mb.danh_sach_khu_vuc
    .flatMap((k) => (k.phuong_ma ?? "").split(", ").map((ph) => [trong(KHU_THE, k.ma), trong(CUNG_9, ph),
      k.ma === "khu_tinh" ? "can_chu_dong" as const : mucThe(k.muc)] as const))   // khu giữ yên luôn tô "cần lưu ý"
    .filter((x): x is [(typeof KHU_THE)[number], (typeof CUNG_9)[number], (typeof MUC_THE)[number] | null] => x[0] != null && x[1] != null)
    .slice(0, 6);
  const tm = trong(HUONG_8, mb.so_do?.find((o) => o.thanh_mon)?.phuong_ma);
  try {
    const ma = kyMaCuaHang({
      t: ten_hien_thi || mat_bang.ten_diem.slice(0, 24), h, l: mat_bang.loai_hinh,
      n: mb.nam_xem ?? new Date().getUTCFullYear(), k: khu, m: tm,
    });
    return NextResponse.json({ ma, tu: tuTuMa("ch", ma) });
  } catch (e) {
    return traLoiChiaSe(e, "cua_hang");
  }
}
