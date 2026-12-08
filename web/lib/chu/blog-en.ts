// EN-ALL Phase 10 — US English copy, topic metadata, URL helpers, and formatters for /en/blog/**,
// /en/authors/**, and /en/events/[slug]. Zero Vietnamese diacritic leaks; all EN paths route through duongTheo.
import { duongTheo, type NgonNgu } from "@/lib/duong-en";
import type { MangBlog } from "@/lib/blog-mang";

/** Format an ISO date string (YYYY-MM-DD or full ISO) in US English (e.g. "Dec 8, 2026"). */
export function ngayEn(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(d);
}

/** Route blog / author / event paths by language — uses duong-en.json via duongTheo and guarantees /en/* prefix on EN. */
export function duongBlogTheo(ngonNgu: NgonNgu, duongVi: string, duoi?: string): string {
  if (ngonNgu !== "en") return duongVi;
  const d = duongTheo("en", duongVi, duoi);
  if (d !== duongVi) return d;
  if (duongVi === "/blog" || duongVi.startsWith("/blog/")) return `/en${duongVi}`;
  if (duongVi === "/tac-gia" || duongVi.startsWith("/tac-gia/")) return `/en/authors${duongVi.slice("/tac-gia".length)}`;
  if (duongVi === "/su-kien" || duongVi.startsWith("/su-kien/")) return `/en/events${duongVi.slice("/su-kien".length)}`;
  return d;
}

const gon = (s: string) => s.replace(/\s+/g, " ").trim();
function cat(s: string, n: number): string {
  const t = gon(s);
  if (t.length <= n) return t;
  const c = t.slice(0, n - 1);
  const i = c.lastIndexOf(" ");
  return `${c.slice(0, i > n * 0.5 ? i : c.length).replace(/[,;:.\-–—]+$/, "")}…`;
}

/** SEO cover image alt in US English (≤ 125 chars, never repeating bare title or leaking Vietnamese). */
export function altAnhBiaEn({ alt, tieuDe, mon }: { alt?: string | null; tieuDe: string; mon?: string | null }): string {
  const a = gon(alt ?? "");
  if (a.length >= 25 && a.toLowerCase() !== gon(tieuDe).toLowerCase()) return cat(a, 125);
  const suffix = ` — ${mon ? `${mon} ` : ""}article illustration`;
  return cat(gon(tieuDe), 125 - suffix.length) + suffix;
}

export type ThongTinMangEn = {
  ten: string;
  duong: string;
  tieuDe: string;
  loi: string;
  nut: string;
  ngan: string;
  diem: [string, string, string];
  kienThuc: { ten: string; duong: string }[];
};

