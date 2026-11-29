import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'
import { kiemDinhBai } from '../kiem-dinh/kiem-dinh'

// BLOG-12 — chỉ DỮ LIỆU. 12 bài tình huống (~230–345 chữ, không ảnh bìa) đã bị xuất bản lên /blog ngày 29/11/2026 (lên đầu danh sách,
// thành 12 trang mỏng). Luật mới "bài dưới 450 chữ không xuất bản được" chỉ chặn lần xuất bản SAU → gỡ các bài đang xuất bản mà vướng
// đúng luật đó về bản nháp "Đang viết" (nội dung giữ nguyên; viết thêm rồi xuất bản lại được). Lỗi bất kỳ chỉ ghi log — không chặn deploy.
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const ds = await payload.find({ collection: 'bai-viet', where: { _status: { equals: 'published' } }, depth: 0, limit: 1000,
      pagination: false, overrideAccess: true })
    let go = 0
    for (const b of ds.docs as unknown as Record<string, unknown>[]) {
      const mong = kiemDinhBai(b as never).loi_chan.find((m) => m.ma === 'do_dai')
      if (!mong) continue
      try {
        const cu = String(b.ghi_chu_duyet ?? '')
        await payload.update({ collection: 'bai-viet', id: b.id as number, overrideAccess: true, context: { giuSlugGoc: true, boQuaLamMoi: true },
          data: { _status: 'draft', trang_thai_duyet: 'dang_viet',
            ghi_chu_duyet: [`BLOG-12: gỡ khỏi web vì bài quá mỏng — ${mong.thong_diep}`, cu].filter(Boolean).join('\n').slice(0, 2000) } as never })
        go++
        payload.logger.info(`BLOG-12: gỡ ${String(b.slug)} về nháp`)
      } catch (e) {
        payload.logger.error(`BLOG-12: chưa gỡ được ${String(b.slug)} — ${(e as Error)?.message ?? e}`)
      }
    }
    payload.logger.info(`BLOG-12: gỡ ${go} bài mỏng về nháp`)
  } catch (e) {
    payload.logger.error(`BLOG-12: chưa quét được bài mỏng — ${(e as Error)?.message ?? e}`)
  }
}

// Không tự đăng lại bài đã gỡ (xuất bản là quyết định của Chủ biên).
export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.info('BLOG-12: down không đăng lại bài đã gỡ — xuất bản lại thủ công sau khi viết thêm.')
}
