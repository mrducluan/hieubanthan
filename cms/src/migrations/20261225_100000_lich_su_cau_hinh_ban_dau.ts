// Lưu trạng thái ĐANG CHẠY của 7 cấu hình chung thành bản lịch sử đầu tiên. Không có bước này, lần Lưu đầu tiên sau khi bật lịch sử
// chỉ ghi bản MỚI — bản cũ mất, đúng lúc người dùng cần quay lại nhất. Không đổi nội dung đang chạy; đã có lịch sử thì bỏ qua.
import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

const CAU_HINH = ['trang-chu', 'menu-dau-trang', 'dieu-huong', 'loi-di-tiep', 'ke-mua', 'tinh-nang', 'chu-chung'] as const
const DAU = '2000-01-01T00:00:00.000Z'   // dùng cho cấu hình chưa có ngày sửa

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  let so = 0
  for (const slug of CAU_HINH) {
    if ((await payload.countGlobalVersions({ global: slug, overrideAccess: true, req })).totalDocs) continue
    const { id, globalType, createdAt, updatedAt, ...hienTai } = await payload.findGlobal({ slug, locale: 'all', depth: 0, overrideAccess: true, showHiddenFields: true, req }) as unknown as
      Record<string, unknown> & { id?: unknown; createdAt?: string; updatedAt?: string }
    if (!id) continue   // chưa ai lưu cấu hình này → web đang dùng mặc định trong code
    const luc = String(updatedAt ?? createdAt ?? DAU)
    await payload.db.createGlobalVersion({ globalSlug: slug, versionData: { ...hienTai, createdAt: createdAt ?? luc, updatedAt: luc } as never,
      autosave: false, createdAt: luc, updatedAt: luc, req } as never)
    so += 1
  }
  payload.logger.info(`Lịch sử cấu hình chung: lưu bản đầu cho ${so}/${CAU_HINH.length} cấu hình`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Bảng lịch sử do 20261209_010000 quản lý (down của nó xoá bảng) — ở đây chỉ dọn dữ liệu.
  for (const b of ['_trang_chu_v', '_menu_dau_trang_v', '_dieu_huong_v', '_loi_di_tiep_v', '_ke_mua_v', '_tinh_nang_v', '_chu_chung_v']) {
    await db.execute(sql`DELETE FROM ${sql.identifier('cms')}.${sql.identifier(b)}`)
  }
}
