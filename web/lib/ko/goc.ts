// KO-1 — bản thử tiếng Hàn (/ko), chỉ Bát tự (사주): đường dẫn, metadata. Kho lời ở engine `kb/data/ban_gon/ko`. Bỏ bản thử = xoá app/ko,
// lib/ko, lib/ban/ko.ts và cột "ko" của lib/zh/cap.json. Ẩn khỏi Google: env máy chủ KO_INDEX=0 rồi Redeploy (noindex, sitemap 404, bỏ hreflang).
import { ogBan } from "@/lib/ban/og";
import type { Metadata } from "next";
import type { BanGoc, ChuCongCu } from "@/lib/ban/kieu";
import { siteUrl, urlDayDu } from "@/lib/seo";
import { duocIndexKo, nhomBanGon } from "@/lib/zh/cong-tac";

export const GOC_KO = "/ko";
export const SAJU = `${GOC_KO}/saju`;
export const TEN_SITE_KO = "Hieuban";
export const MO_TA_SITE_KO = "생년월일과 태어난 시각만 넣으면 무료로 사주팔자를 뽑아 드려요. 일간, 오행, 십성, 대운을 쉬운 말로 풀고 계산 방법도 함께 보여 드려요.";

export type MaCumKo = "nhat_chu" | "thap_than";
export const CUM_KO: Record<MaCumKo, { doan: string; ten: string; tieuDe: string; h1: string; moTa: string; dan: string }> = {
  nhat_chu: { doan: "day-masters", ten: "10가지 일간", tieuDe: "일간 뜻과 성격: 갑목부터 계수까지 열 가지",
    h1: "내 일간은 어떤 글자일까요?", moTa: "일간은 태어난 날의 천간이에요. 갑목, 을목, 병화부터 계수까지 열 가지 일간의 성격, 일하는 방식, 연애, 계절별로 필요한 오행을 정리했어요.",
    dan: "일간은 사주에서 나를 나타내는 글자예요. 먼저 사주를 뽑아 일간을 확인한 뒤 해당하는 글을 읽어 보세요." },
  thap_than: { doan: "ten-gods", ten: "10가지 십성", tieuDe: "십성(십신) 뜻 쉽게 보기: 비견부터 정인까지",
    h1: "사주의 십성, 무슨 뜻일까요?", moTa: "비견, 겁재, 식신, 상관, 편재, 정재, 편관, 정관, 편인, 정인. 십성을 찾는 법과 뜻, 많거나 없을 때 어떻게 보는지 쉬운 말로 정리했어요.",
    dan: "십성은 일간과 나머지 글자의 관계예요. 사람, 돈, 규칙, 배움을 대하는 방식을 보여 줘요." },
};
export const CAC_CUM = Object.keys(CUM_KO) as MaCumKo[];
export const duongCumKo = (c: MaCumKo) => `${SAJU}/${CUM_KO[c].doan}`;
export const duongMucKo = (c: MaCumKo, slug: string) => `${duongCumKo(c)}/${slug}`;
export const cumTuKo = (doan: string): MaCumKo | null => CAC_CUM.find((k) => CUM_KO[k].doan === doan) ?? null;

export function metaKo({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const day = `${title} | ${TEN_SITE_KO}`, og = ogBan(path, title), mo = duocIndexKo(), nhom = nhomBanGon(path);
  return {
    metadataBase: new URL(siteUrl()), title: { absolute: day }, description, applicationName: TEN_SITE_KO,
    alternates: { canonical: path, ...(nhom && mo ? { languages: nhom } : {}) },
    openGraph: { type: "website", locale: "ko_KR", siteName: TEN_SITE_KO, url: path, title: day, description, images: [og.anh] },
    twitter: { card: og.lon ? "summary_large_image" : "summary", title: day, description, images: [og.anh.url] },
    robots: mo ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } } : { index: false, follow: true },
  };
}
export const ldDuongDanKo = (cap: { ten: string; duong: string }[]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [{ ten: "홈", duong: GOC_KO }, ...cap].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.ten, item: urlDayDu(c.duong) })) });
export const ldHoiDapKo = (ds: { hoi: string; dap: string }[]) => ({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "ko",
  mainEntity: ds.map((x) => ({ "@type": "Question", name: x.hoi, acceptedAnswer: { "@type": "Answer", text: x.dap } })) });

/** UI-5 — đường dẫn dạng dữ liệu cho các component dùng chung của ba bản (components/ban). */
export const BAN: BanGoc = { ma: "ko", goc: GOC_KO, cum: Object.fromEntries(CAC_CUM.map((k) => [k, { ten: CUM_KO[k].ten, dan: CUM_KO[k].dan, duong: duongCumKo(k) }])) };
/** JSON-LD dịch vụ của trang công cụ. */
export const ldDichVuKo = (c: Pick<ChuCongCu, "dichVu" | "duong" | "moTa">) => ({ "@context": "https://schema.org", "@type": "Service", name: c.dichVu, serviceType: "사주풀이", inLanguage: "ko", url: urlDayDu(c.duong), description: c.moTa, isAccessibleForFree: true, provider: { "@type": "Organization", name: "Hieuban", url: urlDayDu("/") } });
