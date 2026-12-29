// ZH-1 — bản thử phồn thể (/zh-hant): đường dẫn, metadata, gọi engine. Tách hẳn khỏi khung Việt / Anh — bỏ bản thử = xoá app/zh-hant,
// lib/zh, lib/ban/zh-hant.ts. Kho lời ở engine `kb/data/ban_gon/zh-hant` (máy soạn, máy đọc như người Đài Loan và duyệt theo uỷ quyền của chủ dự án — ZH-2).
//
// CÔNG TẮC INDEX (ZH-2): mặc định cho Google index + khai sitemap + hreflang. Đặt env máy chủ ZH_HANT_INDEX=0 rồi Redeploy → mọi trang
// noindex, sitemap 404 (mở bằng link vẫn xem được).
import { ogBan } from "@/lib/ban/og";
import type { Metadata } from "next";
import type { BanGoc, ChuCongCu } from "@/lib/ban/kieu";
import { siteUrl, urlDayDu } from "@/lib/seo";
import { nhomBanGon } from "@/lib/zh/cong-tac";
import { duocIndexZhHant as duocIndexZh } from "@/lib/zh/cong-tac";

export const LANG_ZH = "zh-Hant";
export const GOC_ZH = "/zh-hant";
export const TEN_SITE_ZH = "Hieuban";
export const MO_TA_SITE_ZH = "免費紫微斗數與八字排盤，用白話說明每顆星、每個宮位與十神，並附上推算方式與古籍出處。";
export { duocIndexZh };

export type MaCum = "sao" | "cung" | "thap_than" | "nhat_chu";
export const CUM_ZH: Record<MaCum, { mang: "ziwei" | "bazi"; doan: string; ten: string; tieuDe: string; h1: string; moTa: string; dan: string }> = {
  sao: { mang: "ziwei", doan: "stars", ten: "十四主星", tieuDe: "紫微斗數十四主星：個性、優點與該留意的地方",
    h1: "紫微斗數的十四顆主星各代表什麼？", moTa: "紫微、天機、太陽、武曲到破軍，一次看懂十四主星的個性、長處與該留意的地方，每顆星都附十二宮的解讀表。",
    dan: "十四主星是命盤的骨架。先看命宮裡是哪一顆，再看它落在其他宮位時怎麼表現。" },
  cung: { mang: "ziwei", doan: "palaces", ten: "十二宮位", tieuDe: "紫微斗數十二宮位：每個宮在看什麼",
    h1: "紫微斗數十二宮位分別在看什麼？", moTa: "命宮、夫妻宮、財帛宮、官祿宮等十二宮位的意思、對宮與三方四正、空宮怎麼看，每個宮都附十四主星的解讀表。",
    dan: "同一顆星，落在不同宮位，說的是生活裡不同的事。從你最想知道的那個宮開始看。" },
  thap_than: { mang: "bazi", doan: "ten-gods", ten: "十神", tieuDe: "八字十神是什麼？正財偏財、正官七殺一次看懂",
    h1: "八字的十神怎麼看？", moTa: "比肩、劫財、食神、傷官、偏財、正財、七殺、正官、偏印、正印：十神怎麼推算、代表什麼，太多或沒有時怎麼看。",
    dan: "十神是其他天干地支與日主之間的關係，說的是你跟人相處、用錢、面對規矩和學習的方式。" },
  nhat_chu: { mang: "bazi", doan: "day-masters", ten: "十天干日主", tieuDe: "八字日主個性：甲木到癸水十種日主",
    h1: "你的日主是哪一個天干？", moTa: "日主就是出生那天的天干。甲木、乙木、丙火到癸水，十種日主的個性、工作方式、相處模式與四季出生的差別。",
    dan: "日主代表你自己。先用排盤查出日主，再回來看對應的那一頁。" },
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
    openGraph: { type: "website", locale: "zh_TW", siteName: TEN_SITE_ZH, url: path, title: day, description, images: [og.anh] },
    twitter: { card: og.lon ? "summary_large_image" : "summary", title: day, description, images: [og.anh.url] },
    robots: noindex || !duocIndexZh() ? { index: false, follow: true } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
  };
}

export function ldDuongDanZh(cap: { ten: string; duong: string }[]) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [{ ten: "首頁", duong: GOC_ZH }, ...cap].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.ten, item: urlDayDu(c.duong) })) };
}
export const ldHoiDap = (ds: { hoi: string; dap: string }[]) => ({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "zh-Hant",
  mainEntity: ds.map((x) => ({ "@type": "Question", name: x.hoi, acceptedAnswer: { "@type": "Answer", text: x.dap } })) });

/** UI-5 — đường dẫn dạng dữ liệu cho các component dùng chung của ba bản (components/ban). */
export const BAN: BanGoc = { ma: "zh-hant", goc: GOC_ZH, cum: Object.fromEntries((Object.keys(CUM_ZH) as MaCum[]).map((k) => [k, { ten: CUM_ZH[k].ten, dan: CUM_ZH[k].dan, duong: duongCum(k) }])) };
/** JSON-LD dịch vụ của trang công cụ. */
export const ldDichVu = (c: Pick<ChuCongCu, "dichVu" | "duong" | "moTa">) => ({ "@context": "https://schema.org", "@type": "Service", name: c.dichVu, serviceType: c.dichVu, inLanguage: "zh-Hant", url: urlDayDu(c.duong), description: c.moTa, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } });
