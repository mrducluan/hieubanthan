// KM-EN — chữ cố định của trang Kỳ Môn Độn Giáp (/ky-mon ↔ /en/qi-men) và các khối dùng lại bàn Kỳ Môn (Hôm nay, la bàn
// Phong thuỷ, hướng hợp tuổi, Xem ngày tốt). Lời luận (mức, hướng thuận, việc, câu sách) do engine trả theo ngôn ngữ; tên
// trên bàn (hướng, giờ, can, cửa, sao, thần) đi qua `ten_hien` (lib/ten-hien.ts). Bản Việt giữ nguyên từng chữ cũ.
import type { ViecKM } from "@/lib/ky-mon";

type Chu = {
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
};

const VI: Chu = {
  viec_hoi: "Bạn định làm việc gì?", xem_chung: "Xem chung", che_do_aria: "Chế độ hiển thị bàn Kỳ Môn", ban_9: "Bàn 9 cung",
  la_ban_8: "La bàn 8 hướng", hien_sao_than: "Hiện Sao · Thần", gio: "Giờ", ngay: "ngày",
  luoi_aria: "La bàn tám hướng của giờ này, Bắc ở trên", la_ban_aria: "La bàn Kỳ Môn 8 hướng bát giác, Bắc ở đỉnh 0 độ",
  chu_thich_aria: "Chú thích màu", muc: { thuan: "Thuận", binh: "Bình thường", cham: "Nên chậm" },
  sao_ghi: "★ có thêm «kỳ» hoặc thế tốt",
  gio_hop_viec: (n) => `Giờ hợp việc này trong ngày ${n}:`, gio_dem: " (giờ đêm)", sach_viec_hoi: "Sách xưa nói gì về việc này?",
  cau_sach_cua: "Câu sách về cửa hợp việc này", ngay_nay: "Ngày nay", cham_huong: "Chạm vào một hướng trên la bàn để đọc kỹ.",
  loi_tai: "Chưa lấy được bàn mới. Bạn thử lại sau ít phút.",
  muoi_ba: (n) => `Mười ba khung giờ của ngày ${n}`, bam_khung: "Bấm một khung giờ để xem la bàn của giờ ấy.",
  trong_nhan: "Hướng trống của giờ này", trong_o: "hướng trống", trong_ghi: "◌ hướng trống của giờ (hẹn người, thu tiền nên chọn phía khác)",
  luoi_tieu_de: (n) => `Hướng nào thuận vào giờ nào trong ngày ${n}?`,
  luoi_mo_ta: "Bạn đã biết mình cần đi về hướng nào (chỗ hẹn, cửa hàng, công ty)? Dò theo cột hướng ấy để chọn giờ. Bấm một ô để đọc kỹ hướng đó ở giờ đó.",
  luoi_gio: "Giờ", luoi_so_gio: "Số giờ thuận",
  luoi_o: (o) => `Giờ ${o.gio} (${o.khung}), hướng ${o.huong}: ${o.muc}, cửa ${o.cua}`,
  huong_tat: { "Bắc": "B", "Đông Bắc": "ĐB", "Đông": "Đ", "Đông Nam": "ĐN", "Nam": "N", "Tây Nam": "TN", "Tây": "T", "Tây Bắc": "TB" },
  cua_ngan: (c) => `cửa ${c}`,
  cach_tinh: "Cách tính của bàn này", phep: "Phép định cục",
  phep_sach_bo: "Sách bổ (theo tiết khí đang đi — phổ biến ngày nay)", phep_tri_nhuan: "Trí nhuận (phép sách cổ trình bày)",
  gio_23: "Giờ 23:00–23:59", gio_ty_da: "Vẫn tính ngày hôm đó (như Bát tự ở đây)", gio_ty_sang: "Tính sang ngày hôm sau",
  cuoi_cau: "Bàn giờ này có giúp bạn chọn giờ, chọn hướng không?",
  dun: (d) => (d ? "Dương" : "Âm") + " độn", cuc: (n) => `${n} cục`,
  cach_tinh_p: (o) => `${o.dun} (${o.tiet}), ngày ${o.ngay}, giờ ${o.gio}, tuần ${o.tuan}. Trực phù ${o.phu}, trực sử cửa ${o.su}. Giờ tính theo múi UTC${o.utc}.`,
  huong_cua: (p, c) => `Hướng ${p}: cửa ${c}`, hop_viec: "Hợp việc:", nen: "Nên: ", tranh: "Tránh: ",
  diem_sang: "Điểm sáng", nen_de_y: "Nên để ý",
  di_cung: (s, st, t, tt) => `Đi cùng: sao ${s} (${st}) và thần ${t} (${tt}).`, vi_sao: "Vì sao nói vậy",
  hh_tieu_de: "Hôm nay, hướng hợp mệnh của bạn thuận vào giờ nào?",
  hh_trong: "Từ giờ tới hết ngày chưa có khung nào trùng. Việc thường ngày vẫn làm bình thường.",
  hh_ghi_chu: "Hướng hợp mệnh theo Bát trạch (ở trên) ghép với hướng thuận của từng canh giờ theo Kỳ Môn.",
  hh_nhip: "Nhịp gợi ý, không phải dự báo.", hh_mo: "Mở la bàn Kỳ Môn",
  hh_dong: (chi, k, ds) => `Giờ ${chi} (${k}): hướng ${ds}`,
  cb_can_gioi_tinh: "Thêm giới tính vào hồ sơ để trang đánh dấu giờ thuận cho bốn hướng hợp mệnh của bạn.",
  cb_xem_huong: "Xem hướng hợp mệnh",
  cb_tieu_de: (ds) => `Hôm nay, bốn hướng hợp mệnh của bạn (${ds}) thuận vào giờ nào?`,
  cb_ghi_chu: "Bốn hướng tốt theo năm sinh (Bát trạch) ghép với hướng thuận của từng canh giờ theo Kỳ Môn.",
  hn_tieu_de: "Giờ và hướng thuận hôm nay", hn_phu: "theo bàn Kỳ Môn của từng canh giờ",
  hn_tom: (chi, k, ds) => `Giờ ${chi} (${k}): hướng ${ds} thuận.`, hn_tom_khong: "Từ giờ tới hết ngày không còn khung nào có hướng nổi bật.",
  hn_dong: (chi, k, ds) => `Giờ ${chi} (${k}): hướng ${ds}`, hn_noi_bat: (ds) => ` · nổi bật: ${ds}`,
  hn_thuong: "Hợp làm việc thường ngày; việc cần chọn giờ thì xem ngày mai.",
  hn_nhip: "Đây là nhịp gợi ý theo sách xưa, không phải dự báo.", hn_chon: "Chọn theo việc bạn định làm",
  hn_gio: (chi) => `Giờ ${chi}`, hn_huong: (ds) => `hướng ${ds}`,
  tn_tieu_de: (n) => `Giờ và hướng theo việc ngày ${n}`,
  tn_mo_ta: (mg) => `Ngày đã chọn rồi thì chọn tiếp giờ và hướng, theo bàn Kỳ Môn của từng canh giờ (${mg}).`,
  bang: (gio) => `Tám hướng của giờ ${gio} hôm nay`,
  bang_ghi: (luc, mg) => `Theo giờ lúc mở trang (${luc}, ${mg}). Chọn giờ khác ở la bàn phía trên để xem bàn của giờ ấy.`,
  cot: ["Hướng", "Cửa", "Mức", "Sao", "Thần"],
  gio_lap: "Giờ dùng để lập bàn", gio_lap_dong_ho: "Giờ đồng hồ (phổ biến ngày nay)", gio_lap_mat_troi: "Giờ mặt trời thực nơi bạn đứng (cách sách xưa)",
  mt_dang: "Đang lấy vị trí để tính giờ mặt trời…", mt_loi: "Chưa lấy được vị trí, trang vẫn lập theo giờ đồng hồ.",
  mt_ghi: "Giờ mặt trời cần kinh độ nơi bạn đứng: máy xin vị trí, làm tròn tới 0,1° ngay trên máy, không lưu, không gửi đi đâu ngoài phép tính này.",
  mt_dong: (g, p, k) => `Theo giờ mặt trời nơi bạn: bây giờ là ${g} (${p >= 0 ? "sớm" : "muộn"} hơn đồng hồ ${Math.abs(Math.round(p))} phút). Khung giờ trên trang là giờ mặt trời; khung đang xem theo đồng hồ là ${k}.`,
  mt_khung_dh: (k) => `đồng hồ ${k}`,
  mg_may: (n) => `Bàn đang lập theo giờ nơi bạn ở (${n}), máy tự nhận.`, mg_vn: "Bàn đang lập theo giờ Việt Nam (UTC+7).",
  mg_nut_vn: "Xem theo giờ Việt Nam", mg_nut_may: (n) => `Xem theo giờ của tôi (${n})`, mg_vn_ten: "giờ Việt Nam",
  tn_viec_aria: "Việc định làm", tn_dang: "Đang tính giờ cho việc này…", tn_loi: "Chưa tính được giờ cho việc này.", thu_lai: "Thử lại",
  tn_la_ban: "Xem la bàn tám hướng",
  viec: {
    gap_go: "Gặp gỡ", ky_ket: "Ký kết, mở hàng", di_xa: "Đi xa", giay_to: "Giấy tờ, thi cử", hoa_giai: "Họp mặt, hoà giải",
    mo_thi_truong: "Mở thị trường", ra_mat: "Ra mắt, quảng bá", canh_tranh: "Cạnh tranh, giành khách",
    chinh_doi_ngu: "Chỉnh đốn đội ngũ, đào tạo", thu_no: "Thu hồi, đòi lại", tinh_tam: "Làm việc sâu, giữ kín",
  },
};

