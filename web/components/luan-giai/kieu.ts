// LG-ĐS (docs/LUAN-GIAI-DOI-SONG.md mục 2.3) — kiểu dữ liệu báo cáo "đời sống" của Luận giải Tử vi. Chỉ là kiểu cho
// phần hiển thị; engine dựng mọi chữ và mã, web không tự tính.
import type { ThuatNgu } from "@/components/hoi/ThuatNgu";
import type { MoiXem } from "@/lib/sao-xem-truoc";

export type LoaiHop = "cot_loi" | "diem_manh" | "luu_y" | "loi_khuyen" | "thoi_diem";
export type Muc = "thuan" | "can_bang" | "can_chu_dong";

export interface HangLop {
  ma: "thanso" | "con_giap" | "phong_thuy" | "ngay_dep" | "tuvi" | "battu" | string;
  nhan: string;
  /** Dòng ngắn (vd "Tháng Tý xung tuổi Ngọ", "Tháng 11 âm lịch"). */
  tieu?: string;
  loi: string;
  /** Lớp con giáp / phong thuỷ: nghiêng thuận / nhắc chậm / bình (chỉ để tô chấm, không chấm điểm). */
  loai?: "thuan" | "luu_y" | "trung";
  /** Lớp Tử vi / Bát tự: mức đã chấm của tháng âm / tháng tiết. */
  muc?: Muc | null;
}

/** Đợt 2 (#405): một căn cứ theo sách của chương — engine dựng sẵn, web chỉ vẽ (không tách chuỗi). */
export interface CanCuSach {
  nguon: string; nguon_ngan: string; trang: string | null; ten: string; su_kien: string; loi: string;
}

export interface SachHop {
  ve: string; sach: string; loi: string; nhom: "A" | "B" | "C"; chu_de: string;
  han?: string; am?: string; tom_y?: boolean; viec?: string; khac?: string; cau_ket?: string;
}

export interface Hop {
  loai: LoaiHop;
  /** HC-2c: nói về hoàn cảnh khác điều người dùng tự khai — gập dưới "Ít liên quan tới bạn lúc này". */
  it_lien_quan?: boolean;
  /** Nhãn riêng thay nhãn mặc định của loại (vd "Điểm sáng" ở nhịp 3 tháng). */
  nhan?: string;
  tieu_de: string;
  noi_dung: string;
  can_cu?: string[];
  /** Mã kiểm chứng tất định (^[a-z0-9_.+-]{3,60}$) — có thì hiện dòng "Điều này có đúng với bạn?". */
  ma_mau?: string;
  /** NAM-2: báo cáo ghép nhiều nguồn (Thời gian tới) — phái của riêng hộp này, thắng phái của cả bài khi ghi phiếu. */
  phai?: string;
  ty_le_dung?: number;
  so_phieu?: number;
  /** Engine đã chuyển hộp này xuống "Vì sao nói vậy" — web không hiện hộp. */
  dang_xem_lai?: boolean;
  /** Trục 1: hộp này đã hiện đầy đủ ở "Điều quan trọng nhất" ("cot_loi") hoặc ở một chương trước (mã chương) → trong
   *  chương chỉ hiện một dòng tham chiếu (giữ mã kiểm chứng, không hỏi lại). */
  tham_chieu?: string;
  /** Hộp cot_loi: chương gốc + loại hộp gốc (dùng chung ma_mau với hộp gốc). */
  tu_chuong?: string; loai_goc?: LoaiHop;
  /** TG-V2 (Thời gian tới): các cách xem của MỘT tháng thành hàng — thần số · con giáp · phong thuỷ · ngày đẹp · Tử vi ·
   *  Bát tự. `noi_dung` khi có `lop` là câu "Tóm lại" ghép các lớp. */
  lop?: HangLop[];
  /** CD-3: các hàng là phần chính của hộp (ba lớp con người) → mở sẵn. */ lop_mo?: boolean;
  /** Hộp luu_y: hướng xử lý (thường đã nằm trong noi_dung). */
  huong_xu_ly?: string;
  /** Hộp thoi_diem: mức + khoảng thời gian (chữ) hoặc khoảng tuổi. */
  muc?: Muc; tu?: string; den?: string; loai_nhip?: string; dang_trong?: boolean | null; tu_tuoi?: number; den_tuoi?: number;
  /** VH-1 chương Vận hạn: năm của hộp (+ các năm cùng mẫu đã gộp). */
  nam?: number; nam_gop?: number[];
  /** CY-1: hộp "Năm nên chú ý {mảng} hơn" (+ SK-1 sức khoẻ) — các năm nêu trong hộp, mảng chú ý. Không mang mức. */
  cac_nam?: number[]; chu_y?: string[];
  /** Phong thuỷ Q1: dấu hiệu nhóm veto (xử lý trước, trần mức chương). Q5: việc nên làm theo chi phí. An toàn: lửa điện, nước… */
  veto?: boolean; viec?: { chi_phi: "khong_ton" | "it_tien" | "sua_chua"; lam: string }[]; an_toan?: string[];
  /** TV-YBS: ý Tử vi bổ sung gộp vào hộp đang có (cùng nội dung) — một câu + một việc; mã của hộp không đổi. */
  y_bo_sung?: { noi_dung: string; viec?: string };
  /** SX-D: câu sách xưa của đúng sao × cung × độ sáng lá số này (một bộ chọn với khối "Sách xưa ghi" của lá số, khuôn
   *  SX-C). Hiện trong "Vì sao nói vậy"; `khac` = sách nói khác lời của hộp — nói rõ khác ở đâu. Chỉ bản Việt. */
  sach?: SachHop[];
}

