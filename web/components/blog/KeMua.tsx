// BLOG-14 — "Kệ theo mùa" đầu /blog + dải "Chuẩn bị …" cuối bài cùng mùa (cấu hình: lib/ke-mua.ts, CMS global ke-mua).
// Máy chủ dựng (link thật cho bot); trang /blog cache theo ngày giờ VN nên kệ tự mở / đóng đúng ngày.
import Link from "@/components/khung/Lien";
import { CalendarHeart } from "lucide-react";
import { duongBlog, type BaiBlog } from "@/lib/blog-gop";
import type { KeMua } from "@/lib/ke-mua";

function LoiDi({ k, nguon }: { k: KeMua; nguon: string }) {
  if (!k.lienKet.length) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2" data-testid={`loi-di-mua-${nguon}`}>
      {k.lienKet.map((l) => (
        <li key={l.duong}>
          <Link href={l.duong} className="inline-block rounded-full border border-gold/40 px-3 py-1.5 text-sm text-fg hover:border-gold hover:text-gold">{l.nhan}</Link>
        </li>
      ))}
    </ul>
  );
}

export function KeMuaBlog({ k, ds }: { k: KeMua; ds: BaiBlog[] }) {
  return (
    <section aria-labelledby="ke-mua" className="mt-8 rounded-3xl border border-gold/40 bg-gold/5 p-5 sm:p-6" data-testid="ke-mua">
      <p className="eyebrow inline-flex items-center gap-1.5"><CalendarHeart className="size-3.5" aria-hidden /> Theo mùa</p>
      <h2 id="ke-mua" className="mt-1 text-2xl">{k.ten}</h2>
      {k.moTa && <p className="mt-1 max-w-2xl text-fg-muted">{k.moTa}</p>}
      {ds.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ds.map((b) => (
            <li key={b.slug}>
              <Link href={duongBlog(b.slug)} className="glass block h-full rounded-2xl p-4 text-sm hover:border-gold/50">
                <span className="font-medium text-fg">{b.tieuDe}</span>
                {b.moTa && <span className="mt-1 line-clamp-2 block text-fg-faint">{b.moTa}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <LoiDi k={k} nguon="blog" />
    </section>
  );
}

/** Dải cuối bài cùng mùa — không phải tiêu đề mục (tránh thêm H2 nhiễu), chỉ lối đi tiếp. */
export function DaiMua({ k }: { k: KeMua }) {
  return (
    <aside aria-label={k.ten} className="mt-10 rounded-2xl border border-gold/40 bg-gold/5 p-5" data-testid="dai-mua" data-nosnippet>
      <p className="eyebrow inline-flex items-center gap-1.5"><CalendarHeart className="size-3.5" aria-hidden /> {k.ten}</p>
      {k.moTa && <p className="mt-1 text-fg-muted">{k.moTa}</p>}
      <LoiDi k={k} nguon="bai" />
    </aside>
  );
}
