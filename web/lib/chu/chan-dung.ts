// EN-ALL GĐ 8 — chữ cố định của hai công cụ ghép nhiều môn: Chân dung tổng hợp (app/chan-dung/ChanDung.tsx +
// components/chan-dung/MaTranBaCach.tsx) và Thời gian tới (app/thoi-gian-toi/ThoiGianToi.tsx). /en/portrait, /en/year-ahead
// là rewrite của trang Việt — CÙNG component. `mac_dinh` = ĐÚNG chữ bản Việt cũ từng ký tự; `en` viết từ nghĩa. Tên mảng,
// tên môn, lời các chương do engine trả theo ngôn ngữ. Đoạn có <b> / link ở bản Việt: `en` dùng `*…*` cho chữ nhấn.
import type { BangChu, MucChu } from "@/lib/chu-trang";

const m = (nhom: string, mac_dinh: string, en: string, toi_da = 700): MucChu => ({ nhom, nhan: mac_dinh.slice(0, 80), mac_dinh, en, toi_da });

const C = "Chân dung", T = "Ma trận", G = "Thời gian tới";

export const CHU_CHAN_DUNG_UI = {
  "cd.dang_ghep_ba": m(C, "Đang ghép ba cách nhìn: Tử vi, Bát tự và *{so} nét* bạn đã tự quan sát ở Nhân tướng học.", "Combining three views: Zi Wei Dou Shu, BaZi and the *{so} features* you observed in face reading."),
  "cd.dang_ghep_hai": m(C, "Đang ghép hai lá số.", "Combining your two charts."),
  "cd.lam_khao_sat": m(C, "Làm khảo sát gương mặt", "Do the face reading survey"),
  "cd.lam_khao_sat_sau": m(C, "(5 phút, không cần ảnh) để có cách nhìn thứ ba.", "(5 minutes, no photo needed) to add a third view."),
  "cd.ten": m(C, "chân dung tổng hợp", "combined portrait"),
  "cd.cuoi_hoi": m(C, "Mảng nào ba cách cùng thấy mà bạn thấy đúng với mình nhất?", "Of the areas the three views agree on, which feels most true to you?"),

  "mt.eyebrow": m(T, "Ba cách nhìn, một con người", "Three views, one person"),
  "mt.tieu_de": m(T, "Mảng nào các cách xem cùng thấy?", "Which areas do the views agree on?"),
  "mt.mo_ta": m(T, "Mức của từng cách lấy từ chính bài đọc của cách đó — không cộng điểm, không chấm bạn. Bấm một dòng để mở chương tương ứng.", "Each level comes from that system's own reading — nothing is added up and you are not scored. Tap a row to jump to its chapter."),
  "mt.mang": m(T, "Mảng", "Area"),
  "mt.ket": m(T, "Kết", "Result"),
  "mt.cung_thay": m(T, "{so} cách cùng thấy", "{so} views agree"),
  "mt.khac": m(T, "nhìn khác nhau", "different sides"),
  // KT-2: "khác nhau" tách hai loại theo `do_lech` engine trả — lệch một bậc / ngược hẳn (phép so mức, không gộp mức)
  "mt.gan": m(T, "lệch một bậc", "one step apart"),
  "mt.nguoc": m(T, "ngược nhau — đọc kỹ", "opposite — read closely"),
  "mt.dem": m(T, "{cung} mảng cùng mức · {gan} mảng lệch một bậc · {nguoc} mảng ngược nhau", "{cung} areas agree · {gan} one step apart · {nguoc} opposite"),
  "mt.tuong_it": m(T, "Bạn mới chọn {so} nét ở khảo sát gương mặt nên cột Nhân tướng còn trống nhiều ô — chọn từ {min} nét trở lên để cột này đủ mức.", "You have picked only {so} features in the face survey, so the face column is mostly empty — pick {min} or more to fill it."),
  "mt.tuong_it_link": m(T, "Chọn thêm nét", "Add more features"),
  // MASTER-2b — "Một câu hỏi, hai lá số trả lời" trong chương mảng
  "htl.tieu_de": m(T, "Một câu hỏi, hai lá số trả lời", "One question, two charts answer"),
  "htl.dan": m(T, "Cùng một câu hỏi, đặt cạnh nhau câu trả lời của lá số Tử vi và lá số Bát tự. Hệ thống không gộp và không chọn bên nào đúng hơn.", "The same question, answered side by side by your Zi Wei chart and your BaZi chart. Nothing is merged and neither side is picked as the right one."),
  "htl.tuvi": m(T, "Tử vi", "Zi Wei"),
  "htl.battu": m(T, "Bát tự", "BaZi"),
  "htl.cung": m(T, "hai lá số nói cùng chiều", "both charts point the same way"),
  "htl.gan": m(T, "lệch một bậc", "one step apart"),
  "htl.nguoc": m(T, "hai lá số nói khác nhau — đọc kỹ", "the two charts differ — read closely"),
  "mt.thieu": m(T, "chưa đủ cách xem", "not enough views yet"),
  // D3 — khối "Hai lá số giống và khác ở đâu" trên /tu-vi, /bat-tu
  "hl.eyebrow": m(T, "Tử vi và Bát tự của bạn", "Your Zi Wei and BaZi charts"),
  "hl.tieu_de": m(T, "Hai lá số giống và khác ở đâu?", "Where do your two charts agree and differ?"),
  "hl.tom": m(T, "Hai lá số cùng mức ở {cung} mảng, nhìn khác nhau ở {khac} mảng.", "Areas where both charts give the same level: {cung}. Areas where they differ: {khac}."),
  "hl.vi_sao": m(T, "Khác nhau không có nghĩa là một bên sai: Tử vi nhìn hoàn cảnh quanh bạn (việc, tiền, nhà, người), Bát tự nhìn sức của chính bạn.", "A difference does not mean one is wrong: Zi Wei looks at the circumstances around you (work, money, home, people); BaZi looks at your own strength."),
  "hl.cung": m(T, "cùng thấy", "agree"),
  "hl.khac": m(T, "nhìn khác nhau", "different sides"),
  "hl.doc_tiep": m(T, "Đọc từng mảng trong Chân dung tổng hợp", "Read each area in the Combined Portrait"),
  "mt.thieu_nt": m(T, "Cột Nhân tướng còn trống —", "The face reading column is still empty —"),
  "mt.thieu_nt_link": m(T, "làm khảo sát gương mặt", "do the face reading survey"),
  "mt.thieu_nt_sau": m(T, "(5 phút, không cần ảnh) rồi quay lại để có cách nhìn thứ ba.", "(5 minutes, no photo needed), then come back for a third view."),
  "muc.thuan": m(T, "Thuận lợi", "Favorable"), "muc.can_bang": m(T, "Cân bằng", "Balanced"), "muc.can_chu_dong": m(T, "Cần lưu ý", "Needs care"),
} as const satisfies BangChu;

