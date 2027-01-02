// Chiêm tinh phương Tây — bản đồ sao ngày sinh (cung Mặt Trời, Mặt Trăng, Cung Mọc, 12 nhà, góc chiếu, Bi-Wheel Vận hạn,
// Lá số Điểm giữa Composite) đặt cạnh Bát tự và Tử vi, không quy đổi, không chấm điểm (CD-1).
// EN-ALL: /en/astrology là rewrite của trang này (proxy `x-ngon-ngu: en`) — metadata & nội dung máy chủ từ lib/so-trang-en.ts.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { DuongDan } from "@/components/khung/DuongDan";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { HoiDapHien, TraLoiNhanh } from "@/components/seo/TraLoiNhanh";
import { KhungChiemTinh } from "@/components/chiem-tinh/KhungChiemTinh";
import { CumKienThucTru } from "@/components/kien-thuc/CumKienThucTru";
import { anhBai, goiLd, ldAnh, ldDuongDan, ldHoiDap, ldTrangWeb, metaTrang, urlDayDu, ldCongCu } from "@/lib/seo";
import { duongDanCongCu } from "@/lib/duong-dan";
import { apDungSeo, kemHreflang, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { metaCongCuEn } from "@/lib/en/seo";
import { TrangCongCu } from "@/components/cms/TrangCongCu";
import { trangCongCuEn } from "@/lib/so-trang-en";

const DUONG = "/chiem-tinh";
const MAC = {
  tieuDe: "Chiêm tinh online: lập bản đồ sao cá nhân miễn phí",
  h1: "Chiêm tinh: bản đồ sao ngày sinh của bạn nói gì?",
  moTa: "Lập bản đồ sao theo ngày, giờ, nơi sinh: cung Mặt Trời, Mặt Trăng, Cung Mọc, 12 nhà, góc chiếu, đặt cạnh Bát tự và Tử vi. Miễn phí, không lưu dữ liệu.",
  loiDan: "Nhập ngày sinh để xem các hành tinh nằm ở cung hoàng đạo nào lúc bạn ra đời. Có giờ và nơi sinh thì xem thêm Cung Mọc, 12 nhà; chưa biết giờ vẫn xem được cung Mặt Trời và cung Mặt Trăng.",
};

const TRA_LOI = `Chiêm tinh phương Tây đọc vị trí Mặt Trời, Mặt Trăng và các hành tinh trên mười hai cung hoàng đạo vào đúng lúc bạn
  sinh ra. Cung Mặt Trời nói về điều bạn hướng tới, cung Mặt Trăng nói về nhu cầu cảm xúc, Cung Mọc là cách người khác thấy bạn
  lúc đầu. Muốn biết Cung Mọc và 12 nhà cần giờ và nơi sinh; không biết giờ vẫn xem được các hành tinh. Trang đặt bản đồ sao cạnh
  Bát tự và Tử vi để bạn tự so, không đổi qua lại và không chấm điểm.`.replace(/\s+/g, " ").trim();

const HOI_DAP = [
  { hoi: "Chiêm tinh phương Tây là gì?", dap: "Là cách đọc vị trí Mặt Trời, Mặt Trăng và các hành tinh trên mười hai cung hoàng đạo lúc một người sinh ra. Mỗi hành tinh ứng với một mặt của con người (ý chí, cảm xúc, cách nghĩ, cách yêu, cách hành động), cung hoàng đạo cho biết mặt ấy mang sắc thái gì." },
  { hoi: "Không biết giờ sinh có xem được không?", dap: "Được. Không có giờ thì trang không đoán Cung Mọc và 12 nhà, chỉ đọc cung của các hành tinh. Mặt Trăng đi nhanh nên có ngày nó đổi cung trong ngày — trang sẽ ghi rõ nếu ngày sinh của bạn rơi vào trường hợp ấy." },
  { hoi: "Cung Mặt Trời khác cung Mọc thế nào?", dap: "Cung Mặt Trời (cung bạn hay đọc trên báo) tính theo ngày sinh và nói về điều bạn hướng tới. Cung Mọc tính theo giờ và nơi sinh, nói về dáng vẻ và cách bạn bước vào chỗ mới. Hai người cùng ngày sinh nhưng khác giờ có thể khác Cung Mọc." },
  { hoi: "Vì sao không quy đổi sang ngũ hành hay chấm điểm?", dap: "Chiêm tinh phương Tây và Bát tự, Tử vi là các hệ khác nhau: ngũ hành không phải bốn nguyên tố lửa, đất, khí, nước. Trang đặt hai bên cạnh nhau để bạn tự so, không cộng thành một con số." },
  { hoi: "Thổ tinh hồi quy (Saturn Return) là gì?", dap: "Thổ tinh đi hết một vòng hoàng đạo khoảng 29,5 năm. Quanh tuổi 28–30 và 57–60, nó quay lại đúng chỗ lúc bạn sinh — chiêm tinh coi đó là lúc rà lại cam kết và trách nhiệm. Đây là một nhịp để tự nhìn lại, không phải điều đã định." },
  { hoi: "Xem hợp đôi bằng bản đồ sao có cần gì?", dap: "Cần ngày sinh của người kia và người ấy phải đồng ý chia sẻ. Trang hiển thị cả vòng góc chiếu chéo (Synastry) lẫn Bản đồ điểm giữa (Composite) để chỉ ra chỗ hai người dễ đồng điệu và chỗ cần thoả thuận, không chấm điểm hợp – khắc, không lưu ngày sinh." },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaCongCuEn(DUONG);
  return apDungSeo(kemHreflang(metaTrang({ tieuDe: MAC.tieuDe, moTa: MAC.moTa, duong: DUONG }), DUONG), await layNoiDungTrang(DUONG));
}

const CSS_NHAP_BUOC = "[data-nhap=buoc] .nb-sau{order:1;margin:2.5rem 0 0}[data-nhap=buoc] .nb-dau h1~*{display:none}";

export default async function ChiemTinhPage() {
  const { ngonNgu } = await ngonNguMayChu();
  if (ngonNgu === "en") {
    // LANG-5: bản Anh đi qua khung trang công cụ dùng chung (TrangCongCu → TrangCongCuEn): breadcrumb + BreadcrumbList,
    // giới thiệu + FAQ + WebPage/Service JSON-LD (GioiThieuCongCu), "Also in English". Trả lời nhanh dùng CÙNG khối với bản
    // Việt (có nút chia sẻ trang). Chữ từ lib/so-trang-en.ts — một nguồn với metadata.
    const t = trangCongCuEn(DUONG)!;
    return (
      <TrangCongCu duong={DUONG} mang="chiem_tinh">
        <div className="flex flex-col">
          <style>{CSS_NHAP_BUOC}</style>
          <div className="nb-dau"><TieuDeMuc
            cap={1}
            nho="Metaphysics · Natal, Transit & Composite Chart"
            lon="Western birth chart & East-West bridge"
            mo_ta="Enter your birth date and city to see where the Sun, Moon and planets sat when you were born, how they talk to each other and what today’s sky touches — placed next to BaZi and Zi Wei Dou Shu, never blended into one score."
          /></div>
          <div className="nb-sau mb-8"><TraLoiNhanh en gap={t.tra_loi_nhanh.hoi} chu={t.tra_loi_nhanh.dap} /></div>
          <KhungChiemTinh />
        </div>
      </TrangCongCu>
    );
  }

  const nd = await layNoiDungTrang(DUONG);
  const h1 = nd.dau.h1 ?? MAC.h1;
  const dd = duongDanCongCu(DUONG, "Chiêm tinh");
  return (
    <div>
      <JsonLd data={goiLd(
        { ...ldTrangWeb({ duong: DUONG, ten: h1, tomTat: MAC.moTa, about: ["Chiêm tinh", "Bản đồ sao", "Cung hoàng đạo"] }),
          mainEntity: { "@id": `${urlDayDu(DUONG)}#ung-dung` } },
        ldCongCu({ duong: DUONG, ten: h1, moTa: MAC.moTa, anh: ldAnh(anhBai({ tieuDe: h1 }), h1) }),
        ldDuongDan(dd), ldHoiDap(HOI_DAP),
      )} />
      <DuongDan ds={dd} className="mb-2" />
      <div className="nb-dau"><TieuDeMuc cap={1} nho="Huyền học · bản đồ sao" lon={h1} mo_ta={nd.dau.loiDan ?? MAC.loiDan} /></div>
      <KhoiCms ds={nd.khoi.tren} duong={DUONG} viTri="tren" className="mb-6" />
      {/* Điện thoại nhập từng câu: câu hỏi đầu nằm trong màn đầu, khối Trả lời nhanh xuống ngay dưới bản đồ (không cất đi). */}
      <style>{CSS_NHAP_BUOC}</style>
      <div className="flex flex-col">
        <div className="nb-sau mb-8"><TraLoiNhanh gap="Bản đồ sao ở đây đọc những gì?" chu={TRA_LOI} /></div>
        <KhungChiemTinh />
      </div>
      <KhoiCms ds={nd.khoi.duoi} duong={DUONG} viTri="duoi" className="mt-10" />
      <CumKienThucTru tru={DUONG} className="mt-12" />
      <div className="mt-12"><HoiDapHien ds={HOI_DAP} /></div>
      <p className="mt-10 text-sm text-fg-muted">
        Đọc thêm: <Link href="/chiem-tinh/cung-hoang-dao" className="text-gold underline">12 cung hoàng đạo theo ngày sinh</Link> ·{" "}
        <Link href="/bat-tu" className="text-gold underline">Xem Bát tự</Link> ·{" "}
        <Link href="/tu-vi" className="text-gold underline">Xem Tử vi</Link> ·{" "}
        <Link href="/co-van" className="text-gold underline">Hỏi một quyết định</Link> ·{" "}
        <Link href="/huyen-hoc" className="text-gold underline">Huyền học</Link>
      </p>
      <KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mt-10" />
    </div>
  );
}
