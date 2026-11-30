// BLOG-14 — "Kệ theo mùa" đầu /blog + dải "Chuẩn bị …" cuối bài cùng mùa. Hàm thuần (test: ke-mua.test.mjs).
// Mặc định: Mùa Tết hằng năm, hiện từ 1/12 năm trước tới mùng 10 Tết. Ngày Tết là dữ kiện lịch âm Việt (Hồ Ngọc Đức,
// như /lich-am) chép sẵn — web không tự đổi lịch. CMS global "Kệ theo mùa" (ke-mua) có thể tự đặt hoặc tắt.
// Kệ không tạo URL mới, không giữ từ khoá của trang nào (SEO-1): chỉ gom bài có sẵn + lối về công cụ.

export type LienKetMua = { nhan: string; duong: string };
export type KeMua = {
  ten: string; moTa: string; tu: string; den: string;
  tuKhoa: string[]; ghim: string[]; daiTrongBai: boolean; lienKet: LienKetMua[];
  /** Kệ Tết mặc định: năm Tết + ngày mùng 1 (đếm ngày thật, không phải đồng hồ giả) — kệ tự đặt ở CMS không có. */
  namTet?: number; ngayTet?: string;
};
export type KeMuaCms = {
  che_do?: "mac_dinh" | "tu_dat" | "tat" | null;
  ten?: string | null; mo_ta?: string | null; tu_ngay?: string | null; den_ngay?: string | null;
  ghim?: ({ slug?: string | null } | number | string)[] | null;
  tu_khoa?: string | null; dai_trong_bai?: boolean | null;
  lien_ket?: { nhan?: string | null; duong?: string | null }[] | null;
} | null | undefined;

/** Mùng 1 Tết (dương lịch) theo âm lịch Việt Nam — khớp engine /v1/lich/nam. */
export const NGAY_TET: Record<number, string> = {
  2027: "2027-02-06", 2028: "2028-01-26", 2029: "2029-02-13", 2030: "2030-02-02", 2031: "2031-01-23", 2032: "2032-02-11",
};

