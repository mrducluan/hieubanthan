"use client";
// Thanh điều hướng mục lục dính dùng chung cho /tu-vi và /bat-tu — giúp người xem thấy toàn bộ cấu trúc trang
// và nhảy 1 chạm giữa Gương soi, Luận giải, Bản đồ, Lá số chi tiết, Công cụ chuyên sâu và Hỏi đáp.
import { useEffect, useRef, useState } from "react";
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
  const khoaMuc = muc.map((m) => m.id).join(",");
  // UX-GS2: thanh DÍNH trên mọi cỡ màn hình. Khung giữ chỗ (`moc`) nằm trong dòng chảy; khi nó trượt lên khỏi mép dưới
  // thanh đầu trang thì thanh chuyển sang `fixed` (không phụ thuộc phần tử cha — /bat-tu đặt thanh trong một section ngắn).
  const moc = useRef<HTMLDivElement>(null);
  const khung = useRef<HTMLElement>(null);
  const [dinh, setDinh] = useState(false);
  const [conPhai, setConPhai] = useState(false);

  // Vị trí dính do CSS quyết (4rem thanh đầu + --tm-h của thanh mảng — tự đổi khi thanh mảng ẩn / hiện); JS chỉ xét
  // khung giữ chỗ đã trượt qua mép ấy chưa.
  useEffect(() => {
    let raf = 0;
    const xet = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const m = moc.current;
        if (m) setDinh(m.getBoundingClientRect().top < caoDinhTren());
      });
    };
    xet();
    window.addEventListener("resize", xet);
    window.addEventListener("scroll", xet, { passive: true });
    return () => {
      window.removeEventListener("resize", xet);
      window.removeEventListener("scroll", xet);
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

  // Mục đang đọc luôn nằm trong tầm mắt của dải cuộn ngang (chỉ cuộn dải, không cuộn trang).
  useEffect(() => {
    const k = khung.current;
    const el = k?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!k || !el) return;
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const dich = el.offsetLeft - (k.clientWidth - el.offsetWidth) / 2;
    k.scrollTo({ left: Math.max(0, dich), behavior: giam ? "auto" : "smooth" });
  }, [dang, dinh]);
  useEffect(() => {
    const k = khung.current;
    if (!k) return;
    const xet = () => setConPhai(k.scrollLeft + k.clientWidth < k.scrollWidth - 8);
    xet();
    k.addEventListener("scroll", xet, { passive: true });
    window.addEventListener("resize", xet);
    return () => { k.removeEventListener("scroll", xet); window.removeEventListener("resize", xet); };
  }, [khoaMuc, dinh]);

  const nhay = (id: string) => {
    setDang(id);
    ghi("chart_interacted", { mo_dun: moDun, kind: `muc_luc_${id.replace(/-/g, "_")}` });
    const el = document.getElementById(id);
    if (!el) return;
    const dau = caoDinhTren();
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, window.scrollY + el.getBoundingClientRect().top - dau - 60),
      behavior: giam ? "auto" : "smooth",
    });
  };

  if (!muc.length) return null;
  return (
    <div ref={moc} className="h-12 print:hidden" data-testid={`muc-luc-nhanh-${moDun}-moc`}>
    <div data-muc-luc-dinh={dinh ? "1" : "0"}
      className={cn("muc-luc-nhanh", dinh
        ? "fixed inset-x-0 top-[calc(4rem+var(--tm-h,0px))] z-30 border-b border-line/60 bg-bg/90 shadow-[0_8px_24px_-14px_rgb(0_0_0/0.6)] backdrop-blur-lg"
        : "relative")}>
    <div className={cn("relative", dinh && "mx-auto max-w-5xl px-3 sm:px-6")}>
    <nav ref={khung} aria-label={ariaLabel} data-testid={`muc-luc-nhanh-${moDun}`}
      className={cn("w-full max-w-full overflow-x-auto overscroll-x-contain scroll-smooth py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-reduce:scroll-auto",
        !dinh && "rounded-full border border-line/70 bg-surface/90 px-2 shadow-sm backdrop-blur-md")}>
      <ol className="flex min-w-max snap-x items-center gap-1.5 pr-6">
        {muc.map((m) => {
          const Icon = m.Icon;
          const active = dang === m.id;
          return (
            <li key={m.id} className="snap-start">
              <a
                href={`#${m.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  nhay(m.id);
                }}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1 text-[0.8125rem] font-medium transition-colors",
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
    {/* Mép phải mờ dần: báo còn mục để vuốt ngang. */}
    {conPhai && <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-l to-transparent", dinh ? "right-3 from-bg sm:right-6" : "right-0 rounded-r-full from-surface")} />}
    </div>
    </div>
    </div>
  );
}
