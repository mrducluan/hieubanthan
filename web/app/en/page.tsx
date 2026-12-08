// EN-ALL — English homepage: interactive profile entry hero + full Eastern & Western self-understanding catalog.
import { Suspense } from "react";
import type { Metadata } from "next";
import {
  ArrowRight, BookOpen, Briefcase, CalendarCheck, CalendarDays, CalendarRange, Compass,
  HeartHandshake, Layers, ListChecks, Repeat, ShieldCheck, Sparkles, Sun, Target, Zap,
} from "lucide-react";
import Lien from "@/components/khung/Lien";
import { CoVietNam } from "@/components/khung/CoNgonNgu";
import { JsonLd } from "@/components/seo/JsonLd";
import { HinhBauTroi, HinhMang, type KieuMang } from "@/components/minh-hoa/TrangTri";
import { CuaVao } from "@/components/hoso/CuaVao";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { DiemMuLuot } from "@/components/trang-chu/DiemMuLuot";
import { SoSanhChatbot } from "@/components/trang-chu/SoSanhChatbot";
import { HoiQuyetDinh } from "@/components/trang-chu/HoiQuyetDinh";
import { NgayTotTrangChu } from "@/components/hoang-lich/NgayTotTrangChu";
import { taoChu } from "@/lib/chu-trang";
import { CHU_TRANG_CHU, SO_DIEM_MU } from "@/lib/chu/trang-chu";
import { metaEn } from "@/lib/en/seo";
import { siteUrl, urlDayDu } from "@/lib/seo";

export const metadata: Metadata = metaEn({
  title: "Hieuban — Free Eastern & Western Self-Understanding Tools",
  description: "Explore BaZi, Zi Wei Dou Shu, Feng Shui, I Ching, Face Reading, Numerology, Tarot, Western Astrology, and Chinese Almanac tools in one private profile. Sourced and free.",
  path: "/en",
  vi: "/",
});

const EASTERN: { href: string; testId: string; ten: string; mo_ta: string; kieu: KieuMang }[] = [
  { href: "/en/bazi", testId: "vao-bazi", kieu: "bat-tu", ten: "BaZi (Four Pillars)",
    mo_ta: "Four Pillars by solar terms, Five-Element balance, Day Master, Useful God read two ways, and 10-year Luck Pillars." },
  { href: "/en/zi-wei-dou-shu", testId: "vao-zi-wei", kieu: "tu-vi", ten: "Zi Wei Dou Shu",
    mo_ta: "12-palace Purple Star chart with main stars, brightness, Four Transformations, 10-year periods, and the next 3 months." },
  { href: "/en/feng-shui", testId: "vao-feng-shui", kieu: "phong-thuy", ten: "Feng Shui",
    mo_ta: "Eight Mansions Kua number, phone compass and map direction tool, Flying Stars, and zero-cost room-by-room adjustments." },
  { href: "/en/i-ching", testId: "vao-i-ching", kieu: "kinh-dich", ten: "I Ching",
    mo_ta: "Cast three coins six times or enter your own tosses for all 64 hexagrams, changing lines, and classical texts." },
  { href: "/en/face-reading", testId: "vao-face-reading", kieu: "nhan-tuong", ten: "Face Reading",
    mo_ta: "Guided mirror check or on-device facial proportions (photos never leave your device) with an eight-chapter reading." },
];

const WESTERN: { href: string; testId: string; ten: string; mo_ta: string; kieu: KieuMang; nut: string }[] = [
  { href: "/en/numerology", testId: "vao-numerology", kieu: "than-so", ten: "Numerology",
    mo_ta: "Life Path, Expression, Soul Urge, and Personality numbers across Pythagorean, Chaldean, and David A. Phillips schools.", nut: "Get my numbers" },
  { href: "/en/tarot", testId: "vao-tarot", kieu: "tarot", ten: "Tarot",
    mo_ta: "Ask one clear question, shuffle by hand, draw from 78 sourced cards, and get a straight answer with 72-hour next steps.", nut: "Draw a spread" },
  { href: "/en/astrology", testId: "vao-astrology", kieu: "chiem-tinh", ten: "Western Astrology",
    mo_ta: "12-sign birth chart wheel, Ptolemaic dignities, aspect grid, live transit bi-wheel, synastry, and an East–West bridge.", nut: "Open birth chart" },
];

