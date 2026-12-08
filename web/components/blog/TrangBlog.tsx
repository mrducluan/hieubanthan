// Khung trang /blog và /blog/trang/{n} — mục lục bài blog: bài của ban biên tập (CMS) + bài trao đổi SEO từ NotFair (chỉ bản Việt),
// gộp bằng gopBaiBlog (bài CMS thắng khi trùng slug; mọi link giữ dạng /blog/{slug}). Chip chuyên mục dẫn tới /blog/chuyen-muc/{slug}.
// Bản Anh (/en/blog): CHỈ bài CMS ngôn ngữ `en` (không NotFair, không kệ Tết VN), trạng thái trống gọn gàng khi chưa có bài EN.
// SEO-K: phân trang 24 bài/trang — trang 1 ở /blog, trang sau ở /blog/trang/{n}.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ChipChuyenMuc, chuyenMucCoBai, DanhSachGon, LuoiBai, LuoiChuDe, ThanhMangBlog } from "@/components/blog/LuoiBai";
import { nhomTheoMang } from "@/lib/blog-mang";
import { PhanTrang } from "@/components/blog/PhanTrang";
import { dsBaiTongHop, duongBlog } from "@/lib/blog";
import { tuCms } from "@/lib/blog-gop";
import { goiLd, ldDuongDan, metaTrang, siteUrl, urlDayDu } from "@/lib/seo";
import { ldDuongDanEn, metaEn, tieuDeVua } from "@/lib/en/seo";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { LoiDanCms } from "@/components/cms/DauTrangCms";
import { layNoiDungTrang } from "@/lib/noi-dung-trang";
import { catTrang, duongTrangSo, soTrang } from "@/lib/phan-trang";
import { KeMuaBlog } from "@/components/blog/KeMua";
import { dsBaiCms, keMuaCms } from "@/lib/cms";
import { chonBaiKe, keMuaHienTai, ngayVN } from "@/lib/ke-mua";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { CHU_BLOG_EN, duongBlogTheo } from "@/lib/chu/blog-en";
import type { NgonNgu } from "@/lib/duong-en";

const MO_TA = "Bài viết về hiểu bản thân, thần số học, Tử vi, Kinh Dịch, Bát tự, phong thuỷ và đời sống — đọc thêm ngoài thư viện kiến thức.";
const TIEU_DE = "Blog thần số học, Tử vi, phong thuỷ, Kinh Dịch";
const META = metaTrang({ tieuDe: TIEU_DE, moTa: MO_TA, duong: "/blog" });
export const META_BLOG: Metadata = { ...META, alternates: { ...META.alternates, types: { "application/rss+xml": "/blog/rss.xml" } } };

export const DUONG_BLOG = "/blog";
const DUONG = DUONG_BLOG;

/** Metadata bản Anh cho /en/blog và /en/blog/trang/{n}. */
export function metaTrangBlogEn(n: number): Metadata {
  const path = duongBlogTheo("en", duongTrangSo(DUONG, n));
  const title = n > 1
    ? tieuDeVua([`Blog — Page ${n} · Hieuban`, `Hieuban Blog — Page ${n}`])
    : CHU_BLOG_EN.seoTitle;
  const description = n > 1 ? `${CHU_BLOG_EN.seoDesc.slice(0, 148)} (${CHU_BLOG_EN.pageOf(n)})` : CHU_BLOG_EN.seoDesc;
  const m = metaEn({ title, description, path, vi: duongTrangSo(DUONG, n) });
  return {
    ...m,
    alternates: { ...(m.alternates ?? {}), types: { "application/rss+xml": duongBlogTheo("en", "/blog/rss.xml") } },
  };
}

/** Metadata trang n ≥ 2: canonical tự trỏ, tiêu đề có "trang n" để không trùng title trang 1. */
export function metaTrangBlog(n: number, ngonNgu: NgonNgu = "vi"): Metadata {
  if (ngonNgu === "en") return metaTrangBlogEn(n);
  const m = metaTrang({ tieuDe: `${TIEU_DE} — trang ${n}`, moTa: `${MO_TA} Trang ${n}.`, duong: duongTrangSo(DUONG, n) });
  return { ...m, alternates: { ...m.alternates, types: { "application/rss+xml": "/blog/rss.xml" } } };
}

