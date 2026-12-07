"use client";
// UX-GS2 — nút tròn nổi mở LÁ SỐ ở bất cứ đâu trên trang (/tu-vi: lá số 12 cung · /bat-tu: bảng tứ trụ). Phần lá số
// chuyên sâu nằm sâu dưới bài luận; nút này cho xem lại lá số mà không mất chỗ đang đọc. Ba trạng thái: nút tròn →
// bảng gọn (không chặn trang) → phóng to (toàn màn hình, có nền mờ). "Ẩn" trả về nút tròn. Chỉ VẼ lại dữ kiện trang đã
// có — không gọi engine. Nút tự ẩn khi phần lá số trong trang đang nằm trong màn hình.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { LucideIcon } from "lucide-react";
import { ChevronDown, Maximize2, Minimize2 } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";

type TrangThai = "nut" | "gon" | "to";

export function LaSoNoi({ moDun, Icon, chu, anTheoId, children, chan }: {
  moDun: "tuvi" | "battu";
  Icon: LucideIcon;
  chu: { nut: string; tieuDe: string; phong: string; thu: string; an: string };
  /** id phần lá số trong trang — đang thấy phần ấy thì nút tròn không cần hiện */ anTheoId: string;
  children: (to: boolean) => ReactNode;
  /** hàng lối đi dưới lá số; `dong` thu bảng về nút tròn */ chan?: (dong: () => void) => ReactNode;
}) {
  const [tt, setTt] = useState<TrangThai>("nut");
  const [san, setSan] = useState(false);
  const [trongTam, setTrongTam] = useState(false);
  const nut = useRef<HTMLButtonElement>(null);
  const bang = useRef<HTMLDivElement>(null);
  const idTieuDe = useId();

  useEffect(() => setSan(true), []);
  useEffect(() => {
    const el = document.getElementById(anTheoId);
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setTrongTam(Boolean(e?.isIntersecting)), { rootMargin: "-25% 0px -25% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [anTheoId]);
  // Nút tròn không đè lên hộp mở khoá / lời mời Sao (đánh dấu `data-che-noi`): khi một hộp như vậy đang trong màn hình
  // thì nút lùi đi như khi lá số trong trang đang hiện. Hộp có thể tới sau (bài luận tải chậm) → quét lại khi trang đổi.
  const [cheNoi, setCheNoi] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const dangThay = new Set<Element>();
    const io = new IntersectionObserver((ds) => {
      for (const e of ds) { if (e.isIntersecting) dangThay.add(e.target); else dangThay.delete(e.target); }
      setCheNoi(dangThay.size > 0);
    });
    const daTheo = new Set<Element>();
    const quet = () => document.querySelectorAll("[data-che-noi]").forEach((el) => { if (!daTheo.has(el)) { daTheo.add(el); io.observe(el); } });
    quet();
    let khung = 0;
    const mo = new MutationObserver(() => { if (!khung) khung = requestAnimationFrame(() => { khung = 0; quet(); }); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); if (khung) cancelAnimationFrame(khung); };
  }, []);
  const an = trongTam || cheNoi;

  const dong = () => { setTt("nut"); requestAnimationFrame(() => nut.current?.focus()); };
  useEffect(() => {
    if (tt === "nut") return;
    bang.current?.focus();
    const phim = (e: KeyboardEvent) => { if (e.key === "Escape") dong(); };
    window.addEventListener("keydown", phim);
    return () => window.removeEventListener("keydown", phim);
  }, [tt]);
  // Phóng to là hộp thoại chặn trang: khoá cuộn nền.
  useEffect(() => {
    if (tt !== "to") return;
    const cu = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = cu; };
  }, [tt]);

  if (!san) return null;
  const to = tt === "to";
  return createPortal(
    <>
      {tt === "nut" && (
        <button ref={nut} type="button" data-testid={`la-so-noi-nut-${moDun}`} aria-label={chu.tieuDe} aria-haspopup="dialog"
          onClick={() => { setTt("gon"); ghi("chart_interacted", { mo_dun: moDun, kind: "la_so_noi_mo" }); }}
          className={cn("la-so-noi-nut fixed right-3 z-30 grid size-[3.75rem] place-items-center rounded-full border-2 border-gold/70 bg-[radial-gradient(circle_at_30%_25%,rgb(var(--gold)/0.35),rgb(var(--bg))_70%)] text-gold shadow-[0_10px_28px_-8px_rgb(0_0_0/0.7)] transition-[opacity,transform] duration-200 hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none print:hidden sm:right-5",
            "bottom-[calc(9.25rem+env(safe-area-inset-bottom))] md:bottom-6",
            an && "pointer-events-none scale-90 opacity-0")}
          tabIndex={an ? -1 : 0} aria-hidden={an || undefined}>
          {/* UX-GS3 — chuyển động (chỉ khi máy không bật giảm chuyển động, xem globals.css): vòng nét đứt quay chậm như
              vành la bàn, ba nhịp quầng lan ra lúc nút vừa hiện để người đọc nhận ra, biểu tượng "thở" nhẹ. */}
          <span aria-hidden className="lsn-lan pointer-events-none absolute inset-0 rounded-full border-2 border-gold/70 opacity-0" />
          <span aria-hidden className="lsn-vong pointer-events-none absolute -inset-[5px] rounded-full border border-dashed border-gold/45" />
          <span className="lsn-trong flex flex-col items-center gap-0.5 leading-none">
            <Icon className="lsn-icon size-5" aria-hidden />
            <span className="text-[0.6875rem] font-semibold text-fg">{chu.nut}</span>
          </span>
        </button>
      )}
      {tt !== "nut" && (
        <>
          {to && <div aria-hidden className="fixed inset-0 z-[64] bg-black/60 backdrop-blur-sm print:hidden" onClick={dong} />}
          <div ref={bang} role="dialog" aria-modal={to || undefined} aria-labelledby={idTieuDe} tabIndex={-1}
            data-testid={`la-so-noi-${moDun}`} data-trang-thai={tt}
            className={cn("fixed z-[65] flex flex-col overflow-hidden border border-gold/40 bg-[rgb(var(--bg))] shadow-[0_24px_64px_-16px_rgb(0_0_0/0.85)] outline-none origin-bottom-right animate-[lsn-mo_240ms_cubic-bezier(0.2,0.9,0.3,1.1)] motion-reduce:animate-none print:hidden",
              to
                ? "inset-0 sm:inset-4 sm:mx-auto sm:max-w-5xl sm:rounded-3xl"
                : "inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] max-h-[min(72vh,36rem)] rounded-3xl sm:inset-x-auto sm:right-5 sm:w-[27rem] md:bottom-5")}>
            <div className="flex items-center gap-2 border-b border-line/60 px-3 py-2.5 sm:px-4">
              <Icon className="size-4 shrink-0 text-gold" aria-hidden />
              <p id={idTieuDe} className="min-w-0 flex-1 truncate text-sm font-semibold text-fg">{chu.tieuDe}</p>
              {/* Nút có CHỮ ("Phóng to" / "Thu gọn") — biểu tượng trần trên điện thoại khó đoán. */}
              <button type="button" data-testid={`la-so-noi-co-${moDun}`}
                onClick={() => { setTt(to ? "gon" : "to"); ghi("chart_interacted", { mo_dun: moDun, kind: to ? "la_so_noi_thu" : "la_so_noi_phong" }); }}
                className="inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-gold/45 bg-gold/[0.08] px-3 text-sm font-medium text-gold transition-colors hover:border-gold hover:bg-gold/15">
                {to ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
                {to ? chu.thu : chu.phong}
              </button>
              <button type="button" data-testid={`la-so-noi-an-${moDun}`} onClick={dong}
                className="inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-line px-3 text-sm text-fg-muted transition-colors hover:border-gold/50 hover:text-fg">
                <ChevronDown className="size-4" aria-hidden />{chu.an}
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-4">
              {children(to)}
              {chan && <div className="mt-3">{chan(dong)}</div>}
            </div>
          </div>
        </>
      )}
    </>,
    document.body,
  );
}
