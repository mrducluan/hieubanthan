"use client";
// CN-BV — "Gửi sơ đồ cho thợ, người góp vốn" dưới sơ đồ mỗi mặt bằng.
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { CTA_CHIA_SE_EN, loiNhanTheEn } from "@/lib/chu/the-chia-se";
import { ghi } from "@/lib/do-luong";
import { postJson } from "@/lib/goi-api";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";
import { KhungTaoThe } from "@/components/chia-se/KhungTaoThe";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";

export function NutChiaSeCuaHang({ yeuCau, huong, tenMacDinh }: {
  yeuCau: { ngay_sinh: string; gioi_tinh: string; mat_bang: Record<string, unknown> }; huong?: string | null; tenMacDinh?: string;
}) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const en = ngonNgu === "en";
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));

  async function tao(ten: string) {
    const { ma, tu } = await postJson<{ ma: string; tu: string }>("/api/chia-se/cua-hang", { ...yeuCau, ten_hien_thi: ten || tenMacDinh || "" }, en ? { "x-ngon-ngu": maNn } : {});
    const u = new URL(en ? `/en/card/cua-hang/${ma}` : `/the/cua-hang/${ma}`, window.location.origin);
    u.searchParams.set("tu", tu);
    if (maCuaToi) u.searchParams.set("gt", maCuaToi);
    return { ma, tu, link: u.toString() };
  }
  const cta = en ? CTA_CHIA_SE_EN.cua_hang : CTA_CHIA_SE.cua_hang;
  const langParam = en ? "&lang=en" : "";
  return (
    <KhungTaoThe moTestId="mo-chia-se-cua-hang" nhanNut={cta.nhan} phuNut={cta.phu} nho
      tieuDe={en ? "“Storefront layout” card" : "Thẻ “Sơ đồ cửa hàng”"} idTen="cua-hang-ten"
      nhanTen={en ? "Name on card (optional)" : "Tên trên thẻ (không bắt buộc)"} taoTestId="tao-the-cua-hang" tao={tao}
      daGui={(t) => ghi("share_created", { kind: "cua_hang", ma_moi: t.tu })}
      ghiChu={en
        ? "Shows only the label you enter, entrance facing direction (1 of 8 compass sectors), business type, cashier/owner desk placement, and annual quiet zone — never your address, build year, or birth date. Expires in 90 days."
        : "Thẻ chỉ có tên bạn gõ, hướng cửa (một trong 8 hướng), loại hình, chỗ đặt quầy, chỗ ngồi và khu giữ yên năm nay — không địa chỉ, không năm xây, không ngày sinh. Hết hạn sau 90 ngày."}
      bangGui={(t) => ({
        kind: "cua_hang", tieuDe: en ? "Storefront layout" : "Sơ đồ cửa hàng", testIdLink: "link-the-cua-hang", testIdAnh: "tai-anh-the-cua-hang",
        anh: `/og/cua-hang?ma=${encodeURIComponent(t.ma)}${langParam}`,
        anhDoc: `/og/cua-hang?ma=${encodeURIComponent(t.ma)}&khung=doc${langParam}`,
        tenTep: en ? "storefront-layout.png" : "so-do-cua-hang.png",
        onLuuAnh: () => ghi("share_created", { kind: "cua_hang_anh", ma_moi: t.tu }),
        loiNhan: (en ? loiNhanTheEn : loiNhanThe)("cua_hang", { ten: huong }),
      })} />
  );
}