export async function TrangBlog({ n }: { n: number }) {
  const { ngonNgu } = await ngonNguMayChu();
  const en = ngonNgu === "en";
  const [tatCa, nd, kmCms] = en
    ? await Promise.all([dsBaiCms("en").then((ds) => ds.map(tuCms)), Promise.resolve(null), Promise.resolve(null)])
    : await Promise.all([dsBaiTongHop(), layNoiDungTrang(DUONG), n === 1 ? keMuaCms() : null]);
  const tong = soTrang(tatCa.length);
  if (n > tong) notFound();
  const ds = catTrang(tatCa, n);
  const duong = duongBlogTheo(ngonNgu, duongTrangSo(DUONG, n));
  const blogRoot = duongBlogTheo(ngonNgu, DUONG);
  // Trang 1: 7 bài mới nhất (1 nổi bật + 6) → "Đọc theo chủ đề" (mỗi môn một ô: số bài + ≤ 3 tiêu đề CHƯA hiện phía trên,
  // mỗi bài chỉ một link trên trang) → danh sách gọn những bài của trang chưa có link nào phía trên.
  const nhom = nhomTheoMang(tatCa);
  // BLOG-14: kệ theo mùa (chỉ bản Việt, trang 1, khi đang trong mùa) đứng trước; bài đã lên kệ không lặp ở lưới dưới.
  const homNay = ngayVN();
  const km = !en && n === 1 ? keMuaHienTai(kmCms, homNay) : null;
  const baiKe = km ? chonBaiKe(tatCa, km) : [];
  const daHien = new Set(baiKe.map((b) => b.slug));
  const dau = ds.filter((b) => !daHien.has(b.slug)).slice(0, 7);
  for (const b of dau) daHien.add(b.slug);
  const ke = nhom.map((g) => ({ mang: g.mang, tong: g.bai.length, bai: g.bai.filter((b) => !daHien.has(b.slug)).slice(0, 3) }));
  for (const k of ke) for (const b of k.bai) daHien.add(b.slug);
  const con = ds.filter((b) => !daHien.has(b.slug));
  const tieuDeLd = en ? CHU_BLOG_EN.seoTitle : TIEU_DE;
  const moTaLd = en ? CHU_BLOG_EN.seoDesc : MO_TA;

  return (
    <div className="mx-auto max-w-5xl">
      <JsonLd data={goiLd(
        {
          "@type": "Blog", "@id": `${urlDayDu(blogRoot)}#blog`, name: tieuDeLd, description: moTaLd, url: urlDayDu(blogRoot),
          inLanguage: en ? "en" : "vi-VN",
          publisher: { "@id": `${siteUrl()}/#to-chuc` }, isPartOf: { "@id": `${siteUrl()}/#website` },
          blogPost: ds.map((p) => ({
            "@type": "BlogPosting", headline: p.tieuDe, url: urlDayDu(duongBlogTheo(ngonNgu, duongBlog(p.slug))),
            ...(p.anh ? { image: p.anh.src } : {}), ...(p.ngay ? { datePublished: p.ngay } : {}),
          })),
        },
        ...(n > 1 ? [{
          "@type": "CollectionPage", "@id": `${urlDayDu(duong)}#trang`, url: urlDayDu(duong),
          name: en ? `${CHU_BLOG_EN.h1} — ${CHU_BLOG_EN.pageOf(n)}` : `${TIEU_DE} — trang ${n}`,
          inLanguage: en ? "en" : "vi-VN",
          isPartOf: { "@id": `${urlDayDu(blogRoot)}#blog` },
        }] : []),
        en
          ? ldDuongDanEn([{ ten: CHU_BLOG_EN.eyebrow, duong: blogRoot }, ...(n > 1 ? [{ ten: CHU_BLOG_EN.pageOf(n), duong }] : [])])
          : ldDuongDan([{ ten: "Trang chủ", duong: "/" }, { ten: "Blog", duong: "/blog" }, ...(n > 1 ? [{ ten: `Trang ${n}`, duong }] : [])]),
      )} />
      <p className="eyebrow">{en ? CHU_BLOG_EN.eyebrow : "Blog"}{n > 1 ? ` · ${en ? CHU_BLOG_EN.pageOf(n) : `trang ${n}`}` : ""}</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">
        {en
          ? (n > 1 ? `${CHU_BLOG_EN.h1} — ${CHU_BLOG_EN.pageOf(n)}` : CHU_BLOG_EN.h1)
          : (n > 1 ? `Blog — trang ${n}` : (nd?.dau.h1 ?? "Blog"))}
      </h1>
      {n === 1 && (en
        ? <p className="mt-3 max-w-2xl text-fg-muted">{CHU_BLOG_EN.seoDesc}</p>
        : nd && <LoiDanCms nd={nd} className="mt-3 max-w-2xl text-fg-muted">{MO_TA}</LoiDanCms>)}
      {!en && n === 1 && nd && <KhoiCms ds={nd.khoi.tren} duong={DUONG} viTri="tren" className="mt-8" />}
      {/* UI-BLOG: chủ đề Huyền học (luôn có, tính từ bài) trước; chuyên mục CMS (nếu ban biên tập đặt) là lớp lọc thứ hai. */}
      <ThanhMangBlog ds={nhom.map((g) => ({ mang: g.mang, so: g.bai.length }))} tong={tatCa.length} ngonNgu={ngonNgu} />
      <ChipChuyenMuc ds={chuyenMucCoBai(tatCa, ngonNgu)} ngonNgu={ngonNgu} />

      {ds.length === 0 ? (
        en ? (
          <div className="glass mt-8 rounded-2xl p-6 sm:p-8" data-testid="blog-en-trong">
            <p className="text-base leading-relaxed text-fg-muted">{CHU_BLOG_EN.emptyState}</p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <Link href="/en/chinese-metaphysics" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-gold px-5 font-medium text-[#1a1406] hover:brightness-110">
                {CHU_BLOG_EN.emptyToolsLink} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/en/library" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-5 text-fg hover:border-gold/50">
                {CHU_BLOG_EN.emptyLibraryLink} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <p className="glass mt-8 rounded-2xl p-6 text-fg-muted">Chưa có bài viết. Trong lúc chờ, mời bạn đọc <Link href="/kien-thuc" className="text-gold underline underline-offset-4">thư viện kiến thức</Link>.</p>
        )
      ) : n > 1 ? <LuoiBai ds={ds} noiBat={false} ngonNgu={ngonNgu} /> : (
        <>
          {km && <KeMuaBlog k={km} ds={baiKe} homNay={homNay} />}
          <LuoiBai ds={dau} ngonNgu={ngonNgu} />
          <LuoiChuDe ds={ke} ngonNgu={ngonNgu} />
          {con.length > 0 && <DanhSachGon ds={con} tieuDe={en ? CHU_BLOG_EN.moreArticles : "Các bài khác"} ngonNgu={ngonNgu} />}
        </>
      )}
      <PhanTrang goc={DUONG} n={n} tong={tong} ngonNgu={ngonNgu} />
      {!en && n === 1 && nd && <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" className="mt-12" />}
      {!en && n === 1 && nd && <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mt-12" />}
    </div>
  );
}

