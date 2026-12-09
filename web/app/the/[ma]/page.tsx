import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight } from "lucide-react";
import { docMa } from "@/lib/ma-moi";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { TEN_SO_EN } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiMoThe } from "@/components/khung/GhiMoThe";

interface Props { params: Promise<{ ma: string }> }
const TEN = ["Đường đời", "Sứ mệnh", "Linh hồn", "Nhân cách"];

export async function generateMetadata({ params: thamSo }: Props): Promise<Metadata> {
  const [{ ngonNgu }, params] = await Promise.all([ngonNguMayChu(), thamSo]);
  const en = ngonNgu === "en";
  const nd = docMa(params.ma);
  if (!nd) return { title: en ? "Profile card" : "Thẻ hồ sơ", robots: { index: false } };
  const title = en
    ? `${nd.t}'s Life Path number is ${nd.so[0]}`
    : `Con số đường đời của ${nd.t} là ${nd.so[0]}`;
  const ogImg = `/og?ma=${encodeURIComponent(params.ma)}${en ? "&lang=en" : ""}`;
  return {
    title,
    description: en ? `${nd.k ?? "Numerology profile"} — see your own numbers in 30 seconds.` : `${nd.k ?? ""} — xem con số của bạn trong 30 giây.`,
    openGraph: { title, images: [ogImg] },
    twitter: { card: "summary_large_image", title, images: [ogImg] },
    robots: { index: false },
  };
}

export default async function Page({ params: thamSo }: Props) {
  const [{ ngonNgu }, params] = await Promise.all([ngonNguMayChu(), thamSo]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMa(params.ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <Button asChild className="mt-6"><Link href={d("/")}>{en ? "See my numbers" : "Xem con số của tôi"}</Link></Button>
      </div>
    );
  }
  const ten = en ? TEN_SO_EN : TEN;
  return (
    <div className="mx-auto max-w-md py-6 text-center">
      <GhiMoThe ma={params.ma} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--moon) / 0.35) 45%, rgb(var(--jade) / 0.5))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">{en ? "Numerology profile" : "Hồ sơ bản thân"}</p>
          <h1 className="mt-2 text-3xl">{nd.t}</h1>
          <p className="text-gradient-gold mt-4 font-serif text-8xl leading-none" data-testid="so-the">{nd.so[0]}</p>
          {nd.k && <p className="mt-2 font-serif text-xl">{nd.k}</p>}
          <dl className="mt-6 grid grid-cols-4 gap-2">
            {nd.so.map((s, i) => (
              <div key={i} className="rounded-xl bg-bg/50 py-3">
                <dd className="font-serif text-2xl text-gold">{s}</dd>
                <dt className="mt-1 text-[0.6rem] uppercase tracking-wider text-fg-faint">{ten[i]}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{en ? "What's your number?" : "Còn bạn — con số nào?"}</p>
      <Button asChild size="lg" className="mt-4"><Link href={d("/")}>{en ? "See my numbers" : "Xem con số của tôi"} <ArrowRight aria-hidden /></Link></Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 text-xs text-fg-faint">{en ? "Under 30 seconds · no account needed" : "Chưa đầy 30 giây · không cần tài khoản"}</p>
    </div>
  );
}
