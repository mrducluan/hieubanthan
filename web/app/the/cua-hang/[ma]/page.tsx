// CN-BV — trang nhận thẻ "Sơ đồ cửa hàng".
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaCuaHang, tuTuMa } from "@/lib/ma-moi";
import { TEN_KHU_THE, TEN_LOAI_HINH_THE, tenCuaHangThe } from "@/lib/the-chia-se";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongTheo } from "@/lib/duong-en";
import { huongEn, TEN_KHU_THE_EN, TEN_LOAI_HINH_THE_EN, tenCuaHangTheEn } from "@/lib/chu/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { SoDoNha } from "@/components/huyen-hoc/SoDoNha";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const nd = docMaCuaHang(ma);
  if (!nd) return { title: en ? "Storefront layout card" : "Thẻ sơ đồ cửa hàng", robots: { index: false } };
  const title = en
    ? `${tenCuaHangTheEn(nd.t)} — ${TEN_LOAI_HINH_THE_EN[nd.l] ?? nd.l} facing ${huongEn(nd.h)} · ${nd.n}`
    : `${tenCuaHangThe(nd.t)} — ${TEN_LOAI_HINH_THE[nd.l]} cửa hướng ${nd.h} · năm ${nd.n}`;
  const anh = [`/og/cua-hang?ma=${encodeURIComponent(ma)}${en ? "&lang=en" : ""}`];
  return {
    title,
    description: en
      ? "Storefront layout map: where to place the register and owner's desk, and which sector to keep quiet this year. Map your space in 2 minutes."
      : "Sơ đồ mặt bằng: nên đặt quầy thu ngân, chỗ ngồi của chủ ở đâu, khu nào giữ yên năm nay. Lập sơ đồ cho mặt bằng của bạn trong 2 phút.",
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, { ma }] = await Promise.all([ngonNguMayChu(), params]);
  const en = ngonNgu === "en";
  const d = (p: string) => duongTheo(ngonNgu, p);
  const nd = docMaCuaHang(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This card has expired" : "Thẻ không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "This link may have expired (after 90 days) or was copied incompletely. You can still map your own storefront."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể tự lập sơ đồ cho mặt bằng của mình."}
        </p>
        <Button asChild className="mt-6"><Link href={d("/co-van-kinh-doanh")}>{en ? "Map my storefront" : "Lập sơ đồ mặt bằng"}</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("ch", ma);
  const tenKhu = en ? TEN_KHU_THE_EN : TEN_KHU_THE;
  const phong = [
    ...nd.k.map(([k, c, m]) => ({ cung: c, ten: tenKhu[k] ?? k, muc: m })),
    ...(nd.m ? [{ cung: nd.m, ten: en ? "Castle Gate" : "Thành Môn", muc: "thuan" as const }] : []),
  ];
  return (
    <div className="mx-auto max-w-md py-6 text-center" data-testid="the-cua-hang">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">
            {en
              ? `${TEN_LOAI_HINH_THE_EN[nd.l] ?? nd.l} facing ${huongEn(nd.h)} · ${nd.n}`
              : `${TEN_LOAI_HINH_THE[nd.l]} cửa hướng ${nd.h} · năm ${nd.n}`}
          </p>
          <h1 className="mt-2 font-serif text-3xl">{en ? tenCuaHangTheEn(nd.t) : tenCuaHangThe(nd.t)}</h1>
          <div className="mx-auto mt-5 flex justify-center">
            <SoDoNha tieuDe={en ? "Storefront layout" : "Sơ đồ mặt bằng"} huongNha={nd.h} phong={phong} />
          </div>
          <p className="mt-5 text-sm text-fg-muted">
            {en
              ? `The quiet sector shifts each year around the Start of Spring (Feb 4) — review again in ${nd.n + 1}.`
              : `Khu giữ yên đổi chỗ mỗi năm vào tiết Lập xuân (khoảng 4/2) — sang năm ${nd.n + 1} nên xem lại.`}
          </p>
          <p className="mt-3 text-xs text-fg-faint">
            {en
              ? "Based on entrance direction and annual stars — focus activity in favorable sectors, avoid heavy renovations in quiet sectors, no items to buy."
              : "Sơ đồ đọc theo hướng cửa và sao của năm — chỗ hợp đặt việc chính, chỗ giữ yên thì tránh khoan đục, không cần mua gì."}
          </p>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">{en ? "How does your space look?" : "Mặt bằng của bạn thì sao?"}</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={d(`/co-van-kinh-doanh?tu=${tu}`)} data-testid="the-cua-hang-moi">{en ? "Map your storefront" : "Lập sơ đồ mặt bằng của bạn"} <ArrowRight aria-hidden /></Link>
      </Button>
      {!en && <QuaNguoiNhan className="mt-3" />}
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> {en ? "No address, build year, or birth date is included on this card." : "Thẻ không có địa chỉ, năm xây hay ngày sinh của người gửi."}
      </p>
    </div>
  );
}
