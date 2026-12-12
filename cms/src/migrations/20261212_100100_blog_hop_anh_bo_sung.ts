import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { boSungAnhLo, LO_EN_DOT_1, LO_HOP_EN, LO_HOP_VI } from '../bai-khoi-tao/tao'

// BLOG-HOP đợt 2 (chủ dự án 2026-12-12: "tạo image SEO chuẩn như bản VI, đồng bộ tiêu chí") — chỉ DỮ LIỆU: bài đã đăng của
// đợt 0 (8 bài tiếng Anh) và đợt 1 (4 × 2 bài hộp dữ kiện) chưa có ảnh trong thân bài → vẽ + chèn biểu đồ số liệu / sơ đồ các
// phần / ảnh hỏi đáp (alt + chú thích theo ngôn ngữ), bài tiếng Anh vẽ lại ảnh bìa (dải chân tiếng Anh). Bài đang có nháp sửa
// dở hoặc đã có ảnh trong thân → bỏ qua. Down chỉ ghi log (ảnh mới giữ trong Thư viện, gỡ tay nếu cần).
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const lo of [LO_HOP_VI, LO_HOP_EN, LO_EN_DOT_1]) {
    try {
      const da = await boSungAnhLo(payload, req, lo)
      payload.logger.info(`${lo.nhan}: bổ sung ảnh ${da.length} bài${da.length ? `: ${da.join(', ')}` : ''}`)
    } catch (e) {
      payload.logger.error(`${lo.nhan}: chưa bổ sung được ảnh — ${(e as Error)?.message ?? e}`)
    }
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('BLOG-HOP đợt 2: không gỡ ảnh đã bổ sung (bài vẫn đúng khi có ảnh); gỡ tay trong CMS nếu cần.')
}
