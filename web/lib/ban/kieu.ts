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
  /** Lớp chữ phủ của từng bảng chữ: gd (giao-dien), bt (bat-tu), tv (tu-vi). */ phu: Partial<Record<"gd" | "bt" | "tv", Record<string, string>>>;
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
  gio: string; gioO: string; gioDs: string[]; phut: string; phutX: string; gioiTinh: string; nu: string; nam_: string; noi: string;
  chinhGio?: string; loiNgay: string; loiThieu: string; loiChung: string; dangTinh: string; dongY: string; riengTu: string; mon: string;
}
export interface NoiSinh { ma: string; ten: string }
export type MaMon = "tu-vi" | "bat-tu";
export interface HoiDap { hoi: string; dap: string }
/** Một trang công cụ. */
export interface ChuCongCu {
  mon: MaMon; duong: string; ten: string; dichVu: string; tieuDe: string; moTa: string; nhanTren: string; h1: string; loiDan: string; traLoi: string; altHinh: string;
  moi: { nhanTren: string; tieuDe: string; cauPhu: string; nhanTieuDe: string; nhan: string[]; minhHoa: string; tranAn: string; docTruoc: [string, string, string] };
  nut: string; cum: string[];
  gioiThieu: { nho: string; lon: string; doan: string[]; buoc: [string, string][] }; hoi: HoiDap[];
}
/** Chữ quanh kết quả (dùng ở trình duyệt). */
export interface ChuKetQua {
  doiNgay: string; mucLuc: string; muc: { tongQuan: string; baiDoc: string; laSo: string; van: string }; giaoDien: string; dem: string; giay: string;
  hay: string; luu: string; viec: string; thoiDiem: string; hoa: string; docThem: string; docChuong: string; moHet: string; thuGon: string; chuongX: string; cacChuong: string; tiep: string;
  baiDocNho: string; baiDocLon: string; cachTinh: string; laSoNho: string; laSoLon: string; laSoMoTa: string; tenLaSoTv?: string; dangTai: string;
  bt?: { nhatChu: string; nhatChuTre: string; phu: string; nguGiac: string; vong: string; ch: { con_nguoi: string; ngu_hanh: string; thap_than: string; dai_van: string; nam: string }; hanhNhieu: string; /** Dòng việc bù hành: {hanh} {tu} {loi}. */ viecMau: string; canBu: string; tru: string; cauTinh: string };
  tv?: { menh: string; menhTre: string; muonMenh: string; bamCung: string; hanTieuDe: string; phuTinh: string; daiHanCung: string; ch: { ma: string; ten: string; cung: string[] }[]; chNam: string; cauTinh: string };
}
/** Đường dẫn của bản, dạng dữ liệu thuần (gửi được xuống trình duyệt). `ma` = mã kho lời ở engine ("zh-hant"). */
export interface BanGoc { ma: string; goc: string; cum: Record<string, { ten: string; dan: string; duong: string }> }
/** Toàn bộ chữ của một bản (máy chủ). */
export interface TuDien {
  kh: KhungBan; ngoac: [string, string];
  form: ChuForm; congCu: ChuCongCu[]; kq: ChuKetQua;
  /** Lớp chữ phủ chỉ trang công cụ cần (gửi kèm trang đó, không theo mọi trang). */ phuCongCu: BanPhu["phu"];
  trangChu: {
    nhanTren: string; h1: string; quenNhan: string; quen: string[]; loiDan: string; chip: [string, string]; altHinh: string; /** Chữ trên vòng sao + bước nối. */ vong: [string, number]; tieuDeForm: string;
    soSanh: { nho: string; lon: string; moTa: string; cot: [string, string, string]; phu: [string, string]; huyHieu: string; hang: [string, string, string, 0 | 1][]; ket: string; chuGiai: string; co: string; khong: string; tuy: string };
    mon: { nho: string; lon: string; moTa: string; the: { kieu: string; href: string; ten: string; mo: string; en?: boolean }[]; nhanEn: string };
    cum: { nho: string; lon: string; moTa: string };
    cachLam: { nho: string; lon: string; buoc: [string, string][] }; hoiNho: string; hoiLon: string; hoi: HoiDap[]; rieng: [string, string];
  };
  trang: { trangChu: string; duongDan: string; hoiDap: string; hoiDapNho: string; traLoi: string; tiepTheo: string; xemHet: string; docTiepNho: string; ke: string; nguon: string; banBienTap: string; mienTru: string; bangSao: string; bangCung: string; };
}
