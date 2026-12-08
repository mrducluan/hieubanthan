// UI-PT2 P7 — trang nhận thẻ "Nhà của bạn".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaNha, tuTuMa } from "@/lib/ma-moi";
import { MAU_MUC_THE, NHAN_MUC_THE, TEN_LOAI_NHA_THE, TEN_PHONG_THE, tenNhaThe } from "@/lib/the-chia-se";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { huongEn, NHAN_MUC_THE_EN, TEN_LOAI_NHA_THE_EN, TEN_PHONG_THE_EN, tenNhaTheEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { SoDoNha } from "@/components/huyen-hoc/SoDoNha";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaNha(ma);
  if (!nd) return { title: en ? "Your home card" : "Thẻ nhà của bạn", robots: { index: false } };
  const loai = (en ? TEN_LOAI_NHA_THE_EN : TEN_LOAI_NHA_THE)[nd.l ?? "khac"] ?? (en ? "home" : "nhà");
  const muc = nd.m ? (en ? NHAN_MUC_THE_EN : NHAN_MUC_THE)[nd.m] : "";
  const title = en
    ? `${tenNhaTheEn(nd.t)} — ${loai} facing ${huongEn(nd.h)}${muc ? ` · ${muc}` : ""}`
    : `${tenNhaThe(nd.t)} — ${loai} hướng ${nd.h}${muc ? ` · ${muc}` : ""}`;
  const anh = [`/og/nha?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? "Eight Mansions floor-plan reading: which rooms feel favorable and which need attention. Read your own home in 2 minutes — no account needed."
      : "Sơ đồ nhà đọc theo Bát trạch: phòng nào đang hợp, phòng nào nên để ý. Đọc nhà của bạn trong 2 phút — không cần tài khoản.",
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaNha(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still read your own home."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể tự đọc nhà của mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/phong-thuy#nha-cua-ban")}>{en ? "Read my home" : "Đọc nhà của tôi"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("nh", ma);
  const mau = nd.m ? MAU_MUC_THE[nd.m] : undefined;
  const loai = (en ? TEN_LOAI_NHA_THE_EN : TEN_LOAI_NHA_THE)[nd.l ?? "khac"] ?? (en ? "home" : "nhà");
  const tenPhong = en ? TEN_PHONG_THE_EN : TEN_PHONG_THE;
  const nhanMuc = en ? NHAN_MUC_THE_EN : NHAN_MUC_THE;
  return (
    <div className="mx-auto max-w-md py-6 text-center" data-testid="the-nha">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">{en ? `${loai} facing ${huongEn(nd.h)}` : `${loai} hướng ${nd.h}`}</p>
          <h1 className="mt-2 font-serif text-3xl">{en ? tenNhaTheEn(nd.t) : tenNhaThe(nd.t)}</h1>
          {nd.m && (
            <p className="mt-2 font-serif text-xl" style={{ color: mau }} data-testid="the-nha-muc">
              {en ? `Fit for resident: ${nhanMuc[nd.m]}` : `Với người ở: ${nhanMuc[nd.m]}`}
            </p>
          )}
          <div className="mx-auto mt-5 flex justify-center">
            <SoDoNha tieuDe={en ? "Home layout" : "Sơ đồ nhà"} huongNha={nd.h} phong={nd.p.map(([ph, c, m]) => ({ cung: c, ten: tenPhong[ph] ?? ph, muc: m }))} />
          </div>
          {nd.p.length === 0 && (
            <p className="mt-3 text-sm text-fg-muted">
              {en ? "No rooms marked yet — read by facing direction only." : "Thẻ này chưa có phòng — người gửi mới đọc theo hướng nhà."}
            </p>
          )}
          <p className="mt-5 text-xs text-fg-faint">
            {en
              ? "Eight Mansions feng shui reads facing direction and room placement — keep favorable areas as they are, adjust daily use first, no objects to buy."
              : "Bát trạch đọc theo hướng và vị trí phòng — chỗ hợp giữ nguyên, chỗ cần để ý đổi cách dùng trước, không cần mua gì."}
          </p>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{en ? "How does your home fit you?" : "Còn nhà bạn thì sao?"}</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={d(`/phong-thuy?tu=${tu}#nha-cua-ban`)} data-testid="the-nha-moi">{en ? "Read your home" : "Đọc nhà của bạn"} <ArrowRight aria-hidden /></Link>
      </Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "This card never includes the sender's address, coordinates, or birth date." : "Thẻ không có địa chỉ, toạ độ hay ngày sinh của người gửi."}
      </p>
    </div>
  );
}
