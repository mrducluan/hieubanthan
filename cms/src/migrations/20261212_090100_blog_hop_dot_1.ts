import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { LO_HOP_EN, LO_HOP_VI, taoBaiKhoiTao, xoaBaiKhoiTao } from '../bai-khoi-tao/tao'

// BLOG-HOP đợt 1 (chủ dự án duyệt 2026-12-12) — chỉ DỮ LIỆU: 4 bài số liệu × 2 ngôn ngữ viết từ hộp dữ kiện engine
// (cms/src/bai-khoi-tao/hop/). Bản Việt tạo trước để bản Anh nối `ban_goc` (hreflang). Vẽ ảnh bìa, xuất bản khi qua kiểm
// định (vẫn "Gửi duyệt", chữ ký Ban biên tập). Đã có slug → bỏ qua. Down xoá bài của lô trừ bài Chủ biên đã duyệt.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const lo of [LO_HOP_VI, LO_HOP_EN]) {
    try {
      const da = await taoBaiKhoiTao(payload, req, lo)
      payload.logger.info(`${lo.nhan}: tạo ${da.length} bài${da.length ? `: ${da.join(', ')}` : ''}`)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa tạo được bài — ${(e as Error)?.message ?? e}`)
    }
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  for (const lo of [LO_HOP_EN, LO_HOP_VI]) {
    try {
      await xoaBaiKhoiTao(payload, req, lo)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa xoá được bài — ${(e as Error)?.message ?? e}`)
    }
  }
}
