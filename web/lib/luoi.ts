// CTA-2 — tính lớp lưới cho khối thẻ có số mục thay đổi (không phụ thuộc dữ liệu → dùng được cả ở component client).

/** Số ô cần bù để lưới `cot` cột kín hàng (0 mục → 0: không dựng khối chỉ toàn thẻ bù). */
export const soCanLap = (soMuc: number, cot = 3) => (soMuc <= 0 ? 0 : (cot - (soMuc % cot)) % cot);

/** Ô cuối của lưới `sm:grid-cols-2 lg:grid-cols-3` khi tổng lẻ: chiếm cả hàng ở 2 cột (khỏi lủng một ô), về 1 ô ở 3 cột. */
export const lopOCuoi = (i: number, tong: number) => (tong % 2 === 1 && i === tong - 1 && tong > 1 ? "sm:col-span-2 lg:col-span-1" : "");

/** Lưới không bù được (thống kê, gói Sao, thẻ công cụ do biên tập chọn): số cột theo số mục để hàng nào cũng kín.
 *  Chuỗi lớp viết đủ (Tailwind quét mã nguồn). toiDa 4 = lưới vốn 2 cột trên điện thoại (thẻ công cụ trang đích). */
export function lopCot(n: number, toiDa: 3 | 4 = 3): string {
  if (toiDa === 4) {
    if (n <= 1) return "grid-cols-1";
    if (n === 2) return "grid-cols-2";
    if (n === 3) return "grid-cols-1 sm:grid-cols-3";
    if (n === 5 || n === 6 || n === 9) return "grid-cols-2 lg:grid-cols-3";
    return "grid-cols-2 lg:grid-cols-4";
  }
  if (n <= 1) return "";
  if (n === 2 || n === 4) return "sm:grid-cols-2";
  if (n === 3) return "sm:grid-cols-3";
  return "sm:grid-cols-2 lg:grid-cols-3";
}

/** Thẻ đều nhau, số mục thay đổi (vd câu nỗi đau 4–6 câu): khung `LUOI_DEU`. Điện thoại 1 cột · md 2 cột (lẻ → ô cuối
 *  trải trọn hàng) · lg lưới 6 phần: hàng 3 thẻ, phần dư xếp thành hàng 2 thẻ rộng — không bao giờ hở ô, không có ô mồ côi
 *  (n % 3 = 1 → bốn thẻ cuối thành hai hàng 2). Chuỗi lớp viết đủ để Tailwind nhặt được. */
export const LUOI_DEU = "grid gap-3 md:grid-cols-2 lg:grid-cols-6";
export function lopODeu(i: number, n: number): string {
  if (n <= 1) return "md:col-span-2 lg:col-span-6";
  const md = n % 2 === 1 && i === n - 1 ? "md:col-span-2" : "";
  const du = n % 3;
  const rong = du === 2 ? i >= n - 2 : du === 1 ? i >= n - 4 : false;
  return [md, rong ? "lg:col-span-3" : "lg:col-span-2"].filter(Boolean).join(" ");
}

/** Mục lục chương (báo cáo đời sống): chọn số cột máy tính (2–4) ít ô trống nhất, ô cuối trải nốt hàng; sm 2 cột, số lẻ
 *  thì ô cuối trải trọn hàng. Trả lớp cho `<ol>` và cho `<li>` cuối. */
export function luoiMucLuc(n: number): { ol: string; cuoi: string } {
  const COT = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } as const;
  const TRAI = { 2: "lg:col-span-2", 3: "lg:col-span-3" } as const;
  const thieu = (k: number) => (k - (n % k)) % k;
  // Hoà thì ưu tiên 3 cột (tên chương dài vừa ô), rồi 4, rồi 2.
  const c: 2 | 3 | 4 = n <= 4 ? (Math.max(2, n) as 2 | 3 | 4) : ([3, 4, 2] as const).reduce((tot, k) => (thieu(k) < thieu(tot) ? k : tot), 3 as 2 | 3 | 4);
  const du = thieu(c);
  const smLe = n % 2 === 1;
  const cuoi = [smLe ? "sm:col-span-2" : "", du > 0 ? TRAI[(du + 1) as 2 | 3] : smLe ? "lg:col-span-1" : ""].filter(Boolean).join(" ");
  return { ol: COT[c], cuoi };
}
