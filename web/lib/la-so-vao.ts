// Đầu vào lá số (Tử vi / Bát tự) dùng chung cho các route proxy — validate, KHÔNG tính gì.
// Nơi sinh: mã tỉnh (gợi ý: /api/dia-ly/tim) hoặc "nuoc_ngoai" (giờ địa phương, engine xử lý).
import { z } from "zod";

export const LaSoVao = z.object({
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birth_time: z.string().regex(/^\d{2}:\d{2}$/),
  gender: z.enum(["nam", "nu"]),
  vung: z.enum(["north", "south"]).optional(),
  noi_sinh: z.string().regex(/^[a-z0-9_-]{2,40}$/).optional(),
  gio_mua_he: z.boolean().optional(),
  /** EN-6 BI-3: múi giờ chuẩn nơi sinh (chỉ khi sinh ở nước ngoài) — Bát tự so mốc tiết khí. */
  utc_noi_sinh: z.number().min(-12).max(14).multipleOf(0.25).optional(),
  /** QTE-2: mã thành phố / mã vùng IANA nơi sinh (chỉ nước ngoài) — engine tự suy múi giờ + giờ mùa hè. */
  mui_gio: z.string().regex(/^[A-Za-z][A-Za-z0-9_+\-\/]{1,63}$/).optional(),
  do_tin_gio: z.enum(["exact", "approx", "unknown"]).optional(),
  /** TV-PHAI — chỉ Tử vi: vị trí Hoả/Linh (lối Việt / Trung Châu), nửa sau tháng nhuận (tháng sau / như tháng chính). */
  hoa_linh: z.enum(["viet", "trung"]).optional(),
  thang_nhuan: z.enum(["thang_sau", "thang_chinh", "ca_thang_sau"]).optional(),
  /** "han": âm lịch Hàn Quốc (UTC+9), bản /ko. */ lich: z.enum(["viet", "trung", "han"]).optional(),
  /** TV-LN — phái tính lưu nguyệt (tháng hạn), chỉ Tử vi. */
  luu_nguyet: z.enum(["dau_quan_thai_tue", "dau_quan_tieu_han", "tieu_han", "luu_nien", "dia_chi_thang"]).optional(),
  /** TP-LICH — chỉ Bát tự: sinh 23:xx giữ trụ ngày hôm đó (dạ Tý) hay đổi ngày lúc 23:00. */
  gio_ty: z.enum(["da_ty", "sang_ngay"]).optional(),
  /** EN-2 mục 5 — tình trạng người dùng tự chọn; chỉ báo cáo đời sống đọc để chọn lời, không lưu. */
  tinh_trang: z.enum(["doc_than", "hen_ho", "ket_hon", "ly_hon", "goa", "tung_ket_hon", "co_doi"]).optional(),
  /** HC-2 — con cái + công việc hiện tại tự khai; như tình trạng: chỉ báo cáo đời sống đọc, không lưu. */
  con_cai: z.enum(["chua_co", "con_nho", "con_lon"]).optional(),
  cong_viec: z.enum(["di_hoc", "lam_cong", "kinh_doanh", "tim_viec", "nghi_huu"]).optional(),
  /** HTT-1 — giờ sinh theo đồng hồ (mặc định) hay giờ mặt trời thực tại kinh độ nơi sinh (Tử vi + Bát tự, khung Trường phái). */
  gio_sinh: z.enum(["dong_ho", "mat_troi"]).optional(),
  /** UI-6 — chỉ bù kinh độ nơi sinh, không phương trình thời gian (bản /ko). */ chinh_kinh_do: z.boolean().optional(),
  /** HTT-2 H1 — Bát tự: điều hậu theo mùa thực nơi sinh (chỉ có tác dụng khi nơi sinh ngoài chí tuyến Nam). */
  dieu_hau: z.enum(["bac_ban_cau", "noi_sinh"]).optional(),
}).strict();
