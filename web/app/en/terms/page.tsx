// EN-ALL — Full English Terms of Use (equally binding upon legal counsel sign-off, owner decision 2026-11-10).
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { TrangPhapLy, type Muc } from "@/components/phap-ly/TrangPhapLy";
import { metaEn } from "@/lib/en/seo";
import { vanHanh } from "@/lib/van-hanh";

export const metadata: Metadata = metaEn({
  title: "Terms of Use — Hieuban",
  description: "Full Terms of Use for Hieuban: cultural reference scope, user responsibilities, privacy of others' birth data, intellectual property, and limitations of liability.",
  path: "/en/terms",
  vi: "/dieu-khoan",
});

export default function Page() {
  const vh = vanHanh();

  const banner = (
    <p className="mt-4 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-fg" data-testid="legal-status-banner">
      English edition — equally binding. Also available in{" "}
      <a href="/dieu-khoan" lang="vi" hrefLang="vi" className="text-gold underline">Vietnamese</a>.
    </p>
  );

  const muc: Muc[] = [
    {
      id: "acceptance",
      tieuDe: "Acceptance of these Terms",
      noiDung: (
        <p>
          By accessing or using Hieuban (hieuban.com), you agree to these Terms of Use, our{" "}
          <Lien href="/en/privacy" className="text-gold underline">Privacy Policy</Lien>, and our{" "}
          <Lien href="/en/disclaimer" className="text-gold underline">Disclaimer</Lien>. If you do not agree, please stop using the site. The service is operated by {vh.chuSoHuu ?? "Hieuban"}.
        </p>
      ),
    },
    {
      id: "nature",
      tieuDe: "Nature and scope of the service",
      noiDung: (
        <>
          <p>
            Hieuban presents Numerology, Tarot, Western Astrology, BaZi (Four Pillars), Zi Wei Dou Shu, Feng Shui, the I Ching, Face Reading, Chinese Almanac calendars, Compatibility, and Decision Advisors as <b>cultural and reflective frameworks</b> — not predictive science.
          </p>
          <ul>
            <li><b>Deterministic calculations:</b> Numbers, lunar conversions, solar terms, charts, hexagrams, and compass calculations are produced by our own calculation engine so identical inputs yield identical outputs.</li>
            <li><b>Editorial knowledge base:</b> Interpretations are curated by the Hieuban editorial team from classical texts and named reference works. See our <Lien href="/en/disclaimer" className="text-gold underline">Disclaimer</Lien> for scope boundaries.</li>
            <li><b>Not professional advice:</b> Nothing on Hieuban constitutes medical, mental-health, legal, financial, investment, tax, or hiring advice.</li>
          </ul>
        </>
      ),
    },
    {
      id: "free-access",
      tieuDe: "Free access and English edition scope",
      noiDung: (
        <ul>
          <li>All tools and reference pages currently open in the English edition are provided free of charge and require no account registration.</li>
          <li>Paid credit features (Stars, annual memberships, and human expert Q&amp;A) are currently available only in the Vietnamese edition and are governed by the billing terms listed there.</li>
          <li>We may improve, modify, or withdraw features at any time without prior notice.</li>
        </ul>
      ),
    },
    {
      id: "acceptable-use",
      tieuDe: "User responsibilities & prohibited conduct",
      noiDung: (
        <ul>
          <li><b>Consent for other people&apos;s data:</b> Do not enter another person&apos;s birth date, birth time, or personal information in Compatibility, Synastry, Zi Wei chart comparison, or Business Co-founder tools without their knowledge and consent.</li>
          <li><b>No harmful or discriminatory decisions:</b> Do not use readings to screen job candidates, make lending or housing decisions, discriminate against anyone, coerce relationships, or engage in fraud or fear-based practices.</li>
          <li><b>Photo-based Face Reading:</b> You must be at least 18 years old and upload or capture photos of yourself only — never photos of minors or other individuals.</li>
          <li><b>No scraping or abuse:</b> Personal, non-commercial use only. Do not bulk-scrape the reference library, automate mass API calls, attempt to reverse-engineer our calculation engine, or disrupt site infrastructure.</li>
        </ul>
      ),
    },
    {
      id: "ip",
      tieuDe: "Content and intellectual property",
      noiDung: (
        <>
          <p>
            The user interface, source code, layout, editorial prose, and curated knowledge-base structures belong to the operator of Hieuban. Classical public-domain texts (such as the I Ching and historical Zi Wei Dou Shu or BaZi treatises) remain in the public domain; modern reference works are summarized and attributed without reproducing copyrighted passages verbatim.
          </p>
          <p>
            You may share your own personal readings and summary cards with attribution to Hieuban (hieuban.com). You may not republish our reference library in bulk or use Hieuban&apos;s outputs to build a competing service without prior written permission.
          </p>
        </>
      ),
    },
    {
      id: "crisis",
      tieuDe: "Crisis support",
      noiDung: (
        <p className="rounded-xl border border-cinnabar/40 bg-cinnabar/10 px-4 py-3 text-fg">
          No chart, number, or card determines your worth or future. If you are in emotional distress or thinking of harming yourself, please seek immediate help from a trusted person or local crisis service: in the US call or text <b>988</b> (Suicide &amp; Crisis Lifeline); in the UK call <b>116 123</b> (Samaritans); in Vietnam call <b>115</b> or <b>111</b>; or contact your local emergency number.
        </p>
      ),
    },
    {
      id: "liability",
      tieuDe: "Disclaimer of warranties & limitation of liability",
      noiDung: (
        <>
          <p>
            Hieuban is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; While we test our calculation engine rigorously and cite our sources carefully, we do not guarantee uninterrupted availability or error-free operation.
          </p>
          <p>
            To the fullest extent permitted by applicable law, Hieuban and its operator are not liable for decisions you make based on reflective or cultural content on this site. Nothing in these Terms excludes liability that cannot legally be excluded under applicable law.
          </p>
        </>
      ),
    },
    {
      id: "governing-law",
      tieuDe: "Governing law, changes, and contact",
      noiDung: (
        <p>
          These Terms are governed by the laws of Vietnam, without limiting any mandatory consumer protections in your jurisdiction. Disputes will first be addressed through good-faith negotiation before being submitted to competent courts in Vietnam. Updates will be posted on this page with an updated effective date. Questions? Reach us via our{" "}
          <Lien href="/en/contact" className="text-gold underline">Contact page</Lien>.
        </p>
      ),
    },
  ];

  return (
    <TrangPhapLy
      ngonNgu="en"
      nhan="Legal"
      tieuDe="Terms of Use"
      duongDan="/en/terms"
      muc={muc}
      thongBaoDau={banner}
      moDau={
        <p>
          These Terms of Use apply whenever you access or use the English edition of Hieuban, with or without an account.
        </p>
      }
    />
  );
}
