// NAP-QR — dựng thông tin chuyển khoản cho hộp nạp trong site (chỉ chạy ở MÁY CHỦ: đọc env Pay2S).
// Tài khoản nhận = tài khoản ĐẦU TIÊN trong PAY2S_BANK_ACCOUNTS (cùng tài khoản trang Pay2S hiện). Tên chủ tài khoản
// tuỳ chọn ở env PAY2S_TEN_CHU_TK (chữ in hoa không dấu như app ngân hàng hiện) — không đặt thì hộp không ghi tên.
// Mã ngân hàng lạ (không có BIN) → null → trình duyệt dùng trang Pay2S như cũ.
import { cauHinhPay2s, maPay2s } from "@/lib/thanh-toan/pay2s";
import { chuoiVietQr, nganHang, type ThongTinChuyenKhoan } from "@/lib/thanh-toan/vietqr";

type Don = { ma_don: number; so_tien: number; sao: number; ten_goi: string; het_han: string; loai: string };

const tenChuTk = () => {
  const t = process.env.PAY2S_TEN_CHU_TK?.trim().toUpperCase() ?? "";
  return /^[A-Z ]{3,60}$/.test(t) ? t : null;
};

export function thongTinChuyenKhoan(d: Don, cong: "pay2s" | "gia"): ThongTinChuyenKhoan | null {
  const noi_dung = maPay2s(d.ma_don);
  const chung = { ma_don: d.ma_don, noi_dung, so_tien: d.so_tien, sao: d.sao, ten_goi: d.ten_goi, het_han: d.het_han, loai: d.loai };
  try {
    if (cong === "gia") {
      const so_tk = "0000000000";
      return { ...chung, ngan_hang: "Ngân hàng thử", so_tk, chu_tk: "TAI KHOAN THU", gia: true,
        qr: chuoiVietQr({ bin: "970416", soTaiKhoan: so_tk, soTien: d.so_tien, noiDung: noi_dung }) };
    }
    const tk = cauHinhPay2s()?.taiKhoan[0];
    const nh = tk ? nganHang(tk.bank_id) : null;
    if (!tk || !nh) return null;
    return { ...chung, ngan_hang: nh.ten, so_tk: tk.account_number, chu_tk: tenChuTk(),
      qr: chuoiVietQr({ bin: nh.bin, soTaiKhoan: tk.account_number, soTien: d.so_tien, noiDung: noi_dung }) };
  } catch {
    return null;
  }
}
