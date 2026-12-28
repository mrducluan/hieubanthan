// Kỳ Môn Độn Giáp — bàn theo giờ: giờ này hướng nào thuận, hợp việc gì; mười ba khung giờ của hôm nay; giải nghĩa tám cửa và
// các thế bàn. Engine lập bàn + đọc bàn (KM-1, KM-2); trang chỉ hiển thị. Câu trả lời nhanh, bảng tám hướng và phần giải nghĩa
// dựng ở máy chủ (Google, bot AI đọc được không cần JS). Engine lỗi → 5xx.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { DuongDan } from "@/components/khung/DuongDan";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { HoiDapHien } from "@/components/seo/TraLoiNhanh";
import { BangHuongKM, TraLoiNhanhKM } from "@/components/ky-mon/TheoGioMay";
import { BanKyMon } from "@/components/ky-mon/BanKyMon";
import { KyMonCuaBan } from "@/components/ky-mon/KyMonCuaBan";
import { goiLd, ldDuongDan, ldHoiDap, ldTrangWeb, metaTrang } from "@/lib/seo";
import { duongDanCongCu } from "@/lib/duong-dan";
import { apDungSeo, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { DUONG_KY_MON, layKyMonHomNay } from "@/lib/ky-mon";
import { CHU_GIAI_NGHIA_KM, GiaiNghiaKM } from "@/components/ky-mon/GiaiNghiaKM";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { kemHreflang } from "@/lib/noi-dung-trang";
import { siteUrl, urlDayDu } from "@/lib/seo";

const MAC = {
  tieuDe: "Kỳ Môn Độn Giáp: giờ này nên đi hướng nào?",
  moTa: "Lập bàn Kỳ Môn Độn Giáp theo giờ, miễn phí: tám hướng của giờ này hướng nào thuận, hợp gặp gỡ, ký kết, đi xa hay nộp hồ sơ; giờ tốt trong ngày cho việc bạn định làm. Có giải nghĩa và câu sách xưa.",
};

const HOI_DAP = [
  { hoi: "Kỳ Môn Độn Giáp là gì?", dap: "Là một phép chọn giờ và chọn hướng của người xưa. Mỗi canh giờ (hai tiếng) có một «bàn» chín ô: mỗi hướng có một cửa, một sao, một thần. Người xưa nhìn cửa trước để biết hướng ấy hợp việc gì." },
  { hoi: "Bàn này có riêng cho tôi không?", dap: "Không. Bàn Kỳ Môn theo giờ là của thời điểm: ai xem cùng giờ, cùng múi giờ đều ra một bàn. Vì vậy trang không hỏi tên hay ngày sinh. Muốn xem riêng theo ngày giờ sinh thì dùng lá số Tử vi hoặc Bát tự." },
  { hoi: "«Đi về hướng thuận» nghĩa là sao?", dap: "Hướng tính từ chỗ bạn đang đứng (nhà hoặc chỗ làm). Bạn có thể hẹn ở nơi nằm về phía ấy, xuất phát theo phía ấy, hoặc đơn giản là ngồi quay mặt về phía ấy khi làm việc." },
  { hoi: "Khác gì với xem ngày tốt?", dap: "Xem ngày tốt chọn NGÀY cho việc lớn. Kỳ Môn theo giờ đi tiếp một bước: trong ngày đã chọn, giờ nào và hướng nào hợp việc ấy. Hai cách dùng được cùng nhau." },
  { hoi: "Sách Kỳ Môn nói chuyện ra quân, dùng cho kinh doanh được không?", dap: "Được, theo nghĩa tương đồng. Ra quân đi xa ngày nay là mở thị trường, chào khách mới; chỉnh đốn quân là đào tạo đội ngũ; dâng thư là trình đề xuất, ra mắt sản phẩm; giữ thành là giữ khách cũ và dòng tiền. Chọn việc ở la bàn để xem giờ và hướng hợp. Cạnh tranh bằng sản phẩm và giá trị; đây không phải lời khuyên đầu tư." },
  { hoi: "Vì sao có giờ ghi «nên giữ nhịp»?", dap: "Có những giờ cả bàn đứng yên hoặc lật ngược, hoặc giờ ngược với ngày. Sách dặn những giờ ấy dù có hướng tốt cũng chưa nên làm việc lớn; việc thường ngày thì vẫn làm bình thường." },
  { hoi: "Đây có phải là dự báo không?", dap: "Không. Đây là một cách sắp xếp giờ và hướng theo sách xưa, để bạn chọn lúc làm việc cho có chủ đích. Trang không nói việc sẽ thành hay hỏng; quyết định vẫn là của bạn." },
];

// KM-EN — bản Anh /en/qi-men (rewrite của trang này, `x-ngon-ngu: en`): cùng cây component, chữ theo ngôn ngữ; lời luận và
// tên trên bàn do engine trả theo ngôn ngữ (`ten_hien`). Chữ CMS chỉ áp cho bản Việt.
const DUONG_EN = "/en/qi-men";
const MAC_EN = {
  tieuDe: "Qi Men Dun Jia: which direction suits this hour?",
  moTa: "Free Qi Men Dun Jia hour chart: which of the eight directions is favorable right now, which suits meetings, signing, travel or paperwork, and the best hours today for what you plan to do. With plain-English meanings and lines from the old books.",
};
const HOI_DAP_EN = [
  { hoi: "What is Qi Men Dun Jia?", dap: "An old Chinese method for choosing a time and a direction. Each two-hour slot has a \"chart\" of nine palaces: every direction gets a gate, a star and a deity. People looked at the gate first to see what that direction suits." },
  { hoi: "Is this chart personal to me?", dap: "No. A Qi Men hour chart belongs to the moment: anyone looking at the same hour in the same time zone gets the same chart, so the page never asks your name or birth date. For a personal reading by birth date, use the BaZi or Zi Wei Dou Shu chart." },
  { hoi: "What does \"head toward a favorable direction\" mean?", dap: "Directions count from where you are (home or work). You can meet somewhere that lies that way, set out in that direction, or simply sit facing that way while you work." },
  { hoi: "How is this different from picking a good day?", dap: "Picking a good day chooses the DAY for something big. The Qi Men hour chart goes one step further: within the chosen day, which hour and which direction suit that task. The two can be used together." },
  { hoi: "The old books talk about armies. Does it work for business?", dap: "Yes, by analogy. Marching far out today means opening new markets and reaching new customers; drilling the troops means training your team; presenting a petition means pitching a proposal or launching a product; holding the fort means keeping existing customers and cash flow. Compete with product and value; this is not investment advice." },
  { hoi: "Why do some hours say \"go slow\"?", dap: "In some hours the whole chart stands still or flips over, or the hour works against the day. The books advise against big moves in those hours even if a direction looks good; everyday things go on as usual." },
  { hoi: "Is this a forecast?", dap: "No. It is a way of arranging time and direction from the old books, so you can choose when to act on purpose. The page never says whether something will succeed; the decision is yours." },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaEn({ title: `${MAC_EN.tieuDe} · Hieuban`, description: MAC_EN.moTa, path: DUONG_EN, vi: DUONG_KY_MON });
  return apDungSeo(kemHreflang(metaTrang({ ...MAC, duong: DUONG_KY_MON }), DUONG_KY_MON), await layNoiDungTrang(DUONG_KY_MON));
}

export default async function Page() {
  const en = (await ngonNguMayChu()).ngonNgu === "en";
  const c = CHU_GIAI_NGHIA_KM[en ? "en" : "vi"];
  const [[ban, ngay, dm], ndVi] = await Promise.all([layKyMonHomNay(), en ? null : layNoiDungTrang(DUONG_KY_MON)]);
  const nd = ndVi ?? { dau: { h1: null, loiDan: null }, khoi: { tren: [], duoi: [], cuoi: [] } };
  const h1 = en ? MAC_EN.tieuDe : nd.dau.h1 ?? MAC.tieuDe;
  const dd = duongDanCongCu(DUONG_KY_MON, "Kỳ Môn Độn Giáp");
  const hoiDap = en ? HOI_DAP_EN : HOI_DAP;
  return (
    <div className="mx-auto max-w-5xl">
      {en ? (
        <JsonLd data={goiLd(
          { "@type": "WebPage", "@id": `${urlDayDu(DUONG_EN)}#trang`, url: urlDayDu(DUONG_EN), name: h1, description: MAC_EN.moTa, inLanguage: "en",
            isPartOf: { "@id": `${siteUrl()}/#website` }, about: [{ "@type": "Thing", name: "Qi Men Dun Jia" }] },
          ldDuongDanEn([{ ten: "Qi Men Dun Jia", duong: DUONG_EN }]), ldHoiDap(hoiDap),
        )} />
      ) : (
        <JsonLd data={goiLd(
          ldTrangWeb({ duong: DUONG_KY_MON, ten: h1, tomTat: MAC.moTa, about: ["Kỳ Môn Độn Giáp", "Chọn giờ tốt", "Chọn hướng"] }),
          ldDuongDan(dd), ldHoiDap(HOI_DAP),
        )} />
      )}
      {en ? (
        <nav aria-label="Breadcrumb" className="mb-2 text-xs text-fg-faint" data-testid="duong-dan">
          <Link href="/en" className="hover:text-gold">Hieuban</Link> <span aria-hidden>›</span>{" "}
          <Link href="/en/chinese-metaphysics" className="hover:text-gold">Metaphysics</Link> <span aria-hidden>›</span>{" "}
          <span className="text-fg-muted">Qi Men Dun Jia</span>
        </nav>
      ) : <DuongDan ds={dd} className="mb-2" />}
      <TieuDeMuc cap={1} nho={c.nho} lon={h1} mo_ta={nd.dau.loiDan ?? c.loi_dan} />
      <KhoiCms ds={nd.khoi.tren} duong={DUONG_KY_MON} viTri="tren" className="mb-6" />
      {/* KM-TZ: HTML máy chủ theo giờ Việt Nam; trình duyệt ở múi giờ khác vẽ lại theo giờ nơi người xem. */}
      <div className="mb-8"><TraLoiNhanhKM banDau={ban} tenHienDm={dm.ten_hien} en={en} /></div>

      <div className="mb-6"><KyMonCuaBan /></div>
      <BanKyMon banDau={ban} ngayDau={ngay} viec={dm.viec} />

      <section aria-labelledby="km-bang" className="mt-10">
        <BangHuongKM banDau={ban} tenHienDm={dm.ten_hien} en={en} />
        <p className="mt-3 text-sm text-fg-muted">{dm.cach_dung}</p>
        <p className="mt-1 text-sm text-fg-faint">{dm.ranh_gioi}</p>
      </section>

      <GiaiNghiaKM dm={dm} c={c} />

      <KhoiCms ds={nd.khoi.duoi} duong={DUONG_KY_MON} viTri="duoi" className="mt-10" />
      <div className="mt-12"><HoiDapHien ds={hoiDap} {...(en ? { tieuDe: "Questions people ask" } : {})} /></div>

      <p className="mt-10 text-sm text-fg-muted">
        {c.doc_them}{c.lien.map(([href, nhan], i) => (
          <span key={href}>{i > 0 ? " · " : ""}<Link href={href} className="text-gold underline">{nhan}</Link></span>
        ))}
      </p>
      <KhoiCms ds={nd.khoi.cuoi} duong={DUONG_KY_MON} viTri="cuoi" className="mt-10" />
    </div>
  );
}
