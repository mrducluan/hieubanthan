"use client";
// KC-4 GĐ1 — Web Push phía TRÌNH DUYỆT: đăng ký service worker (public/sw.js) + subscription CHỈ khi người dùng bấm
// "Bật nhắc", ghi thiết bị vào tài khoản qua dang_ky_push() (migration 0019, RLS chủ sở hữu). Không tự hỏi quyền khi
// mở trang. iPhone/iPad: chỉ chạy khi site đã "Thêm vào màn hình chính" (Safari 16.4+).
import { utcMay } from "@/lib/mui-gio-may";
import { supabase } from "@/lib/supabase/trinh-duyet";
import { luuNhacTaiKhoan } from "@/lib/tai-khoan-nhac";
import { dsNhacTrenMay } from "@/lib/nhac-viec";
import { dangChayApp } from "@/lib/che-do-app";
import type { PhanHoiThu } from "@/lib/push-chan-doan";
import { LA_MA_EN, maNgonNguTrang } from "@/lib/ngon-ngu";

const KHOA_BAT = "hbt.push.v1";   // = user id đã bật nhắc trên thiết bị này (nút "Nhắc tôi" tự lưu mốc vào tài khoản; máy dùng
                                  //   chung: tài khoản khác đăng nhập KHÔNG được kế thừa thiết bị khi chưa tự bấm "Bật nhắc")

export type TrangThaiPush =
  | "khong_ho_tro"     // trình duyệt không có Push API
  | "can_cai_ios"      // iPhone/iPad chưa "Thêm vào màn hình chính"
  | "bi_chan"          // người dùng đã chặn thông báo cho site
  | "dang_bat" | "chua_bat";

export const laIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);


/** Thiết bị này đang bật nhắc cho đúng tài khoản `userId`? (không có userId: cho bất kỳ tài khoản nào) */
export function pushDangBatTrenMay(userId?: string): boolean {
  try { const v = window.localStorage.getItem(KHOA_BAT); return Boolean(v) && (!userId || v === userId); } catch { return false; }
}
function datCo(userId: string | null) {
  try { if (userId) window.localStorage.setItem(KHOA_BAT, userId); else window.localStorage.removeItem(KHOA_BAT); } catch { /* riêng tư */ }
}

/** Khoá VAPID công khai; null = máy chủ chưa bật nhắc qua thông báo. */
export async function khoaMayChu(): Promise<string | null> {
  try {
    const r = await fetch("/api/push/khoa");
    return r.ok ? ((await r.json()) as { khoa?: string }).khoa ?? null : null;
  } catch { return null; }
}

async function dangKyHienTai(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration("/");
  return reg ? reg.pushManager.getSubscription() : null;
}

export async function trangThaiPush(): Promise<TrangThaiPush> {
  if (typeof window === "undefined") return "khong_ho_tro";
  const coApi = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!coApi) return laIos() && !dangChayApp() ? "can_cai_ios" : "khong_ho_tro";
  if (Notification.permission === "denied") return "bi_chan";
  const sub = await dangKyHienTai().catch(() => null);
  if (!sub) datCo(null);
  return sub && Notification.permission === "granted" ? "dang_bat" : "chua_bat";
}

