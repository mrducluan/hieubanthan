"use client";
// UX-TD — một khung gom 4 công cụ Tử vi nâng cao (đường bay tứ hoá, 3 tháng tới, định giờ sinh, xem lá số 2 người):
// bốn dòng gập gọn thay bốn khối rời; chỉ dựng nội dung và gọi engine khi người dùng mở lần đầu; mở một công cụ thì công
// cụ đang mở tự đóng. Giữ id / data-testid / aria-controls="noi-dung-<id>" của từng công cụ (link #hop-tham…, test cũ).
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { giuNeo } from "@/lib/cuon-neo";

export interface MucCongCuTuVi {
  id: string;
  Icon: LucideIcon;
  tieuDe: string;
  moTa: string;
  nhac?: boolean;
  onMoLanDau?: () => void;
  noiDung: ReactNode;
}

export function HopCongCuTuVi({
  tieuDeNhom,
  moTaNhom,
  muc,
}: {
  tieuDeNhom: string;
  moTaNhom: string;
  muc: MucCongCuTuVi[];
}) {
  const [dangMo, setDangMo] = useState<string | null>(null);
  const [daMo, setDaMo] = useState<Record<string, boolean>>({});
  const daGoiRef = useRef<Set<string>>(new Set());
  const khungRef = useRef<HTMLDivElement>(null);
  const khoaIds = muc.map((m) => m.id).join(",");

  const kichHoat = (m: MucCongCuTuVi, cuon = false) => {
    setDaMo((s) => (s[m.id] ? s : { ...s, [m.id]: true }));
    if (!daGoiRef.current.has(m.id)) {
      daGoiRef.current.add(m.id);
      m.onMoLanDau?.();
    }
    setDangMo((hien) => (hien === m.id && !cuon ? null : m.id));
    if (cuon) {
      // NEO-1: tới đúng dòng công cụ và giữ ở đó khi bài luận phía trên còn đang tải.
      requestAnimationFrame(() => { const el = document.getElementById(m.id) ?? khungRef.current; if (el) giuNeo(el); });
    }
  };

  // Hỗ trợ mở thẳng từ URL hash (#hop-tham, #dinh-gio, #phi-hoa, #nhip-3-thang).
  useEffect(() => {
    const moTheo = (h: string) => {
      const m = muc.find((x) => x.id === h);
      if (m) kichHoat(m, true);
    };
    const checkHash = () => moTheo(window.location.hash.replace(/^#/, ""));
    // Link menu "/tu-vi#hop-tham" bấm khi ĐANG ở /tu-vi: Next đổi URL bằng pushState, không phát hashchange → đọc neo từ link.
    const bam = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || !a.hash || a.origin !== location.origin || a.pathname !== location.pathname) return;
      moTheo(a.hash.slice(1));
    };
    document.addEventListener("click", bam);
    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => { window.removeEventListener("hashchange", checkHash); document.removeEventListener("click", bam); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ theo danh sách id công cụ
  }, [khoaIds]);

  return (
    <section ref={khungRef} id="cong-cu-chuyen-sau" aria-labelledby="tieu-de-cong-cu-tuvi"
      className="scroll-mt-24 rounded-2xl border border-line/70 bg-surface/40 p-4 sm:p-5" data-testid="hop-cong-cu-tuvi">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="tieu-de-cong-cu-tuvi" className="text-xl text-fg">{tieuDeNhom}</h2>
        <p className="text-xs text-fg-faint">{moTaNhom}</p>
      </div>

      {/* Mỗi công cụ một dòng gập; nội dung nằm TRONG chính phần tử mang id / data-testid của công cụ (link #hop-tham… và
          các test cũ tìm nội dung trong đó). Mở một công cụ thì công cụ đang mở tự đóng. */}
      <ul className="divide-y divide-line/50 overflow-hidden rounded-xl border border-line/60 bg-bg/35">
        {muc.map((m) => {
          const mo = dangMo === m.id;
          const Icon = m.Icon;
          return (
            <li key={m.id} id={m.id} data-testid={m.id} className="scroll-mt-24">
              <button type="button" aria-expanded={mo} aria-controls={`noi-dung-${m.id}`} onClick={() => kichHoat(m)}
                className={cn("flex min-h-12 w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors sm:px-4",
                  mo ? "bg-gold/10" : "hover:bg-surface-2/50")}>
                <Icon className="size-4 shrink-0 text-gold" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-base font-semibold text-fg">{m.tieuDe}</span>
                  <span className="block text-xs leading-relaxed text-fg-muted">{m.moTa}</span>
                </span>
                {m.nhac && <span className="size-2 shrink-0 rounded-full bg-moon" aria-hidden />}
                <ChevronDown className={cn("size-4 shrink-0 text-fg-faint transition-transform motion-reduce:transition-none", mo && "rotate-180 text-gold")} aria-hidden />
              </button>
              {/* Đã mở một lần thì giữ trong DOM (ẩn khi đóng) để không gọi lại engine. */}
              {daMo[m.id] && (
                <div id={`noi-dung-${m.id}`} hidden={!mo} className="border-t border-line/50 p-3.5 sm:p-5">{m.noiDung}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
