import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// BLOG-13 — trường "Mảng" của Bài viết thêm Nhân tướng & chỉ tay, Tarot, Kỳ Môn, Chiêm tinh, Hợp đôi, Lịch & tuổi (web đã
// có các mảng này ở lib/blog-mang.ts). Chỉ THÊM giá trị enum (IF NOT EXISTS). Giá trị mới dùng ở migration dữ liệu sau
// (blog_13_gan_mang) — Postgres không cho dùng giá trị enum vừa thêm trong cùng giao dịch.
// down: bài đang mang giá trị mới đổi về "chung" rồi dựng lại enum cũ.

const MOI = ['nhan_tuong', 'tarot', 'ky_mon', 'chiem_tinh', 'hop_doi', 'xem_ngay'] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const v of MOI) {
    await db.execute(sql.raw(`ALTER TYPE "cms"."enum_bai_viet_mang" ADD VALUE IF NOT EXISTS '${v}' BEFORE 'chung'`))
    await db.execute(sql.raw(`ALTER TYPE "cms"."enum__bai_viet_v_version_mang" ADD VALUE IF NOT EXISTS '${v}' BEFORE 'chung'`))
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  const ds = MOI.map((v) => `'${v}'`).join(', ')
  await db.execute(sql.raw(`
  UPDATE "cms"."bai_viet" SET "mang" = 'chung' WHERE "mang"::text IN (${ds});
  UPDATE "cms"."_bai_viet_v" SET "version_mang" = 'chung' WHERE "version_mang"::text IN (${ds});
  ALTER TABLE "cms"."bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  ALTER TABLE "cms"."bai_viet" ALTER COLUMN "mang" SET DEFAULT 'chung'::text;
  DROP TYPE "cms"."enum_bai_viet_mang";
  CREATE TYPE "cms"."enum_bai_viet_mang" AS ENUM('than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."bai_viet" ALTER COLUMN "mang" SET DEFAULT 'chung'::"cms"."enum_bai_viet_mang";
  ALTER TABLE "cms"."bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum_bai_viet_mang" USING "mang"::"cms"."enum_bai_viet_mang";
  ALTER TABLE "cms"."_bai_viet_v" ALTER COLUMN "version_mang" SET DATA TYPE text;
  ALTER TABLE "cms"."_bai_viet_v" ALTER COLUMN "version_mang" SET DEFAULT 'chung'::text;
  DROP TYPE "cms"."enum__bai_viet_v_version_mang";
  CREATE TYPE "cms"."enum__bai_viet_v_version_mang" AS ENUM('than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."_bai_viet_v" ALTER COLUMN "version_mang" SET DEFAULT 'chung'::"cms"."enum__bai_viet_v_version_mang";
  ALTER TABLE "cms"."_bai_viet_v" ALTER COLUMN "version_mang" SET DATA TYPE "cms"."enum__bai_viet_v_version_mang" USING "version_mang"::"cms"."enum__bai_viet_v_version_mang";`))
}
