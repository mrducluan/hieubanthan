// BLOG-EN — khung trang DANH SÁCH của blog tiếng Anh: /en/blog (+ /page/{n}), /en/blog/topic/{slug}, /en/blog/category/{slug}.
// Một khung, ba kiểu. Không có bài → trang vẫn hữu ích (lối sang Library + công cụ bản Anh) nhưng NOINDEX: không để trang mỏng
// "0 bài" vào chỉ mục. Phân trang 24 bài/trang, canonical tự trỏ (cùng luật SEO-K của bản Việt).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { LuoiBaiEn, nhomTheoChuDeEn, PhanTrangEn, TheBaiEn, ThanhChuDeEn } from "@/components/blog-en/LuoiBaiEn";
import { CHU_DE_EN, duongBaiEn, duongChuDeEn, duongTrangEn, THU_TU_CHU_DE_EN } from "@/lib/blog-en-chu-de";
import { dsBaiEn, mangBaiEn, type BaiEnTomTat } from "@/lib/blog-en";
import { cacChuyenMuc, type ChuyenMucCms } from "@/lib/cms";
import { banAnh } from "@/lib/duong-en";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { catTrang, soTrang } from "@/lib/phan-trang";
import { DINH_NGHIA_THUONG_HIEU_EN, ldThucThe, siteUrl, urlDayDu, type MangAnh } from "@/lib/seo";
import type { MangBlog } from "@/lib/blog-mang";

export const TIEU_DE_BLOG_EN = "Blog: BaZi, Zi Wei Dou Shu, I Ching, Feng Shui and Numerology";
export const MO_TA_BLOG_EN = "Plain-English articles on Chinese metaphysics and numerology from the Hieuban editorial team: how each method works, what the classics say, and where the limits are.";
const RSS = { types: { "application/rss+xml": "/en/blog/rss.xml" } };

export type KieuDs = { loai: "tat_ca" } | { loai: "chu_de"; mang: MangBlog } | { loai: "chuyen_muc"; cm: ChuyenMucCms };

function thongTin(k: KieuDs): { goc: string; h1: string; tieuDe: string; moTa: string; vi?: string } {
  if (k.loai === "chu_de") {
    const c = CHU_DE_EN[k.mang];
    return { goc: duongChuDeEn(k.mang), h1: `${c.ten} articles`, tieuDe: `${c.ten} articles and guides · Hieuban`, moTa: c.moTa };
  }
  if (k.loai === "chuyen_muc") {
    return { goc: `/en/blog/category/${k.cm.slug}`, h1: k.cm.ten, tieuDe: `${k.cm.ten} · Hieuban blog`, moTa: k.cm.mo_ta || `${k.cm.ten}: articles from the Hieuban editorial team.` };
  }
  return { goc: "/en/blog", h1: "Hieuban Blog", tieuDe: `${TIEU_DE_BLOG_EN} · Hieuban`, moTa: MO_TA_BLOG_EN, vi: "/blog" };
}

function locBai(ds: BaiEnTomTat[], k: KieuDs): BaiEnTomTat[] {
  if (k.loai === "chu_de") return ds.filter((b) => mangBaiEn(b) === k.mang);
  if (k.loai === "chuyen_muc") return ds.filter((b) => cacChuyenMuc(b).some((c) => c.slug === k.cm.slug));
  return ds;
}

/** Metadata; `coBai` = trang có ít nhất một bài index được (không → noindex). */
export function metaDsEn(k: KieuDs, n: number, coBai: boolean): Metadata {
  const t = thongTin(k);
  const m = metaEn({
    title: n > 1 ? `${t.tieuDe.replace(/ · Hieuban.*$/, "")}, page ${n} · Hieuban` : t.tieuDe,
    description: n > 1 ? `${t.moTa} Page ${n}.` : t.moTa,
    path: duongTrangEn(t.goc, n), vi: n === 1 ? t.vi : undefined, noindex: !coBai,
  });
  return { ...m, alternates: { ...m.alternates, ...RSS } };
}

export async function duLieuDsEn(k: KieuDs) {
  const tatCa = await dsBaiEn();
  return { tatCa, ds: locBai(tatCa, k) };
}

