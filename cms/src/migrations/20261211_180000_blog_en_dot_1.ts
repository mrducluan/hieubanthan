import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { LO_EN_DOT_1, taoBaiKhoiTao, xoaBaiKhoiTao } from '../bai-khoi-tao/tao'

// BLOG-EN ý 4 — chỉ DỮ LIỆU, không đổi bảng: 8 bài tiếng Anh đầu cho /en/blog thành BÀI NHÁP "Gửi duyệt" (không xuất bản).
// Đã có slug → bỏ qua. Down chỉ xoá bài chưa từng xuất bản. Lỗi chỉ ghi log — không chặn deploy CMS.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  try {
    const da = await taoBaiKhoiTao(payload, req, LO_EN_DOT_1)
    payload.logger.info(`BLOG-EN: tạo ${da.length} bài nháp tiếng Anh${da.length ? `: ${da.join(', ')}` : ''}`)
  } catch (e) {
    payload.logger.error(`BLOG-EN: chưa tạo được bài nháp tiếng Anh — ${(e as Error)?.message ?? e}`)
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  try {
    await xoaBaiKhoiTao(payload, req, LO_EN_DOT_1)
  } catch (e) {
    payload.logger.error(`BLOG-EN: chưa xoá được bài nháp tiếng Anh — ${(e as Error)?.message ?? e}`)
  }
}
