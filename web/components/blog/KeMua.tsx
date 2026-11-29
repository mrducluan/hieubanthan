// BLOG-14 — "Kệ theo mùa" đầu /blog + dải "Chuẩn bị …" cuối bài cùng mùa (cấu hình: lib/ke-mua.ts, CMS global ke-mua).
// Máy chủ dựng (link thật cho bot); trang /blog cache theo ngày giờ VN nên kệ tự mở / đóng và đếm ngày đúng.
// Bố cục (review UI 29/11): mốc ngày thật → lối đi về công cụ (lưới có biểu tượng, việc người đọc muốn làm) → dòng "của
// riêng bạn" theo hồ sơ trên máy → bài đọc (danh sách gọn, không thẻ cao) — kệ trên điện thoại còn khoảng một màn hình.
import Link from "@/components/khung/Lien";
import { ArrowRight, CalendarCheck, CalendarDays, CalendarHeart, Footprints, Gift, Moon, Sparkles, Star } from "lucide-react";
import { duongBlog, type BaiBlog } from "@/lib/blog-gop";
import { dongMoc, type KeMua, type LienKetMua } from "@/lib/ke-mua";
import { KeMuaCuaBan } from "@/components/blog/KeMuaCuaBan";

function BieuTuong({ duong }: { duong: string }) {
  const c = "size-5 shrink-0 text-gold";
  if (duong.startsWith("/tuoi-xong-dat")) return <Footprints className={c} aria-hidden />;
  if (duong.startsWith("/xem-sao-han")) return <Star className={c} aria-hidden />;
  if (duong.startsWith("/xem-ngay-tot")) return <CalendarCheck className={c} aria-hidden />;
  if (duong.startsWith("/lich-am")) return <Moon className={c} aria-hidden />;
  if (duong.startsWith("/li-xi")) return <Gift className={c} aria-hidden />;
  if (duong.startsWith("/nam")) return <CalendarDays className={c} aria-hidden />;
  return <Sparkles className={c} aria-hidden />;
}

function LuoiLoiDi({ ds, nguon }: { ds: LienKetMua[]; nguon: string }) {
  if (!ds.length) return null;
  return (
    <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid={`loi-di-mua-${nguon}`}>
      {ds.map((l) => (
        <li key={l.duong} className="min-w-0">
          <Link href={l.duong} className="flex h-full items-center gap-2.5 rounded-xl border border-line/80 bg-surface/60 px-3 py-2.5 text-sm leading-snug text-fg hover:border-gold/60 hover:text-gold">
            <BieuTuong duong={l.duong} /> <span className="min-w-0">{l.nhan}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Moc({ k, homNay }: { k: KeMua; homNay: string }) {
  const moc = dongMoc(k, homNay);
  return moc ? <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-medium text-gold" data-testid="moc-mua">{moc}</span> : null;
}

export function KeMuaBlog({ k, ds, homNay }: { k: KeMua; ds: BaiBlog[]; homNay: string }) {
  return (
    <section aria-labelledby="ke-mua" className="mt-8 rounded-3xl border border-gold/40 bg-gold/5 p-5 sm:p-6" data-testid="ke-mua">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="eyebrow inline-flex items-center gap-1.5"><CalendarHeart className="size-3.5" aria-hidden /> Theo mùa</p>
        <Moc k={k} homNay={homNay} />
      </div>
      <h2 id="ke-mua" className="mt-1 text-2xl">{k.ten}</h2>
      {k.moTa && <p className="mt-1 max-w-2xl text-fg-muted">{k.moTa}</p>}
      <LuoiLoiDi ds={k.lienKet} nguon="blog" />
      {k.namTet && <KeMuaCuaBan nam={k.namTet} />}
      {ds.length > 0 && (
        <>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-fg-faint">{k.namTet ? "Đọc trước Tết" : "Bài cùng mùa"}</p>
          <ul className="mt-2 divide-y divide-line/50 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0">
            {ds.map((b) => (
              <li key={b.slug} className="sm:border-b sm:border-line/50">
                <Link href={duongBlog(b.slug)} className="group flex items-start gap-2 py-3 text-fg hover:text-gold">
                  <ArrowRight className="mt-1 size-3.5 shrink-0 text-gold/70" aria-hidden />
                  <span className="min-w-0 leading-snug">{b.tieuDe}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Dải cuối bài cùng mùa — không phải tiêu đề mục (tránh thêm H2 nhiễu), chỉ lối đi tiếp. */
export function DaiMua({ k, homNay }: { k: KeMua; homNay: string }) {
  return (
    <aside aria-label={k.ten} className="mt-10 rounded-2xl border border-gold/40 bg-gold/5 p-5" data-testid="dai-mua" data-nosnippet>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="eyebrow inline-flex items-center gap-1.5"><CalendarHeart className="size-3.5" aria-hidden /> {k.ten}</p>
        <Moc k={k} homNay={homNay} />
      </div>
      <p className="mt-1 font-medium text-fg">Chuẩn bị cho mình và cả nhà</p>
      <LuoiLoiDi ds={k.lienKet} nguon="bai" />
      {k.namTet && <KeMuaCuaBan nam={k.namTet} />}
    </aside>
  );
}
