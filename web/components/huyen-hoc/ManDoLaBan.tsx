"use client";
// LV-1 — màn hình đo la bàn TOÀN MÀN HÌNH trên điện thoại (như ứng dụng la bàn của máy): mặt la bàn lớn, số độ lớn,
// bọt thuỷ (độ nghiêng máy) để người dùng đặt máy phẳng trước khi bấm, nút đo to ở tầm ngón cái. Không thanh đầu trang /
// tab dưới che, giữ màn hình sáng trong lúc đo, rung nhẹ khi đo xong. Chỉ VẼ: số độ chốt vẫn do engine tính từ mẫu thô.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChuPT } from "@/components/huyen-hoc/chu-phong-thuy";

/** Độ nghiêng coi là "phẳng" (độ) — la bàn điện thoại đọc chuẩn nhất khi máy nằm ngang. */
const PHANG = 5;
const VUA = 20;

/** Bọt thuỷ: bọt chạy về phía mép máy đang CAO hơn (như thước thuỷ thật). beta > 0 = mép trên nhấc lên → bọt lên. */
export function BotThuy({ b, g }: { b: number; g: number }) {
  const { c: t } = useChuPT();
  const goc = Math.round(Math.hypot(b, g));
  const R = 30;
  const kep = (v: number) => Math.max(-1, Math.min(1, v / 30));
  const x = -kep(g) * R, y = -kep(b) * R;
  const muc = goc <= PHANG ? "phang" : goc <= VUA ? "vua" : "lech";
  return (
    <div className="flex items-center gap-3" data-testid="bot-thuy" data-muc={muc}>
      <svg viewBox="-40 -40 80 80" className="size-16 shrink-0" aria-hidden>
        <circle r="38" className="fill-bg/60 stroke-line" strokeWidth="1.5" />
        <circle r={PHANG * R / 30 + 6} className="fill-none stroke-fg-faint" strokeWidth="1" strokeDasharray="2 2" />
        <line x1="-38" x2="38" className="stroke-line" strokeWidth="0.8" />
        <line y1="-38" y2="38" className="stroke-line" strokeWidth="0.8" />
        <circle cx={x} cy={y} r="7"
          className={cn("transition-[cx,cy] duration-100 motion-reduce:transition-none",
            muc === "phang" ? "fill-jade" : muc === "vua" ? "fill-gold" : "fill-moon")} />
      </svg>
      <p className={cn("text-sm", muc === "phang" ? "text-jade" : muc === "vua" ? "text-gold" : "text-moon")} role="status">
        {muc === "phang" ? t("dh.md_phang") : t("dh.md_nghieng", { d: String(goc) })}
      </p>
    </div>
  );
}

export function ManDoLaBan({ mat, soDo, docSong, trangThai, canhBao, bot, nut, onDong }: {
  /** Mặt la bàn (đã cấu hình cỡ lớn). */
  mat: ReactNode;
  /** Số độ + hướng đang quay về (chữ lớn). */
  soDo: ReactNode;
  /** Dòng du niên sống (có mệnh quái) — tuỳ chọn. */
  docSong?: ReactNode;
  trangThai: string;
  /** Lời nhắc màu trăng (máy dựng, lỗi). */
  canhBao?: boolean;
  bot: { b: number; g: number } | null;
  /** Các nút hành động (Giữ yên và đo, Dừng). */
  nut: ReactNode;
  onDong: () => void;
}) {
  const { c: t } = useChuPT();
  const id = useId();
  const dong = useRef<HTMLButtonElement>(null);
  const onDongRef = useRef(onDong);
  onDongRef.current = onDong;

  useEffect(() => {
    // Khoá cuộn trang phía sau; giữ màn hình sáng (nếu trình duyệt cho); Esc để đóng; đưa tiêu điểm vào màn hình đo.
    const cu = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let khoa: { release: () => Promise<void> } | null = null;
    let conMo = true;
    const nav = navigator as Navigator & { wakeLock?: { request: (k: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((k) => { if (conMo) khoa = k; else void k.release(); }).catch(() => { /* bỏ qua */ });
    const phim = (e: KeyboardEvent) => { if (e.key === "Escape") onDongRef.current(); };
    window.addEventListener("keydown", phim);
    dong.current?.focus({ preventScroll: true });
    return () => {
      conMo = false;
      document.body.style.overflow = cu;
      window.removeEventListener("keydown", phim);
      void khoa?.release().catch(() => { /* bỏ qua */ });
    };
  }, []);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby={id} data-testid="man-do"
      className="fixed inset-0 z-[90] flex flex-col bg-bg px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between gap-2">
        <h2 id={id} className="font-serif text-lg">{t("dh.md_tieu_de")}</h2>
        <button ref={dong} type="button" onClick={onDong} aria-label={t("dh.md_dong")} data-testid="man-do-dong"
          className="grid size-11 place-items-center rounded-full border border-line text-fg-muted hover:text-fg">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <p className="mt-1 text-xs text-fg-muted">{t("dh.md_hd")}</p>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 py-2">
        {mat}
        <div className="text-center" data-testid="man-do-so" aria-live="off">{soDo}</div>
        {docSong}
      </div>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {bot ? <BotThuy b={bot.b} g={bot.g} /> : <span />}
        </div>
        <p className={cn("text-sm", canhBao ? "text-moon" : "text-fg-muted")} role="status">{trangThai}</p>
        <div className="grid gap-2 [&>button]:min-h-12 [&>button]:w-full">{nut}</div>
      </div>
    </div>,
    document.body,
  );
}