export const CHU_THOI_GIAN_UI = {
  "tg.nut_nhap": m(G, "Xem thời gian tới của tôi", "Show my year ahead"),
  "tg.chon_nam": m(G, "Chọn năm", "Choose the year"),
  "tg.xem_cho": m(G, "Xem cho {ten} ·", "Reading for {ten} ·"),
  "tg.nam_dang_di": m(G, "Năm âm lịch đang đi ({nam})", "Current lunar year ({nam})"),
  "tg.nam_toi": m(G, "Năm tới ({nam})", "Next year ({nam})"),
  "tg.bo_sung": m(G, "Đang đọc theo ngày sinh: thần số, con giáp, ngày đẹp{pt} và tập quán theo tuổi. Thêm *giờ sinh{gt}, nơi sinh* để mỗi tháng có thêm lá số Tử vi và Bát tự của riêng bạn{hm} — tháng nào nhiều cách cùng thuận, tháng nào nên đi chậm.",
    "Reading from your birth date: numerology, zodiac sign, good days{pt} and the customs tied to your age. Add your *birth time{gt} and place of birth* so each month also gets your own Zi Wei Dou Shu and BaZi reading{hm} — which months several views agree are favorable, and which to take slowly."),
  "tg.bo_sung_pt": m(G, ", góc nhà hợp bạn (phong thuỷ)", ", the corner of your home that suits you (feng shui)"),
  "tg.bo_sung_gt": m(G, ", giới tính", ", sex"),
  "tg.bo_sung_hm": m(G, ", cùng góc nhà hợp mệnh", ", plus the corner of your home that suits you"),
  "tg.cap_nhat": m(G, "Cập nhật hồ sơ", "Update my details"),
  "tg.bo_sung_nut": m(G, "Bổ sung hồ sơ", "Add these details"),
  "tg.ten": m(G, "thời gian tới", "year ahead"),
  "tg.cmn_eyebrow": m(G, "Miễn phí · Tử vi, Bát tự, Chiêm tinh", "Free · Zi Wei, BaZi and astrology"),
  "tg.cmn_td": m(G, "{ten}, 90 ngày tới của bạn", "{ten}, your next 90 days"),
  "tg.cmn_td_trong": m(G, "90 ngày tới của bạn", "Your next 90 days"),
  "tg.cmn_dang": m(G, "Đang xem 90 ngày tới…", "Working out your next 90 days…"),
  "tg.cmn_sao": m(G, "Chiêm tinh: ngày hành tinh chạm bản đồ sao", "Astrology: days a planet contacts your chart"),
  "tg.cmn_truoc": m(G, "Quãng trước", "Previous stretch"),
  "tg.cmn_sau": m(G, "Quãng sau", "Next stretch"),
  "tg.cmn_de_y": m(G, "Quãng đáng để ý", "Stretches worth noting"),
  "tg.cmn_sao_td": m(G, "Ngày hành tinh chạm bản đồ sao của bạn", "Days a planet contacts your birth chart"),
  "tg.cmn_ve": m(G, "Nói về: {ve}.", "This is about: {ve}."),
  "tg.cmn_them": m(G, "Xem thêm {n} ngày", "Show {n} more"),
  "tg.cmn_thieu_gio": m(G, "Bạn chọn không biết giờ sinh nên thẻ này chưa có Tử vi và Bát tự: mức từng tháng của hai lá số cần giờ sinh.",
    "You said you do not know your birth time, so Zi Wei and BaZi are left out here: their monthly ratings need a birth time."),
  "tg.cmn_lich_td": m(G, "Đưa vào lịch của bạn", "Add these to your calendar"),
  "tg.cmn_lich_quang": m(G, "Quãng đáng để ý ({n})", "Stretches worth noting ({n})"),
  "tg.cmn_lich_sao": m(G, "Ngày chiêm tinh ({n})", "Astrology dates ({n})"),
  "tg.cmn_lich_nut": m(G, "Tải tệp lịch · {n} mục", "Download calendar file · {n}"),
  "tg.cmn_lich_mo_ta": m(G, "Dùng được với lịch iPhone, Google và Outlook. Lịch nhắc bạn lúc 9 giờ sáng ngày đầu.", "Works with Apple, Google and Outlook calendars. You'll get a reminder at 9 a.m. on the first day."),
  "tg.cmn_lich_xong": m(G, "Đã tải tệp. Mở tệp vừa tải để thêm vào lịch.", "Downloaded. Open the file to add it to your calendar."),
  "tg.cmn_lich_app": m(G, "Bạn đang xem trong một ứng dụng khác nên có thể không tải được tệp. Hãy mở trang này bằng Chrome hoặc Safari rồi bấm lại.", "You're inside another app, which may block the download. Open this page in Chrome or Safari and try again."),
  "tg.cmn_lich_loi": m(G, "Trình duyệt chưa cho tải tệp. Hãy thử bằng Chrome hoặc Safari.", "Your browser blocked the download. Please try Chrome or Safari."),
  "tg.cmn_lich_ten_sao": m(G, "Chiêm tinh", "Astrology"),
  "tg.cmn_lich_den": m(G, "đến {ngay}", "until {ngay}"),
  "tg.cmn_lich_ghi": m(G, "Nhịp gợi ý từ Hiểu Bản Thân để sắp việc, không phải dự báo.", "A suggested rhythm from Hieuban to help you plan, not a prediction."),
  "tg.cmn_cach_doc": m(G, "Cách đọc thẻ này", "How to read this"),
} as const satisfies BangChu;
