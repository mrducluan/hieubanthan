// CT-EN — chữ cố định của khối "Chụp lòng bàn tay" (components/chi-tay/ChupBanTay.tsx) ở /chi-tay ↔ /en/palmistry.
// Lời luận (cung, đường chỉ, sách xưa, so sánh hai tay) do engine trả theo ngôn ngữ; ở đây chỉ nhãn, nút, lời nhắc, thoả
// thuận. Bản Việt giữ nguyên từng chữ cũ.
import type { MaDuong } from "@/lib/duong-chi-tay-cv";

type Tay = "trai" | "phai";

export type ChuChupTay = {
  duong: Record<MaDuong, string>;
  dang: Record<string, string>;
  tay: Record<Tay, { tieuDe: string; phuDe: string; tenNgan: string }>;
  loi_tim: Record<"khong_thay" | "nhieu_tay" | "ngoai_khung" | "loi", string>;
  loi_anh: Record<"khong_du_diem" | "mu_ban_tay" | "tay_nam" | "nghieng_qua", string>;
  // Hướng dẫn chụp
  hd_tieu_de: string; hd_hinh_aria: string; hd_xoe: string; hd_long: string; hd_sang: string; hd_hai_tay: string;
  // Lỗi chung
  may_chu_ban: string; khong_mo_anh: string;
  // Ô từng tay
  da_do: string; dang_xu_ly: string; chua_co_anh: string;
  chup_hoac_tai: (tay: string) => string; chup_anh: string; tai_anh: string;
  alt_anh: (tay: string) => string; aria_cung: (ten: string, da: boolean) => string;
  dang_tim: string; dang_do: string; tu_soi_sach: string; chup_lai: string; doi_sang_o: (sangPhai: boolean) => string;
  da_an_duong: string; tu_soi_ben_duoi: string; khop_hoi: string; khop: string; chua_khop: string;
  uoc_luong: string; thieu_duong: (ds: string) => string; con_thay: (ds: string) => string; mot_duong_ngang: string;
  tay_nho: string; chua_ro_duong: string; doi_anh: string; bo_anh: string;
  // Đầu khối
  eyebrow: string; h2_dau: string; h2_nhan: string; dan: string;
  chon_tay_aria: string; nut_tay: Record<Tay, string>; dang_hien_duong: string; hien_duong: string;
  // Thoả thuận
  tt_tieu_de: string; tt_doan: string; tt_du_lieu: string; tt_chinh_sach: string; tt_dong_y: string; tt_tich: string;
  da_dong_y: (ngay: string | null, ban: string) => string; rut: string;
  // Chú giải đường chỉ
  cg_tieu_de: string; cg_phu: string;
  // Cung
  cac_cung_aria: string; dong: string; nhin_vung: string; thay_gi_aria: (ten: string) => string;
  // Kết quả
  tong_hop: string; so_sanh: string; tuong_dong: (n: number) => string; can_doi: string; bang_so_do: string;
  chenh_tieu_de: string; chenh: (long: string, ngon: string) => string;
  dong_do_duoc: string; sach_toan_bien: string; viec_nen_lam: string;
  nhom_c_hs: (n: number) => string; nhom_c_khach: (n: number) => string;
  gan_voi: (ds: string) => string; hoac: string;
  tay_tieu_de: string; nguyen_van: string; duong_kinh_dien: string;
  do_ro: (n: number) => string; mo_tren_anh: string; tu_soi_that: string; nguyen_van_sach: string;
  chi_so_tieu_de: string; dot_dau_title: string; dot_giua_title: string; dot_goc_title: string;
  dot_dau: (n: number) => string; dot_giua: (n: number) => string; dot_goc: (n: number) => string;
  go_tieu_de: string; go_mo: string; thu_gon: string; go_dan: string;
  mo_tren_anh_title: (ten: string) => string; soi: string; dong_phuong: (ten: string) => string;
  da_chon_cung: (n: number) => string;
};

