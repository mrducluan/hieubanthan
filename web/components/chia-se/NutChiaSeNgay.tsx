"use client";
// NHIP-1 — chia sẻ thẻ "Hôm nay {tên} là Ngày cá nhân N — còn bạn?".
import { useState } from "react";
import { useChuChung } from "@/components/cms/ChuChung";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { CTA_CHIA_SE_EN, loiNhanTheEn } from "@/lib/chu/the-chia-se";
import { postJson } from "@/lib/goi-api";
import { hoTenList, tenGoi, type HoSo } from "@/lib/hoso";
import { ghi, maNgauNhien } from "@/lib/do-luong";
import { docQuyUocDD } from "@/lib/quy-uoc-dd";
import { HopGui, NutRuBan } from "@/components/chia-se/HopChiaSe";
import { CTA_CHIA_SE, loiNhanThe } from "@/lib/loi-nhan-chia-se";

export const maMoiNgay = () => `hn.${maNgauNhien(10)}`;

export async function taoLinkNgay(hoSo: HoSo, tu = maMoiNgay(), en = false): Promise<{ url: string; ma: string | null; tu: string }> {
  const u = new URL(en ? "/en/today" : "/hom-nay", window.location.origin);
  u.searchParams.set("tu", tu);
  let ma: string | null = null;
  try {
    ({ ma } = await postJson<{ ma: string }>("/api/chia-se/ngay", { ten_hien_thi: tenGoi(hoSo), ho_ten: hoTenList(hoSo), ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam,
      quy_uoc_duong_doi: docQuyUocDD() }, en ? { "x-ngon-ngu": "en" } : {}));
    u.searchParams.set("the", ma);
  } catch { /* không có ảnh vẫn chia sẻ được */ }
  return { url: u.toString(), ma, tu };
}

export function NutChiaSeNgay({ hoSo, soNgay, chuDe, className = "", nho = false, kind = "the_ngay", testId = "chia-se-the-ngay" }: {
  hoSo: HoSo; soNgay: number; chuDe?: string; className?: string; nho?: boolean; kind?: "the_ngay" | "hom_nay"; testId?: string;
}) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const [mo, setMo] = useState(false);
  const [dang, setDang] = useState(false);
  const [gui, setGui] = useState<{ url: string; ma: string | null; tu: string } | null>(null);
  const c = useChuChung();
  const cta = en ? CTA_CHIA_SE_EN.ngay : CTA_CHIA_SE.ngay;

  async function chiaSe() {
    setMo(true);
    if (gui) return;
    setDang(true);
    try {
      const tu = maMoiNgay();
      ghi("share_created", { kind, ma_moi: tu });
      setGui(await taoLinkNgay(hoSo, tu, en));
    } finally {
      setDang(false);
    }
  }

  const langParam = en ? "&lang=en" : "";
  return (
    <div className={className}>
      <NutRuBan nhan={c("chia_se.the_ngay")} phu={cta.phu} nho={nho} dang={dang} onClick={() => void chiaSe()} testId={testId} />
      <HopGui mo={mo} onMoChange={setMo} tieuDeHop={en ? "Share today's card" : "Gửi thẻ hôm nay"} dang={dang}
        gui={gui && {
          kind, url: gui.url, tu: gui.tu, tieuDe: en ? "Your Today" : "Hôm nay của bạn",
          anh: gui.ma ? `/og/ngay?ma=${encodeURIComponent(gui.ma)}&tu=${gui.tu}${langParam}` : null,
          anhDoc: gui.ma ? `/og/ngay?ma=${encodeURIComponent(gui.ma)}&khung=doc&tu=${gui.tu}${langParam}` : null,
          tenTep: en ? "my-today-card.png" : "hom-nay-cua-toi.png", testIdAnh: "tai-anh-the-ngay",
          loiNhan: (en ? loiNhanTheEn : loiNhanThe)("ngay", { so: soNgay, tuKhoa: chuDe }),
        }} />
    </div>
  );
}
