// CD-3 — "Chân dung tổng hợp": bạn là người thế nào, qua năm cách xem (Tử vi · Bát tự · Thần số · Chiêm tinh · Nhân tướng; engine
// `/v1/chan-dung`). Trang công cụ: H1 + giới thiệu + hỏi đáp dựng sẵn trên máy chủ (SEO),
// phần riêng dựng ở trình duyệt từ hồ sơ + câu trả lời khảo sát trên máy.
import type { Metadata } from "next";
import { TieuDeTrang } from "@/components/cms/DauCms";
import { TrangCongCu } from "@/components/cms/TrangCongCu";
import { apDungSeo, kemHreflang, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { metaTrang } from "@/lib/seo";
import { CHU_CHAN_DUNG } from "@/lib/chu/cong-cu";
import { ND_CHAN_DUNG } from "./noi-dung";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { metaCongCuEn } from "@/lib/en/seo";
import { NutXuongForm } from "@/components/huyen-hoc/NutXuongForm";
import { ChanDung } from "./ChanDung";

export async function generateMetadata(): Promise<Metadata> {
  // EN-ALL GĐ 8: /en/portrait là rewrite của trang này — metadata bản Anh từ lib/so-trang-en.ts.
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaCongCuEn(ND_CHAN_DUNG.duong);
  return apDungSeo(kemHreflang(metaTrang({ tieuDe: "Xem tính cách theo ngày tháng năm sinh của bạn", moTa: ND_CHAN_DUNG.moTa,
    duong: ND_CHAN_DUNG.duong }), ND_CHAN_DUNG.duong), await layNoiDungTrang(ND_CHAN_DUNG.duong));
}

type P = { searchParams: Promise<{ kw?: string }> };

export default async function Page(p: P) {
  // EN-ALL GĐ 8: chữ đầu trang theo ngôn ngữ (bản Việt giữ đúng chữ cũ).
  const [{ kw }, { ngonNgu }] = await Promise.all([p.searchParams, ngonNguMayChu()]);
  const en = ngonNgu === "en";
  return (
    <TrangCongCu duong={ND_CHAN_DUNG.duong} kw={en ? undefined : kw}
      gia={en ? undefined : { moDun: "chan_dung", mienPhi: "câu chân dung, bản đồ nét và ba chương đầu" }}>
      <div className="mx-auto max-w-5xl">
        {en ? <TieuDeTrang nho={CHU_CHAN_DUNG["dau.nhan_tren"]!.en!} lon="Your combined portrait"
          mo_ta="Zi Wei Dou Shu, BaZi, numerology, astrology and your own face, put together to answer one question: what kind of person are you? See the traits several of them mention and where you have two sides. No scores." />
          : <TieuDeTrang nho={CHU_CHAN_DUNG["dau.nhan_tren"]!.mac_dinh} lon="Chân dung tổng hợp của bạn"
          mo_ta="Tử vi, Bát tự, Thần số, Chiêm tinh và gương mặt cùng trả lời một câu: bạn là người thế nào. Xem nét nào nhiều cách cùng nhắc, nét ấy hiếm hay phổ biến, và chỗ nào bạn có hai mặt." />}
        {/* CRO-2: điện thoại chưa có lá số — khối nhập nằm dưới màn đầu, một nút đưa xuống ô đầu tiên (tự ẩn khi đã có). */}
        <div className="-mt-5 mb-5"><NutXuongForm moDun="chan_dung" /></div>
        <ChanDung />
      </div>
    </TrangCongCu>
  );
}
