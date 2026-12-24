import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { docMa } from "@/lib/ma-moi";
import { Button } from "@/components/ui/button";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { NhanLoiMoi } from "./NhanLoiMoi";

interface Props {
  params: Promise<{ ma: string }>;
  searchParams: Promise<{ qh?: string; dao?: string }>;
}

const QUAN_HE_HOP_LE = new Set(["nguoi_yeu", "ban_be", "dong_nghiep", "sep", "gia_dinh"]);

export async function generateMetadata({ params: thamSo }: Props): Promise<Metadata> {
  const [params, { ngonNgu }] = await Promise.all([thamSo, ngonNguMayChu()]);
  const en = ngonNgu === "en";
  const nd = docMa(params.ma);
  if (!nd) return { title: en ? { absolute: "Compatibility invite — Hieuban" } : "Lời mời hợp đôi", robots: { index: false } };
  const title = en ? `${nd.t} invited you to compare numbers — Hieuban` : `${nd.t} mời bạn xem hợp đôi`;
  return {
    title: en ? { absolute: title } : title,
    description: en
      ? "Where do your numbers flow and where do they rub? Enter your birth date privately to see — no account needed."
      : "Con số của bạn và của người ấy hoà ở đâu, va ở đâu? Nhập ngày sinh để xem — không cần tài khoản.",
    openGraph: { title, images: [`/og?ma=${encodeURIComponent(params.ma)}&kieu=moi${en ? "&lang=en" : ""}`] },
    robots: { index: false },
  };
}

// Trang người được mời (docs/THIET-KE-UI.md §6.2): teaser từ mã đã ký → nhập ngày sinh → kết quả đầy đủ.
export default async function Page({ params: thamSo, searchParams: thamSoTim }: Props) {
  const [params, sp, { ngonNgu }] = await Promise.all([thamSo, thamSoTim, ngonNguMayChu()]);
  const en = ngonNgu === "en";
  const nd = docMa(params.ma);
  if (!nd) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">{en ? "This invite link is no longer valid" : "Lời mời không còn hiệu lực"}</h1>
        <p className="mt-3 text-fg-muted">
          {en
            ? "The link may have expired (90 days) or been cut off when copied. You can still explore your own numbers."
            : "Link có thể đã hết hạn (90 ngày) hoặc bị chép thiếu. Bạn vẫn có thể tự xem con số của mình."}
        </p>
        <Button asChild className="mt-6">
          <Link href={en ? "/en/numerology" : "/"}>{en ? "See my numbers" : "Xem con số của tôi"}</Link>
        </Button>
      </div>
    );
  }
  const qh = sp.qh && QUAN_HE_HOP_LE.has(sp.qh) ? (sp.qh as "nguoi_yeu" | "ban_be" | "dong_nghiep" | "sep" | "gia_dinh") : "nguoi_yeu";
  return <NhanLoiMoi ma={params.ma} tenMoi={nd.t} soMoi={nd.so[0] ?? 0} tuKhoa={nd.k ?? null} quanHeBanDau={qh} sepLaNguoiMoi={sp.dao === "1"} />;
}
