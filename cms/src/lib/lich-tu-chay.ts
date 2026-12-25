// CMS-11 — lịch xuất bản chạy gần đúng giờ mà không cần thêm cron (gói Vercel hiện tại chỉ cho cron mỗi ngày một lần): web đọc CMS liên tục
// (cache 5 phút), nên mỗi lượt đọc API, tối đa 5 phút một lần, CMS xem có bài nào tới giờ hẹn rồi chạy SAU khi đã trả lời. Cron ngày vẫn là lưới
// an toàn khi web vắng. Payload đánh dấu job "đang chạy" trong DB trước khi làm nên hai bản hàm song song không đăng hai lần.
import { after } from "next/server";
import { getPayload, type Payload, type SanitizedConfig } from "payload";

export const CACH_MS = 5 * 60_000;
let luc = 0;
/** Đã tới lượt kiểm chưa (ghi nhận luôn lượt này). */
export function toiLuot(now = Date.now()): boolean {
  if (now - luc < CACH_MS) return false;
  luc = now;
  return true;
}

export async function chayLichDenHan(payload: Payload, now = new Date()): Promise<number> {
  const { totalDocs } = await payload.count({ collection: "payload-jobs", overrideAccess: true, where: { and: [
    { completedAt: { exists: false } }, { hasError: { not_equals: true } }, { processing: { not_equals: true } },
    { waitUntil: { less_than_equal: now.toISOString() } }, { taskSlug: { equals: "schedulePublish" } }] } } as never);
  if (!totalDocs) return 0;
  await payload.jobs.run({ limit: 20, where: { taskSlug: { equals: "schedulePublish" } } } as never);
  payload.logger.info({ msg: "[cms] lịch xuất bản tới giờ", so: totalDocs });
  return totalDocs;
}

export function henChayLich(config: Promise<SanitizedConfig>): void {
  if (!toiLuot()) return;
  try {
    after(async () => {
      try { await chayLichDenHan(await getPayload({ config })); }
      catch (e) { console.error("[cms] chạy lịch xuất bản lỗi:", (e as Error).message); }
    });
  } catch { /* ngoài một lượt yêu cầu của Next */ }
}
