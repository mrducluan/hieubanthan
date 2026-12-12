// BLOG-EN — chủ đề (môn) của blog tiếng Anh: slug Anh cho trang cụm /en/blog/topic/{slug}, tên + lời CTA tiếng Anh, thực thể
// (Wikipedia/Wikidata trong lib/seo THUC_THE) và công cụ / cụm kiến thức (ĐƯỜNG DẪN VIỆT — component đổi sang URL Anh bằng
// `banAnh`, một nguồn lib/duong-en.json). Mảng của bài = `mang` CMS, thiếu thì đoán bằng từ khoá (lib/blog-mang `mangCuaBai`
// đã có từ khoá tiếng Anh: numerology, bazi, i ching, feng shui, tarot, astrology…). Thuần dữ liệu, không import alias.
import type { MangBlog } from "./blog-mang.ts";

export type ChuDeEn = {
  slug: string; ten: string; moTa: string;
  /** khoá THUC_THE (lib/seo) cho `about` — null = không có thực thể chuẩn */ thucThe: string | null;
  /** đường dẫn VIỆT của công cụ + ≤ 3 cụm kiến thức (đổi sang bản Anh lúc dựng link) */ congCu: string; kienThuc: [string, string][];
  cta: { tieuDe: string; loi: string; nut: string };
};

export const CHU_DE_EN: Record<MangBlog, ChuDeEn> = {
  than_so: {
    slug: "numerology", ten: "Numerology", thucThe: "than-so",
    moTa: "Life Path, Expression and Soul Urge numbers explained step by step, with Pythagorean and Chaldean methods side by side.",
    congCu: "/than-so", kienThuc: [["/than-so/y-nghia-so", "Life Path numbers 1–9, 11, 22, 33"], ["/hop-doi/cap-so", "Number pairs"]],
    cta: { tieuDe: "This article is about numerology. What are your numbers?", loi: "Enter your birth date and name: four core numbers, three strengths and three blind spots you can tick true or false. Free, 30 seconds.", nut: "Find my numbers" },
  },
  tu_vi: {
    slug: "zi-wei-dou-shu", ten: "Zi Wei Dou Shu", thucThe: "tu-vi",
    moTa: "Purple Star astrology in plain English: the twelve palaces, the fourteen main stars and how a chart is read.",
    congCu: "/tu-vi", kienThuc: [["/tu-vi/chinh-tinh", "The 14 main stars"], ["/tu-vi/cung", "The 12 palaces"]],
    cta: { tieuDe: "This article is about Zi Wei Dou Shu. What does your chart say?", loi: "Birth date, hour and place: your twelve-palace chart with stars, transformations and the next three months, explained in everyday words.", nut: "Cast my Zi Wei chart" },
  },
  bat_tu: {
    slug: "bazi", ten: "BaZi (Four Pillars)", thucThe: "bat-tu",
    moTa: "Four Pillars of Destiny: Day Master, Five Elements balance, Ten Gods and luck pillars, without fatalism.",
    congCu: "/bat-tu", kienThuc: [["/bat-tu/nhat-chu", "The 10 Day Masters"], ["/bat-tu/thap-than", "The Ten Gods"]],
    cta: { tieuDe: "This article is about BaZi. What are your Four Pillars?", loi: "Your eight characters, Five Elements balance and luck pillars from your birth date and hour. Both classic ways of choosing the useful element are shown.", nut: "See my Four Pillars" },
  },
  kinh_dich: {
    slug: "i-ching", ten: "I Ching", thucThe: "kinh-dich",
    moTa: "The Book of Changes in practice: asking a clear question, tossing three coins and reading changing lines.",
    congCu: "/kinh-dich", kienThuc: [["/kinh-dich/que", "The 64 hexagrams"]],
    cta: { tieuDe: "This article is about the I Ching. What is your question today?", loi: "Write one clear question and toss three coins six times: hexagram, changing lines and what to do next, in plain words.", nut: "Cast a hexagram" },
  },
  phong_thuy: {
    slug: "feng-shui", ten: "Feng Shui", thucThe: "phong-thuy",
    moTa: "Feng shui for real homes and apartments: facing direction, Kua number, room placement and annual afflictions.",
    congCu: "/phong-thuy", kienThuc: [["/phong-thuy/dau-hieu", "Signs to check in the home"], ["/phong-thuy/huong-xau-nam", "Afflicted directions by year"]],
    cta: { tieuDe: "This article is about feng shui. How does your home face?", loi: "Measure the facing direction with your phone compass, then see which rooms suit you and what to adjust first, starting with zero-cost changes.", nut: "Check my home" },
  },
  nhan_tuong: {
    slug: "face-reading", ten: "Face reading", thucThe: "nhan-tuong",
    moTa: "Chinese physiognomy as a mirror for reflection: the face areas, what classical texts say and where the limits are.",
    congCu: "/nhan-tuong", kienThuc: [["/nhan-tuong/bo-vi", "Areas of the face"]],
    cta: { tieuDe: "This article is about face reading. Try a guided look in the mirror.", loi: "Answer a few guided questions about your features: an eight-chapter reading, no photo needed.", nut: "Start face reading" },
  },
  tarot: {
    slug: "tarot", ten: "Tarot", thucThe: "tarot",
    moTa: "Tarot cards and spreads with sources: the Rider–Waite tradition, upright and reversed meanings, and how to ask.",
    congCu: "/tarot", kienThuc: [["/tarot/la-bai", "The 78 tarot cards"]],
    cta: { tieuDe: "This article is about tarot. What do the cards show for your question?", loi: "Shuffle, draw and choose one of seven spreads. Every card meaning comes with its source.", nut: "Draw cards" },
  },
  ky_mon: {
    slug: "qi-men", ten: "Qi Men Dun Jia", thucThe: "ky-mon",
    moTa: "Qi Men Dun Jia for everyday timing: which direction and which hour favor a meeting, a launch or a trip.",
    congCu: "/ky-mon", kienThuc: [],
    cta: { tieuDe: "This article is about Qi Men Dun Jia. Which hour and direction suit your plan?", loi: "Pick what you are doing: the Qi Men chart for this hour shows favorable directions and hours today, with the classical basis.", nut: "See this hour's chart" },
  },
  chiem_tinh: {
    slug: "astrology", ten: "Astrology", thucThe: "chiem-tinh",
    moTa: "Western astrology alongside Eastern traditions: Sun, Moon and Rising signs, houses and transits.",
    congCu: "/chiem-tinh", kienThuc: [],
    cta: { tieuDe: "This article is about astrology. What does your birth chart look like?", loi: "Birth date, time and place: Sun, Moon, Rising sign, twelve houses and aspects, computed from an ephemeris.", nut: "See my birth chart" },
  },
  hop_doi: {
    slug: "compatibility", ten: "Compatibility", thucThe: "than-so",
    moTa: "Reading two people together without scores: where you click, where you need to talk, and how to meet halfway.",
    congCu: "/hop-doi", kienThuc: [["/hop-doi/cap-so", "Number pairs"]],
    cta: { tieuDe: "This article is about two people. What about you and them?", loi: "Enter two birth dates: your Life Path pair and each person's yearly rhythm, with no compatibility score.", nut: "Check compatibility" },
  },
  xem_ngay: {
    slug: "calendar-customs", ten: "Calendar & Vietnamese customs", thucThe: "lich",
    moTa: "The lunar calendar, auspicious dates and Vietnamese age customs such as Kim Lau, Hoang Oc, Tam Tai and the Tet first-footer.",
    congCu: "/xem-ngay-tot", kienThuc: [["/xem-tuoi-lam-nha", "House-building and wedding years"], ["/tuoi-xong-dat", "First-footer for Tet"]],
    cta: { tieuDe: "This article is about dates and customs. Which day suits your plan?", loi: "Auspicious dates for weddings, openings, moving house and groundbreaking, with lucky hours and the ages that fit.", nut: "Find a good date" },
  },
  chung: {
    slug: "self-understanding", ten: "Self-understanding", thucThe: null,
    moTa: "Using Eastern and Western traditions as a mirror for character, rhythm and choices, not as predictions.",
    congCu: "/than-so", kienThuc: [["/huyen-hoc", "All traditions"]],
    cta: { tieuDe: "Finished reading? Take one look at yourself.", loi: "Start from your numbers: four core numbers, three strengths and three blind spots to tick true or false. Free, 30 seconds.", nut: "Find my numbers" },
  },
};