const DAILY_AND_COMBINED = [
  { href: "/en/today", icon: Sun, ten: "Your Day", mo_ta: "Personal Day number, Chinese almanac rhythm, and one reflection question." },
  { href: "/en/auspicious-dates", icon: CalendarCheck, ten: "Auspicious Dates", mo_ta: "Yellow/Black Path days, lucky hours, and date search filtered by birth year." },
  { href: "/en/lunar-calendar", icon: CalendarDays, ten: "Lunar Calendar", mo_ta: "Lunar New Year, leap months, solar terms, and new/full moons by year." },
  { href: "/en/lunar-converter", icon: Repeat, ten: "Lunar–Solar Converter", mo_ta: "Convert Gregorian and lunar dates both ways with stem-branch details." },
  { href: "/en/year-ahead", icon: CalendarRange, ten: "Your Year Ahead", mo_ta: "The next 3 and 12 months combining Numerology, BaZi, Zi Wei, and customs." },
  { href: "/en/portrait", icon: Layers, ten: "Combined Portrait", mo_ta: "Zi Wei, BaZi, and Face Reading side by side: where they agree and where they differ." },
  { href: "/en/compatibility", icon: HeartHandshake, ten: "Compatibility", mo_ta: "Compare two people by relationship role — flow, friction, and shared habits. No scores." },
  { href: "/en/advisor", icon: Target, ten: "Decision Advisor", mo_ta: "Opening a shop, buying a home, changing jobs: three separate lenses and timing." },
  { href: "/en/business-advisor", icon: Briefcase, ten: "Business & Co-founder Advisor", mo_ta: "Partnership roles for 2–4 co-founders, business decisions, and private local notes." },
] as const;

const CUSTOMS = [
  { href: "/en/vietnamese-customs/yearly-star", ten: "Yearly Star (Sao Han)" },
  { href: "/en/vietnamese-customs/house-building-age", ten: "House-Building & Wedding Age" },
  { href: "/en/vietnamese-customs/first-footer", ten: "Lunar New Year First-Footer" },
  { href: "/en/born-abroad", ten: "Born Abroad Time-Zone Guide" },
] as const;

const FAQ: [string, string][] = [
  ["Is any of this a prediction?", "No. Every system here is presented as a cultural framework for reflection and structured thinking — never a forecast of future events or a substitute for medical, legal, psychological, or financial advice."],
  ["How is Hieuban different from asking a general AI chatbot?", "All calculations (numbers, lunar dates, BaZi pillars, Zi Wei stars, astrological degrees, hexagrams) are computed by one deterministic engine with step-by-step transparency. Meanings come from named classical and reference texts, not improvisation."],
  ["Does it cost anything? Do I need an account?", "All tools and reference libraries in the English edition are free and require no account. Your birth profile stays in your browser by default."],
  ["Can I switch between English and Vietnamese?", "Yes. Use the language switcher in the header or footer on any page — your local profile stays intact in your browser across both editions."],
];

