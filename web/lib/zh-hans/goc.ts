/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — bản thử giản thể (/zh-hans): đường dẫn, metadata, gọi engine. Tách hẳn khỏi khung Việt / Anh — bỏ bản thử = xoá app/zh-hans,
// lib/zh, lib/ban/zh-hans.ts. Kho lời ở engine `kb/data/ban_gon/zh-hans` (máy soạn, máy đọc như người Đài Loan và duyệt theo uỷ quyền của chủ dự án — ZH-2).
//
// CÔNG TẮC INDEX (ZH-2): mặc định cho Google index + khai sitemap + hreflang. Đặt env máy chủ ZH_HANS_INDEX=0 rồi Redeploy → mọi trang
// noindex, sitemap 404 (mở bằng link vẫn xem được).
import { ogBan } from "@/lib/ban/og";
import type { Metadata } from "next";
import type { BanGoc, ChuCongCu } from "@/lib/ban/kieu";
import { siteUrl, urlDayDu } from "@/lib/seo";
import { nhomBanGon } from "@/lib/zh/cong-tac";
import { duocIndexZhHans as duocIndexZh } from "@/lib/zh/cong-tac";

export const LANG_ZH = "zh-Hans";
export const GOC_ZH = "/zh-hans";
export const TEN_SITE_ZH = "Hieuban";
export const MO_TA_SITE_ZH = "免费紫微斗数与八字排盘，用白话说明每颗星、每个宫位与十神，并附上推算方式与古籍出处。";
export { duocIndexZh };

export type MaCum = "sao" | "cung" | "thap_than" | "nhat_chu";
export const CUM_ZH: Record<MaCum, { mang: "ziwei" | "bazi"; doan: string; ten: string; tieuDe: string; h1: string; moTa: string; dan: string }> = {
  sao: { mang: "ziwei", doan: "stars", ten: "十四主星", tieuDe: "紫微斗数十四主星：个性、优点与该留意的地方",
    h1: "紫微斗数的十四颗主星各代表什么？", moTa: "紫微、天机、太阳、武曲到破军，一次看懂十四主星的个性、长处与该留意的地方，每颗星都附十二宫的解读表。",
    dan: "十四主星是命盘的骨架。先看命宫里是哪一颗，再看它落在其他宫位时怎么表现。" },
  cung: { mang: "ziwei", doan: "palaces", ten: "十二宫位", tieuDe: "紫微斗数十二宫位：每个宫在看什么",
    h1: "紫微斗数十二宫位分别在看什么？", moTa: "命宫、夫妻宫、财帛宫、官禄宫等十二宫位的意思、对宫与三方四正、空宫怎么看，每个宫都附十四主星的解读表。",
    dan: "同一颗星，落在不同宫位，说的是生活里不同的事。从你最想知道的那个宫开始看。" },
  thap_than: { mang: "bazi", doan: "ten-gods", ten: "十神", tieuDe: "八字十神是什么？正财偏财、正官七杀一次看懂",
    h1: "八字的十神怎么看？", moTa: "比肩、劫财、食神、伤官、偏财、正财、七杀、正官、偏印、正印：十神怎么推算、代表什么，太多或没有时怎么看。",
    dan: "十神是其他天干地支与日主之间的关系，说的是你跟人相处、用钱、面对规矩和学习的方式。" },
  nhat_chu: { mang: "bazi", doan: "day-masters", ten: "十天干日主", tieuDe: "八字日主个性：甲木到癸水十种日主",
    h1: "你的日主是哪一个天干？", moTa: "日主就是出生那天的天干。甲木、乙木、丙火到癸水，十种日主的个性、工作方式、相处模式与四季出生的差别。",
    dan: "日主代表你自己。先用排盘查出日主，再回来看对应的那一页。" },
};
export const duongCum = (c: MaCum) => `${GOC_ZH}/${CUM_ZH[c].mang}/${CUM_ZH[c].doan}`;
export const duongMuc = (c: MaCum, slug: string) => `${duongCum(c)}/${slug}`;
export const cumTu = (mang: string, doan: string): MaCum | null =>
  (Object.keys(CUM_ZH) as MaCum[]).find((k) => CUM_ZH[k].mang === mang && CUM_ZH[k].doan === doan) ?? null;

export function metaZh({ title, description, path, noindex = false }: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  const day = `${title}｜${TEN_SITE_ZH}`;
  const og = ogBan(path, title);
  const nhom = nhomBanGon(path);
  return {
    metadataBase: new URL(siteUrl()), title: { absolute: day }, description, applicationName: TEN_SITE_ZH,
    alternates: { canonical: path, ...(nhom && duocIndexZh() && !noindex ? { languages: nhom } : {}) },
    openGraph: { type: "website", locale: "zh_SG", siteName: TEN_SITE_ZH, url: path, title: day, description, images: [og.anh] },
    twitter: { card: og.lon ? "summary_large_image" : "summary", title: day, description, images: [og.anh.url] },
    robots: noindex || !duocIndexZh() ? { index: false, follow: true } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
  };
}

export function ldDuongDanZh(cap: { ten: string; duong: string }[]) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ ten: "首页", duong: GOC_ZH }, ...cap].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.ten, item: urlDayDu(c.duong) })) };
}
export const ldHoiDap = (ds: { hoi: string; dap: string }[]) => ({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "zh-Hans",
  mainEntity: ds.map((x) => ({ "@type": "Question", name: x.hoi, acceptedAnswer: { "@type": "Answer", text: x.dap } })) });

/** UI-5 — đường dẫn dạng dữ liệu cho các component dùng chung của ba bản (components/ban). */
export const BAN: BanGoc = { ma: "zh-hans", goc: GOC_ZH, cum: Object.fromEntries((Object.keys(CUM_ZH) as MaCum[]).map((k) => [k, { ten: CUM_ZH[k].ten, dan: CUM_ZH[k].dan, duong: duongCum(k) }])) };
/** JSON-LD dịch vụ của trang công cụ. */
export const ldDichVu = (c: Pick<ChuCongCu, "dichVu" | "duong" | "moTa">) => ({ "@context": "https://schema.org", "@type": "Service", name: c.dichVu, serviceType: c.dichVu, inLanguage: "zh-Hans", url: urlDayDu(c.duong), description: c.moTa, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } });
