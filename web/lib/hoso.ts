"use client";
// Hồ sơ bản thân (Metaphysics ID) — lưu TRÊN MÁY người dùng (localStorage), nhập một lần dùng mọi mảng.
// Không gửi lên server ngoài lúc gọi engine tính. Đồng bộ tài khoản là tuỳ chọn (UI-4).
// Xem docs/THIET-KE-UI.md §8.
import { useSyncExternalStore } from "react";
import { z } from "zod";
import { tenGoiTu } from "./ten-chao";
import { coChuCai } from "./chu-cai";
import { datCoTam, laHoSoTam } from "./ho-so-tam";

export const KHOA_HO_SO = "hbt.hoso.v1";

export const HoSo = z.object({
  v: z.literal(1),
  ho_ten: z.string().trim().min(1).max(80),
  ten_khac: z.string().trim().max(80).optional(),
  ten_latinh: z.string().trim().max(80).optional(),   // BA-9: tên viết bằng chữ cái (ba bản Hán / Hàn), chỉ trên máy
  ngay: z.number().int().min(1).max(31),
  thang: z.number().int().min(1).max(12),
  nam: z.number().int().min(1900).max(2100),
  gio: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  gioi_tinh: z.enum(["nam", "nu"]).optional(),
  vung: z.enum(["north", "south"]).optional(),
  /** Mã tỉnh nơi sinh (engine /v1/dia-ly/tinh) hoặc "nuoc_ngoai". Cần cho Tử vi, Bát tự. */
  noi_sinh: z.string().regex(/^[a-z0-9_-]{2,40}$/).optional(),
  /** Chỉ khi sinh ở nước ngoài: đồng hồ nơi sinh lúc đó đang là giờ mùa hè. */
  gio_mua_he: z.boolean().optional(),
  /** EN-6 BI-3: múi giờ CHUẨN nơi sinh (UTC±, không tính giờ mùa hè) — chỉ khi sinh ở nước ngoài. */
  utc_noi_sinh: z.number().min(-12).max(14).multipleOf(0.25).optional(),
  /** QTE-2 giai đoạn 0: mã thành phố ("us-san_jose", GET /api/dia-ly/mui-gio) hoặc mã vùng IANA ("America/Los_Angeles") —
   *  chỉ khi sinh ở nước ngoài; engine tự suy múi giờ chuẩn + giờ mùa hè đúng ngày giờ sinh, thắng hai ô khai tay. Chỉ lưu trên
   *  máy (cột tài khoản chờ migration). */
  mui_gio: z.string().regex(/^[A-Za-z][A-Za-z0-9_+\-\/]{1,63}$/).optional(),
  /** TV-V2: "unknown" = không biết giờ → `gio` là giờ đại diện 12:00 chỉ để an tạm lá số; Tử vi mở khối định giờ 12 canh. */
  do_tin_gio: z.enum(["exact", "approx", "unknown"]).optional(),
  /** EN-2 mục 5: tình trạng NGƯỜI DÙNG TỰ CHỌN (không suy đoán) — chỉ để chọn lời ở chương tình yêu / gia đình. CHỈ lưu
   *  trên máy (không đồng bộ tài khoản, engine không lưu); bỏ chọn = xoá trường. Chỉ hỏi người từ 16 tuổi (TUOI-16). */
  tinh_trang: z.enum(["doc_than", "hen_ho", "ket_hon", "ly_hon", "goa", "tung_ket_hon", "co_doi"]).optional(),
  /** HC-2 (2026-12-03): con cái + công việc hiện tại NGƯỜI DÙNG TỰ KHAI — cùng luật với tình trạng: chỉ trên máy, chỉ người từ
   *  16 tuổi, chỉ gửi kèm luận giải toàn bộ (`kemTinhTrang`). "co_doi", "tung_ket_hon" của tình trạng là giá trị cũ, giữ để đọc được máy đã lưu. */
  con_cai: z.enum(["chua_co", "con_nho", "con_lon"]).optional(),
  cong_viec: z.enum(["di_hoc", "lam_cong", "kinh_doanh", "tim_viec", "nghi_huu"]).optional(),
  /** UI-6: chỉ bù kinh độ nơi sinh (thói quen lập 사주 ở Hàn; form bản /ko). */ chinh_kinh_do: z.boolean().optional(),
  /** Người dùng nhập theo lịch nào; ngày/tháng/năm ở trên LUÔN là dương lịch (engine đổi). */
  lich_nhap: z.enum(["duong", "am"]).optional(),
  /** TP-LICH: ngày âm nhập theo âm lịch Việt Nam (mặc định) hay Trung Quốc (sổ tử vi / lịch Trung Quốc). */
  lich_am: z.enum(["viet", "trung", "han"]).optional(),
  /** Ngày âm tương ứng (engine trả về) — để người dùng đối chiếu giấy tờ. */
  am: z.object({ ngay: z.number().int(), thang: z.number().int(), nam: z.number().int(), nhuan: z.boolean() }).optional(),
  tao_luc: z.string(),
});
export type HoSo = z.infer<typeof HoSo>;

