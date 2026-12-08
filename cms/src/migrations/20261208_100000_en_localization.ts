import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// EN-ALL Phase 10 / QTE-1b — Payload localization ('vi' mặc định, 'en', fallback: false) + mô hình tách tài liệu theo
// ngôn ngữ cho Blog (bai_viet, chuyen_muc: ngon_ngu + ban_goc + unique (ngon_ngu, slug)).
//
// Bảo toàn 100% dữ liệu bản Việt: sao chép toàn bộ cột cũ sang bảng `*_locales` với `_locale = 'vi'` trước khi bỏ cột cũ;
// rollback (`down`) phục hồi dữ liệu `_locale = 'vi'` về lại bảng gốc rồi xoá bảng/cột đa ngôn ngữ.
// Lưu ý: trước khi chạy trên production, kiểm chứng trên Postgres thật bằng `npm run test:tich-hop` và đối chiếu schema
// với `npm run migrate:create` / `npm run generate:types`.

type CotSpec = { ten: string; kieu: string; macDinh?: string }
type BangLocaleSpec = { bang: string; parentType: 'integer' | 'varchar'; cot: CotSpec[] }

const BANG_LOCALES: BangLocaleSpec[] = [
  {
    bang: 'trang_chu', parentType: 'integer',
    cot: [
      { ten: 'thong_bao_chu', kieu: 'varchar' },
      { ten: 'banner_nhan', kieu: 'varchar' },
      { ten: 'banner_tieu_de', kieu: 'varchar' },
      { ten: 'banner_mo_ta', kieu: 'varchar' },
      { ten: 'banner_nut_chu', kieu: 'varchar' },
      { ten: 'bai_viet_tieu_de', kieu: 'varchar', macDinh: `'Bài viết mới'` },
    ],
  },
  { bang: 'menu_dau_trang_muc', parentType: 'varchar', cot: [{ ten: 'nhan', kieu: 'varchar' }] },
  { bang: 'menu_dau_trang_muc_con', parentType: 'varchar', cot: [{ ten: 'nhan', kieu: 'varchar' }, { ten: 'mo_ta', kieu: 'varchar' }] },
  {
    bang: 'dieu_huong', parentType: 'integer',
    cot: [
      { ten: 'thuong_hieu_gioi_thieu', kieu: 'varchar' },
      { ten: 'mien_tru', kieu: 'varchar' },
      { ten: 'nhan_ung_ho', kieu: 'varchar' },
    ],
  },
  { bang: 'dieu_huong_cot', parentType: 'varchar', cot: [{ ten: 'ten', kieu: 'varchar' }] },
  { bang: 'dieu_huong_cot_lien_ket', parentType: 'varchar', cot: [{ ten: 'nhan', kieu: 'varchar' }] },
  { bang: 'dieu_huong_thuong_hieu_cam_ket', parentType: 'varchar', cot: [{ ten: 'chu', kieu: 'varchar' }] },
  { bang: 'loi_di_tiep_nhom_the', parentType: 'varchar', cot: [{ ten: 'ten', kieu: 'varchar' }, { ten: 'mo_ta', kieu: 'varchar' }] },
  { bang: 'chu_chung', parentType: 'integer', cot: [{ ten: 'chu', kieu: 'jsonb' }] },
  {
    bang: 'tac_gia', parentType: 'integer',
    cot: [{ ten: 'ten', kieu: 'varchar' }, { ten: 'chuc_danh', kieu: 'varchar' }, { ten: 'gioi_thieu', kieu: 'varchar' }],
  },
  { bang: 'trang_dich', parentType: 'integer', cot: [{ ten: 'tieu_de', kieu: 'varchar' }, { ten: 'mo_ta_seo', kieu: 'varchar' }] },
  { bang: '_trang_dich_v', parentType: 'integer', cot: [{ ten: 'version_tieu_de', kieu: 'varchar' }, { ten: 'version_mo_ta_seo', kieu: 'varchar' }] },
  { bang: 'mau_cum', parentType: 'integer', cot: [{ ten: 'chu', kieu: 'jsonb' }] },
  { bang: '_mau_cum_v', parentType: 'integer', cot: [{ ten: 'version_chu', kieu: 'jsonb' }] },
  {
    bang: 'noi_dung_trang', parentType: 'integer',
    cot: [
      { ten: 'tieu_de_seo', kieu: 'varchar' },
      { ten: 'mo_ta_seo', kieu: 'varchar' },
      { ten: 'h1', kieu: 'varchar' },
      { ten: 'loi_dan', kieu: 'varchar' },
      { ten: 'chu', kieu: 'jsonb' },
    ],
  },
  {
    bang: '_noi_dung_trang_v', parentType: 'integer',
    cot: [
      { ten: 'version_tieu_de_seo', kieu: 'varchar' },
      { ten: 'version_mo_ta_seo', kieu: 'varchar' },
      { ten: 'version_h1', kieu: 'varchar' },
      { ten: 'version_loi_dan', kieu: 'varchar' },
      { ten: 'version_chu', kieu: 'jsonb' },
    ],
  },
  { bang: 'noi_dung_trang_lien_ket', parentType: 'varchar', cot: [{ ten: 'nhan', kieu: 'varchar' }] },
  { bang: '_noi_dung_trang_v_version_lien_ket', parentType: 'integer', cot: [{ ten: 'nhan', kieu: 'varchar' }] },
  { bang: 'noi_dung_trang_loi_di_tiep', parentType: 'varchar', cot: [{ ten: 'ten', kieu: 'varchar' }, { ten: 'mo_ta', kieu: 'varchar' }] },
  { bang: '_noi_dung_trang_v_version_loi_di_tiep', parentType: 'integer', cot: [{ ten: 'ten', kieu: 'varchar' }, { ten: 'mo_ta', kieu: 'varchar' }] },
  {
    bang: 'noi_dung_trang_muc', parentType: 'varchar',
    cot: [{ ten: 'tieu_de', kieu: 'varchar' }, { ten: 'noi_dung', kieu: 'jsonb' }, { ten: 'noi_dung_html', kieu: 'varchar' }],
  },
  {
    bang: '_noi_dung_trang_v_version_muc', parentType: 'integer',
    cot: [{ ten: 'tieu_de', kieu: 'varchar' }, { ten: 'noi_dung', kieu: 'jsonb' }, { ten: 'noi_dung_html', kieu: 'varchar' }],
  },
]

