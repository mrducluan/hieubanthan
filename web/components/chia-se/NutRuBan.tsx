"use client";
// Nút "rủ bạn / gửi" (HCS-1). Tệp riêng, KHÔNG kéo theo hộp gửi (HopChiaSe: QR, ảnh, kênh) — trang chỉ hiện nút thì nhẹ hơn.
import { useId } from "react";
import { Loader2, Share2 } from "lucide-react";

export function NutRuBan({ nhan, phu, onClick, dang, testId, nho = false, className = "" }: {
  nhan: string; phu?: string; onClick: () => void; dang?: boolean; testId?: string; nho?: boolean; className?: string;
}) {
  const idPhu = useId();
  const coPhu = Boolean(phu && !nho);
  return (
    <button type="button" onClick={onClick} disabled={dang} data-testid={testId} aria-label={nhan} aria-describedby={coPhu ? idPhu : undefined}
      className={`nut-sang glass group inline-flex max-w-full items-center gap-3 rounded-2xl border-gold/55 text-left
        text-fg transition-colors hover:border-gold disabled:opacity-70
        ${nho ? "min-h-10 px-3 py-1.5" : "min-h-12 px-4 py-2.5"} ${className}`}>
      <span className={`btn-primary-v2 flex shrink-0 items-center justify-center rounded-full ${nho ? "size-7" : "size-9"}`} aria-hidden>
        {dang ? <Loader2 className="size-4 animate-spin" /> : <Share2 className="size-4" />}
      </span>
      <span className="min-w-0">
        <span className={`block font-semibold ${nho ? "text-sm" : "text-[0.95rem]"}`}>{nhan}</span>
        {coPhu && <span id={idPhu} className="block text-xs font-normal text-fg-muted">{phu}</span>}
      </span>
    </button>
  );
}
