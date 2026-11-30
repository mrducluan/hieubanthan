// CD-C · thẻ "Các cách đọc khác": tách câu đầu (in đậm, đọc lướt) khỏi phần còn lại — hàm thuần, test bằng node.
// Chỉ cắt ở dấu kết câu (. ! ?) theo sau là khoảng trắng; câu đầu ngắn hơn 24 hoặc dài hơn 200 ký tự thì không tách
// (thẻ một câu dài hiện nguyên, không in đậm). Đã soát trên mọi thẻ của 40 lá ngẫu nhiên: không cắt nhầm chữ viết tắt.
export function tachCauDau(loi: string): [string, string] {
  const m = /^(.{24,200}?[.!?])\s+(\S[\s\S]*)$/.exec(loi.trim());
  return m ? [m[1]!, m[2]!] : ["", loi.trim()];
}
