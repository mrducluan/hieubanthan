import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

// BLOG-EN ý 6 (SEO-1 chống ăn thịt từ khoá) — chỉ DỮ LIỆU: ba bài blog "thần số học số 5 / 7 / 9" nhắm đúng từ khoá của
// trang kiến thức /than-so/y-nghia-so/so-N (trang sở hữu từ khoá). Đặt URL chuẩn (canonical) của bài về trang kiến thức:
// tín hiệu dồn về một trang, bài vẫn đọc được, vẫn trỏ về trang chính ngay đầu bài, web bỏ bài khỏi sitemap / RSS / llms.txt.
// Chỉ đặt khi ô canonical còn trống và bài không có bản nháp mới hơn. Down: xoá đúng canonical đã đặt. Lỗi chỉ ghi log.
export const BAI_SO: [string, string][] = [
  ['than-so-hoc-so-5', 'https://hieuban.com/than-so/y-nghia-so/so-5'],
  ['than-so-hoc-so-7', 'https://hieuban.com/than-so/y-nghia-so/so-7'],
  ['than-so-hoc-so-9', 'https://hieuban.com/than-so/y-nghia-so/so-9'],
]

async function dat(payload: MigrateUpArgs['payload'], tu: (c: string | null, dich: string) => string | null | undefined) {
  const da: string[] = []
  for (const [slug, dich] of BAI_SO) {
    const r = await payload.find({ collection: 'bai-viet', where: { slug: { equals: slug } }, limit: 1, depth: 0, draft: true, overrideAccess: true })
    const d = r.docs[0] as { id: number; canonical?: string | null; _status?: string } | undefined
    if (!d || d._status !== 'published') continue
    const moi = tu(d.canonical ?? null, dich)
    if (moi === undefined) continue
    await payload.update({ collection: 'bai-viet', id: d.id, data: { canonical: moi } as never, overrideAccess: true,
      context: { boQuaLamMoi: true, boQuaKiemDinh: true } })
    da.push(slug)
  }
  return da
}

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  try {
    const da = await dat(payload, (c, dich) => (c ? undefined : dich))
    payload.logger.info(`BLOG-EN canonical: ${da.length} bài${da.length ? `: ${da.join(', ')}` : ''}`)
  } catch (e) {
    payload.logger.error(`BLOG-EN canonical: chưa đặt được — ${(e as Error)?.message ?? e}`)
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  try {
    await dat(payload, (c, dich) => (c === dich ? null : undefined))
  } catch (e) {
    payload.logger.error(`BLOG-EN canonical: chưa gỡ được — ${(e as Error)?.message ?? e}`)
  }
}
