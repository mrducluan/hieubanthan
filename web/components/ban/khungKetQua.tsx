"use client";
// UI-5 — mảnh dùng chung của hai trang kết quả: nút đổi giao diện lá số, dòng nhắc người đọc, phần "tính thế nào".
import type { ChuKetQua } from "@/lib/ban/kieu";
import type { GiaoDien } from "@/lib/giao-dien-la-so";
import { cn } from "@/lib/utils";

export function NutGiaoDien({ gd, doi, chu }: { gd: GiaoDien; doi: (g: GiaoDien) => void; chu: ChuKetQua }) {
  return (
    <div role="group" aria-label={chu.giaoDien} className="inline-flex items-center rounded-full border border-line bg-surface-2/60 p-0.5 text-sm">
      <span className="px-3 text-fg-faint" aria-hidden>{chu.giaoDien}</span>
      {([["dem", chu.dem], ["giay", chu.giay]] as const).map(([g, t]) => (
        <button key={g} type="button" aria-pressed={gd === g} onClick={() => doi(g)} className={cn("min-h-10 rounded-full px-4 text-sm", gd === g ? "bg-gold/20 font-semibold text-fg" : "text-fg-muted hover:text-fg")}>{t}</button>))}
    </div>
  );
}
export function TieuDeKhoi({ nho, lon, moTa, id, phai }: { nho: string; lon: string; moTa?: string; id?: string; phai?: React.ReactNode }) {
  return (
    <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div><p className="eyebrow">{nho}</p><h2 id={id} className="mt-1 text-2xl sm:text-3xl">{lon}</h2>{moTa && <p className="mt-2 max-w-2xl text-fg-muted">{moTa}</p>}</div>{phai}
    </header>
  );
}
export const NhacNguoi = ({ loi }: { loi: string | null }) => loi ? <p className="rounded-2xl border border-moon/40 bg-moon/10 p-4" data-testid="nhac-nguoi">{loi}</p> : null;
export function CachTinh({ ds, chu }: { ds: string[]; chu: ChuKetQua }) {
  return <details className="glass rounded-2xl px-4 py-1 text-sm text-fg-muted"><summary className="flex min-h-11 cursor-pointer items-center font-medium text-fg">{chu.cachTinh}</summary><ul className="list-disc space-y-1 pb-3 pl-5">{ds.map((g) => <li key={g}>{g}</li>)}</ul></details>;
}