const KHOI_TRANG_TEN = ['anh', 'bai_viet', 'banner', 'cong_cu', 'ghi_chu', 'hoi_dap', 'keu_goi', 'loi_moi', 'nut_moi', 'trich_dan', 'van_ban', 'video']
const KHOI_TRANG_DICH_TEN = ['dau_trang', 'cong_cu', 'bai_viet', 'hoi_dap', 'loi_moi', 'van_ban']

const BANG_CO_COT_LOCALE: string[] = [
  'noi_dung_trang_doan',
  '_noi_dung_trang_v_version_doan',
  'noi_dung_trang_hoi_dap',
  '_noi_dung_trang_v_version_hoi_dap',
  ...KHOI_TRANG_TEN.flatMap((k) => [`noi_dung_trang_blocks_${k}`, `_noi_dung_trang_v_blocks_${k}`, `mau_cum_blocks_${k}`, `_mau_cum_v_blocks_${k}`]),
  ...KHOI_TRANG_DICH_TEN.flatMap((k) => [`trang_dich_blocks_${k}`, `_trang_dich_v_blocks_${k}`]),
]

const BANG_RELS_CO_LOCALE: string[] = [
  'noi_dung_trang_rels',
  '_noi_dung_trang_v_rels',
  'mau_cum_rels',
  '_mau_cum_v_rels',
  'trang_dich_rels',
  '_trang_dich_v_rels',
]