const EN: Chu = {
  viec_hoi: "What are you planning to do?", xem_chung: "General view", che_do_aria: "Qi Men chart display", ban_9: "9-palace chart",
  la_ban_8: "8-direction compass", hien_sao_than: "Show stars · deities", gio: "Hour", ngay: "on",
  luoi_aria: "Eight directions for this hour, North at top", la_ban_aria: "Octagonal Qi Men compass, North at the top (0 degrees)",
  chu_thich_aria: "Color key", muc: { thuan: "Favorable", binh: "Ordinary", cham: "Go slow" },
  sao_ghi: "★ with a \"wonder\" or a favorable pattern",
  gio_hop_viec: (n) => `Hours that suit this on ${n}:`, gio_dem: " (night hour)", sach_viec_hoi: "What do the old books say about this?",
  cau_sach_cua: "The book line on the gate that suits this", ngay_nay: "Today", cham_huong: "Tap a direction on the compass to read it in full.",
  loi_tai: "Couldn't load a new chart. Please try again in a few minutes.",
  muoi_ba: (n) => `Thirteen time slots on ${n}`, bam_khung: "Tap a time slot to see the compass for that hour.",
  trong_nhan: "Empty direction this hour", trong_o: "empty direction", trong_ghi: "◌ empty direction of the hour (for meetings or collecting money, pick another side)",
  luoi_tieu_de: (n) => `Which direction is favorable at which hour on ${n}?`,
  luoi_mo_ta: "Already know which way you need to go (a meeting place, your shop, the office)? Read down that direction's column to pick an hour. Tap a cell to read that direction at that hour.",
  luoi_gio: "Hour", luoi_so_gio: "Favorable hours",
  luoi_o: (o) => `${o.gio} hour (${o.khung}), ${o.huong}: ${o.muc}, ${o.cua} Gate`,
  huong_tat: { "Bắc": "N", "Đông Bắc": "NE", "Đông": "E", "Đông Nam": "SE", "Nam": "S", "Tây Nam": "SW", "Tây": "W", "Tây Bắc": "NW" },
  cua_ngan: (c) => `${c} Gate`,
  cach_tinh: "How this chart is set up", phep: "Chart-setting method",
  phep_sach_bo: "Chai bu (by the current solar term — common today)", phep_tri_nhuan: "Zhi run (intercalary method set out in the old books)",
  gio_23: "Hour 23:00–23:59", gio_ty_da: "Still counts as the same day (as for BaZi here)", gio_ty_sang: "Counts as the next day",
  cuoi_cau: "Did this hour chart help you pick a time and a direction?",
  dun: (d) => (d ? "Yang" : "Yin") + " Dun", cuc: (n) => `Ju ${n}`,
  cach_tinh_p: (o) => `${o.dun} (${o.tiet}), day ${o.ngay}, hour ${o.gio}, cycle of ${o.tuan}. Lead star (Zhi Fu) ${o.phu}, lead gate (Zhi Shi) ${o.su}. Time is set to UTC${o.utc}.`,
  huong_cua: (p, c) => `${p}: ${c} Gate`, hop_viec: "Suits:", nen: "Do: ", tranh: "Avoid: ",
  diem_sang: "Bright spot", nen_de_y: "Worth watching",
  di_cung: (s, st, t, tt) => `With it: star ${s} (${st}) and deity ${t} (${tt}).`, vi_sao: "Why we say this",
  hh_tieu_de: "Today, when are your personal directions favorable?",
  hh_trong: "No slot left today matches. Everyday things go on as usual.",
  hh_ghi_chu: "Your personal directions (Eight Mansions, above) matched with each two-hour slot's favorable directions in Qi Men.",
  hh_nhip: "A suggested rhythm, not a forecast.", hh_mo: "Open the Qi Men compass",
  hh_dong: (chi, k, ds) => `${chi} hour (${k}): ${ds}`,
  cb_can_gioi_tinh: "Add your gender to your profile and the page will mark favorable hours for your four personal directions.",
  cb_xem_huong: "See your personal directions",
  cb_tieu_de: (ds) => `Today, when are your four personal directions (${ds}) favorable?`,
  cb_ghi_chu: "Your four good directions by birth year (Eight Mansions) matched with each slot's favorable directions in Qi Men.",
  hn_tieu_de: "Favorable hours and directions today", hn_phu: "from the Qi Men chart of each two-hour slot",
  hn_tom: (chi, k, ds) => `${chi} hour (${k}): ${ds} favorable.`, hn_tom_khong: "No slot left today has a standout direction.",
  hn_dong: (chi, k, ds) => `${chi} hour (${k}): ${ds}`, hn_noi_bat: (ds) => ` · standout: ${ds}`,
  hn_thuong: "Good for everyday things; for timing something important, check tomorrow.",
  hn_nhip: "A suggested rhythm from old books, not a forecast.", hn_chon: "Choose by what you plan to do",
  hn_gio: (chi) => `${chi} hour`, hn_huong: (ds) => ds,
  tn_tieu_de: (n) => `Hours and directions by task on ${n}`,
  tn_mo_ta: (mg) => `With the day chosen, pick the hour and direction too, from the Qi Men chart of each two-hour slot (${mg}).`,
  bang: (gio) => `The eight directions for the ${gio} hour today`,
  bang_ghi: (luc, mg) => `Based on the time the page opened (${luc}, ${mg}). Pick another hour on the compass above to see its chart.`,
  cot: ["Direction", "Gate", "Level", "Star", "Deity"],
  gio_lap: "Time used to set the chart", gio_lap_dong_ho: "Clock time (common today)", gio_lap_mat_troi: "True solar time where you are (as in the old books)",
  mt_dang: "Getting your location to work out solar time…", mt_loi: "Couldn't get your location; the chart stays on clock time.",
  mt_ghi: "Solar time needs your longitude: your device asks for your location, rounds it to 0.1° on the device, and it is not stored or sent anywhere beyond this calculation.",
  mt_dong: (g, p, k) => `By solar time where you are it is now ${g} (${Math.abs(Math.round(p))} min ${p >= 0 ? "ahead of" : "behind"} your clock). Slots on this page are in solar time; the slot you are viewing is ${k} on your clock.`,
  mt_khung_dh: (k) => `clock ${k}`,
  mg_may: (n) => `The chart is set to your local time (${n}), detected from your device.`, mg_vn: "The chart is set to Vietnam time (UTC+7).",
  mg_nut_vn: "Use Vietnam time", mg_nut_may: (n) => `Use my time (${n})`, mg_vn_ten: "Vietnam time",
  tn_viec_aria: "What you plan to do", tn_dang: "Working out the hours for this…", tn_loi: "Couldn't work out the hours for this.", thu_lai: "Try again",
  tn_la_ban: "See the eight-direction compass",
  viec: {
    gap_go: "Meetings", ky_ket: "Signing, opening", di_xa: "Travel", giay_to: "Paperwork, exams", hoa_giai: "Gatherings, making peace",
    mo_thi_truong: "New markets", ra_mat: "Launch, promotion", canh_tranh: "Competing for customers",
    chinh_doi_ngu: "Team building, training", thu_no: "Collecting what's owed", tinh_tam: "Deep work, privacy",
  },
};

export const chuKm = (en: boolean): Chu => (en ? EN : VI);