export const THONG_TIN_MANG_EN: Record<MangBlog, ThongTinMangEn> = {
  than_so: {
    ten: "Numerology",
    duong: "/en/numerology",
    tieuDe: "This article covers the numbers. What are yours?",
    loi: "Enter your birth date and full name to see your four core numbers — Life Path, Expression, Soul Urge, and Personality — with every step shown.",
    nut: "Calculate my numerology",
    ngan: "Four core numbers from your name and birth date, with transparent math.",
    diem: [
      "4 core numbers + birth chart grid",
      "3 strengths & 3 blind spots to check yourself",
      "Both Pythagorean & Chaldean schools",
    ],
    kienThuc: [
      { ten: "Life Path numbers 1–33", duong: "/en/numerology/life-path" },
      { ten: "Careers by Life Path", duong: "/en/numerology/careers" },
      { ten: "Personal Years 1–9", duong: "/en/numerology/personal-year" },
      { ten: "Karmic debt numbers", duong: "/en/numerology/karmic-debt" },
    ],
  },
  tu_vi: {
    ten: "Zi Wei Dou Shu",
    duong: "/en/zi-wei-dou-shu",
    tieuDe: "This article covers Zi Wei Dou Shu. What does your chart show?",
    loi: "Generate your 12-palace Purple Star chart with main stars, brightness, 10-year periods, and a plain-English life reading.",
    nut: "Create my Zi Wei chart",
    ngan: "12-palace chart, main stars, 10-year periods, and next 3 months.",
    diem: [
      "12 palaces & star brightness tables",
      "10-year periods, annual & 3-month rhythm",
      "Plain-English reading, completely free",
    ],
    kienThuc: [
      { ten: "The 14 main stars", duong: "/en/zi-wei-dou-shu/stars" },
      { ten: "The 12 palaces", duong: "/en/zi-wei-dou-shu/palaces" },
      { ten: "Stars in each palace", duong: "/en/zi-wei-dou-shu/star-in-palace" },
      { ten: "Four Transformations", duong: "/en/zi-wei-dou-shu/four-transformations" },
    ],
  },
  bat_tu: {
    ten: "BaZi (Four Pillars)",
    duong: "/en/bazi",
    tieuDe: "This article covers BaZi. What do your Four Pillars reveal?",
    loi: "See your Day Master, five-element balance, Ten Gods, Useful God read two ways, and your 10-year Luck Pillars.",
    nut: "Calculate my BaZi chart",
    ngan: "Four Pillars, Day Master, five-element balance, and 10-year Luck Pillars.",
    diem: [
      "Four Pillars, Day Master & Ten Gods",
      "Five-element scores on a published scale",
      "10-year Luck Pillars from your birth solar term",
    ],
    kienThuc: [
      { ten: "The 10 Day Masters", duong: "/en/bazi/day-masters" },
      { ten: "The Ten Gods", duong: "/en/bazi/ten-gods" },
      { ten: "Element by birth year", duong: "/en/bazi/element-by-birth-year" },
    ],
  },
  kinh_dich: {
    ten: "I Ching",
    duong: "/en/i-ching",
    tieuDe: "This article covers the I Ching. What question is on your mind?",
    loi: "Cast a hexagram for one specific decision using three coins or Plum Blossom — with changing lines and plain-English guidance.",
    nut: "Cast an I Ching hexagram",
    ngan: "Cast a hexagram for one specific question with clear line-by-line notes.",
    diem: [
      "Deterministic coin & Plum Blossom casting",
      "Classical text + plain-English explanation",
      "Reading history stays privately on your device",
    ],
    kienThuc: [
      { ten: "The 64 hexagrams", duong: "/en/i-ching/hexagrams" },
      { ten: "Today's hexagram", duong: "/en/today" },
    ],
  },
  phong_thuy: {
    ten: "Feng Shui",
    duong: "/en/feng-shui",
    tieuDe: "This article covers feng shui. How does your home align?",
    loi: "Find your Kua number and four favorable directions, measure with your phone compass, and review room-by-room layout fixes that cost nothing.",
    nut: "Check my home feng shui",
    ngan: "Kua number, 4 favorable directions, and practical room-by-room tips.",
    diem: [
      "Live compass mapped to your Kua number",
      "3×3 floor-plan check, form before stars",
      "Practical layout adjustments — no cure objects sold",
    ],
    kienThuc: [
      { ten: "Home feng shui signs", duong: "/en/feng-shui/home-signs" },
      { ten: "Best directions by year", duong: "/en/feng-shui/best-directions" },
      { ten: "Annual afflictions", duong: "/en/feng-shui/annual-afflictions" },
      { ten: "House-building age", duong: "/en/vietnamese-customs/house-building-age" },
    ],
  },
  nhan_tuong: {
    ten: "Face Reading",
    duong: "/en/face-reading",
    tieuDe: "This article covers face reading. What stands out in your mirror?",
    loi: "Walk through a 6-step self-observation mirror guide covering the three zones, five features, and 12 facial palaces — no photo upload needed.",
    nut: "Start face reading guide",
    ngan: "6-step mirror self-observation guide across the 12 facial palaces.",
    diem: [
      "Map of 25 classical facial areas",
      "Classical sources paired with modern context",
      "Private self-check — no photo ever uploaded",
    ],
    kienThuc: [
      { ten: "Areas of the face", duong: "/en/face-reading/face-areas" },
    ],
  },
  tarot: {
    ten: "Tarot",
    duong: "/en/tarot",
    tieuDe: "This article covers tarot. What would you like to ask?",
    loi: "Type your question, shuffle with your own hand, and draw from the 78-card Rider–Waite deck for a direct, grounded reading.",
    nut: "Draw my tarot cards",
    ngan: "Ask one question, shuffle by hand, and read each spread position.",
    diem: [
      "78-card 1909 Rider–Waite artwork",
      "Direct answer first + practical next steps",
      "Questions stay private — never stored on servers",
    ],
    kienThuc: [
      { ten: "All 78 tarot cards", duong: "/en/tarot/cards" },
      { ten: "Card of the day", duong: "/en/today" },
    ],
  },
  ky_mon: {
    ten: "Chinese Metaphysics",
    duong: "/en/chinese-metaphysics",
    tieuDe: "Explore all Eastern & Western timing tools",
    loi: "Compare auspicious dates, lunar calendars, BaZi, Zi Wei Dou Shu, and I Ching in one private workspace.",
    nut: "Explore all tools",
    ngan: "Timing calendars, charts, and sourced readings across nine traditions.",
    diem: [
      "Deterministic calculations, transparent steps",
      "Named classical schools & sources",
      "Free to explore, no account required",
    ],
    kienThuc: [
      { ten: "Auspicious dates", duong: "/en/auspicious-dates" },
      { ten: "Today's overview", duong: "/en/today" },
    ],
  },
  chiem_tinh: {
    ten: "Western Astrology",
    duong: "/en/astrology",
    tieuDe: "This article covers astrology. What is in your birth chart?",
    loi: "Enter your birth date, time, and city for your Sun, Moon, Rising sign, 12 houses, and major aspects computed from astronomical ephemeris.",
    nut: "Draw my birth chart",
    ngan: "Sun, Moon, Ascendant, 12 houses, and aspects from real ephemeris.",
    diem: [
      "Exact cusp & solar ingress timing",
      "Whole Sign & Placidus house options",
      "Cross-reference with your Zi Wei Life Palace",
    ],
    kienThuc: [
      { ten: "The 12 zodiac signs", duong: "/en/astrology/zodiac-signs" },
    ],
  },
  hop_doi: {
    ten: "Compatibility",
    duong: "/en/compatibility",
    tieuDe: "This article covers relationships. How do two charts compare?",
    loi: "Enter two birth dates to see where you naturally align, where friction tends to arise, and how to communicate — with zero compatibility scores.",
    nut: "Compare two birth dates",
    ngan: "Life Path pair dynamics, shared strengths, and friction points — no scores.",
    diem: [
      "Partner, friend, coworker, or family context",
      "No arbitrary scores or pass/fail verdicts",
      "Practical communication prompts for both sides",
    ],
    kienThuc: [
      { ten: "Life Path number pairs", duong: "/en/compatibility/number-pairs" },
      { ten: "Life Path numbers in love", duong: "/en/numerology/love" },
    ],
  },
  xem_ngay: {
    ten: "Calendars & Timing",
    duong: "/en/auspicious-dates",
    tieuDe: "This article covers timing. Which dates fit your plans?",
    loi: "Check the traditional almanac for favorable days, auspicious hours, lunar dates, and annual customs — all calculated deterministically.",
    nut: "Check auspicious dates",
    ngan: "Traditional almanac days, favorable hours, and lunar calendar lookup.",
    diem: [
      "Daily favorable & unfavorable hours",
      "Solar-to-lunar date conversion",
      "Matched against your birth year",
    ],
    kienThuc: [
      { ten: "House-building age", duong: "/en/vietnamese-customs/house-building-age" },
      { ten: "First-footer custom", duong: "/en/vietnamese-customs/first-footer" },
      { ten: "Yearly star custom", duong: "/en/vietnamese-customs/yearly-star" },
      { ten: "Lunar calendar", duong: "/en/lunar-calendar" },
    ],
  },
  chung: {
    ten: "Self-Reflection",
    duong: "/en/numerology",
    tieuDe: "Finished reading? Take a look at your own chart.",
    loi: "Start with your core numbers: enter your birth date and name for four core numbers, three strengths, and three blind spots in 30 seconds.",
    nut: "What is my number?",
    ngan: "Four core numbers, three strengths, and three blind spots in 30 seconds.",
    diem: [
      "Transparent math you can verify step by step",
      "Profile stays privately on your device",
      "Daily reflection prompt on your Today page",
    ],
    kienThuc: [
      { ten: "Life Path numbers 1–33", duong: "/en/numerology/life-path" },
      { ten: "Today's overview", duong: "/en/today" },
    ],
  },
};

