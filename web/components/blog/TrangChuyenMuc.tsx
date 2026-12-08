// Khung /blog/chuyen-muc/{slug}[/trang/{n}] — bài theo chuyên mục (chuyên mục tạo trong CMS). Trang thật có URL riêng: Google lập chỉ mục
// được cụm chủ đề (CollectionPage + ItemList), người đọc chia sẻ được. Chuyên mục không có bài → noindex.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ChipChuyenMuc, chuyenMucCoBai, duongChuyenMuc, LuoiBai } from "@/components/blog/LuoiBai";
import { dsBaiTongHop, duongBlog } from "@/lib/blog";
import { tuCms } from "@/lib/blog-gop";
import { dsBaiCms, dsChuyenMucCms } from "@/lib/cms";
import { catMoTa, goiLd, ldDuongDan, metaTrang, urlDayDu } from "@/lib/seo";
import { ldDuongDanEn, metaEn, tieuDeVua } from "@/lib/en/seo";
import { PhanTrang } from "@/components/blog/PhanTrang";
import { catTrang, duongTrangSo, soTrang } from "@/lib/phan-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { CHU_BLOG_EN, duongBlogTheo } from "@/lib/chu/blog-en";
import type { NgonNgu } from "@/lib/duong-en";

export async function duLieu(slug: string, ngonNgu: NgonNgu = "vi") {
  const [dsCm, ds] = await Promise.all([
    dsChuyenMucCms(ngonNgu),
    ngonNgu === "en" ? dsBaiCms("en").then((b) => b.map(tuCms)) : dsBaiTongHop(),
  ]);
  const cm = dsCm.find((c) => c.slug === slug);
  if (!cm) return null;
  return { cm, bai: ds.filter((b) => b.chuyenMuc?.some((c) => c.slug === slug)), tatCa: ds };
}

export async function metaChuyenMuc(slug: string, n: number, ngonNguParam?: NgonNgu): Promise<Metadata> {
  const ngonNgu = ngonNguParam ?? (await ngonNguMayChu()).ngonNgu;
  const en = ngonNgu === "en";
  const d = await duLieu(slug, ngonNgu);
  if (!d) return { title: en ? CHU_BLOG_EN.notFound : "Không tìm thấy", robots: { index: false } };
  const bg = d.cm.ban_goc && typeof d.cm.ban_goc === "object" && d.cm.ban_goc.slug ? d.cm.ban_goc : null;
  if (en) {
    const path = duongTrangSo(duongChuyenMuc(d.cm.slug, "en"), n);
    const viAlt = n === 1 && bg && bg.ngon_ngu !== "en" ? duongChuyenMuc(bg.slug!, "vi") : undefined;
    return metaEn({
      title: tieuDeVua([CHU_BLOG_EN.categorySeoTitle(d.cm.ten, n), `${d.cm.ten} — Blog`]),
      description: d.cm.mo_ta || CHU_BLOG_EN.categorySeoDesc(d.cm.ten),
      path,
      vi: viAlt,
      noindex: d.bai.length === 0,
    });
  }
  const moTa = catMoTa(d.cm.mo_ta || `Các bài viết chuyên mục ${d.cm.ten} trên blog Hiểu Bản Thân.`);
  const gocVi = duongChuyenMuc(d.cm.slug, "vi");
  const base = metaTrang({ tieuDe: `${d.cm.ten} — Blog${n > 1 ? ` — trang ${n}` : ""}`, moTa, duong: duongTrangSo(gocVi, n) });
  const enAlt = n === 1 && bg && bg.ngon_ngu === "en" ? duongChuyenMuc(bg.slug!, "en") : undefined;
  return {
    ...base,
    ...(enAlt ? { alternates: { ...base.alternates, languages: { vi: gocVi, en: enAlt, "x-default": gocVi } } } : {}),
    ...(d.bai.length ? {} : { robots: { index: false, follow: true } }),
  };
}

/** SEO-K: khung chung cho /blog/chuyen-muc/{slug} và /blog/chuyen-muc/{slug}/trang/{n}. */
export async function TrangChuyenMuc({ slug, n }: { slug: string; n: number }) {
  const { ngonNgu } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  const d = await duLieu(slug, ngonNgu);
  if (!d) notFound();
  const { cm } = d;
  const tong = soTrang(d.bai.length);
  if (n > tong) notFound();
  const bai = catTrang(d.bai, n);
  const gocVi = duongChuyenMuc(cm.slug, "vi");
  const goc = duongChuyenMuc(cm.slug, ngonNgu);
  const duong = duongTrangSo(goc, n);
  const blogRoot = duongBlogTheo(ngonNgu, "/blog");
  return (
    <div className="mx-auto max-w-5xl">
      <JsonLd data={goiLd(
        {
          "@type": "CollectionPage", name: cm.ten, url: urlDayDu(duong), inLanguage: en ? "en" : "vi-VN",
          ...(cm.mo_ta ? { description: cm.mo_ta } : {}),
          mainEntity: {
            "@type": "ItemList",
            itemListElement: bai.map((b, i) => ({
              "@type": "ListItem", position: i + 1,
              url: urlDayDu(duongBlogTheo(ngonNgu, duongBlog(b.slug))), name: b.tieuDe,
            })),
          },
        },
        en
          ? ldDuongDanEn([
              { ten: CHU_BLOG_EN.eyebrow, duong: blogRoot },
              { ten: cm.ten, duong: goc },
              ...(n > 1 ? [{ ten: CHU_BLOG_EN.pageOf(n), duong }] : []),
            ])
          : ldDuongDan([
              { ten: "Trang chủ", duong: "/" },
              { ten: "Blog", duong: "/blog" },
              { ten: cm.ten, duong: gocVi },
              ...(n > 1 ? [{ ten: `Trang ${n}`, duong }] : []),
            ]),
      )} />
      <nav aria-label={en ? CHU_BLOG_EN.breadcrumbAria : "Đường dẫn"} className="text-xs text-fg-faint">
        <ol className="flex flex-wrap gap-1.5"><li><Link href={blogRoot} className="hover:text-fg">{en ? CHU_BLOG_EN.eyebrow : "Blog"}</Link> ›</li></ol>
      </nav>
      <p className="eyebrow mt-4">{en ? CHU_BLOG_EN.categoryEyebrow : "Chuyên mục"}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">{cm.ten}{n > 1 ? ` — ${en ? CHU_BLOG_EN.pageOf(n) : `trang ${n}`}` : ""}</h1>
      {cm.mo_ta && <p className="mt-3 max-w-2xl text-fg-muted">{cm.mo_ta}</p>}
      <ChipChuyenMuc ds={chuyenMucCoBai(d.tatCa, ngonNgu)} dangChon={cm.slug} ngonNgu={ngonNgu} />
      {bai.length ? <LuoiBai ds={bai} noiBat={n === 1} ngonNgu={ngonNgu} /> : (
        <p className="glass mt-8 rounded-2xl p-6 text-fg-muted">
          {en ? CHU_BLOG_EN.categoryEmpty : "Chuyên mục này chưa có bài."}{" "}
          <Link href={blogRoot} className="text-gold underline underline-offset-4">{en ? CHU_BLOG_EN.allArticles : "Xem tất cả bài viết"}</Link>.
        </p>
      )}
      <PhanTrang goc={gocVi} n={n} tong={tong} ngonNgu={ngonNgu} />
    </div>
  );
}
