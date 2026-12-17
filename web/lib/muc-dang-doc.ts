// Mục "đang đọc" của thanh mục lục nhanh (/tu-vi, /bat-tu): mục CUỐI CÙNG (theo thứ tự trên thanh) có mép trên đã đi qua
// vạch đọc. Tất định theo vị trí cuộn — khối không có mục riêng thuộc về mục đứng ngay trước nó, khối lồng nhau (lá số
// chứa lưu nguyệt, công cụ) không tranh nhau. Hàm thuần: nơi gọi đo `top` (null = khối không có trên trang / đang ẩn).
export interface MocMuc { id: string; top: number | null }

export function mucDangDoc(moc: MocMuc[], vach: number): string {
  let dang = "";
  let dau = "";
  for (const m of moc) {
    if (m.top === null) continue;
    if (!dau) dau = m.id;
    if (m.top <= vach) dang = m.id;
  }
  return dang || dau;
}
