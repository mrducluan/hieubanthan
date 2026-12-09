// LANG-1 — Contact (bản Anh). Thông tin lấy từ env (lib/van-hanh.ts) như bản Việt; thiếu thì ghi "being updated".
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { vanHanh } from "@/lib/van-hanh";

export const metadata: Metadata = metaEn({ title: "Contact Hieuban", description: "Send feedback, report a calculation or content error, make a data request, or propose a collaboration with Hieuban.", path: "/en/contact", vi: "/lien-he" });

const CHO = "being updated";
function Thu({ email, chuDe, nhan }: { email: string | null; chuDe: string; nhan: string }) {
  if (!email) return <span className="text-fg-faint">{nhan}: {CHO}</span>;
  return <a className="text-gold underline" href={`mailto:${email}?subject=${encodeURIComponent(chuDe)}`}>{nhan}</a>;
}

export default function Page() {
  const vh = vanHanh();
  return (
    <article className="prose-vn mx-auto max-w-3xl">
      <JsonLd data={ldDuongDanEn([{ ten: "Contact", duong: "/en/contact" }])} />
      <h1>Contact</h1>
      <p className="text-fg-muted">We read every message and reply during working hours (Vietnam time), usually within two working days.</p>
      <h2>Details</h2>
      <ul>
        <li>Email: {vh.email ? <a className="text-gold underline" href={`mailto:${vh.email}`}>{vh.email}</a> : CHO}</li>
        {vh.diaChi && <li>Address: {vh.diaChi}</li>}
        {vh.chuSoHuu && <li className="text-sm text-fg-faint">Operator: {vh.chuSoHuu}{vh.maSo ? ` · Registration no. ${vh.maSo}` : ""}</li>}
      </ul>
      <h2>What do you need?</h2>
      <ul>
        <li><b>Feedback, or a calculation / content error:</b> <Thu email={vh.email} chuDe="Feedback / error report — Hieuban" nhan="Send feedback" />. Please name the page and the school you had selected; you do not need to send your date of birth.</li>
        <li><b>A request about your personal data</b> (view, correct, delete, withdraw consent): <Thu email={vh.emailDuLieu} chuDe="Personal data request" nhan="Send a request" />.</li>
        <li><b>Collaboration, press, or an expert who would like to review content:</b> <Thu email={vh.email} chuDe="Collaboration with Hieuban" nhan="Write to us" />.</li>
      </ul>
      <p className="text-xs text-fg-faint">We only contact you through our official channels listed on the About page. Anyone else using the Hieuban name to sell remedies or ask for transfers is not us.</p>
    </article>
  );
}
