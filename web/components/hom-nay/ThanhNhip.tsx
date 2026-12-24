"use client";
// HN-GOP — thanh ba nhịp "Hôm nay · Tuần & tháng · Về tôi" (tablist thật: mũi tên trái / phải đổi nhịp) và dải danh tính
// (tên + bốn con số engine trả) — chạm dải là mở nhịp "Về tôi".
import { ChevronRight } from "lucide-react";
import type { Nhip } from "@/lib/nhip-trang";
import type { SoCuaToi } from "@/components/hom-nay/MatSoNgay";
import { cn } from "@/lib/utils";

export function ThanhNhip({ ds, nhip, doi, ten, aria }: { ds: Nhip[]; nhip: Nhip; doi: (n: Nhip) => void; ten: (n: Nhip) => string; aria: string }) {
  const phim = (e: React.KeyboardEvent) => {
    const i = ds.indexOf(nhip), k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    const moi = ds[(i + k + ds.length) % ds.length];
    if (!moi) return;
    doi(moi);
    document.getElementById(`nhip-tab-${moi}`)?.focus();
  };
  return (
    <div role="tablist" aria-label={aria} onKeyDown={phim} data-testid="thanh-nhip"
      className="grid gap-1 rounded-2xl border border-line/70 bg-surface/60 p-1" style={{ gridTemplateColumns: `repeat(${ds.length}, minmax(0, 1fr))` }}>
      {ds.map((n) => (
        <button key={n} type="button" role="tab" id={`nhip-tab-${n}`} aria-selected={n === nhip} aria-controls={`nhip-${n}`} tabIndex={n === nhip ? 0 : -1}
          onClick={() => doi(n)} data-testid={`nhip-tab-${n}`}
          className={cn("min-h-11 rounded-xl px-2 text-sm font-semibold transition-colors",
            n === nhip ? "bg-surface text-[rgb(var(--tot-chu))] shadow-sm ring-1 ring-[rgb(var(--tot)/0.45)]" : "text-fg-muted hover:text-fg")}>
          {ten(n)}
        </button>
      ))}
    </div>
  );
}

const MAU_SO_KHAC = "bg-line/60 text-fg";
const MAU_SO: Record<string, string> = {
  duong_doi: "bg-[rgb(var(--tot)/0.14)] text-[rgb(var(--tot-chu))]", su_menh: "bg-gold/15 text-gold", linh_hon: "bg-moon/15 text-moon", nhan_cach: MAU_SO_KHAC,
};

export function DaiDanhTinh({ ten, cacSo, mo, aria, dangMo }: { ten: string; cacSo: SoCuaToi[]; mo: () => void; aria: string; dangMo: boolean }) {
  return (
    <button type="button" onClick={mo} aria-label={aria} aria-pressed={dangMo} data-testid="dai-danh-tinh"
      className="glass flex min-h-14 w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors hover:border-jade/50">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[rgb(var(--tot)/0.14)] text-sm font-bold text-[rgb(var(--tot-chu))]" aria-hidden>{ten.slice(0, 2)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-fg">{ten}</span>
        {cacSo.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-x-2.5 gap-y-1" data-testid="dai-so">
            {cacSo.map((s) => (
              <span key={s.vi_tri} className="inline-flex items-center gap-1 text-xs text-fg-muted">
                <b className={cn("grid h-[1.375rem] min-w-[1.375rem] place-items-center rounded-full px-1 text-xs font-bold", MAU_SO[s.vi_tri] ?? MAU_SO_KHAC)}>{s.gia_tri}</b>{s.ten}
              </span>
            ))}
          </span>
        )}
      </span>
      <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
    </button>
  );
}
