"use client";
// UI-5 — bài đọc theo chương của bản dùng kho lời riêng: cùng hình với khung báo cáo bản Việt / Anh (chương gập, hộp màu theo loại, cột mục lục dính
// ở màn rộng) nhưng không có phần Sao, kiểm chứng, lưu bài. Mọi chương nằm sẵn trong trang; chương đầu mở sẵn.
import { useState, type ReactNode } from "react";
import { CalendarClock, ChevronDown, Eye, Lightbulb, Sprout, Star, type LucideIcon } from "lucide-react";
import Lien from "@/components/khung/Lien";
import type { ChuKetQua } from "@/lib/ban/kieu";
import { cn } from "@/lib/utils";

export type LoaiHopBan = "cot_loi" | "diem_manh" | "luu_y" | "loi_khuyen" | "thoi_diem";
export interface HopBan { loai: LoaiHopBan; nhan?: string; tieu_de?: string; loi?: string | null; ds?: string[] }
export interface MucBan { ten?: string; phu?: string | null; dan?: (string | null | undefined)[]; hop?: HopBan[]; lien?: { href: string; ten: string } }
export interface ChuongBan { ma: string; ten: string; tom?: string | null; muc: MucBan[]; nhac?: string | null }
const ICON: Record<LoaiHopBan, LucideIcon> = { cot_loi: Star, diem_manh: Sprout, luu_y: Eye, loi_khuyen: Lightbulb, thoi_diem: CalendarClock };

/** Ba hộp quen thuộc của mọi mục: điểm mạnh · cần lưu ý · việc nên thử. */
export const baHop = (hay?: string | null, luu?: string | null, viec?: string | null): HopBan[] =>
  ([["diem_manh", hay], ["luu_y", luu], ["loi_khuyen", viec]] as const).filter(([, l]) => l).map(([loai, loi]) => ({ loai, loi }));

export function Hop({ h, chu }: { h: HopBan; chu: ChuKetQua }) {
  const I = ICON[h.loai], nhan = h.nhan ?? { diem_manh: chu.hay, luu_y: chu.luu, loi_khuyen: chu.viec, thoi_diem: chu.thoiDiem, cot_loi: "" }[h.loai];
  return (
    <section data-loai={h.loai} className="hop-nb flex flex-col rounded-2xl p-4">
      {nhan && <p className="hop-nhan flex items-center gap-1.5 text-[0.8rem] font-semibold"><I className="hop-icon size-3.5" aria-hidden />{nhan}</p>}
      {h.tieu_de && <h4 className="mt-1 font-sans text-[1.02rem] font-semibold leading-snug text-fg">{h.tieu_de}</h4>}
      {h.loi && <p className="mt-1.5 text-[0.97rem] leading-relaxed text-fg">{h.loi}</p>}
      {!!h.ds?.length && <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[0.97rem] leading-relaxed text-fg">{h.ds.map((d) => <li key={d}>{d}</li>)}</ul>}
    </section>
  );
}

export function Muc({ m, chu }: { m: MucBan; chu: ChuKetQua }) {
  const n = m.hop?.length ?? 0;
  return (
    <div className="mt-5">
      {m.ten && <h4 className="font-serif text-xl">{m.ten}{m.phu && <span className="ml-2 font-sans text-sm font-normal text-fg-muted">{m.phu}</span>}</h4>}
      {m.dan?.filter(Boolean).map((d) => <p key={d} className="mt-2 leading-relaxed text-fg-muted">{d}</p>)}
      {n > 0 && <div className={cn("mt-3 grid gap-3", n > 1 && "sm:grid-cols-2")}>{m.hop!.map((h, i) => <div key={`${h.loai}${i}`} className={cn("grid", n % 2 === 1 && i === n - 1 && n > 1 && "sm:col-span-2")}><Hop h={h} chu={chu} /></div>)}</div>}
      {m.lien && <p className="mt-2"><Lien href={m.lien.href} className="inline-flex min-h-9 items-center text-sm font-medium text-jade underline-offset-4 hover:underline">{m.lien.ten} →</Lien></p>}
    </div>
  );
}

export function BaiDocBan({ ds, chu, sauChuong1 }: { ds: ChuongBan[]; chu: ChuKetQua; sauChuong1?: ReactNode }) {
  const [mo, setMo] = useState<ReadonlySet<string>>(() => new Set([ds[0]?.ma ?? ""]));
  const tatCa = ds.every((c) => mo.has(c.ma));
  const doi = (ma: string, bat?: boolean) => setMo((s) => { const m = new Set(s); if (bat ?? !m.has(ma)) m.add(ma); else m.delete(ma); return m; });
  const toi = (ma: string) => {
    doi(ma, true);
    requestAnimationFrame(() => document.getElementById(`ch-${ma}`)?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-8" data-testid="bai-doc-ban">
      <nav aria-label={chu.cacChuong} className="mb-4 lg:col-start-2 lg:row-start-1">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow">{chu.cacChuong}</p>
          <ol className="mt-2 grid gap-0.5">{ds.map((c, i) => (
            <li key={c.ma}><button type="button" onClick={() => toi(c.ma)} className="flex min-h-10 w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-sm leading-snug text-fg-muted hover:bg-surface-2/70 hover:text-fg"><span className="tabular-nums text-gold">{i + 1}</span>{c.ten}</button></li>))}</ol>
          <button type="button" onClick={() => setMo(new Set(tatCa ? [] : ds.map((c) => c.ma)))} className="mt-2 inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm hover:border-gold/60">{tatCa ? chu.thuGon : chu.moHet}</button>
        </div>
      </nav>
      <div className="space-y-4 lg:col-start-1">
        {ds.map((c, i) => {
          const m = mo.has(c.ma), sau = ds[i + 1];
          return (
            <div key={c.ma} className="space-y-4">
              <section id={`ch-${c.ma}`} data-mo={m ? "1" : "0"} data-testid="chuong-ban" className={cn("scroll-mt-28 rounded-2xl transition-colors", m ? "pb-4" : "chuong-gap border border-line/60 bg-surface/30 p-4 sm:p-5")}>
                <h3 className="font-serif text-2xl">
                  <button type="button" aria-expanded={m} aria-controls={`ch-${c.ma}-than`} onClick={() => doi(c.ma)} className="group flex w-full items-start gap-2 text-left">
                    <span><span className="text-gold">{i + 1}.</span> {c.ten}</span>
                    <ChevronDown aria-hidden className={cn("ml-auto mt-1.5 size-5 shrink-0 text-fg-faint transition-transform group-hover:text-fg motion-reduce:transition-none", m && "rotate-180")} />
                  </button>
                </h3>
                {c.tom && <p className={cn("mt-2 leading-relaxed", m ? "text-lg" : "line-clamp-2 text-fg-muted")}>{c.tom}</p>}
                <div id={`ch-${c.ma}-than`} hidden={!m}>
                  {c.muc.map((x, k) => <Muc key={k} m={x} chu={chu} />)}
                  {c.nhac && <p className="mt-4 text-sm text-fg-muted">{c.nhac}</p>}
                  {sau && !mo.has(sau.ma) && <button type="button" onClick={() => toi(sau.ma)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-5 text-sm font-medium hover:bg-gold/15"><span className="text-fg-muted">{chu.tiep}</span>{sau.ten} →</button>}
                </div>
              </section>
              {i === 0 && sauChuong1}
            </div>
          );
        })}
      </div>
    </div>
  );
}