/** Lối đi khi chưa có bài: Library + công cụ bản Anh của bốn môn chính (chỉ trang đã mở). */
function KhiChuaCoBai({ mang }: { mang?: MangBlog }) {
  const mon = (mang ? [mang] : THU_TU_CHU_DE_EN.slice(0, 5)).map((m) => ({ m, href: banAnh(CHU_DE_EN[m].congCu) })).filter((x) => x.href);
  const kt = (mang ? CHU_DE_EN[mang].kienThuc : [["/kien-thuc", "Library of meanings"], ["/tu-dien", "Glossary"]] as [string, string][])
    .map(([vi, ten]) => ({ ten, href: banAnh(vi) })).filter((x) => x.href);
  return (
    <section className="glass mt-8 rounded-2xl p-6" data-testid="blog-en-trong">
      <h2 className="text-2xl">English articles are on the way</h2>
      <p className="mt-2 text-fg-muted">Our editors are preparing English versions of our most useful guides, each reviewed by a native speaker before it is published. In the meantime, every tool and the full library of meanings already work in English.</p>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="eyebrow">Free tools</p>
          <ul className="mt-2 space-y-1.5">{mon.map((x) => <li key={x.m}><Lien href={x.href!} className="text-gold hover:underline">{CHU_DE_EN[x.m].ten}</Lien></li>)}</ul>
        </div>
        <div>
          <p className="eyebrow">Read</p>
          <ul className="mt-2 space-y-1.5">{kt.map((x) => <li key={x.href}><Lien href={x.href!} className="text-gold hover:underline">{x.ten}</Lien></li>)}</ul>
        </div>
      </div>
    </section>
  );
}