const nghe = new Set<() => void>();
let daDoc = false;
let hienTai: HoSo | null = null;

function doc(): HoSo | null {
  if (typeof window === "undefined") return null;
  if (!daDoc) {
    daDoc = true;
    try {
      const raw = window.localStorage.getItem(KHOA_HO_SO);
      const kq = raw ? HoSo.safeParse(JSON.parse(raw)) : null;
      hienTai = kq?.success ? kq.data : null;
    } catch {
      hienTai = null;
    }
  }
  return hienTai;
}

function bao() {
  nghe.forEach((f) => f());
}

/** Tên để hiện; hồ sơ tạm không hỏi tên → undefined (nơi gọi dùng câu không tên). */
export const tenThat = (h: Pick<HoSo, "ho_ten"> | null | undefined) => (h && !laHoSoTam() ? h.ho_ten : undefined);
/** UI-6: hồ sơ CHỈ trong bộ nhớ của trang (bản /ko, /zh-* không lưu ngày sinh trên máy) — mọi khối đọc `useHoSo()` chạy như thường, tải lại là mất. */
export function datHoSoTam(h: Omit<HoSo, "v" | "tao_luc"> | null): void {
  hienTai = h && HoSo.parse({ ...h, v: 1, tao_luc: new Date().toISOString() });
  daDoc = true;
  datCoTam(h !== null);
  bao();
}

export function luuHoSo(h: Omit<HoSo, "v" | "tao_luc"> & { tao_luc?: string }): HoSo {
  const cu = doc();      // lưu lại hồ sơ cùng tên (sửa giờ, nơi sinh…): giữ tên chữ cái đã khai
  const moi = HoSo.parse({ ...(cu?.ten_latinh && cu.ho_ten === h.ho_ten ? { ten_latinh: cu.ten_latinh } : {}), ...h, v: 1, tao_luc: h.tao_luc ?? new Date().toISOString() });
  hienTai = moi;
  daDoc = true;
  if (laHoSoTam()) { bao(); return moi; }
  try {
    window.localStorage.setItem(KHOA_HO_SO, JSON.stringify(moi));
  } catch {
    /* chế độ riêng tư chặn storage: vẫn dùng được trong phiên */
  }
  bao();
  return moi;
}

export function capNhatHoSo(them: Partial<Omit<HoSo, "v" | "tao_luc">>): HoSo | null {
  const cu = doc();
  if (!cu) return null;
  return luuHoSo({ ...cu, ...them });
}

/** Khoá localStorage gắn với MỘT hồ sơ (chuỗi máy, lá bài, hẹn, huy hiệu máy, tổng kết đã đóng, mảng đã xem, nhật ký ghé) —
 *  xoá hồ sơ thì xoá theo, để người khác dùng cùng máy không thừa kế dấu mốc của người trước (KV-THANG). */
export const KHOA_THEO_HO_SO = ["hbt.hom_nay", "hbt.la_bai.v1", "hbt.ba_la.v1", "hbt.hen.v1", "hbt.huy_hieu_may.v1", "hbt.huy_hieu_da_bao.v1",
  "hbt.tong_ket_dong.v1", "hbt.mang_da_xem.v1", "hbt.nhat_ky.v1", "hbt.ngoai_tuyen.v1",
  // Dấu vết khác gắn với người dùng hồ sơ này: ý định hôm nay, đối chiếu cách Bát tự, hộp chờ kiểm chứng sau, phiếu phái,
  // lần ghé Bản thân, nhắc chuỗi đã đóng.
  "hbt.hom_nay_y_dinh", "hbt.battu.doi_chieu.v1", "hbt.tuvi.nhin_lai.v1", "hbt.kc_sau.v1", "hbt.thanso_phieu", "hbt.ban_than_lan_ghe", "hbt.chuoi_do",
  // ANH-1/ANH-2: thoả thuận gửi ảnh cho AI + thoả thuận đo điểm mốc (lib/dong-y-anh-mat) — thu hồi đồng ý chung thì rút luôn.
  "hbt.dong_y_anh_mat.v1", "hbt.dong_y_do_mat.v1",
  // CT-2: thoả thuận đo bàn tay trên ảnh (ct3) + mã lựa chọn chỉ tay (vân, cung) của người này.
  "hbt.dong_y_chi_tay.v1", "hbt.chi_tay.v1",
  // DC-MB: hồ sơ cửa hàng (loại hình, độ hướng mặt tiền, năm xây) của chủ cơ sở ở tab Mặt bằng & Khai trương (lib/mat-bang).
  "hbt.mat_bang.v1",
  // CN-BV: sáu điều đi xem tận nơi đã tích, riêng từng mặt bằng (lib/loan-dau).
  "hbt.loan_dau.v1"] as const;