const VI: ChuChupTay = {
  duong: {
    tam_dao: "Tâm Đạo", tri_dao: "Trí Đạo", sinh_dao: "Sinh Đạo", dinh_menh: "Sự Nghiệp", thai_duong: "Thái Dương",
    thuy_tinh: "Thuỷ Tinh", hoa_tinh: "Hoả Tinh", dai_venus: "Vòng Kim Tinh", hon_nhan: "Vạch tình cảm", vong_co_tay: "Vòng cổ tay",
  },
  dang: { vuong: "Tay vuông", be: "Tay bè", triet: "Tay nhiều khớp", thon: "Tay thon dài" },
  tay: {
    trai: { tieuDe: "Tay Trái", phuDe: "Tiên Thiên · Bản tính gốc", tenNgan: "tay trái" },
    phai: { tieuDe: "Tay Phải", phuDe: "Hậu Thiên · Hiện tại & hành động", tenNgan: "tay phải" },
  },
  loi_tim: {
    khong_thay: "Máy chưa thấy rõ bàn tay trong ảnh. Chụp lại: xoè tay, lòng bàn tay hướng vào máy, đủ sáng, nền trơn.",
    nhieu_tay: "Ảnh có hơn một bàn tay. Chụp lại chỉ một tay bạn muốn xem.",
    ngoai_khung: "Bàn tay chưa nằm trọn trong ảnh. Lùi máy ra một chút để thấy cả đầu các ngón và cổ tay.",
    loi: "Máy này chưa chạy được bộ tự tìm điểm mốc bàn tay (trình duyệt cũ hoặc thiếu bộ nhớ).",
  },
  loi_anh: {
    khong_du_diem: "Chưa đủ điểm mốc để đo. Chụp lại cho thấy cả năm ngón và cổ tay.",
    mu_ban_tay: "Ảnh có vẻ là mu bàn tay. Lật tay lại cho lòng bàn tay hướng vào máy rồi chụp lại.",
    tay_nam: "Các ngón đang khép hoặc nắm lại. Xoè rộng các ngón rồi chụp lại.",
    nghieng_qua: "Bàn tay nghiêng quá. Giữ lòng bàn tay song song với máy rồi chụp lại.",
  },
  hd_tieu_de: "Chụp thế nào cho máy đo được?",
  hd_hinh_aria: "Hình minh hoạ: bàn tay xoè, lòng bàn tay hướng vào máy, cổ tay nằm trong khung",
  hd_xoe: "Xoè tay, các ngón tách nhau.", hd_long: "Lòng bàn tay hướng thẳng vào máy.",
  hd_sang: "Đủ sáng, nền trơn, không loá đèn.", hd_hai_tay: "Chụp được cả hai tay: Trái (Tiên Thiên) & Phải (Hậu Thiên).",
  may_chu_ban: "Máy chủ đang bận, bạn thử lại sau ít phút.",
  khong_mo_anh: "Không mở được ảnh này. Thử ảnh khác (JPG, PNG, HEIC đã đổi sang JPG).",
  da_do: "Đã đo", dang_xu_ly: "Đang xử lý", chua_co_anh: "Chưa có ảnh",
  chup_hoac_tai: (tay) => `Chụp hoặc tải ảnh lòng ${tay}`, chup_anh: "Chụp ảnh", tai_anh: "Tải ảnh",
  alt_anh: (tay) => `Ảnh lòng ${tay} bạn chọn (chỉ hiện trên máy)`,
  aria_cung: (ten, da) => `${ten}${da ? " — đã chọn" : ""}`,
  dang_tim: "Đang tìm điểm mốc…", dang_do: "Đang đo…", tu_soi_sach: "Tự soi theo hình vẽ trong sách ở dưới ↓",
  chup_lai: "Chụp lại", doi_sang_o: (sp) => `Đổi sang ô ${sp ? "Tay Phải" : "Tay Trái"}`,
  da_an_duong: "Đã ẩn đường máy vẽ. Bạn tự soi ba đường ở phần", tu_soi_ben_duoi: "Tự soi bên dưới",
  khop_hoi: "Đường máy vẽ có khớp tay bạn không?", khop: "Khớp", chua_khop: "Chưa khớp",
  uoc_luong: "Đường này do máy bạn dò từ ảnh, chỉ là ước lượng để tham khảo.",
  thieu_duong: (ds) => ` Máy chỉ vẽ đường đủ rõ — ${ds} mờ trên ảnh, bạn tự soi trên tay thật.`,
  con_thay: (ds) => ` Máy còn thấy: ${ds}.`,
  mot_duong_ngang: " Máy chỉ thấy một đường ngang chạy suốt lòng bàn tay (đường Tâm và đường Trí như nhập một) — tự soi lại và chọn ở mục “Chỉ một đường ngang” bên dưới.",
  tay_nho: "Bàn tay hơi nhỏ trong ảnh nên máy chưa dò được đường chỉ — chụp gần hơn để lòng bàn tay chiếm gần hết khung.",
  chua_ro_duong: "Máy chưa thấy rõ ba đường chỉ trên ảnh này (ảnh mờ, thiếu sáng hoặc nếp chỉ nhạt). Thử chụp lại nơi đủ sáng, tay duỗi phẳng — hoặc tự soi ở phần bên dưới.",
  doi_anh: "Đổi ảnh", bo_anh: "Bỏ ảnh",
  eyebrow: "Từ ảnh tay của bạn · ảnh không rời máy · Đông – Tây hợp nhất",
  h2_dau: "Chụp lòng bàn tay — ", h2_nhan: "đo cả hai tay & luận Đông – Tây",
  dan: "Máy bạn tự tìm 21 điểm mốc 2D/3D và gợi ý đường chỉ ngay trong trình duyệt. Bạn có thể chụp 1 tay hoặc cả 2 tay (Tay Trái Tiên Thiên & Tay Phải Hậu Thiên) để so sánh và xem hợp nhất Thần Tướng Toàn Biên với Chỉ tay phương Tây.",
  chon_tay_aria: "Chọn tay đang xem", nut_tay: { trai: "Tay trái (Tiên Thiên)", phai: "Tay phải (Hậu Thiên)" },
  dang_hien_duong: "Đang hiện gợi ý đường chỉ", hien_duong: "Hiện gợi ý đường chỉ",
  tt_tieu_de: "Thoả thuận đo bàn tay trên ảnh",
  tt_doan: "Ảnh chỉ xử lý trên máy bạn, không rời máy. Thứ được gửi lên máy chủ tính toán một lượt để đo: 21 điểm mốc 2D và 3D của mỗi bàn tay (tối đa hai bàn tay), tỉ lệ khung ảnh và tín hiệu ước lượng các đường chỉ do máy bạn dò (ba đường chính và đường phụ máy thấy rõ; mỗi đường độ rõ, độ dài, độ cong) — chỉ con số, không có ảnh; không lưu, không chuyển cho bên thứ ba, không dùng để nhận ra bạn. Rút thoả thuận ở đây hoặc ở ",
  tt_du_lieu: "Dữ liệu của tôi", tt_chinh_sach: "Chính sách riêng tư",
  tt_dong_y: "Tôi đồng ý: ảnh chỉ xử lý trên máy tôi; điểm mốc bàn tay và tín hiệu ước lượng các đường chỉ (chỉ con số) được gửi lên để đo, không lưu.",
  tt_tich: "Tích ô đồng ý ở trên để chụp hoặc tải ảnh.",
  da_dong_y: (ngay, ban) => `Đã đồng ý đo bàn tay ngày ${ngay ?? ""} (bản ${ban}).`, rut: "Rút thoả thuận",
  cg_tieu_de: "Gợi ý đường chỉ (tham khảo):",
  cg_phu: "Đường phụ (nét chấm) chỉ hiện khi máy thấy rõ — nhiều bàn tay không có, không phải điều xấu.",
  cac_cung_aria: "Các cung trên ảnh", dong: "Đóng", nhin_vung: "Nhìn vùng này trên ảnh (hoặc trên tay thật). Bạn thấy:",
  thay_gi_aria: (ten) => `Bạn thấy gì ở ${ten}`,
  tong_hop: "Tổng hợp Chỉ Tay Đông – Tây", so_sanh: "So sánh Tay Trái (Tiên Thiên) & Tay Phải (Hậu Thiên)",
  tuong_dong: (n) => `Tương đồng ~${n}%`, can_doi: "Cân đối", bang_so_do: "Số đo trên ảnh (tỉ lệ)",
  chenh_tieu_de: "Chênh lệch tỉ lệ (Phải − Trái)", chenh: (l, n) => `Lòng ${l} · Ngón ${n}`,
  dong_do_duoc: "Phương Đông · Máy đo được trên ảnh", sach_toan_bien: "Thần Tướng Toàn Biên nói gì về dáng tay này",
  viec_nen_lam: "Việc nên làm:",
  nhom_c_hs: (n) => `${n} câu sách theo dáng tay này chỉ dành cho người từ 16 tuổi, nên không hiện ở đây.`,
  nhom_c_khach: (n) => `${n} câu sách theo dáng tay này chỉ hiện khi biết bạn đã đủ 16 tuổi — lưu hồ sơ (ngày sinh) để xem đủ.`,
  gan_voi: (ds) => `Dáng lòng bàn tay này gần với ${ds} trong sách Cheiro.`, hoac: " hoặc ",
  tay_tieu_de: "Chỉ tay phương Tây (Cheiro · Benham)", nguyen_van: "Nguyên văn",
  duong_kinh_dien: "Bốn đường chỉ kinh điển (Cheiro · Dale)",
  do_ro: (n) => `Độ rõ ảnh ~${n}% (tham khảo)`, mo_tren_anh: "Mờ trên ảnh · tự soi tay thật", tu_soi_that: "Tự soi trên tay thật",
  nguyen_van_sach: "Nguyên văn sách cổ",
  chi_so_tieu_de: "Chỉ số hình học mở rộng & 3D (Cheiro · Benham · Minh Đường)",
  dot_dau_title: "Đốt đầu (trực giác)", dot_giua_title: "Đốt giữa (lý trí)", dot_goc_title: "Đốt gốc (thực tiễn)",
  dot_dau: (n) => `Đầu ${n}%`, dot_giua: (n) => `Giữa ${n}%`, dot_goc: (n) => `Gốc ${n}%`,
  go_tieu_de: "Đối chiếu 7 Gò Tây Phương (Cheiro · Dale) ↔ Bát Quái Đông Phương", go_mo: "Mở xem 7 gò ↓", thu_gon: "Thu gọn ↑",
  go_dan: "Bảng đối chiếu vùng giải phẫu giữa 7 Gò Tây phương và Bát Quái Đông phương do ban biên tập lập để tiện tra cứu (sách cổ hai phái không ghi chéo nhau). Chạm nút “Soi” để mở đúng cung tương ứng trên ảnh tay của bạn.",
  mo_tren_anh_title: (ten) => `Mở ${ten} trên ảnh`, soi: "Soi", dong_phuong: (ten) => `Đông phương: ${ten}`,
  da_chon_cung: (n) => `Đã chọn ${n} cung · xem sách xưa nói gì ↓`,
};

