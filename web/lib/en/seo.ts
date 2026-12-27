// QTE — metadata cho trang /en: canonical + hreflang (en ↔ vi, bản Việt là x-default), Open Graph tiếng Anh, ảnh /og chung.
import { botVe } from "@/lib/tieu-de-seo";
import type { Metadata } from "next";
import { siteUrl, urlDayDu, THUC_THE, type MangAnh } from "@/lib/seo";
import { banAnh } from "@/lib/duong-en";
import { trangCongCuEn } from "@/lib/so-trang-en";
import { hreflangBa } from "@/lib/zh/hreflang";

export const TEN_SITE_EN = "Hieuban";

/** Ảnh chia sẻ tiếng Anh: cùng khung "trang sách" của /og nhưng chữ tiếng Anh (`lang=en`), QR + hieuban.com như mọi ảnh. */
export function anhOgEn(tieuDe: string): string {
  const q = new URLSearchParams({ lang: "en", tieu_de: tieuDe.slice(0, 110) });
  return `/og?${q.toString()}`;
}

/** Tiêu đề ≤ 70 ký tự: chọn ứng viên đầu tiên vừa (cùng luật bộ rà SEO); không ứng viên nào vừa → cắt ứng viên cuối. */
export function tieuDeVua(ung: string[], toiDa = 70): string {
  const vua = ung.find((t) => t.length <= toiDa);
  // SEO-SR: ứng viên vừa mà KHÔNG mang thương hiệu thường chính là H1 → <title> trùng H1 (Semrush). Bỏ vế cuối của ứng viên
  // có thương hiệu đầu tiên cho vừa thay vì rơi về chữ trần.
  if (vua && vua.includes(HAU)) return vua;
  const coHau = ung.find((t) => t.endsWith(HAU));
  const goc = coHau ? coHau.slice(0, -HAU.length) : undefined;
  const gon = goc ? botVe(goc, toiDa - HAU.length) : null;
  if (gon) return gon + HAU;
  return vua ?? ung[ung.length - 1]!.slice(0, toiDa - 1).replace(/\s+\S*$/, "") + "…";
}
const HAU = " · Hieuban";

/** Mô tả ≤ 160 ký tự, cắt ở ranh giới từ (bộ rà SEO cảnh báo > 170). */
export function catMoTaEn(s: string, toiDa = 160): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= toiDa) return t;
  const i = t.lastIndexOf(" ", toiDa - 1);
  return `${t.slice(0, i > 60 ? i : toiDa - 1).replace(/[,;:—-]$/, "")}…`;
}

export function metaEn({ title, description, path, vi, noindex = false, ngayDang, capNhat, anh }: {
  title: string; description: string; path: string; vi?: string; noindex?: boolean; ngayDang?: string; capNhat?: string; anh?: string;
}): Metadata {
  const image = anh ?? anhOgEn(title.replace(/ — Hieuban.*$/, ""));
  description = catMoTaEn(description);
  return {
    metadataBase: new URL(siteUrl()),
    // `absolute`: không nhận mẫu "%s · Hiểu Bản Thân" của layout gốc (bản Anh không mang chữ Việt trong <title>).
    title: { absolute: title }, description, applicationName: TEN_SITE_EN,
    alternates: { canonical: path, languages: vi ? hreflangBa(vi, path, "en") : { en: path } },
    openGraph: {
      type: ngayDang || capNhat ? "article" : "website", locale: "en_US", siteName: TEN_SITE_EN, url: path, title, description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      ...(ngayDang ? { publishedTime: ngayDang } : {}), ...(capNhat ? { modifiedTime: capNhat } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
  };
}

/** BreadcrumbList cho trang /en (cùng khuôn `ldDuongDan` của bản Việt; cấp đầu luôn là trang vào tiếng Anh). */
export function ldDuongDanEn(cap: { ten: string; duong: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ ten: "Hieuban (English)", duong: "/en" }, ...cap].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.ten, item: urlDayDu(c.duong) })),
  };
}

