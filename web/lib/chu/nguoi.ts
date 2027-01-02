// Chữ của ô "một người" (components/hoso/ONguoi.tsx) trong các form chủ cơ sở.
import type { ChuNgay } from "@/components/hoso/ONgaySinh";

interface ChuNguoi {
  thieuNgay: (ai: string) => string; thieuGioiTinh: (ai: string) => string; tuHoSo: string; doi: string; gioiTinh: string; gt: Record<"nu" | "nam", string>;
  tenO: ChuNgay; goiY: ChuNgay; lich: Record<"duong" | "am", string>; loaiLich: string; nhuan: string;
}
export const CHU_NGUOI: Record<"vi" | "en", ChuNguoi> = {
  vi: {
    thieuNgay: (ai) => `Ngày sinh ${ai} chưa đủ hoặc chưa đúng. Bạn xem lại ngày, tháng, năm nhé.`, thieuGioiTinh: (ai) => `Bạn chọn giới tính ${ai} nhé.`,
    tuHoSo: "từ hồ sơ", doi: "Đổi", gioiTinh: "Giới tính", gt: { nu: "Nữ", nam: "Nam" }, tenO: { ngay: "Ngày sinh", thang: "Tháng sinh", nam: "Năm sinh" },
    goiY: { ngay: "Ngày", thang: "Tháng", nam: "Năm" }, lich: { duong: "Dương lịch", am: "Âm lịch" }, loaiLich: "Loại lịch", nhuan: "Tháng nhuận",
  },
  en: {
    thieuNgay: (ai) => `Check the birth date ${ai}: day, month and a four-digit year.`, thieuGioiTinh: (ai) => `Choose female or male ${ai}.`,
    tuHoSo: "from your profile", doi: "Change", gioiTinh: "Sex", gt: { nu: "Female", nam: "Male" }, tenO: { ngay: "Birth day", thang: "Birth month", nam: "Birth year" },
    goiY: { ngay: "Day", thang: "Month", nam: "Year" }, lich: { duong: "Gregorian", am: "Lunar" }, loaiLich: "Calendar", nhuan: "Leap month",
  },
};
