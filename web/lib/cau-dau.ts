// CD-C · thẻ "Các cách đọc khác": tách câu đầu (in đậm, đọc lướt) khỏi phần còn lại — hàm thuần, test bằng node.
// Cắt ở dấu kết câu (. ! ?) theo sau là khoảng trắng, câu đầu 24–200 ký tự. Không có chỗ như vậy (thẻ một câu dài nối
// bằng dấu chấm phẩy) thì cắt ở dấu "; " đầu tiên nếu vế đầu 24–160 ký tự — để mọi thẻ đều có một ý chính in đậm, không
// thẻ đậm thẻ nhạt. Đã soát trên mọi thẻ của 40 lá ngẫu nhiên: không cắt nhầm chữ viết tắt.
const hoaDau = (s: string) => s.charAt(0).toLocaleUpperCase("vi") + s.slice(1);

export function tachCauDau(loi: string): [string, string] {
  const s = loi.trim();
  const m = /^(.{24,200}?[.!?])\s+(\S[\s\S]*)$/.exec(s);
  if (m && m[2]!.trim().length >= 10) return [m[1]!, m[2]!];
  const v = /^([^;]{24,160});\s+(\S[\s\S]*)$/.exec(s);
  if (v && v[2]!.trim().length >= 10) return [`${v[1]!}.`, hoaDau(v[2]!)];
  return ["", s];
}

/** Thẻ sách xưa: lời = câu trích của sách + lời khuyên của hệ thống ("Nên …" hoặc "; nên …"). Tách để câu sách hiện như
 *  trích dẫn, lời khuyên hiện như lời thường — không để người đọc tưởng lời khuyên cũng là chữ của sách. */
export function tachSach(loi: string): [string, string] {
  const s = loi.trim();
  const m = /^([\s\S]*?[.;!?])\s+(Nên [\s\S]*)$/.exec(s);
  if (m) return [m[1]!, m[2]!];
  const m2 = /^([\s\S]*?);\s+(nên [\s\S]*)$/.exec(s);
  return m2 ? [`${m2[1]!}.`, hoaDau(m2[2]!)] : [s, ""];
}
