// Mã chia sẻ / lời mời có KÝ (HMAC-SHA256) — chỉ chạy phía server.
// Chỉ chứa tên hiển thị người dùng tự chọn + các con số đã tính (không ngày sinh, không user_id),
// nên không cần bảng lưu trữ: link tự mang dữ liệu teaser, chữ ký chống giả mạo.
// Xem docs/THIET-KE-UI.md §8 (quyết định: thay bảng loi_moi bằng mã có ký).
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { MANG_THE, TheGon } from "@/lib/the-hoi";
import { CUNG_12 } from "@/lib/the-sao";

export const NoiDungMa = z.object({
  v: z.literal(1),
  /** Tên hiển thị — người dùng tự chọn, có thể là biệt danh. */
  t: z.string().trim().min(1).max(40),
  /** Bốn số: đường đời, sứ mệnh, linh hồn, nhân cách (sứ mệnh… có thể thiếu khi không có tên). */
  so: z.array(z.number().int().min(1).max(33)).min(1).max(4),
  /** Từ khoá số đường đời (từ KB, engine trả). */
  k: z.string().max(80).optional(),
  /** Ngày tạo (YYYY-MM-DD) — để hết hạn. */
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMa = z.infer<typeof NoiDungMa>;

const HAN_NGAY = 90;

function khoa(): string {
  const k = process.env.LOI_MOI_SECRET;
  if (k && k.length >= 16) return k;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Thiếu LOI_MOI_SECRET (≥16 ký tự) — không tạo được link chia sẻ.");
  }
  return "chi-dung-khi-phat-trien-local";
}

function b64u(buf: Buffer): string {
  return buf.toString("base64url");
}

export function kyMa(nd: Omit<NoiDungMa, "v" | "d">, homNay = new Date()): string {
  const day = NoiDungMa.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const than = b64u(Buffer.from(JSON.stringify(day), "utf8"));
  const chu_ky = b64u(createHmac("sha256", khoa()).update(than).digest()).slice(0, 22);
  return `${than}.${chu_ky}`;
}

/** Giải mã + kiểm chữ ký + hạn. Trả null nếu sai/giả/hết hạn. */
export function docMa(ma: string, homNay = new Date()): NoiDungMa | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 600) return null;
  const dung = b64u(createHmac("sha256", khoa()).update(than).digest()).slice(0, 22);
  const a = Buffer.from(chu_ky), b = Buffer.from(dung);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const nd = NoiDungMa.parse(JSON.parse(Buffer.from(than, "base64url").toString("utf8")));
    const tuoi = (homNay.getTime() - Date.parse(nd.d)) / 86_400_000;
    return tuoi <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

/** Mã ngắn để gán nguồn giới thiệu trong đo lường (không định danh người). */
export function maNgan(ma: string): string {
  return (ma.split(".")[1] ?? "").slice(0, 10);
}

