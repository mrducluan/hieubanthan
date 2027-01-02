// Xem chỉ tay theo sách xưa — Thần Tướng Toàn Biên quyển 10. Đồ hình tám cung bàn tay (lớp phủ chú giải trên bản khắc gỗ)
// + công cụ tự soi: người dùng chọn hình vân giống tay mình → lời sách theo khuôn SX-C. Thư viện đủ hình (số hình do engine trả) render ở máy chủ
// (Google, bot AI đọc được không cần JS). Engine lỗi → 5xx. Web chỉ hiển thị.
// CT-2: khối "Chụp lòng bàn tay" đầu trang — ảnh chỉ xử lý trên máy người dùng, chỉ điểm mốc 2D + 3D và tín hiệu ước lượng các đường chỉ (con số) gửi engine (ChupBanTay).
import type { Metadata } from "next";
import Link from "@/components/khung/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { DuongDan } from "@/components/khung/DuongDan";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { TraLoiNhanh } from "@/components/seo/TraLoiNhanh";
import { DoiChieuTuongMenh } from "@/components/nhan-tuong/DoiChieuTuongMenh";
import { goiLd, ldDuongDan, ldHoiDap, ldTrangWeb, metaTrang, urlDayDu, ldCongCu } from "@/lib/seo";
import { duongDanCongCu } from "@/lib/duong-dan";
import { apDungSeo, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { anhDoHinh } from "@/lib/do-hinh";
import { ThanChiTay } from "@/components/chi-tay/ThanChiTay";
import { DUONG_CHI_TAY, layThuVienChiTay, layThuVienChiTayTay } from "@/lib/chi-tay";
import { CHU_TRANG_CHI_TAY } from "@/lib/chu/chi-tay-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { kemHreflang } from "@/lib/noi-dung-trang";

const CAP_NHAT = "2026-11-24";
const MAC = {
  tieuDe: "Xem chỉ tay qua ảnh: ý nghĩa đường chỉ tay nam, nữ",
  moTa: "Xem chỉ tay online miễn phí: chụp lòng bàn tay để đọc đường Sinh, đường Trí, đường Tâm, đường Sự Nghiệp. Ảnh không rời khỏi máy của bạn.",
};
const HOI_DAP_CHI_TAY = [
  {
    hoi: "Xem chỉ tay nam và nữ có khác nhau không?",
    dap: "Dân gian hay dặn nam xem tay trái, nữ xem tay phải. Công cụ này đọc cả hai tay cho cả nam và nữ, và đọc đường Sinh, đường Trí, đường Tâm, đường Sự Nghiệp theo cùng một cách. Một vài hình vân trong sách xưa có lời ghi riêng cho nam hoặc nữ, khi đó lời đọc nói rõ.",
  },
  {
    hoi: "Xem chỉ tay nên xem tay trái hay tay phải?",
    dap: "Công cụ đọc tay trái là phần Tiên Thiên (nền sẵn có) và tay phải là phần Hậu Thiên (thói quen, lựa chọn đã bồi đắp), rồi đặt hai tay cạnh nhau để bạn tự so. Chỉ tay phương Tây thường đọc tay không thuận là nền, tay thuận là hiện tại.",
  },
  {
    hoi: "Ảnh chụp lòng bàn tay có bị gửi lên máy chủ hay lưu lại không?",
    dap: "Ảnh không rời máy. Việc tìm 21 điểm mốc bàn tay và dò đường chỉ chạy ngay trên trình duyệt; chỉ các con số đo (toạ độ, tỉ lệ) được gửi đi tính khi bạn đồng ý, và không lưu lại.",
  },
  {
    hoi: "Đường Sinh ngắn có phải là tuổi thọ ngắn không?",
    dap: "Một số sách cũ có gắn độ dài đường Sinh với tuổi thọ, nhưng Hiểu Bản Thân không đọc tuổi thọ hay sức khoẻ từ đường chỉ: đường Sinh chỉ được nói như nhịp sinh lực và lối sống. Lo về sức khoẻ thì nên đi khám, không dựa vào chỉ tay.",
  },
  {
    hoi: "Chỉ tay sách tướng xưa (phương Đông) khác gì chỉ tay phương Tây?",
    dap: "Sách tướng xưa như Thần Tướng Toàn Biên đọc bàn tay theo tám cung Bát Quái và các hình vân khắc gỗ (trang này có hơn 60 hình). Chỉ tay phương Tây (Cheiro, Benham) đọc dáng bàn tay và ngón, các gò (Kim Tinh, Mộc Tinh, Thổ Tinh…) và các đường chỉ chính.",
  },
  {
    hoi: "Đường chỉ tay có thay đổi theo thời gian không?",
    dap: "Có. Các đường phụ và độ rõ nét trên lòng bàn tay thay đổi theo công việc, mức độ căng thẳng và thói quen sinh hoạt. Do đó kết quả chỉ nên dùng để tự quan sát ở thời điểm hiện tại.",
  },
  {
    hoi: "Không muốn chụp ảnh thì có xem chỉ tay được không?",
    dap: "Được. Bạn có thể tự soi lòng bàn tay ngoài chỗ sáng và chọn trực tiếp hình vân hoặc dáng tay, các gò tương ứng ngay trong thư viện minh hoạ bên dưới.",
  },
];
// CT-EN — bản Anh /en/palmistry (rewrite của trang này, `x-ngon-ngu: en`): cùng cây component, chữ theo ngôn ngữ; lời luận
// (vân, cung, gò, đường chỉ, câu sách) do engine trả theo ngôn ngữ. Chữ CMS chỉ áp cho bản Việt.
const DUONG_EN = "/en/palmistry";
const MAC_EN = {
  tieuDe: "Palm reading online: old Chinese books & Western palmistry",
  moTa: "Free palm reading, East and West: photograph your palm in the browser (the photo never leaves your device) to place the eight palaces, compare with 60+ woodblock palm patterns from Shen Xiang Quan Bian, and read Cheiro and Benham's Western palmistry.",
};
const HOI_DAP_CHI_TAY_EN = [
  {
    hoi: "Should I read my left hand or my right hand?",
    dap: "The tool reads the left hand as the innate part (Prior Heaven, what you start with) and the right hand as the acquired part (Later Heaven, habits and choices you have built), then puts the two side by side for you to compare. Western palmistry usually reads the non-dominant hand as the base and the dominant hand as the present.",
  },
  {
    hoi: "Is my palm photo uploaded or stored?",
    dap: "No. The photo never leaves your device. Finding the 21 hand landmarks and tracing the lines runs in your browser; only the measurements (coordinates, ratios) are sent for calculation once you agree, and nothing is stored.",
  },
  {
    hoi: "Does a short Line of Life mean a short life?",
    dap: "Some old books link the length of the Line of Life to lifespan, but Hieuban does not read lifespan or health from palm lines: the Line of Life is only read as your pace of energy and way of living. If you are worried about your health, see a doctor rather than relying on palmistry.",
  },
  {
    hoi: "How does old Chinese palm reading differ from Western palmistry?",
    dap: "Old Chinese books such as Shen Xiang Quan Bian read the hand by the eight palaces of the bagua and by woodblock palm patterns (this page has more than 60 of them). Western palmistry (Cheiro, Benham) reads the shape of the hand and fingers, the mounts (Venus, Jupiter, Saturn…) and the main lines.",
  },
  {
    hoi: "Do palm lines change over time?",
    dap: "Yes. The minor lines and how clear the lines look change with your work, stress level and daily habits. So a reading is best used to look at yourself at this point in time.",
  },
  {
    hoi: "Can I read my palm without taking a photo?",
    dap: "Yes. Look at your palm in good light and pick the matching pattern, hand shape or mounts directly from the illustrated library below.",
  },
];

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaEn({ title: `${MAC_EN.tieuDe} · Hieuban`, description: MAC_EN.moTa, path: DUONG_EN, vi: DUONG_CHI_TAY });
  return apDungSeo(kemHreflang(metaTrang({ ...MAC, duong: DUONG_CHI_TAY }), DUONG_CHI_TAY), await layNoiDungTrang(DUONG_CHI_TAY));
}

