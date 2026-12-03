// HC-2c — mục gập "Ít liên quan tới bạn lúc này": phần bài đọc engine gắn `it_lien_quan` vì nói về hoàn cảnh khác điều
// người dùng tự khai (vd nghỉ hưu mà hộp nói về sếp, đổi việc). Không xoá: người đọc vẫn mở xem được. `<details>` thuần HTML
// (không JS) — in / lưu PDF vẫn có.
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useChuBaoCao } from "./chu-bao-cao";

export function ItLienQuan({ so, children, testId = "it-lien-quan" }: { so: number; children: ReactNode; testId?: string }) {
  const { c: chu } = useChuBaoCao();
  if (!so) return null;
  return (
    <details className="group mt-4 rounded-2xl border border-dashed border-line/80 p-3.5 print:border-0 print:p-0" data-testid={testId}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-fg-muted hover:text-fg [&::-webkit-details-marker]:hidden">
        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
        {chu("it_lien_quan", { so: String(so) })}
      </summary>
      <p className="mt-1 text-xs leading-relaxed text-fg-faint">{chu("it_lien_quan_ghi_chu")}</p>
      {children}
    </details>
  );
}
