"use client";
// Sub-Tab Hub cho 4 công cụ Tử vi chuyên sâu (Đường bay tứ hoá, 3 tháng tới, Định giờ sinh, Xem lá số 2 người).
// Thay thế 4 khối dọc dài bằng lưới Sub-Tab ngang gọn: chỉ dựng nội dung và gọi engine khi người dùng bấm mở lần đầu,
// giữ nguyên id / data-testid / aria-controls="noi-dung-<id>" để hỗ trợ link neo (#hop-tham…) và kiểm thử tự động.
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const panelRef = useRef<HTMLDivElement>(null);
  const khoaIds = muc.map((m) => m.id).join(",");

  const kichHoat = (m: MucCongCuTuVi, cuon = false) => {
    setDaMo((s) => (s[m.id] ? s : { ...s, [m.id]: true }));
    if (!daGoiRef.current.has(m.id)) {
      daGoiRef.current.add(m.id);
      m.onMoLanDau?.();
    }
    setDangMo((hien) => (hien === m.id && !cuon ? null : m.id));
    if (cuon) {
      requestAnimationFrame(() => khungRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  // Hỗ trợ mở thẳng từ URL hash (#hop-tham, #dinh-gio, #phi-hoa, #nhip-3-thang).
  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      const m = muc.find((x) => x.id === h);
      if (m) kichHoat(m, true);
    };
    checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => window.removeEventListener("hashchange", checkHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ theo danh sách id công cụ
  }, [khoaIds]);

  return (
    <section ref={khungRef} id="cong-cu-chuyen-sau" aria-labelledby="tieu-de-cong-cu-tuvi"
      className="scroll-mt-24 rounded-2xl border border-line/70 bg-surface/40 p-4 sm:p-5" data-testid="hop-cong-cu-tuvi">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="tieu-de-cong-cu-tuvi" className="text-xl text-fg">{tieuDeNhom}</h2>
        <p className="text-xs text-fg-faint">{moTaNhom}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {muc.map((m) => {
          const mo = dangMo === m.id;
          const Icon = m.Icon;
          return (
            <div key={m.id} data-testid={m.id} className="contents">
              <div id={m.id} className="order-1 scroll-mt-24">
                <button
                  type="button"
                  aria-expanded={mo}
                  aria-controls={`noi-dung-${m.id}`}
                  onClick={() => kichHoat(m)}
                  className={cn(
                    "flex h-full min-h-12 w-full flex-col justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors",
                    mo
                      ? "border-gold bg-gold/12 text-fg shadow-sm"
                      : m.nhac
                        ? "border-moon/50 bg-moon/[0.08] text-fg hover:border-gold/60"
                        : "border-line/70 bg-bg/35 text-fg hover:border-line hover:bg-surface-2/50",
                  )}>
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-serif text-base font-semibold text-fg">
                      <Icon className={cn("size-4 shrink-0", mo ? "text-gold" : "text-gold/85")} aria-hidden />
                      <span>{m.tieuDe}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {m.nhac && <span className="size-2 rounded-full bg-moon" aria-hidden />}
                      <ChevronDown className={cn("size-4 shrink-0 text-fg-faint transition-transform motion-reduce:transition-none", mo && "rotate-180 text-gold")} aria-hidden />
                    </span>
                  </span>
                  <span className="line-clamp-2 text-xs leading-relaxed text-fg-muted">{m.moTa}</span>
                </button>
              </div>
              {daMo[m.id] && (
                <div ref={mo ? panelRef : undefined} id={`noi-dung-${m.id}`} hidden={dangMo !== m.id}
                  className="order-2 col-span-full mt-2 rounded-xl border border-line/70 bg-bg/45 p-4 sm:p-5">
                  {m.noiDung}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
