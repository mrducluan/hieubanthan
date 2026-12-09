"use client";
// SAO-HH — "Chia sẻ" trên huy hiệu đã đạt (khâu MỜI).
import { useState } from "react";
import { Share2 } from "lucide-react";
import { HopGui } from "@/components/chia-se/HopChiaSe";
import { DongThuongMoi } from "@/components/chia-se/DongThuongMoi";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { DANH_MUC_HH_EN } from "@/lib/chu/tai-khoan";
import { CTA_CHIA_SE_EN, loiNhanTheEn, THE_HUY_HIEU_EN } from "@/lib/chu/the-chia-se";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";
import { ghi, maNgauNhien } from "@/lib/do-luong";
import { DANH_MUC, duongTheHuyHieu, THE_HUY_HIEU, type MaHuyHieu } from "@/lib/huy-hieu";
import { useMaCuaToi } from "@/lib/sao";
import { useNguoiDung } from "@/lib/tai-khoan";

export const maMoiHuyHieu = () => `hh.${maNgauNhien(10)}`;

export function NutChiaSeHuyHieu({ ma }: { ma: MaHuyHieu }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const nguoiDung = useNguoiDung();
  const maCuaToi = useMaCuaToi(Boolean(nguoiDung));
  const [mo, setMo] = useState(false);
  const [gui, setGui] = useState<{ url: string; tu: string } | null>(null);

  function chiaSe() {
    setMo(true);
    const m = gui?.tu ?? maMoiHuyHieu();
    if (!gui) ghi("share_created", { kind: "huy_hieu", ma_moi: m, co_ma: Boolean(maCuaToi) });
    const duong = en ? `/en/card/huy-hieu/${ma.replace(/_/g, "-")}` : duongTheHuyHieu(ma);
    const u = new URL(duong, window.location.origin);
    u.searchParams.set("tu", m);
    if (maCuaToi) u.searchParams.set("gt", maCuaToi);
    setGui({ url: u.toString(), tu: m });
  }

  const tenHh = en ? DANH_MUC_HH_EN[ma].ten : DANH_MUC[ma].ten;
  const moiHh = en ? THE_HUY_HIEU_EN[ma].moi : THE_HUY_HIEU[ma].moi;
  const langParam = en ? "&lang=en" : "";
  return (
    <div className="mt-2">
      <button type="button" onClick={chiaSe} data-testid={`chia-se-hh-${ma}`}
        className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-gold hover:underline">
        <Share2 className="size-3.5" aria-hidden /> {en ? CTA_CHIA_SE_EN.huy_hieu.nhan : CTA_CHIA_SE.huy_hieu.nhan}
      </button>
      <HopGui mo={mo} onMoChange={setMo} tieuDeHop={en ? `Badge: “${tenHh}”` : `Huy hiệu “${tenHh}”`}
        gui={gui && {
          kind: "huy_hieu", url: gui.url, tu: gui.tu, tieuDe: en ? `Badge: “${tenHh}”` : `Huy hiệu “${tenHh}”`,
          anh: `/og/huy-hieu?ma=${ma}&tu=${gui.tu}${langParam}`,
          anhDoc: `/og/huy-hieu?ma=${ma}&tu=${gui.tu}&khung=doc${langParam}`,
          tenTep: en ? `badge-${ma.replace(/_/g, "-")}.png` : `huy-hieu-${ma.replace(/_/g, "-")}.png`, testIdAnh: `tai-anh-hh-${ma}`,
          onLuuAnh: () => ghi("share_created", { kind: "huy_hieu_anh", ma_moi: gui.tu, co_ma: false }),
          loiNhan: (en ? loiNhanTheEn : loiNhanThe)("huy_hieu", { ten: tenHh, moi: moiHh }),
        }}>
        <DongThuongMoi dangNhap={nguoiDung === undefined ? undefined : Boolean(nguoiDung)} />
      </HopGui>
    </div>
  );
}
