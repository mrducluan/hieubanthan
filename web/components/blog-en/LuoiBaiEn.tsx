// BLOG-EN — thẻ bài + lưới bài + thanh chủ đề cho blog tiếng Anh (server component, chữ Anh, không thuộc tính tiếng Việt —
// e2e/en-visual-gate). Cùng ngôn ngữ thiết kế với LuoiBai bản Việt (glass, viền vàng khi rê).
import Lien from "@/components/khung/Lien";
import { anhCms } from "@/lib/cms";
import { CHU_DE_EN, duongBaiEn, duongChuDeEn, ngayEn, THU_TU_CHU_DE_EN } from "@/lib/blog-en-chu-de";
import { mangBaiEn, type BaiEnTomTat } from "@/lib/blog-en";
import type { MangBlog } from "@/lib/blog-mang";
import { cn } from "@/lib/utils";

export function TheBaiEn({ b, lon = false }: { b: BaiEnTomTat; lon?: boolean }) {
  const anh = anhCms(b.anh_bia, "vua");
  const mang = mangBaiEn(b);
  const ngay = ngayEn(b.publishedAt);
  return (
    <article className={cn("glass group relative flex h-full flex-col overflow-hidden rounded-2xl transition-colors hover:border-gold/50", lon && "sm:col-span-2 lg:col-span-3 lg:flex-row")}>
      {anh && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={anh.src} alt={anh.alt || b.tieu_de} width={anh.w} height={anh.h} loading={lon ? "eager" : "lazy"}
          className={cn("anh-sang aspect-video w-full object-cover", lon && "lg:w-1/2")} />
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow"><Lien href={duongChuDeEn(mang)} className="relative z-10 hover:text-fg">{CHU_DE_EN[mang].ten}</Lien></p>
        <h3 className={cn("mt-2 font-serif leading-snug text-fg", lon ? "text-2xl sm:text-3xl" : "text-lg")}>
          <Lien href={duongBaiEn(b.slug)} className="after:absolute after:inset-0 hover:text-gold">{b.tieu_de}</Lien>
        </h3>
        {b.mo_ta_ngan && <p className={cn("mt-2 text-sm text-fg-muted", lon ? "line-clamp-4" : "line-clamp-3")}>{b.mo_ta_ngan}</p>}
        {ngay && <p className="mt-auto pt-4 text-xs text-fg-faint"><time dateTime={b.publishedAt!}>{ngay}</time></p>}
      </div>
    </article>
  );
}

export function LuoiBaiEn({ ds, noiBat = true }: { ds: BaiEnTomTat[]; noiBat?: boolean }) {
  if (!ds.length) return null;
  const [dau, ...con] = ds;
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="luoi-bai-en">
      {noiBat ? <TheBaiEn b={dau!} lon /> : <TheBaiEn b={dau!} />}
      {con.map((b) => <TheBaiEn key={b.slug} b={b} />)}
    </div>
  );
}

/** Thanh chủ đề: chỉ môn có bài, kèm số bài; môn đang xem sáng lên. */
export function ThanhChuDeEn({ ds, dang }: { ds: { mang: MangBlog; so: number }[]; dang?: MangBlog }) {
  if (ds.length < 2 && !dang) return null;
  return (
    <nav aria-label="Topics" className="mt-6 flex flex-wrap gap-2" data-testid="chu-de-en">
      <Lien href="/en/blog" className={cn("rounded-full border px-3 py-1.5 text-sm", !dang ? "border-gold bg-gold/10 text-gold" : "border-line text-fg-muted hover:text-fg")}>All</Lien>
      {ds.map((x) => (
        <Lien key={x.mang} href={duongChuDeEn(x.mang)} aria-current={dang === x.mang ? "page" : undefined}
          className={cn("rounded-full border px-3 py-1.5 text-sm", dang === x.mang ? "border-gold bg-gold/10 text-gold" : "border-line text-fg-muted hover:text-fg")}>
          {CHU_DE_EN[x.mang].ten} <span className="text-fg-faint">{x.so}</span>
        </Lien>
      ))}
    </nav>
  );
}

/** Gom bài theo môn (giữ thứ tự bài), chỉ môn có bài, theo THU_TU_CHU_DE_EN. */
export function nhomTheoChuDeEn(ds: BaiEnTomTat[]): { mang: MangBlog; bai: BaiEnTomTat[] }[] {
  const m = new Map<MangBlog, BaiEnTomTat[]>();
  for (const b of ds) { const k = mangBaiEn(b); m.set(k, [...(m.get(k) ?? []), b]); }
  return THU_TU_CHU_DE_EN.filter((k) => m.has(k)).map((k) => ({ mang: k, bai: m.get(k)! }));
}

export function PhanTrangEn({ goc, n, tong }: { goc: string; n: number; tong: number }) {
  if (tong <= 1) return null;
  const duong = (i: number) => (i <= 1 ? goc : `${goc}/page/${i}`);
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
      {n > 1 && <Lien href={duong(n - 1)} rel="prev" className="rounded-full border border-line px-3 py-1.5 hover:text-fg">← Newer</Lien>}
      {Array.from({ length: tong }, (_, i) => i + 1).map((i) => (
        i === n
          ? <span key={i} aria-current="page" className="rounded-full border border-gold bg-gold/10 px-3 py-1.5 text-gold">{i}</span>
          : <Lien key={i} href={duong(i)} className="rounded-full border border-line px-3 py-1.5 text-fg-muted hover:text-fg">{i}</Lien>
      ))}
      {n < tong && <Lien href={duong(n + 1)} rel="next" className="rounded-full border border-line px-3 py-1.5 hover:text-fg">Older →</Lien>}
    </nav>
  );
}
