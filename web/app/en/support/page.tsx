// /en/support — ủng hộ nhà phát triển cho bản Anh (quà tặng tự nguyện). PayPal = LIÊN KẾT ra paypal.com (env UNG_HO_PAYPAL, lib/ung-ho.ts),
// không nhúng script, không mở CSP. Ví crypto dùng chung env UNG_HO_VI với bản Việt. Không ngân hàng Việt Nam ở bản Anh.
import type { Metadata } from "next";
import { HeartHandshake, Wallet } from "lucide-react";
import Link from "@/components/khung/Lien";
import { NutChep } from "@/components/ung-ho/NutChep";
import { JsonLd } from "@/components/seo/JsonLd";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { dsViUngHo, paypalUngHo } from "@/lib/ung-ho";

export const metadata: Metadata = metaEn({ title: "Support Hieuban — a voluntary gift to the team", description: "Hieuban keeps most tools free, with no targeted ads and no data sales. If it helped you, you can leave a voluntary gift via PayPal.", path: "/en/support", vi: "/ung-ho" });

export default function Page() {
  const paypal = paypalUngHo(), vi = dsViUngHo();
  return (
    <article className="mx-auto max-w-2xl">
      <JsonLd data={ldDuongDanEn([{ ten: "Support", duong: "/en/support" }])} />
      <p className="eyebrow">Support</p>
      <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">Support the Hieuban team</h1>
      <p className="mt-4 text-fg-muted">
        Hieuban keeps most of its tools free, with no targeted advertising and no sale of your data. Servers, writing and
        reviewing the content are paid for by a small team. If the site helped you, a gift of any size gives us a reason to keep going.
      </p>

      {paypal && (
        <section className="glass mt-8 space-y-3 rounded-2xl p-5" data-testid="ung-ho-paypal">
          <h2 className="font-serif text-xl">Give through PayPal</h2>
          <p className="text-sm text-fg-muted">You choose the amount on PayPal&apos;s own page. We never see your card or PayPal login.</p>
          <a href={paypal} target="_blank" rel="noopener noreferrer" data-testid="ung-ho-paypal-nut"
            className="btn-primary-v2 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
            <HeartHandshake className="size-4" aria-hidden /> Support Hieuban via PayPal
          </a>
          <p className="text-xs text-fg-faint">Opens paypal.com in a new tab.</p>
        </section>
      )}

      {vi.length > 0 && (
        <section className="glass mt-6 space-y-4 rounded-2xl p-5" data-testid="ung-ho-vi">
          <h2 className="flex items-center gap-2 font-serif text-xl"><Wallet className="size-5 text-gold" aria-hidden /> Crypto wallets</h2>
          <ul className="space-y-3">
            {vi.map((v) => (
              <li key={v.diaChi}>
                <p className="text-sm font-medium text-fg">{v.mang}</p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="flex-1 break-all rounded-lg bg-surface px-3 py-2 text-xs text-fg sm:text-sm">{v.diaChi}</code>
                  <NutChep chu={v.diaChi} nhan={v.mang} aria={`Copy ${v.mang} wallet address`} />
                </div>
              </li>
            ))}
          </ul>
          <p className="text-xs text-fg-faint">Check the <b>network</b> before you send — a transfer on the wrong network cannot be recovered.</p>
        </section>
      )}

      {!paypal && vi.length === 0 && <p className="mt-8 text-fg-faint" data-testid="ung-ho-chua-co">Ways to support us are being set up.</p>}

      <section className="mt-8 space-y-2 text-sm leading-relaxed text-fg-muted">
        <h2 className="flex items-center gap-2 font-serif text-xl text-fg"><HeartHandshake className="size-5 text-gold" aria-hidden /> Good to know</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>This is a <b className="text-fg">voluntary gift</b> to the team, not a purchase: it is not exchanged for anything, comes with no perks, and is not refundable.</li>
          <li>The English pages are free to use; nothing here is a payment for a reading.</li>
          <li>We will never message you asking for a transfer. Trust only the details shown on this page (hieuban.com/en/support).</li>
          <li>Questions about a gift? See <Link href="/en/contact" className="text-gold hover:underline">Contact</Link>.</li>
        </ul>
      </section>
    </article>
  );
}