export default function Page() {
  const c = taoChu(CHU_TRANG_CHU, null, "en");
  return (
    <div className="space-y-16 md:space-y-24">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebPage",
            "@id": `${urlDayDu("/en")}#webpage`,
            name: "Hieuban — Eastern & Western Self-Understanding",
            url: urlDayDu("/en"),
            inLanguage: "en-US",
            isPartOf: { "@id": `${siteUrl()}/#website` },
            publisher: { "@id": `${siteUrl()}/#to-chuc` },
          },
          {
            "@type": "WebApplication",
            name: "Hieuban",
            url: urlDayDu("/en"),
            applicationCategory: "LifestyleApplication",
            operatingSystem: "Web",
            inLanguage: "en-US",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
          {
            "@type": "FAQPage",
            inLanguage: "en-US",
            mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ],
      }} />

      {/* Interactive Hero */}
      <section className="relative grid items-center gap-8 md:pt-4 lg:grid-cols-[minmax(0,31rem)_minmax(0,1fr)] lg:gap-12" data-testid="hero">
        <div>
          <p className="eyebrow flex items-center gap-2 !text-xs !tracking-[0.12em] !text-fg-muted">
            <Sparkles className="size-3.5 shrink-0 text-gold" aria-hidden /> Hieuban · Free · No sign-up
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-[1.08] sm:text-5xl">
            Know yourself across <span className="text-gradient-gold italic">Eastern &amp; Western</span> traditions.
          </h1>
          <DiemMuLuot className="mt-4 sm:mt-5 lg:mt-4" nhan={c("diem_mu.nhan")}
            cau={Array.from({ length: SO_DIEM_MU }, (_, i) => c(`diem_mu.cau_${i + 1}`))} />
          <p className="mt-3 text-base leading-relaxed text-fg-muted sm:text-lg">
            One private profile unlocks BaZi, Zi Wei Dou Shu, Feng Shui, I Ching, Face Reading, Numerology, Tarot, and Western Astrology. Transparent math, named sources, and counter-questions — for reflection, not verdicts.
          </p>
          <div className="mt-5 sm:mt-6">
            <CuaVao />
          </div>
        </div>
        <div className="relative flex flex-col items-center">
          <div className="pointer-events-none absolute inset-[8%] rounded-full bg-gold/10 blur-3xl" aria-hidden />
          <HinhBauTroi className="relative mx-auto max-w-[19rem] sm:max-w-[24rem] lg:max-w-[32rem]" />
          <ul className="relative mt-4 flex flex-wrap justify-center gap-2 text-xs text-fg-muted sm:text-sm" aria-label="Core principles">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-surface/50 px-3 py-1 backdrop-blur">
              <Zap className="size-3.5 text-jade" aria-hidden /> No account needed
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-surface/50 px-3 py-1 backdrop-blur">
              <ListChecks className="size-3.5 text-gold" aria-hidden /> You decide what rings true
            </li>
          </ul>
        </div>
      </section>

      {/* Today's Almanac & Lucky Hours */}
      <Suspense fallback={null}><NgayTotTrangChu className="hien-dan" /></Suspense>

      {/* Why read here vs general chatbots */}
      <section aria-labelledby="why-here">
        <TieuDeMuc id="why-here" nho={c("so_sanh.nho")} lon={c("so_sanh.lon")} mo_ta={c("so_sanh.mo_ta")} />
        <SoSanhChatbot c={c} />
      </section>

      {/* Western & Symbolic */}
      <section aria-labelledby="western-tools">
        <TieuDeMuc
          id="western-tools"
          nho="Western & Symbolic"
          lon="Start with numbers, cards, or your birth sky"
          mo_ta="Every reading opens with clear takeaways, shows how it was calculated, and cites its reference tradition."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WESTERN.map((m) => (
            <article key={m.href} className="glass group flex flex-col rounded-2xl p-6 transition-colors hover:border-gold/50">
              <HinhMang kieu={m.kieu} className="h-14 self-start origin-left transition-transform duration-300 group-hover:scale-105" />
              <h3 className="mt-4 font-serif text-2xl">{m.ten}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">{m.mo_ta}</p>
              <Lien href={m.href} className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-gold px-5 py-2 text-sm font-medium text-bg hover:opacity-90" data-testid={m.testId}>
                {m.nut} <ArrowRight className="size-4" aria-hidden />
              </Lien>
            </article>
          ))}
        </div>
      </section>

      {/* Eastern Classics */}
      <section aria-labelledby="eastern-tools">
        <TieuDeMuc
          id="eastern-tools"
          nho="Eastern Classics"
          lon="Five classical traditions, one deterministic engine"
          mo_ta="Built on historical time zones, solar terms, and Vietnamese/Chinese lunar calendars — with school switches whenever traditions disagree."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EASTERN.map((m) => (
            <Lien key={m.href} href={m.href} data-testid={m.testId}
              className="glass group flex flex-col rounded-2xl p-5 transition-colors hover:border-gold/50 sm:p-6">
              <HinhMang kieu={m.kieu} className="h-14 self-start origin-left transition-transform duration-300 group-hover:scale-105" />
              <h3 className="mt-4 font-serif text-xl">{m.ten}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-fg-muted">{m.mo_ta}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold">
                Explore <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Lien>
          ))}
          <Lien href="/en/chinese-metaphysics"
            className="glass group flex flex-col justify-between rounded-2xl border-gold/30 bg-gold/[0.04] p-5 transition-colors hover:border-gold/60 sm:p-6">
            <div>
              <Compass className="size-7 text-gold" aria-hidden />
              <h3 className="mt-4 font-serif text-xl">All Systems &amp; Comparison</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                Not sure where to start? Compare what each system needs, what question it answers best, and which classical texts it draws from.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-gold">
              Browse the guide <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </Lien>
        </div>
      </section>

      {/* Ask Decision Advisor */}
      <section aria-labelledby="ask-decision" className="hien-dan" data-testid="khoi-hoi-quyet-dinh">
        <TieuDeMuc id="ask-decision" nho={c("cv.nho")} lon={c("cv.lon")} mo_ta={c("cv.mo_ta")} />
        <HoiQuyetDinh chu={{ nho: c("cv.nho"), o_goi_y: c("cv.o_goi_y"), nut: c("cv.nut"), chip_nhan: c("cv.chip_nhan"), ghi_chu: c("cv.ghi_chu"), lien_kinh_doanh: c("cv.lien_kinh_doanh") }} />
      </section>

      {/* Daily, Combined & Advisor */}
      <section aria-labelledby="daily-combined">
        <TieuDeMuc
          id="daily-combined"
          nho="Daily, Combined & Decisions"
          lon="Calendars, compatibility, and decision lenses"
          mo_ta="Put multiple traditions side by side for daily rhythm, relationships, year-ahead planning, and practical life or business decisions."
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DAILY_AND_COMBINED.map(({ href, icon: Icon, ten, mo_ta }) => (
            <li key={href}>
              <Lien href={href} className="glass group flex h-full items-start gap-3 rounded-2xl p-4 transition-colors hover:border-gold/50 sm:p-5">
                <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg text-fg">{ten}</span>
                  <span className="mt-1 block text-sm leading-snug text-fg-muted">{mo_ta}</span>
                </span>
                <ArrowRight className="mt-1 size-4 shrink-0 text-fg-faint transition-transform group-hover:translate-x-1 group-hover:text-gold" aria-hidden />
              </Lien>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
          <span className="text-xs font-medium uppercase tracking-wider text-fg-faint">Vietnamese customs &amp; diaspora:</span>
          {CUSTOMS.map((c) => (
            <Lien key={c.href} href={c.href} className="text-gold underline-offset-4 hover:underline">{c.ten}</Lien>
          ))}
        </div>
      </section>

      {/* How a reading is built */}
      <section className="grid gap-6 lg:grid-cols-2" aria-labelledby="how-built">
        <div className="glass rounded-2xl p-6 sm:p-8">
          <p className="eyebrow">Method</p>
          <h2 id="how-built" className="mt-2 font-serif text-2xl sm:text-3xl">How a reading is built</h2>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-fg-muted">
            <li><b className="text-fg">Calculate deterministically.</b> Same input always produces the same chart, numbers, or hexagram, with step-by-step math shown.</li>
            <li><b className="text-fg">Look up named sources.</b> Meanings come from documented traditions — Pythagorean, Chaldean, Phillips, Waite (1910), Book T, classical BaZi, Zi Wei, Feng Shui, and I Ching texts.</li>
            <li><b className="text-fg">Show disagreements openly.</b> When two schools differ, we explain why and let you compare both instead of hiding the choice.</li>
            <li><b className="text-fg">You verify.</b> Every reading pairs strengths with blind spots and reflection questions so you decide what fits your real life.</li>
          </ol>
        </div>
        <div className="glass flex flex-col justify-between rounded-2xl p-6 sm:p-8">
          <div>
            <p className="eyebrow">Reference &amp; Trust</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl">Explore the reference library</h2>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              Browse hundreds of sourced reference pages covering Life Path numbers, all 78 tarot cards, 64 I Ching hexagrams, 14 Zi Wei main stars, 12 zodiac signs, 8 Kua direction profiles, and plain-English glossary definitions.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Lien href="/en/library" className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-4 py-2 text-sm font-medium text-gold hover:bg-gold/20">
                <BookOpen className="size-4" aria-hidden /> Reference Library
              </Lien>
              <Lien href="/en/glossary" className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">
                Glossary
              </Lien>
              <Lien href="/en/about" className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm text-fg-muted hover:border-gold/50 hover:text-fg">
                About &amp; Method
              </Lien>
            </div>
          </div>
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-line/60 bg-bg/40 p-4 text-xs leading-relaxed text-fg-muted">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-jade" aria-hidden />
            <p>
              <b className="text-fg">Private by default.</b> Your profile stays in your browser and is discarded by our server after calculation. Also available in{" "}
              <a href="/" lang="vi" hrefLang="vi" className="inline-flex items-center gap-1.5 text-gold underline-offset-4 hover:underline"><CoVietNam className="inline h-3.5 w-5" /> Vietnamese</a>.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl" aria-labelledby="faq-en">
        <h2 id="faq-en" className="font-serif text-2xl sm:text-3xl">Common questions</h2>
        <dl className="mt-4 divide-y divide-line/50 rounded-2xl border border-line/60">
          {FAQ.map(([q, a]) => (
            <div key={q} className="px-5 py-4">
              <dt className="font-medium text-fg">{q}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
