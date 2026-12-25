// CMS-15 — CMS hỏi số Search Console QUA web (GET {WEB_URL}/api/cms/google, bí mật chung CMS_WEBHOOK_SECRET): khoá Google chỉ nằm ở web.
// Nhớ 1 giờ; lỗi chỉ nhớ 1 phút để vừa nối xong là thấy ngay.
import type { BaoCaoGoogle } from "./google-bai.ts";
import { webUrl } from "./web";

export type KetQuaGoogle = { ok: true; du: BaoCaoGoogle } | { ok: false; chuaKetNoi: boolean; loi: string };
/** `ngan`: lỗi của nơi gọi chờ ngắn (bàn làm việc 6 giây) — khung trong bài chờ lâu hơn nên vẫn thử lại. */
let nho: { het: number; kq: KetQuaGoogle; ngan?: boolean } | null = null;

export async function docGoogle({ lamMoi = false, hanMs = 20_000 } = {}): Promise<KetQuaGoogle> {
  if (nho && nho.het > Date.now() && !(lamMoi && !nho.kq.ok) && !(nho.ngan && hanMs >= 15_000)) return nho.kq;
  const bi = process.env.CMS_WEBHOOK_SECRET;
  if (!bi || !process.env.WEB_URL) return { ok: false, chuaKetNoi: true, loi: "CMS chưa đặt WEB_URL và CMS_WEBHOOK_SECRET." };
  let kq: KetQuaGoogle;
  try {
    const r = await fetch(`${webUrl()}/api/cms/google`, { cache: "no-store", headers: { "x-cms-bi-mat": bi }, signal: AbortSignal.timeout(hanMs) });
    kq = r.ok ? ((await r.json()) as KetQuaGoogle) : { ok: false, chuaKetNoi: false, loi: r.status === 401 ? "CMS_WEBHOOK_SECRET ở CMS và web không giống nhau." : `Web trả lỗi ${r.status}.` };
  } catch { kq = { ok: false, chuaKetNoi: false, loi: "Web chưa trả lời." }; }
  if (kq.ok) { kq = { ok: true, du: { ...kq.du, doc_luc: new Date().toISOString() } }; nho = { het: Date.now() + 3_600_000, kq }; return kq; }
  // Lỗi tạm thời: dùng số lần đọc trước (màn hình ghi giờ đọc) nhưng chỉ 1 phút rồi thử lại.
  if (nho?.kq.ok) kq = nho.kq;
  nho = { het: Date.now() + 60_000, kq, ngan: hanMs < 15_000 };
  return kq;
}
