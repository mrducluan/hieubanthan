"use client";
// Thẻ xông đất theo năm (khâu MỜI, mùa Tết).
import { useState } from "react";
import { useChuChung } from "@/components/cms/ChuChung";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { CTA_CHIA_SE_EN, loiNhanTheEn } from "@/lib/chu/the-chia-se";
import { ghi, maNgauNhien } from "@/lib/do-luong";
import { duongXongDatNam } from "@/lib/tuoi-dan-gian";
import { HopGui, NutRuBan } from "@/components/chia-se/HopChiaSe";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";

export const maMoiXongDat = () => `xd.${maNgauNhien(10)}`;

export function NutChiaSeXongDat({ nam, canChi, className = "", nho = false }: {
  nam: number; canChi?: string; className?: string; nho?: boolean;
}) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const d = useDuong();
  const [mo, setMo] = useState(false);
  const [gui, setGui] = useState<{ url: string; tu: string } | null>(null);
  const c = useChuChung();

  function chiaSe() {
    setMo(true);
    if (gui) return;
    const ma = maMoiXongDat();
    ghi("share_created", { kind: "xong_dat", ma_moi: ma });
    const u = new URL(d(duongXongDatNam(nam)), window.location.origin);
    u.searchParams.set("tu", ma);
    setGui({ url: u.toString(), tu: ma });
  }

  const langParam = en ? "&lang=en" : "";
  return (
    <div className={className}>
      <NutRuBan nhan={c("chia_se.xong_dat")} phu={en ? CTA_CHIA_SE_EN.xong_dat.phu : CTA_CHIA_SE.xong_dat.phu} nho={nho} onClick={chiaSe} testId="chia-se-xong-dat" />
      <HopGui mo={mo} onMoChange={setMo} tieuDeHop={en ? `Lunar New Year ${nam} first-footer` : `Tuổi xông đất Tết ${nam}`}
        gui={gui && {
          kind: "xong_dat", url: gui.url, tu: gui.tu, tieuDe: en ? `Lunar New Year ${nam} first-footer` : `Tuổi xông đất Tết ${nam}`,
          anh: `/og/xong-dat?nam=${nam}&tu=${gui.tu}${langParam}`,
          anhDoc: `/og/xong-dat?nam=${nam}&tu=${gui.tu}&khung=doc${langParam}`,
          tenTep: en ? `first-footer-${nam}.png` : `tuoi-xong-dat-tet-${nam}.png`, testIdAnh: "tai-anh-xong-dat",
          loiNhan: (en ? loiNhanTheEn : loiNhanThe)("xong_dat", { nam, canChi }),
        }} />
    </div>
  );
}
