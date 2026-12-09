// Kỳ Môn Độn Giáp — bàn theo giờ: giờ này hướng nào thuận, hợp việc gì; mười ba khung giờ của hôm nay; giải nghĩa tám cửa và
// các thế bàn. Engine lập bàn + đọc bàn (KM-1, KM-2); trang chỉ hiển thị. Câu trả lời nhanh, bảng tám hướng và phần giải nghĩa
// dựng ở máy chủ (Google, bot AI đọc được không cần JS). Engine lỗi → 5xx.
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { DuongDan } from "@/components/khung/DuongDan";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { HoiDapHien, TraLoiNhanh } from "@/components/seo/TraLoiNhanh";
import { BanKyMon } from "@/components/ky-mon/BanKyMon";
import { KyMonCuaBan } from "@/components/ky-mon/KyMonCuaBan";
import { goiLd, ldDuongDan, ldHoiDap, ldTrangWeb, metaTrang } from "@/lib/seo";
import { duongDanCongCu } from "@/lib/duong-dan";
import { apDungSeo, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { DUONG_KY_MON, layKyMonHomNay, type MucDanhMucKM } from "@/lib/ky-mon";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { kemHreflang } from "@/lib/noi-dung-trang";
import { tenTheo, gopTenHien } from "@/lib/ten-hien";
import { dinhNgay } from "@/lib/dinh-dang";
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

const CHU_TRANG = {
  vi: {
    khi_nao: "Khi nào có: ", nen: "Nên: ", tranh: "Tránh: ", nho: "Huyền học · chọn giờ và hướng",
    loi_dan: "Mỗi hai tiếng, tám hướng quanh bạn đổi vai một lần. Xem giờ này hướng nào thuận, hợp việc gì, và hôm nay giờ nào hợp việc bạn định làm.",
    bang: (gio: string) => `Tám hướng của giờ ${gio} hôm nay`,
    bang_ghi: (luc: string) => `Theo giờ lúc mở trang (${luc}). Chọn giờ khác ở la bàn phía trên để xem bàn của giờ ấy.`,
    cot: ["Hướng", "Cửa", "Mức", "Sao", "Thần"],
    tam_cua: "Tám cửa trong Kỳ Môn Độn Giáp nghĩa là gì?",
    tam_cua_ghi: (nguon: string) => `Theo ${nguon}. Câu chữ Hán là nguyên văn; lời tiếng Việt do ban biên tập viết lại cho đời sống ngày nay.`,
    cua: (ten: string) => `Cửa ${ten}`,
    ngay_nay: "Sách Kỳ Môn nói chuyện ra quân — ngày nay dùng vào việc gì?",
    ngay_nay_ghi: "Kỳ Môn xưa là phép chọn giờ, chọn hướng để hành quân. Mỗi việc trong sách có một việc tương đồng ngày nay: ra quân là mở thị trường, giữ thành là giữ khách và dòng tiền, dâng thư là trình đề xuất. Câu chữ Hán là nguyên văn; lời đời nay do ban biên tập viết.",
    cau_sach_xem: "Câu sách: xem ", o_muc_tren: " ở mục trên — ",
    canh_tranh: "Cạnh tranh bằng sản phẩm, giá trị và dịch vụ. Đây là cách người xưa chọn thời điểm, không phải lời khuyên đầu tư hay pháp lý; quyết định vẫn là của bạn.",
    the: "Các thế bàn Kỳ Môn hay gặp", the_ghi: "Mỗi thế có điều kiện rõ trong sách; trang chỉ báo khi bàn của giờ có đúng điều kiện ấy.",
    the_thuan: "Thế thuận", the_cham: "Thế nên chậm lại", sao_than: "Chín sao và tám thần",
    doc_them: "Đọc thêm: ",
    lien: [["/xem-ngay-tot", "Xem ngày tốt"], ["/hom-nay", "Hôm nay của bạn"], ["/phong-thuy", "Hướng nhà hợp tuổi"], ["/kinh-dich", "Gieo quẻ Kinh Dịch"]] as [string, string][],
  },
  en: {
    khi_nao: "When it appears: ", nen: "Do: ", tranh: "Avoid: ", nho: "Metaphysics · choosing an hour and a direction",
    loi_dan: "Every two hours, the eight directions around you switch roles. See which direction suits this hour, what it is good for, and which hours today suit what you plan to do.",
    bang: (gio: string) => `The eight directions for the ${gio} hour today`,
    bang_ghi: (luc: string) => `Based on the time the page opened (${luc}). Pick another hour on the compass above to see its chart.`,
    cot: ["Direction", "Gate", "Level", "Star", "Deity"],
    tam_cua: "What do the eight gates of Qi Men Dun Jia mean?",
    tam_cua_ghi: (nguon: string) => `From ${nguon}. Lines in Chinese characters are quoted word for word; the English is our editors' plain reading for everyday life today.`,
    cua: (ten: string) => `${ten} Gate`,
    ngay_nay: "The old books talk about armies. What does that mean today?",
    ngay_nay_ghi: "Old Qi Men was a way to choose the hour and direction for moving troops. Each task in the books has a modern counterpart: marching out is opening a new market, holding the fort is keeping customers and cash flow, presenting a petition is pitching a proposal. Lines in Chinese characters are quoted word for word; the modern reading is written by our editors.",
    cau_sach_xem: "Book line: see ", o_muc_tren: " above — ",
    canh_tranh: "Compete with product, value and service. This is how people of old chose their timing, not investment or legal advice; the decision is yours.",
    the: "Common Qi Men chart patterns", the_ghi: "Each pattern has a clear condition in the books; the page only flags it when the hour's chart meets that condition.",
    the_thuan: "Favorable patterns", the_cham: "Patterns that call for going slow", sao_than: "The nine stars and eight deities",
    doc_them: "Also in English: ",
    lien: [["/en/today", "Your day today"], ["/en/feng-shui", "Feng shui by birth year"], ["/en/i-ching", "I Ching reading"], ["/en/bazi", "BaZi chart"]] as [string, string][],
  },
};

function MucGiaiNghia({ m, nhan, en = false }: { m: MucDanhMucKM; nhan?: string; en?: boolean }) {
  const c = CHU_TRANG[en ? "en" : "vi"];
  return (
    <li className="rounded-xl border border-line/70 p-3">
      <h3 className="text-base text-fg">{nhan ?? m.ten}{m.han && <span lang="zh-Hant" className="ml-2 font-serif text-sm text-fg-faint">{m.han}</span>}
        {m.tom && <span className="ml-2 text-xs text-fg-muted">{m.tom}</span>}</h3>
      {m.dieu_kien && <p className="mt-1 text-xs text-fg-faint">{c.khi_nao}{m.dieu_kien}</p>}
      <p className="mt-1.5 text-sm leading-relaxed">{m.loi}</p>
      {m.nen && <p className="mt-1 text-sm text-fg-muted">{c.nen}{m.nen}</p>}
      {m.tranh && <p className="mt-1 text-sm text-fg-muted">{c.tranh}{m.tranh}</p>}
      {m.sach && <p className="mt-1.5 text-xs leading-relaxed text-fg-faint">{m.sach}</p>}
    </li>
  );
}

export default async function Page() {
  const en = (await ngonNguMayChu()).ngonNgu === "en";
  const c = CHU_TRANG[en ? "en" : "vi"];
  const [[ban, ngay, dm], ndVi] = await Promise.all([layKyMonHomNay(), en ? null : layNoiDungTrang(DUONG_KY_MON)]);
  const nd = ndVi ?? { dau: { h1: null, loiDan: null }, khoi: { tren: [], duoi: [], cuoi: [] } };
  const h1 = en ? MAC_EN.tieuDe : nd.dau.h1 ?? MAC.tieuDe;
  const dd = duongDanCongCu(DUONG_KY_MON, "Kỳ Môn Độn Giáp");
  const d = ban.doc;
  const ten = tenTheo(gopTenHien(ban.ten_hien, dm.ten_hien), en);
  const hoiDap = en ? HOI_DAP_EN : HOI_DAP;
  // Cửa mà câu sách nói tới: câu mở đầu bằng tên cửa chữ Hán ("開門宜…").
  const cuaCua = (han: string) => dm.cua.find((x) => x.han && han.startsWith(x.han));
  const [y, m, ng] = ban.thoi_diem.slice(0, 10).split("-");
  const tl = en
    ? `At ${ban.thoi_diem.slice(11)} on ${dinhNgay(ban.thoi_diem, "en", "dai")} (Vietnam time) it is the ${ten("chi", d.gio.chi)} hour, ${d.gio.khung}. ${d.tom_tat} ${d.luu_y_gio[0] ?? ""}
    Qi Men Dun Jia is an old method for choosing time and direction: each two-hour slot has a chart of eight directions, one gate per direction.
    The Open, Rest and Life gates count as favorable. The chart changes every two hours.`.replace(/\s+/g, " ").trim()
    : `Lúc ${ban.thoi_diem.slice(11)} ngày ${Number(ng)}/${Number(m)}/${y} (giờ Việt Nam) là giờ ${d.gio.chi}, ${d.gio.khung}. ${d.tom_tat} ${d.luu_y_gio[0] ?? ""}
    Kỳ Môn Độn Giáp là phép chọn giờ và hướng của người xưa: mỗi canh giờ có một bàn tám hướng, mỗi hướng một cửa.
    Ba cửa Khai, Hưu, Sinh được coi là thuận. Bàn đổi sau mỗi hai tiếng.`.replace(/\s+/g, " ").trim();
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
      <div className="mb-8"><TraLoiNhanh chu={tl} en={en} /></div>

      <div className="mb-6"><KyMonCuaBan /></div>
      <BanKyMon banDau={ban} ngayDau={ngay} viec={dm.viec} />

      <section aria-labelledby="km-bang" className="mt-10">
        <h2 id="km-bang" className="text-2xl">{c.bang(ten("chi", d.gio.chi))}</h2>
        {/* Bảng dựng ở máy chủ theo giờ lúc mở trang; la bàn phía trên đổi theo giờ người đọc chọn → nói rõ để hai chỗ
            không tưởng như nói khác nhau (RS-5). */}
        <p className="mt-1 text-xs text-fg-faint">{c.bang_ghi(ban.thoi_diem.slice(11, 16))}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm" data-testid="km-bang-huong">
            <thead className="text-fg-muted"><tr>{c.cot.map((x, i) => <th key={x} className={i < 4 ? "py-2 pr-3 font-normal" : "py-2 font-normal"}>{x}</th>)}</tr></thead>
            <tbody>{d.huong.map((h) => (
              <tr key={h.cung} className="border-t border-line/60"><th scope="row" className="py-2 pr-3 font-normal text-fg">{ten("huong", h.phuong)}</th>
                <td className="py-2 pr-3">{h.cua.ten} <span className="text-fg-faint">({h.cua.tom.toLowerCase()})</span></td>
                <td className="py-2 pr-3">{h.muc_nhan}</td><td className="py-2 pr-3">{h.sao.ten}</td><td className="py-2">{h.than.ten}</td></tr>
            ))}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-fg-muted">{dm.cach_dung}</p>
        <p className="mt-1 text-sm text-fg-faint">{dm.ranh_gioi}</p>
      </section>

      <section aria-labelledby="km-tam-cua" className="mt-12">
        <h2 id="km-tam-cua" className="text-2xl">{c.tam_cua}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.tam_cua_ghi(dm.meta.nguon)}</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2" data-testid="km-tam-cua-ds">{dm.cua.map((m) => <MucGiaiNghia key={m.ma} m={m} nhan={c.cua(m.ten)} en={en} />)}</ul>
      </section>

      {(dm.chuyen_nghia?.length ?? 0) > 0 && (
        <section aria-labelledby="km-ngay-nay" className="mt-12" data-testid="km-ngay-nay">
          <h2 id="km-ngay-nay" className="text-2xl">{c.ngay_nay}</h2>
          <p className="mt-2 text-sm text-fg-muted">{c.ngay_nay_ghi}</p>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {dm.chuyen_nghia!.map((cn) => (
              <li key={cn.ma} className="rounded-xl border border-line/70 p-3">
                <h3 className="text-base text-fg">{cn.ten_co}</h3>
                {/* Câu sách của tám cửa đã in ở mục "Tám cửa" phía trên → chỉ trỏ tới, không in lại (trước đây 6 cửa lặp đúng câu,
                    2 cửa lặp hai bản chép khác nhau của cùng một câu). */}
                {cuaCua(cn.sach.han) ? (
                  <p className="mt-1 text-xs text-fg-faint">{c.cau_sach_xem}<a href="#km-tam-cua" className="underline decoration-dotted">{c.cua(cuaCua(cn.sach.han)!.ten)}</a>{c.o_muc_tren}{cn.sach.y}</p>
                ) : (
                  <p className="mt-1 text-xs text-fg-faint"><ChuHan>{cn.sach.han}</ChuHan>{cn.sach.am ? ` (${cn.sach.am})` : ""} — {cn.sach.y}</p>
                )}
                <p className="mt-1.5 text-sm leading-relaxed">{cn.nghia}</p>
                <dl className="mt-2 space-y-1 text-sm">
                  {Object.entries(cn.ung_dung).map(([lv, viec]) => (
                    <div key={lv}><dt className="inline text-fg-muted">{dm.linh_vuc?.[lv] ?? lv}: </dt><dd className="inline">{viec}</dd></div>
                  ))}
                </dl>
                {cn.sach.ham_y && <p className="mt-2 text-xs text-fg-faint">{cn.sach.ham_y}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-fg-faint">{c.canh_tranh}</p>
        </section>
      )}

      <section aria-labelledby="km-the" className="mt-12">
        <h2 id="km-the" className="text-2xl">{c.the}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.the_ghi}</p>
        <details className="mt-4 rounded-2xl border border-line/70 p-4" open>
          <summary className="cursor-pointer text-fg">{c.the_thuan} ({dm.cach.filter((m) => m.loai === "cat").length})</summary>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">{dm.cach.filter((m) => m.loai === "cat").map((m) => <MucGiaiNghia key={m.ma} m={m} en={en} />)}</ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.the_cham} ({dm.cach.filter((m) => m.loai === "hung").length})</summary>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">{dm.cach.filter((m) => m.loai === "hung").map((m) => <MucGiaiNghia key={m.ma} m={m} en={en} />)}</ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.sao_than}</summary>
          {dm.sao_chung && <p className="mt-3 text-xs text-fg-faint">{dm.sao_chung}</p>}
          <ul className="mt-3 grid gap-3 md:grid-cols-2">{[...dm.sao, ...dm.than].map((m) => <MucGiaiNghia key={m.ma + m.ten} m={m} en={en} />)}</ul>
        </details>
        {dm.cau_ket && <p className="mt-4 text-xs leading-relaxed text-fg-faint" data-testid="km-cau-ket">{dm.cau_ket}</p>}
      </section>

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