const tuB64u = (s: string) => {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

/** Subscription hiện có được tạo bằng đúng khoá máy chủ hiện tại? (đổi khoá VAPID → phải đăng ký lại). */
function cungKhoa(sub: PushSubscription, khoa: Uint8Array): boolean {
  const k = sub.options?.applicationServerKey;
  if (!k) return true;   // trình duyệt không trả khoá → không kết luận được, giữ
  const a = new Uint8Array(k);
  return a.length === khoa.length && a.every((x, i) => x === khoa[i]);
}

/** EN-1C (0044): ngôn ngữ thông báo của thiết bị = ngôn ngữ trang đang xem lúc người dùng BẤM bật nhắc (trang /en → "en"). */
type NgonNguThietBi = "vi" | "en";
const ngonNguTrang = (): NgonNguThietBi => (LA_MA_EN.test(maNgonNguTrang()) ? "en" : "vi");

/** `nn` = ngôn ngữ ghi kèm thiết bị (0044); null = không gửi (bản 3 tham số — DB ghi "vi"). KM-TZ (0045): kèm độ lệch múi giờ
 *  của máy (`utcMay`, chỉ một con số) để cron đọc giờ thuận Kỳ Môn theo đồng hồ nơi người dùng ở. DB chưa chạy 0045 / 0044
 *  → PostgREST không tìm thấy bản nhiều tham số (PGRST202) → gọi lại bản ít tham số hơn, bật nhắc không hỏng vì thiếu migration. */
async function ghiThietBi(sub: PushSubscription, nn: NgonNguThietBi | null, utc: number | null = utcMay()): Promise<void> {
  const j = sub.toJSON();
  const sb = await supabase();
  if (!sb || !j.endpoint || !j.keys?.p256dh || !j.keys.auth) throw new Error("Tài khoản chưa được bật trên hệ thống.");
  const ba = { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth };
  const thieuHam = (e: { code?: string; message?: string } | null) => !!e && (e.code === "PGRST202" || /could not find the function/i.test(e.message ?? ""));
  const luot = [
    ...(utc !== null ? [{ ...ba, p_ngon_ngu: nn ?? "vi", p_utc: utc }] : []),
    ...(nn ? [{ ...ba, p_ngon_ngu: nn }] : []),
    ba,
  ];
  let error: { code?: string; message?: string } | null = null;
  for (const than of luot) {
    ({ error } = await sb.rpc("dang_ky_push", than));
    if (!thieuHam(error)) break;
  }
  if (error) throw new Error("Chưa lưu được thiết bị (máy chủ có thể chưa bật nhắc qua thông báo).");
}

/** Bật nhắc trên thiết bị này. Ném lỗi có lời giải thích nếu không được. Mốc sắp tới đang lưu trên máy được chép lên
 *  tài khoản (người dùng đã đồng ý ở nút bật — máy chủ cần mốc để biết ngày gửi). */
export async function batPush(userId: string): Promise<void> {
  const khoa = await khoaMayChu();
  if (!khoa) throw new Error("Nhắc qua thông báo chưa được bật trên hệ thống.");
  const quyen = await Notification.requestPermission();
  if (quyen !== "granted") throw new Error("Bạn chưa cho phép thông báo — có thể bật lại trong phần cài đặt trang của trình duyệt.");
  const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  await navigator.serviceWorker.ready;
  const khoaByte = tuB64u(khoa);
  let sub = await reg.pushManager.getSubscription();
  if (sub && !cungKhoa(sub, khoaByte)) { await sub.unsubscribe().catch(() => false); sub = null; }   // máy chủ đã đổi khoá VAPID
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: khoaByte });
  await ghiThietBi(sub, ngonNguTrang());   // người dùng vừa bấm bật / bật lại → ngôn ngữ thông báo theo trang đang xem
  datCo(userId);
  const homNay = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  await Promise.all(dsNhacTrenMay().filter((n) => n.ngay >= homNay).map((n) => luuNhacTaiKhoan(userId, n).catch(() => null)));
}

/** Tắt nhắc trên thiết bị này: huỷ subscription + xoá khỏi tài khoản. Mốc trong tài khoản giữ nguyên. */
export async function tatPush(): Promise<void> {
  const sub = await dangKyHienTai().catch(() => null);
  datCo(null);
  if (!sub) return;
  const endpoint = sub.endpoint;
  await sub.unsubscribe().catch(() => false);
  const sb = await supabase();
  if (sb) await sb.from("push_dang_ky").delete().eq("endpoint", endpoint);
}

