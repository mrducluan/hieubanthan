// KV-THANG — trang nhận thẻ "Tháng N của tôi".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaThang, tuTuMa } from "@/lib/ma-moi";
import { oLichThang, THU_NGAN } from "@/lib/lich-thang";
import { loiTheThang } from "@/lib/tong-ket-thang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { TEN_THANG_EN, THU_NGAN_EN } from "@/lib/chu/tai-khoan";
import { loiTheThangEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaThang(ma);
  if (!nd) return { title: en ? "My month card" : "Thẻ Tháng của tôi", robots: { index: false } };
  const monEn = TEN_THANG_EN[nd.m] ?? `Month ${nd.m}`;
  const title = en
    ? `${nd.t}'s ${monEn} — ${nd.g.length} morning${nd.g.length === 1 ? "" : "s"} lit up`
    : `Tháng ${nd.m} của ${nd.t} — ${nd.g.length} buổi sáng được thắp`;
  const anh = [`/og/thang?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? `${loiTheThangEn({ thang: nd.m, so_ngay: nd.g.length, k: nd.k })} See your own Personal Day, lunar date, and reflection prompt — free, no account needed.`
      : `${loiTheThang({ thang: nd.m, so_ngay: nd.g.length, k: nd.k })} Xem ngày cá nhân, âm lịch và câu tự soi của chính bạn — miễn phí, không cần tài khoản.`,
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaThang(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still check your own Today."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn xem được tháng này của riêng mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/hom-nay")}>{en ? "See my Today" : "Xem hôm nay của tôi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("tk", ma);
  const ghe = new Set(nd.g);
  const monEn = TEN_THANG_EN[nd.m] ?? `Month ${nd.m}`;
  const thuNgan = en ? THU_NGAN_EN : THU_NGAN;
  return (
    <div className="mx-auto max-w-md py-6 text-center" data-testid="the-thang" data-so-ngay={nd.g.length}>
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">{en ? `${nd.t}'s ${monEn} ${nd.y}` : `Tháng ${nd.m}/${nd.y} của ${nd.t}`}</p>
          <h1 className="mt-2 font-serif text-3xl">
            {en ? `${nd.g.length} morning${nd.g.length === 1 ? "" : "s"} lit up` : `${nd.g.length} buổi sáng được thắp`}
          </h1>
          <p className="mt-2 text-sm text-fg-muted" data-testid="the-thang-k">
            {en
              ? `In numerology, ${monEn} was ${nd.t}'s Personal Month ${nd.k}.`
              : `Theo thần số, tháng ${nd.m} là tháng cá nhân ${nd.k} của ${nd.t}.`}
          </p>
          <div className="mx-auto mt-5 grid w-full max-w-xs grid-cols-7 gap-1.5"
            role="img" aria-label={en ? `${monEn} calendar: ${nd.g.length} days checked in` : `Lịch tháng ${nd.m}: ${nd.g.length} ngày đã ghé`} data-testid="the-thang-lich">
            {thuNgan.map((t) => <span key={t} className="text-[0.65rem] uppercase tracking-wider text-fg-faint">{t}</span>)}
            {oLichThang(nd.y, nd.m).map((day, i) => (
              <span key={i} className={`grid aspect-square place-items-center rounded-full text-xs tabular-nums ${day === null ? "" : ghe.has(day) ? "bg-gold text-bg font-semibold shadow-[0_0_14px_rgb(var(--gold)/0.55)]" : "text-fg-faint"}`}
                data-ghe={day !== null && ghe.has(day) ? 1 : undefined}>{day ?? ""}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{en ? "What Personal Month are you in?" : "Còn tháng này của bạn là tháng mấy?"}</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={d(`/hom-nay?tu=${tu}`)} data-testid="the-thang-moi">{en ? "See your Today" : "Xem hôm nay của bạn"} <ArrowRight aria-hidden /></Link>
      </Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "This card never includes the sender's birth date or private info." : "Thẻ không mang ngày sinh hay thông tin riêng nào khác của người gửi."}
      </p>
    </div>
  );
}