/** TV-YBS: khung gập "Góc nhìn khác" của một chương — 1–3 ý của một trường phái khác, mỗi ý có mã kiểm chứng + phái
 *  riêng (`phai`) để học dần "Đúng với mình". */
export interface GocNhinKhac {
  loai: "goc_nhin_khac"; tieu_de: string; ghi_chu: string;
  y: (Omit<Hop, "loai"> & { loai?: LoaiHop })[];
}
/** Phương án C (2026-11-30): một thẻ của khối "Các cách đọc" — một trường phái đọc cùng cung / cùng lá số, ghi rõ nguồn.
 *  Không mang mức; `so_voi_muc` cho biết thẻ cùng chiều / dặn kỹ hơn / nhẹ hơn mức chung của chương. */
export interface TheCachDoc {
  phai: string; nhan: string; phai_phieu: string; tieu_de: string; loi: string; nguon: string; trang?: string | null;
  huong?: "thuan" | "trung_tinh" | "can_chu_y" | null; so_voi_muc?: "cung_chieu" | "dan_ky_hon" | "nhe_hon" | null;
  ma_mau: string; hanh?: string[]; cung?: string;
  /** Tử vi Sách xưa: câu Toàn Thư (khuôn SX-C) — `cua_ban` = câu sách nói hai vế thì lá số ứng với vế nào.
   *  Bát tự: câu nguyên văn kèm sách. */
  sach?: Partial<SachHop> & { cua_ban?: string }; trich?: { han: string; sach: string; y?: string };
  /** Chế độ 2: nguyên văn sách hiện đại — engine CHỈ gửi khi sách có giấy phép hợp lệ (kho riêng ngoài repo). */
  nguyen_van?: { van_ban: string; trang?: string | null; giay_phep: string };
  /** Căn cứ của thẻ (thuật ngữ, số đo) — hiện trong "Vì sao nói vậy" nhỏ của thẻ. */
  can_cu?: string[];
  ty_le_dung?: number; so_phieu?: number; xem_lai?: boolean;
  /** Người xem đã bấm "chưa đúng" thẻ này — engine xếp cuối; chọn "Đọc trước" cũng không đưa lên. */
  chua_dung?: boolean;
  /** Trung Châu phái (借星安宮): cung không có chính tinh, mượn sao cung đối diện. */
  muon_sao?: boolean;
}
export interface CachDoc {
  /** Thẻ đầy đủ. Bài vừa tải chỉ mang phần tóm (`tai: true`) — thẻ tải khi mở khối qua /api/<mảng>/luan-giai/cach-doc;
   *  bài đã lưu mang sẵn thẻ (gộp lúc lưu). */
  the?: TheCachDoc[]; gap_nhau?: string | null;
  tai?: boolean; so_the?: number; phai?: string[];
  /** Tên các trường phái có thẻ (khối đóng vẫn cho biết bên trong có gì). */
  nhan?: string[];
  /** Số trường phái cùng nói một chiều (≥ 2) — dòng đầu bài. */
  cung_chieu?: number;
  /** Phần tóm: hướng của từng phái so với mức chương (mã phái → so_voi_muc) — khối đóng tô chip theo hướng. */
  chieu?: Record<string, "cung_chieu" | "dan_ky_hon" | "nhe_hon">;
  /** Bát tự: "cách chính" (BT-DC) → phái của thẻ đưa lên trước. */
  cach_phai?: Partial<Record<"cach_1" | "cach_2", string>>;
}
export const TEN_CHI_PHI: Record<"khong_ton" | "it_tien" | "sua_chua", string> = { khong_ton: "0 đồng", it_tien: "Ít tiền", sua_chua: "Sửa chữa" };

