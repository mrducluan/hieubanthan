"use client";
// TCS-1 — "Chia sẻ thẻ điểm" sau khi xem "Xem lá số 2 người".
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { D } from "@/components/khung/cau";
import { CTA_CHIA_SE_EN, loiNhanTheEn } from "@/lib/chu/the-chia-se";
import { ghi } from "@/lib/do-luong";
import { postJson } from "@/lib/goi-api";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";
import { DongThuongMoi } from "@/components/chia-se/DongThuongMoi";
import { KhungTaoThe } from "@/components/chia-se/KhungTaoThe";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";

export function NutChiaSeHai({ yeuCau, diem, muc }: { yeuCau: Record<string, unknown>; diem?: number | null; muc?: string | null }) {
  const { ngonNgu, ma: maNn } = useNgonNgu();
  const en = ngonNgu === "en";
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));
  async function tao(tenBan: string) {
    const { ma, tu } = await postJson<{ ma: string; tu: string }>("/api/chia-se/hai", { ...yeuCau, ten_ban: tenBan }, en ? { "x-ngon-ngu": maNn } : {});
    const u = new URL(en ? `/en/card/hai/${ma}` : `/the/hai/${ma}`, window.location.origin);
    u.searchParams.set("tu", tu);
    if (maCuaToi) u.searchParams.set("gt", maCuaToi);
    return { ma, tu, link: u.toString() };
  }
  const cta = en ? CTA_CHIA_SE_EN.hai : CTA_CHIA_SE.hai;
  const langParam = en ? "&lang=en" : "";
  return (
    <KhungTaoThe moTestId="mo-chia-se-hai" nhanNut={cta.nhan} phuNut={cta.phu} nho
      tieuDe={en ? D("Two-chart compatibility card") : "Thẻ điểm hai người"} idTen="hai-ten-ban"
      nhanTen={en ? D("Your name on card (optional)") : "Tên bạn trên thẻ (không bắt buộc)"} taoTestId="tao-the-hai" tao={tao}
      daGui={(t) => ghi("share_created", { kind: "hai_nguoi", ma_moi: t.tu, co_ma: Boolean(maCuaToi) })}
      ghiChu={en
        ? <><span data-testid="hai-khong-ten-kia">The card never includes the other person's name.</span> It shows only your label, relationship type, reference score, and top three factors — never birth dates or ages. Expires in 90 days.</>
        : <><span data-testid="hai-khong-ten-kia">Thẻ không ghi tên người kia.</span> Thẻ chỉ có tên bạn gõ, quan hệ, điểm và ba mặt nổi bật — không có ngày sinh, không có con số nào suy ra được tuổi. Hết hạn sau 90 ngày.</>}
      bangGui={(t) => ({
        kind: "hai_nguoi", tieuDe: en ? D("Two-chart comparison") : "Xem lá số 2 người", testIdLink: "link-the-hai", testIdAnh: "tai-anh-the-hai",
        anh: `/og/hai?ma=${encodeURIComponent(t.ma)}${langParam}`,
        anhDoc: `/og/hai?ma=${encodeURIComponent(t.ma)}&khung=doc${langParam}`,
        tenTep: en ? "two-chart-compatibility.png" : "diem-hai-nguoi.png",
        onLuuAnh: () => ghi("share_created", { kind: "hai_nguoi_anh", ma_moi: t.tu, co_ma: false }),
        loiNhan: (en ? loiNhanTheEn : loiNhanThe)("hai", { diem, nhan: muc }),
      })}>
      <DongThuongMoi dangNhap={nguoiDung === undefined ? undefined : Boolean(nguoiDung)} />
    </KhungTaoThe>
  );
}