// ---------------------------------------------------------------- NHIP-1: thẻ "Hôm nay mình là Ngày cá nhân N"
// Mã riêng (khoá HMAC tách miền bằng tiền tố "ngay|") → không dùng lẫn được với mã thẻ hồ sơ/lời mời ở trên.
export const NoiDungMaNgay = z.object({
  v: z.literal(1),
  t: z.string().trim().min(1).max(40),
  /** Ngày cá nhân 1–9 (engine tính). */
  n: z.number().int().min(1).max(9),
  /** Chủ đề ngày (KB, engine trả). */
  k: z.string().max(90).optional(),
  /** TS-V3b: số nổi bật qua hai phái (gốc 1–9) — engine tính; thẻ cũ không có. Trường lạ của mã cũ bị bỏ khi đọc. */
  s: z.number().int().min(1).max(9).optional(),
  /** Ngày xem (YYYY-MM-DD, giờ Việt Nam) — thẻ nói về đúng ngày này; cũng dùng để hết hạn. */
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaNgay = z.infer<typeof NoiDungMaNgay>;

const kyNgay = (than: string) => b64u(createHmac("sha256", khoa()).update(`ngay|${than}`).digest()).slice(0, 22);

export function kyMaNgay(nd: Omit<NoiDungMaNgay, "v">): string {
  const than = b64u(Buffer.from(JSON.stringify(NoiDungMaNgay.parse({ ...nd, v: 1 })), "utf8"));
  return `${than}.${kyNgay(than)}`;
}

export function docMaNgay(ma: string, homNay = new Date()): NoiDungMaNgay | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 600) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyNgay(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const nd = NoiDungMaNgay.parse(JSON.parse(Buffer.from(than, "base64url").toString("utf8")));
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- TCS-1: thẻ "Điểm hai người" (Xem lá số 2 người)
// Mã riêng miền "hai|". Chỉ mang: tên hiển thị NGƯỜI GỬI (người dùng tự gõ, có thể trống), quan hệ, điểm tổng, mức và
// ≤ 3 điểm tiêu chí (phần trăm) — engine chấm, máy chủ ký. KHÔNG ngày sinh, không can chi / con giáp / mệnh (đủ để suy
// năm sinh). KHÔNG tên người kia (Luật BVDLCN 91/2025, thay NĐ 13/2023 — người đó không đồng ý đưa tên lên link công khai): ô thứ 3 của gói luôn
// ký là chuỗi rỗng; mã cũ còn tên người kia thì khi đọc bỏ đi (hiện theo quan hệ — lib/the-chia-se.ts tenHai).
// Gói gọn thành mảng JSON + chữ ký 16 ký tự (96 bit) để link ngắn → mã QR trên ảnh nhỏ, dễ quét.
export const QUAN_HE_HAI = ["nguoi_yeu", "vo_chong", "ban_be", "dong_nghiep", "doi_tac", "sep", "cha_me_con", "gia_dinh"] as const;
export const MUC_HAI = ["de_hoa_hop", "hop_neu_hieu", "can_dung_hoa_nhieu", "nhieu_khac_biet"] as const;
export const TIEU_CHI_HAI = ["menh", "can", "chi", "cung_phi", "tu_vi"] as const;

export const NoiDungMaHai = z.object({
  v: z.literal(1),
  /** Tên hiển thị người chia sẻ — trống = "Bạn". Người kia không có tên trên thẻ. */
  a: z.string().trim().max(24),
  q: z.enum(QUAN_HE_HAI),
  /** Điểm tham khảo 0–100 (engine, luật hai_nguoi_1). */
  p: z.number().int().min(0).max(100),
  m: z.enum(MUC_HAI),
  /** 1–3 tiêu chí: mã + phần trăm điểm của tiêu chí đó. */
  c: z.array(z.tuple([z.enum(TIEU_CHI_HAI), z.number().int().min(0).max(100)])).min(1).max(3),
  /** Ngày tạo (YYYY-MM-DD) — để hết hạn. */
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaHai = z.infer<typeof NoiDungMaHai>;

const NGAY_GOC = Date.UTC(2026, 0, 1);
const kyHai = (than: string) => b64u(createHmac("sha256", khoa()).update(`hai|${than}`).digest()).slice(0, 16);

/** Ký mã thẻ Điểm hai người. Gói: [1, a, "", quan hệ, điểm, mức, [tiêu chí, %, …], số ngày từ 1/1/2026].
 *  Ô thứ 3 (tên người kia ở mã cũ) luôn rỗng — giữ chỗ để mã cũ vẫn đọc được; trường lạ truyền vào bị bỏ. */
export function kyMaHai(nd: Omit<NoiDungMaHai, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaHai.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.a, "", QUAN_HE_HAI.indexOf(x.q), x.p, MUC_HAI.indexOf(x.m),
    x.c.flatMap(([ma, pt]) => [TIEU_CHI_HAI.indexOf(ma), pt]), Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyHai(than)}`;
}

export function docMaHai(ma: string, homNay = new Date()): NoiDungMaHai | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 300) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyHai(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown;
    if (!Array.isArray(g) || g.length !== 8 || !Array.isArray(g[6]) || g[6].length % 2) return null;
    const c = g[6] as number[];
    const nd = NoiDungMaHai.parse({
      // g[2] = tên người kia của mã cũ — KHÔNG đọc (không hiển thị ở trang nhận lẫn ảnh).
      v: g[0], a: g[1], q: QUAN_HE_HAI[g[3] as number], p: g[4], m: MUC_HAI[g[5] as number],
      c: Array.from({ length: c.length / 2 }, (_, i) => [TIEU_CHI_HAI[c[2 * i]!], c[2 * i + 1]]),
      d: new Date(NGAY_GOC + Number(g[7]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- CTA-1: thẻ "Bản đồ 5 mảng của tôi"
// Mã riêng miền "bd|". Chỉ mang: tên hiển thị (người dùng tự gõ), các NHÃN engine đã tính — đường đời + từ khoá, nhật chủ
// + hình ảnh, chính tinh cung Mệnh, cung phi + hướng tốt, quẻ đầu ngày — ba lựa chọn của trò "Đoán số" và mã biến thể
// câu mời. KHÔNG ngày sinh, giờ sinh, can chi năm, con giáp, nạp âm (đủ để suy năm sinh). Mảnh thiếu (chưa có giờ /
// giới tính) = chuỗi rỗng.
export const NoiDungMaBanDo = z.object({
  v: z.literal(1),
  t: z.string().trim().min(1).max(24),
  /** Đường đời 1–33 (engine) + từ khoá KB. */
  s: z.number().int().min(1).max(33),
  k: z.string().max(60),
  /** Nhật chủ ("Nhâm Thủy") + hình ảnh KB ("sông lớn, biển cả"). */
  n: z.string().max(16),
  h: z.string().max(40),
  /** Chính tinh cung Mệnh ("" = chưa có giờ sinh). */
  m: z.string().max(30),
  /** Cung phi + hướng tốt nhất ("" = chưa có giới tính). */
  c: z.string().max(8),
  g: z.string().max(12),
  /** Quẻ đầu ngày (tên) — chung cho mọi người trong ngày tạo thẻ. */
  q: z.string().max(16),
  /** Ba lựa chọn trò "Đoán số" (có đáp án s). */
  o: z.array(z.number().int().min(1).max(33)).length(3),
  /** Mã biến thể câu mời 0–2. */
  b: z.number().int().min(0).max(2),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** TV-ZW "Cùng sao Mệnh": khoảng 1 trong r lá số (mẫu 1940–2010 × 12 canh) có cùng chính tinh cung Mệnh; 0 = không
   *  có (mã cũ / chưa có giờ). Chỉ là tỉ lệ trên mẫu cố định — không suy ra được ngày giờ sinh. */
  r: z.number().int().min(0).max(999).default(0),
}).refine((x) => x.o.includes(x.s));
export type NoiDungMaBanDo = z.infer<typeof NoiDungMaBanDo>;

const kyBanDo = (than: string) => b64u(createHmac("sha256", khoa()).update(`bd|${than}`).digest()).slice(0, 16);

/** Gói: [1, t, s, k, n, h, m, c, g, q, o, b, số ngày từ 1/1/2026, r]. Mã cũ (13 phần, không có r) vẫn đọc được. */
export function kyMaBanDo(nd: Omit<NoiDungMaBanDo, "v" | "d" | "r"> & { r?: number }, homNay = new Date()): string {
  const x = NoiDungMaBanDo.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.t, x.s, x.k, x.n, x.h, x.m, x.c, x.g, x.q, x.o, x.b, Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  if (x.r) goi.push(x.r);
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyBanDo(than)}`;
}

export function docMaBanDo(ma: string, homNay = new Date()): NoiDungMaBanDo | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 700) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyBanDo(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || (g.length !== 13 && g.length !== 14)) return null;
    const nd = NoiDungMaBanDo.parse({
      v: g[0], t: g[1], s: g[2], k: g[3], n: g[4], h: g[5], m: g[6], c: g[7], g: g[8], q: g[9], o: g[10], b: g[11],
      d: new Date(NGAY_GOC + Number(g[12]) * 86_400_000).toISOString().slice(0, 10), r: g[13] ?? 0,
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- UI-PT2 P7: thẻ "Nhà của bạn"
// Mã riêng miền "nha|". Chỉ mang: tên hiển thị (người dùng tự gõ, có thể trống), hướng nhà (1 trong 8), loại nhà, mức
// "ngôi nhà này với bạn" và ≤ 6 phòng [phòng, phương, mức] — engine chấm, máy chủ ký. KHÔNG địa chỉ, toạ độ, độ la bàn
// chính xác, năm xây, năm sinh, mệnh quái (mệnh + giới tính suy ra được khoảng năm sinh).
export const HUONG_8 = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"] as const;
export const CUNG_9 = [...HUONG_8, "Trung cung"] as const;
export const LOAI_NHA_THE = ["nha_pho", "can_ho", "biet_thu", "nha_cap4", "khac"] as const;
export const MUC_THE = ["thuan", "can_bang", "can_chu_dong"] as const;
export const PHONG_THE = ["cua_chinh", "phong_ngu_chinh", "bep", "ve_sinh", "ban_tho", "phong_lam_viec"] as const;

export const NoiDungMaNha = z.object({
  v: z.literal(1),
  t: z.string().trim().max(24),
  h: z.enum(HUONG_8),
  l: z.enum(LOAI_NHA_THE).nullable(),
  /** Mức chương "Ngôi nhà này với bạn" (null khi chưa có năm sinh). */
  m: z.enum(MUC_THE).nullable(),
  /** Phòng: [mã phòng, phương, mức]. */
  p: z.array(z.tuple([z.enum(PHONG_THE), z.enum(CUNG_9), z.enum(MUC_THE).nullable()])).max(6),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaNha = z.infer<typeof NoiDungMaNha>;

const kyNha = (than: string) => b64u(createHmac("sha256", khoa()).update(`nha|${than}`).digest()).slice(0, 16);
const idx = <T extends readonly string[]>(ds: T, v: string | null) => (v == null ? -1 : ds.indexOf(v as T[number]));

/** Gói: [1, t, hướng, loại, mức, [[phòng, phương, mức], …], số ngày từ 1/1/2026] — chỉ số thay chữ để link ngắn. */
export function kyMaNha(nd: Omit<NoiDungMaNha, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaNha.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.t, HUONG_8.indexOf(x.h), idx(LOAI_NHA_THE, x.l), idx(MUC_THE, x.m),
    x.p.map(([ph, c, m]) => [PHONG_THE.indexOf(ph), CUNG_9.indexOf(c), idx(MUC_THE, m)]),
    Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyNha(than)}`;
}

export function docMaNha(ma: string, homNay = new Date()): NoiDungMaNha | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 400) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyNha(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 7 || !Array.isArray(g[5])) return null;
    const tai = <T extends readonly string[]>(ds: T, i: unknown) => (typeof i === "number" && i >= 0 ? ds[i] ?? null : null);
    const nd = NoiDungMaNha.parse({
      v: g[0], t: g[1], h: tai(HUONG_8, g[2]), l: tai(LOAI_NHA_THE, g[3]), m: tai(MUC_THE, g[4]),
      p: (g[5] as unknown[][]).map((r) => [tai(PHONG_THE, r[0]), tai(CUNG_9, r[1]), tai(MUC_THE, r[2])]),
      d: new Date(NGAY_GOC + Number(g[6]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- CN-BV: thẻ "Sơ đồ cửa hàng"
// Mã riêng miền "ch|". Chỉ mang: tên mặt bằng (người dùng tự gõ, có thể trống), hướng cửa (1 trong 8), loại hình, năm sao
// năm (năm xem — công khai), ≤ 6 khu [khu, phương, mức] engine đã đặt, phương Thành Môn. KHÔNG địa chỉ, toạ độ, độ la bàn
// chính xác, năm xây, kích thước, ngày sinh / mệnh của chủ — chủ gửi được cho thợ thi công, người góp vốn.
export const LOAI_HINH_THE = ["van_phong", "cua_hang", "quan_ca_phe", "xuong_kho"] as const;
export const KHU_THE = ["thu_ngan", "giam_doc", "phong_hop", "khu_tinh"] as const;

export const NoiDungMaCuaHang = z.object({
  v: z.literal(1),
  t: z.string().trim().max(24),
  h: z.enum(HUONG_8),
  l: z.enum(LOAI_HINH_THE),
  n: z.number().int().min(2020).max(2100),
  /** Khu: [mã khu, phương, mức]. */
  k: z.array(z.tuple([z.enum(KHU_THE), z.enum(CUNG_9), z.enum(MUC_THE).nullable()])).max(6),
  /** Phương Thành Môn (null khi không rõ năm xây / không có). */
  m: z.enum(HUONG_8).nullable(),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaCuaHang = z.infer<typeof NoiDungMaCuaHang>;

const kyCuaHang = (than: string) => b64u(createHmac("sha256", khoa()).update(`ch|${than}`).digest()).slice(0, 16);

/** Gói: [1, t, hướng, loại hình, năm, [[khu, phương, mức], …], Thành Môn, số ngày từ 1/1/2026]. */
export function kyMaCuaHang(nd: Omit<NoiDungMaCuaHang, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaCuaHang.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.t, HUONG_8.indexOf(x.h), LOAI_HINH_THE.indexOf(x.l), x.n,
    x.k.map(([k, c, m]) => [KHU_THE.indexOf(k), CUNG_9.indexOf(c), idx(MUC_THE, m)]),
    idx(HUONG_8, x.m), Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyCuaHang(than)}`;
}

export function docMaCuaHang(ma: string, homNay = new Date()): NoiDungMaCuaHang | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 400) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyCuaHang(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 8 || !Array.isArray(g[5])) return null;
    const tai = <T extends readonly string[]>(ds: T, i: unknown) => (typeof i === "number" && i >= 0 ? ds[i] ?? null : null);
    const nd = NoiDungMaCuaHang.parse({
      v: g[0], t: g[1], h: tai(HUONG_8, g[2]), l: tai(LOAI_HINH_THE, g[3]), n: g[4],
      k: (g[5] as unknown[][]).map((r) => [tai(KHU_THE, r[0]), tai(CUNG_9, r[1]), tai(MUC_THE, r[2])]),
      m: tai(HUONG_8, g[6]),
      d: new Date(NGAY_GOC + Number(g[7]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

/** Mã ?tu= suy ra từ mã thẻ (tiền tố 2 chữ + 10 hex) — để ảnh (QR), trang nhận và nút chia sẻ cùng một mã gán nguồn
 *  mà không cần lưu gì. Chỉ là nhãn đo lường (không bí mật), không định danh người. */
export function tuTuMa(tienTo: string, ma: string): string {
  return `${tienTo}.${createHash("sha256").update(`tu|${ma}`).digest("hex").slice(0, 10)}`;
}

// ---------------------------------------------------------------- UI-KD 6: thẻ "Quẻ của tôi"
// Mã riêng miền "que|". Chỉ mang: tên hiển thị (tuỳ chọn), 6 giá trị hào (6/7/8/9 — dữ kiện đã gieo), tên quẻ bản + quẻ biến
// (engine đọc lại từ 6 giá trị rồi máy chủ ký — client không tự khai tên), tên chủ đề (từ danh mục engine). KHÔNG câu hỏi,
// KHÔNG giờ gieo, KHÔNG lời đọc / mức.
export const NoiDungMaQue = z.object({
  v: z.literal(1),
  t: z.string().trim().max(24),
  g: z.array(z.number().int().min(6).max(9)).length(6),
  q: z.string().trim().min(1).max(24),
  b: z.string().trim().max(24).nullable(),
  c: z.string().trim().max(40).nullable(),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaQue = z.infer<typeof NoiDungMaQue>;

const kyQue = (than: string) => b64u(createHmac("sha256", khoa()).update(`que|${than}`).digest()).slice(0, 16);

/** Gói: [1, t, "778779", q, b|"", c|"", số ngày từ 1/1/2026]. */
export function kyMaQue(nd: Omit<NoiDungMaQue, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaQue.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.t, x.g.join(""), x.q, x.b ?? "", x.c ?? "", Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyQue(than)}`;
}

export function docMaQue(ma: string, homNay = new Date()): NoiDungMaQue | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 400) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyQue(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 7 || typeof g[2] !== "string" || !/^[6-9]{6}$/.test(g[2])) return null;
    const nd = NoiDungMaQue.parse({
      v: g[0], t: g[1], g: g[2].split("").map(Number), q: g[3], b: g[4] || null, c: g[5] || null,
      d: new Date(NGAY_GOC + Number(g[6]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- KV-THANG: thẻ "Tháng của tôi"
// Mã riêng miền "thang|". Chỉ mang: tên hiển thị (người dùng tự gõ / tên gọi), tháng + năm xem, tháng cá nhân 1–9 của
// tháng đó (engine tính, máy chủ ký — client không tự khai), danh sách NGÀY đã ghé (1–31, con số đếm, không phải huyền học).
// KHÔNG ngày sinh, KHÔNG chuỗi dài nhất, KHÔNG huy hiệu, KHÔNG hạng hội viên (tình trạng mua hàng). Tháng cá nhân + tháng
// xem lộ (ngày sinh + tháng sinh) mod 9 — cùng lớp rò rỉ 1/9 đã chấp nhận ở thẻ ngày (NHIP-1), không thêm trường nào khác
// cùng hàm ngày sinh. Gói mảng + chữ ký 16 ký tự để link ngắn.
export const NoiDungMaThang = z.object({
  v: z.literal(1),
  t: z.string().trim().min(1).max(40),
  /** Năm + tháng được tổng kết (dương lịch). */
  y: z.number().int().min(2026).max(2100),
  m: z.number().int().min(1).max(12),
  /** Tháng cá nhân 1–9 của tháng đó (engine). */
  k: z.number().int().min(1).max(9),
  /** Ngày trong tháng đã ghé Hôm nay (1–31, tăng dần, không trùng). */
  g: z.array(z.number().int().min(1).max(31)).min(1).max(31),
  /** Ngày tạo (YYYY-MM-DD) — để hết hạn. */
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaThang = z.infer<typeof NoiDungMaThang>;

const kyThang = (than: string) => b64u(createHmac("sha256", khoa()).update(`thang|${than}`).digest()).slice(0, 16);

export function kyMaThang(nd: Omit<NoiDungMaThang, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaThang.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10), g: [...new Set(nd.g)].sort((a, b) => a - b) });
  const goi = [1, x.t, x.y * 12 + x.m - 1, x.k, x.g, Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyThang(than)}`;
}

export function docMaThang(ma: string, homNay = new Date()): NoiDungMaThang | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 300) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyThang(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown;
    if (!Array.isArray(g) || g.length !== 6 || typeof g[2] !== "number") return null;
    const nd = NoiDungMaThang.parse({
      v: g[0], t: g[1], y: Math.floor(g[2] / 12), m: (g[2] % 12) + 1, k: g[3], g: g[4],
      d: new Date(NGAY_GOC + Number(g[5]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- HD-CS đợt 3: thẻ một câu trả lời hỏi đáp
// Mã riêng miền "hoi|". Chỉ mang: mảng, MỘT câu hỏi chuẩn (route đối chiếu danh mục engine trước khi ký) và khối hình dạng
// gọn (lib/the-hoi.ts — chỉ số trong danh mục cố định + con số). KHÔNG câu người dùng gõ, KHÔNG lời trả lời, KHÔNG ngày sinh.
export const NoiDungMaHoi = z.object({
  v: z.literal(1),
  m: z.enum(MANG_THE),
  c: z.string().trim().min(3).max(80),
  g: TheGon,
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaHoi = z.infer<typeof NoiDungMaHoi>;

const kyHoi = (than: string) => b64u(createHmac("sha256", khoa()).update(`hoi|${than}`).digest()).slice(0, 16);

export function kyMaHoi(nd: Omit<NoiDungMaHoi, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaHoi.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, MANG_THE.indexOf(x.m), x.c, x.g, Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyHoi(than)}`;
}

export function docMaHoi(ma: string, homNay = new Date()): NoiDungMaHoi | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 600) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyHoi(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 5) return null;
    const nd = NoiDungMaHoi.parse({
      v: g[0], m: MANG_THE[Number(g[1])], c: g[2], g: g[3],
      d: new Date(NGAY_GOC + Number(g[4]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- TR-3: thẻ "Câu trả lời của lá bài"
// Mã riêng miền "tarot|". Chỉ mang: tên hiển thị (tuỳ chọn), mã trải bài, các lá đã rút (mã lá, ngược/xuôi, tên lá, tên vị
// trí — engine đọc lại rồi máy chủ ký), ý định (mã danh mục), nhãn câu trả lời ("Chưa nên vội"…), câu nghiêng engine dựng,
// nhãn loại việc theo DANH MỤC engine ("đổi sang công việc mới"). KHÔNG câu hỏi người dùng gõ, KHÔNG ngày sinh, KHÔNG lời đọc
// từng lá.
export const NoiDungMaTarot = z.object({
  v: z.literal(1),
  t: z.string().trim().max(24),
  b: z.string().regex(/^[a-z_]{3,30}$/),
  l: z.array(z.tuple([z.string().regex(/^[a-z]{3,4}_[a-z0-9_]{1,12}$/), z.boolean(), z.string().trim().min(1).max(24), z.string().trim().min(1).max(40)])).min(1).max(10),
  y: z.string().regex(/^[a-z_]{3,20}$/),
  n: z.enum(["tien", "dieu_kien", "cho"]),
  h: z.string().trim().min(1).max(40),
  c: z.string().trim().min(1).max(200),
  w: z.string().trim().max(60).nullable(),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaTarot = z.infer<typeof NoiDungMaTarot>;

const kyTarot = (than: string) => b64u(createHmac("sha256", khoa()).update(`tarot|${than}`).digest()).slice(0, 16);

/** Gói: [1, t, b, [[id, 0|1, tên, vị trí]…], y, n, h, c, w|"", số ngày từ 1/1/2026]. */
export function kyMaTarot(nd: Omit<NoiDungMaTarot, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaTarot.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.t, x.b, x.l.map(([id, ng, ten, vt]) => [id, ng ? 1 : 0, ten, vt]), x.y, x.n, x.h, x.c, x.w ?? "",
    Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyTarot(than)}`;
}

export function docMaTarot(ma: string, homNay = new Date()): NoiDungMaTarot | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 2000) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyTarot(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 10 || !Array.isArray(g[3])) return null;
    const nd = NoiDungMaTarot.parse({
      v: g[0], t: g[1], b: g[2], l: (g[3] as unknown[][]).map((x) => [x[0], x[1] === 1, x[2], x[3]]), y: g[4], n: g[5], h: g[6], c: g[7],
      w: g[8] || null, d: new Date(NGAY_GOC + Number(g[9]) * 86_400_000).toISOString().slice(0, 10),
    });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- BT-UI: thẻ "Ba lá của tôi hôm nay"
// Mã riêng miền "bala|". Chỉ mang: tên hiển thị, số ngày cá nhân, tên quẻ đầu ngày (chung mọi người), ngày xem và — CHỈ khi
// engine báo `chia_se_tarot` (phép băm lá riêng có muối bí mật, config.LA_NGAY_MUOI) — lá Tarot của ngày (mã + tên). Không
// muối thì lá + ngày xem đủ để quét ngược ngày sinh (công thức băm công khai) → `l` = null, thẻ vẽ lá Tarot úp.
// KHÔNG ngày sinh, không họ tên, không lời đọc.
export const NoiDungMaBaLa = z.object({
  v: z.literal(1),
  t: z.string().trim().min(1).max(40),
  l: z.tuple([z.string().regex(/^[a-z]{3,4}_[a-z0-9_]{1,12}$/), z.string().trim().min(1).max(24)]).nullable(),
  n: z.number().int().min(1).max(9),
  q: z.string().trim().max(40).nullable(),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaBaLa = z.infer<typeof NoiDungMaBaLa>;

const kyBaLa = (than: string) => b64u(createHmac("sha256", khoa()).update(`bala|${than}`).digest()).slice(0, 16);

/** Gói: [1, t, mã lá|"", tên lá|"", n, q|"", số ngày (ngày xem) từ 1/1/2026]. */
export function kyMaBaLa(nd: Omit<NoiDungMaBaLa, "v">): string {
  const x = NoiDungMaBaLa.parse({ ...nd, v: 1 });
  const goi = [1, x.t, x.l?.[0] ?? "", x.l?.[1] ?? "", x.n, x.q ?? "", Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kyBaLa(than)}`;
}

export function docMaBaLa(ma: string, homNay = new Date()): NoiDungMaBaLa | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 600) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kyBaLa(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 7) return null;
    const nd = NoiDungMaBaLa.parse({ v: g[0], t: g[1], l: g[2] ? [g[2], g[3]] : null, n: g[4], q: g[5] || null,
      d: new Date(NGAY_GOC + Number(g[6]) * 86_400_000).toISOString().slice(0, 10) });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- CHANG-4: thẻ "Bản đồ sao của tôi" (Chiêm tinh)
// Mã riêng miền "sao|". Chỉ mang: tên hiển thị (tuỳ chọn), cung Mặt Trời / Mặt Trăng / Mọc (mã + tên engine trả — máy chủ
// gọi engine với ngày sinh rồi ký; client không tự khai cung), mã biến thể câu mời. Cung chưa chắc (chưa rõ giờ sinh mà
// trong ngày đổi cung; không giờ sinh → không có cung Mọc) = null. KHÔNG ngày giờ sinh, nơi sinh, độ hoàng đạo.
const CungThe = z.tuple([z.enum(CUNG_12), z.string().trim().min(1).max(16)]);
export const NoiDungMaSao = z.object({
  v: z.literal(1),
  t: z.string().trim().max(24),
  s: CungThe,
  m: CungThe.nullable(),
  a: CungThe.nullable(),
  b: z.number().int().min(0).max(2),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaSao = z.infer<typeof NoiDungMaSao>;

const kySao = (than: string) => b64u(createHmac("sha256", khoa()).update(`sao|${than}`).digest()).slice(0, 16);
const goiCung = (c: [string, string] | null) => (c ? [CUNG_12.indexOf(c[0] as (typeof CUNG_12)[number]), c[1]] : 0);
const moCung = (g: unknown) => (Array.isArray(g) && g.length === 2 ? [CUNG_12[Number(g[0])], g[1]] : null);

/** Gói: [1, t, [cung MT, tên], [cung MTr, tên]|0, [cung Mọc, tên]|0, b, số ngày từ 1/1/2026]. */
export function kyMaSao(nd: Omit<NoiDungMaSao, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaSao.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.t, goiCung(x.s), goiCung(x.m), goiCung(x.a), x.b, Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kySao(than)}`;
}

export function docMaSao(ma: string, homNay = new Date()): NoiDungMaSao | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 400) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kySao(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 7) return null;
    const nd = NoiDungMaSao.parse({ v: g[0], t: g[1], s: moCung(g[2]), m: moCung(g[3]), a: moCung(g[4]), b: g[5],
      d: new Date(NGAY_GOC + Number(g[6]) * 86_400_000).toISOString().slice(0, 10) });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- CHANG-4: thẻ "Hợp đôi chiêm tinh"
// Mã riêng miền "sao2|". Chỉ mang: tên hiển thị NGƯỜI GỬI (tuỳ chọn — người kia luôn là "người ấy", như thẻ hai người),
// cung Mặt Trời của hai người (người kia chưa chắc cung → null) và 1–3 chủ đề tương tác engine nêu (mã + tên). Không điểm
// số, không ngày giờ / nơi sinh của ai, không lời đọc từng góc chiếu.
export const NoiDungMaSao2 = z.object({
  v: z.literal(1),
  a: z.string().trim().max(24),
  s: CungThe,
  k: CungThe.nullable(),
  c: z.array(z.tuple([z.string().regex(/^[a-z_]{3,30}$/), z.string().trim().min(1).max(80)])).min(1).max(3),
  d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type NoiDungMaSao2 = z.infer<typeof NoiDungMaSao2>;

const kySao2 = (than: string) => b64u(createHmac("sha256", khoa()).update(`sao2|${than}`).digest()).slice(0, 16);

/** Gói: [1, a, [cung MT người gửi, tên], [cung MT người ấy, tên]|0, [[mã chủ đề, tên]…], số ngày từ 1/1/2026]. */
export function kyMaSao2(nd: Omit<NoiDungMaSao2, "v" | "d">, homNay = new Date()): string {
  const x = NoiDungMaSao2.parse({ ...nd, v: 1, d: homNay.toISOString().slice(0, 10) });
  const goi = [1, x.a, goiCung(x.s), goiCung(x.k), x.c, Math.round((Date.parse(x.d) - NGAY_GOC) / 86_400_000)];
  const than = b64u(Buffer.from(JSON.stringify(goi), "utf8"));
  return `${than}.${kySao2(than)}`;
}

export function docMaSao2(ma: string, homNay = new Date()): NoiDungMaSao2 | null {
  const [than, chu_ky] = ma.split(".");
  if (!than || !chu_ky || ma.length > 900) return null;
  const a = Buffer.from(chu_ky), b = Buffer.from(kySao2(than));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const g = JSON.parse(Buffer.from(than, "base64url").toString("utf8")) as unknown[];
    if (!Array.isArray(g) || g.length !== 6) return null;
    const nd = NoiDungMaSao2.parse({ v: g[0], a: g[1], s: moCung(g[2]), k: moCung(g[3]), c: g[4],
      d: new Date(NGAY_GOC + Number(g[5]) * 86_400_000).toISOString().slice(0, 10) });
    return (homNay.getTime() - Date.parse(nd.d)) / 86_400_000 <= HAN_NGAY ? nd : null;
  } catch {
    return null;
  }
}
