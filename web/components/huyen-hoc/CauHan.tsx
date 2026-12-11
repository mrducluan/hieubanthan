// RS-5 — MỘT chỗ hiển thị chữ Hán của câu sách xưa cho mọi khối (lá số, bài luận, nhà, quẻ, la kinh).
// Trước đây mỗi khối tự viết thẻ: chỗ có `lang="zh-Hant"`, chỗ không (trình đọc màn hình đọc chữ Hán bằng giọng Việt,
// trình duyệt chọn sai phông), chỗ có phiên âm, chỗ không. Không "use client": dùng được cả ở trang dựng máy chủ.
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { tachHan } from "@/lib/chu-han";
import { PHONG_HAN } from "@/lib/phong-han";
import { NapPhongHan } from "@/components/khung/NapPhongHan";

const KIEU_HAN = { fontFamily: PHONG_HAN } as const;

/** Chữ Hán thuần (tên sách, tên sao, câu nguyên văn): gắn ngôn ngữ + phông chữ Hán. */
export function ChuHan({ children, className }: { children: ReactNode; className?: string }) {
  return <><NapPhongHan /><span lang="zh-Hant" className={className} style={KIEU_HAN}>{children}</span></>;
}

/** Câu lẫn Việt – Hán ("Sách xưa ghi nguyên văn «…» — nghĩa là…"): chỉ đoạn chữ Hán mang `lang="zh-Hant"`. */
export function VanTron({ text }: { text: string }) {
  return <>{tachHan(text).map((d, i) => (d.han ? <ChuHan key={i}>{d.chu}</ChuHan> : <span key={i}>{d.chu}</span>))}</>;
}

/** Khối trích một câu sách: nguyên văn · phiên âm Hán Việt (khi có) · tên sách (khi có). */
export function CauHan({ han, am, sach, className, ngoac = false }: {
  han: string; am?: string | null; sach?: string | null; className?: string; ngoac?: boolean;
}) {
  return (
    <span className={cn("block", className)} data-testid="cau-han">
      <ChuHan className="leading-relaxed">{ngoac ? `«${han}»` : han}</ChuHan>
      {am ? <span className="mt-0.5 block text-xs italic text-fg-muted">{am}</span> : null}
      {sach ? <span className="mt-0.5 block text-xs text-fg-faint">{sach}</span> : null}
    </span>
  );
}
