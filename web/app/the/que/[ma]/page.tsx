// UI-KD 6 — trang nhận thẻ "Quẻ của tôi".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaQue, tuTuMa } from "@/lib/ma-moi";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { tenTheQueEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { VeQueNho } from "@/components/huyen-hoc/VeQue";

interface Props { params: Promise<{ ma: string }> }

const tenThe = (t: string) => (t.trim() ? `Quẻ của ${t.trim()}` : "Quẻ của tôi");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaQue(ma);
  if (!nd) return { title: en ? "I Ching hexagram card" : "Thẻ quẻ Kinh Dịch", robots: { index: false } };
  const title = en
    ? `${tenTheQueEn(nd.t)} — ${nd.q}${nd.b ? ` changing to ${nd.b}` : ""}`
    : `${tenThe(nd.t)} — ${nd.q}${nd.b ? ` biến ${nd.b}` : ""}`;
  const anh = [`/og/que?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? "An I Ching hexagram cast for a decision: gold lines are changing lines — where the situation is shifting. Cast yours in 1 minute, no account needed."
      : "Một quẻ Kinh Dịch cho một việc đang cân nhắc: vạch vàng là hào động — chỗ việc đang chuyển. Gieo quẻ của bạn trong 1 phút, không cần tài khoản.",
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaQue(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still cast your own hexagram."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể gieo quẻ của riêng mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/kinh-dich")}>{en ? "Cast my hexagram" : "Gieo quẻ của tôi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("qu", ma);
  const bien = nd.b ? nd.g.map((v) => (v === 9 ? 8 : v === 6 ? 7 : v)) : null;
  return (
    <div className="mx-auto max-w-md py-6 text-center" data-testid="the-que">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">{en ? "I Ching" : "Kinh Dịch"}{nd.c ? ` · ${nd.c}` : ""}</p>
          <h1 className="mt-2 font-serif text-3xl">{en ? tenTheQueEn(nd.t) : tenThe(nd.t)}</h1>
          <p className="mt-2 font-serif text-xl text-gold" data-testid="the-que-ten">
            {nd.q}
            {nd.b
              ? <span className="text-fg-muted">{en ? ` → ${nd.b}` : ` biến ${nd.b}`}</span>
              : <span className="text-sm text-fg-faint">{en ? " · no changing lines" : " · không hào động"}</span>}
          </p>
          <div className="mx-auto mt-5 flex items-end justify-center gap-6">
            <VeQueNho giaTri={nd.g} nhan={en ? `Primary hexagram: ${nd.q}` : `Quẻ bản: ${nd.q}`} rong="w-20" />
            {bien && nd.b && (<>
              <ArrowRight className="mb-7 size-5 text-fg-faint" aria-hidden />
              <VeQueNho giaTri={bien} nhan={en ? `Relating hexagram: ${nd.b}` : `Quẻ biến: ${nd.b}`} rong="w-20" />
            </>)}
          </div>
          <p className="mt-5 text-xs text-fg-faint">
            {en
              ? "Gold lines are changing lines — where the situation is shifting. The full interpretation remains private to the sender."
              : "Vạch vàng là hào động — chỗ việc đang chuyển. Quẻ do máy tính toán gieo hoặc người gửi tự gieo; lời đọc là của riêng người gửi."}
          </p>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{en ? "Weighing a decision?" : "Bạn đang phân vân việc gì?"}</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={d(`/kinh-dich?tu=${tu}`)} data-testid="the-que-moi">{en ? "Cast your hexagram" : "Gieo quẻ của bạn"} <ArrowRight aria-hidden /></Link>
      </Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "This card never carries the sender's question, cast time, or private reading." : "Thẻ không mang câu hỏi, giờ gieo hay lời đọc của người gửi."}
      </p>
    </div>
  );
}
