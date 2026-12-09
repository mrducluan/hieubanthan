"use client";
// SAO-2 — phía trình duyệt: mọi lời gọi có thể gặp "cửa Sao" (402 + can) đi qua fetchSao. Hộp thoại dùng chung
// (components/sao/HopThoaiSao, gắn ở layout) hỏi người dùng: đăng nhập / đồng ý trừ Sao / nạp nhanh.
// Đồng ý trừ Sao → gửi lại đúng yêu cầu kèm header x-dong-y-sao: 1 (máy chủ trừ SAU khi trả lời được).
import { LA_MA_EN, maNgonNguTrang } from "@/lib/ngon-ngu";
import { dauTruongPhai } from "@/lib/truong-phai";
import type { UuDai } from "@/lib/uu-dai";

export type CanSao = "dang_nhap" | "xac_nhan_sao" | "nap";
export type YeuCauSao = {
  can: CanSao; error: string; gia?: number; so_du?: number; tran?: number; thuong?: number | null;
  /** Khách hết lượt hỏi: số câu miễn phí mỗi ngày khi có tài khoản (gia = giá mỗi câu vượt lượt). */
  tran_tk?: number;
  /** can = nap: tài khoản chưa nhận Sao chào mừng → số Sao nhận được khi lưu hồ sơ vào tài khoản (null = đã nhận). */
  chao_mung?: number | null;
  /** "hoi" = hỏi đáp vượt lượt · "luan_giai" = mở khoá báo cáo · "nhiem_vu" = khách bấm nhận Sao nhiệm vụ (SAO-3) */
  nguon: "hoi" | "luan_giai" | "nhiem_vu"; mo_dun?: string;
  /** UD-2: đợt ưu đãi có hạn đang áp cho báo cáo này (gia = giá ưu đãi). */
  uu_dai?: UuDai;
};

type Nghe = (y: YeuCauSao) => Promise<boolean>;
let nghe: Nghe | null = null;

export function dangKyHopThoaiSao(f: Nghe): () => void {
  nghe = f;
  return () => { if (nghe === f) nghe = null; };
}

/** Mở hộp thoại; trả true khi người dùng đồng ý dùng Sao (can = xac_nhan_sao) hoặc vừa nhận đủ Sao (can = nap). */
export function hoiSao(y: YeuCauSao): Promise<boolean> {
  return nghe ? nghe(y) : Promise.resolve(false);
}

export const TU_DONG_Y = "sao:tu-dong-y";   // "không hỏi lại trong phiên này" (sessionStorage)
export const QUAY_VE = "sao:quay-ve";       // trang cần quay lại sau khi nạp / đăng nhập (sessionStorage)
/** Header đánh dấu lượt mở khoá do người dùng BẤM (không phải lượt tự mở lại) — máy chủ bỏ qua. */
export const MO_BAM = "x-mo-bam";

/** Báo cáo đang chờ mở (người dùng bấm "Mở toàn bộ" rồi đi đăng nhập / nạp): localStorage để sống qua tab mới
 *  (link trong thư) — gắn đúng route + người (dữ liệu sinh), hết hạn sau 30 phút. Người dùng bấm "Để sau" thì xoá. */
