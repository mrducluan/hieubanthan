import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { DAU_BV2, vietLaiTru } from '../lib/blog-vi-tru'
import { hoanTacKw6t } from '../lib/kw6t-bai-cu'

// BV-2 (chủ dự án duyệt 2026-12-14) — chỉ DỮ LIỆU: viết lại 13 bài trụ blog tiếng Việt đã gom ở BV-1 (thân bài, Trả lời
// nhanh, hỏi đáp, nguồn, mô tả SEO) từ src/bai-khoi-tao/tru-dot-2, số liệu từ hộp dữ kiện engine; giữ slug, slug cũ, ảnh
// bìa, ảnh trong bài. Ghi nháp rồi tự xuất bản khi đạt luật BLOG-10 (≥ 85 điểm…); không đạt thì bản đang đăng giữ nguyên.
// Mỗi bài tự cam kết, lỗi chỉ ghi log — không chặn deploy. Chạy lại an toàn: bài có dấu BV-2 không đổi thêm.
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const kq = await vietLaiTru(payload)
    for (const r of kq) payload.logger.info(`${DAU_BV2}: ${r.slug} — ${r.ok ? (r.xuat_ban ? 'đã xuất bản' : 'nháp') : 'CHƯA'}${r.ly_do ? ` (${r.ly_do})` : ''}`)
  } catch (e) {
    payload.logger.error(`${DAU_BV2}: chưa áp dụng được — ${(e as Error)?.message ?? e}`)
  }
}

// Khôi phục phiên bản đã xuất bản ngay trước BV-2 của từng bài (biểu đồ mới vẽ còn trong Thư viện ảnh, không xoá).
export async function down({ payload }: MigrateDownArgs): Promise<void> {
  try {
    payload.logger.info(`${DAU_BV2}: đã khôi phục ${await hoanTacKw6t(payload, DAU_BV2)} bài về bản trước`)
  } catch (e) {
    payload.logger.error(`${DAU_BV2}: chưa khôi phục được — ${(e as Error)?.message ?? e}`)
  }
}