/** Khi mở trang với thiết bị đang có subscription: CHỈ ĐỌC — tài khoản hiện tại có đúng thiết bị này trong `push_dang_ky`
 *  không. Ghi lại chỉ khi (a) trình duyệt vừa tự đổi subscription (sw.js báo "push_doi", `doiMoi = true`) hoặc (b) cờ trên
 *  máy ghi đúng tài khoản này mà máy chủ không còn endpoint hiện tại (đổi subscription lúc trang đóng). Tài khoản khác đăng
 *  nhập trên máy này → false, không chuyển thiết bị (phải tự bấm "Bật nhắc"). Khoá máy chủ đổi → tắt, trả false. */
export async function dongBoThietBi(userId: string, doiMoi = false): Promise<boolean> {
  const sub = await dangKyHienTai().catch(() => null);
  if (!sub) return false;
  const khoa = await khoaMayChu();
  if (khoa && !cungKhoa(sub, tuB64u(khoa))) { await tatPush(); return false; }
  const sb = await supabase();
  if (!sb) return false;
  // KM-TZ (0045): đọc kèm múi giờ + ngôn ngữ đã ghi; chưa chạy 0045 (không có cột) → đọc như cũ.
  let hang = await sb.from("push_dang_ky").select("id,utc,ngon_ngu").eq("endpoint", sub.endpoint).maybeSingle();   // RLS: chỉ hàng của mình
  const co0045 = !hang.error;
  if (hang.error) hang = await sb.from("push_dang_ky").select("id").eq("endpoint", sub.endpoint).maybeSingle();
  const data = hang.data as { id: string; utc?: number | string | null; ngon_ngu?: string | null } | null;
  if (data) {
    // EN-1C: đang đăng ký → KHÔNG đổi ngôn ngữ theo trang đang mở. KM-TZ: người dùng đi sang múi giờ khác (độ lệch của máy
    // khác số đã ghi) → ghi lại đúng thiết bị này với múi giờ mới, giữ ngôn ngữ đã ghi.
    const u = utcMay();
    if (co0045 && u !== null && (data.utc === null || data.utc === undefined || Number(data.utc) !== u)) {
      await ghiThietBi(sub, data.ngon_ngu === "en" ? "en" : "vi", u).catch(() => null);
    }
    datCo(userId); return true;
  }
  if (!doiMoi && !pushDangBatTrenMay(userId)) return false;
  // EN-1C: ghi lại vì trình duyệt tự đổi subscription (không phải người dùng bấm) → giữ ngôn ngữ đã chọn = của thiết bị
  // đăng ký gần nhất trong tài khoản (RLS: chỉ hàng của mình). Không còn hàng nào → theo trang đang mở; chưa chạy 0044
  // (không có cột) → bản 3 tham số như cũ.
  const cu = await sb.from("push_dang_ky").select("ngon_ngu").order("tao_luc", { ascending: false }).limit(1).maybeSingle();
  const nn: NgonNguThietBi | null = cu.error ? null
    : cu.data ? ((cu.data as { ngon_ngu?: string | null }).ngon_ngu === "en" ? "en" : "vi") : ngonNguTrang();
  try { await ghiThietBi(sub, nn); datCo(userId); return true; } catch { return false; }
}

// ---------------------------------------------------------------- KC-4 GĐ2: tuỳ chọn nhận thêm (push_tuy_chon, 0020)
export type MocLichChon = "thang_ca_nhan" | "giao_tiet" | "lap_xuan_tet" | "thang_hai_la_so" | "tuan_cua_toi";   // thang_hai_la_so: 0035 · tuan_cua_toi: 0036
export interface TuyChonPush { sang_nay: boolean; moc_lich: MocLichChon[] }
export const TUY_CHON_RONG: TuyChonPush = { sang_nay: false, moc_lich: [] };   // không tích sẵn