/** VH-1 — một cờ của năm (tập quán dân gian theo chi năm sinh, hoặc năm xung / hình chi ngày ở Bát tự). */
export interface CoNam { ma: string; nhan: string; y?: string; tranh?: string; lam?: string }
/** VH-1 — một năm trong dòng 10 năm (engine chấm, web chỉ vẽ). `muc_cach_*` chỉ có ở Bát tự (hai cách dụng thần). */
export interface NamVanHan {
  nam: number; tuoi: number; muc: Muc; nhan_muc: string; hien_tai: boolean; co: CoNam[]; mang: string | null;
  y: string; nen_tranh: string | null; nen_lam: string | null; can_cu: string[];
  muc_cach_1?: Muc; muc_cach_2?: Muc; hai_cach_khac?: boolean;
  /** MT-ĐS B3: sao hạn + hạn theo tục xếp theo tuổi (chỉ hiện, không đổi mức). */
  sao_han?: { sao: string; han: string | null } | null;
}
/** VH-1 Bát tự — 12 tháng tới theo tiết. */
export interface ThangToi { tu: string; den: string; muc: Muc; nhan_muc: string; hai_cach_khac: boolean; mang: string }

export interface MocDaiHan {
  tu_tuoi: number; den_tuoi: number; nam_tu: number; nam_den: number; cung: string;
  chu_de: string; muc: Muc; mot_cau: string; hien_tai: boolean;
  /** BT-ĐS: nhãn nhỏ thay "cung …" (vd "vận Ất Dậu") + mức theo từng cách đọc (dụng thần hai cách, không tự chọn). */
  nhan?: string; muc_cach_1?: Muc; muc_cach_2?: Muc; hai_cach_khac?: boolean;
  /** Bát tự: ngày bắt đầu / kết thúc vận theo ngày khởi vận thật (ISO) — "đang ở đây" engine đã tính theo ngày này. */
  tu_ngay?: string; den_ngay?: string;
}

/** BT-ĐS chương "Năng lượng": điểm 5 hành (đã tính ở engine) + hành mỗi cách gợi ý bù — web chỉ VẼ. */
export interface HanhBieuDo {
  hanh: string; diem: number; ty_le: number; nhom: string; trang_thai: "thieu" | "thua" | "vua"; cach_1: boolean; cach_2: boolean;
}
export interface BieuDoNguHanh { hanh: HanhBieuDo[]; nhat_chu: string }
export interface HaiCach {
  cach_1: { ten: string; hanh: string[] }; cach_2: { ten: string; hanh: string[]; ma?: string }; chon: null;
}
/** BT-ĐS chương "Con người bạn": sức tự thân (tỉ lệ trợ lực + hai ngưỡng của thang điểm công bố). */
export interface ThanDo { ti_le: number; vuong_tu: number; nhuoc_duoi: number; muc: "manh" | "yeu" | "can_bang"; nhan: string }

export interface HaiTraLoiBen { tra_loi: string; sac?: string | null; ma_mau?: string | null; phai: string }
export interface HaiTraLoiMuc { ma: string; cau: string; tu_chuong: string; lech?: "cung" | "gan" | "nguoc" | null; tuvi: HaiTraLoiBen; battu: HaiTraLoiBen }

