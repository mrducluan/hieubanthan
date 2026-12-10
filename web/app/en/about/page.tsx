// LANG-1 — About (bản Anh): thông tin nhận diện + phương pháp + nguồn, cùng một câu định nghĩa thương hiệu với schema Organization
// (ENT-1). Chỉ nói điều hệ thống đang làm; bản Việt (/gioi-thieu) là trang đầy đủ.
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { DINH_NGHIA_THUONG_HIEU_EN, siteUrl, urlDayDu } from "@/lib/seo";
import { vanHanh } from "@/lib/van-hanh";

export const metadata: Metadata = metaEn({ title: "About Hieuban — method and sources", description: "Who writes Hieuban, how every reading is calculated, and which classical books the meanings come from. Reflection, not prediction.", path: "/en/about", vi: "/gioi-thieu" });

const NGUON: [string, string][] = [
  ["I Ching", "Zhou Yi (Classic and Ten Wings), Mei Hua Yi Shu, Zeng Shan Bu Yi"],
  ["Zi Wei Dou Shu", "Zi Wei Dou Shu Quan Shu, Dou Shu Gu Sui Fu; the Vietnamese Southern School"],
  ["BaZi", "Yuan Hai Zi Ping, Zi Ping Zhen Quan, Di Tian Sui, San Ming Tong Hui"],
  ["Feng Shui", "Yang Zhai San Yao (Eight Mansions), Shen Shi Xuan Kong Xue, Zang Shu"],
  ["Numerology", "Modern Pythagorean numerology; David A. Phillips (Ruling Number, 4 Pyramids); Chaldean compound numbers after Cheiro"],
  ["Tarot", "A. E. Waite, The Pictorial Key (1910); Book T; S. L. MacGregor Mathers (1888)"],
];

export default function Page() {
  const vh = vanHanh();
  return (
    <article className="prose-vn mx-auto max-w-3xl">
      <JsonLd data={ldDuongDanEn([{ ten: "About", duong: "/en/about" }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", inLanguage: "en", url: urlDayDu("/en/about"), name: "About Hieuban", mainEntity: { "@id": `${siteUrl()}/#to-chuc` } }} />
      <h1>About Hieuban</h1>
      <p className="text-fg-muted">{DINH_NGHIA_THUONG_HIEU_EN}</p>
      <h2>What we do</h2>
      <p>Eastern and Western traditions in one place, explained in plain language, with the calculation shown. The aim is not to predict your future but to give you one more mirror for your character, your rhythm and your choices.</p>
      <h2>How a reading is built</h2>
      <ul>
        <li><b>Calculated, not improvised.</b> Numbers, charts, hexagrams and directions come from one deterministic engine: the same input always gives the same result, and every step can be shown.</li>
        <li><b>Looked up, with sources.</b> Meanings come from a written knowledge base prepared by our editorial team, each entry with its source and school. Language models only smooth the phrasing at the end and cannot add a fact.</li>
        <li><b>Schools are named.</b> Where traditions disagree (for example the lunar calendar, the hour boundary, or how a chart is cast), the page says which one it follows and lets you compare another.</li>
      </ul>
      <h2>Who writes it</h2>
      <p>Content is edited by Duc Luan, founder and editor-in-chief, who has researched numerology, Zi Wei Dou Shu, BaZi, feng shui and the I Ching for more than fifteen years. The Hieuban editorial team prepares the interpretations from classical texts and reference books under his rules; pages reviewed by a named expert say so, with the date.</p>
      <h2>Sources</h2>
      <table>
        <thead><tr><th>Tradition</th><th>Books and schools we draw on</th></tr></thead>
        <tbody>{NGUON.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
      </table>
      <p>Classical texts we quote word for word are in the public domain. Modern books are summarised and credited, never copied.</p>
      <h2>Our promises</h2>
      <ul>
        <li>No fear: no diagnoses, no predictions of accidents or death, no “remedies” to buy.</li>
        <li>Your data stays yours: your profile lives in your browser by default. See the <Lien href="/en/privacy" className="text-gold hover:underline">privacy summary</Lien>.</li>
        <li>Everything is for reflection and self-understanding, not a substitute for a doctor, a lawyer or a financial adviser. See the <Lien href="/en/disclaimer" className="text-gold hover:underline">disclaimer</Lien>.</li>
      </ul>
      <h2>Official identity</h2>
      <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[10rem_1fr]">
        <dt className="text-fg-faint">Brand</dt><dd>Hieuban (also written Hieu Ban Than)</dd>
        <dt className="text-fg-faint">Website</dt><dd><a href={siteUrl()} className="underline">hieuban.com</a></dd>
        {vh.email && <><dt className="text-fg-faint">Contact</dt><dd><a href={`mailto:${vh.email}`} className="underline">{vh.email}</a></dd></>}
      </dl>
      <p className="text-xs text-fg-faint">Geographic place data outside Vietnam: <a href="https://www.geonames.org" rel="noopener" className="underline">GeoNames</a>, licensed CC BY 4.0. The full Vietnamese page is <Lien href="/gioi-thieu" hrefLang="vi" className="text-gold hover:underline">Vietnamese About page</Lien>.</p>
    </article>
  );
}
