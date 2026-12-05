"use client";
// NL-1 ý 2 — "Mảng mạnh nhất · Mảng cần để tâm nhất" ở chương 1: engine chọn từ mức đã chấm + một tiêu đề hộp (không thêm
// dữ kiện); web chỉ vẽ. Bấm → mở đúng chương (chương khoá thì tới thẻ mời của chương ấy).
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TuongPhan as TP, TuongPhanMuc } from "./kieu";

function O({ m, nhan, mau, onMo }: { m: TuongPhanMuc; nhan: string; mau: "manh" | "tam"; onMo: (ma: string) => void }) {
  return (
    <button type="button" onClick={() => onMo(m.ma)} data-testid={`tuong-phan-${mau}`}
      className={cn("group flex min-h-11 flex-col gap-1 rounded-xl border px-4 py-3 text-left transition-colors",
        mau === "manh" ? "border-jade/40 bg-jade/5 hover:bg-jade/10" : "border-gold/40 bg-gold/5 hover:bg-gold/10")}>
      <span className={cn("text-xs font-semibold uppercase tracking-wide", mau === "manh" ? "text-jade" : "text-gold")}>{nhan}</span>
      <span className="font-serif text-lg leading-snug text-fg">{m.ten}</span>
      <span className="text-sm leading-relaxed text-fg-muted">{m.diem}</span>
      <ArrowRight aria-hidden className="mt-1 size-4 text-fg-faint transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </button>
  );
}

export function TuongPhan({ tp, onMo }: { tp: TP; onMo: (ma: string) => void }) {
  if (!tp.manh && !tp.can_tam) return null;
  return (
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="tuong-phan">
      {tp.manh && <O m={tp.manh} nhan={tp.nhan_manh} mau="manh" onMo={onMo} />}
      {tp.can_tam && <O m={tp.can_tam} nhan={tp.nhan_tam} mau="tam" onMo={onMo} />}
    </div>
  );
}