export interface ChuongDoiSongMo {
  ma: string; tieu_de: string; khoa?: false;
  cau_hoi?: string; muc?: Muc; nhan_muc?: string; tom_tat?: string;
  hop?: Hop[]; doan: string[]; can_cu?: string[]; can_cu_sach?: CanCuSach[]; cau_tu_soi?: string;
  /** TR-4: lời kể (đoạn) đứng trước các hộp. */ doan_truoc?: boolean;
  /** EN-2 mục 5: lời theo tuổi + hoàn cảnh (dòng "Với bạn lúc này", ngoài danh sách hộp — không tranh trần 6 hộp). */
  loi_hoan_canh?: Hop;
  /** TV-YBS: khung gập "Góc nhìn khác" (ý riêng trường phái — tham khảo), ngoài danh sách hộp. */
  goc_nhin_khac?: GocNhinKhac;
  /** Phương án C: khối "Các cách đọc" (Tử vi: Sách xưa · Tổ hợp sao · Đường bay; Bát tự: cân sức · tháng sinh · theo mùa). */
  cach_doc?: CachDoc;
  van_ai?: string; che_do?: string; thuat_ngu?: ThuatNgu[];
  /** Chương sức khoẻ: câu "không thay lời bác sĩ". */
  mien_tru?: string;
  /** BT-ĐS: dữ liệu trực quan (chỉ có ở báo cáo Bát tự). */
  bieu_do?: BieuDoNguHanh; hai_cach?: HaiCach; than_do?: ThanDo;
  /** BT-ĐS: mức của chương theo từng cách lấy dụng thần (mức chương = gộp chặt hai cách). */
  hai_cach_muc?: { cach_1: Muc; cach_2: Muc };
  /** VH-1 chương "Vận hạn & điều nên tránh": dòng 10 năm (+ 12 tháng tới ở Bát tự). Nằm TRONG chương → khoá SAO-2 là mất. */
  dong_nam?: NamVanHan[]; thang_toi?: ThangToi[];
  /** EN-5.2 sao lưu năm đang xem (chương Vận hạn Tử vi) — đọc thêm, không đổi mức. */
  sao_luu?: SaoLuuNam;
  /** LH-1: lớp "Luận theo câu hỏi" (Tử vi, bản Việt) — nằm TRONG chương → khoá SAO-2 là mất. */
  luan_hoi?: LuanHoi;
  /** MASTER-2b (Chân dung tổng hợp): cùng một câu hỏi, câu trả lời thẳng của Tử vi và Bát tự đặt cạnh nhau — nằm TRONG chương. */
  hai_tra_loi?: HaiTraLoiMuc[];
  /** D1: một câu trả lời mẫu chép từ chương Công việc, đặt ở chương 1 (miễn phí). */
  cau_mau?: CauMau;
  /** MP-3b: chương 1 (miễn phí) chép thêm MỘT câu trả lời thẳng hợp điều người đọc tự khai. */
  cau_mau_khai?: CauMau;
  /** HC-2b: một câu hướng dẫn đọc chương theo hoàn cảnh người dùng tự khai (vd độc thân: "người ấy" là bạn đời sau này). */
  khung_khai?: string;
  /** HC-2 mục 5: chương 1 (miễn phí) chép MỘT dòng "Với bạn lúc này" theo điều người dùng tự khai. */
  hoan_canh_mau?: Hop & { tu_chuong: string; ten_chuong: string };
  /** NL-1 ý 4: mã kiểm chứng của câu tóm tắt chương (`….tom.hop.<mức>` dựng từ hộp · `….tom.kb.<mức>` câu KB cũ). */
  tom_kc?: { ma_mau: string; phai?: string };
  /** NL-1 ý 2 (chương 1): mảng mạnh nhất · mảng cần để tâm nhất — chỉ tên chương + mức + một tiêu đề hộp. */
  tuong_phan?: TuongPhan;
}

