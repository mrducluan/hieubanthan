"use client";
// CN-BV — "Gửi sơ đồ cho thợ, người góp vốn" dưới sơ đồ mỗi mặt bằng: máy chủ đọc lại qua engine rồi ký mã
// (lib/ma-moi.ts kyMaCuaHang — chỉ tên mặt bằng, hướng cửa 8, loại hình, năm, ≤ 6 khu, Thành Môn; KHÔNG địa chỉ / độ la bàn /
// năm xây / ngày sinh). Link /the/cua-hang/<mã>?tu=ch.<…>; ảnh /og/cua-hang có mã QR + hieuban.com.
import { ghi } from "@/lib/do-luong";
import { postJson } from "@/lib/goi-api";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";
import { KhungTaoThe } from "@/components/chia-se/KhungTaoThe";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";

export function NutChiaSeCuaHang({ yeuCau, huong, tenMacDinh }: {
  yeuCau: { ngay_sinh: string; gioi_tinh: string; mat_bang: Record<string, unknown> }; huong?: string | null; tenMacDinh?: string;
}) {
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));
  async function tao(ten: string) {
    const { ma, tu } = await postJson<{ ma: string; tu: string }>("/api/chia-se/cua-hang", { ...yeuCau, ten_hien_thi: ten || tenMacDinh || "" });
    const u = new URL(`/the/cua-hang/${ma}`, window.location.origin);
    u.searchParams.set("tu", tu);
    if (maCuaToi) u.searchParams.set("gt", maCuaToi);
    return { ma, tu, link: u.toString() };
  }
  return (
    <KhungTaoThe moTestId="mo-chia-se-cua-hang" nhanNut={CTA_CHIA_SE.cua_hang.nhan} phuNut={CTA_CHIA_SE.cua_hang.phu} nho
      tieuDe="Thẻ “Sơ đồ cửa hàng”" idTen="cua-hang-ten" nhanTen="Tên trên thẻ (không bắt buộc)" taoTestId="tao-the-cua-hang" tao={tao}
      daGui={(t) => ghi("share_created", { kind: "cua_hang", ma_moi: t.tu })}
      ghiChu="Thẻ chỉ có tên bạn gõ, hướng cửa (một trong 8 hướng), loại hình, chỗ đặt quầy, chỗ ngồi và khu giữ yên năm nay — không địa chỉ, không năm xây, không ngày sinh. Hết hạn sau 90 ngày."
      bangGui={(t) => ({
        kind: "cua_hang", tieuDe: "Sơ đồ cửa hàng", testIdLink: "link-the-cua-hang", testIdAnh: "tai-anh-the-cua-hang",
        anh: `/og/cua-hang?ma=${encodeURIComponent(t.ma)}`, anhDoc: `/og/cua-hang?ma=${encodeURIComponent(t.ma)}&khung=doc`, tenTep: "so-do-cua-hang.png",
        onLuuAnh: () => ghi("share_created", { kind: "cua_hang_anh", ma_moi: t.tu }),
        loiNhan: loiNhanThe("cua_hang", { ten: huong }),
      })} />
  );
}