const BANG_PHIEN_BAN: string[] = ['_bai_viet_v', '_noi_dung_trang_v', '_mau_cum_v', '_trang_dich_v']

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // 1. Enum locale dùng chung + enum ngon_ngu cho Blog (tách tài liệu theo ngôn ngữ)
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "cms"."_locales" AS ENUM('vi', 'en');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "cms"."enum_bai_viet_ngon_ngu" AS ENUM('vi', 'en');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "cms"."enum__bai_viet_v_version_ngon_ngu" AS ENUM('vi', 'en');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "cms"."enum_chuyen_muc_ngon_ngu" AS ENUM('vi', 'en');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `)

  // 2. Blog: bai_viet, _bai_viet_v, chuyen_muc — thêm ngon_ngu + ban_goc + unique (ngon_ngu, slug)
  await db.execute(sql`
    ALTER TABLE "cms"."bai_viet" ADD COLUMN IF NOT EXISTS "ngon_ngu" "cms"."enum_bai_viet_ngon_ngu" DEFAULT 'vi' NOT NULL;
    ALTER TABLE "cms"."bai_viet" ADD COLUMN IF NOT EXISTS "ban_goc_id" integer;
    ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN IF NOT EXISTS "version_ngon_ngu" "cms"."enum__bai_viet_v_version_ngon_ngu" DEFAULT 'vi';
    ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN IF NOT EXISTS "version_ban_goc_id" integer;
    ALTER TABLE "cms"."chuyen_muc" ADD COLUMN IF NOT EXISTS "ngon_ngu" "cms"."enum_chuyen_muc_ngon_ngu" DEFAULT 'vi' NOT NULL;
    ALTER TABLE "cms"."chuyen_muc" ADD COLUMN IF NOT EXISTS "ban_goc_id" integer;

    ALTER TABLE "cms"."bai_viet" ADD CONSTRAINT "bai_viet_ban_goc_id_bai_viet_id_fk"
      FOREIGN KEY ("ban_goc_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "cms"."_bai_viet_v" ADD CONSTRAINT "_bai_viet_v_version_ban_goc_id_bai_viet_id_fk"
      FOREIGN KEY ("version_ban_goc_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "cms"."chuyen_muc" ADD CONSTRAINT "chuyen_muc_ban_goc_id_chuyen_muc_id_fk"
      FOREIGN KEY ("ban_goc_id") REFERENCES "cms"."chuyen_muc"("id") ON DELETE set null ON UPDATE no action;

    DROP INDEX IF EXISTS "cms"."bai_viet_slug_idx";
    CREATE INDEX IF NOT EXISTS "bai_viet_slug_idx" ON "cms"."bai_viet" USING btree ("slug");
    CREATE INDEX IF NOT EXISTS "bai_viet_ngon_ngu_idx" ON "cms"."bai_viet" USING btree ("ngon_ngu");
    CREATE INDEX IF NOT EXISTS "bai_viet_ban_goc_idx" ON "cms"."bai_viet" USING btree ("ban_goc_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "bai_viet_ngon_ngu_slug_idx" ON "cms"."bai_viet" USING btree ("ngon_ngu", "slug");

    CREATE INDEX IF NOT EXISTS "_bai_viet_v_version_version_ngon_ngu_idx" ON "cms"."_bai_viet_v" USING btree ("version_ngon_ngu");
    CREATE INDEX IF NOT EXISTS "_bai_viet_v_version_version_ban_goc_idx" ON "cms"."_bai_viet_v" USING btree ("version_ban_goc_id");

    DROP INDEX IF EXISTS "cms"."chuyen_muc_slug_idx";
    CREATE INDEX IF NOT EXISTS "chuyen_muc_slug_idx" ON "cms"."chuyen_muc" USING btree ("slug");
    CREATE INDEX IF NOT EXISTS "chuyen_muc_ngon_ngu_idx" ON "cms"."chuyen_muc" USING btree ("ngon_ngu");
    CREATE INDEX IF NOT EXISTS "chuyen_muc_ban_goc_idx" ON "cms"."chuyen_muc" USING btree ("ban_goc_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "chuyen_muc_ngon_ngu_slug_idx" ON "cms"."chuyen_muc" USING btree ("ngon_ngu", "slug");
  `)

  // 3. Cột published_locale trên bảng phiên bản khi bật localization
  for (const pb of BANG_PHIEN_BAN) {
    await db.execute(sql.raw(`
      ALTER TABLE "cms"."${pb}" ADD COLUMN IF NOT EXISTS "published_locale" "cms"."_locales";
      CREATE INDEX IF NOT EXISTS "${pb}_published_locale_idx" ON "cms"."${pb}" USING btree ("published_locale");
    `))
  }

  // 4. Tạo bảng *_locales, chuyển dữ liệu bản Việt hiện có sang _locale = 'vi', rồi bỏ cột cũ ở bảng gốc
  for (const spec of BANG_LOCALES) {
    const tLoc = `${spec.bang}_locales`
    const defs = spec.cot.map((c) => `"${c.ten}" ${c.kieu}${c.macDinh ? ` DEFAULT ${c.macDinh}` : ''}`).join(',\n      ')
    const cols = spec.cot.map((c) => `"${c.ten}"`).join(', ')
    const drops = spec.cot.map((c) => `ALTER TABLE "cms"."${spec.bang}" DROP COLUMN IF EXISTS "${c.ten}";`).join('\n    ')
    await db.execute(sql.raw(`
      CREATE TABLE IF NOT EXISTS "cms"."${tLoc}" (
        "id" serial PRIMARY KEY NOT NULL,
        "_locale" "cms"."_locales" NOT NULL,
        "_parent_id" ${spec.parentType} NOT NULL,
        ${defs}
      );
      ALTER TABLE "cms"."${tLoc}" ADD CONSTRAINT "${tLoc}_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "cms"."${spec.bang}"("id") ON DELETE cascade ON UPDATE no action;
      CREATE UNIQUE INDEX IF NOT EXISTS "${tLoc}_locale_parent_id_unique"
        ON "cms"."${tLoc}" USING btree ("_locale", "_parent_id");
      INSERT INTO "cms"."${tLoc}" ("_locale", "_parent_id", ${cols})
      SELECT 'vi'::"cms"."_locales", "id", ${cols} FROM "cms"."${spec.bang}"
      ON CONFLICT ("_locale", "_parent_id") DO NOTHING;
      ${drops}
    `))
  }

  // 5. Các mảng & khối được bản địa hoá trọn danh sách: thêm cột _locale (dữ liệu hiện có = 'vi')
  for (const t of BANG_CO_COT_LOCALE) {
    await db.execute(sql.raw(`
      ALTER TABLE "cms"."${t}" ADD COLUMN IF NOT EXISTS "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
      ALTER TABLE "cms"."${t}" ALTER COLUMN "_locale" DROP DEFAULT;
      CREATE INDEX IF NOT EXISTS "${t}_locale_idx" ON "cms"."${t}" USING btree ("_locale");
    `))
  }

  // 6. Bảng quan hệ (*_rels) chứa quan hệ trong khối đã bản địa hoá: thêm cột locale
  for (const t of BANG_RELS_CO_LOCALE) {
    await db.execute(sql.raw(`
      ALTER TABLE "cms"."${t}" ADD COLUMN IF NOT EXISTS "locale" "cms"."_locales";
      UPDATE "cms"."${t}" SET "locale" = 'vi'::"cms"."_locales" WHERE "locale" IS NULL;
      CREATE INDEX IF NOT EXISTS "${t}_locale_idx" ON "cms"."${t}" USING btree ("locale");
    `))
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // 1. Bỏ cột locale trên *_rels
  for (const t of BANG_RELS_CO_LOCALE) {
    await db.execute(sql.raw(`
      DROP INDEX IF EXISTS "cms"."${t}_locale_idx";
      ALTER TABLE "cms"."${t}" DROP COLUMN IF EXISTS "locale";
    `))
  }

  // 2. Bỏ cột _locale trên mảng/khối (giữ lại dòng 'vi', bỏ dòng 'en')
  for (const t of BANG_CO_COT_LOCALE) {
    await db.execute(sql.raw(`
      DELETE FROM "cms"."${t}" WHERE "_locale" = 'en'::"cms"."_locales";
      DROP INDEX IF EXISTS "cms"."${t}_locale_idx";
      ALTER TABLE "cms"."${t}" DROP COLUMN IF EXISTS "_locale";
    `))
  }

  // 3. Khôi phục cột bản Việt từ *_locales về bảng gốc rồi xoá *_locales
  for (const spec of [...BANG_LOCALES].reverse()) {
    const tLoc = `${spec.bang}_locales`
    const adds = spec.cot.map((c) =>
      `ALTER TABLE "cms"."${spec.bang}" ADD COLUMN IF NOT EXISTS "${c.ten}" ${c.kieu}${c.macDinh ? ` DEFAULT ${c.macDinh}` : ''};`,
    ).join('\n    ')
    const sets = spec.cot.map((c) => `"${c.ten}" = l."${c.ten}"`).join(', ')
    await db.execute(sql.raw(`
      ${adds}
      UPDATE "cms"."${spec.bang}" b
      SET ${sets}
      FROM "cms"."${tLoc}" l
      WHERE l."_parent_id" = b."id" AND l."_locale" = 'vi'::"cms"."_locales";
      DROP TABLE IF EXISTS "cms"."${tLoc}" CASCADE;
    `))
  }

  // 4. Bỏ published_locale ở bảng phiên bản
  for (const pb of BANG_PHIEN_BAN) {
    await db.execute(sql.raw(`
      DROP INDEX IF EXISTS "cms"."${pb}_published_locale_idx";
      ALTER TABLE "cms"."${pb}" DROP COLUMN IF EXISTS "published_locale";
    `))
  }

  // 5. Blog: trả slug về unique toàn cục (loại trùng slug bản 'en' trước khi tạo unique index) + bỏ ngon_ngu / ban_goc
  await db.execute(sql`
    DROP INDEX IF EXISTS "cms"."chuyen_muc_ngon_ngu_slug_idx";
    DROP INDEX IF EXISTS "cms"."chuyen_muc_ban_goc_idx";
    DROP INDEX IF EXISTS "cms"."chuyen_muc_ngon_ngu_idx";
    DROP INDEX IF EXISTS "cms"."chuyen_muc_slug_idx";
    UPDATE "cms"."chuyen_muc" e
    SET "slug" = e."slug" || '-en-' || e."id"
    WHERE e."ngon_ngu" = 'en'::"cms"."enum_chuyen_muc_ngon_ngu"
      AND e."slug" IS NOT NULL
      AND EXISTS (SELECT 1 FROM "cms"."chuyen_muc" v WHERE v."slug" = e."slug" AND v."id" <> e."id");
    ALTER TABLE "cms"."chuyen_muc" DROP CONSTRAINT IF EXISTS "chuyen_muc_ban_goc_id_chuyen_muc_id_fk";
    ALTER TABLE "cms"."chuyen_muc" DROP COLUMN IF EXISTS "ban_goc_id";
    ALTER TABLE "cms"."chuyen_muc" DROP COLUMN IF EXISTS "ngon_ngu";
    CREATE UNIQUE INDEX IF NOT EXISTS "chuyen_muc_slug_idx" ON "cms"."chuyen_muc" USING btree ("slug");

    DROP INDEX IF EXISTS "cms"."_bai_viet_v_version_version_ban_goc_idx";
    DROP INDEX IF EXISTS "cms"."_bai_viet_v_version_version_ngon_ngu_idx";
    ALTER TABLE "cms"."_bai_viet_v" DROP CONSTRAINT IF EXISTS "_bai_viet_v_version_ban_goc_id_bai_viet_id_fk";
    ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN IF EXISTS "version_ban_goc_id";
    ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN IF EXISTS "version_ngon_ngu";

    DROP INDEX IF EXISTS "cms"."bai_viet_ngon_ngu_slug_idx";
    DROP INDEX IF EXISTS "cms"."bai_viet_ban_goc_idx";
    DROP INDEX IF EXISTS "cms"."bai_viet_ngon_ngu_idx";
    DROP INDEX IF EXISTS "cms"."bai_viet_slug_idx";
    UPDATE "cms"."bai_viet" e
    SET "slug" = e."slug" || '-en-' || e."id"
    WHERE e."ngon_ngu" = 'en'::"cms"."enum_bai_viet_ngon_ngu"
      AND e."slug" IS NOT NULL
      AND EXISTS (SELECT 1 FROM "cms"."bai_viet" v WHERE v."slug" = e."slug" AND v."id" <> e."id");
    ALTER TABLE "cms"."bai_viet" DROP CONSTRAINT IF EXISTS "bai_viet_ban_goc_id_bai_viet_id_fk";
    ALTER TABLE "cms"."bai_viet" DROP COLUMN IF EXISTS "ban_goc_id";
    ALTER TABLE "cms"."bai_viet" DROP COLUMN IF EXISTS "ngon_ngu";
    CREATE UNIQUE INDEX IF NOT EXISTS "bai_viet_slug_idx" ON "cms"."bai_viet" USING btree ("slug");

    DROP TYPE IF EXISTS "cms"."enum_chuyen_muc_ngon_ngu";
    DROP TYPE IF EXISTS "cms"."enum__bai_viet_v_version_ngon_ngu";
    DROP TYPE IF EXISTS "cms"."enum_bai_viet_ngon_ngu";
    DROP TYPE IF EXISTS "cms"."_locales";
  `)
}
