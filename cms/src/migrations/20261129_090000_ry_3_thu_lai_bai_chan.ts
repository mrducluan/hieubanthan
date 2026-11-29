import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { thuLaiBaiRankYakBiChan } from '../lib/rankyak'

// RY-3 — chỉ DỮ LIỆU. Bộ kiểm định nay nhận ra lời CẢNH BÁO nhắc "trúng số" ("Họ hứa chắc chắn giàu lên, trúng số") và cho bài có email / số
// điện thoại / Zalo (chỉ cảnh báo) → chấm lại các nháp RankYak còn kẹt "lỗi chặn", tự xuất bản bài đạt điểm. Lỗi bất kỳ chỉ ghi log.
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const kq = await thuLaiBaiRankYakBiChan(payload)
    for (const b of kq) {
      payload.logger.info(`RY-3: ${b.slug || b.rankyak_id} — ${b.loi ? `lỗi: ${b.loi}` : b.xuat_ban ? `xuất bản (${b.diem} điểm)` : `giữ nháp: ${b.ly_do ?? ''}`}`)
    }
    payload.logger.info(`RY-3: chấm lại ${kq.length} bài RankYak, xuất bản ${kq.filter((b) => b.xuat_ban).length}`)
  } catch (e) {
    payload.logger.error(`RY-3: chưa xử lý được — ${(e as Error)?.message ?? e}`)
  }
}

// Bài đã xuất bản không tự gỡ — dùng "Bỏ xuất bản" trong CMS nếu cần.
export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('RY-3: không tự gỡ bài — dùng "Bỏ xuất bản" trong CMS nếu cần.')
}
