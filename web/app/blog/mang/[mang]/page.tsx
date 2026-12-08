// UI-BLOG — /blog/mang/{slug}: mọi bài của một mảng Huyền học (Thần số · Tử vi · Bát tự · Kinh Dịch · Phong thuỷ · Hợp đôi ·
// Xem ngày tốt · Hiểu bản thân). Mảng = trường `mang` ban biên tập chọn, chưa chọn → luật từ khoá tất định (lib/blog-mang).
// Trang thật có URL riêng (CollectionPage + ItemList + breadcrumb), mảng chưa có bài → noindex. Trang cụm silo cho SEO/GEO:
// gom bài cùng chủ đề + dẫn sang công cụ và kiến thức của đúng mảng.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Link from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { LuoiBai, ThanhMangBlog } from "@/components/blog/LuoiBai";
import { dsBaiTongHop, duongBlog } from "@/lib/blog";
import { tuCms } from "@/lib/blog-gop";
import { dsBaiCms } from "@/lib/cms";
import { duongMangBlog, lienKetKienThuc, mangTuSlug, nhomTheoMang, THONG_TIN_MANG, type MangBlog } from "@/lib/blog-mang";
import { catMoTa, goiLd, ldDuongDan, metaTrang, urlDayDu } from "@/lib/seo";
import { ldDuongDanEn, metaEn, themHreflangVi, tieuDeVua } from "@/lib/en/seo";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { CHU_BLOG_EN, duongBlogTheo, THONG_TIN_MANG_EN } from "@/lib/chu/blog-en";
import type { NgonNgu } from "@/lib/duong-en";

type P = { params: Promise<{ mang: string }> };

async function duLieu(slug: string, ngonNgu: NgonNgu) {
  const mang = mangTuSlug(slug);
  if (!mang) return null;
  const tatCa = ngonNgu === "en" ? (await dsBaiCms("en")).map(tuCms) : await dsBaiTongHop();
  const nhom = nhomTheoMang(tatCa);
  return { mang, tatCa, nhom, bai: nhom.find((g) => g.mang === mang)?.bai ?? [] };
}

const moTaMang = (m: MangBlog) => catMoTa(`Bài viết ${THONG_TIN_MANG[m].ten} trên blog Hiểu Bản Thân: ${THONG_TIN_MANG[m].ngan}`);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = await duLieu(p.mang, ngonNgu);
  if (!d) return { title: en ? CHU_BLOG_EN.notFound : "Không tìm thấy", robots: { index: false } };
  const duongVi = duongMangBlog(d.mang);
  if (en) {
    const ttEn = THONG_TIN_MANG_EN[d.mang];
    return metaEn({
      title: tieuDeVua([CHU_BLOG_EN.topicSeoTitle(ttEn.ten), `${ttEn.ten} Blog · Hieuban`]),
      description: CHU_BLOG_EN.topicSeoDesc(ttEn.ten, ttEn.ngan),
      path: duongBlogTheo("en", duongVi),
      vi: duongVi,
      noindex: d.bai.length === 0,
    });
  }
  return themHreflangVi({
    ...metaTrang({ tieuDe: `Blog ${THONG_TIN_MANG[d.mang].ten} — bài viết, hướng dẫn`, moTa: moTaMang(d.mang), duong: duongVi }),
    ...(d.bai.length ? {} : { robots: { index: false, follow: true } }),
  }, duongVi);
}

