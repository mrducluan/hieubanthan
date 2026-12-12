import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { LO_EN_DOT_1, xuatBanLo } from '../bai-khoi-tao/tao'

// BLOG-HOP đợt 0 (chủ dự án duyệt 2026-12-12) — chỉ DỮ LIỆU: xuất bản 8 bài tiếng Anh BLOG-EN đang là nháp (vẽ ảnh bìa tiếng
// Anh khi thiếu), để /en/blog có bài và thôi noindex. Bài Kua đổi tiêu đề (đầu tiêu đề cũ "Kua Number" tranh từ khoá của công
// cụ /en/feng-shui — sổ từ khoá SO_TU_KHOA_EN), chỉ khi bản nháp còn đúng chữ cũ. Bài đã xuất bản / "Cần sửa" không đụng.
// Lỗi chỉ ghi log — không chặn deploy CMS. Down chỉ ghi log (bài đã lên web, Chủ biên bỏ xuất bản bằng tay nếu cần).
const DOI_TIEU_DE: Record<string, [string, string, string, string]> = {
  'kua-number-four-good-directions': [
    'Kua Number: Find Your Four Good Directions in Feng Shui', 'What Is a Kua Number? Your Four Good Feng Shui Directions',
    'Kua Number: Your Four Good Feng Shui Directions', 'What Is a Kua Number? Your Four Good Directions',
  ],
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  try {
    const da = await xuatBanLo(payload, req, LO_EN_DOT_1, DOI_TIEU_DE)
    payload.logger.info(`BLOG-HOP đợt 0: xuất bản ${da.length} bài tiếng Anh${da.length ? `: ${da.join(', ')}` : ''}`)
  } catch (e) {
    payload.logger.error(`BLOG-HOP đợt 0: chưa xuất bản được — ${(e as Error)?.message ?? e}`)
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('BLOG-HOP đợt 0: down không bỏ xuất bản tự động — Chủ biên chuyển bài về nháp trong CMS nếu cần.')
}
