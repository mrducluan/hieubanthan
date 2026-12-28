// KM-EN — chữ cố định của trang Kỳ Môn Độn Giáp (/ky-mon ↔ /en/qi-men) và các khối dùng lại bàn Kỳ Môn (Hôm nay, la bàn
// Phong thuỷ, hướng hợp tuổi, Xem ngày tốt). Lời luận (mức, hướng thuận, việc, câu sách) do engine trả theo ngôn ngữ; tên
// trên bàn (hướng, giờ, can, cửa, sao, thần) đi qua `ten_hien` (lib/ten-hien.ts). Bản Việt giữ nguyên từng chữ cũ.
// BA-4: chữ nằm trong BẢNG có khoá (như mọi trang công cụ khác) để ba bản Hàn / Hoa phủ lên (lib/ban/phu/<mã>.json, khoá `km`); câu có chỗ
// chèn viết `{bien}`. Trong component dùng `useChuKm()` (components/ky-mon/chu.ts).
import type { ViecKM } from "@/lib/ky-mon";
import type { NgonNgu } from "@/lib/duong-en";
import { taoChu, thayBienChu, type BangChu, type MucChu } from "@/lib/chu-trang";

const m = (mac_dinh: string, en: string): MucChu => ({ nhom: "Kỳ Môn", nhan: mac_dinh.slice(0, 80), mac_dinh, en, toi_da: 700 });

export type ChuKm = {
  viec_hoi: string; xem_chung: string; che_do_aria: string; ban_9: string; la_ban_8: string; hien_sao_than: string;
  gio: string; ngay: string; luoi_aria: string; la_ban_aria: string; chu_thich_aria: string;
  muc: { thuan: string; binh: string; cham: string }; sao_ghi: string;
  gio_hop_viec: (ngay: string) => string; gio_dem: string; sach_viec_hoi: string; cau_sach_cua: string;
  ngay_nay: string; cham_huong: string; loi_tai: string;
  muoi_ba: (ngay: string) => string; bam_khung: string; cua_ngan: (cua: string) => string;
  trong_nhan: string; trong_o: string; trong_ghi: string;
  luoi_tieu_de: (ngay: string) => string; luoi_mo_ta: string; luoi_gio: string; luoi_so_gio: string;
  luoi_o: (o: { gio: string; khung: string; huong: string; muc: string; cua: string }) => string; huong_tat: Record<string, string>;
  cach_tinh: string; phep: string; phep_sach_bo: string; phep_tri_nhuan: string; gio_23: string; gio_ty_da: string; gio_ty_sang: string;
  cuoi_cau: string;
  dun: (duong: boolean) => string; cuc: (n: number) => string;
  cach_tinh_p: (o: { dun: string; tiet: string; ngay: string; gio: string; tuan: string; phu: string; su: string; utc: string }) => string;
  huong_cua: (phuong: string, cua: string) => string; hop_viec: string; nen: string; tranh: string;
  diem_sang: string; nen_de_y: string;
  di_cung: (sao: string, saoTom: string, than: string, thanTom: string) => string; vi_sao: string;
  // khối dùng lại
  hh_tieu_de: string; hh_trong: string; hh_ghi_chu: string; hh_nhip: string; hh_mo: string; hh_dong: (chi: string, khung: string, ds: string) => string;
  cb_can_gioi_tinh: string; cb_xem_huong: string; cb_tieu_de: (ds: string) => string; cb_ghi_chu: string;
  hn_tieu_de: string; hn_phu: string; hn_tom: (chi: string, khung: string, ds: string) => string; hn_tom_khong: string;
  hn_dong: (chi: string, khung: string, ds: string) => string; hn_noi_bat: (ds: string) => string; hn_thuong: string;
  hn_nhip: string; hn_chon: string; hn_gio: (chi: string) => string; hn_huong: (ds: string) => string;
  tn_tieu_de: (nhan: string) => string; tn_mo_ta: (mg: string) => string;
  // KM-TZ — múi giờ của máy người xem
  bang: (gio: string) => string; bang_ghi: (luc: string, mg: string) => string; cot: string[];
  gio_lap: string; gio_lap_dong_ho: string; gio_lap_mat_troi: string; mt_dang: string; mt_loi: string; mt_ghi: string;
  mt_dong: (gio: string, phut: number, khung: string) => string; mt_khung_dh: (khung: string) => string;
  mg_may: (nhan: string) => string; mg_vn: string; mg_nut_vn: string; mg_nut_may: (nhan: string) => string; mg_vn_ten: string; tn_viec_aria: string; tn_dang: string; tn_loi: string; thu_lai: string; tn_la_ban: string;
  viec: Record<ViecKM, string>;
  trung_cung: string; nguyen_van_dau: string; ke: string; gio_ngan: (n: number) => string; ten_gio: (chi: string) => string;
  tl_cau: (o: { luc: string; ngay: string; mg: string; chi: string; khung: string; tom: string; luu_y: string }) => string; tl_gio_may: (mg: string) => string;
};

