"use client";
// UI-PT2 P7 — "Chia sẻ thẻ nhà" dưới bài đọc "Nhà của bạn".
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { CTA_CHIA_SE_EN, loiNhanTheEn } from "@/lib/chu/the-chia-se";
import { ghi } from "@/lib/do-luong";
import { postJson } from "@/lib/goi-api";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";
import { DongThuongMoi } from "@/components/chia-se/DongThuongMoi";
import { KhungTaoThe } from "@/components/chia-se/KhungTaoThe";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";

export function NutChiaSeNha({ yeuCau, loaiNha, huong }: { yeuCau: Record<string, unknown>; loaiNha?: string | null; huong?: string | null }) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const en = ngonNgu === "en";
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));
  async function tao(ten: string) {
    const { ma, tu } = await postJson<{ ma: string; tu: string }>("/api/chia-se/nha", { ...yeuCau, ten_hien_thi: ten, ...(loaiNha ? { loai_nha_the: loaiNha } : {}) }, en ? { "x-ngon-ngu": maNn } : {});
    const u = new URL(en ? `/en/card/nha/${ma}` : `/the/nha/${ma}`, window.location.origin);
    u.searchParams.set("tu", tu);
    if (maCuaToi) u.searchParams.set("gt", maCuaToi);
    return { ma, tu, link: u.toString() };
  }
  const cta = en ? CTA_CHIA_SE_EN.nha : CTA_CHIA_SE.nha;
  const langParam = en ? "&lang=en" : "";
  return (
    <KhungTaoThe moTestId="mo-chia-se-nha" nhanNut={cta.nhan} phuNut={cta.phu} nho
      tieuDe={en ? "“Your home” card" : "Thẻ “Nhà của bạn”"} idTen="nha-ten"
      nhanTen={en ? "Name on card (optional)" : "Tên trên thẻ (không bắt buộc)"} taoTestId="tao-the-nha" tao={tao}
      daGui={(t) => ghi("share_created", { kind: "nha", ma_moi: t.tu })}
      ghiChu={en
        ? "Shows only the label you enter, home facing direction (1 of 8 sectors), home type, and room ratings — never your address, coordinates, birth year, or build year. Expires in 90 days."
        : "Thẻ chỉ có tên bạn gõ, hướng nhà (một trong 8 hướng), loại nhà, mức từng phòng — không địa chỉ, không toạ độ, không năm sinh, không năm xây. Hết hạn sau 90 ngày."}
      bangGui={(t) => ({
        kind: "nha", tieuDe: en ? "Your home" : "Nhà của bạn", testIdLink: "link-the-nha", testIdAnh: "tai-anh-the-nha",
        anh: `/og/nha?ma=${encodeURIComponent(t.ma)}${langParam}`,
        anhDoc: `/og/nha?ma=${encodeURIComponent(t.ma)}&khung=doc${langParam}`,
        tenTep: en ? "your-home-layout.png" : "nha-cua-ban.png",
        onLuuAnh: () => ghi("share_created", { kind: "nha_anh", ma_moi: t.tu }),
        loiNhan: (en ? loiNhanTheEn : loiNhanThe)("nha", { ten: huong }),
      })}>
      <DongThuongMoi dangNhap={nguoiDung === undefined ? undefined : Boolean(nguoiDung)} />
    </KhungTaoThe>
  );
}
