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
import { DoHinhPhu } from "@/components/nhan-tuong/DoHinhPhu";
import { ChonVanTay } from "@/components/chi-tay/ChonVanTay";
import { ChupBanTay } from "@/components/chi-tay/ChupBanTay";
import { CongTacPhai, TheoPhai } from "@/components/chi-tay/PhaiChiTay";
import { ChonChiTayTay, MucTayView } from "@/components/chi-tay/ChonChiTayTay";
import { DoiChieuTuongMenh } from "@/components/nhan-tuong/DoiChieuTuongMenh";
import { goiLd, ldDuongDan, ldHoiDap, ldTrangWeb, metaTrang, urlDayDu, ldCongCu } from "@/lib/seo";
import { duongDanCongCu } from "@/lib/duong-dan";
import { apDungSeo, layNoiDungTrang } from "@/lib/noi-dung-trang";
import { anhDoHinh } from "@/lib/do-hinh";
import { anhVan, DUONG_CHI_TAY, layThuVienChiTay, layThuVienChiTayTay, tachCau, type ThuVienChiTayTay } from "@/lib/chi-tay";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { ldDuongDanEn, metaEn } from "@/lib/en/seo";
import { kemHreflang } from "@/lib/noi-dung-trang";

const CAP_NHAT = "2026-11-24";
const MAC = {
  tieuDe: "Xem chỉ tay online: sách tướng xưa & phương Tây",
  moTa: "Xem chỉ tay Đông – Tây miễn phí: chụp lòng bàn tay ngay trên trình duyệt (ảnh không rời máy) để đo tám cung, 60+ hình vân Thần Tướng Toàn Biên và chỉ tay Cheiro.",
};
const HOI_DAP_CHI_TAY = [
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
const CHU_TRANG = {
  vi: {
    nho: "Nhân tướng học · bàn tay", nhan: { A: "Sách ghi", B: "Nên chú ý", C: "Ghi chép xưa" } as Record<string, string>,
    tam_cung: "Tám cung trên bàn tay", cham_chu: "Chạm vào chữ khắc để đọc nghĩa.",
    tu_soi: "Tay bạn có vân nào giống những hình này?",
    tu_soi_ghi: "Ngửa bàn tay ra chỗ sáng, nhìn kỹ các đường và dấu nhỏ (hình sao, chữ tỉnh, vòng tròn, các nét song song) rồi chạm vào hình giống tay bạn. Hình khắc gỗ xưa vẽ giản lược, chỉ cần giống dáng là được.",
    thu_vien: (n: number) => `Thư viện ${n} hình vân tay trong sách`,
    thu_vien_ghi: (nguon: string) => `Nguyên văn ${nguon}. Lời sách đoán nặng (tình duyên, người thân) đã nói giảm và kèm việc nên làm. Sáu hình sách đoán phẩm hạnh người khác (người vợ, người đã có đôi) không đưa vào. Lời «ghi chép xưa» gập lại, bấm để đọc.`,
    anh_van: (han: string, nguon: string) => `Hình ${han} trong ${nguon}`,
    c_gap: "Ghi chép xưa (đã nói giảm) — bấm để đọc", viec: "Việc nên làm: ",
    hoi_dap: "Câu hỏi thường gặp khi xem chỉ tay", cap_nhat: "Cập nhật", ngay_cn: "24/11/2026",
    doc_them: "Đọc thêm: ", lien: [["/nhan-tuong", "Xem tướng mặt online"], ["/nhan-tuong/do-hinh", "Đồ hình nhân tướng"]] as [string, string][],
    tay_tu_soi: "Chỉ tay phương Tây: tự soi bàn tay của bạn",
    tay_thu_vien: "Dáng tay, các gò và đường chỉ theo sách chỉ tay phương Tây",
    tay_thu_vien_ghi: (nguon: string) => `Theo ${nguon}. Câu tiếng Anh là nguyên văn sách (bấm «Nguyên văn» để đọc); lời tiếng Việt do ban biên tập viết lại cho dễ hiểu. Những phần sách dùng để đoán quãng đời, bệnh tật hay phẩm hạnh không đưa vào.`,
    va: " và ", bay_dang: "Bảy dáng bàn tay", bay_go: "Bảy gò trên lòng bàn tay", cac_duong: "Các đường chỉ", khong_dua: "Không đưa vào: ",
  },
  en: {
    nho: "Face & hand reading · the palm", nhan: { A: "The book says", B: "Worth noting", C: "Old record" } as Record<string, string>,
    tam_cung: "The eight palaces of the palm", cham_chu: "Tap a carved character to read what it means.",
    tu_soi: "Does your hand have any of these patterns?",
    tu_soi_ghi: "Hold your palm up to good light, look closely at the lines and small marks (stars, a grid-like mark, circles, parallel strokes), then tap the figures that look like your hand. The old woodblocks are simplified, so a similar shape is enough.",
    thu_vien: (n: number) => `Library of the ${n} palm patterns in the book`,
    thu_vien_ghi: (nguon: string) => `Original text from ${nguon}. Harsh predictions in the book (love life, relatives) are softened and come with something you can do. Six figures where the book judges another person's character (a wife, someone already in a relationship) are left out. "Old record" notes are folded; tap to read.`,
    anh_van: (han: string, nguon: string) => `Pattern ${han} in ${nguon}`,
    c_gap: "Old record (softened) — tap to read", viec: "One thing to do: ",
    hoi_dap: "Common questions about palm reading", cap_nhat: "Updated", ngay_cn: "Nov 24, 2026",
    doc_them: "Also in English: ", lien: [["/en/face-reading", "Face reading online"]] as [string, string][],
    tay_tu_soi: "Western palmistry: read your own hand",
    tay_thu_vien: "Hand shapes, mounts and lines in Western palmistry books",
    tay_thu_vien_ghi: (nguon: string) => `From ${nguon}. Quoted lines are the books' own words (tap “Original text”); the plain reading is written by our editors. Parts the books use to predict lifespan, illness or character are left out.`,
    va: " and ", bay_dang: "Seven hand shapes", bay_go: "Seven mounts of the palm", cac_duong: "The lines", khong_dua: "Left out: ",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") return metaEn({ title: `${MAC_EN.tieuDe} · Hieuban`, description: MAC_EN.moTa, path: DUONG_EN, vi: DUONG_CHI_TAY });
  return apDungSeo(kemHreflang(metaTrang({ ...MAC, duong: DUONG_CHI_TAY }), DUONG_CHI_TAY), await layNoiDungTrang(DUONG_CHI_TAY));
}

export default async function Page() {
  const en = (await ngonNguMayChu()).ngonNgu === "en";
  const c = CHU_TRANG[en ? "en" : "vi"];
  const [tv, ndVi, tvTay] = await Promise.all([layThuVienChiTay(), en ? null : layNoiDungTrang(DUONG_CHI_TAY), layThuVienChiTayTay()]);
  const nd = ndVi ?? { dau: { h1: null, loiDan: null }, khoi: { tren: [], duoi: [], cuoi: [] } };
  const h1 = en ? MAC_EN.tieuDe : nd.dau.h1 ?? "Xem chỉ tay theo sách xưa";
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
  const theoChuDe = tv.chu_de.map((c) => ({ ...c, van: tv.van.filter((v) => v.chu_de === c.ma) })).filter((c) => c.van.length);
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

      {tvTay && <CongTacPhai />}

      <ChupBanTay />

      <TheoPhai tay={tvTay ? <PhanTay tv={tvTay} en={en} /> : null} dong={<>

      {tv.do_hinh && (
        <section aria-labelledby="tam-cung" className="mb-12">
          <h2 id="tam-cung" className="mb-2 text-2xl">{c.tam_cung}</h2>
          <p className="mb-4 text-fg-muted">{tv.do_hinh.mo_ta} {c.cham_chu}</p>
          <DoHinhPhu dh={tv.do_hinh} />
        </section>
      )}

      <section aria-labelledby="tu-soi" className="mb-12">
        <h2 id="tu-soi" className="mb-2 text-2xl">{c.tu_soi}</h2>
        <p className="mb-4 text-fg-muted">{c.tu_soi_ghi}</p>
        <ChonVanTay van={tv.van} chuDe={tv.chu_de} tenCung={Object.fromEntries((tv.do_hinh?.diem ?? []).map((p) => [p.id, p.ten]))} duongChi={tv.duong_chi} />
      </section>


      <section aria-labelledby="thu-vien">
        <h2 id="thu-vien" className="text-2xl">{c.thu_vien(tv.van.length)}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.thu_vien_ghi(tv.nguon_hien_thi)}</p>
        {theoChuDe.map((cd) => (
          <div key={cd.ma} className="mt-8">
            <h3 className="text-xl">{cd.ten}</h3>
            <ul className="mt-3 grid gap-3 md:grid-cols-2" data-testid="thu-vien-van">
              {cd.van.map((v) => (
                <li key={v.ma} id={`van-${v.ma}`} className="flex gap-3 rounded-xl border border-line/70 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bản khắc tự phục vụ */}
                  <img src={anhVan(v.anh)} width={v.rong} height={v.cao} alt={c.anh_van(v.ten_han, tv.nguon_hien_thi)} loading="lazy"
                    className="h-40 w-16 shrink-0 rounded-md bg-[#e9dcc0] object-cover object-top" />
                  <div className="min-w-0">
                    <p className="text-fg">{v.ten} · <span lang="zh-Hant" className="font-serif">{v.ten_han}</span>
                      <span className="ml-2 text-xs text-fg-faint">{c.nhan[v.nhom]}</span></p>
                    <p className="mt-1 font-serif text-sm text-fg-muted" lang="zh-Hant">{tachCau(v.han).join("，")}</p>
                    {v.am && <p className="mt-0.5 text-xs italic text-fg-faint">{v.am}</p>}
                    {v.nhom === "C" ? (
                      <details className="mt-1.5 text-sm">
                        <summary className="cursor-pointer text-fg-muted">{c.c_gap}</summary>
                        <p className="mt-1 leading-relaxed">{v.y}{v.ham_y ? ` ${v.ham_y}` : ""}</p>
                        {v.viec && <p className="mt-1 text-xs text-fg-muted">{c.viec}{v.viec}</p>}
                      </details>
                    ) : (
                      <>
                        <p className="mt-1.5 text-sm leading-relaxed">{v.y}{v.ham_y ? ` ${v.ham_y}` : ""}</p>
                        {v.viec && <p className="mt-1 text-xs text-fg-muted">{c.viec}{v.viec}</p>}
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="mt-8 text-sm text-fg-faint">{tv.cau_ket}</p>
      </section>

      </>} />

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

/** TK-2 — phần chỉ tay phương Tây: tự soi (client) + thư viện đầy đủ dựng ở máy chủ (gập), nguồn công khai. */
function PhanTay({ tv, en }: { tv: ThuVienChiTayTay; en: boolean }) {
  const c = CHU_TRANG[en ? "en" : "vi"];
  return (
    <>
      <section aria-labelledby="tu-soi-tay" className="mb-12">
        <h2 id="tu-soi-tay" className="mb-2 text-2xl">{c.tay_tu_soi}</h2>
        <p className="mb-4 text-fg-muted">{tv.gioi_thieu}</p>
        <ChonChiTayTay tv={tv} />
      </section>

      <section aria-labelledby="thu-vien-tay" className="mb-10">
        <h2 id="thu-vien-tay" className="text-2xl">{c.tay_thu_vien}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.tay_thu_vien_ghi(tv.nguon_hien_thi.join(c.va))}</p>
        <details className="mt-4 rounded-2xl border border-line/70 p-4" data-testid="thu-vien-tay">
          <summary className="cursor-pointer text-fg">{c.bay_dang}</summary>
          <ul className="mt-3 space-y-3">
            {tv.dang_tay.lua_chon.map((d) => (
              <li key={d.ma}><h3 className="text-base text-fg">{d.ten}</h3><p className="text-xs text-fg-muted">{d.mo_ta}</p><MucTayView m={d} nho /></li>
            ))}
          </ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.bay_go}</summary>
          <ul className="mt-3 space-y-4">
            {tv.go.muc.map((g) => (
              <li key={g.ma}>
                <h3 className="text-base text-fg">{g.ten}</h3>
                <p className="text-xs text-fg-muted">{g.vi_tri}</p>
                <div className="mt-1 space-y-2"><MucTayView m={g.day} nho /><MucTayView m={g.trung} nho /></div>
              </li>
            ))}
          </ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.cac_duong}</summary>
          {tv.luu_y_do_dai && <div className="mt-3 text-sm"><p className="font-medium text-fg">{tv.luu_y_do_dai.ten}</p><MucTayView m={tv.luu_y_do_dai} nho /></div>}
          <ul className="mt-3 space-y-4">
            {tv.duong.map((du) => (
              <li key={du.ma}>
                <h3 className="text-base text-fg">{du.ten}</h3>
                <p className="text-xs text-fg-muted">{du.vi_tri}</p>
                {du.cau.flatMap((c) => c.lua_chon).map((l) => (
                  <div key={l.ma} className="mt-2"><p className="text-sm text-fg">{l.ten}</p><MucTayView m={l} nho /></div>
                ))}
              </li>
            ))}
          </ul>
        </details>
        {tv.khong_dua_vao.length > 0 && (
          <p className="mt-4 text-xs text-fg-faint">{c.khong_dua}{tv.khong_dua_vao.map((k) => `${k.ten} (${k.ly_do})`).join("; ")}.</p>
        )}
        <p className="mt-3 text-sm text-fg-faint">{tv.cau_ket}</p>
      </section>
    </>
  );
}
