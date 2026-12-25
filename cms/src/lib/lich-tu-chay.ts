// CMS-11 — lịch xuất bản chạy gần đúng giờ mà không cần thêm cron (gói Vercel hiện tại chỉ cho cron mỗi ngày một lần): web đọc CMS liên tục
// (cache 5 phút), nên mỗi lượt đọc API, tối đa 5 phút một lần, CMS xem có bài nào tới giờ hẹn rồi chạy SAU khi đã trả lời. Cron ngày vẫn là lưới
// an toàn khi web vắng. Payload đọc danh sách job rồi mới ghi "đang chạy" (không nguyên tử), nên hai bản hàm cùng thức dậy có thể đăng hai lần
// → giữ khoá tư vấn Postgres theo giao dịch: bản đến sau thấy khoá thì thôi (khoá tự nhả khi giao dịch xong hoặc bản hàm chết).
import { sql } from "@payloadcms/db-postgres";
import { after } from "next/server";
import { getPayload, type Payload, type SanitizedConfig } from "payload";
import { TIEU_DE_TAM } from "../kiem-dinh/kiem-dinh";
import type { Viec } from "./ban-lam-viec.ts";

export const CACH_MS = 5 * 60_000;
let luc = 0;
/** Đã tới lượt kiểm chưa (ghi nhận luôn lượt này). */
export function toiLuot(now = Date.now()): boolean {
  if (now - luc < CACH_MS) return false;
  luc = now;
  return true;
}

const KHOA_LICH = 911_2026;
type Drz = { transaction: <T>(f: (tx: { execute: (q: unknown) => Promise<{ rows: { ok: boolean }[] }> }) => Promise<T>) => Promise<T> };
/** Chạy `f` khi không bản hàm nào khác đang giữ khoá; có bản khác → null. */
export async function giuKhoaLich<T>(payload: Payload, f: () => Promise<T>): Promise<T | null> {
  return (payload.db as unknown as { drizzle: Drz }).drizzle.transaction(async (tx) =>
    ((await tx.execute(sql`select pg_try_advisory_xact_lock(${KHOA_LICH}) as ok`)).rows[0]?.ok ? f() : null));
}

export async function chayLichDenHan(payload: Payload, now = new Date()): Promise<number> {
  const dem = async () => (await payload.count({ collection: "payload-jobs", overrideAccess: true, where: { and: [
    { completedAt: { exists: false } }, { hasError: { not_equals: true } }, { processing: { not_equals: true } },
    { waitUntil: { less_than_equal: now.toISOString() } }, { taskSlug: { equals: "schedulePublish" } }] } } as never)).totalDocs;
  if (!(await dem())) return 0;   // phần lớn lượt kiểm dừng ở đây, không cần khoá
  return (await giuKhoaLich(payload, async () => {
    const so = await dem();   // đếm lại sau khi có khoá: bản trước có thể vừa làm xong
    if (!so) return 0;
    // Lần lượt từng việc: pool chỉ 3 kết nối và khoá đang giữ một.
    await payload.jobs.run({ limit: 20, sequential: true, where: { taskSlug: { equals: "schedulePublish" } } } as never);
    payload.logger.info({ msg: "[cms] lịch xuất bản tới giờ", so });
    return so;
  })) ?? 0;
}

type JobLich = { id: number | string; waitUntil?: string; createdAt?: string; hasError?: boolean; error?: unknown; completedAt?: string | null; input?: { type?: string; doc?: { relationTo?: string; value?: unknown } } };
export type LichLoi = { ten: string; mo: string; luc: string; ly_do: string };
const NOI: Record<string, string> = { "bai-viet": "tieu_de", "trang-dich": "tieu_de", "noi-dung-trang": "ten", "mau-cum": "ten" };
/** Lời lỗi đọc được: bỏ phần khuôn "Chưa xuất bản được — sửa các lỗi sau rồi bấm Xuất bản lại:". */
export function lyDoLich(j: Pick<JobLich, "error" | "hasError">): string {
  const e = j.error as { message?: string } | string | null | undefined, m = (typeof e === "string" ? e : e?.message ?? "").replace(/\s+/g, " ").trim();
  if (!j.hasError) return "quá giờ hẹn mà chưa chạy";
  return m ? m.replace(/^.*?(?:sửa các lỗi sau[^:]*:|Chưa xuất bản được:?)\s*/i, "").slice(0, 160) : "máy báo lỗi, không rõ lý do";
}
/** Lịch hẹn đã hỏng hoặc quá giờ hơn một tiếng mà bài vẫn chưa ở trạng thái đã hẹn. Hẹn lại, đăng tay hay bỏ bài thì tự hết. */
export async function lichHong(payload: Payload, now = new Date()): Promise<LichLoi[]> {
  const jobs = (await payload.find({ collection: "payload-jobs" as never, overrideAccess: true, limit: 60, depth: 0, sort: "-waitUntil", where: { and: [
    { taskSlug: { equals: "schedulePublish" } }, { waitUntil: { greater_than: new Date(now.getTime() - 30 * 86_400_000).toISOString() } },
    { completedAt: { exists: false } }] } as never })).docs as unknown as JobLich[];
  const ra: LichLoi[] = [], da = new Set<string>();
  for (const j of jobs) {   // mới nhất trước: mỗi bài chỉ xét lịch cuối cùng
    const kho = j.input?.doc?.relationTo ?? "", id = j.input?.doc?.value, k = `${kho}:${String(id)}`;
    if (!NOI[kho] || id == null || da.has(k)) continue;
    da.add(k);
    const luc = Date.parse(j.waitUntil ?? j.createdAt ?? "");
    if (!j.hasError && !(luc < now.getTime() - 3_600_000)) continue;   // còn chờ tới giờ
    const d = (await payload.findByID({ collection: kho as "bai-viet", id: id as number, depth: 0, overrideAccess: true, disableErrors: true })) as unknown as (Record<string, unknown> & { _status?: string }) | null;
    if (!d || d._status === (j.input?.type === "unpublish" ? "draft" : "published") && Date.parse(String(d.updatedAt)) >= luc) continue;
    const ten = String(d[NOI[kho]!] ?? "");
    ra.push({ ten: ten && ten !== TIEU_DE_TAM ? ten : "(chưa có tiêu đề)", mo: `/admin/collections/${kho}/${String(id)}`, luc: new Date(luc).toISOString(), ly_do: lyDoLich(j) });
  }
  return ra;
}
const GIO = (iso: string) => new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric" });
export const viecLich = (ds: LichLoi[]): Viec[] => (ds.length ? [{ ma: "lich_hong", ten: "Lịch hẹn không chạy được", vi_sao: "Bài đã hẹn giờ nhưng chưa lên web. Mở bài, sửa lỗi rồi xuất bản hoặc hẹn lại.", so: ds.length,
  muc: ds.slice(0, 5).map((x) => ({ ten: x.ten, mo: x.mo, phu: `Hẹn ${GIO(x.luc)}: ${x.ly_do}` })) }] : []);

export function henChayLich(config: Promise<SanitizedConfig>): void {
  if (!toiLuot()) return;
  try {
    after(async () => {
      try { await chayLichDenHan(await getPayload({ config })); }
      catch (e) { console.error("[cms] chạy lịch xuất bản lỗi:", (e as Error).message); }
    });
  } catch { /* ngoài một lượt yêu cầu của Next */ }
}
