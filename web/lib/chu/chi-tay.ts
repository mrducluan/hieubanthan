// CT-EN — chữ cố định của trang chỉ tay (/chi-tay ↔ /en/palmistry): công tắc trường phái, khối tự soi vân tay (sách tướng
// xưa), khối tự soi phương Tây, lớp phủ đồ hình tám cung. Lời luận (vân, cung, gò, đường chỉ, câu sách) do engine trả theo
// ngôn ngữ. Bản Việt giữ nguyên từng chữ cũ. Khối chụp ảnh lòng bàn tay có bảng chữ riêng (lib/chu/chup-tay.ts).

import { phuChu } from "./phu-chu";

type Chu = {
  phai_aria: string;
  phai: { dong: { ten: string; mo_ta: string }; tay: { ten: string; mo_ta: string } };
  // ChonVanTay
  ba_duong: string; may_khong_do: string; loc_aria: string; tat_ca: string;
  anh_van: (han: string, ten: string) => string; phong_to_van: (ten: string) => string;
  da_chon: (van: number, cung: number, duong: number) => string; cham_van: string; bo_chon: string;
  dang_doc: string; doc_van: string; co_ket_qua: string; ban_ron: string; thu_lai: string;
  kq_tay: string; kq_van: string; duong_chi: string; cung: (ma: string) => string; viec_nen_lam: string;
  khong_cau: string; bo_c_co_hs: (n: number) => string; bo_c_chua_hs: (n: number) => string;
  hoi_cuoi: string; hinh_trong_sach: string; ham_y_c: string; giong_tay: string;
  // ChonChiTayTay
  nguyen_van: string; kinh_dien_them: (ten: string) => string; mat_manh: string; de_y: string;
  cac_duong: string; da_chon_tay: (n: number) => string; chon_tay: string; doc_tay: string; kq_phuong_tay: string;
  // DoHinhPhu
  nhom: Record<string, string>; ban_khac: string; hien_chu_giai: string; thu_nho: string; phong_to: string;
  loc_nhom: string; anh_dh: (ten: string, han: string, nguon: string) => string; anh_goc: (nguon: string) => string;
  huong_dan_dh: string; dong: string; tuoi_mu: string; doc_ky_vung: string;
};

export const CHU_CT_VI: Chu = {
  phai_aria: "Trường phái xem chỉ tay",
  phai: {
    dong: { ten: "Sách tướng xưa (phương Đông)", mo_ta: "Tám cung, hình vân tay khắc gỗ" },
    tay: { ten: "Chỉ tay phương Tây", mo_ta: "Dáng tay, các gò, đường chỉ" },
  },
  ba_duong: "Ba đường chỉ lớn của bạn",
  may_khong_do: "Máy không tự dò đường chỉ trên ảnh — bạn tự nhìn tay mình rồi chọn.",
  loc_aria: "Lọc theo chủ đề", tat_ca: "Tất cả",
  anh_van: (han, ten) => `Hình ${han} (${ten}) trong sách`,
  phong_to_van: (ten) => `Phóng to hình ${ten}`,
  da_chon: (van, cung, duong) =>
    `Đã chọn ${[van ? `${van} hình vân` : "", cung ? `${cung} cung trên ảnh tay` : "", duong ? `${duong} điều về đường chỉ` : ""].filter(Boolean).join(", ")}.`,
  cham_van: "Chạm vào hình vân giống tay bạn (chọn được nhiều).",
  bo_chon: "Bỏ chọn", dang_doc: "Đang đọc…", doc_van: "Xem sách xưa nói gì",
  co_ket_qua: "Đã có kết quả — xem bên dưới ↓",
  ban_ron: "Máy chủ đang bận, bạn thử lại sau ít phút.", thu_lai: "Thử lại",
  kq_tay: "Sách xưa nói gì về bàn tay bạn", kq_van: "Sách xưa nói gì về những vân bạn chọn",
  duong_chi: "Đường chỉ", cung: (ma) => `Cung ${ma}`, viec_nen_lam: "Việc nên làm:",
  khong_cau: "Sách không có câu riêng cho những lựa chọn này (vd “bình thường”). Thử chọn thêm hình vân giống tay bạn.",
  bo_c_co_hs: (n) => `${n} mục bạn chọn có lời sách chỉ dành cho người từ 16 tuổi, nên không hiện ở đây.`,
  bo_c_chua_hs: (n) => `${n} mục bạn chọn có lời sách chỉ hiện khi biết bạn đã đủ 16 tuổi — lưu hồ sơ (ngày sinh) để xem đủ.`,
  hoi_cuoi: "Lời đọc bàn tay này có giúp bạn hiểu mình hơn không?",
  hinh_trong_sach: "hình khắc trong sách", ham_y_c: "Hàm ý theo ghi chép xưa: ", giong_tay: "Giống tay tôi",
  nguyen_van: "Nguyên văn",
  kinh_dien_them: (ten) => `Sách kinh điển nói thêm về ${ten}`,
  mat_manh: "Mặt mạnh:", de_y: "Mặt khác:",
  cac_duong: "3. Các đường chỉ trên tay bạn",
  da_chon_tay: (n) => `Đã chọn ${n} điều về bàn tay.`,
  chon_tay: "Chọn dáng tay, gò hoặc đường chỉ giống tay bạn.",
  doc_tay: "Xem sách nói gì", kq_phuong_tay: "Sách chỉ tay phương Tây nói gì về bàn tay bạn",
  nhom: { A: "Sách ghi", B: "Nên chú ý", C: "Ghi chép xưa" },
  ban_khac: "Xem bản khắc gốc", hien_chu_giai: "Hiện chú giải", thu_nho: "Thu nhỏ", phong_to: "Phóng to",
  loc_nhom: "Lọc theo nhóm",
  anh_dh: (ten, han, nguon) => `${ten} — bản khắc gỗ ${han} trong ${nguon}`,
  anh_goc: (nguon) => `Ảnh gốc: ${nguon}. Chấm chỉ là lớp chú giải phủ lên, bản khắc giữ nguyên.`,
  huong_dan_dh: "Rê chuột, chạm vào gần một chấm trên hình, hoặc dùng phím Tab, để đọc chữ khắc ở đó nghĩa là gì. Trên điện thoại, bấm Phóng to để chạm cho trúng.",
  dong: "Đóng", tuoi_mu: "Tuổi (tuổi mụ):", doc_ky_vung: "Đọc kỹ về vùng này",
};

