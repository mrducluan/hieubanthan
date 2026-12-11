import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { nguonGoiY } from '../hooks/goiYNguon'

// BLOG-EN ý 5 — chỉ DỮ LIỆU: bài ĐÃ xuất bản mà mục "Nguồn tham khảo" còn trống được điền nguồn từ link tới trang uy tín
// CÓ SẴN trong thân bài (cùng luật hook goiYNguon, không bịa nguồn). Bỏ qua bài đang có bản nháp mới hơn (không đè việc
// biên tập dở). Down: không làm gì (nguồn lấy từ chính bài, giữ lại vô hại). Lỗi chỉ ghi log.
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const ds = await payload.find({ collection: 'bai-viet', where: { _status: { equals: 'published' } }, limit: 2000, depth: 0, draft: false, overrideAccess: true })
    const da: string[] = []
    for (const d of ds.docs) {
      const ng = nguonGoiY(d as never)
      if (!ng.length) continue
      const moi = await payload.findByID({ collection: 'bai-viet', id: d.id, depth: 0, draft: true, overrideAccess: true })
      if ((moi as { _status?: string })._status !== 'published') continue
      await payload.update({ collection: 'bai-viet', id: d.id, data: { nguon: ng } as never, overrideAccess: true,
        context: { boQuaLamMoi: true, boQuaKiemDinh: true } })
      da.push(`${d.slug} (${ng.length})`)
    }
    payload.logger.info(`BLOG-EN nguồn: điền ${da.length} bài${da.length ? `: ${da.join(', ')}` : ''}`)
  } catch (e) {
    payload.logger.error(`BLOG-EN nguồn: chưa điền được — ${(e as Error)?.message ?? e}`)
  }
}

export async function down(_: MigrateDownArgs): Promise<void> {}
