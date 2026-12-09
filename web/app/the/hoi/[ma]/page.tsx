// HD-CS đợt 3 (ý 2) — trang nhận thẻ "một câu trả lời".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaHoi, tuTuMa } from "@/lib/ma-moi";
import { DUONG_MANG, TEN_MANG, tieuDeThe, veKhoi } from "@/lib/the-hoi";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { TEN_MANG_HOI_EN, tieuDeTheHoiEn, veKhoiEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { TrucQuan } from "@/components/hoi/TrucQuan";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaHoi(ma);
  if (!nd) return { title: en ? "Q&A card" : "Thẻ hỏi đáp", robots: { index: false } };
  const tenMang = en ? TEN_MANG_HOI_EN[nd.m] : TEN_MANG[nd.m];
  const title = `“${nd.c}” — ${tenMang}`;
  const anh = [`/og/hoi?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? `${tieuDeTheHoiEn(nd.g)}. Ask this same question about your own chart in 1 minute — free, no account needed.`
      : `${tieuDeThe(nd.g)}. Hỏi câu này về chính bạn trong 1 phút — miễn phí, không cần tài khoản.`,
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaHoi(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still ask about your own chart."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể hỏi về chính mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/huyen-hoc")}>{en ? "Pick a tool to ask" : "Chọn một môn để hỏi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("hq", ma);
  const dich = `${d(DUONG_MANG[nd.m])}?cau=${encodeURIComponent(nd.c)}&tu=${tu}`;
  const tenMang = en ? TEN_MANG_HOI_EN[nd.m] : TEN_MANG[nd.m];
  return (
    <div className="mx-auto max-w-md py-6" data-testid="the-hoi">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-5 py-7">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4 text-center">{en ? `${tenMang} · Chart Q&A` : `${tenMang} · Hỏi đáp chuyên sâu`}</p>
          <h1 className="mt-2 text-center font-serif text-2xl leading-snug [text-wrap:balance]" data-testid="the-hoi-cau">“{nd.c}”</h1>
          <div className="mt-5"><TrucQuan ds={[en ? veKhoiEn(nd.g) : veKhoi(nd.g)]} tinh /></div>
          <p className="mt-4 text-center text-xs text-fg-faint">
            {en
              ? "Visual snapshot from the sender's answer. Their full reading stays private."
              : "Hình của câu trả lời người gửi nhận được. Lời trả lời đầy đủ là của riêng họ."}
          </p>
        </div>
      </div>
      <p className="mt-8 text-center font-serif text-2xl">{en ? "What does this say about you?" : "Câu này nói gì về bạn?"}</p>
      <div className="mt-4 text-center">
        <Button asChild size="lg">
          <Link href={dich} data-testid="the-hoi-moi">{en ? "Ask this about your chart" : "Hỏi câu này về chính bạn"} <ArrowRight aria-hidden /></Link>
        </Button>
      </div>
      {!en && <QuaNguoiNhan className="mt-3 text-center" />}
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "This card never carries the sender's birth date or written answer." : "Thẻ không mang ngày sinh hay lời trả lời của người gửi."}
      </p>
    </div>
  );
}