/** NT-1: lá số người thân trên máy (lib/nguoi-than) — khoá đặt ở đây để `xoaHoSo()` xoá theo mà không nhập vòng. */
export const KHOA_NGUOI_THAN = "hbt.nguoi_than.v1";
/** Sự kiện cùng tab báo kho người thân đọc lại (storage event chỉ bắn ở tab khác). */
export const SU_KIEN_NGUOI_THAN = "hbt-nguoi-than";
/** GD-1: hồ sơ gia đình trên máy (lib/gia-dinh) — xoá cùng hồ sơ; báo đọc lại bằng chính SU_KIEN_NGUOI_THAN. */
export const KHOA_GIA_DINH = "hbt.gia_dinh.v1";
/** Sổ nháp đối tác & mặt bằng (/co-van-kinh-doanh, lib/ma-hoa-ban-co) — có ngày sinh người khác, xoá cùng hồ sơ. */
export const KHOA_SO_NHAP_KINH_DOANH = "hbt.ban_co_kinh_doanh.e2ee.v1";

export function xoaHoSo(): void {
  hienTai = null;
  daDoc = true;
  try {
    window.localStorage.removeItem(KHOA_HO_SO);
    for (const k of KHOA_THEO_HO_SO) window.localStorage.removeItem(k);
    // NT-1: xoá hồ sơ (kể cả thu hồi đồng ý ở "Dữ liệu của tôi") xoá luôn lá số người thân đã lưu trên máy.
    window.localStorage.removeItem(KHOA_NGUOI_THAN);
    window.localStorage.removeItem(KHOA_GIA_DINH);
    window.localStorage.removeItem(KHOA_SO_NHAP_KINH_DOANH);
    window.localStorage.removeItem("kd-da-hoi");      // câu đã hỏi quẻ (Kinh Dịch nhớ để không gieo lại trong ngày)
  } catch {
    /* bỏ qua */
  }
  try { window.dispatchEvent(new Event(SU_KIEN_NGUOI_THAN)); } catch { /* bỏ qua */ }
  bao();
}