export function TrangDsEn({ k, n, tatCa, ds }: { k: KieuDs; n: number; tatCa: BaiEnTomTat[]; ds: BaiEnTomTat[] }) {
  const t = thongTin(k);
  const tong = soTrang(ds.length);
  if (n > tong) notFound();
  const trang = catTrang(ds, n);
  const duong = duongTrangEn(t.goc, n);
  const nhom = nhomTheoChuDeEn(tatCa.filter((b) => !b.noindex));
  const thucThe = k.loai === "chu_de" ? CHU_DE_EN[k.mang].thucThe : null;
  const coTheIndex = ds.some((b) => !b.noindex);
  // Trang 1 của /en/blog: bài mới nhất nổi bật + ≤ 5 bài, rồi mỗi môn ≤ 3 bài CHƯA hiện (mỗi bài một link trên trang).
  const tongQuan = k.loai === "tat_ca" && n === 1 && ds.length > 6;
  const dau = tongQuan ? trang.slice(0, 6) : trang;
  const daHien = new Set(dau.map((b) => b.slug));
  const ke = tongQuan ? nhom.map((g) => ({ mang: g.mang, bai: g.bai.filter((b) => !daHien.has(b.slug)).slice(0, 3) })).filter((g) => g.bai.length) : [];
  for (const g of ke) for (const b of g.bai) daHien.add(b.slug);
  const con = tongQuan ? trang.filter((b) => !daHien.has(b.slug)) : [];
  const cap = [{ ten: "Blog", duong: "/en/blog" }, ...(k.loai !== "tat_ca" ? [{ ten: t.h1, duong: t.goc }] : []), ...(n > 1 ? [{ ten: `Page ${n}`, duong }] : [])];

  return (
    <div className="mx-auto max-w-5xl" data-trang="blog-en">
      {coTheIndex && <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          k.loai === "tat_ca"
            ? { "@type": "Blog", "@id": `${urlDayDu("/en/blog")}#blog`, name: TIEU_DE_BLOG_EN, description: MO_TA_BLOG_EN, url: urlDayDu(duong), inLanguage: "en",
                publisher: { "@id": `${siteUrl()}/#to-chuc` }, isPartOf: { "@id": `${siteUrl()}/#website` },
                blogPost: trang.filter((b) => !b.noindex).map((b) => ({ "@type": "BlogPosting", headline: b.tieu_de, url: urlDayDu(duongBaiEn(b.slug)), inLanguage: "en", ...(b.publishedAt ? { datePublished: b.publishedAt } : {}) })) }
            : { "@type": "CollectionPage", "@id": `${urlDayDu(duong)}#trang`, url: urlDayDu(duong), name: t.h1, description: t.moTa, inLanguage: "en",
                isPartOf: { "@id": `${urlDayDu("/en/blog")}#blog` }, ...(thucThe ? { about: ldThucThe(thucThe as MangAnh) } : {}),
                mainEntity: { "@type": "ItemList", itemListElement: trang.filter((b) => !b.noindex).map((b, i) => ({ "@type": "ListItem", position: i + 1, url: urlDayDu(duongBaiEn(b.slug)), name: b.tieu_de })) } },
        ],
      }} />}
      <JsonLd data={ldDuongDanEn(cap)} />

      <nav aria-label="Breadcrumb" className="text-xs text-fg-faint">
        <ol className="flex flex-wrap gap-1.5">
          <li><Lien href="/en" className="hover:text-fg">Hieuban</Lien> ›</li>
          {k.loai !== "tat_ca" && <li><Lien href="/en/blog" className="hover:text-fg">Blog</Lien> ›</li>}
        </ol>
      </nav>
      <h1 className="mt-3 text-4xl sm:text-5xl">{n > 1 ? `${t.h1}, page ${n}` : t.h1}</h1>
      {n === 1 && (
        <p className="mt-3 max-w-2xl text-fg-muted">{k.loai === "tat_ca" ? `${MO_TA_BLOG_EN} ${DINH_NGHIA_THUONG_HIEU_EN}` : t.moTa}</p>
      )}
      {k.loai === "chu_de" && n === 1 && <LoiSangCongCu mang={k.mang} />}

      <ThanhChuDeEn ds={nhom.map((g) => ({ mang: g.mang, so: g.bai.length }))} dang={k.loai === "chu_de" ? k.mang : undefined} />

      {ds.length === 0 ? <KhiChuaCoBai mang={k.loai === "chu_de" ? k.mang : undefined} /> : (
        <>
          <LuoiBaiEn ds={dau} noiBat={n === 1} />
          {ke.map((g) => (
            <section key={g.mang} aria-labelledby={`ke-${g.mang}`} className="mt-12">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id={`ke-${g.mang}`} className="text-2xl">{CHU_DE_EN[g.mang].ten}</h2>
                <Lien href={duongChuDeEn(g.mang)} className="text-sm text-gold hover:underline">All {CHU_DE_EN[g.mang].ten} articles →</Lien>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{g.bai.map((b) => <TheBaiEn key={b.slug} b={b} />)}</div>
            </section>
          ))}
          {con.length > 0 && (
            <section aria-labelledby="bai-khac" className="mt-12">
              <h2 id="bai-khac" className="text-2xl">More articles</h2>
              <ul className="mt-4 space-y-2">{con.map((b) => <li key={b.slug}><Lien href={duongBaiEn(b.slug)} className="text-fg hover:text-gold">{b.tieu_de}</Lien></li>)}</ul>
            </section>
          )}
        </>
      )}
      <PhanTrangEn goc={t.goc} n={n} tong={tong} />
      <p className="mt-12 text-xs text-fg-faint">
        Follow new articles by <a href="/en/blog/rss.xml" className="underline">RSS</a>. Looking for Vietnamese articles? <Lien href="/blog" hrefLang="vi" className="underline">Read the Vietnamese blog</Lien>.
      </p>
    </div>
  );
}

function LoiSangCongCu({ mang }: { mang: MangBlog }) {
  const c = CHU_DE_EN[mang];
  const href = banAnh(c.congCu);
  const kt = c.kienThuc.map(([vi, ten]) => ({ ten, href: banAnh(vi) })).filter((x) => x.href);
  if (!href && !kt.length) return null;
  return (
    <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {href && <Lien href={href} className="text-gold hover:underline">Try the free {c.ten} tool →</Lien>}
      {kt.map((x) => <Lien key={x.href} href={x.href!} className="text-fg-muted hover:text-fg">{x.ten}</Lien>)}
    </p>
  );
}
