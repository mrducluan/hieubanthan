// KC-4 GĐ1 — Web Push phía MÁY CHỦ: mã hoá gói (RFC 8291, aes128gcm theo RFC 8188) + chữ ký VAPID (RFC 8292).
// Tự viết bằng node:crypto, KHÔNG thêm dependency (gói `web-push` là MPL-2.0 + 5 gói con — không phải MIT như tài liệu
// ghi). Đúng từng byte với test vector RFC 8291 phụ lục A (e2e/web-push.spec.ts) và đã đối chiếu `web-push` 3.6.7 làm
// oracle ngoài repo. Env: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (tạo bằng `node scripts/tao-khoa-vapid.mjs`), VAPID_SUBJECT.
import { createCipheriv, createECDH, createHmac, createPrivateKey, randomBytes, sign } from "node:crypto";

export const b64u = (b: Buffer | Uint8Array) => Buffer.from(b).toString("base64url");
export const tuB64u = (s: string) => Buffer.from(s, "base64url");
const hmac = (khoa: Buffer, ...du: Buffer[]) => { const h = createHmac("sha256", khoa); du.forEach((d) => h.update(d)); return h.digest(); };

/** Máy chủ push của trình duyệt (Chrome/Edge/Samsung qua FCM, Firefox, Safari, Edge cũ) — cùng danh sách với CHECK
 *  của bảng push_dang_ky (migration 0019). Máy chủ web chỉ POST tới các địa chỉ này. */
