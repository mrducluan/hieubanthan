// GD-FORM (2026-12-07) — form "Thêm người nhà" chỉ còn MỘT chỗ nhập ngày sinh (Ngày · Tháng · Năm, chọn lịch dương / âm),
// thay cặp ô "Năm sinh" + ô ngày của trình duyệt (gõ ngày khác năm thì ngày bị bỏ âm thầm; máy hiện mm/dd). Hàm thuần —
// chỉ kiểm định dạng; đổi âm → dương vẫn do engine (`/api/lich/doi`), web không tính lịch.

export type Lich = "duong" | "am";
export type NgaySinhDoc =
  | { ok: true; chiNam: true; nam: number }
  | { ok: true; chiNam: false; lich: Lich; ngay: number; thang: number; nam: number }
  | { ok: false; loi: "thieu_nam" | "nam_sai" | "thieu_ngay_thang" | "ngay_sai" | "tuong_lai" };

const so = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v.trim()) : NaN);

/** Đọc ba ô. Để trống cả ngày và tháng = chỉ nhớ năm (năm hiểu là năm âm lịch — năm con giáp). `homNay` = "YYYY-MM-DD". */
export function docNgaySinh(o: { lich: Lich; ngay: string; thang: string; nam: string; homNay: string }): NgaySinhDoc {
  const nam = so(o.nam);
  const namNay = Number(o.homNay.slice(0, 4));
  if (!o.nam.trim()) return { ok: false, loi: "thieu_nam" };
  if (!Number.isInteger(nam) || o.nam.trim().length !== 4 || nam < 1901 || nam > namNay) return { ok: false, loi: "nam_sai" };
  const coNgay = o.ngay.trim() !== "", coThang = o.thang.trim() !== "";
  if (!coNgay && !coThang) return { ok: true, chiNam: true, nam };
  if (!coNgay || !coThang) return { ok: false, loi: "thieu_ngay_thang" };
  const ngay = so(o.ngay), thang = so(o.thang);
  if (!Number.isInteger(ngay) || !Number.isInteger(thang) || thang < 1 || thang > 12 || ngay < 1) return { ok: false, loi: "ngay_sai" };
  if (o.lich === "am") {
    if (ngay > 30) return { ok: false, loi: "ngay_sai" };
  } else {
    const d = new Date(Date.UTC(nam, thang - 1, ngay));
    if (d.getUTCFullYear() !== nam || d.getUTCMonth() !== thang - 1 || d.getUTCDate() !== ngay) return { ok: false, loi: "ngay_sai" };
    if (isoNgay(nam, thang, ngay) > o.homNay) return { ok: false, loi: "tuong_lai" };
  }
  return { ok: true, chiNam: false, lich: o.lich, ngay, thang, nam };
}

export const isoNgay = (nam: number, thang: number, ngay: number) =>
  `${nam}-${String(thang).padStart(2, "0")}-${String(ngay).padStart(2, "0")}`;

export const LOI_NGAY_SINH: Record<Exclude<NgaySinhDoc, { ok: true }>["loi"], string> = {
  thieu_nam: "Nhập năm sinh (vd 1965).",
  nam_sai: "Năm sinh cần 4 chữ số, từ 1901 tới năm nay.",
  thieu_ngay_thang: "Nhập đủ cả ngày và tháng, hoặc để trống cả hai nếu chỉ nhớ năm.",
  ngay_sai: "Ngày tháng chưa đúng (vd 17 / 05).",
  tuong_lai: "Ngày sinh không thể ở tương lai.",
};

/** Giờ "HH:MM" hợp lệ. */
export const gioHopLe = (g: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(g);
