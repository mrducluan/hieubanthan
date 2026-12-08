// CHANG-4 — trang nhận thẻ "Bản đồ sao của tôi".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaSao, tuTuMa } from "@/lib/ma-moi";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { CUNG_HOANG_DAO_EN, MOI_SAO_EN, tenTheSaoEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { MOI_SAO, tenTheSao } from "@/lib/the-sao";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaSao(ma);
  if (!nd) return { title: en ? "Birth chart card" : "Thẻ bản đồ sao", robots: { index: false } };
  const sun = en ? (CUNG_HOANG_DAO_EN[nd.s[0]] ?? nd.s[1]) : nd.s[1];
  const moon = nd.m ? (en ? (CUNG_HOANG_DAO_EN[nd.m[0]] ?? nd.m[1]) : nd.m[1]) : null;
  const title = en
    ? `${tenTheSaoEn(nd.t)} — Sun in ${sun}${moon ? `, Moon in ${moon}` : ""}`
    : `${tenTheSao(nd.t)} — Mặt Trời ${sun}${moon ? `, Mặt Trăng ${moon}` : ""}`;
  const anh = [`/og/sao?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? "The Big Three of a birth chart: Sun, Moon, and Rising signs. Generate your own birth chart in 1 minute, no account needed."
      : "Ba điểm chính của một bản đồ sao: Mặt Trời, Mặt Trăng, cung Mọc. Xem bản đồ sao của bạn trong 1 phút, không cần tài khoản.",
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaSao(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still generate your own birth chart."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể xem bản đồ sao của riêng mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/chiem-tinh")}>{en ? "See my birth chart" : "Xem bản đồ sao của tôi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("st", ma);
  const sun = en ? (CUNG_HOANG_DAO_EN[nd.s[0]] ?? nd.s[1]) : nd.s[1];
  const moon = nd.m ? (en ? (CUNG_HOANG_DAO_EN[nd.m[0]] ?? nd.m[1]) : nd.m[1]) : null;
  const rising = nd.a ? (en ? (CUNG_HOANG_DAO_EN[nd.a[0]] ?? nd.a[1]) : nd.a[1]) : null;
  const dong: [string, string, string, string | null, string][] = en ? [
    ["mt", "Sun", "bg-gold", sun, "how you want to live"],
    ["mtr", "Moon", "bg-moon", moon, "what makes you feel grounded"],
    ["moc", "Rising", "bg-jade", rising, "the first impression you leave"],
  ] : [
    ["mt", "Mặt Trời", "bg-gold", sun, "cách bạn muốn sống"],
    ["mtr", "Mặt Trăng", "bg-moon", moon, "điều làm bạn thấy yên"],
    ["moc", "Cung Mọc", "bg-jade", rising, "ấn tượng đầu tiên với người khác"],
  ];
  return (
    <div className="mx-auto max-w-md py-6 text-center" data-testid="the-sao">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">{en ? "Astrology · Birth chart" : "Chiêm tinh · bản đồ sao"}</p>
          <h1 className="mt-2 font-serif text-3xl">{en ? tenTheSaoEn(nd.t) : tenTheSao(nd.t)}</h1>
          <ul className="mx-auto mt-5 max-w-xs space-y-2.5 text-left">
            {dong.map(([id, nhan, mau, ten, y]) => (
              <li key={id} className="flex items-center gap-3">
                <span aria-hidden className={`size-3 shrink-0 rounded-full ${mau}`} />
                <span className="min-w-0 flex-1">
                  <span className="text-sm text-fg-muted">{nhan}</span>{" "}
                  <span className="font-serif text-lg text-fg" data-testid={`the-sao-${id}`}>{ten ?? "—"}</span>
                  <span className="block text-xs text-fg-faint">
                    {ten ? y : id === "moc" ? (en ? "needs birth time" : "cần giờ sinh") : (en ? "uncertain without birth time" : "chưa chắc khi chưa có giờ sinh")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs text-fg-faint">
            {en
              ? "A Western astrology birth chart for self-reflection — not a prediction of fate."
              : "Bản đồ sao là một cách tự soi theo chiêm tinh phương Tây, không phải lời đoán số phận."}
          </p>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{(en ? MOI_SAO_EN : MOI_SAO)[nd.b] ?? (en ? MOI_SAO_EN[0] : MOI_SAO[0])}</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={d(`/chiem-tinh?tu=${tu}`)} data-testid="the-sao-moi">{en ? "See your birth chart" : "Xem bản đồ sao của bạn"} <ArrowRight aria-hidden /></Link>
      </Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "This card never includes the sender's birth date, time, or place." : "Thẻ không mang ngày giờ sinh hay nơi sinh của người gửi."}
      </p>
    </div>
  );
}
