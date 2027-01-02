// NHAP-BUOC — chữ của màn nhập từng câu, bản Việt + Anh (ba bản Hàn / Hoa: nhap-buoc-ban.ts, chỉ tải ở trang của bản ấy). Tách khỏi
// giao-dien.ts để trang không có form khỏi phải tải.
import type { PhanNgay } from "@/lib/ngay-nhap";

type Hai = { hoi: string; phu: string };
type Ngay = { ngay?: number; thang?: number; nam?: number };
export interface ChuBuoc {
  /** Chữ mờ trong ba ô khi khác tên ô. */ mo?: Record<PhanNgay, string>;
  /** Thứ tự hỏi ngày sinh theo lối viết của ngôn ngữ. */ thuTu: PhanNgay[];
  gioiTinh: Hai; phuGioiTinhPt: string; ngay: Hai; gio: Hai; phuGioPhut: string; noi: Hai; ten: Hai; xong: Hai; hoanCanhPhu: string;
  hoanCanh: Record<"tinh_trang" | "con_cai" | "cong_viec", { hoi: string; ten: string }>;
  nu: string; nam: string; duong: string; am: string; loaiLich: string; o: Record<PhanNgay, string>; goO: Record<PhanNgay, string>;
  buoi: string[]; cau: (i: number, n: number) => string; quayLai: string; tiepTuc: string; boQua: string; rieng: string;
  ngayAria: (d: number) => string; thangAria: (m: number) => string; thangO: (m: number) => string; namAria: (y: number) => string; khoang: (a: number, b: number) => string;
  gioO: (h: number) => string; gioAria: (h: number, canh: string) => string; canh: string[]; gioTy: string; khongBietGio: string; bietPhut: string; nhanPhut: string; xongPhut: string;
  noiDayDu: string; nhanNoi: string; goiYNoi: string; xoa: string; chamNhanh: string; yBan: string; dsNoi: string; khongCoNoi: string; loiNoi: string; khongThay: string; truocThuoc: (q: string) => string;
  daChon: string; sua: (x: string) => string; sangForm: string;
  loiToiDa: (am: boolean, n: number) => string; loiThang: string; loiKhongCo: (d: string, m: string, y: string, am: boolean) => string; loiThieu: string;
  nhuan: (y: number, m: number) => string; nhuanPhu: string; thangNhuan: (m: number, nhuan: boolean) => string;
  khongRo: string; khoangGio: (h: number) => string; ngayTat: (t: Ngay, am: boolean) => string; noiSinh: string; chuaKe: string;
  xt: { nhan: (y: number) => string; thu: (n: number) => string; nguon: string; mo: string; nhay: string; o: (y: number, so: number, chuDe: string) => string; nay: string; qua: string; toi: string };
}

const THANG_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const gioEn = (h: number) => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;

