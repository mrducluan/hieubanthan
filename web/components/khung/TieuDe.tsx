import { cn } from "@/lib/utils";

/** `cap={1}` khi đây là tiêu đề chính của trang (mỗi trang đúng một h1). */
export function TieuDeMuc({ nho, lon, mo_ta, className, id, cap = 2 }: { nho?: string; lon: string; mo_ta?: string; className?: string; id?: string; cap?: 1 | 2 }) {
  const H = cap === 1 ? "h1" : "h2";
  return (
    <header className={cn("mb-5", className)}>
      {nho && <p className="eyebrow">{nho}</p>}
      <H id={id} className="mt-1 text-2xl sm:text-3xl">{lon}</H>
      {mo_ta && <p className="mt-2 max-w-2xl text-fg-muted">{mo_ta}</p>}
    </header>
  );
}

/** `nhan`: tên vùng cho trình đọc màn hình (tự động đổi "Loading" khi ở ngữ cảnh EN). */
export { KhungTai } from "./KhungTai";
