import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { LO_HOP2_EN, LO_HOP2_VI, taoBaiKhoiTao, xoaBaiKhoiTao } from '../bai-khoi-tao/tao'

// BLOG-HOP đợt 2 (chủ dự án duyệt 2026-12-12: trụ phương Tây trước) — chỉ DỮ LIỆU: 5 bài số liệu × 2 ngôn ngữ (chiêm tinh,
// thần số học, tarot, xem tướng, chỉ tay) viết từ hộp dữ kiện engine. Cùng luật đợt 1: Việt trước, Anh nối `ban_goc`,
// vẽ ảnh bìa, xuất bản khi qua kiểm định (vẫn "Gửi duyệt"). Đã có slug → bỏ qua. Down xoá bài của lô trừ bài đã duyệt.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const lo of [LO_HOP2_VI, LO_HOP2_EN]) {
    try {
      const da = await taoBaiKhoiTao(payload, req, lo)
      payload.logger.info(`${lo.nhan}: tạo ${da.length} bài${da.length ? `: ${da.join(', ')}` : ''}`)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa tạo được bài — ${(e as Error)?.message ?? e}`)
    }
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  for (const lo of [LO_HOP2_EN, LO_HOP2_VI]) {
    try {
      await xoaBaiKhoiTao(payload, req, lo)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa xoá được bài — ${(e as Error)?.message ?? e}`)
    }
  }
}
