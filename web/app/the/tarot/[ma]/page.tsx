// TR-3 — trang nhận thẻ "Câu trả lời của lá bài".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaTarot, tuTuMa } from "@/lib/ma-moi";
import { laGonTuMa } from "@/lib/tarot-chung";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { tenTheTarotEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { MatTruoc } from "@/components/tarot/LaBai";

interface Props { params: Promise<{ ma: string }> }

const tenThe = (t: string) => (t.trim() ? `Lá bài trả lời ${t.trim()}` : "Lá bài trả lời tôi");
const MAU_NG = { tien: "text-[rgb(var(--tot-chu))]", dieu_kien: "text-gold", cho: "text-[rgb(var(--chuy-chu))]" } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaTarot(ma);
  if (!nd) return { title: en ? "Tarot spread card" : "Thẻ trải bài Tarot", robots: { index: false } };
  const title = `${en ? tenTheTarotEn(nd.t) : tenThe(nd.t)}: ${nd.h}`;
  const anh = [`/og/tarot?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? "One question, a few cards, and where they lean — yes, conditional, or pause first. Pull cards for your own question in 1 minute, no account needed."
      : "Một câu hỏi, vài lá bài và hướng nghiêng của chúng — có, có điều kiện hay chưa nên vội. Rút bài cho việc của bạn trong 1 phút, không cần tài khoản.",
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaTarot(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still pull your own Tarot spread."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể rút bài cho việc của mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/tarot")}>{en ? "Pull my cards" : "Rút bài của tôi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("ta", ma);
  const it = nd.l.length <= 5;
  return (
    <div className="mx-auto max-w-xl py-6 text-center" data-testid="the-tarot">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--moon) / 0.45) 55%, rgb(var(--jade) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-5 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">Tarot{nd.w ? ` · ${nd.w}` : ""}</p>
          <h1 className="mt-2 font-serif text-3xl">{en ? tenTheTarotEn(nd.t) : tenThe(nd.t)}</h1>
          <p className={`mt-2 font-serif text-2xl ${MAU_NG[nd.n]}`} data-testid="the-tarot-nghieng">{nd.h}</p>
          <div className={`mx-auto mt-5 grid gap-2 ${it ? "max-w-md" : ""}`} style={{ gridTemplateColumns: `repeat(${Math.min(nd.l.length, 5)}, minmax(0, 1fr))` }}>
            {nd.l.map(([id, nguoc, ten, vt], i) => (
              <figure key={`${id}${i}`} className="space-y-1">
                <div className="overflow-hidden rounded-[9px] shadow-card" style={{ aspectRatio: "120 / 200" }}><MatTruoc la={laGonTuMa(id, ten)} nguoc={nguoc} /></div>
                <figcaption className="text-[11px] leading-tight text-fg-muted">{vt}{nguoc ? (en ? " · reversed" : " · ngược") : ""}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-5 text-sm text-fg-muted">{nd.c}</p>
          <p className="mt-3 text-xs text-fg-faint">
            {en
              ? "Cards offer perspective and conditions, never verdicts — the decision is always yours."
              : "Lá bài cho hướng nghiêng và điều kiện, không phải lời phán — quyết định là của người hỏi."}
          </p>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{en ? "Have a question on your mind?" : "Bạn đang phân vân việc gì?"}</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={d(`/tarot?tu=${tu}`)} data-testid="the-tarot-moi">{en ? "Pull cards for your question" : "Rút bài cho việc của bạn"} <ArrowRight aria-hidden /></Link>
      </Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "This card never includes the sender's private question, birth date, or full reading." : "Thẻ không mang câu hỏi, ngày sinh hay lời đọc của người gửi."}
      </p>
    </div>
  );
}