const CHO_MO = "lg:cho-mo";
const CHO_MO_HAN = 30 * 60_000;
const vanTay = (x: unknown) => { const s = JSON.stringify(x) ?? ""; let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
export function ghiChoMo(duong: string, nguoi: unknown): void {
  try { localStorage.setItem(CHO_MO, JSON.stringify({ d: duong, k: vanTay(nguoi), t: Date.now() })); } catch { /* chế độ riêng tư */ }
}
export function xoaChoMo(): void { try { localStorage.removeItem(CHO_MO); } catch { /* bỏ qua */ } }
export function dangChoMo(duong: string, nguoi: unknown): boolean {
  try {
    const v = JSON.parse(localStorage.getItem(CHO_MO) ?? "null") as { d?: string; k?: string; t?: number } | null;
    if (!v) return false;
    if (!v.t || Date.now() - v.t > CHO_MO_HAN) { xoaChoMo(); return false; }
    return v.d === duong && v.k === vanTay(nguoi);
  } catch { return false; }
}

/** EN-ALL GĐ 3d — trang Anh được rewrite (vd /en/bazi → /bat-tu) gọi CÙNG route API với trang Việt; route API không qua
 *  proxy nên trình duyệt tự gửi `x-ngon-ngu` (đọc <html lang>). Route chuyển tiếp header này tới engine (`dauNguoiGoi`).
 *  Chỉ route trong site; trang Việt không gửi gì (lời gọi bản Việt giữ nguyên từng byte). */
export function kemNgonNgu(url: string, init: RequestInit = {}): RequestInit {
  const nn = maNgonNguTrang();
  if (!url.startsWith("/") || url.startsWith("//")) return init;
  // TP-1: công tắc trường phái đang chọn (vd Dương Công theo sách Hiệp Kỷ) đi cùng mọi lượt gọi /api/* cùng site.
  const tp = dauTruongPhai();
  if (nn === "vi" && !Object.keys(tp).length) return init;
  const h = new Headers(init.headers);
  if (nn !== "vi" && !h.has("x-ngon-ngu")) h.set("x-ngon-ngu", nn);
  for (const [k, v] of Object.entries(tp)) if (!h.has(k)) h.set(k, v);
  return { ...init, headers: h };
}

function doc(k: string): string | null { try { return sessionStorage.getItem(k); } catch { return null; } }

/** fetch có xử lý cửa Sao. Trả Response cuối cùng (402 nếu người dùng chưa đồng ý / cần đăng nhập / cần nạp). */
export async function fetchSao(url: string, init: RequestInit, nguon: YeuCauSao["nguon"]): Promise<Response> {
  init = kemNgonNgu(url, init);
  const r = await fetch(url, init);
  if (r.status !== 402) return r;
  const d = (await r.clone().json().catch(() => null)) as Omit<YeuCauSao, "nguon"> | null;
  if (!d?.can) return r;
  // Mở khoá báo cáo khi chưa đăng nhập: không hiện hộp thoại trung gian — đi thẳng tới trang đăng nhập (bớt một lần
  // bấm). Báo cáo đã được ghi "chờ mở" (ghiChoMo) nên đăng nhập xong quay về tự mở đúng báo cáo này. Lời hứa không
  // trả về để nút giữ trạng thái "Đang mở…" trong lúc chuyển trang (không loé lời báo lỗi).
  // Chỉ khi người dùng BẤM (header MO_BAM) — lượt tự mở lại sau khi quay về vẫn hiện hộp (có "Để sau"), tránh vòng lặp
  // chuyển trang khi người dùng bỏ dở việc đăng nhập.
  if (d.can === "dang_nhap" && nguon === "luan_giai" && new Headers(init.headers).has(MO_BAM) && typeof window !== "undefined") {
    const tiep = `${window.location.pathname}${window.location.search}`;
    try { sessionStorage.setItem(QUAY_VE, tiep); } catch { /* chế độ riêng tư */ }
    const qua = typeof d.thuong === "number" && d.thuong > 0 ? `&qua=${d.thuong}` : "";
    const dangNhap = LA_MA_EN.test(maNgonNguTrang()) ? "/en/sign-in" : "/dang-nhap";
    window.location.assign(`${dangNhap}?tiep=${encodeURIComponent(tiep)}&tu=bao_cao${qua}`);
    return new Promise<Response>(() => {});
  }
  const dongY = d.can === "xac_nhan_sao" && doc(TU_DONG_Y) === "1" ? true : await hoiSao({ ...d, nguon });
  if (!dongY || d.can === "dang_nhap") return r;
  const h = new Headers(init.headers);
  if (d.can === "xac_nhan_sao") h.set("x-dong-y-sao", "1");
  // can = nap + true: vừa nhận Sao chào mừng → gửi lại đúng yêu cầu (máy chủ tự hỏi đồng ý nếu là câu hỏi).
  return d.can === "nap" ? fetchSao(url, { ...init, headers: h }, nguon) : fetch(url, { ...init, headers: h });
}