export interface TuongPhanMuc { ma: string; ten: string; muc: Muc; nhan_muc?: string; diem: string }
export interface TuongPhan { manh: TuongPhanMuc | null; can_tam: TuongPhanMuc | null; nhan_manh: string; nhan_tam: string }
export type CauMau = TraLoiThang & { tu_chuong: string; ten_chuong: string; con: number };
/** LH-1 — câu người ta hay hỏi + câu trả lời thẳng (engine dựng; web chỉ vẽ). */
export interface TraLoiThang {
  ma: string; cau: string; tra_loi: string; giai_thich: string; nhan: string; sac: Muc; can_cu: string[]; ma_mau: string;
  /** HC-2: một câu "với bạn" theo hoàn cảnh người dùng tự khai (không đổi câu trả lời). */
  voi_ban?: string;
  /** HC-2c: câu trả lời nói về hoàn cảnh khác điều tự khai — gập. */
  it_lien_quan?: boolean;
}
export interface NguoiQuanh {
  ma: string; ten: string; muc: Muc; nhan_muc: string; tu_chuong: string;
  chan_dung?: string; song_chung?: string; ban_voi_ho?: string[]; ho_voi_ban?: string[]; can_cu?: string[];
  /** Chương gốc chưa mở (SAO-2): chỉ còn tên + mức. */ khoa?: boolean;
}
export interface NamMang { nam: number; tuoi: number; muc: Muc; nhan_muc: string; y: string; hy: boolean; noi: boolean; hien_tai: boolean; can_cu: string[] }
export interface LaBanNghe {
  hanh: { hanh: string; nganh: string; cap: "chinh" | "phu" | "" }[]; noi_bat: string | null; cau: string; can_cu: string[];
  /** Bát tự: nhãn ba mức theo hai cách lấy dụng thần (không có → nhãn mặc định của khung). */
  nhan?: { chinh?: string; phu?: string; khong?: string };
}
export interface HoaGiai {
  phat_huy: string[]; can_sua: string[]; canh_bao: string[]; dan_gian: { loi: string; duong?: string }[]; ghi_chu_dan_gian: string;
  /** HC-2c: dòng hoá giải nói về hoàn cảnh khác điều tự khai — gập. */
  it_lien_quan?: string[];
}
export interface LuanHoi { tra_loi: TraLoiThang[]; nguoi: NguoiQuanh[]; hoa_giai: HoaGiai; dong_mang: NamMang[]; nghe?: LaBanNghe }
export interface SaoLuuNam {
  nam: number; can_chi: string; kep_loc: string; loi_chu_y: string;
  muc: { ma: string; ten: string; cac_cung: string[]; loi: string; nen_lam: string }[];
  /** DUYET-7: thế sao lưu gặp sao gốc theo Toàn Thư (engine cũ không có). */
  ket_hop?: { ma: string; loi: string; nen_lam: string; can_cu: string; sach: string; ma_mau: string }[];
}
export interface ChuongKhoa { ma: string; tieu_de: string; khoa: true; moi_xem: MoiXem }

export interface DiemHocThuatCoDien {
  nhan: string;
  noi_dung: string;
}

export interface SachCoDien {
  sach: string;
  ve?: string;
  nguyen_van?: string;
  y: string;
}

export interface KhuVucVan9CoDien {
  khu_vuc: string;
  ten_khu_vuc: string;
  cap_sao: string;
  loai_phep?: string;
  ten_phep: string;
  ngu_hanh_dieu_hoa: string;
  ung_dung: string;
}

export interface DoiChieuHaiPhaiCoDien {
  loai?: string;
  tieu_de?: string;
  goc_bat_trach: string;
  goc_huyen_khong?: string;
  goc_huyen_khong_van_9?: string;
  ma_dung_hoa?: string;
  cach_dung_hoa: string;
}

export interface UngDungCoDien {
  khoa?: boolean;
  ma: string;
  tieu_de: string;
  nguyen_tac_uu_tien: string;
  tom_tat_dung_than?: string;
  diem_hoc_thuat?: DiemHocThuatCoDien[];
  sach?: SachCoDien[];
  ghi_chu_so_do?: string;
  khu_vuc_van_9?: KhuVucVan9CoDien[];
  doi_chieu_hai_phai?: DoiChieuHaiPhaiCoDien;
}