/** Article JSON-LD cho trang kiến thức tiếng Anh: đủ E-E-A-T (tác giả tổ chức, nhà xuất bản, ảnh có kích thước, ngày thật). */
export function ldBaiEn(o: { tieuDe: string; duong: string; moTa: string; ngayDang?: string; capNhat?: string; about?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: o.tieuDe, description: o.moTa, inLanguage: "en", url: urlDayDu(o.duong), mainEntityOfPage: urlDayDu(o.duong),
    author: { "@type": "Organization", name: "Hieuban editorial team", url: urlDayDu("/en") },
    publisher: { "@id": `${siteUrl()}/#to-chuc` },
    image: { "@type": "ImageObject", url: urlDayDu(anhOgEn(o.tieuDe)), width: 1200, height: 630 },
    ...(o.ngayDang ? { datePublished: o.ngayDang } : {}), ...(o.capNhat ? { dateModified: o.capNhat } : {}),
    ...(o.about?.length ? { about: o.about.map((x) => ({ "@type": "Thing", name: x })) } : {}),
  };
}

/** EN-ALL GĐ 3d — metadata trang công cụ bản Anh (rewrite của trang Việt `duongVi`): canonical = URL Anh, hreflang về trang
 *  Việt tương đương, chữ từ lib/so-trang-en.ts. Chưa có mục → noindex (không để lộ metadata Việt trên URL Anh). */
export function metaCongCuEn(duongVi: string): Metadata {
  const t = trangCongCuEn(duongVi), path = banAnh(duongVi) ?? `/en${duongVi}`;
  if (!t) return metaEn({ title: "Hieuban", description: "Hieuban in English.", path, vi: duongVi, noindex: true });
  return metaEn({ title: t.tieu_de_seo, description: t.mo_ta_seo, path, vi: duongVi });
}

/** Thực thể của mảng cho JSON-LD bản Anh (cùng bảng THUC_THE của bản Việt): tên tiếng Anh, chỉ nguồn tiếng Anh + Wikidata. */
export function ldThucTheEn(mang: MangAnh | null | undefined) {
  if (!mang) return undefined;
  const t = THUC_THE[mang];
  return { "@type": "Thing", name: t.alternateName, sameAs: t.sameAs.filter((u) => !u.includes("vi.wikipedia.org")) };
}

/** EN-ALL GĐ 8 — WebPage JSON-LD bản Anh (cùng khuôn `ldTrangWeb` của bản Việt: thuộc WebSite + tổ chức, ảnh chia sẻ tiếng Anh). */
export function ldTrangWebEn(o: { duong: string; ten: string; tomTat?: string; about?: string[] }) {
  return {
    "@type": "WebPage",
    "@id": `${urlDayDu(o.duong)}#trang`,
    url: urlDayDu(o.duong),
    name: o.ten,
    inLanguage: "en",
    isPartOf: { "@id": `${siteUrl()}/#website` },
    publisher: { "@id": `${siteUrl()}/#to-chuc` },
    ...(o.tomTat ? { abstract: o.tomTat } : {}),
    ...(o.about?.length ? { about: o.about.map((x) => ({ "@type": "Thing", name: x })) } : {}),
    primaryImageOfPage: { "@type": "ImageObject", url: urlDayDu(anhOgEn(o.ten)), width: 1200, height: 630 },
  };
}

/** EN-ALL GĐ 8 — metadata bản Anh của một trang Việt dùng chung component (rewrite): canonical = URL Anh, hreflang về đúng
 *  trang Việt; thêm thương hiệu khi vừa 70 ký tự; `noindex` theo ĐÚNG luật index của bản Việt. */
export function metaTrangEn(o: { tieuDe: string; moTa: string; duongVi: string; noindex?: boolean }): Metadata {
  const path = banAnh(o.duongVi) ?? `/en${o.duongVi}`;
  return metaEn({ title: tieuDeVua([`${o.tieuDe} · ${TEN_SITE_EN}`, o.tieuDe]), description: o.moTa, path, vi: o.duongVi, noindex: o.noindex });
}

/** Trang Việt có bản Anh đã mở (cùng đuôi đường dẫn) → thêm hreflang hai chiều (bản Việt là x-default). Không có → giữ nguyên. */
export function themHreflangVi<M extends Metadata>(m: M, duongVi: string): M {
  const en = banAnh(duongVi);
  return en ? { ...m, alternates: { ...(m.alternates ?? {}), languages: hreflangBa(duongVi, en) } } : m;
}
