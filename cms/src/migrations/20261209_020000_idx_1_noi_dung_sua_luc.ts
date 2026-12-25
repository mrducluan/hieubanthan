import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// IDX-1 — cột `noi_dung_sua_luc` của Bài viết: ngày THÂN BÀI đổi lần cuối (web dùng làm lastmod / dateModified thay updatedAt,
// vốn đổi theo mọi lần lưu). Bài đang có: lấy updated_at làm mốc đầu (không có lịch sử nào tốt hơn).
// Mốc 09/12 có chủ ý (như CMS-9): các migration dữ liệu sau đó ghi bài qua Local API nên cần cột này trên DB trống.
// down: bỏ hai cột (web tự quay về updatedAt).

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "cms"."bai_viet" ADD COLUMN IF NOT EXISTS "noi_dung_sua_luc" timestamp(3) with time zone;
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN IF NOT EXISTS "version_noi_dung_sua_luc" timestamp(3) with time zone;
  UPDATE "cms"."bai_viet" SET "noi_dung_sua_luc" = "updated_at" WHERE "noi_dung_sua_luc" IS NULL;
  UPDATE "cms"."_bai_viet_v" SET "version_noi_dung_sua_luc" = "version_updated_at" WHERE "version_noi_dung_sua_luc" IS NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "cms"."bai_viet" DROP COLUMN IF EXISTS "noi_dung_sua_luc";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN IF EXISTS "version_noi_dung_sua_luc";`)
}
