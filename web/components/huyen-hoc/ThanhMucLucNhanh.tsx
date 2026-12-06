"use client";
// Thanh điều hướng mục lục dính dùng chung cho /tu-vi và /bat-tu — giúp người xem thấy toàn bộ cấu trúc trang
// và nhảy 1 chạm giữa Gương soi, Luận giải, Bản đồ, Lá số chi tiết, Công cụ chuyên sâu và Hỏi đáp.
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { caoDinhTren } from "@/lib/thanh-mang";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";

export interface MucNhanh {
  id: string;
  nhan: string;
  Icon?: LucideIcon;
  noiBat?: boolean;
}

export function ThanhMucLucNhanh({
  moDun,
  muc,
  ariaLabel,
}: {
  moDun: "tuvi" | "battu";
  muc: MucNhanh[];
  ariaLabel: string;
}) {
  const [dang, setDang] = useState<string>(muc[0]?.id ?? "");
  const [topPx, setTopPx] = useState<number>(60);
  const khoaMuc = muc.map((m) => m.id).join(",");

  useEffect(() => {
    let raf = 0;
    const doCao = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const dau = document.querySelector<HTMLElement>("[data-thanh-dau]")?.getBoundingClientRect().bottom ?? 56;
        const tmEl = document.querySelector<HTMLElement>("[data-thanh-mang]");
        const tm = tmEl && tmEl.dataset.an !== "1" ? tmEl.getBoundingClientRect().bottom : 0;
        setTopPx(Math.max(52, Math.round(Math.max(dau, tm)) + 6));
      });
    };
    doCao();
    window.addEventListener("resize", doCao);
    window.addEventListener("scroll", doCao, { passive: true });
    return () => {
      window.removeEventListener("resize", doCao);
      window.removeEventListener("scroll", doCao);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const ids = khoaMuc.split(",").filter(Boolean);
    if (!ids.length || typeof IntersectionObserver === "undefined") return;
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const thay = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (thay?.target.id) setDang(thay.target.id);
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: [0, 0.15] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [khoaMuc]);

  const nhay = (id: string) => {
    setDang(id);
    ghi("chart_interacted", { mo_dun: moDun, kind: `muc_luc_${id.replace(/-/g, "_")}` });
    const el = document.getElementById(id);
    if (!el) return;
    const dau = caoDinhTren();
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - dau - 56),
      behavior: giam ? "auto" : "smooth",
    });
  };

  if (!muc.length) return null;
  return (
    <nav aria-label={ariaLabel} data-testid={`muc-luc-nhanh-${moDun}`}
      style={{ top: `${topPx}px` }}
      className="w-full max-w-full overflow-x-auto overscroll-x-contain rounded-full border border-line/70 bg-surface/90 px-2 py-1.5 shadow-sm backdrop-blur-md [scrollbar-width:none] lg:sticky lg:z-10 print:hidden">
      <ol className="flex min-w-max items-center gap-1.5">
        {muc.map((m) => {
          const Icon = m.Icon;
          const active = dang === m.id;
          return (
            <li key={m.id}>
              <a
                href={`#${m.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  nhay(m.id);
                }}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-gold/60 bg-gold/15 text-gold"
                    : m.noiBat
                      ? "border-gold/30 bg-gold/[0.06] text-fg hover:border-gold/55"
                      : "border-transparent text-fg-muted hover:bg-surface-2/70 hover:text-fg",
                )}>
                {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
                <span>{m.nhan}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