export interface BaoCaoDoiSong {
  mo_dun: string;
  phien_ban: "doi_song_1";
  /** KC-1: phái ghi kèm phiếu kiểm chứng (nam_phai_viet · tu_binh · pitago · bat_trach_huyen_khong). */
  phai?: string;
  trang_thai: string;
  ket: string;
  dien_dat?: "ai" | "tron" | "mau" | "tra_loi";
  so_khoa?: number;
  cot_loi?: Hop[];
  thoi_gian_bieu?: MocDaiHan[];
  /** MT-ĐS B6: khung "Cần lưu ý ở từng mảng hay hỏi" (7 mảng; dòng của chương khoá SAO-2 chỉ còn tên + mức). */
  luu_y_mang?: LuuYMang[];
  /** UI-D2: khối "Năm … của bạn" đầu bài (mảng thuộc chương khoá SAO-2 chỉ còn tên). */
  nam_cua_ban?: NamCuaBan;
  /** CD-3 (Chân dung tổng hợp): câu chân dung + bản đồ sáu cặp nét đầu bài. */
  chan_dung_net?: import("@/components/chan-dung/ChanDungNet").ChanDungNetDL;
  /** LH-1: bản đồ người quanh bạn (người thuộc chương khoá SAO-2 chỉ còn tên + mức). */
  nguoi_quanh?: NguoiQuanh[];
  /** Chặng 1: gói Ứng dụng Ngũ hành & Điều hoà Vận 9 cho chế độ 'Học thuật Cổ điển & Ngũ hành' (< 3 KB, an toàn SAO-2). */
  ung_dung_co_dien?: UngDungCoDien;
  /** EN-2: không biết giờ sinh — một câu engine soạn, web hiện thành dải riêng đầu bài (không phụ thuộc bản AI). */
  gio_tam?: string;
  /** TUOI-16: ai đọc bài — "cha_me" khi người được xem chưa đủ 16 tuổi tròn (người lớn đọc hộ); `loi_vai_doc` là câu
   *  engine soạn, web hiện thành dải đầu bài. */
  vai_doc?: "ban_than" | "cha_me";
  loi_vai_doc?: string;
  chuong: (ChuongDoiSongMo | ChuongKhoa)[];
  phi?: { sao: number; ly_do: string; so_du?: number | null; khoa?: boolean; dang_nhap?: boolean; thuong_chao_mung?: number | null;
    /** SAO-V: chương bạn bè tặng. */ chuong_tang?: number; chuong_tang_ma?: string };
}

export interface NamCuaBan {
  nam: number; sap_toi?: boolean; con_ngay?: number; muc?: Muc; nhan_muc?: string;
  /** MP-3c: mùa Tết máy chủ mở trọn ba mảng cho mọi người. */ mua_tet?: boolean;
  mang: { chuong: string; ten: string; muc?: Muc; nhan_muc?: string; y?: string; viec?: string; khoa?: boolean;
    /** MP-3c: lời của mảng đã mở (mùa Tết) nhưng chương của mảng còn khoá → nút dẫn tới phần mở khoá. */ chuong_khoa?: boolean }[];
}

export interface LuuYMang {
  ma: string; ten: string; muc: Muc; nhan_muc: string; tu_chuong: string;
  luu_y?: string | null; viec?: string | null; ranh_gioi?: string | null; ma_mau?: string | null; can_cu?: string[];
  /** Chương gốc chưa mở (SAO-2): chỉ hiện tên + mức. */ khoa?: boolean;
}

export const NHAN_MUC: Record<Muc, string> = { thuan: "Thuận lợi", can_bang: "Cân bằng", can_chu_dong: "Cần lưu ý" };

/** Mọi mã kiểm chứng trong báo cáo (để xin tỉ lệ một lần cho cả bài). */
export function maMauBaoCao(bc: Pick<BaoCaoDoiSong, "cot_loi" | "chuong">): string[] {
  const ds = [...(bc.cot_loi ?? []), ...bc.chuong.flatMap((c) => (c.khoa ? []
    : [...(c.hop ?? []), ...(c.loi_hoan_canh ? [c.loi_hoan_canh] : []), ...(c.goc_nhin_khac?.y ?? []),
      ...(c.cach_doc?.the ?? []).map((t) => ({ ma_mau: t.ma_mau }) as Hop),
      ...(c.luan_hoi?.tra_loi ?? []).map((t) => ({ ma_mau: t.ma_mau }) as Hop),
      ...(c.hai_tra_loi ?? []).flatMap((r) => [r.tuvi, r.battu]).filter((b) => b.ma_mau).map((b) => ({ ma_mau: b.ma_mau }) as Hop),
      ...(c.cau_mau ? [{ ma_mau: c.cau_mau.ma_mau } as Hop] : []),
      ...(c.cau_mau_khai ? [{ ma_mau: c.cau_mau_khai.ma_mau } as Hop] : []),
      ...(c.sao_luu?.ket_hop ?? []).map((t) => ({ ma_mau: t.ma_mau }) as Hop)]))];
  return [...new Set(ds.filter((h) => !h.dang_xem_lai && h.ma_mau).map((h) => h.ma_mau!))].sort();
}

export function laBaoCaoDoiSong(x: unknown): x is BaoCaoDoiSong {
  return Boolean(x && typeof x === "object" && (x as { phien_ban?: unknown }).phien_ban === "doi_song_1"
    && Array.isArray((x as { chuong?: unknown }).chuong));
}