export default async function Page({ params }: P) {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = await duLieu(p.mang, ngonNgu);
  if (!d) notFound();
  const tt = THONG_TIN_MANG[d.mang];
  const ttEn = THONG_TIN_MANG_EN[d.mang];
  const ten = en ? ttEn.ten : tt.ten;
  const duongVi = duongMangBlog(d.mang);
  const duong = duongBlogTheo(ngonNgu, duongVi);
  const blogRoot = duongBlogTheo(ngonNgu, "/blog");
  const kt = en ? ttEn.kienThuc : lienKetKienThuc(d.mang);
  return (
    <div className="mx-auto max-w-5xl">
      <JsonLd data={goiLd(
        {
          "@type": "CollectionPage", "@id": `${urlDayDu(duong)}#trang`, name: en ? `${ten} Blog` : `Blog ${ten}`, url: urlDayDu(duong),
          inLanguage: en ? "en" : "vi-VN",
          description: en ? CHU_BLOG_EN.topicSeoDesc(ten, ttEn.ngan) : moTaMang(d.mang), about: ten,
          mainEntity: {
            "@type": "ItemList", numberOfItems: d.bai.length,
            itemListElement: d.bai.map((b, i) => ({
              "@type": "ListItem", position: i + 1,
              url: urlDayDu(duongBlogTheo(ngonNgu, duongBlog(b.slug))), name: b.tieuDe,
            })),
          },
        },
        en
          ? ldDuongDanEn([{ ten: CHU_BLOG_EN.eyebrow, duong: blogRoot }, { ten, duong }])
          : ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Blog", duong: "/blog" }, { ten, duong: duongVi }]),
      )} />
      <nav aria-label={en ? CHU_BLOG_EN.breadcrumbAria : "Đường dẫn"} className="text-xs text-fg-faint">
        <ol className="flex flex-wrap gap-1.5">
          <li><Link href={en ? "/en" : "/"} className="hover:text-fg">{en ? CHU_BLOG_EN.home : "Trang chủ"}</Link> ›</li>
          <li><Link href={blogRoot} className="hover:text-fg">{en ? CHU_BLOG_EN.eyebrow : "Blog"}</Link> ›</li>
          <li aria-current="page" className="text-fg-muted">{ten}</li>
        </ol>
      </nav>
      <p className="eyebrow mt-4">{en ? CHU_BLOG_EN.topicEyebrow : "Chuyên đề"}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{en ? CHU_BLOG_EN.topicH1(ten) : `Blog ${ten}: bài viết và hướng dẫn tự xem`}</h1>
      <p className="mt-3 max-w-2xl text-fg-muted">
        {en ? ttEn.ngan : tt.ngan}{" "}
        {d.bai.length ? (en ? `${CHU_BLOG_EN.articleCount(d.bai.length)}.` : `${d.bai.length} bài viết.`) : ""}
      </p>
      <ThanhMangBlog ds={d.nhom.map((g) => ({ mang: g.mang, so: g.bai.length }))} dangChon={d.mang} tong={d.tatCa.length} ngonNgu={ngonNgu} />

      {d.bai.length ? <LuoiBai ds={d.bai} anMang ngonNgu={ngonNgu} /> : (
        <p className="glass mt-8 rounded-2xl p-6 text-fg-muted">
          {en ? CHU_BLOG_EN.topicEmpty : "Chuyên đề này chưa có bài."}{" "}
          <Link href={blogRoot} className="text-gold underline underline-offset-4">{en ? CHU_BLOG_EN.allArticles : "Xem tất cả bài viết"}</Link>.
        </p>
      )}

      {/* Lối đi tiếp trong silo: công cụ + kiến thức của đúng mảng. */}
      <section aria-labelledby="di-tiep" className="glass mt-14 grid gap-6 rounded-2xl p-6 sm:grid-cols-[1.2fr_1fr] sm:p-8">
        <div>
          <h2 id="di-tiep" className="text-2xl">{en ? CHU_BLOG_EN.tryForYourself(ten) : `Thử ${ten} với chính bạn`}</h2>
          <p className="mt-2 text-sm text-fg-muted">{en ? ttEn.loi : tt.loi}</p>
          <Link href={en ? ttEn.duong : tt.duong} className="mt-5 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-gold px-5 font-medium text-[#1a1406] hover:brightness-110">
            {en ? ttEn.nut : tt.nut} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {kt.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-gold/90">{en ? CHU_BLOG_EN.learnTopic(ten) : `Kiến thức ${ten}`}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {kt.map((k) => <li key={k.duong}><Link href={k.duong} className="text-fg-muted underline-offset-4 hover:text-fg hover:underline">{k.ten}</Link></li>)}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