const DUONG_TRONG_SITE = /^\/(?![/\\])[^\s\\]*$/;

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function ngayVN(d: Date = new Date()): string {
  return new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Ngày lưu ở CMS (timestamp) → ngày theo giờ Việt Nam. */
function ngayCms(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : ngayVN(new Date(t));
}

function congNgay(ngay: string, n: number): string {
  const t = Date.parse(`${ngay}T00:00:00Z`) + n * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

export function boDau(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
}

/** Kệ Tết của năm `nam` (năm âm của Tết). */
export function keTet(nam: number): KeMua | null {
  const tet = NGAY_TET[nam];
  if (!tet) return null;
  const thang = Number(tet.slice(5, 7));
  return {
    ten: `Mùa Tết ${nam}`, namTet: nam, ngayTet: tet,
    moTa: `Tuổi xông đất, sao hạn, Tam tai, ngày tốt đầu năm — gom một chỗ để chuẩn bị Tết ${nam}.`,
    tu: `${nam - 1}-12-01`, den: congNgay(tet, 9),
    tuKhoa: ["tet", "xong dat", "tam tai", "kim lau", "hoang oc", "sao han", "la hau", "ke do", "li xi", "giao thua",
      "nam moi", "dau nam", "muon tuoi", String(nam)],
    ghim: [], daiTrongBai: true,
    lienKet: [
      { nhan: `Tuổi xông đất Tết ${nam}`, duong: `/tuoi-xong-dat/${nam}` },
      { nhan: `Sao hạn ${nam} theo tuổi`, duong: `/xem-sao-han/${nam}` },
      { nhan: `Năm ${nam} theo tuổi`, duong: `/nam/${nam}` },
      { nhan: `Ngày tốt khai trương tháng ${thang}/${nam}`, duong: `/xem-ngay-tot/khai-truong-thang-${thang}-${nam}` },
      { nhan: `Lịch âm ${nam}`, duong: `/lich-am/${nam}` },
      ...(nam === 2027 ? [{ nhan: "Lì xì Tết 2027", duong: "/li-xi-tet-2027" }] : []),
    ],
  };
}

/** Kệ mặc định đang mở hôm nay (nếu có). */
export function keMacDinh(ngay: string): KeMua | null {
  const nam = Number(ngay.slice(0, 4));
  for (const n of [nam, nam + 1]) {
    const k = keTet(n);
    if (k && ngay >= k.tu && ngay <= k.den) return k;
  }
  return null;
}

/** Kệ đang mở theo cấu hình CMS (null / "mac_dinh" = lịch có sẵn; "tat" = không có; "tu_dat" = ô CMS). */
export function keMuaHienTai(cms: KeMuaCms, ngay: string): KeMua | null {
  const che = cms?.che_do ?? "mac_dinh";
  if (che === "tat") return null;
  if (che !== "tu_dat") return keMacDinh(ngay);
  const ten = cms?.ten?.trim();
  const tu = ngayCms(cms?.tu_ngay), den = ngayCms(cms?.den_ngay);
  if (!ten || !tu || !den || ngay < tu || ngay > den) return null;
  const ghim = (cms?.ghim ?? []).map((g) => (typeof g === "object" && g ? g.slug : null)).filter((s): s is string => Boolean(s));
  const tuKhoa = (cms?.tu_khoa ?? "").split(",").map((s) => boDau(s).trim()).filter((s) => s.length >= 2);
  const lienKet = (cms?.lien_ket ?? [])
    .map((l) => ({ nhan: (l.nhan ?? "").trim().slice(0, 60), duong: (l.duong ?? "").trim() }))
    .filter((l) => l.nhan && DUONG_TRONG_SITE.test(l.duong)).slice(0, 6);
  // Kệ tự đặt mà tên là "… Tết 2027" vẫn được đếm ngày tới Tết và có dòng "của riêng bạn".
  const namTet = Number(/T[eế]t\s+(\d{4})/i.exec(ten)?.[1]);
  const tet = NGAY_TET[namTet] ? { namTet, ngayTet: NGAY_TET[namTet] } : {};
  return { ten: ten.slice(0, 60), moTa: (cms?.mo_ta ?? "").trim().slice(0, 200), tu, den, tuKhoa, ghim, daiTrongBai: cms?.dai_trong_bai !== false, lienKet, ...tet };
}

type BaiMua = { slug: string; tieuDe: string; moTa?: string | null; the?: string[] | null };

/** Bài thuộc mùa: được ghim, hoặc có từ khoá (trọn từ, không dấu) trong tiêu đề / mô tả / thẻ / đường dẫn. */
export function baiThuocMua(b: BaiMua, k: KeMua): boolean {
  if (k.ghim.includes(b.slug)) return true;
  const van = ` ${boDau([b.tieuDe, b.moTa ?? "", ...(b.the ?? []), b.slug.replace(/-/g, " ")].join(" ")).replace(/[^a-z0-9]+/g, " ")} `;
  return k.tuKhoa.some((t) => van.includes(` ${t.replace(/[^a-z0-9]+/g, " ").trim()} `));
}

/** Bài lên kệ: ghim trước (đúng thứ tự ghim), rồi bài khớp từ khoá mới nhất trước. */
export function chonBaiKe<T extends BaiMua & { ngay?: string | null }>(ds: T[], k: KeMua, toiDa = 6): T[] {
  const ghim = k.ghim.map((s) => ds.find((b) => b.slug === s)).filter((b): b is T => Boolean(b));
  const con = ds.filter((b) => !k.ghim.includes(b.slug) && baiThuocMua(b, k))
    .sort((a, b) => (b.ngay ?? "").localeCompare(a.ngay ?? ""));
  return [...ghim, ...con].slice(0, toiDa);
}

/** Số ngày từ `ngay` tới `toi` (cả hai YYYY-MM-DD); âm = đã qua. */
export function soNgayToi(ngay: string, toi: string): number {
  return Math.round((Date.parse(`${toi}T00:00:00Z`) - Date.parse(`${ngay}T00:00:00Z`)) / 86_400_000);
}

/** Dòng mốc của kệ Tết: "Còn 69 ngày tới Tết (6/2/2027)" · "Hôm nay mùng 1 Tết" · "Mùng 5 Tết". */
export function dongMoc(k: KeMua, ngay: string): string | null {
  if (!k.ngayTet) return null;
  const n = soNgayToi(ngay, k.ngayTet);
  const [y, m, d] = k.ngayTet.split("-").map(Number);
  if (n > 0) return `Còn ${n} ngày tới Tết (${d}/${m}/${y})`;
  return n === 0 ? "Hôm nay mùng 1 Tết" : `Mùng ${1 - n} Tết`;
}