export const CHU_BUOC_VI: ChuBuoc = {
  thuTu: ["ngay", "thang", "nam"],
  gioiTinh: { hoi: "Bạn là nam hay nữ?", phu: "Cùng một giờ sinh, vận của nam và nữ đi khác chiều." },
  phuGioiTinhPt: "Cùng năm sinh, hướng hợp của nam và nữ khác nhau.",
  ngay: { hoi: "Bạn sinh ngày nào?", phu: "" },
  gio: { hoi: "Bạn sinh lúc mấy giờ?", phu: "Áng chừng cũng được. Chỉ nhớ canh thì chạm ô ghi canh đó." },
  phuGioPhut: "Bản đồ sao đổi theo từng phút. Biết phút thì ghi cả phút, không thì chạm giờ áng chừng.",
  noi: { hoi: "Bạn sinh ở đâu?", phu: "Gõ vài chữ là có gợi ý, tên huyện hay tên tỉnh cũ đều được." },
  ten: { hoi: "Bạn tên gì?", phu: "Câu cuối cùng." },
  xong: { hoi: "Đủ thông tin rồi", phu: "" },
  hoanCanhPhu: "Không bắt buộc. Bạn kể thì bài đọc nói đúng chuyện của bạn.",
  hoanCanh: { tinh_trang: { hoi: "Chuyện tình cảm thế nào?", ten: "Tình cảm" }, con_cai: { hoi: "Bạn có con chưa?", ten: "Con cái" }, cong_viec: { hoi: "Hiện giờ bạn làm gì?", ten: "Công việc" } },
  nu: "Nữ", nam: "Nam", duong: "Dương lịch", am: "Âm lịch", loaiLich: "Loại lịch", o: { ngay: "Ngày", thang: "Tháng", nam: "Năm" }, goO: { ngay: "Gõ ngày sinh", thang: "Gõ tháng sinh", nam: "Gõ năm sinh" },
  buoi: ["Đêm", "Sáng", "Chiều", "Tối"], cau: (i, n) => `Câu ${i}/${n}`, quayLai: "Quay lại câu trước", tiepTuc: "Tiếp tục", boQua: "Bỏ qua phần này", rieng: "Chỉ để chọn lời, lưu trên máy bạn",
  ngayAria: (d) => `Ngày ${d}`, thangAria: (m) => `Tháng ${m}`, thangO: (m) => String(m), namAria: (y) => `Năm ${y}`, khoang: (a, b) => `Năm ${a} đến ${b}`,
  gioO: (h) => `${h}h`, gioAria: (h, c) => `${h} giờ, canh ${c}`, canh: ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"],
  gioTy: "Giờ Tý có hai ô: trước nửa đêm chạm 23h, sau nửa đêm chạm 0h.", khongBietGio: "Không biết giờ", bietPhut: "Biết cả phút", nhanPhut: "Giờ và phút trên giấy khai sinh", xongPhut: "Xong",
  noiDayDu: "Gõ tỉnh, thành phố hoặc nước ngoài", nhanNoi: "Gõ nơi sinh", goiYNoi: "Tỉnh, huyện, nước ngoài", xoa: "Xoá chữ đã gõ", chamNhanh: "Hoặc chạm nhanh", yBan: "Ý bạn là", dsNoi: "Gợi ý nơi sinh",
  khongCoNoi: "Chưa thấy nơi này. Thử gõ tên tỉnh, hoặc thành phố lớn gần nhất nếu sinh ở nước ngoài.", loiNoi: "Chưa tìm được lúc này. Thử gõ lại sau giây lát.", khongThay: "Không thấy nơi của bạn? Chọn theo múi giờ",
  truocThuoc: (q) => `trước thuộc ${q}`,
  daChon: "Bạn đã chọn, chạm để sửa", sua: (x) => `Sửa: ${x}`, sangForm: "Nhập bằng form đầy đủ",
  loiToiDa: (am, n) => `${am ? "Âm lịch" : "Dương lịch"} chỉ có tới ngày ${n}.`, loiThang: "Chỉ có tới tháng 12.",
  loiKhongCo: (d, m, y, am) => `Không có ngày ${d}/${m}/${y}${am ? " âm lịch" : ""}. Bạn xem lại giúp nhé.`, loiThieu: "Bạn nhập đủ ngày, tháng, năm nhé.",
  nhuan: (y, m) => `Năm ${y} có hai tháng ${m} âm. Bạn sinh tháng nào?`, nhuanPhu: "Giấy tờ không ghi chữ nhuận thì chọn tháng thường.", thangNhuan: (m, n) => `Tháng ${m} ${n ? "nhuận" : "thường"}`,
  khongRo: "không rõ giờ", khoangGio: (h) => `khoảng ${h} giờ`, ngayTat: (t, am) => `${t.ngay}/${t.thang}/${t.nam}${am ? " âm lịch" : ""}`, noiSinh: "nơi sinh", chuaKe: "chưa kể hoàn cảnh",
  xt: { nhan: (y) => `Năm ${y} của bạn`, thu: (n) => `Năm thứ ${n} trong nhịp 9 năm của bạn. `, nguon: "Theo thần số.", mo: "Xem nhịp 9 năm của bạn",
    nhay: "Chạm một năm đã qua xem có đúng không. ", o: (y, so, c) => `${y}: năm thứ ${so}, ${c}`, nay: "năm nay", qua: "đã qua", toi: "sắp tới" },
};