export const CHU_KY_MON_UI = {
  "viec_hoi": m("Bạn định làm việc gì?", "What are you planning to do?"),
  "xem_chung": m("Xem chung", "General view"),
  "che_do_aria": m("Chế độ hiển thị bàn Kỳ Môn", "Qi Men chart display"),
  "ban_9": m("Bàn 9 cung", "9-palace chart"),
  "la_ban_8": m("La bàn 8 hướng", "8-direction compass"),
  "hien_sao_than": m("Hiện Sao · Thần", "Show stars · deities"),
  "gio": m("Giờ", "Hour"),
  "ngay": m("ngày", "on"),
  "luoi_aria": m("La bàn tám hướng của giờ này, Bắc ở trên", "Eight directions for this hour, North at top"),
  "la_ban_aria": m("La bàn Kỳ Môn 8 hướng bát giác, Bắc ở đỉnh 0 độ", "Octagonal Qi Men compass, North at the top (0 degrees)"),
  "chu_thich_aria": m("Chú thích màu", "Color key"),
  "muc.thuan": m("Thuận", "Favorable"),
  "muc.binh": m("Bình thường", "Ordinary"),
  "muc.cham": m("Nên chậm", "Go slow"),
  "sao_ghi": m("★ có thêm «kỳ» hoặc thế tốt", "★ with a \"wonder\" or a favorable pattern"),
  "gio_hop_viec": m("Giờ hợp việc này trong ngày {ngay}:", "Hours that suit this on {ngay}:"),
  "gio_dem": m(" (giờ đêm)", " (night hour)"),
  "sach_viec_hoi": m("Sách xưa nói gì về việc này?", "What do the old books say about this?"),
  "cau_sach_cua": m("Câu sách về cửa hợp việc này", "The book line on the gate that suits this"),
  "ngay_nay": m("Ngày nay", "Today"),
  "cham_huong": m("Chạm vào một hướng trên la bàn để đọc kỹ.", "Tap a direction on the compass to read it in full."),
  "loi_tai": m("Chưa lấy được bàn mới. Bạn thử lại sau ít phút.", "Couldn't load a new chart. Please try again in a few minutes."),
  "muoi_ba": m("Mười ba khung giờ của ngày {ngay}", "Thirteen time slots on {ngay}"),
  "bam_khung": m("Bấm một khung giờ để xem la bàn của giờ ấy.", "Tap a time slot to see the compass for that hour."),
  "trong_nhan": m("Hướng trống của giờ này", "Empty direction this hour"),
  "trong_o": m("hướng trống", "empty direction"),
  "trong_ghi": m("◌ hướng trống của giờ (hẹn người, thu tiền nên chọn phía khác)", "◌ empty direction of the hour (for meetings or collecting money, pick another side)"),
  "luoi_tieu_de": m("Hướng nào thuận vào giờ nào trong ngày {ngay}?", "Which direction is favorable at which hour on {ngay}?"),
  "luoi_mo_ta": m("Bạn đã biết mình cần đi về hướng nào (chỗ hẹn, cửa hàng, công ty)? Dò theo cột hướng ấy để chọn giờ. Bấm một ô để đọc kỹ hướng đó ở giờ đó.", "Already know which way you need to go (a meeting place, your shop, the office)? Read down that direction's column to pick an hour. Tap a cell to read that direction at that hour."),
  "luoi_gio": m("Giờ", "Hour"),
  "luoi_so_gio": m("Số giờ thuận", "Favorable hours"),
  "luoi_o": m("Giờ {gio} ({khung}), hướng {huong}: {muc}, cửa {cua}", "{gio} hour ({khung}), {huong}: {muc}, {cua} Gate"),
  "huong_tat.0": m("B", "N"),
  "huong_tat.1": m("ĐB", "NE"),
  "huong_tat.2": m("Đ", "E"),
  "huong_tat.3": m("ĐN", "SE"),
  "huong_tat.4": m("N", "S"),
  "huong_tat.5": m("TN", "SW"),
  "huong_tat.6": m("T", "W"),
  "huong_tat.7": m("TB", "NW"),
  "cua_ngan": m("cửa {cua}", "{cua} Gate"),
  "cach_tinh": m("Cách tính của bàn này", "How this chart is set up"),
  "phep": m("Phép định cục", "Chart-setting method"),
  "phep_sach_bo": m("Sách bổ (theo tiết khí đang đi — phổ biến ngày nay)", "Chai bu (by the current solar term — common today)"),
  "phep_tri_nhuan": m("Trí nhuận (phép sách cổ trình bày)", "Zhi run (intercalary method set out in the old books)"),
  "gio_23": m("Giờ 23:00–23:59", "Hour 23:00–23:59"),
  "gio_ty_da": m("Vẫn tính ngày hôm đó (như Bát tự ở đây)", "Still counts as the same day (as for BaZi here)"),
  "gio_ty_sang": m("Tính sang ngày hôm sau", "Counts as the next day"),
  "cuoi_cau": m("Bàn giờ này có giúp bạn chọn giờ, chọn hướng không?", "Did this hour chart help you pick a time and a direction?"),
  "dun.duong": m("Dương độn", "Yang Dun"),
  "dun.am": m("Âm độn", "Yin Dun"),
  "cuc": m("{n} cục", "Ju {n}"),
  "cach_tinh_p": m("{dun} ({tiet}), ngày {ngay}, giờ {gio}, tuần {tuan}. Trực phù {phu}, trực sử cửa {su}. Giờ tính theo múi UTC{utc}.", "{dun} ({tiet}), day {ngay}, hour {gio}, cycle of {tuan}. Lead star (Zhi Fu) {phu}, lead gate (Zhi Shi) {su}. Time is set to UTC{utc}."),
  "huong_cua": m("Hướng {phuong}: cửa {cua}", "{phuong}: {cua} Gate"),
  "hop_viec": m("Hợp việc:", "Suits:"),
  "nen": m("Nên: ", "Do: "),
  "tranh": m("Tránh: ", "Avoid: "),
  "diem_sang": m("Điểm sáng", "Bright spot"),
  "nen_de_y": m("Nên để ý", "Worth watching"),
  "di_cung": m("Đi cùng: sao {sao} ({sao_tom}) và thần {than} ({than_tom}).", "With it: star {sao} ({sao_tom}) and deity {than} ({than_tom})."),
  "vi_sao": m("Vì sao nói vậy", "Why we say this"),
  "hh_tieu_de": m("Hôm nay, hướng hợp mệnh của bạn thuận vào giờ nào?", "Today, when are your personal directions favorable?"),
  "hh_trong": m("Từ giờ tới hết ngày chưa có khung nào trùng. Việc thường ngày vẫn làm bình thường.", "No slot left today matches. Everyday things go on as usual."),
  "hh_ghi_chu": m("Hướng hợp mệnh theo Bát trạch (ở trên) ghép với hướng thuận của từng canh giờ theo Kỳ Môn.", "Your personal directions (Eight Mansions, above) matched with each two-hour slot's favorable directions in Qi Men."),
  "hh_nhip": m("Nhịp gợi ý, không phải dự báo.", "A suggested rhythm, not a forecast."),
  "hh_mo": m("Mở la bàn Kỳ Môn", "Open the Qi Men compass"),
  "hh_dong": m("Giờ {chi} ({khung}): hướng {ds}", "{chi} hour ({khung}): {ds}"),
  "cb_can_gioi_tinh": m("Thêm giới tính vào hồ sơ để trang đánh dấu giờ thuận cho bốn hướng hợp mệnh của bạn.", "Add your gender to your profile and the page will mark favorable hours for your four personal directions."),
  "cb_xem_huong": m("Xem hướng hợp mệnh", "See your personal directions"),
  "cb_tieu_de": m("Hôm nay, bốn hướng hợp mệnh của bạn ({ds}) thuận vào giờ nào?", "Today, when are your four personal directions ({ds}) favorable?"),
  "cb_ghi_chu": m("Bốn hướng tốt theo năm sinh (Bát trạch) ghép với hướng thuận của từng canh giờ theo Kỳ Môn.", "Your four good directions by birth year (Eight Mansions) matched with each slot's favorable directions in Qi Men."),
  "hn_tieu_de": m("Giờ và hướng thuận hôm nay", "Favorable hours and directions today"),
  "hn_phu": m("theo bàn Kỳ Môn của từng canh giờ", "from the Qi Men chart of each two-hour slot"),
  "hn_tom": m("Giờ {chi} ({khung}): hướng {ds} thuận.", "{chi} hour ({khung}): {ds} favorable."),
  "hn_tom_khong": m("Từ giờ tới hết ngày không còn khung nào có hướng nổi bật.", "No slot left today has a standout direction."),
  "hn_dong": m("Giờ {chi} ({khung}): hướng {ds}", "{chi} hour ({khung}): {ds}"),
  "hn_noi_bat": m(" · nổi bật: {ds}", " · standout: {ds}"),
  "hn_thuong": m("Hợp làm việc thường ngày; việc cần chọn giờ thì xem ngày mai.", "Good for everyday things; for timing something important, check tomorrow."),
  "hn_nhip": m("Đây là nhịp gợi ý theo sách xưa, không phải dự báo.", "A suggested rhythm from old books, not a forecast."),
  "hn_chon": m("Chọn theo việc bạn định làm", "Choose by what you plan to do"),
  "hn_gio": m("Giờ {chi}", "{chi} hour"),
  "hn_huong": m("hướng {ds}", "{ds}"),
  "tn_tieu_de": m("Giờ và hướng theo việc ngày {ngay}", "Hours and directions by task on {ngay}"),
  "tn_mo_ta": m("Ngày đã chọn rồi thì chọn tiếp giờ và hướng, theo bàn Kỳ Môn của từng canh giờ ({mg}).", "With the day chosen, pick the hour and direction too, from the Qi Men chart of each two-hour slot ({mg})."),
  "bang": m("Tám hướng của giờ {gio} hôm nay", "The eight directions for the {gio} hour today"),
  "bang_ghi": m("Theo giờ lúc mở trang ({luc}, {mg}). Chọn giờ khác ở la bàn phía trên để xem bàn của giờ ấy.", "Based on the time the page opened ({luc}, {mg}). Pick another hour on the compass above to see its chart."),
  "cot.0": m("Hướng", "Direction"),
  "cot.1": m("Cửa", "Gate"),
  "cot.2": m("Mức", "Level"),
  "cot.3": m("Sao", "Star"),
  "cot.4": m("Thần", "Deity"),
  "gio_lap": m("Giờ dùng để lập bàn", "Time used to set the chart"),
  "gio_lap_dong_ho": m("Giờ đồng hồ (phổ biến ngày nay)", "Clock time (common today)"),
  "gio_lap_mat_troi": m("Giờ mặt trời thực nơi bạn đứng (cách sách xưa)", "True solar time where you are (as in the old books)"),
  "mt_dang": m("Đang lấy vị trí để tính giờ mặt trời…", "Getting your location to work out solar time…"),
  "mt_loi": m("Chưa lấy được vị trí, trang vẫn lập theo giờ đồng hồ.", "Couldn't get your location; the chart stays on clock time."),
  "mt_ghi": m("Giờ mặt trời cần kinh độ nơi bạn đứng: máy xin vị trí, làm tròn tới 0,1° ngay trên máy, không lưu, không gửi đi đâu ngoài phép tính này.", "Solar time needs your longitude: your device asks for your location, rounds it to 0.1° on the device, and it is not stored or sent anywhere beyond this calculation."),
  "mt_dong.som": m("Theo giờ mặt trời nơi bạn: bây giờ là {gio} (sớm hơn đồng hồ {phut} phút). Khung giờ trên trang là giờ mặt trời; khung đang xem theo đồng hồ là {khung}.", "By solar time where you are it is now {gio} ({phut} min ahead of your clock). Slots on this page are in solar time; the slot you are viewing is {khung} on your clock."),
  "mt_dong.muon": m("Theo giờ mặt trời nơi bạn: bây giờ là {gio} (muộn hơn đồng hồ {phut} phút). Khung giờ trên trang là giờ mặt trời; khung đang xem theo đồng hồ là {khung}.", "By solar time where you are it is now {gio} ({phut} min behind your clock). Slots on this page are in solar time; the slot you are viewing is {khung} on your clock."),
  "mt_khung_dh": m("đồng hồ {khung}", "clock {khung}"),
  "mg_may": m("Bàn đang lập theo giờ nơi bạn ở ({nhan}), máy tự nhận.", "The chart is set to your local time ({nhan}), detected from your device."),
  "mg_vn": m("Bàn đang lập theo giờ Việt Nam (UTC+7).", "The chart is set to Vietnam time (UTC+7)."),
  "mg_nut_vn": m("Xem theo giờ Việt Nam", "Use Vietnam time"),
  "mg_nut_may": m("Xem theo giờ của tôi ({nhan})", "Use my time ({nhan})"),
  "mg_vn_ten": m("giờ Việt Nam", "Vietnam time"),
  "tn_viec_aria": m("Việc định làm", "What you plan to do"),
  "tn_dang": m("Đang tính giờ cho việc này…", "Working out the hours for this…"),
  "tn_loi": m("Chưa tính được giờ cho việc này.", "Couldn't work out the hours for this."),
  "thu_lai": m("Thử lại", "Try again"),
  "tn_la_ban": m("Xem la bàn tám hướng", "See the eight-direction compass"),
  "viec.gap_go": m("Gặp gỡ", "Meetings"),
  "viec.ky_ket": m("Ký kết, mở hàng", "Signing, opening"),
  "viec.di_xa": m("Đi xa", "Travel"),
  "viec.giay_to": m("Giấy tờ, thi cử", "Paperwork, exams"),
  "viec.hoa_giai": m("Họp mặt, hoà giải", "Gatherings, making peace"),
  "viec.mo_thi_truong": m("Mở thị trường", "New markets"),
  "viec.ra_mat": m("Ra mắt, quảng bá", "Launch, promotion"),
  "viec.canh_tranh": m("Cạnh tranh, giành khách", "Competing for customers"),
  "viec.chinh_doi_ngu": m("Chỉnh đốn đội ngũ, đào tạo", "Team building, training"),
  "viec.thu_no": m("Thu hồi, đòi lại", "Collecting what's owed"),
  "viec.tinh_tam": m("Làm việc sâu, giữ kín", "Deep work, privacy"),
  // khối dựng lúc mở trang (Trả lời nhanh) + chữ trước đây viết thẳng trong component
  "trung_cung": m("TRUNG CUNG 5", "CENTER 5"),
  /** Cụm mở đầu câu trích nguyên văn (khuôn `sach.sat` của engine) — có cụm này thì hiện câu kết trích dẫn. */
  "nguyen_van_dau": m("nguyên văn «", "word for word"),
  /** Dấu nối danh sách hướng. */
  "ke": m(", ", ", "),
  "gio_ngan": m("{n}h", "{n}h"),
  "ten_gio": m("{chi}", "{chi}"),
  "tl.cau": m("Lúc {luc} ngày {ngay} ({mg}) là giờ {chi}, {khung}. {tom} {luu_y} Kỳ Môn Độn Giáp là phép chọn giờ và hướng của người xưa: mỗi canh giờ có một bàn tám hướng, mỗi hướng một cửa. Ba cửa Khai, Hưu, Sinh được coi là thuận. Bàn đổi sau mỗi hai tiếng.", "At {luc} on {ngay} ({mg}) it is the {chi} hour, {khung}. {tom} {luu_y} Qi Men Dun Jia is an old method for choosing time and direction: each two-hour slot has a chart of eight directions, one gate per direction. The Open, Rest and Life gates count as favorable. The chart changes every two hours."),
  "tl.gio_may": m("giờ nơi bạn ở, {mg}", "your local time, {mg}"),
} satisfies BangChu;

const HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"] as const;
const VIEC: ViecKM[] = ["gap_go", "ky_ket", "di_xa", "giay_to", "hoa_giai", "mo_thi_truong", "ra_mat", "canh_tranh", "chinh_doi_ngu", "thu_no", "tinh_tam"];

/** Chữ trang Kỳ Môn theo ngôn ngữ; `phu` = lớp chữ của ba bản Hàn / Hoa (thiếu câu nào về tiếng Anh câu đó). */
export function chuKm(ngonNgu: NgonNgu, phu?: Record<string, string> | null): ChuKm {
  const goc = taoChu(CHU_KY_MON_UI, null, ngonNgu);
  // Lớp phủ là tệp của repo (không phải chữ CMS) nên không qua bộ lọc của CMS — bộ lọc ấy cắt khoảng trắng đầu / cuối câu ghép.
  const c = (k: keyof typeof CHU_KY_MON_UI, b?: Record<string, string>): string => (phu?.[k] === undefined ? goc(k, b) : thayBienChu(phu[k], b));
  return {
    viec_hoi: c("viec_hoi"), xem_chung: c("xem_chung"), che_do_aria: c("che_do_aria"), ban_9: c("ban_9"), la_ban_8: c("la_ban_8"),
    hien_sao_than: c("hien_sao_than"), gio: c("gio"), ngay: c("ngay"), luoi_aria: c("luoi_aria"), la_ban_aria: c("la_ban_aria"),
    chu_thich_aria: c("chu_thich_aria"), sao_ghi: c("sao_ghi"), gio_hop_viec: (ngay) => c("gio_hop_viec", { ngay }), gio_dem: c("gio_dem"),
    sach_viec_hoi: c("sach_viec_hoi"), cau_sach_cua: c("cau_sach_cua"), ngay_nay: c("ngay_nay"), cham_huong: c("cham_huong"),
    loi_tai: c("loi_tai"), muoi_ba: (ngay) => c("muoi_ba", { ngay }), bam_khung: c("bam_khung"), trong_nhan: c("trong_nhan"),
    trong_o: c("trong_o"), trong_ghi: c("trong_ghi"), luoi_tieu_de: (ngay) => c("luoi_tieu_de", { ngay }), luoi_mo_ta: c("luoi_mo_ta"),
    luoi_gio: c("luoi_gio"), luoi_so_gio: c("luoi_so_gio"), luoi_o: (o) => c("luoi_o", o), cua_ngan: (cua) => c("cua_ngan", { cua }),
    cach_tinh: c("cach_tinh"), phep: c("phep"), phep_sach_bo: c("phep_sach_bo"), phep_tri_nhuan: c("phep_tri_nhuan"), gio_23: c("gio_23"),
    gio_ty_da: c("gio_ty_da"), gio_ty_sang: c("gio_ty_sang"), cuoi_cau: c("cuoi_cau"), cuc: (n) => c("cuc", { n: String(n) }),
    cach_tinh_p: (o) => c("cach_tinh_p", o), huong_cua: (phuong, cua) => c("huong_cua", { phuong, cua }), hop_viec: c("hop_viec"),
    nen: c("nen"), tranh: c("tranh"), diem_sang: c("diem_sang"), nen_de_y: c("nen_de_y"),
    di_cung: (sao, sao_tom, than, than_tom) => c("di_cung", { sao, sao_tom, than, than_tom }), vi_sao: c("vi_sao"),
    hh_tieu_de: c("hh_tieu_de"), hh_trong: c("hh_trong"), hh_ghi_chu: c("hh_ghi_chu"), hh_nhip: c("hh_nhip"), hh_mo: c("hh_mo"),
    hh_dong: (chi, khung, ds) => c("hh_dong", { chi, khung, ds }), cb_can_gioi_tinh: c("cb_can_gioi_tinh"), cb_xem_huong: c("cb_xem_huong"),
    cb_tieu_de: (ds) => c("cb_tieu_de", { ds }), cb_ghi_chu: c("cb_ghi_chu"), hn_tieu_de: c("hn_tieu_de"), hn_phu: c("hn_phu"),
    hn_tom: (chi, khung, ds) => c("hn_tom", { chi, khung, ds }), hn_tom_khong: c("hn_tom_khong"),
    hn_dong: (chi, khung, ds) => c("hn_dong", { chi, khung, ds }), hn_noi_bat: (ds) => c("hn_noi_bat", { ds }), hn_thuong: c("hn_thuong"),
    hn_nhip: c("hn_nhip"), hn_chon: c("hn_chon"), hn_gio: (chi) => c("hn_gio", { chi }), hn_huong: (ds) => c("hn_huong", { ds }),
    tn_tieu_de: (ngay) => c("tn_tieu_de", { ngay }), tn_mo_ta: (mg) => c("tn_mo_ta", { mg }), bang: (gio) => c("bang", { gio }),
    bang_ghi: (luc, mg) => c("bang_ghi", { luc, mg }), gio_lap: c("gio_lap"), gio_lap_dong_ho: c("gio_lap_dong_ho"),
    gio_lap_mat_troi: c("gio_lap_mat_troi"), mt_dang: c("mt_dang"), mt_loi: c("mt_loi"), mt_ghi: c("mt_ghi"),
    mt_khung_dh: (khung) => c("mt_khung_dh", { khung }), mg_may: (nhan) => c("mg_may", { nhan }), mg_vn: c("mg_vn"),
    mg_nut_vn: c("mg_nut_vn"), mg_nut_may: (nhan) => c("mg_nut_may", { nhan }), mg_vn_ten: c("mg_vn_ten"), tn_viec_aria: c("tn_viec_aria"),
    tn_dang: c("tn_dang"), tn_loi: c("tn_loi"), thu_lai: c("thu_lai"), tn_la_ban: c("tn_la_ban"),
    muc: { thuan: c("muc.thuan"), binh: c("muc.binh"), cham: c("muc.cham") },
    huong_tat: Object.fromEntries(HUONG.map((h, i) => [h, c(`huong_tat.${i as 0}`)])),
    dun: (duong) => c(duong ? "dun.duong" : "dun.am"), cot: ([0, 1, 2, 3, 4] as const).map((i) => c(`cot.${i}`)),
    mt_dong: (gio, phut, khung) => c(phut >= 0 ? "mt_dong.som" : "mt_dong.muon", { gio, phut: String(Math.abs(Math.round(phut))), khung }),
    viec: Object.fromEntries(VIEC.map((v) => [v, c(`viec.${v}`)])) as Record<ViecKM, string>,
    trung_cung: c("trung_cung"), nguyen_van_dau: c("nguyen_van_dau"), ke: c("ke"), gio_ngan: (n) => c("gio_ngan", { n: String(n) }), ten_gio: (chi) => c("ten_gio", { chi }), tl_cau: (o) => c("tl.cau", o), tl_gio_may: (mg) => c("tl.gio_may", { mg }),
  };
}
