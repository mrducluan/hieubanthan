// CTA-1 — trang nhận thẻ "Bản đồ 5 mảng".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { docMaBanDo, tuTuMa } from "@/lib/ma-moi";
import { bienThe, dien } from "@/lib/the-ban-do";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { bienTheEn } from "@/lib/chu/the-chia-se";
import { Button } from "@/components/ui/button";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { DoanSo } from "@/components/chia-se/DoanSo";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaBanDo(ma);
  if (!nd) return { title: en ? "5-lens map card" : "Thẻ bản đồ 5 mảng", robots: { index: false } };
  const bt = en ? bienTheEn(nd.b) : bienThe(nd.b);
  const title = dien(bt.tieuDe, nd.t);
  const anh = [`/og/ban-do?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? `${bt.loiMoi} Guess ${nd.t}'s Life Path number, then build your own 5-lens map — 30 seconds, no account needed.`
      : `${bt.loiMoi} Đoán đường đời của ${nd.t}, rồi xem bản đồ 5 mảng của chính bạn — 30 giây, không cần tài khoản.`,
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaBanDo(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still build your own 5-lens map."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể xem bản đồ 5 mảng của mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/")}>{en ? "Build my map" : "Xem bản đồ của tôi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("bd", ma);
  const bt = en ? bienTheEn(nd.b) : bienThe(nd.b);
  return (
    <div className="mx-auto max-w-2xl py-6" data-testid="the-ban-do-nhan">
      <GhiTu tu={tu} />
      <h1 className="sr-only">{dien(bt.tieuDe, nd.t)}</h1>
      <DoanSo nd={nd} tu={tu} />
    </div>
  );
}