export const CHU_BUOC_EN: ChuBuoc = {
  thuTu: ["thang", "ngay", "nam"], mo: { ngay: "DD", thang: "MM", nam: "YYYY" },
  gioiTinh: { hoi: "Are you female or male?", phu: "With the same birth time, life cycles run in opposite directions for women and men." },
  phuGioiTinhPt: "With the same birth year, good directions differ for women and men.",
  ngay: { hoi: "When were you born?", phu: "" },
  gio: { hoi: "What time were you born?", phu: "A rough guess is fine. Each box covers one hour." },
  phuGioPhut: "A birth chart shifts minute by minute. Enter the minutes if you know them, or tap a rough hour.",
  noi: { hoi: "Where were you born?", phu: "Type a few letters and pick your city." },
  ten: { hoi: "What is your name?", phu: "Last question." },
  xong: { hoi: "That is everything", phu: "" },
  hoanCanhPhu: "Optional. Share it and the reading speaks to your real situation.",
  hoanCanh: { tinh_trang: { hoi: "How is your love life?", ten: "Love" }, con_cai: { hoi: "Do you have children?", ten: "Children" }, cong_viec: { hoi: "What do you do now?", ten: "Work" } },
  nu: "Female", nam: "Male", duong: "Gregorian", am: "Lunar", loaiLich: "Calendar", o: { ngay: "Day", thang: "Month", nam: "Year" }, goO: { ngay: "Type day of birth", thang: "Type month of birth", nam: "Type year of birth" },
  buoi: ["Night", "Morning", "Afternoon", "Evening"], cau: (i, n) => `${i} of ${n}`, quayLai: "Back to the previous question", tiepTuc: "Continue", boQua: "Skip this part", rieng: "Only used to choose the wording, kept on your device",
  ngayAria: (d) => `Day ${d}`, thangAria: (m) => THANG_EN[m - 1]!, thangO: (m) => THANG_EN[m - 1]!.slice(0, 3), namAria: (y) => `Year ${y}`, khoang: (a, b) => `Years ${a} to ${b}`,
  gioO: (h) => gioEn(h).replace(" ", ""), gioAria: (h, c) => `${gioEn(h)}, ${c} hour`, canh: ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"],
  gioTy: "The Rat hour spans midnight: tap 11 pm if you were born before it, 12 am if after.", khongBietGio: "I don’t know the time", bietPhut: "I know the minutes", nhanPhut: "Hour and minutes on your birth certificate", xongPhut: "Done",
  noiDayDu: "Type a city or region", nhanNoi: "Type your place of birth", goiYNoi: "City or region", xoa: "Clear", chamNhanh: "Or tap one", yBan: "Did you mean", dsNoi: "Suggested places",
  khongCoNoi: "We can’t find this place. Try the nearest large city.", loiNoi: "Search isn’t working right now. Try again in a moment.", khongThay: "Place not listed? Choose by time zone",
  truocThuoc: (q) => `formerly in ${q}`,
  daChon: "Your answers, tap to change", sua: (x) => `Change: ${x}`, sangForm: "Use the full form instead",
  loiToiDa: (am, n) => `${am ? "Lunar" : "Gregorian"} months have up to ${n} days.`, loiThang: "There are only 12 months.",
  loiKhongCo: (d, m, y, am) => `${am ? "Lunar date" : "Date"} ${THANG_EN[Number(m) - 1] ?? m} ${d}, ${y} doesn’t exist. Please check it.`, loiThieu: "Please enter the month, day and year.",
  nhuan: (y, m) => `Lunar year ${y} has two month ${m}s. Which one were you born in?`, nhuanPhu: "If your papers don’t say “leap”, choose the regular month.", thangNhuan: (m, n) => `${n ? "Leap" : "Regular"} month ${m}`,
  khongRo: "time unknown", khoangGio: (h) => `around ${gioEn(h)}`, ngayTat: (t, am) => (am ? `Lunar ${t.nam}, month ${t.thang}, day ${t.ngay}` : `${THANG_EN[(t.thang ?? 1) - 1]} ${t.ngay}, ${t.nam}`), noiSinh: "place of birth", chuaKe: "situation not shared",
  xt: { nhan: (y) => `Your ${y}`, thu: (n) => `Year ${n} of your 9-year cycle. `, nguon: "Based on numerology.", mo: "See your 9-year cycle",
    nhay: "Tap a past year: does it ring true? ", o: (y, so, c) => `${y}: year ${so}, ${c}`, nay: "this year", qua: "past", toi: "ahead" },
};
