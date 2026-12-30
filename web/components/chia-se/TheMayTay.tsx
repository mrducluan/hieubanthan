"use client";
// CS-BAN2 — thẻ vẽ tại máy của Chỉ tay (ba bản Hàn / Hoa): hình khắc trong sách mà người đọc chọn là giống tay mình, hoặc tên đường / dáng tay
// đã chọn. Không ảnh bàn tay, không số đo, không lời luận; hình vân nhóm C (lời sách nặng) không lên thẻ.
import { NutTheMay } from "@/components/chia-se/NutTheMay";
import { D, keNgang } from "@/components/khung/cau";
import type { TheMay } from "@/lib/the-may";

const tenThe = (ten: string) => (ten ? D("{0}'s card", ten) : undefined);

export function TheMayTay({ van = [], net = [], dang, className }: { van?: { src: string; ten: string }[]; /** Tên các nét đã chọn. */ net?: string[]; /** Dáng tay (chỉ tay phương Tây). */ dang?: string | null; className?: string }) {
  if (!van.length && !net.length && !dang) return null;
  const nhan = D("Palm reading"), moi = D("Scan and compare your own hand — free");
  const td = van.length ? D("The old woodcuts that match my palm") : dang ? D("My hand type") : D("What I found in my palm");
  const hinh: TheMay["hinh"] = van.length ? { kieu: "la", ds: van.slice(0, 3), tiLe: 4 / 3 } : dang ? { kieu: "chu", ds: [{ lon: dang, nho: nhan }] } : { kieu: "loi", chu: keNgang(net.slice(0, 6)) };
  const dong = (van.length || dang) && net.length ? [keNgang(net.slice(0, 4))] : [];
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, dong, hinh, moi, url });
  return <NutTheMay mon="chi_tay" className={className} nhanNut={D("Share my palm card")} phuNut={D("No photo of your hand on it")} tieuDe={D("My palm card to share")} tenTep="palm.png" the={the}
    loiNhan={[
      { ma: "may.ct.van", chu: D("I compared my palm with drawings from an old book and found a match. Open your hand and try it:") },
      { ma: "may.ct.duong", chu: D("Which lines do you have in your palm? Compare them with me:") },
    ]} />;
}
