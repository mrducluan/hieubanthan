import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { capNhatTarotNguoc, DAU_TAROT_NGUOC } from '../lib/blog-tarot-nguoc-so'
import { hoanTacKw6t } from '../lib/kw6t-bai-cu'

// 2026-12-21 — chỉ DỮ LIỆU: lượt soát kho Tarot theo Waite 1910 đổi nghiêng / sắc thái lá ngược, hộp dữ kiện tarot-nguoc
// sinh lại, hai bài BLOG-HOP đợt 2 "lá Tarot ngược" (vi + en) sửa số theo hộp. Migration đưa nguồn JSON mới lên bài đã xuất
// bản (thân bài, Trả lời nhanh, hỏi đáp, SEO) và vẽ lại biểu đồ số liệu. Bài có nháp đang sửa / đã "Đã duyệt" → bỏ qua, ghi log.
// Mỗi bài tự cam kết, lỗi chỉ ghi log — không chặn deploy. Chạy lại an toàn: bài có dấu không đổi thêm.
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const kq = await capNhatTarotNguoc(payload)
    for (const r of kq) payload.logger.info(`${DAU_TAROT_NGUOC}: ${r.slug} — ${r.ok ? (r.xuat_ban ? 'đã cập nhật bản đăng' : 'nháp') : 'CHƯA'}${r.ly_do ? ` (${r.ly_do})` : ''}`)
  } catch (e) {
    payload.logger.error(`${DAU_TAROT_NGUOC}: chưa áp dụng được — ${(e as Error)?.message ?? e}`)
  }
}

// Khôi phục phiên bản đã xuất bản ngay trước lần sửa (biểu đồ mới vẽ còn trong Thư viện ảnh, không xoá).
export async function down({ payload }: MigrateDownArgs): Promise<void> {
  try {
    payload.logger.info(`${DAU_TAROT_NGUOC}: đã khôi phục ${await hoanTacKw6t(payload, DAU_TAROT_NGUOC)} bài về bản trước`)
  } catch (e) {
    payload.logger.error(`${DAU_TAROT_NGUOC}: chưa khôi phục được — ${(e as Error)?.message ?? e}`)
  }
}
