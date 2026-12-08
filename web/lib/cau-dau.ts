// CD-C · thẻ "Các cách đọc khác": tách câu đầu (in đậm, đọc lướt) khỏi phần còn lại — hàm thuần, test bằng node.
// Cắt ở dấu kết câu (. ! ?) theo sau là khoảng trắng, câu đầu 24–200 ký tự. Không có chỗ như vậy (thẻ một câu dài nối
// bằng dấu chấm phẩy) thì cắt ở dấu "; " đầu tiên nếu vế đầu 24–160 ký tự — để mọi thẻ đều có một ý chính in đậm, không
// thẻ đậm thẻ nhạt. Đã soát trên mọi thẻ của 40 lá ngẫu nhiên: không cắt nhầm chữ viết tắt.
const CO_DAU_VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const hoaDau = (s: string) => s.charAt(0).toLocaleUpperCase(CO_DAU_VI.test(s) ? "vi" : "en") + s.slice(1);

export function tachCauDau(loi: string): [string, string] {
  const s = loi.trim();
  const m = /^(.{24,200}?[.!?])\s+(\S[\s\S]*)$/.exec(s);
  if (m && m[2]!.trim().length >= 10) return [m[1]!, m[2]!];
  const v = /^([^;]{24,160});\s+(\S[\s\S]*)$/.exec(s);
  if (v && v[2]!.trim().length >= 10) return [`${v[1]!}.`, hoaDau(v[2]!)];
  return ["", s];
}

const LOI_KHUYEN_EN_DAU = /^(?:It helps to|Consider|Try|Best to|Aim to|Focus on|Pay attention to|You may want to|You should|Make sure to)\b/;
const LOI_KHUYEN_EN_PHAY = /^(?:it helps to|consider|try|best to|aim to|focus on|pay attention to|you may want to|you should|make sure to)\b/;

/** Thẻ sách xưa: lời = câu trích của sách + lời khuyên của hệ thống ("Nên …" / "; nên …" hoặc câu khuyên tiếng Anh). Tách để câu sách hiện như
 *  trích dẫn, lời khuyên hiện như lời thường — không để người đọc tưởng lời khuyên cũng là chữ của sách. */
export function tachSach(loi: string): [string, string] {
  const s = loi.trim();
  const m = /^([\s\S]*?[.;!?])\s+(Nên [\s\S]*)$/.exec(s);
  if (m) return [m[1]!, m[2]!];
  const m2 = /^([\s\S]*?);\s+(nên [\s\S]*)$/.exec(s);
  if (m2) return [`${m2[1]!}.`, hoaDau(m2[2]!)];
  const m3 = /^([\s\S]*?[.!?])\s+([\s\S]+)$/.exec(s);
  if (m3 && LOI_KHUYEN_EN_DAU.test(m3[2]!)) return [m3[1]!, m3[2]!];
  const m4 = /^([\s\S]*?);\s+([\s\S]+)$/.exec(s);
  if (m4 && LOI_KHUYEN_EN_PHAY.test(m4[2]!)) return [`${m4[1]!}.`, hoaDau(m4[2]!)];
  return [s, ""];
}
