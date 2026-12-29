// BA-8 — lớp chữ phủ cho bảng chữ dạng đối tượng (có cả hàm ghép câu): ba bản Hán / Hàn ghi đè từng lá bằng chuỗi trong
// `lib/ban/phu/<mã>.json`, khoá là đường dẫn chấm ("phai.dong.ten"). Lá là hàm thì chuỗi phủ dùng {0}, {1}… theo thứ tự tham số;
// đoạn `[[…]]` bỏ đi khi số trong đoạn bằng 0 hoặc trống. Thiếu khoá thì giữ chữ gốc (chu-ban.mjs kiem bắt thiếu).
type Phu = Record<string, string> | undefined;
type Ham = (...a: unknown[]) => string;

const dien = (mau: string, a: unknown[]): string => mau
  .replace(/\[\[(.*?)\]\]/g, (_, doan: string) => ([...doan.matchAll(/\{(\d)\}/g)].some((m) => !a[Number(m[1])]) ? "" : doan))
  .replace(/\{(\d)\}/g, (_, i: string) => String(a[Number(i)] ?? "")).replace(/（）|\(\)/g, "").trimEnd().replace(/^\s+/, (d) => (/^\s/.test(mau) ? d : "")).replace(/[,、；]$/, "");

export function phuChu<T extends object>(goc: T, phu: Phu, dau = ""): T {
  if (!phu) return goc;
  return Object.fromEntries(Object.entries(goc).map(([k, v]) => {
    const duong = dau + k, s = phu[duong];
    if (typeof v === "string") return [k, s ?? v];
    if (typeof v === "function") return [k, s === undefined ? v : (...a: unknown[]) => dien(s, a)];
    return [k, v && typeof v === "object" && !Array.isArray(v) ? phuChu(v as object, phu, `${duong}.`) : v];
  })) as T;
}

/** Trải bảng thành { khoá: chữ } cho người viết bản phủ: hàm được gọi với "{0}", "{1}"… để lộ khuôn câu. */
export function traiChu(goc: object, dau = ""): Record<string, string> {
  return Object.assign({}, ...Object.entries(goc).map(([k, v]) =>
    typeof v === "string" ? { [dau + k]: v } : typeof v === "function" ? { [dau + k]: (v as Ham)("{0}", "{1}", "{2}") }
      : v && typeof v === "object" && !Array.isArray(v) ? traiChu(v as object, `${dau + k}.`) : {}));
}
