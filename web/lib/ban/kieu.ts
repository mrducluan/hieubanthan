// UI-5 — "bản phủ" của một bản ngôn ngữ dùng kho lời riêng (/zh-hant, /zh-hans, /ko): khung và lá số vẽ bằng ĐÚNG component của bản
// Việt / Anh, chữ thay bằng lớp phủ truyền từ máy chủ. Chỉ kiểu dữ liệu — không có chữ nào ở đây.
import type { MucMenu } from "@/lib/menu-dau-trang";
import type { NhomBen } from "@/lib/thanh-ben";
import type { ThanhMang } from "@/lib/thanh-mang";

export type MaBan = "zh" | "hans" | "ko";
/** Phần gửi xuống trình duyệt cho khung trang. */
export interface BanPhu {
  /** Mã trong bảng chọn ngôn ngữ. */ ma: MaBan;
  /** Trang chủ của bản: "/zh-hant". */ goc: string;
  /** Chữ khung (khoá như CHU_KHUNG); chỗ có biến viết "{x}". */ k: Record<string, string>;
  /** Thanh bên trái (máy tính). */ ben: NhomBen[];
  /** Chữ của thanh bên: nhãn "vừa xem". */ vuaXem: string;
  /** Thanh mảng dưới menu + số trang từng cụm. */ thanh: ThanhMang[]; dem: Record<string, number>;
  /** Đường dẫn Việt → đường dẫn của bản (chỉ trang đã có); không có thì về trang chủ của bản. */ duong: Record<string, string>;
  /** Lớp chữ phủ của từng bảng chữ (gd = giao-dien, bt = bat-tu, tv = tu-vi, bao_cao, hoi_dap, chung, lich…); `cau` = câu ghép tại chỗ (components/khung/cau.ts). */ phu: Partial<Record<string, Record<string, string>>>;
}
/** Phần khung chỉ máy chủ dùng. */
export interface KhungBan {
  lang: string; nhay: string; phu: BanPhu; menu: MucMenu[]; tab: MucMenu[];
  chanTrang: { cot: { ten: string; ds: [string, string][] }[]; gioiThieu: string; camKet: string[]; mienTru: string; ungHo: string };
  /** Phông hệ thống có đủ chữ của bản (không tải thêm phông); đứng sau phông Latin của site. */ phong: { than: string; tieuDe: string };
}

/** Chữ ô nhập ngày giờ sinh. "{x}" = con số. */
export interface ChuForm {
  ngay: string; nam: string; namGoiY: string; thang: string; thangX: string; ngayO: string; ngayX: string;
  gio: string; gioO: string; gioDs: string[]; /** Lựa chọn "không biết giờ sinh" + một câu nói phần nào bớt chắc. */ khongRoGio: string; khongRoGioGhi: string; phut: string; phutX: string; gioiTinh: string; nu: string; nam_: string; noi: string; /** Nơi điền sẵn trong ô nơi sinh. */ noiDau: { ma: string; ten: string }; /** Chữ của ô nơi sinh (sinh bằng `chu-ban.mjs lich`). */ phuNoi: Record<string, Record<string, string>>; loiNoi: string;
  chinhGio?: string; loiNgay: string; loiThieu: string; loiChung: string; dangTinh: string; dongY: string; riengTu: string; mon: string;
  /** Âm lịch theo múi giờ nơi người đọc sống. */ lichAm: "trung" | "han";
  /** Loại lịch của ngày sinh: dương / âm / tháng nhuận âm. */ lich: { nhan: string; duong: string; am: string; nhuan: string; loi: string };
}
export type MaMon = "tu-vi" | "bat-tu" | "thoi-gian";
export interface HoiDap { hoi: string; dap: string }
/** Một trang công cụ. */
export interface ChuCongCu {
  mon: MaMon; duong: string; ten: string; dichVu: string; tieuDe: string; moTa: string; nhanTren: string; h1: string; loiDan: string; traLoi: string; altHinh: string;
  moi: { nhanTren: string; tieuDe: string; cauPhu: string; nhanTieuDe: string; nhan: string[]; minhHoa: string; tranAn: string; docTruoc: [string, string, string] };
  nut: string; cum: string[];
  gioiThieu: { nho: string; lon: string; doan: string[]; buoc: [string, string][] }; hoi: HoiDap[];
}
/** Trang không cần ngày sinh (xem ngày tốt, Tarot). */
export interface ChuTrangBan {
  duong: string; ten: string; dichVu: string; tieuDe: string; moTa: string; nhanTren: string; h1: string; loiDan: string; traLoi: string;
  gioiThieu: ChuCongCu["gioiThieu"]; hoi: HoiDap[];
}
export interface ChuLichBan extends ChuTrangBan { /** Múi giờ quyết định "hôm nay". */ tz: string; /** Nhãn nút gửi ngày đang xem. */ chiaSeNgay: string }
export interface ChuKyMonBan extends ChuTrangBan {
  /** Bàn máy chủ dựng theo giờ nơi người đọc sống (UTC±). */ utc: number;
  /** Chữ quanh phần giải nghĩa; `{nguon}`, `{ten}` = chỗ chèn. */ giaiNghia: Record<"hai_cham" | "khi_nao" | "nen" | "tranh" | "tam_cua" | "tam_cua_ghi" | "cua" | "ngay_nay" | "ngay_nay_ghi" | "cau_sach_xem" | "o_muc_tren" | "canh_tranh" | "the" | "the_ghi" | "the_thuan" | "the_cham" | "sao_than", string>;
}
/** Chữ quanh kết quả + trang kiến thức. */
export interface ChuKetQua { doiNgay: string; mucLuc: string; hay: string; luu: string; viec: string }
/** Đường dẫn của bản, dạng dữ liệu thuần (gửi được xuống trình duyệt). `ma` = mã kho lời ở engine ("zh-hant"). */
export interface BanGoc { ma: string; goc: string; cum: Record<string, { ten: string; dan: string; duong: string }> }
/** Toàn bộ chữ của một bản (máy chủ). */
export interface TuDien {
  kh: KhungBan; ngoac: [string, string];
  form: ChuForm; congCu: ChuCongCu[]; lich: ChuLichBan; /** BA-3. */ tarot: ChuTrangBan & { altHinh: string }; /** BA-4. */ kyMon: ChuKyMonBan; /** BA-5. */ kinhDich: ChuTrangBan & { altHinh: string }; /** BA-7. */ nhanTuong: ChuTrangBan & { altHinh: string }; /** BA-10. */ chiemTinh: ChuTrangBan & { altHinh: string }; /** BA-8. */ chiTay: ChuTrangBan & { altHinh: string }; /** BA-9. */ thanSo: ChuTrangBan & { altHinh: string }; /** BA-6. */ phongThuy: ChuTrangBan & { altHinh: string }; /** "{nam}" = năm engine chọn. */ namToi: ChuCongCu; kq: ChuKetQua;
  /** Chữ hình minh hoạ cạnh form (trước khi tải lớp chữ đầy đủ). */ phuCongCu: BanPhu["phu"];
  trangChu: {
    nhanTren: string; h1: string; quenNhan: string; quen: string[]; loiDan: string; chip: [string, string]; altHinh: string; /** Chữ trên vòng sao + bước nối. */ vong: [string, number]; tieuDeForm: string;
    soSanh: { nho: string; lon: string; moTa: string; cot: [string, string, string]; phu: [string, string]; huyHieu: string; hang: [string, string, string, 0 | 1][]; ket: string; chuGiai: string; co: string; khong: string; tuy: string };
    mon: { nho: string; lon: string; moTa: string; the: { kieu: string; href: string; ten: string; mo: string; en?: boolean }[]; nhanEn: string };
    cum: { nho: string; lon: string; moTa: string };
    cachLam: { nho: string; lon: string; buoc: [string, string][] }; hoiNho: string; hoiLon: string; hoi: HoiDap[]; rieng: [string, string];
  };
  trang: { /** Nhãn nút gửi trang cho bạn bè. */ chiaSe: string; /** Người mở link thẻ kết quả của bạn bè. */ nhanThe: { loi: string; nut: string }; trangChu: string; duongDan: string; hoiDap: string; hoiDapNho: string; traLoi: string; tiepTheo: string; xemHet: string; docTiepNho: string; ke: string; nguon: string; banBienTap: string; mienTru: string; bangSao: string; bangCung: string; };
}
