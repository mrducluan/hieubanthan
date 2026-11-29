// NAP-QR — chuỗi VietQR (chuẩn EMVCo của NAPAS) để hieuban.com tự vẽ mã chuyển khoản ngay trong hộp nạp, không đưa
// khách sang trang Pay2S. Hàm thuần, dùng được cả máy chủ lẫn trình duyệt (không node:crypto).
// Tiền vẫn được ghi nhận như cũ: nội dung chuyển khoản mang mã đơn "HBT…" → webhook ngân hàng / IPN / đối soát cộng
// Sao (lib/thanh-toan/pay2s.ts). Mã QR chỉ là cách điền sẵn số tài khoản + số tiền + nội dung cho app ngân hàng.
//
// Bố cục (TLV: mã 2 số + độ dài 2 số + giá trị):
//   00 "01"  · 01 "12" (QR có số tiền, dùng một lần)
//   38 { 00 "A000000727" · 01 { 00 BIN ngân hàng · 01 số tài khoản } · 02 "QRIBFTTA" (chuyển tới tài khoản) }
//   53 "704" (VND) · 54 số tiền · 58 "VN" · 62 { 08 nội dung } · 63 CRC16-CCITT (0x1021, khởi 0xFFFF) trên cả chuỗi + "6304"

/** Mã ngân hàng (dạng Pay2S / NAPAS hay dùng) → BIN 6 số. Mã lạ → không tự vẽ QR, dùng trang Pay2S như cũ. */
export const BIN_NGAN_HANG: Record<string, { bin: string; ten: string }> = {
  ACB: { bin: "970416", ten: "ACB" },
  VCB: { bin: "970436", ten: "Vietcombank" },
  TCB: { bin: "970407", ten: "Techcombank" },
  MB: { bin: "970422", ten: "MB Bank" },
  MBB: { bin: "970422", ten: "MB Bank" },
  BIDV: { bin: "970418", ten: "BIDV" },
  ICB: { bin: "970415", ten: "VietinBank" },
  CTG: { bin: "970415", ten: "VietinBank" },
  VTB: { bin: "970415", ten: "VietinBank" },
  VPB: { bin: "970432", ten: "VPBank" },
  TPB: { bin: "970423", ten: "TPBank" },
  STB: { bin: "970403", ten: "Sacombank" },
  VIB: { bin: "970441", ten: "VIB" },
  SHB: { bin: "970443", ten: "SHB" },
  HDB: { bin: "970437", ten: "HDBank" },
  MSB: { bin: "970426", ten: "MSB" },
  OCB: { bin: "970448", ten: "OCB" },
  EIB: { bin: "970431", ten: "Eximbank" },
  LPB: { bin: "970449", ten: "LPBank" },
  SEAB: { bin: "970440", ten: "SeABank" },
  ABB: { bin: "970425", ten: "ABBANK" },
  NAB: { bin: "970428", ten: "Nam A Bank" },
  BAB: { bin: "970409", ten: "Bac A Bank" },
  KLB: { bin: "970452", ten: "KienlongBank" },
  VBA: { bin: "970405", ten: "Agribank" },
  AGRIBANK: { bin: "970405", ten: "Agribank" },
};

export const nganHang = (ma: string) => BIN_NGAN_HANG[ma.trim().toUpperCase()] ?? null;

/** CRC16-CCITT-FALSE (đa thức 0x1021, khởi 0xFFFF), 4 chữ số hex in hoa. Giá trị kiểm chuẩn: "123456789" → 29B1. */
export function crc16(s: string): string {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

const tlv = (id: string, v: string) => {
  if (v.length > 99) throw new RangeError(`VietQR: trường ${id} dài quá 99 ký tự`);
  return `${id}${String(v.length).padStart(2, "0")}${v}`;
};

export type ChuyenKhoan = { bin: string; soTaiKhoan: string; soTien: number; noiDung: string };

/** Chuỗi VietQR. Chỉ nhận số tài khoản chữ/số, số tiền nguyên dương, nội dung chữ/số/dấu cách (≤ 25 ký tự — app ngân
 *  hàng hay cắt nội dung dài). Sai → ném lỗi (nơi gọi rơi về trang Pay2S). */
export function chuoiVietQr(c: ChuyenKhoan): string {
  if (!/^\d{6}$/.test(c.bin)) throw new RangeError("VietQR: BIN không hợp lệ");
  if (!/^[0-9A-Za-z]{4,19}$/.test(c.soTaiKhoan)) throw new RangeError("VietQR: số tài khoản không hợp lệ");
  if (!Number.isSafeInteger(c.soTien) || c.soTien <= 0 || c.soTien > 999_999_999) throw new RangeError("VietQR: số tiền không hợp lệ");
  if (!/^[0-9A-Za-z ]{1,25}$/.test(c.noiDung)) throw new RangeError("VietQR: nội dung không hợp lệ");
  const tk = tlv("38", tlv("00", "A000000727") + tlv("01", tlv("00", c.bin) + tlv("01", c.soTaiKhoan)) + tlv("02", "QRIBFTTA"));
  const than = tlv("00", "01") + tlv("01", "12") + tk + tlv("53", "704") + tlv("54", String(c.soTien)) + tlv("58", "VN")
    + tlv("62", tlv("08", c.noiDung)) + "6304";
  return than + crc16(than);
}

/** Đọc lại chuỗi TLV một tầng (dùng cho test và để tự kiểm chuỗi trước khi vẽ). */
export function docTlv(s: string): Record<string, string> {
  const ra: Record<string, string> = {};
  for (let i = 0; i < s.length;) {
    const id = s.slice(i, i + 2), n = Number(s.slice(i + 2, i + 4));
    if (!/^\d{2}$/.test(id) || !Number.isInteger(n)) throw new Error("TLV hỏng");
    ra[id] = s.slice(i + 4, i + 4 + n);
    i += 4 + n;
  }
  return ra;
}

/** Thông tin chuyển khoản gửi xuống trình duyệt (không có khoá nào — chỉ điều đã in trên mã QR). */
export type ThongTinChuyenKhoan = {
  ma_don: number; noi_dung: string; so_tien: number; sao: number; ten_goi: string; het_han: string;
  ngan_hang: string; so_tk: string; chu_tk: string | null; qr: string; loai: string;
  /** Cổng giả (preview / e2e): hộp có nút "Giả lập đã trả". */
  gia?: boolean;
};
