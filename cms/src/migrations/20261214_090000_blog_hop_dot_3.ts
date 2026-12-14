import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { LO_HOP3_EN, LO_HOP3_VI, taoBaiKhoiTao, xoaBaiKhoiTao } from '../bai-khoi-tao/tao'

// BLOG-HOP đợt 3 (chủ dự án duyệt 2026-12-14: các mảng phương Đông) — chỉ DỮ LIỆU: 5 bài số liệu × 2 ngôn ngữ (Tử vi,
// Bát tự, Kỳ Môn, phong thuỷ, gieo quẻ) viết từ hộp dữ kiện engine; bản Anh đã qua agent đọc bản xứ soát và duyệt. Cùng luật đợt 1: Việt trước, Anh nối `ban_goc`,
// vẽ ảnh bìa, xuất bản khi qua kiểm định (vẫn "Gửi duyệt"). Đã có slug → bỏ qua. Down xoá bài của lô trừ bài đã duyệt.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const lo of [LO_HOP3_VI, LO_HOP3_EN]) {
    try {
      const da = await taoBaiKhoiTao(payload, req, lo)
      payload.logger.info(`${lo.nhan}: tạo ${da.length} bài${da.length ? `: ${da.join(', ')}` : ''}`)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa tạo được bài — ${(e as Error)?.message ?? e}`)
    }
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  for (const lo of [LO_HOP3_EN, LO_HOP3_VI]) {
    try {
      await xoaBaiKhoiTao(payload, req, lo)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa xoá được bài — ${(e as Error)?.message ?? e}`)
    }
  }
}
