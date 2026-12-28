// Kỳ Môn — phần giải nghĩa dựng ở máy chủ (tám cửa, lời ra quân đọc cho đời nay, các thế bàn, chín sao, tám thần). Tách khỏi app/ky-mon
// (BA-4) để ba bản Hàn / Hoa dùng CÙNG khối: bản Việt / Anh lấy chữ ở bảng dưới, ba bản kia truyền `c` từ lib/ban/<mã>.ts.
import type { DanhMucKM, MucDanhMucKM } from "@/lib/ky-mon";
import { ChuHan } from "@/components/huyen-hoc/CauHan";

export const CHU_GIAI_NGHIA_KM = {
  vi: {
    hai_cham: ": ", khi_nao: "Khi nào có: ", nen: "Nên: ", tranh: "Tránh: ", nho: "Huyền học · chọn giờ và hướng",
    loi_dan: "Mỗi hai tiếng, tám hướng quanh bạn đổi vai một lần. Xem giờ này hướng nào thuận, hợp việc gì, và hôm nay giờ nào hợp việc bạn định làm.",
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
    hai_cham: ": ", khi_nao: "When it appears: ", nen: "Do: ", tranh: "Avoid: ", nho: "Metaphysics · choosing an hour and a direction",
    loi_dan: "Every two hours, the eight directions around you switch roles. See which direction suits this hour, what it is good for, and which hours today suit what you plan to do.",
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

export type ChuGiaiNghiaKM = Omit<(typeof CHU_GIAI_NGHIA_KM)["vi"], "nho" | "loi_dan" | "doc_them" | "lien">;

function MucGiaiNghia({ m, nhan, c }: { m: MucDanhMucKM; nhan?: string; c: ChuGiaiNghiaKM }) {
  return (
    <li className="rounded-xl border border-line/70 p-3">
      <h3 className="text-base text-fg">{nhan ?? m.ten}{m.han && m.han !== m.ten && <ChuHan className="ml-2 text-sm text-fg-faint">{m.han}</ChuHan>}
        {m.tom && <span className="ml-2 text-xs text-fg-muted">{m.tom}</span>}</h3>
      {m.dieu_kien && <p className="mt-1 text-xs text-fg-faint">{c.khi_nao}{m.dieu_kien}</p>}
      <p className="mt-1.5 text-sm leading-relaxed">{m.loi}</p>
      {m.nen && <p className="mt-1 text-sm text-fg-muted">{c.nen}{m.nen}</p>}
      {m.tranh && <p className="mt-1 text-sm text-fg-muted">{c.tranh}{m.tranh}</p>}
      {m.sach && <p className="mt-1.5 text-xs leading-relaxed text-fg-faint">{m.sach}</p>}
    </li>
  );
}

export function GiaiNghiaKM({ dm, c }: { dm: DanhMucKM; c: ChuGiaiNghiaKM }) {
  // Cửa mà câu sách nói tới: câu mở đầu bằng tên cửa chữ Hán ("開門宜…").
  const cuaCua = (han: string) => dm.cua.find((x) => x.han && han.startsWith(x.han));
  return (
    <>
      <section aria-labelledby="km-tam-cua" className="mt-12">
        <h2 id="km-tam-cua" className="text-2xl">{c.tam_cua}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.tam_cua_ghi(dm.meta.nguon)}</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-2" data-testid="km-tam-cua-ds">{dm.cua.map((m) => <MucGiaiNghia key={m.ma} m={m} nhan={c.cua(m.ten)} c={c} />)}</ul>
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
                    <div key={lv}><dt className="inline text-fg-muted">{dm.linh_vuc?.[lv] ?? lv}{c.hai_cham}</dt><dd className="inline">{viec}</dd></div>
                  ))}
                </dl>
                {cn.sach.ham_y && <p className="mt-2 text-xs text-fg-faint">{cn.sach.ham_y}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-fg-faint">{c.canh_tranh}</p>
          {dm.ranh_gioi_suc_khoe && <p className="mt-1 text-xs text-fg-faint" data-testid="km-ranh-gioi-suc-khoe">{dm.linh_vuc?.suc_khoe ? `${dm.linh_vuc.suc_khoe}${c.hai_cham}` : ""}{dm.ranh_gioi_suc_khoe}</p>}
        </section>
      )}

      <section aria-labelledby="km-the" className="mt-12">
        <h2 id="km-the" className="text-2xl">{c.the}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.the_ghi}</p>
        <details className="mt-4 rounded-2xl border border-line/70 p-4" open>
          <summary className="cursor-pointer text-fg">{c.the_thuan} ({dm.cach.filter((m) => m.loai === "cat").length})</summary>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">{dm.cach.filter((m) => m.loai === "cat").map((m) => <MucGiaiNghia key={m.ma} m={m} c={c} />)}</ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.the_cham} ({dm.cach.filter((m) => m.loai === "hung").length})</summary>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">{dm.cach.filter((m) => m.loai === "hung").map((m) => <MucGiaiNghia key={m.ma} m={m} c={c} />)}</ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.sao_than}</summary>
          {dm.sao_chung && <p className="mt-3 text-xs text-fg-faint">{dm.sao_chung}</p>}
          <ul className="mt-3 grid gap-3 md:grid-cols-2">{[...dm.sao, ...dm.than].map((m) => <MucGiaiNghia key={m.ma + m.ten} m={m} c={c} />)}</ul>
        </details>
        {dm.cau_ket && <p className="mt-4 text-xs leading-relaxed text-fg-faint" data-testid="km-cau-ket">{dm.cau_ket}</p>}
      </section>
    </>
  );
}
