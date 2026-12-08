// EN-ALL — Full English Privacy Policy (equally binding upon legal counsel sign-off, owner decision 2026-11-10).
// Accurately reflects every open English tool and how Hieuban processes personal data.
import type { Metadata } from "next";
import Lien from "@/components/khung/Lien";
import { Bang, TrangPhapLy, type Muc } from "@/components/phap-ly/TrangPhapLy";
import { metaEn } from "@/lib/en/seo";
import { vanHanh } from "@/lib/van-hanh";

export const metadata: Metadata = metaEn({
  title: "Privacy Policy — Hieuban",
  description: "Full Privacy Policy for Hieuban: what data we process across BaZi, Zi Wei Dou Shu, Feng Shui, I Ching, Face Reading, Numerology, Tarot, Western Astrology, and Advisors.",
  path: "/en/privacy",
  vi: "/chinh-sach-rieng-tu",
});

export default function Page() {
  const vh = vanHanh();
  const contactEmail = vh.emailDuLieu
    ? <a href={`mailto:${vh.emailDuLieu}`} className="text-gold underline">{vh.emailDuLieu}</a>
    : <Lien href="/en/contact" className="text-gold underline">our Contact page</Lien>;

  const banner = (
    <p className="mt-4 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-fg" data-testid="legal-status-banner">
      English edition — equally binding. Also available in{" "}
      <a href="/chinh-sach-rieng-tu" lang="vi" hrefLang="vi" className="text-gold underline">Vietnamese</a>.
    </p>
  );

  const muc: Muc[] = [
    {
      id: "summary",
      tieuDe: "30-second summary",
      noiDung: (
        <ul>
          <li><b>By default, your profile stays on your device.</b> Our calculation server uses your name, birth date, birth time, sex, and birthplace in memory to build your reading, then discards them.</li>
          <li><b>No account is required</b> to use any tool in the English edition. We do not build personal profiles on our servers from English sessions.</li>
          <li><b>Your face photos never leave your device.</b> On the Face Reading page, landmark detection runs locally inside your browser; only numeric proportions are sent once you give separate, explicit consent.</li>
          <li><b>We do not sell personal data</b> and we do not run targeted advertising based on your birth chart, questions, or readings.</li>
        </ul>
      ),
    },
    {
      id: "controller",
      tieuDe: "Data controller and legal framework",
      noiDung: (
        <>
          <p>The data controller and processor for Hieuban (hieuban.com) is the operator of Hieuban:</p>
          <ul>
            <li>Operator: {vh.chuSoHuu ?? "Hieuban Editorial & Operations Team"}</li>
            {vh.maSo && <li>Registration no.: {vh.maSo}{vh.noiCap ? ` — ${vh.noiCap}` : ""}</li>}
            {vh.diaChi && <li>Address: {vh.diaChi}</li>}
            <li>Privacy &amp; data requests: {contactEmail}</li>
          </ul>
          <p>
            This policy complies with Vietnam&apos;s Personal Data Protection Law No. 91/2025/QH15 (effective January 1, 2026) and Decree 356/2025/ND-CP, and is written to respect core international privacy principles (purpose limitation, data minimization, explicit consent, and user control).
          </p>
        </>
      ),
    },
    {
      id: "data-table",
      tieuDe: "What data we process, where it lives, and for how long",
      noiDung: (
        <>
          <Bang
            dau={["Data", "When processed", "Where stored", "Retention"]}
            dong={[
              [<b key="p1">Your local profile</b>, "Name, birth date, optional birth time, sex, birthplace (for Numerology, BaZi, Zi Wei Dou Shu, Western Astrology, Feng Shui, Year Ahead, Portrait, Compatibility, and Decision Advisors). Optional life-context toggles (relationship, children, work status) are used only to tailor wording — never stored on our servers.", "Browser localStorage on your device only", "Until you click Clear or delete browser site data"],
              [<b key="p2">Calculation requests</b>, "Whenever you view a chart, numerology reading, hexagram, compatibility view, or advisor reading.", "Processed in memory on our calculation server (Singapore)", "Not stored — discarded immediately after returning the result"],
              [<b key="p3">Another person&apos;s birth details</b>, "When you compare two people in Compatibility, Western Astrology Synastry/Composite, Zi Wei chart comparison, or Business Co-founder Advisor. Please enter another person&apos;s birth data only with their knowledge and consent (or use an invite link so they enter it themselves).", "Used in memory for calculation; optional local partner/business drafts stay in your browser only", "Discarded on server immediately; local notes stay until you delete them"],
              [<b key="p4">Compatibility invite links</b>, "When you create an invite link to compare numbers with someone else.", "Signed token embedded in the URL — contains display name and reduced numbers only (no birth date); not stored in any database", "Link expires after 90 days"],
              [<b key="p5">Tarot &amp; I Ching readings</b>, "Your question, shuffle rhythm hash (computed locally in your browser — raw touch/pointer events stay on device), drawn cards, or coin casts.", "Calculation server in memory only; reading history stays in your browser", "Question is not stored; local history stays until you clear it"],
              [<b key="p6">Feng Shui compass, GPS &amp; home layout</b>, "Phone compass heading, map pin coordinates, or optional GPS location to compute magnetic declination (rounded to ~10 km on your device before calculation). Your home profile and room checks stay in your browser.", "Browser localStorage; rounded declination lookup processed in memory only", "Server discards immediately; local home data stays until cleared"],
              [<b key="p7">Question box &amp; feedback</b>, "Questions entered in module Q&A boxes and optional \"Resonates / Not quite me\" feedback.", "Filtered question logs (dates, emails, phone numbers, and name-like phrases stripped) and anonymous feedback codes on servers in Singapore", "Filtered questions: up to 24 months; feedback codes: up to 12 months"],
              [<b key="p8">AI safety &amp; topic classifier (opt-in / when enabled)</b>, "In BaZi, Zi Wei, and module question boxes, answers are built by our deterministic engine and knowledge base. When the optional AI safety/topic classifier is enabled (currently off on English pages — any start date will be posted here), ONLY the question text — with no name, birth date, or chart — is sent to label safety/crisis signals and topic.", "Third-party AI provider (United States); not stored by us and not used to train AI models", "Transient processing only"],
              [<b key="p9">Usage analytics &amp; error monitoring</b>, "Page views, anonymous interaction events (Google Analytics via Google Tag Manager, PostHog), and technical error reports without request bodies or IP addresses.", "Analytics &amp; monitoring providers (United States / EU)", "Analytics: up to 14 months; error logs: up to 90 days"],
            ]}
          />
          <p>
            <b>IP addresses</b> are one-way hashed in server memory solely for rate-limiting (maximum 24 hours) and are never written to a database or linked to your identity.
          </p>
        </>
      ),
    },
    {
      id: "anh-mat",
      tieuDe: "Face Reading photos & on-device facial landmarks",
      noiDung: (
        <ul>
          <li><b>Your photo never leaves your device.</b> On the <Lien href="/en/face-reading" className="text-gold underline">Face Reading</Lien> page, you may answer the guided mirror survey without any photo, or optionally choose/capture a photo of your own face. Facial landmark detection runs entirely inside your browser using model files served directly by Hieuban; no image is uploaded.</li>
          <li><b>Only numeric coordinates and device-computed ratios are sent — and only after separate consent.</b> When you check the separate consent box (version &ldquo;dm2&rdquo;, effective November 24, 2026; never pre-checked) and click &ldquo;Measure&rdquo;, your browser sends only landmark coordinates, image aspect ratio, and up to 40 numeric indicators (relative proportions, expression estimate, color statistics for cheeks/under-eyes/lips, forehead sharpness) to our calculation server once to compute classical face-reading proportions.</li>
          <li><b>Full user control.</b> Every measured trait is an estimate from a single photo — you can uncheck or override any feature before using it, and you can withdraw consent at any time on the Face Reading page. Coordinates and figures are never stored, never shared with third parties, and never used for biometric identification.</li>
          <li><b>No photo is sent to an AI service</b> on the English pages. You must be at least 18 years old and use only a photo of yourself.</li>
        </ul>
      ),
    },
    {
      id: "consent",
      tieuDe: "How consent works and how to withdraw it",
      noiDung: (
        <>
          <p>We ask for consent at the exact point each feature needs it, using clear buttons or unchecked checkboxes. Silence is never treated as consent, and you can withdraw consent at any time:</p>
          <ul>
            <li><b>Birth profile calculation:</b> Explicit &ldquo;Agree &amp; view results&rdquo; action on first submission. Click &ldquo;Revoke&rdquo; below the profile form or clear your profile at any time to remove it from your browser.</li>
            <li><b>Face Reading landmark measurement:</b> Separate unchecked consent checkbox (&ldquo;dm2&rdquo;) before measuring; withdrawable directly on the Face Reading page.</li>
            <li><b>Analytics cookies:</b> Manage or decline Google Analytics cookies at any time via <b>&ldquo;Cookie settings&rdquo;</b> in the footer of every English page.</li>
            <li><b>Other people&apos;s data:</b> In Compatibility, Synastry, and Co-founder tools, you confirm that the other person knows and consents before entering their birth details.</li>
          </ul>
        </>
      ),
    },
    {
      id: "processors",
      tieuDe: "Service providers and cross-border processing",
      noiDung: (
        <>
          <p>We minimize what any service provider receives and only work with providers under written confidentiality and security obligations:</p>
          <ul>
            <li><b>Web hosting &amp; calculation servers (Singapore):</b> Runs the site and deterministic calculation engine; discards birth data immediately after computing.</li>
            <li><b>Satellite map provider (Google Maps, United States):</b> Loaded only when you click to open the satellite map on the Feng Shui page to pick your home&apos;s direction; Hieuban does not store map coordinates.</li>
            <li><b>Analytics &amp; technical error monitoring (United States / EU):</b> Page-level and anonymous event metrics; never receives your name, birth date, or reading content.</li>
            <li><b>AI safety/topic classifier (United States, when enabled):</b> Receives question text only (no identity or birth chart) to recognize crisis or out-of-scope requests. Do not include personal identifiers (phone numbers, addresses, full names) in free-text question boxes.</li>
          </ul>
        </>
      ),
    },
    {
      id: "rights",
      tieuDe: "Your privacy rights and choices",
      noiDung: (
        <ul>
          <li><b>Access, correction, deletion, and withdrawal:</b> Clear your saved profile, home layout, reading history, or local partner drafts directly in your browser at any time, or email {contactEmail} for any request regarding filtered logs or data held by Hieuban.</li>
          <li><b>Age requirement:</b> Hieuban is intended for users aged 16 and older (18 and older for photo-based Face Reading). Users under 16 should use the site only with parental or guardian permission.</li>
          <li><b>Cookies &amp; browser storage:</b> Essential localStorage holds your local profile, display preferences, and cookie choice. Optional analytics cookies (<code>_ga</code>) can be turned off at any time using <b>&ldquo;Cookie settings&rdquo;</b> in the footer.</li>
        </ul>
      ),
    },
    {
      id: "security-updates",
      tieuDe: "Security and policy updates",
      noiDung: (
        <p>
          All traffic is encrypted over HTTPS, secrets are stored strictly server-side, and server logs omit request payloads. If a data breach occurs, we will notify relevant authorities and affected users within statutory timeframes. Material changes to this policy will be posted here with an updated effective date, and we will ask for renewed consent where required.
        </p>
      ),
    },
  ];

  return (
    <TrangPhapLy
      ngonNgu="en"
      nhan="Legal"
      tieuDe="Privacy Policy"
      duongDan="/en/privacy"
      muc={muc}
      thongBaoDau={banner}
      moDau={
        <p>
          This Privacy Policy explains what data Hieuban processes across all tools in the English edition, where that data lives, how long it is kept, and how you control it.
        </p>
      }
    />
  );
}
