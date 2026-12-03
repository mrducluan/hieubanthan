// CN-BV — kiểu dữ liệu Cẩm nang 5 trụ (đầu ra engine `/v1/doanh-chu/cam-nang-kinh-doanh`). Web chỉ vẽ, không tự tính.

export type MucMb = "thuan" | "can_bang" | "can_chu_y";

/** Lớp `.chip-muc` của site dùng mã `can_chu_dong` cho mức cần lưu ý. */
export function maChip(m: MucMb | null | undefined): string | undefined {
  if (!m) return undefined;
  return m === "can_chu_y" ? "can_chu_dong" : m;
}

/** Mức cung Tử vi (`cham_cung`) — cùng thang báo cáo đời sống. */
export type MucCung = "thuan" | "can_bang" | "can_chu_dong";
export const NHAN_MUC_CUNG: Record<MucCung, string> = { thuan: "Thuận lợi", can_bang: "Cân bằng", can_chu_dong: "Cần lưu ý" };

export const NHAN_MUC_MB: Record<MucMb, string> = { thuan: "Thuận lợi", can_bang: "Cân bằng", can_chu_y: "Cần lưu ý" };

export interface OSoDo {
  hang?: number;
  cot?: number;
  x?: [number, number];
  y?: [number, number];
  phuong_ma: string;
  phuong: string;
  sao_son: number | null;
  sao_huong: number | null;
  trang_thai_huong: "vuong" | "sinh" | "thoai" | "suy" | "tu" | null;
  sao_nam: number;
  du_nien: string | null;
  hop_menh: boolean | null;
  khu: string[];
  cua: boolean;
  thanh_mon?: boolean;
  muc: MucMb;
}

export interface KhuVuc {
  ma: string;
  ten: string;
  phuong_goi_y: string;
  phuong_ma?: string;
  muc?: MucMb;
  vi_tri_m?: string;
  can_cu: string;
  thuan_loi: string;
  nen_chu_y: string;
}

export interface MatBangKq {
  thu_tu: number;
  ten_diem: string;
  loai_hinh: { ma: string; ten: string };
  do_huong: number;
  phuong_huong: string;
  nam_xay: number | null;
  cuc_ten: string | null;
  canh_bao_kiem_huong: string | null;
  canh_bao_ma?: "khong_vong" | "kiem_huong" | null;
  van?: number | null;
  van_hien_tai?: number;
  tong_quan: string;
  van_doi?: string | null;
  khong_ro_nam_xay?: string | null;
  thanh_mon_quyet: { co_thanh_mon: boolean; phuong_thanh_mon: string | null; luan_giai: string } | null;
  so_do?: OSoDo[];
  khung?: { rong: number; sau: number } | null;
  mat_phu?: MatPhu | null;
  nam_xem?: number;
  doi_nam?: { nam_nay: number; nam_toi: number; lap_xuan: string; con_ngay: number; giu_yen_toi: { sao: number; phuong: string }[]; cua_trong_khu_toi: boolean; loi: string } | null;
  danh_sach_khu_vuc: KhuVuc[];
}

export interface MatPhu {
  ben: "trai" | "phai";
  co_cua: boolean;
  phuong_mat_phu: string;
  du_nien: string;
  hop_menh: boolean;
  doan: { thu_tu: number; vi_tri: string; phuong: string; phuong_ma: string; thanh_mon: boolean; du_nien: string | null; hop_menh: boolean | null; muc: MucMb }[];
  doan_goi_y: number | null;
  loi: string;
  ghi_chu: string[];
}

export interface BangSoSanh {
  tieu_chi: { ma: string; ten: string }[];
  mat_bang: string[];
  o: { muc: MucMb | null; chu: string }[][];
  ghi_chu: string;
}

export interface NgayKt {
  ngay: string;
  am: string;
  can_chi: string;
  truc?: string;
  quan_he_tuoi?: string | null;
  diem_cong?: string[];
  ky_dan_gian?: string[];
  luu_y_ngay?: string[];
  gio_ky_mon?: { khung: string; chi: string; phuong: string; hop_menh?: boolean }[];
}

export interface KetQuaCamNang {
  bac_phan_tich: 1 | 2 | 3;
  mo_rong_thi_truong: {
    ten_mui_nhon: string;
    thuat_ngu_mui_nhon?: string | null;
    chien_luoc_cot_loi: string;
    rui_ro_can_giu: string;
    nganh_nghe_bo_tro_van_9: string;
    nhan_nganh?: string;
    hanh_it?: string;
    ngu_hanh?: { ma: string; hanh: string; diem: number }[];
    goc_nhin_thien_di: string;
    muc_thien_di?: MucCung | null;
  };
  chon_dia_diem_cua_hang: {
    menh_quai_chu: string;
    huong_hop_menh_chu: string[];
    so_sanh_mat_bang: MatBangKq[];
    bang_so_sanh?: BangSoSanh | null;
    checklist_loan_dau_6_diem: string[];
    loan_dau?: { ma: string; cau: string; vi_sao: string }[];
  };
  phoi_hop_nhan_su: { manh_ghep_vai_tro_can_bu: string[]; cach_giao_quyen_theo_no_boc: string; ranh_gioi_phap_ly: string; muc_no_boc?: MucCung | null };
  bo_tri_van_phong_chu: { nhat_chu: string; co_gio: boolean; nguyen_tac_4_diem: string[] };
  bo_tri_cua_hang_buon_ban: { nguyen_tac_quay_thu_ngan_va_cua: string[]; chien_luoc_mat_bang_dien_trach: string; muc_dien_trach?: MucCung | null };
  ngay_khai_truong?: NgayKt[];
  ngay_cach_chon?: string | null;
}

export const TEN_KHU: Record<string, string> = {
  thu_ngan: "Quầy thu ngân",
  giam_doc: "Chỗ ngồi của chủ",
  cua_chinh: "Cửa chính",
  phong_hop: "Bàn tiếp khách",
  khu_tinh: "Giữ yên năm nay",
};
