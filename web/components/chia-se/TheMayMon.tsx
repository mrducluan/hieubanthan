"use client";
// CS-BAN — thẻ chia sẻ vẽ tại máy của từng môn (ba bản Hàn / Hoa). Mỗi hàm chỉ XẾP dữ kiện trang đã hiện thành nội dung thẻ + lời nhắn;
// không tính gì, không gọi máy chủ. Chữ viết bằng câu tiếng Anh trong `D()` → ba bản đọc lớp phủ `cau` (scripts/chu-ban.mjs).
// Luật riêng tư như thẻ bản Việt (docs/THE-CHIA-SE.md): không ngày sinh, không can chi NĂM sinh, không con giáp, không câu người dùng gõ.
import { NutTheMay } from "@/components/chia-se/NutTheMay";
import { D } from "@/components/khung/cau";
import type { TheMay } from "@/lib/the-may";

const moiChung = () => D("Scan to see your own — free");
const tenThe = (ten: string) => (ten ? D("{0}'s card", ten) : undefined);

export function TheMayTarot({ tenTraiBai, la, nghieng, nhanViec, className }: {
  tenTraiBai: string; la: { src: string; nguoc: boolean; ten: string }[]; nghieng?: "tien" | "dieu_kien" | "cho" | null; nhanViec?: string | null; className?: string;
}) {
  const cau = nghieng === "tien" ? D("The cards lean yes") : nghieng === "dieu_kien" ? D("Yes — if the conditions are met")
    : nghieng === "cho" ? D("The cards say: wait a little") : D("The cards I drew");
  const nhan = `${D("Tarot")} · ${tenTraiBai}`, moi = D("Scan and draw your own cards — free");
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: cau, dong: nhanViec ? [nhanViec] : [], hinh: { kieu: "la", ds: la }, moi, url });
  return <NutTheMay mon="tarot" className={className} nhanNut={D("Share my reading")} phuNut={D("A picture card for your story or chat — no question, no birth date")}
    tieuDe={D("My Tarot card to share")} tenTep="tarot.png" the={the}
    loiNhan={[
      { ma: "may.tarot.hoi", chu: D("I asked the Tarot one question and these cards came up. Ask yours — it takes a minute and it is free:") },
      { ma: "may.tarot.chon", chu: D("Stuck between two choices? I drew a few cards and it showed me what I was avoiding. Try it:") },
    ]} />;
}

export function TheMayQue({ hao, tenQue, tenBien, tenChuDe, className }: { hao: number[]; tenQue: string; tenBien?: string | null; tenChuDe?: string | null; className?: string }) {
  const nhan = tenChuDe ? `${D("I Ching")} · ${tenChuDe}` : D("I Ching"), td = D("The hexagram I cast"), moi = D("Scan and cast your own hexagram — free");
  const dong = tenBien ? [D("Changing into {0}", tenBien)] : [];
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, dong, hinh: { kieu: "que", hao, ten: tenQue }, moi, url });
  return <NutTheMay mon="kinh_dich" className={className} nho nhanNut={D("Share my hexagram")} tieuDe={D("My hexagram card to share")} tenTep="i-ching.png" the={the}
    loiNhan={[
      { ma: "may.que.ten", chu: D("I cast an I Ching hexagram about something on my mind and got {0}. Cast yours — free, no sign-up:", tenQue) },
      { ma: "may.que.quyet", chu: D("Have a decision to make? Six lines, one honest reading. Try casting a hexagram:") },
    ]} />;
}

export function TheMaySao({ matTroi, matTrang, moc, className }: { matTroi: string | null; matTrang: string | null; moc: string | null; className?: string }) {
  const ds = [matTroi && { lon: matTroi, nho: D("Sun") }, matTrang && { lon: matTrang, nho: D("Moon") }, moc && { lon: moc, nho: D("Rising") }].filter((x): x is { lon: string; nho: string } => Boolean(x));
  const td = ds.length >= 3 ? D("My Sun, Moon and Rising") : ds.length === 2 ? D("My Sun and Moon signs") : D("My Sun sign");
  const nhan = D("Western astrology"), moi = moiChung();
  if (!ds.length) return null;
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, hinh: { kieu: "chu", ds }, moi, url });
  return <NutTheMay mon="chiem_tinh" className={className} nho nhanNut={D("Share my signs")} tieuDe={D("My birth chart card to share")} tenTep="birth-chart.png" the={the}
    loiNhan={[
      { ma: "may.sao.ba", chu: D("My Sun, Moon and Rising signs in one card. What are yours? You only need your birth date and time:") },
      { ma: "may.sao.mot_phan", chu: D("Your Sun sign is only a third of the story. See your Moon and Rising too:") },
    ]} />;
}

export function TheMaySo({ so, tuKhoa, className }: { so: number | string; tuKhoa?: string | null; className?: string }) {
  const s = String(so), nhan = D("Numerology"), nho = D("Life Path number"), td = tuKhoa?.trim() || D("My Life Path number"), moi = D("Scan to find your number — 30 seconds");
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, hinh: { kieu: "so", so: s, nho }, moi, url });
  return <NutTheMay mon="than_so" className={className} nho nhanNut={D("Share my number")} tieuDe={D("My number card to share")} tenTep="numerology.png" the={the}
    loiNhan={[
      { ma: "may.so.khoe", chu: D("I am a Life Path {0}. Which number are you? It takes 30 seconds:", s) },
      { ma: "may.so.vap", chu: D("Ever wonder why you keep tripping over the same thing? Your Life Path number has a clue. Mine is {0}:", s) },
    ]} />;
}

export function TheMayBatTu({ can, amDuong, hanh, className }: { can: string; amDuong: string; hanh: string; className?: string }) {
  const nhan = D("Four Pillars"), td = D("My Day Master: {0} {1}", can, hanh), moi = moiChung();
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, hinh: { kieu: "chu", ds: [{ lon: D("{0} {1}", can, hanh), nho: `${D("Day Master")} · ${amDuong}` }] }, moi, url });
  return <NutTheMay mon="bat_tu" className={className} nho nhanNut={D("Share my Day Master")} tieuDe={D("My Four Pillars card to share")} tenTep="four-pillars.png" the={the}
    loiNhan={[
      { ma: "may.bt.nhat_chu", chu: D("In Four Pillars my Day Master is {0} {1}. Find yours — you only need your birth date:", can, hanh) },
      { ma: "may.bt.hanh", chu: D("Which of the five elements are you short on? I just checked mine. See yours:") },
    ]} />;
}

export function TheMayTuVi({ sao, className }: { /** Tên các chính tinh ở cung Mệnh (đã theo ngôn ngữ trang); rỗng = cung Mệnh không có chính tinh. */ sao: string[]; className?: string }) {
  const nhan = D("Zi Wei Dou Shu"), nho = D("Life Palace"), td = sao.length ? D("The stars in my Life Palace") : D("My Life Palace has no major star"), moi = moiChung();
  const ds = sao.length ? sao.slice(0, 3).map((lon) => ({ lon, nho })) : [{ lon: "—", nho }];
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, hinh: { kieu: "chu", ds }, moi, url });
  return <NutTheMay mon="tu_vi" className={className} nho nhanNut={D("Share my Life Palace stars")} tieuDe={D("My Zi Wei card to share")} tenTep="zi-wei.png" the={the}
    loiNhan={[
      { ma: "may.tv.sao", chu: D("These are the stars sitting in my Life Palace. Which ones are in yours? You need your birth date and hour:") },
      { ma: "may.tv.nam", chu: D("Curious what your chart says about the year ahead? I just looked at mine:") },
    ]} />;
}
