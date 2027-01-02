// Chặng 2 — Trang "/co-van-kinh-doanh": Không gian riêng cho Chủ cơ sở & Co-founder (Cố vấn Tam Tài · Góp vốn · Sổ nháp trên máy).
// Đặt noindex và không trùng lặp từ khoá SEO với /quan-ly-nhan-su.
import { tieuDeSeo } from "@/lib/tieu-de-seo";
import type { Metadata } from "next";
import { DuongDan } from "@/components/khung/DuongDan";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { KhungCoVanKinhDoanh } from "@/components/co-van/KhungCoVanKinhDoanh";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { metaEn } from "@/lib/en/seo";
import { kemHreflang } from "@/lib/noi-dung-trang";

const DUONG = "/co-van-kinh-doanh";

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    return metaEn({
      title: "Business & Co-founder Advisor: Partnerships & Decisions · Hieuban",
      description: "Private workspace for business owners and co-founders: weigh a business decision across three lenses, map 2–4 co-founder role leanings, and store encrypted local drafts.",
      path: "/en/business-advisor",
      vi: DUONG,
      noindex: true,
    });
  }
  return kemHreflang({
    title: tieuDeSeo("Cố vấn kinh doanh: góp vốn, chọn mặt bằng", "/co-van-kinh-doanh"),
    description: "Dành cho chủ cơ sở và người định góp vốn: hỏi một quyết định kinh doanh, xem vai trò thiên hướng của 2–4 người góp vốn, so sánh mặt bằng.",
    alternates: { canonical: DUONG },
    robots: { index: false, follow: true },
  }, DUONG);
}

export default async function CoVanKinhDoanhPage() {
  const en = (await ngonNguMayChu()).ngonNgu === "en";
  return (
    <div className="mx-auto max-w-5xl">
      <DuongDan ds={en
        ? [{ ten: "Home", duong: "/en" }, { ten: "Decision Advisor", duong: "/en/advisor" }, { ten: "Business Advisor", duong: "/en/business-advisor" }]
        : [{ ten: "Trang chủ", duong: "/" }, { ten: "Hỏi một quyết định", duong: "/co-van" }, { ten: "Không gian Kinh doanh", duong: "/co-van-kinh-doanh" }]} />
      <TieuDeMuc
        cap={1}
        nho={en ? "Founders & business owners" : "Chủ cơ sở & người định góp vốn"}
        lon={en ? "Business Advisor & Co-founder Role Map" : "Cố vấn kinh doanh & khi góp vốn với người khác"}
        mo_ta={en
          ? "Three tools before a business commitment: weigh a decision across three independent lenses, map each co-founder's natural leaning (growth, finance, operations) with agreement prompts, and keep password-locked partner and premises notes in your browser."
          : "Ba việc trước một quyết định làm ăn: hỏi quyết định qua ba cách xem riêng, xem mỗi người góp vốn nghiêng về khâu nào (mở thị trường · giữ tiền · vận hành) và ghi sổ nháp đối tác, mặt bằng trên trình duyệt này."}
      />
      <div className="mt-6">
        <KhungCoVanKinhDoanh />
      </div>
    </div>
  );
}