const EN: ChuChupTay = {
  duong: {
    tam_dao: "Line of Heart", tri_dao: "Line of Head", sinh_dao: "Line of Life", dinh_menh: "Line of Fate", thai_duong: "Line of Sun",
    thuy_tinh: "Line of Mercury", hoa_tinh: "Line of Mars", dai_venus: "Girdle of Venus", hon_nhan: "Affection lines", vong_co_tay: "Wrist bracelets",
  },
  dang: { vuong: "the square hand", be: "the spatulate hand", triet: "the philosophic (knotty) hand", thon: "the conic hand" },
  tay: {
    trai: { tieuDe: "Left Hand", phuDe: "Innate (Prior Heaven) · Your original nature", tenNgan: "left hand" },
    phai: { tieuDe: "Right Hand", phuDe: "Acquired (Later Heaven) · Present & action", tenNgan: "right hand" },
  },
  loi_tim: {
    khong_thay: "We can't see your hand clearly in this photo. Try again: spread your hand, palm facing the camera, good light, plain background.",
    nhieu_tay: "There is more than one hand in the photo. Retake it with just the hand you want to read.",
    ngoai_khung: "Your hand isn't fully in the frame. Move the camera back a little so the fingertips and wrist show.",
    loi: "This device can't run the hand landmark finder (older browser or not enough memory).",
  },
  loi_anh: {
    khong_du_diem: "Not enough landmarks to measure. Retake the photo showing all five fingers and the wrist.",
    mu_ban_tay: "This looks like the back of your hand. Turn your hand so the palm faces the camera, then retake.",
    tay_nam: "Your fingers are closed or curled. Spread them wide, then retake.",
    nghieng_qua: "Your hand is tilted too much. Hold your palm parallel to the camera, then retake.",
  },
  hd_tieu_de: "How to take a photo we can measure",
  hd_hinh_aria: "Illustration: an open hand, palm facing the camera, wrist inside the frame",
  hd_xoe: "Open your hand, fingers apart.", hd_long: "Palm facing straight at the camera.",
  hd_sang: "Good light, plain background, no glare.", hd_hai_tay: "You can photograph both hands: Left (innate) & Right (acquired).",
  may_chu_ban: "Our server is busy. Please try again in a few minutes.",
  khong_mo_anh: "We couldn't open this photo. Try another one (JPG, PNG, or HEIC converted to JPG).",
  da_do: "Measured", dang_xu_ly: "Processing", chua_co_anh: "No photo yet",
  chup_hoac_tai: (tay) => `Take or upload a photo of your ${tay} palm`, chup_anh: "Take photo", tai_anh: "Upload photo",
  alt_anh: (tay) => `Photo of your ${tay} palm (shown only on your device)`,
  aria_cung: (ten, da) => `${ten}${da ? " — selected" : ""}`,
  dang_tim: "Finding landmarks…", dang_do: "Measuring…", tu_soi_sach: "Read it yourself with the book drawings below ↓",
  chup_lai: "Retake", doi_sang_o: (sp) => `Move to the ${sp ? "Right Hand" : "Left Hand"} slot`,
  da_an_duong: "The drawn lines are hidden. You can check the three lines yourself in", tu_soi_ben_duoi: "Read it yourself below",
  khop_hoi: "Do the drawn lines match your hand?", khop: "They match", chua_khop: "Not quite",
  uoc_luong: "Your device traced these lines from the photo. They are only an estimate, for reference.",
  thieu_duong: (ds) => ` We only draw lines that are clear enough — ${ds} looks faint in the photo, so check it on your real hand.`,
  con_thay: (ds) => ` We also see: ${ds}.`,
  mot_duong_ngang: " We only see one line running straight across the palm (Heart and Head lines seem joined). Check it yourself and pick “Only one horizontal line” below.",
  tay_nho: "Your hand looks small in the photo, so we couldn't trace the lines. Move closer so your palm fills most of the frame.",
  chua_ro_duong: "We can't see the three lines clearly in this photo (blurry, too dark, or faint creases). Retake it in good light with your hand flat, or read it yourself below.",
  doi_anh: "Change photo", bo_anh: "Remove photo",
  eyebrow: "From your hand photo · the photo never leaves your device · East and West together",
  h2_dau: "Photograph your palm — ", h2_nhan: "measure both hands, read East and West",
  dan: "Your device finds 21 hand landmarks (2D/3D) and suggests the palm lines right in your browser. Photograph one hand or both (Left = innate, Right = acquired) to compare them and see the classic Chinese text Shen Xiang Quan Bian side by side with Western palmistry.",
  chon_tay_aria: "Choose which hand to view", nut_tay: { trai: "Left hand (innate)", phai: "Right hand (acquired)" },
  dang_hien_duong: "Showing suggested lines", hien_duong: "Show suggested lines",
  tt_tieu_de: "Agreement to measure your hand from a photo",
  tt_doan: "Your photo is processed only on your device and never leaves it. What is sent to our server, once, to do the measuring: the 21 2D and 3D landmarks of each hand (up to two hands), the photo's aspect ratio, and estimated signals for the palm lines your device traced (the three main lines and any minor lines it saw clearly; for each line its clarity, length and curve) — numbers only, no photo. Nothing is stored, shared with third parties, or used to identify you. You can withdraw this agreement here or in ",
  tt_du_lieu: "My data", tt_chinh_sach: "Privacy Policy",
  tt_dong_y: "I agree: my photo is processed only on my device; my hand landmarks and estimated line signals (numbers only) are sent to be measured and are not stored.",
  tt_tich: "Check the box above to take or upload a photo.",
  da_dong_y: (ngay, ban) => `You agreed to hand measuring on ${ngay ?? ""} (version ${ban}).`, rut: "Withdraw agreement",
  cg_tieu_de: "Suggested lines (for reference):",
  cg_phu: "Minor lines (dotted) show only when clearly visible. Many hands don't have them, and that is not a bad sign.",
  cac_cung_aria: "Palaces on the photo", dong: "Close", nhin_vung: "Look at this area on the photo (or on your real hand). You see:",
  thay_gi_aria: (ten) => `What do you see at ${ten}`,
  tong_hop: "Eastern and Western palmistry together", so_sanh: "Left Hand (innate) vs. Right Hand (acquired)",
  tuong_dong: (n) => `About ${n}% alike`, can_doi: "Balanced", bang_so_do: "Measured in the photo (ratio)",
  chenh_tieu_de: "Ratio difference (Right − Left)", chenh: (l, n) => `Palm ${l} · Finger ${n}`,
  dong_do_duoc: "Eastern · Measured from the photo", sach_toan_bien: "What Shen Xiang Quan Bian says about this hand shape",
  viec_nen_lam: "Something to do:",
  nhom_c_hs: (n) => `${n} book passages for this hand shape are for readers 16 and older, so they are not shown here.`,
  nhom_c_khach: (n) => `${n} book passages for this hand shape show only once we know you are 16 or older. Save your profile (date of birth) to see them all.`,
  gan_voi: (ds) => `This palm shape is close to ${ds} in Cheiro's book.`, hoac: " or ",
  tay_tieu_de: "Western palmistry (Cheiro · Benham)", nguyen_van: "Original text",
  duong_kinh_dien: "The four classic lines (Cheiro · Dale)",
  do_ro: (n) => `Photo clarity ~${n}% (for reference)`, mo_tren_anh: "Faint in the photo · check your real hand", tu_soi_that: "Check on your real hand",
  nguyen_van_sach: "Original text from the old book",
  chi_so_tieu_de: "Extended & 3D hand geometry (Cheiro · Benham · Ming Tang)",
  dot_dau_title: "Top phalanx (intuition)", dot_giua_title: "Middle phalanx (reason)", dot_goc_title: "Base phalanx (practical)",
  dot_dau: (n) => `Top ${n}%`, dot_giua: (n) => `Middle ${n}%`, dot_goc: (n) => `Base ${n}%`,
  go_tieu_de: "The 7 Western Mounts (Cheiro · Dale) ↔ the Eastern Eight Trigrams", go_mo: "Show the 7 mounts ↓", thu_gon: "Collapse ↑",
  go_dan: "Our editors made this table to match areas of the palm between the 7 Western mounts (Mount of Jupiter and others) and the Eastern Eight Trigrams (Qian, Kan, Gen, Zhen, Xun, Li, Kun, Dui), for easy lookup. The old books of the two schools never cross-reference each other. Tap “Look” to open the matching palace on your hand photo.",
  mo_tren_anh_title: (ten) => `Open ${ten} on the photo`, soi: "Look", dong_phuong: (ten) => `Eastern: ${ten}`,
  da_chon_cung: (n) => `${n} ${n === 1 ? "palace" : "palaces"} chosen · see what the old books say ↓`,
};

export function chuChupTay(en: boolean): ChuChupTay {
  return en ? EN : VI;
}