export const CHU_BLOG_EN = {
  seoTitle: "Blog — Numerology, Zi Wei Dou Shu, BaZi & Feng Shui · Hieuban",
  seoDesc: "Plain-English articles on numerology, Zi Wei Dou Shu, BaZi, I Ching, feng shui, tarot, and self-reflection — sourced cultural guides beyond the library.",
  eyebrow: "Blog",
  h1: "Blog",
  home: "Home",
  notFound: "Not found",
  breadcrumbAria: "Breadcrumb",
  sidebarAria: "Article sidebar",
  pageOf: (n: number) => `Page ${n}`,
  all: "All",
  allArticles: "All articles",
  latest: "Latest",
  read: "Read",
  minRead: (n: number) => `${n} min read`,
  emptyState: "English articles are on the way — explore our interactive readings and reference library in the meantime.",
  emptyLibraryLink: "Browse the reference library",
  emptyToolsLink: "Explore interactive readings",
  browseByTopic: "Browse by topic",
  browseByTopicSub: "One section per discipline — newest articles first.",
  articleCount: (n: number) => `${n} ${n === 1 ? "article" : "articles"}`,
  topicLatestAbove: "The latest articles for this topic are featured above.",
  moreArticles: "More articles",
  topicCta: (name: string) => `${name} articles`,
  topicsNavAria: "Metaphysics topics",
  categoriesNavAria: "Categories",
  paginationAria: "Pagination",
  prevPage: "← Previous",
  nextPage: "Next →",

  // Category & Topic pages
  categoryEyebrow: "Category",
  categoryEmpty: "No English articles in this category yet.",
  categorySeoTitle: (name: string, n: number) => `${name} — Blog${n > 1 ? ` — Page ${n}` : ""} · Hieuban`,
  categorySeoDesc: (name: string) => `English articles in the ${name} category on Hieuban — cultural reference and practical self-reflection.`,
  topicEyebrow: "Topic",
  topicH1: (name: string) => `${name} Blog: Articles & Practical Guides`,
  topicSeoTitle: (name: string) => `${name} Blog — Articles & Guides · Hieuban`,
  topicSeoDesc: (name: string, short: string) => `${name} articles on the Hieuban blog: ${short}`,
  topicEmpty: "No English articles in this topic yet.",
  tryForYourself: (name: string) => `Try ${name} for yourself`,
  learnTopic: (name: string) => `Learn ${name}`,

  // Article view
  draftNotice: "You are viewing a draft — readers cannot see this version yet.",
  exitPreview: "Exit preview",
  published: "Published",
  updated: "Updated",
  quickAnswer: "Quick answer",
  faqTitle: "Frequently asked questions",
  sourcesTitle: "Sources & references",
  relatedTitle: "Related articles",
  relatedFallbackNote: "Keep exploring",
  disclaimer: "Cultural reference for self-reflection — not a prediction of fate, and not a substitute for medical, legal, or financial advice.",
  backToBlog: "← All articles",

  // Table of Contents
  tocTitle: "Table of contents",
  tocAria: "Table of contents",
  tocReading: "Reading",
  tocProgressAria: "Reading progress",
  tocRemaining: (n: number) => `~${n} min left`,
  tocSections: (n: number) => `${n} ${n === 1 ? "section" : "sections"}`,
  tocBackToTop: "Back to top",
  tocJumpKeys: "jump",
  tocJumpTitle: "Press J for next section, K for previous section",
  tocMobileAria: (title: string, pct: number) => `Table of contents — reading: ${title}, ${pct}% complete`,

  // Author / Editorial Byline
  bylineAria: "Editorial information",
  bylineAuthor: "Author:",
  bylineReviewedBy: "Written & reviewed by:",
  bylineEditorialLead: "Compiled by the Hieuban Editorial Team · Editor-in-Chief",
  bylineEditorialTail: "approved publication",
  bylineExpand: "View editorial details",
  bylineCollapse: "Hide details",
  bylineExpertWritten: "Written by subject specialist",
  bylineReviewed: "Reviewed",
  bylineViReviewer: "Vietnamese edition reviewer",
  bylineSourced: "Compiled from classical texts and reference sources, with citations noted",
  bylineProcess: "Editorial process",

  // CTA
  ctaPersonalFor: (name: string) => `Personalized for ${name}`,
  ctaForYou: (topic: string) => `For you · ${topic}`,
  ctaSavedProfile: "Uses the profile saved on your device — never sent elsewhere.",
  ctaFreeFast: "Free · 30 seconds · no account required.",
  ctaLearnLabel: (topic: string) => `Learn ${topic}:`,
  ctaSideHeading: (topic: string, isGeneral: boolean) => (isGeneral ? "What is your number?" : `Explore your ${topic}`),

  // Inline Quick Lookup widget (OTraBlog)
  lookup: {
    aria: "Quick lookup",
    eyebrowProfile: (name: string) => `Using ${name}'s saved profile`,
    eyebrowDefault: "Try it now — 10 seconds",
    titles: {
      so_chu_dao: "What is your Life Path number?",
      cung_hoang_dao: "What is your Western zodiac sign?",
      nam_theo_tuoi: "How does the upcoming year look for your birth year?",
      huong_hop_tuoi: "Which feng shui directions favor your birth year?",
    },
    day: "Day",
    month: "Month",
    birthYear: "Birth year",
    sex: "Sex",
    male: "Male",
    female: "Female",
    submit: "Check now",
    loading: "Checking…",
    otherPerson: "Check for someone else",
    otherDate: "Try another date",
    errYear: "Enter a 4-digit birth year, such as 1990.",
    errDate: "Please check your birth day and month (Gregorian calendar).",
    errGeneric: "Unable to calculate right now. Please try again in a moment.",
    noteGregorian: "Gregorian calendar. Your birth date is never stored — calculated once and discarded.",
    noteLunar: "Lunar year: if born in Jan–Feb before Lunar New Year, enter the previous year. Nothing is stored.",
    compassAria: (dirs: string[]) => `Four favorable directions: ${dirs.join(", ")}`,
    lifePathSummary: (n: number) => `Your Life Path number is ${n} — the core number describing your overarching direction.`,
    lifePathPrimary: (n: number) => `Read Life Path ${n}`,
    lifePathSecondary: "See all four core numbers",
    zodiacCusp: "You were born near a sign cusp — your exact birth time confirms your Sun sign.",
    zodiacPrimary: (sign: string) => `Read about ${sign}`,
    zodiacSecondary: "Draw full birth chart",
    zodiacFallback: "Draw birth chart",
    yearBadgeStar: "Star",
    yearBadgeTerm: (t: string) => `Cycle: ${t}`,
    yearSummary: (canChi: string, lunarAge: number, year: number, meaning: string) =>
      `${canChi} birth year (age ${lunarAge} by Vietnamese reckoning) in ${year}: ${meaning}`,
    yearNoteCustoms: (items: string[]) =>
      `Traditional customs also note ${items.join(" and ")} this year — see practical context on the year-by-age page.`,
    yearNoteClear: "No Tam Tai or Kim Lau markers this year. Yearly stars are cultural folklore, not chart predictions.",
    yearPrimary: (year: number, birthYear: number) => `${year} overview for ${birthYear}`,
    yearSecondary: (year: number) => `Yearly star table for ${year}`,
    kuaSummary: (quai: string, group: string, dirs: string[]) =>
      `Kua ${quai} (${group}). Four favorable directions: ${dirs.join(", ")} — helpful for doors, desks, and beds.`,
    kuaPrimary: (quai: string) => `Read Kua ${quai} guide`,
    kuaSecondary: "Measure your home",
    kuaFallback: "Measure home direction",
  },

  // Authors (/en/authors, /en/authors/[slug])
  authors: {
    listSeoTitle: "Editorial Team & Authors · Hieuban",
    listSeoDesc: "Meet the people behind Hieuban's content: editorial roles, areas of study, published guides, and review standards.",
    eyebrow: "About our content",
    listH1: "Editorial Team & Authors",
    listIntro:
      "Every reference guide clearly states who is responsible for editorial oversight, who compiled it, and what has been reviewed. Calculations run on our deterministic engine; interpretations are compiled by the editorial team from named classical and modern sources.",
    collabTitle: "Editorial & Practitioner Collaboration",
    collabBody:
      "Are you a serious researcher or practitioner in Zi Wei Dou Shu, BaZi, Feng Shui, the I Ching, Tarot, or Numerology? Reach out to collaborate on reviews and reference guides.",
    collabCta: "Contact our editorial team",
    breadcrumbList: "Authors",
    aboutHeading: "About",
    contributionsHeading: "Editorial contributions on Hieuban",
    viEditionNote:
      "English reference guides are adapted by the Hieuban Editorial Team from our Vietnamese knowledge base under Duc Luan's editorial standards. Review counts below reflect the Vietnamese edition.",
    viReviewerBadge: "Vietnamese edition reviewer",
    statChief: "Vietnamese edition guides as Editor-in-Chief",
    statAuthored: "Vietnamese edition guides authored",
    statReviewed: "Vietnamese edition guides reviewed",
    authoredHeading: "Guides authored (adapted into English)",
    reviewedHeading: "Recently reviewed (Vietnamese edition)",
    processHeading: "How every guide is produced",
    processSteps: [
      {
        title: "Deterministic calculations:",
        body: "Every number, chart, Four Pillars calculation, hexagram, and compass reading is computed by our own deterministic engine and verified against reference charts.",
      },
      {
        title: "Sourced editorial compilation:",
        body: "Interpretations are written from public-domain classical texts and named reference works, following strict editorial rules: always include shadow sides and reflection questions, never predict fate.",
      },
      {
        title: "Editorial review:",
        body: "Vietnamese edition guides are reviewed and approved individually by Duc Luan, with reviewer name and date shown. English editions are adapted from those reviewed foundations.",
      },
    ],
    feedbackHeading: "Suggest a correction",
    feedbackBefore: "Spot a calculation issue or missing citation? Let us know via our",
    feedbackContactLink: "Contact page",
    feedbackOrEmail: "or email",
    feedbackAfter: "— verified corrections are logged and updated promptly.",
    socialPrefix: (name: string, platform: string) => `${name} on ${platform}`,
    areasAria: "Areas of study",
    profileSeoDesc: (name: string, summary: string) =>
      `${name}: ${summary} Editor-in-Chief at Hieuban — credentials, authored guides, and editorial review process.`,
    portraitAlt: (name: string) => `${name} portrait`,
  },

  // Events (/en/events/[slug])
  events: {
    expiredPrefix: "This event has ended. All core tools remain free to use —",
    expiredCta: "explore them now",
    articlesFallbackTitle: "Featured articles",
    faqFallbackTitle: "Frequently asked questions",
    inviteFallbackBtn: "Explore compatibility",
    tools: {
      than_so: { href: "/en/numerology", ten: "Numerology", mo: "4 core numbers from your name and birth date" },
      hom_nay: { href: "/en/today", ten: "Your Today", mo: "Personal Day, lunar date, and daily reflection" },
      hop_doi: { href: "/en/compatibility", ten: "Compatibility", mo: "Compare two birth dates across five relationship types" },
      tu_vi: { href: "/en/zi-wei-dou-shu", ten: "Zi Wei Dou Shu", mo: "12-palace chart, 10-year periods, and annual cycles" },
      bat_tu: { href: "/en/bazi", ten: "BaZi (Four Pillars)", mo: "Four Pillars, five-element balance, and Luck Pillars" },
      kinh_dich: { href: "/en/i-ching", ten: "I Ching", mo: "Cast a hexagram for a specific decision" },
      phong_thuy: { href: "/en/feng-shui", ten: "Feng Shui", mo: "Kua number, favorable directions, and home layout" },
    } as Record<string, { href: string; ten: string; mo: string }>,
  },
} as const;