export default async function Page() {
  const en = (await ngonNguMayChu()).ngonNgu === "en";
  const c = CHU_TRANG_CHI_TAY[en ? "en" : "vi"];
  const [tv, ndVi, tvTay] = await Promise.all([layThuVienChiTay(), en ? null : layNoiDungTrang(DUONG_CHI_TAY), layThuVienChiTayTay()]);
  const nd = ndVi ?? { dau: { h1: null, loiDan: null }, khoi: { tren: [], duoi: [], cuoi: [] } };
  const h1 = en ? MAC_EN.tieuDe : nd.dau.h1 ?? "Xem chỉ tay: đường chỉ tay của bạn nói gì?";
  const hoiDap = en ? HOI_DAP_CHI_TAY_EN : HOI_DAP_CHI_TAY;
  const dd = [...duongDanCongCu("/nhan-tuong", "Nhân tướng"), { ten: "Xem chỉ tay", duong: DUONG_CHI_TAY }];   // chỉ tay thuộc mảng Nhân tướng
  const tl = en
    ? `Old Chinese physiognomy books read the hand by the eight palaces of the bagua (each palace one area of life: father, mother,
    spouse, home, career, family inheritance) and by palm patterns. ${tv.nguon_hien_thi} carves 72 palm patterns, each with a
    four-line poem. You look at your own hand, pick the patterns that match, and this page gives the original text and a plain
    reading. If you photograph your palm, the photo is processed only on your device — only hand landmarks and estimated line
    signals (as numbers) are sent to measure and place the eight palaces on your hand, and nothing is stored on the server.${tvTay
      ? " The page also offers Western palmistry from Cheiro (1894) and Benham (1900): hand shape, mounts and lines. A long or short Line of Life is not a measure of your lifespan." : ""}`
    .replace(/\s+/g, " ")
    : `Sách tướng xưa xem bàn tay theo tám cung bát quái (mỗi cung một mảng đời: cha, mẹ, vợ chồng, nhà cửa, công danh, tổ nghiệp)
    và theo hình vân. ${tv.nguon_hien_thi} khắc 72 hình vân, mỗi hình một bài thơ bốn câu. Bạn tự soi tay mình,
    chọn hình giống tay mình, trang này đọc nguyên văn và nói lại bằng lời thường. Nếu chụp ảnh lòng bàn tay, ảnh chỉ xử lý trên
    máy bạn — chỉ điểm mốc bàn tay và tín hiệu ước lượng các đường chỉ (dạng số) gửi lên để đo và đặt tám cung lên đúng tay bạn, không lưu gì lên máy chủ.${tvTay
      ? " Trang cũng có cách xem chỉ tay phương Tây theo sách Cheiro (1894) và Benham (1900): dáng bàn tay, các gò, các đường chỉ. Đường Sinh dài hay ngắn không nói bạn sống bao lâu." : ""}`
    .replace(/\s+/g, " ");
  return (
    <div className="mx-auto max-w-5xl">
      {en ? (
        <JsonLd data={goiLd(
          { "@type": "WebPage", "@id": `${urlDayDu(DUONG_EN)}#trang`, url: urlDayDu(DUONG_EN), name: h1, description: MAC_EN.moTa, inLanguage: "en",
            dateModified: CAP_NHAT, about: [{ "@type": "Thing", name: "Palmistry" }, { "@type": "Thing", name: "Shen Xiang Quan Bian" }] },
          ldDuongDanEn([{ ten: "Face reading", duong: "/en/face-reading" }, { ten: "Palm reading", duong: DUONG_EN }]), ldHoiDap(hoiDap),
        )} />
      ) : (
      <JsonLd data={goiLd(
        {
          ...ldTrangWeb({ duong: DUONG_CHI_TAY, ten: h1, tomTat: MAC.moTa, about: ["Xem chỉ tay", "Nhân tướng học", "Thần Tướng Toàn Biên", ...(tvTay ? ["Chỉ tay phương Tây"] : [])] }),
          dateModified: CAP_NHAT,
          mainEntity: { "@id": `${urlDayDu(DUONG_CHI_TAY)}#ung-dung` },
        },
        ldCongCu({ duong: DUONG_CHI_TAY, ten: h1, moTa: MAC.moTa }),
        ldDuongDan(dd),
        ldHoiDap(HOI_DAP_CHI_TAY),
        ...(tv.do_hinh ? [{ "@type": "ImageObject", contentUrl: urlDayDu(anhDoHinh(tv.do_hinh.tep)), width: tv.do_hinh.rong,
          height: tv.do_hinh.cao, caption: `${tv.do_hinh.ten} (${tv.do_hinh.ten_han}) — ${tv.do_hinh.nguon_hien_thi}` }] : []),
      )} />
      )}
      {en ? (
        <nav aria-label="Breadcrumb" className="mb-2 text-xs text-fg-faint" data-testid="duong-dan">
          <Link href="/en" className="hover:text-gold">Hieuban</Link> <span aria-hidden>›</span>{" "}
          <Link href="/en/face-reading" className="hover:text-gold">Face reading</Link> <span aria-hidden>›</span>{" "}
          <span className="text-fg-muted">Palm reading</span>
        </nav>
      ) : <DuongDan ds={dd} className="mb-2" />}
      <TieuDeMuc cap={1} nho={c.nho} lon={h1} mo_ta={nd.dau.loiDan ?? (en ? MAC_EN.moTa : MAC.moTa)} />
      <KhoiCms ds={nd.khoi.tren} duong={DUONG_CHI_TAY} viTri="tren" className="mb-6" />
      <div className="mb-8"><TraLoiNhanh chu={tl} en={en} gap={en ? "How does this palm reading work?" : "Xem chỉ tay ở đây dựa vào đâu?"} /></div>

      <ThanChiTay tv={tv} tvTay={tvTay} c={c} chupAnh />

      <KhoiCms ds={nd.khoi.duoi} duong={DUONG_CHI_TAY} viTri="duoi" className="mb-10" />

      <section aria-labelledby="hoi-dap-chi-tay" className="mx-auto mt-12 max-w-3xl border-t border-line/50 pt-8 text-fg-muted">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="hoi-dap-chi-tay" className="text-2xl text-fg">{c.hoi_dap}</h2>
          <p className="text-xs text-fg-faint">{c.cap_nhat} <time dateTime={CAP_NHAT}>{c.ngay_cn}</time></p>
        </div>
        <dl className="mt-4 space-y-4">
          {hoiDap.map((h) => (
            <div key={h.hoi}>
              <dt className="font-medium text-fg">{h.hoi}</dt>
              <dd className="mt-1 leading-relaxed">{h.dap}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 text-sm text-fg-muted">
        {c.doc_them}{c.lien.map(([d, ten], i) => <span key={d}>{i > 0 && " · "}<Link href={d} className="text-gold underline">{ten}</Link></span>)}
      </p>
      <DoiChieuTuongMenh moDun="chitay" />
      <KhoiCms ds={nd.khoi.cuoi} duong={DUONG_CHI_TAY} viTri="cuoi" className="mt-10" />
    </div>
  );
}