/** null = máy chủ chưa chạy 0020 (ẩn phần tuỳ chọn). */
export async function docTuyChon(userId: string): Promise<TuyChonPush | null> {
  const sb = await supabase();
  if (!sb) return null;
  const { data, error } = await sb.from("push_tuy_chon").select("sang_nay,moc_lich").eq("user_id", userId).maybeSingle();
  if (error) return null;
  return data ? { sang_nay: Boolean(data.sang_nay), moc_lich: (data.moc_lich ?? []) as MocLichChon[] } : TUY_CHON_RONG;
}
export async function luuTuyChon(userId: string, t: TuyChonPush): Promise<void> {
  const sb = await supabase();
  if (!sb) throw new Error("Tài khoản chưa được bật trên hệ thống.");
  const { error } = await sb.from("push_tuy_chon").upsert({ user_id: userId, sang_nay: t.sang_nay, moc_lich: t.moc_lich }, { onConflict: "user_id" });
  if (error) throw new Error("Chưa lưu được tuỳ chọn.");
}
/** "Sáng nay của bạn" cần ngày + tháng sinh trong hồ sơ tài khoản (bảng ho_so). */
export async function coHoSoTaiKhoan(userId: string): Promise<boolean> {
  const sb = await supabase();
  if (!sb) return false;
  const { data } = await sb.from("ho_so").select("user_id").eq("user_id", userId).maybeSingle();
  return Boolean(data);
}

// ---------------------------------------------------------------- PUSH-2: kiểm tra + gửi thử

/** "Xem thử trên máy": hiện thông báo NGAY trên thiết bị này (không qua máy chủ) bằng đúng các tuỳ chọn của sw.js —
 *  thấy được → máy đã cho phép thông báo; không thấy → hỏng ở cài đặt hệ điều hành, không phải ở máy chủ. */
export async function xemThuTrenMay(): Promise<void> {
  if (Notification.permission !== "granted") throw new Error("Thiết bị chưa cho phép thông báo.");
  const reg = await navigator.serviceWorker.getRegistration("/") ?? await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  await navigator.serviceWorker.ready;
  const ngay = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  await reg.showNotification("Xem thử: thông báo trên thiết bị này", {
    body: "Thiết bị này hiện được thông báo của Hiểu Bản Thân. Bước tiếp: “Gửi thử từ máy chủ” để kiểm cả đường gửi buổi sáng.",
    icon: "/bieu-tuong/192", badge: "/bieu-tuong/badge", tag: "xem-thu", lang: "vi", silent: false,
    data: { url: "/hom-nay" },
    // Trường không có trong kiểu TS của DOM (image, vibrate, renotify) — trình duyệt nào hỗ trợ thì dùng.
    ...({ image: `/og/thong-bao?loai=thu&d=${ngay}`, vibrate: [90, 50, 90], renotify: true } as object),
  });
}

/** Gửi thử qua máy chủ tới mọi thiết bị của tài khoản. */
export async function guiThuMayChu(): Promise<PhanHoiThu> {
  try {
    const r = await fetch("/api/push/thu", { method: "POST" });
    const j = (await r.json().catch(() => ({}))) as PhanHoiThu;
    return r.ok ? j : { loi: j.loi ?? `Máy chủ trả lỗi ${r.status}.` };
  } catch { return { loi: "Không kết nối được máy chủ." }; }
}

/** Phiên bản sw.js đang chạy (null = chưa có service worker / bản rất cũ không trả lời). */
export async function phienBanSw(): Promise<string | null> {
  const reg = await navigator.serviceWorker?.getRegistration("/").catch(() => undefined);
  const sw = reg?.active;
  if (!sw) return null;
  return new Promise((ok) => {
    const t = window.setTimeout(() => ok(null), 1500);
    navigator.serviceWorker.addEventListener("message", function nghe(e: MessageEvent) {
      if (e.data?.loai === "phien_ban_sw") { window.clearTimeout(t); navigator.serviceWorker.removeEventListener("message", nghe); ok(String(e.data.ban)); }
    });
    sw.postMessage({ loai: "phien_ban_sw" });
  });
}