export const CHUYEN_GIA_EN: Record<string, {
  ten: string;
  vaiTro: string;
  tomTat: string;
  linhVuc: string[];
  gioiThieu: string[];
}> = {
  "duc-luan": {
    ten: "Duc Luan",
    vaiTro: "Founder · Editor-in-Chief · Vietnamese edition reviewer",
    tomTat: "Over 15 years studying Numerology, Zi Wei Dou Shu, BaZi, Feng Shui, and the I Ching.",
    linhVuc: ["Numerology", "Zi Wei Dou Shu", "BaZi", "Feng Shui", "I Ching"],
    gioiThieu: [
      "Duc Luan is the founder and Editor-in-Chief of Hieuban, with over 15 years studying Numerology, Zi Wei Dou Shu, BaZi, Feng Shui, and the I Ching.",
      "He originally authored the Vietnamese edition's 12 Pythagorean Life Path guides — the foundation of the numerology readings on Hieuban — and oversees editorial standards across the entire library, including default school conventions, source requirements, and review criteria.",
      "His guiding principle is straightforward: these traditions are cultural heritage for self-reflection, never verdicts on destiny. Every guide presents both strengths and blind spots, names its school and sources, and stays clear of medical diagnoses, fate predictions, or lucky-charm upsells.",
    ],
  },
};

export const DIR_EN_MAP: Record<string, { label: string; short: string }> = {
  "Bắc": { label: "North", short: "N" },
  "Đông Bắc": { label: "Northeast", short: "NE" },
  "Đông": { label: "East", short: "E" },
  "Đông Nam": { label: "Southeast", short: "SE" },
  "Nam": { label: "South", short: "S" },
  "Tây Nam": { label: "Southwest", short: "SW" },
  "Tây": { label: "West", short: "W" },
  "Tây Bắc": { label: "Northwest", short: "NW" },
  "North": { label: "North", short: "N" },
  "Northeast": { label: "Northeast", short: "NE" },
  "East": { label: "East", short: "E" },
  "Southeast": { label: "Southeast", short: "SE" },
  "South": { label: "South", short: "S" },
  "Southwest": { label: "Southwest", short: "SW" },
  "West": { label: "West", short: "W" },
  "Northwest": { label: "Northwest", short: "NW" },
};
