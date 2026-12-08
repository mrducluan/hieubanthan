// SEO-K — thanh phân trang blog: link thật (bot đi được), trang hiện tại aria-current.
import Link from "@/components/khung/Lien";
import { duongTrangSo } from "@/lib/phan-trang";
import { CHU_BLOG_EN, duongBlogTheo } from "@/lib/chu/blog-en";
import type { NgonNgu } from "@/lib/duong-en";

export function PhanTrang({ goc, n, tong, ngonNgu = "vi" }: { goc: string; n: number; tong: number; ngonNgu?: NgonNgu }) {
  if (tong <= 1) return null;
  const en = ngonNgu === "en";
  const href = (k: number) => duongBlogTheo(ngonNgu, duongTrangSo(goc, k));
  return (
    <nav aria-label={en ? CHU_BLOG_EN.paginationAria : "Phân trang"} className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
      {n > 1 && <Link href={href(n - 1)} rel="prev" className="rounded-full border border-line px-3.5 py-2 text-fg-muted hover:border-gold/50 hover:text-fg">{en ? CHU_BLOG_EN.prevPage : "← Trang trước"}</Link>}
      {Array.from({ length: tong }, (_, i) => i + 1).map((k) => (
        <Link key={k} href={href(k)} aria-current={k === n ? "page" : undefined}
          className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border px-3 ${k === n ? "border-gold text-gold" : "border-line text-fg-muted hover:border-gold/50 hover:text-fg"}`}>
          {k}
        </Link>
      ))}
      {n < tong && <Link href={href(n + 1)} rel="next" className="rounded-full border border-line px-3.5 py-2 text-fg-muted hover:border-gold/50 hover:text-fg">{en ? CHU_BLOG_EN.nextPage : "Trang sau →"}</Link>}
    </nav>
  );
}