function dangKy(f: () => void) {
  nghe.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KHOA_HO_SO) {
      daDoc = false;
      f();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    nghe.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

/** `undefined` = chưa đọc xong (đang hydrate) · `null` = chưa có hồ sơ. */
export function useHoSo(): HoSo | null | undefined {
  return useSyncExternalStore(dangKy, doc, () => undefined);
}

export function ngaySinhIso(h: Pick<HoSo, "ngay" | "thang" | "nam">): string {
  return `${h.nam}-${String(h.thang).padStart(2, "0")}-${String(h.ngay).padStart(2, "0")}`;
}

export function hoTenList(h: Pick<HoSo, "ho_ten" | "ten_khac" | "ten_latinh">): string[] {
  if (h.ten_latinh && !coChuCai(h.ho_ten)) return [h.ten_latinh];
  return h.ten_khac ? [h.ho_ten, h.ten_khac] : [h.ho_ten];
}

/** Tên gọi hằng ngày theo CÁCH VIẾT TÊN (Việt: tiếng cuối; phương Tây: tiếng đầu) — cùng luật ở cả hai ngôn ngữ và engine. */
export function tenGoi(h: Pick<HoSo, "ho_ten">): string {
  return tenGoiTu(h.ho_ten);
}

export { tenChao } from "./ten-chao";

/** EN-ALL: tên gọi ở bản Anh. Tên thường gọi (`ten_khac`) có thì dùng luôn. */
export function tenGoiEn(h: Pick<HoSo, "ho_ten" | "ten_khac">): string {
  return h.ten_khac?.trim() || tenGoi(h);
}

/** Ngày có tồn tại không (31/2 → false). Kiểm tra định dạng, không phải tính toán huyền học. */
export function ngayHopLe(ngay: number, thang: number, nam: number): boolean {
  const d = new Date(Date.UTC(nam, thang - 1, ngay));
  return d.getUTCFullYear() === nam && d.getUTCMonth() === thang - 1 && d.getUTCDate() === ngay;
}

export const NUOC_NGOAI = "nuoc_ngoai";

/** Đầu vào lá số (Tử vi / Bát tự) từ hồ sơ — null nếu thiếu giờ sinh, giới tính hoặc nơi sinh. */
export function laSoTuHoSo(h: HoSo | null | undefined): {
  birth_date: string; birth_time: string; gender: "nam" | "nu"; noi_sinh: string;
  vung?: "north" | "south"; gio_mua_he?: boolean; utc_noi_sinh?: number; mui_gio?: string; do_tin_gio?: "exact" | "approx" | "unknown"; chinh_kinh_do?: boolean;
} | null {
  if (!h?.gio || !h.gioi_tinh || !h.noi_sinh) return null;
  const nuocNgoai = h.noi_sinh === NUOC_NGOAI;
  return {
    birth_date: ngaySinhIso(h), birth_time: h.gio, gender: h.gioi_tinh, noi_sinh: h.noi_sinh,
    // Vùng chỉ còn cần cho tỉnh vắt ngang vĩ tuyến 17 (Quảng Trị) sinh trước 1975 — engine tự suy từ tỉnh.
    ...(!nuocNgoai && h.vung && ngaySinhIso(h) < "1975-06-13" ? { vung: h.vung } : {}),
    ...(nuocNgoai && h.gio_mua_he ? { gio_mua_he: true } : {}),
    ...(nuocNgoai && typeof h.utc_noi_sinh === "number" ? { utc_noi_sinh: h.utc_noi_sinh } : {}),
    ...(nuocNgoai && h.mui_gio ? { mui_gio: h.mui_gio } : {}),
    ...(h.do_tin_gio ? { do_tin_gio: h.do_tin_gio } : {}),
    ...(h.chinh_kinh_do ? { chinh_kinh_do: true } : {}),
  };
}

/** TV-V2: giờ đại diện khi người dùng chọn "Không biết giờ" (giữa giờ Ngọ) — chỉ để an tạm, luôn gắn do_tin_gio=unknown. */
export const GIO_DAI_DIEN_KHONG_BIET = "12:00";

/** Giờ sinh để HIỂN THỊ — không biết giờ thì không hiện giờ đại diện như thể là giờ thật. */
export function gioHienThi(h: Pick<HoSo, "gio" | "do_tin_gio"> | null | undefined): string | undefined {
  return h?.do_tin_gio === "unknown" ? undefined : h?.gio;
}

/** "14/9 (nhuận) Mậu Thìn" — chỉ định dạng dữ liệu engine đã trả. */
export function moTaAm(am: NonNullable<HoSo["am"]>, canChi?: string): string {
  return `${am.ngay}/${am.thang}${am.nhuan ? " nhuận" : ""}/${am.nam}${canChi ? ` (${canChi})` : ""}`;
}

/** EN-2 mục 5 + HC-2d/2e: điều tự khai CHỈ gửi kèm luận giải toàn bộ Tử vi / Bát tự, hỏi đáp Tử vi / Bát tự (lá số của
 *  chính người dùng, không phải người thân), bài đọc Thời gian tới, Chân dung tổng hợp và (SAT-BAN) bản đồ, đường bay, nhịp 3 tháng, nhìn lại, 90 ngày — review T3: không gắn vào `laSoTuHoSo` (lá số, vận hạn, lưu
 *  nguyệt không cần, không gửi thừa dữ liệu cá nhân). */
export function kemTinhTrang<T extends object>(laSo: T | null, h: HoSo | null | undefined): T | null {
  if (!laSo || !h) return laSo;
  const khai = khaiHoanCanh(h);
  return Object.keys(khai).length ? { ...laSo, ...khai } : laSo;
}

/** HC-2: các trường hoàn cảnh người dùng tự khai (tình trạng · con cái · công việc) — bỏ trường trống. */
export const TRUONG_HOAN_CANH = ["tinh_trang", "con_cai", "cong_viec"] as const;
export function khaiHoanCanh(h: Pick<HoSo, "tinh_trang" | "con_cai" | "cong_viec"> | null | undefined):
  Partial<Pick<HoSo, "tinh_trang" | "con_cai" | "cong_viec">> {
  if (!h) return {};
  return {
    ...(h.tinh_trang ? { tinh_trang: h.tinh_trang } : {}),
    ...(h.con_cai ? { con_cai: h.con_cai } : {}),
    ...(h.cong_viec ? { cong_viec: h.cong_viec } : {}),
  };
}