/** Thứ tự kệ chủ đề trên /en/blog: bốn môn QTE-1 trước (BaZi, Zi Wei, Feng Shui, I Ching), rồi các môn còn lại. */
export const THU_TU_CHU_DE_EN: MangBlog[] = ["bat_tu", "tu_vi", "phong_thuy", "kinh_dich", "than_so", "tarot", "chiem_tinh",
  "nhan_tuong", "ky_mon", "hop_doi", "xem_ngay", "chung"];

export const duongChuDeEn = (m: MangBlog) => `/en/blog/topic/${CHU_DE_EN[m].slug}`;
export const mangTuSlugEn = (slug: string): MangBlog | null =>
  (Object.entries(CHU_DE_EN).find(([, c]) => c.slug === slug)?.[0] as MangBlog | undefined) ?? null;

/** Slug bài tiếng Anh hợp lệ: chữ thường không dấu + gạch ngang (CMS slugChuan). Đoạn dành riêng cho route tĩnh bị loại. */
const DANH_RIENG = new Set(["page", "topic", "category", "rss.xml"]);
export const slugEnHopLe = (s: string) => /^[a-z0-9-]{1,120}$/.test(s) && !DANH_RIENG.has(s);

export const duongBaiEn = (slug: string) => `/en/blog/${slug}`;
export const duongTrangEn = (goc: string, n: number) => (n <= 1 ? goc : `${goc}/page/${n}`);

/** Ngày dạng "December 11, 2026" (giờ Việt Nam — cùng mốc ngày với bản Việt). */
export function ngayEn(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
}

/** Phút đọc tiếng Anh (~230 từ / phút), tối thiểu 1. */
export function phutDocEn(html: string | null | undefined): number {
  const n = (html ?? "").replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(n / 230));
}
