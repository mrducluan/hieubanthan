// LANG-1 — Disclaimer (bản Anh): tóm tắt cùng nội dung /mien-tru-trach-nhiem. Bản ràng buộc là bản tiếng Việt.
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";

export const metadata: Metadata = metaEn({ title: "Disclaimer — what Hieuban does and does not do", description: "Hieuban readings are cultural references for reflection, not predictions. What the system will not answer, and where to get real help.", path: "/en/disclaimer", vi: "/mien-tru-trach-nhiem" });

export default function Page() {
  return (
    <article className="prose-vn mx-auto max-w-3xl">
      <JsonLd data={ldDuongDanEn([{ ten: "Disclaimer", duong: "/en/disclaimer" }])} />
      <h1>Disclaimer</h1>
      <p className="text-fg-muted">A plain-language summary. The binding text is the Vietnamese <Lien href="/mien-tru-trach-nhiem" hrefLang="vi" className="text-gold hover:underline">Vietnamese disclaimer</Lien> and <Lien href="/dieu-khoan" hrefLang="vi" className="text-gold hover:underline">Vietnamese Terms</Lien>.</p>
      <h2>A reference to think with, not a prediction</h2>
      <p>Numerology, Zi Wei Dou Shu, BaZi, the I Ching, feng shui, tarot and the other systems here have long cultural histories, but <b>they have not been shown by science to predict the future</b>. We present them as lenses for looking at yourself. Each reading separates three layers: how it was <b>calculated</b>, how it is <b>interpreted</b> from the knowledge base, and what is left for you to <b>reflect on</b>.</p>
      <h2>What the system does not answer</h2>
      <ul>
        <li>A date of death, lifespan, accidents, a diagnosis or prognosis, or whether you have a specific illness. On health, a reading may only point to body areas that classical books say deserve care, to when it is sensible to get a check-up, and to years to take extra care. These are preventive reminders, never a substitute for a doctor.</li>
        <li>Lottery numbers, betting, stock picks, or when to buy or sell assets.</li>
        <li>Whether to hire, fire, lend to or marry a particular person based on their birth date.</li>
        <li>A “match” score to decide a relationship. Compatibility pages describe how two people differ.</li>
      </ul>
      <h2>If you are in crisis</h2>
      <p className="rounded-xl border border-cinnabar/40 bg-cinnabar/10 px-4 py-3 text-fg">No number, chart or hexagram decides your worth. If you are thinking of harming yourself or are in danger, contact local emergency services or a crisis line right now (in the US call or text 988; in the UK Samaritans 116 123; elsewhere, findahelpline.com). Talk to someone you trust today.</p>
      <h2>How the content is made</h2>
      <ul>
        <li><b>Calculation</b> is done by Hieuban’s own deterministic engine: the same input always gives the same result.</li>
        <li><b>Interpretation</b> is written by the Hieuban editorial team from classical texts and reference books, under editor-in-chief Duc Luan.</li>
        <li><b>Question boxes</b> may use automated phrasing to rewrite results that were already calculated. It may only rephrase existing data and may not add facts.</li>
      </ul>
      <h2>Schools differ</h2>
      <p>These traditions genuinely disagree on some points (the lunar calendar, the hour boundary, house rules). We do not quietly pick for you: the default follows the most common practice in Vietnam, you can switch to compare, and each page says which school it uses.</p>
      <h2>The decision is yours</h2>
      <p>You are responsible for your own decisions. For health, legal, financial or psychological matters, ask a qualified professional.</p>
    </article>
  );
}
