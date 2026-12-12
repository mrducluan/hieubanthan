import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { apDungBv1, DAU_BV1 } from '../lib/blog-vi-cum'
import { hoanTacKw6t } from '../lib/kw6t-bai-cu'

// BV-1 (chủ dự án giao 2026-12-11: rà toàn bộ bài blog tiếng Việt của NotFair + RankYak — gộp bài trùng từ khoá, tự bổ sung
// trường SEO / GEO / AEO còn thiếu). Chỉ DỮ LIỆU, không đổi bảng, không viết lại lời bài (đợt 2):
// gộp 17 bài vào 13 bài trụ (bài phụ thôi xuất bản, slug vào slug_cu bài trụ → web 308), từ khoá chính riêng từng bài, từ khoá
// phụ, tiêu đề viết hoa kiểu câu, bài liên quan + đoạn "Đọc tiếp" cùng cụm, kiểu dấu "hoà, thuỷ", alt ảnh bìa RankYak.
// Mỗi thao tác tự cam kết; lỗi chỉ ghi log — không chặn deploy. Chạy lại an toàn: bài đã có dấu BV-1 không đổi thêm.
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const kq = await apDungBv1(payload)
    for (const r of kq) payload.logger.info(`${DAU_BV1}: ${r.slug} — ${r.viec}: ${r.ok ? 'xong' : 'CHƯA'}${r.ly_do ? ` (${r.ly_do})` : ''}`)
    payload.logger.info(`${DAU_BV1}: xong ${kq.filter((r) => r.ok).length}/${kq.length} việc`)
  } catch (e) {
    payload.logger.error(`${DAU_BV1}: chưa áp dụng được — ${(e as Error)?.message ?? e}`)
  }
}

// Khôi phục phiên bản đã xuất bản ngay trước BV-1 của từng bài (kể cả bài phụ đã gộp → xuất bản lại). Alt ảnh không hoàn tác.
export async function down({ payload }: MigrateDownArgs): Promise<void> {
  try {
    payload.logger.info(`${DAU_BV1}: đã khôi phục ${await hoanTacKw6t(payload, DAU_BV1)} bài về bản trước`)
  } catch (e) {
    payload.logger.error(`${DAU_BV1}: chưa khôi phục được — ${(e as Error)?.message ?? e}`)
  }
}
