// CN-BV — trang nhận thẻ "Sơ đồ cửa hàng": sơ đồ 3×3 (Bắc trên) đánh dấu quầy thu ngân, chỗ ngồi của chủ, khu giữ yên năm
// nay và Thành Môn — từ mã đã ký (không địa chỉ, không ngày sinh, không năm xây). Lời mời lập sơ đồ cho mặt bằng của mình,
// mang ?tu=ch.<…> để hồ sơ đầu tiên tính referral_signup. Không index.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { ArrowRight, Lock } from "lucide-react";
import { docMaCuaHang, tuTuMa } from "@/lib/ma-moi";
import { TEN_KHU_THE, TEN_LOAI_HINH_THE, tenCuaHangThe } from "@/lib/the-chia-se";
import { QuaNguoiNhan } from "@/components/sao/QuaNguoiNhan";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/khung/Logo";
import { GhiTu } from "@/components/khung/GhiMoThe";
import { SoDoNha } from "@/components/huyen-hoc/SoDoNha";

interface Props { params: Promise<{ ma: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ma } = await params;
  const nd = docMaCuaHang(ma);
  if (!nd) return { title: "Thẻ sơ đồ cửa hàng", robots: { index: false } };
  const title = `${tenCuaHangThe(nd.t)} — ${TEN_LOAI_HINH_THE[nd.l]} cửa hướng ${nd.h} · năm ${nd.n}`;
  const anh = [`/og/cua-hang?ma=${encodeURIComponent(ma)}`];
  return {
    title,
    description: "Sơ đồ mặt bằng: nên đặt quầy thu ngân, chỗ ngồi của chủ ở đâu, khu nào giữ yên năm nay. Lập sơ đồ cho mặt bằng của bạn trong 2 phút.",
    openGraph: { title, images: anh },
    twitter: { card: "summary_large_image", title, images: anh },
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const { ma } = await params;
  const nd = docMaCuaHang(ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">Thẻ không còn hiệu lực</h1>
        <p className="mt-3 text-fg-muted">Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể tự lập sơ đồ cho mặt bằng của mình.</p>
        <Button asChild className="mt-6"><Link href="/co-van-kinh-doanh">Lập sơ đồ mặt bằng</Link></Button>
      </div>
    );
  }
  const tu = tuTuMa("ch", ma);
  const phong = [
    ...nd.k.map(([k, c, m]) => ({ cung: c, ten: TEN_KHU_THE[k] ?? k, muc: m })),
    ...(nd.m ? [{ cung: nd.m, ten: "Thành Môn", muc: "thuan" as const }] : []),
  ];
  return (
    <div className="mx-auto max-w-md py-6 text-center" data-testid="the-cua-hang">
      <GhiTu tu={tu} />
      <div className="rounded-2xl p-[1px]" style={{ background: "linear-gradient(140deg, rgb(var(--gold) / 0.7), rgb(var(--jade) / 0.45) 55%, rgb(var(--moon) / 0.35))" }}>
        <div className="rounded-2xl bg-surface px-6 py-8">
          <Logo className="mx-auto h-8 w-auto" />
          <p className="eyebrow mt-4">{TEN_LOAI_HINH_THE[nd.l]} cửa hướng {nd.h} · năm {nd.n}</p>
          <h1 className="mt-2 font-serif text-3xl">{tenCuaHangThe(nd.t)}</h1>
          <div className="mx-auto mt-5 flex justify-center">
            <SoDoNha tieuDe="Sơ đồ mặt bằng" huongNha={nd.h} phong={phong} />
          </div>
          <p className="mt-5 text-sm text-fg-muted">
            Khu giữ yên đổi chỗ mỗi năm vào tiết Lập xuân (khoảng 4/2) — sang năm {nd.n + 1} nên xem lại.
          </p>
          <p className="mt-3 text-xs text-fg-faint">Sơ đồ đọc theo hướng cửa và sao của năm — chỗ hợp đặt việc chính, chỗ giữ yên thì tránh khoan đục, không cần mua gì.</p>
        </div>
      </div>
      <p className="mt-8 font-serif text-2xl">Mặt bằng của bạn thì sao?</p>
      <Button asChild size="lg" className="mt-4">
        <Link href={`/co-van-kinh-doanh?tu=${tu}`} data-testid="the-cua-hang-moi">Lập sơ đồ mặt bằng của bạn <ArrowRight aria-hidden /></Link>
      </Button>
      <QuaNguoiNhan className="mt-3" />
      <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-fg-faint">
        <Lock className="size-3.5" aria-hidden /> Thẻ không có địa chỉ, năm xây hay ngày sinh của người gửi.
      </p>
    </div>
  );
}