export const CHU_CT_EN: Chu = {
  phai_aria: "Palm-reading school",
  phai: {
    dong: { ten: "Old Chinese physiognomy books", mo_ta: "Eight palaces, woodblock palm patterns" },
    tay: { ten: "Western palmistry", mo_ta: "Hand shape, mounts, lines" },
  },
  ba_duong: "Your three main lines",
  may_khong_do: "This step doesn't read lines from a photo — look at your own hand and choose.",
  loc_aria: "Filter by topic", tat_ca: "All",
  anh_van: (han, ten) => `Pattern ${han} (${ten}) in the book`,
  phong_to_van: (ten) => `Enlarge pattern: ${ten}`,
  da_chon: (van, cung, duong) =>
    `Selected ${[van ? `${van} pattern${van > 1 ? "s" : ""}` : "", cung ? `${cung} palace${cung > 1 ? "s" : ""} on your hand photo` : "",
      duong ? `${duong} answer${duong > 1 ? "s" : ""} about your lines` : ""].filter(Boolean).join(", ")}.`,
  cham_van: "Tap the patterns that look like your hand (you can pick several).",
  bo_chon: "Clear", dang_doc: "Reading…", doc_van: "See what the old book says",
  co_ket_qua: "Your reading is ready — see below ↓",
  ban_ron: "The server is busy. Please try again in a few minutes.", thu_lai: "Try again",
  kq_tay: "What the old book says about your hand", kq_van: "What the old book says about the patterns you chose",
  duong_chi: "Palm line", cung: (ma) => `Palace ${ma}`, viec_nen_lam: "One thing to do:",
  khong_cau: "The book has no specific line for these choices (for example “ordinary”). Try picking a pattern that looks like your hand.",
  bo_c_co_hs: (n) => `${n} of your choices carry old-book notes meant only for readers aged 16 and over, so they aren't shown here.`,
  bo_c_chua_hs: (n) => `${n} of your choices carry old-book notes shown only once we know you're 16 or older — save your profile (birth date) to see them.`,
  hoi_cuoi: "Did this hand reading help you understand yourself better?",
  hinh_trong_sach: "woodblock figure in the book", ham_y_c: "Its implication, per old records: ", giong_tay: "Looks like my hand",
  nguyen_van: "Original text",
  kinh_dien_them: (ten) => `The classic books add about ${ten}`,
  mat_manh: "Strength:", de_y: "The other side:",
  cac_duong: "3. The lines on your hand",
  da_chon_tay: (n) => `Selected ${n} thing${n > 1 ? "s" : ""} about your hand.`,
  chon_tay: "Pick the hand shape, mounts or lines that look like yours.",
  doc_tay: "See what the books say", kq_phuong_tay: "What Western palmistry books say about your hand",
  nhom: { A: "The book says", B: "Worth noting", C: "Old record" },
  ban_khac: "See the original woodblock", hien_chu_giai: "Show labels", thu_nho: "Shrink", phong_to: "Enlarge",
  loc_nhom: "Filter by group",
  anh_dh: (ten, han, nguon) => `${ten} — woodblock figure ${han} in ${nguon}`,
  anh_goc: (nguon) => `Original figure: ${nguon}. The dots are a label layer on top; the woodblock itself is unchanged.`,
  huong_dan_dh: "Hover, tap near a dot on the figure, or use the Tab key to read what the carved characters there mean. On a phone, tap Enlarge first so you can tap accurately.",
  dong: "Close", tuoi_mu: "Ages (East Asian reckoning):", doc_ky_vung: "Read more about this area",
};

/** `phu` = lớp chữ của ba bản Hán / Hàn (BA-8), chỉ dùng khi không phải bản Việt. */
export function chuChiTay(en: boolean, phu?: Record<string, string>): Chu {
  return en ? phuChu(CHU_CT_EN, phu) : CHU_CT_VI;
}