export const MAY_CHU_PUSH = /^https:\/\/(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\/\S+$/;

export interface DangKyPush { endpoint: string; p256dh: string; auth: string }
export interface KhoaVapid { congKhai: string; riengTu: string; chuThe: string }

export function khoaVapid(): KhoaVapid | null {
  const congKhai = process.env.VAPID_PUBLIC_KEY?.trim(), riengTu = process.env.VAPID_PRIVATE_KEY?.trim();
  if (!congKhai || !riengTu || tuB64u(congKhai).length !== 65 || tuB64u(riengTu).length !== 32) return null;
  // Khoá công khai phải suy ra được từ khoá riêng tư (dán nhầm hai lần tạo khoá → mọi lần gửi 401, 5 ngày là mất hết đăng ký).
  try {
    const e = createECDH("prime256v1"); e.setPrivateKey(tuB64u(riengTu));
    if (!e.getPublicKey().equals(tuB64u(congKhai))) return null;
  } catch { return null; }
  return { congKhai, riengTu, chuThe: chuanChuThe(process.env.VAPID_SUBJECT) };
}

/** RFC 8292: `sub` phải là "mailto:" hoặc "https:". Đặt env thiếu tiền tố ("contact@hieuban.com") thì máy chủ push của Apple trả
 *  403 BadJwtToken cho MỌI thiết bị iPhone / Mac Safari — tự thêm "mailto:" thay vì để hỏng âm thầm. */
export function chuanChuThe(v: string | undefined): string {
  const s = (v ?? "").trim();
  if (/^(mailto:|https:\/\/)\S+$/i.test(s)) return s;
  if (/^[^\s@:]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  return "mailto:contact@hieuban.com";
}

/** Mã hoá một bản ghi aes128gcm. `muoi` + `khoaMay` chỉ truyền vào khi kiểm bằng test vector; chạy thật để ngẫu nhiên. */
export function maHoa(noiDung: Buffer, uaCongKhai: Buffer, biMatAuth: Buffer, thu?: { muoi: Buffer; khoaMayRiengTu: Buffer }): Buffer {
  const ecdh = createECDH("prime256v1");
  if (thu) ecdh.setPrivateKey(thu.khoaMayRiengTu); else ecdh.generateKeys();
  const asCongKhai = ecdh.getPublicKey();                        // 65 byte, dạng không nén
  const muoi = thu?.muoi ?? randomBytes(16);
  const biMatEcdh = ecdh.computeSecret(uaCongKhai);
  // RFC 8291 §3.4: IKM = HKDF(auth_secret, ecdh_secret, "WebPush: info" || 0x00 || ua_public || as_public, 32)
  const prkKhoa = hmac(biMatAuth, biMatEcdh);
  const ikm = hmac(prkKhoa, Buffer.from("WebPush: info\0"), uaCongKhai, asCongKhai, Buffer.from([1]));
  // RFC 8188 §2.2–2.3: CEK, NONCE từ PRK = HMAC(salt, IKM)
  const prk = hmac(muoi, ikm);
  const cek = hmac(prk, Buffer.from("Content-Encoding: aes128gcm\0"), Buffer.from([1])).subarray(0, 16);
  const nonce = hmac(prk, Buffer.from("Content-Encoding: nonce\0"), Buffer.from([1])).subarray(0, 12);
  const cipher = createCipheriv("aes-128-gcm", cek, nonce);
  const ma = Buffer.concat([cipher.update(Buffer.concat([noiDung, Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([muoi, rs, Buffer.from([asCongKhai.length]), asCongKhai, ma]);
}

/** JWT VAPID ES256 cho origin của endpoint, hạn 12 giờ. */
export function jwtVapid(endpoint: string, k: KhoaVapid, bayGio = Math.floor(Date.now() / 1000)): string {
  const pub = tuB64u(k.congKhai);
  const khoa = createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", d: k.riengTu,
    x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)) } });
  const dau = b64u(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const than = b64u(Buffer.from(JSON.stringify({ aud: new URL(endpoint).origin, exp: bayGio + 12 * 3600, sub: k.chuThe })));
  const ky = sign("sha256", Buffer.from(`${dau}.${than}`), { key: khoa, dsaEncoding: "ieee-p1363" });
  return `${dau}.${than}.${b64u(ky)}`;
}

export type KetQuaGui = "ok" | "het_han" | "loi";
/** Kết quả chi tiết một lần gửi: mã HTTP của máy chủ push (0 = không tới được) + nhóm máy chủ (không lộ endpoint). */
export interface ChiTietGui { kq: KetQuaGui; ma: number; may: "google" | "apple" | "mozilla" | "microsoft" | "khac" }

export const nhomMayChu = (endpoint: string): ChiTietGui["may"] =>
  /googleapis\.com\//.test(endpoint) ? "google" : /push\.apple\.com\//.test(endpoint) ? "apple"
    : /mozilla\.com\//.test(endpoint) ? "mozilla" : /notify\.windows\.com\//.test(endpoint) ? "microsoft" : "khac";

/** Gửi một thông báo, trả mã HTTP. 404/410 = trình duyệt đã huỷ đăng ký → "het_han" (xoá). `ttl` giây máy chủ push giữ
 *  gói khi thiết bị tắt máy; `urgency` "high" cho thông báo thử (Android thức dậy ngay cả khi tiết kiệm pin). */
export async function guiPushChiTiet(dk: DangKyPush, goi: object, k: KhoaVapid,
  o: { ttl?: number; urgency?: "very-low" | "low" | "normal" | "high" } = {}): Promise<ChiTietGui> {
  const may = nhomMayChu(dk.endpoint);
  if (!MAY_CHU_PUSH.test(dk.endpoint)) return { kq: "het_han", ma: 0, may };
  const than = maHoa(Buffer.from(JSON.stringify(goi)), tuB64u(dk.p256dh), tuB64u(dk.auth));
  try {
    const r = await fetch(dk.endpoint, {
      method: "POST", body: new Uint8Array(than), redirect: "error", signal: AbortSignal.timeout(10_000),
      headers: { authorization: `vapid t=${jwtVapid(dk.endpoint, k)}, k=${k.congKhai}`, "content-encoding": "aes128gcm",
        "content-type": "application/octet-stream", ttl: String(o.ttl ?? 12 * 3600), urgency: o.urgency ?? "normal" },
    });
    if (r.ok) return { kq: "ok", ma: r.status, may };
    return { kq: r.status === 404 || r.status === 410 ? "het_han" : "loi", ma: r.status, may };
  } catch {
    return { kq: "loi", ma: 0, may };
  }
}

export async function guiPush(dk: DangKyPush, goi: object, k: KhoaVapid): Promise<KetQuaGui> {
  return (await guiPushChiTiet(dk, goi, k)).kq;
}

// ---------------------------------------------------------------- Thông báo "giàu": ảnh banner, loại (sw.js vẽ theo loại)
/** Loại thông báo → ảnh banner `/og/thong-bao` (2:1, Android + Windows + ChromeOS hiện; iPhone / macOS chỉ hiện biểu tượng).
 *  Ảnh chỉ dựng từ loại + con số + ngày (không chữ tự do) nên không chèn được nội dung lạ. */
export const LOAI_THONG_BAO = ["ngay", "thang", "tuan", "tiet", "xuan", "hai_la_so", "moc", "thu"] as const;
export type LoaiThongBao = (typeof LOAI_THONG_BAO)[number];
const SO_HOP_LE = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]);

export function anhThongBao(loai: LoaiThongBao, ngay: string, so?: number | null): string {
  const q = new URLSearchParams({ loai, d: /^\d{4}-\d{2}-\d{2}$/.test(ngay) ? ngay : "" });
  if (so != null && SO_HOP_LE.has(so)) q.set("so", String(so));
  return `/og/thong-bao?${q.toString()}`;
}

/** Ngày hôm nay theo giờ Việt Nam (UTC+7), yyyy-mm-dd. */
export const homNayVn = (ms = Date.now()) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 10);

