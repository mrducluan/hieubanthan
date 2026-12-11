// Biểu tượng nét của 5 mảnh bản đồ (số · nhật chủ · sao · phi · quẻ). Tệp riêng, không "use client", không kéo `motion`
// của TheBanDo — dùng được ở thẻ nhỏ (CtaBen bên lề bài blog) mà không tải thư viện chuyển động (BLOG-EN ý 2).
import type { ManhBanDo } from "@/lib/the-ban-do";

export function BieuTuongManh({ ma, className }: { ma: ManhBanDo["ma"]; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {ma === "so" && <><circle cx="12" cy="12" r="8.5" {...p} /><path d="M9 9.5 12 7v10" {...p} /></>}
      {ma === "nhat_chu" && <><circle cx="12" cy="12" r="4" {...p} />{[0, 45, 90, 135, 180, 225, 270, 315].map((g) => (
        <path key={g} d="M12 3.2v2.4" transform={`rotate(${g} 12 12)`} {...p} />))}</>}
      {ma === "sao" && <path d="M12 2.8 14 10l7.2 2-7.2 2-2 7.2-2-7.2-7.2-2L10 10z" {...p} />}
      {ma === "phi" && <><circle cx="12" cy="12" r="8.5" {...p} /><path d="m12 5.5 2.2 6.5L12 18.5 9.8 12z" {...p} /></>}
      {ma === "que" && <><path d="M5 7h14M5 12h5.5M13.5 12H19M5 17h14" {...p} /></>}
    </svg>
  );
}