/** Neo khối trên Hôm nay (CuonToiNeo cuộn tới khi khối đã vẽ): nhiều mốc → khối "Mốc bạn đã đánh dấu"; sáng nay / tháng
 *  cá nhân mới → thẻ hôm nay. "Hôm qua của bạn" do sw.js tự gắn #hom-qua khi thông báo có câu hỏi lại. */
export const NEO_NHAC = "/hom-nay#nhac-hom-nay", NEO_THE = "/hom-nay#the-hom-nay";

const duongTrongSite = (d: string | null | undefined) =>
  (d && /^\/[a-z0-9/_?=&.#-]{0,120}$/.test(d) && !d.startsWith("//") ? d : null);

// ---------------------------------------------------------------- EN-1C (0044): thông báo theo ngôn ngữ của thiết bị
/** Ngôn ngữ của thông báo = cột `push_dang_ky.ngon_ngu` (0044). Lời NỘI DUNG do engine soạn theo header `x-ngon-ngu`; ở đây
 *  chỉ có NHÃN giao diện cố định ("· +N mốc" ↔ "· +N more"…). Bản "vi" giữ đúng từng chữ như trước 0044. */
export type NgonNguPush = "vi" | "en";
/** Đổi đường dẫn Việt sang bản của ngôn ngữ thông báo. Tệp này giữ thuần (test `node --test` nạp thẳng) nên KHÔNG tự nạp
 *  bảng đường dẫn: nơi gọi (cron, gửi thử) truyền `duongTheo("en", …)` của lib/duong-en.ts — hàm ấy chỉ trả "/en/…" khi
 *  trang ĐÃ MỞ bản Anh, chưa mở thì giữ đường bản Việt (không trỏ vào 404). Không truyền → giữ đường bản Việt. */
export type DoiDuong = (duongVi: string) => string;
const GIU_DUONG: DoiDuong = (d) => d;
const CHU_PUSH = {
  vi: { them: "mốc", moc: "Mốc bạn đã đánh dấu", than: "Mốc bạn đã đánh dấu cho hôm nay — nhịp gợi ý, không phải dự báo.",
    than_ngan: "Mốc bạn đã đánh dấu cho hôm nay", ngay_ca_nhan: "Ngày cá nhân", sap: "vi" },
  en: { them: "more", moc: "A date you marked", than: "A date you marked for today — a suggested rhythm, not a forecast.",
    than_ngan: "A date you marked for today", ngay_ca_nhan: "Personal Day", sap: "en" },
} as const;
/** Đường dẫn theo ngôn ngữ, kiểm lại sau khi đổi (hàm đổi lạ trả đường ngoài site → giữ đường bản Việt). */
const duongNn = (d: string, nn: NgonNguPush, doi: DoiDuong) => (nn === "en" ? duongTrongSite(doi(d)) ?? d : d);

/** Gói thông báo từ các mốc của một người trong ngày (nhãn do engine soạn, đường dẫn trong site). */
export function goiThongBao(nhac: { nhan: string; duong: string | null }[], ngay: string, nn: NgonNguPush = "vi", doi: DoiDuong = GIU_DUONG) {
  const c = CHU_PUSH[nn];
  const ds = [...nhac].sort((a, b) => a.nhan.localeCompare(b.nhan, c.sap));
  const dau = ds[0] ?? { nhan: c.moc, duong: null };
  return {
    title: ds.length > 1 ? `${dau.nhan} · +${ds.length - 1} ${c.them}` : dau.nhan,
    body: c.than,
    url: duongNn((ds.length === 1 && duongTrongSite(dau.duong)) || NEO_NHAC, nn, doi),
    tag: `nhac-${ngay}`,
    loai: "moc" as LoaiThongBao,
    // Ảnh banner: /og/thong-bao chưa đọc tham số ngôn ngữ (chữ trong ảnh là danh mục cố định tiếng Việt) → cùng ảnh cho mọi ngôn ngữ.
    image: anhThongBao("moc", ngay),
    ...(nn === "en" ? { lang: "en" as const } : {}),   // sw.js: nhãn nút + `lang` của thông báo; bản Việt không mang trường này
  };
}

// ---------------------------------------------------------------- KC-4 GĐ2: sáng nay + mốc lịch (engine /v1/push/sang-nay)
export type NhomMoc = "thang_ca_nhan" | "giao_tiet" | "lap_xuan_tet" | "thang_hai_la_so" | "tuan_cua_toi";
export const NHOM_MOC: NhomMoc[] = ["thang_ca_nhan", "giao_tiet", "lap_xuan_tet", "thang_hai_la_so", "tuan_cua_toi"];
export interface MocLich { ma: string; nhom: string[]; tieu_de: string; noi_dung: string; duong: string }
export interface SangNayNgay {
  so_ngay: number; tieu_de: string; noi_dung: string;
  thang_moi: { so: number; tieu_de: string; noi_dung: string } | null;
}
export interface HoiHomQua { cau: string; /** DUYET-13: mẫu không gọi tên ý định riêng tư (sw.js dùng cho màn hình khoá). */ cau_rieng?: string; nhip: Record<string, string>; dung: string; chua_dung: string }
export interface GoiSangNay { moc_lich: MocLich[]; theo_ngay_sinh: Record<string, SangNayNgay>; hoi_hom_qua?: HoiHomQua }
/** Y3: dòng "tháng tiết mới phía cửa nhà bạn" (engine soạn từ hướng nhà) — chỉ ngày giao tiết, người đã lưu nhà vào tài khoản. */
export interface NhaTiet { noi_dung: string; duong: string }
/** Ý1 (0035): dòng đầu tháng "Tử vi và Bát tự cùng thấy …" — engine dựng từ đúng hộp tháng của Thời gian tới cho lá số
 *  trong tài khoản của người đã tự tích mốc `thang_hai_la_so`; chỉ chữ + đường dẫn trong site. */
export interface ThangHaiLaSo { tieu_de: string; noi_dung: string; duong: string; cung: boolean }
/** BT-UI đợt 3 (0036): dòng sáng thứ Hai "Tuần này của bạn" — engine dựng từ đúng dữ liệu mục tuần trên Hôm nay cho ngày
 *  sinh trong tài khoản của người đã tự tích mốc `tuan_cua_toi`; chỉ chữ + đường dẫn trong site. */
export interface TuanCuaToiPush { tieu_de: string; noi_dung: string; duong: string }
export interface NguoiNhan {
  nhac: { nhan: string; duong: string | null }[];
  sang_nay: boolean; moc_lich: string[]; ngay_sinh: string | null;
  nha_tiet?: NhaTiet | null;
  thang_hai_la_so?: ThangHaiLaSo | null;
  tuan_cua_toi?: TuanCuaToiPush | null;
}

/** Thứ Hai theo lịch (chuỗi ngày giờ VN `yyyy-mm-dd`) — chỉ để biết có nên hỏi engine; engine tự kiểm lại. */
export function laThuHai(ngay: string): boolean {
  return new Date(`${ngay}T00:00:00Z`).getUTCDay() === 1;
}

/** MỘT thông báo / ngày cho một người: mốc tự đánh dấu > mốc lịch đã chọn > sáng nay. Không có gì → null (không gửi).
 *  Chữ do engine soạn (KB); ở đây chỉ chọn và ghép. `hoi` cho sw.js hỏi lại ý định hôm qua (ý định nằm trên máy). */
/** PUSH-3 Ý4: dòng "Giờ thuận hôm nay (Kỳ Môn): …" engine rút từ bàn Kỳ Môn của ngày (không dữ liệu người dùng). */
export interface GioThuanKyMon { loi: string }

/** EN-1C: `nn` = ngôn ngữ thiết bị (mặc định "vi" — y như trước); `sn` phải là gói engine soạn ĐÚNG ngôn ngữ ấy (cron gọi engine
 *  theo nhóm ngôn ngữ). Bản "en": nhãn cố định tiếng Anh, đường dẫn qua `doi`, KHÔNG nối dòng Kỳ Môn (engine chỉ có bản Việt). */
export function ghepThongBao(n: NguoiNhan, sn: GoiSangNay | null, ngay: string, kyMon: GioThuanKyMon | null = null,
  nn: NgonNguPush = "vi", doi: DoiDuong = GIU_DUONG) {
  const c = CHU_PUSH[nn];
  const lang = nn === "en" ? { lang: "en" as const } : {};
  const rieng = n.ngay_sinh ? sn?.theo_ngay_sinh[n.ngay_sinh] ?? null : null;
  const sang = n.sang_nay ? rieng : null;
  const hoi = sn?.hoi_hom_qua ? { hoi: sn.hoi_hom_qua } : {};
  const kem = (body: string) => (sang ? `${body} · ${c.ngay_ca_nhan} ${sang.so_ngay}: ${sang.noi_dung}` : body);
  if (n.nhac.length) {
    const g = goiThongBao(n.nhac, ngay, nn, doi);
    const than = sang ? `${c.than_ngan} · ${c.ngay_ca_nhan} ${sang.so_ngay}: ${sang.noi_dung}` : g.body;
    // Ý4: ngày có việc tự đánh dấu → thêm giờ thuận Kỳ Môn (chung cho mọi người — bàn của thời điểm), chỉ khi chữ hợp lệ.
    // EN-1C: engine `/v1/push/ky-mon` với `x-ngon-ngu: en` vẫn trả dòng tiếng Việt (Kỳ Môn chưa có bản Anh) → bản "en" không nối.
    const km = nn === "vi" && kyMon && typeof kyMon.loi === "string" && /^Giờ thuận hôm nay \(Kỳ Môn\): .{3,100}\.$/.test(kyMon.loi) ? kyMon.loi : null;
    return { ...g, body: km ? `${than}\n${km}` : than, ...hoi };
  }
  const chon = new Set(n.moc_lich);
  const moc: { tieu_de: string; noi_dung: string; duong: string; nhom?: string[]; so?: number }[] = (sn?.moc_lich ?? [])
    .filter((m) => m.nhom.some((x) => chon.has(x)));
  // Ý1: mốc đầu tháng "hai lá số cùng nói" đứng trước "tháng cá nhân mới" (cá nhân hơn: dựng từ chính lá số của người đó);
  // cron chỉ gắn khi người đó tích mốc này và có lá số trong tài khoản.
  if (chon.has("thang_hai_la_so") && n.thang_hai_la_so) {
    const t = n.thang_hai_la_so;
    moc.push({ tieu_de: t.tieu_de, noi_dung: t.noi_dung, duong: t.duong, nhom: ["thang_hai_la_so"] });
  }
  if (chon.has("thang_ca_nhan") && rieng?.thang_moi) {
    moc.push({ tieu_de: rieng.thang_moi.tieu_de, noi_dung: rieng.thang_moi.noi_dung, duong: NEO_THE, nhom: ["thang_ca_nhan"], so: rieng.thang_moi.so });
  }
  // 0036: "Tuần này của bạn" (thứ Hai) đứng SAU mọi mốc hiếm hơn — trùng ngày giao tiết / đầu tháng thì thành "+1 mốc".
  if (chon.has("tuan_cua_toi") && n.tuan_cua_toi) {
    const t = n.tuan_cua_toi;
    moc.push({ tieu_de: t.tieu_de, noi_dung: t.noi_dung, duong: t.duong, nhom: ["tuan_cua_toi"] });
  }
  if (moc.length) {
    const m = moc[0]!;
    // Y3: ngày giao tiết + có hướng nhà → thay lời mời chung bằng việc cụ thể phía cửa nhà mình trong tháng tiết mới.
    // Lập xuân (cũng là mốc giao tiết) giữ lời + đường dẫn Lập xuân, chỉ nối thêm dòng nhà.
    const nha = m.nhom?.includes("giao_tiet") && n.nha_tiet ? n.nha_tiet : null;
    const lapXuan = Boolean(m.nhom?.includes("lap_xuan_tet"));
    const than = nha ? (lapXuan ? `${m.noi_dung} ${nha.noi_dung}` : nha.noi_dung) : m.noi_dung;
    // Dòng tuần đã dài (~150 ký tự) — không nối thêm "Ngày cá nhân …" (sw.js cắt thân 200 ký tự, sẽ đứt giữa câu).
    const body = m.nhom?.includes("tuan_cua_toi") ? than : kem(than);
    const loai: LoaiThongBao = lapXuan ? "xuan" : m.nhom?.includes("giao_tiet") ? "tiet" : m.nhom?.includes("tuan_cua_toi") ? "tuan"
      : m.nhom?.includes("thang_hai_la_so") ? "hai_la_so" : m.nhom?.includes("thang_ca_nhan") ? "thang" : "moc";
    return { title: moc.length > 1 ? `${m.tieu_de} · +${moc.length - 1} ${c.them}` : m.tieu_de, body,
      url: duongNn(duongTrongSite(nha && !lapXuan ? nha.duong : m.duong) ?? NEO_THE, nn, doi), tag: `nhac-${ngay}`,
      loai, image: anhThongBao(loai, ngay, loai === "thang" ? m.so : null), ...lang, ...hoi };
  }
  if (sang) return { title: sang.tieu_de, body: sang.noi_dung, url: duongNn(NEO_THE, nn, doi), tag: `nhac-${ngay}`,
    loai: "ngay" as LoaiThongBao, image: anhThongBao("ngay", ngay, sang.so_ngay), ...lang, ...hoi };
  return null;
}

// ---------------------------------------------------------------- PUSH-2: gửi thử (/api/push/thu)
const LUOT_THU = new Map<string, number[]>();
const CUA_SO = 10 * 60_000, TRAN = 3;

/** Còn lượt gửi thử không (đồng thời ghi lượt). Hàm thuần theo `bayGio` để test. */
export function conLuotThu(uid: string, bayGio = Date.now(), kho = LUOT_THU): boolean {
  const ds = (kho.get(uid) ?? []).filter((t) => bayGio - t < CUA_SO);
  if (ds.length >= TRAN) { kho.set(uid, ds); return false; }
  ds.push(bayGio); kho.set(uid, ds);
  return true;
}

