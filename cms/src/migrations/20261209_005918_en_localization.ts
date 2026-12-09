import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// QTE-1b — CMS lai: global giao diện + chữ của Trang website / Mẫu cụm dùng `localization` (vi mặc định, en);
// Bài viết / Chuyên mục mỗi ngôn ngữ một tài liệu (cột `ngon_ngu`, `ban_goc`), slug duy nhất theo (ngon_ngu, slug).
//
// Tệp này do `payload migrate:create en_localization` SINH (lược đồ + tệp .json đi kèm), rồi sửa tay ĐÚNG BA CHỖ
// vì bản sinh tự động xoá cột cũ mà không chép dữ liệu:
//   1. up, bước 1: `ADD COLUMN "_locale" … NOT NULL` thêm `DEFAULT 'vi'` (bảng đang có dòng thì NOT NULL trần sẽ lỗi);
//      bước 2 gỡ DEFAULT để khớp lược đồ Payload.
//   2. up, bước 2 (thêm): chép chữ tiếng Việt đang có sang dòng locale `vi` của bảng *_locales, gắn locale `vi` cho
//      quan hệ nằm trong khối, TRƯỚC khi bước 3 xoá cột cũ.
//   3. down: dựng lại cột cũ → chép ngược từ locale `vi` → rồi mới xoá bảng *_locales. Dữ liệu locale `en` mất khi down;
//      bài / chuyên mục tiếng Anh (nếu có) được gỡ xuất bản và đổi slug thành `<slug>-en-<id>` để không lẫn vào bản Việt.
// Đã chạy up / down / up trên DB có dữ liệu của main và trên DB trống (cms/tests/en-localization.ts).

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Bước 1 — lược đồ mới (bản sinh tự động).
  await db.execute(sql`
   CREATE TYPE "cms"."_locales" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum_bai_viet_ngon_ngu" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum__bai_viet_v_version_ngon_ngu" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum__bai_viet_v_published_locale" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum_chuyen_muc_ngon_ngu" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum__trang_dich_v_published_locale" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum__noi_dung_trang_v_published_locale" AS ENUM('vi', 'en');
  CREATE TYPE "cms"."enum__mau_cum_v_published_locale" AS ENUM('vi', 'en');
  CREATE TABLE "cms"."noi_dung_trang_lien_ket_locales" (
  	"nhan" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."noi_dung_trang_muc_locales" (
  	"tieu_de" varchar,
  	"noi_dung" jsonb,
  	"noi_dung_html" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."noi_dung_trang_loi_di_tiep_locales" (
  	"ten" varchar,
  	"mo_ta" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."noi_dung_trang_locales" (
  	"tieu_de_seo" varchar,
  	"mo_ta_seo" varchar,
  	"h1" varchar,
  	"loi_dan" varchar,
  	"chu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_noi_dung_trang_v_version_lien_ket_locales" (
  	"nhan" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_noi_dung_trang_v_version_muc_locales" (
  	"tieu_de" varchar,
  	"noi_dung" jsonb,
  	"noi_dung_html" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" (
  	"ten" varchar,
  	"mo_ta" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_noi_dung_trang_v_locales" (
  	"version_tieu_de_seo" varchar,
  	"version_mo_ta_seo" varchar,
  	"version_h1" varchar,
  	"version_loi_dan" varchar,
  	"version_chu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."mau_cum_locales" (
  	"chu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_mau_cum_v_locales" (
  	"version_chu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."trang_chu_locales" (
  	"thong_bao_chu" varchar,
  	"banner_nhan" varchar,
  	"banner_tieu_de" varchar,
  	"banner_mo_ta" varchar,
  	"banner_nut_chu" varchar,
  	"bai_viet_tieu_de" varchar DEFAULT 'Bài viết mới',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."menu_dau_trang_muc_con_locales" (
  	"nhan" varchar NOT NULL,
  	"mo_ta" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."menu_dau_trang_muc_locales" (
  	"nhan" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."dieu_huong_cot_lien_ket_locales" (
  	"nhan" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."dieu_huong_cot_locales" (
  	"ten" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."dieu_huong_thuong_hieu_cam_ket_locales" (
  	"chu" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."dieu_huong_locales" (
  	"thuong_hieu_gioi_thieu" varchar DEFAULT 'Thần số học, Tử vi, Bát tự, Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot, Kỳ Môn, Chiêm tinh — trong một hồ sơ. Cách tính minh bạch, nguồn rõ ràng, để tự soi chứ không để phán.',
  	"mien_tru" varchar DEFAULT 'Nội dung biên soạn từ thư tịch văn hoá cổ điển, để tham khảo và tự suy ngẫm, không phải dự báo. Nội dung không thay thế ý kiến chuyên môn về y tế, tâm lý, pháp lý, tài chính. Nội dung do Ban biên tập Hiểu Bản Thân biên soạn từ cổ thư và tài liệu tham khảo, chủ biên Đức Luân chịu trách nhiệm.' NOT NULL,
  	"nhan_ung_ho" varchar DEFAULT 'Ủng hộ đội ngũ phát triển',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."loi_di_tiep_nhom_the_locales" (
  	"ten" varchar NOT NULL,
  	"mo_ta" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."chu_chung_locales" (
  	"chu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  DROP INDEX "cms"."bai_viet_slug_idx";
  DROP INDEX "cms"."chuyen_muc_slug_idx";
  DROP INDEX "cms"."noi_dung_trang_rels_bai_viet_id_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_rels_bai_viet_id_idx";
  DROP INDEX "cms"."mau_cum_rels_bai_viet_id_idx";
  DROP INDEX "cms"."_mau_cum_v_rels_bai_viet_id_idx";
  ALTER TABLE "cms"."bai_viet" ADD COLUMN "ngon_ngu" "cms"."enum_bai_viet_ngon_ngu" DEFAULT 'vi';
  ALTER TABLE "cms"."bai_viet" ADD COLUMN "ban_goc_id" integer;
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN "version_ngon_ngu" "cms"."enum__bai_viet_v_version_ngon_ngu" DEFAULT 'vi';
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN "version_ban_goc_id" integer;
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN "published_locale" "cms"."enum__bai_viet_v_published_locale";
  ALTER TABLE "cms"."chuyen_muc" ADD COLUMN "ngon_ngu" "cms"."enum_chuyen_muc_ngon_ngu" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."chuyen_muc" ADD COLUMN "ban_goc_id" integer;
  ALTER TABLE "cms"."_trang_dich_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "cms"."_trang_dich_v" ADD COLUMN "published_locale" "cms"."enum__trang_dich_v_published_locale";
  ALTER TABLE "cms"."noi_dung_trang_doan" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_hoi_dap" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_banner" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_anh" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_nut_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_ghi_chu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_keu_goi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_trich_dan" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_video" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu_ds" ADD COLUMN "locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_bai_viet" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_hoi_dap_ds" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_hoi_dap" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_loi_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_blocks_van_ban" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."noi_dung_trang_rels" ADD COLUMN "locale" "cms"."_locales";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_doan" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_hoi_dap" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_banner" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_anh" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_nut_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_ghi_chu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_keu_goi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_trich_dan" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_video" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" ADD COLUMN "locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_bai_viet" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_hoi_dap_ds" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_hoi_dap" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_loi_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_van_ban" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "published_locale" "cms"."enum__noi_dung_trang_v_published_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_rels" ADD COLUMN "locale" "cms"."_locales";
  ALTER TABLE "cms"."mau_cum_blocks_banner" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_anh" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_nut_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_ghi_chu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_keu_goi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_trich_dan" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_video" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu_ds" ADD COLUMN "locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_bai_viet" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_hoi_dap_ds" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_hoi_dap" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_loi_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_blocks_van_ban" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."mau_cum_rels" ADD COLUMN "locale" "cms"."_locales";
  ALTER TABLE "cms"."_mau_cum_v_blocks_banner" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_anh" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_nut_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_ghi_chu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_keu_goi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_trich_dan" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_video" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu_ds" ADD COLUMN "locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_bai_viet" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_hoi_dap_ds" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_hoi_dap" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_loi_moi" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v_blocks_van_ban" ADD COLUMN "_locale" "cms"."_locales" DEFAULT 'vi' NOT NULL;
  ALTER TABLE "cms"."_mau_cum_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "cms"."_mau_cum_v" ADD COLUMN "published_locale" "cms"."enum__mau_cum_v_published_locale";
  ALTER TABLE "cms"."_mau_cum_v_rels" ADD COLUMN "locale" "cms"."_locales";
  ALTER TABLE "cms"."noi_dung_trang_lien_ket_locales" ADD CONSTRAINT "noi_dung_trang_lien_ket_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."noi_dung_trang_lien_ket"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."noi_dung_trang_muc_locales" ADD CONSTRAINT "noi_dung_trang_muc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."noi_dung_trang_muc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."noi_dung_trang_loi_di_tiep_locales" ADD CONSTRAINT "noi_dung_trang_loi_di_tiep_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."noi_dung_trang_loi_di_tiep"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."noi_dung_trang_locales" ADD CONSTRAINT "noi_dung_trang_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."noi_dung_trang"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_lien_ket_locales" ADD CONSTRAINT "_noi_dung_trang_v_version_lien_ket_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_noi_dung_trang_v_version_lien_ket"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc_locales" ADD CONSTRAINT "_noi_dung_trang_v_version_muc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_noi_dung_trang_v_version_muc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" ADD CONSTRAINT "_noi_dung_trang_v_version_loi_di_tiep_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_noi_dung_trang_v_version_loi_di_tiep"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_noi_dung_trang_v_locales" ADD CONSTRAINT "_noi_dung_trang_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_noi_dung_trang_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."mau_cum_locales" ADD CONSTRAINT "mau_cum_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."mau_cum"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_mau_cum_v_locales" ADD CONSTRAINT "_mau_cum_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_mau_cum_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."trang_chu_locales" ADD CONSTRAINT "trang_chu_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."trang_chu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."menu_dau_trang_muc_con_locales" ADD CONSTRAINT "menu_dau_trang_muc_con_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."menu_dau_trang_muc_con"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."menu_dau_trang_muc_locales" ADD CONSTRAINT "menu_dau_trang_muc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."menu_dau_trang_muc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."dieu_huong_cot_lien_ket_locales" ADD CONSTRAINT "dieu_huong_cot_lien_ket_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."dieu_huong_cot_lien_ket"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."dieu_huong_cot_locales" ADD CONSTRAINT "dieu_huong_cot_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."dieu_huong_cot"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."dieu_huong_thuong_hieu_cam_ket_locales" ADD CONSTRAINT "dieu_huong_thuong_hieu_cam_ket_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."dieu_huong_thuong_hieu_cam_ket"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."dieu_huong_locales" ADD CONSTRAINT "dieu_huong_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."dieu_huong"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."loi_di_tiep_nhom_the_locales" ADD CONSTRAINT "loi_di_tiep_nhom_the_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."loi_di_tiep_nhom_the"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."chu_chung_locales" ADD CONSTRAINT "chu_chung_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."chu_chung"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "noi_dung_trang_lien_ket_locales_locale_parent_id_unique" ON "cms"."noi_dung_trang_lien_ket_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "noi_dung_trang_muc_locales_locale_parent_id_unique" ON "cms"."noi_dung_trang_muc_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "noi_dung_trang_loi_di_tiep_locales_locale_parent_id_unique" ON "cms"."noi_dung_trang_loi_di_tiep_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "noi_dung_trang_locales_locale_parent_id_unique" ON "cms"."noi_dung_trang_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_noi_dung_trang_v_version_lien_ket_locales_locale_parent_id_" ON "cms"."_noi_dung_trang_v_version_lien_ket_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_noi_dung_trang_v_version_muc_locales_locale_parent_id_uniqu" ON "cms"."_noi_dung_trang_v_version_muc_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_noi_dung_trang_v_version_loi_di_tiep_locales_locale_parent_" ON "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_noi_dung_trang_v_locales_locale_parent_id_unique" ON "cms"."_noi_dung_trang_v_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "mau_cum_locales_locale_parent_id_unique" ON "cms"."mau_cum_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "_mau_cum_v_locales_locale_parent_id_unique" ON "cms"."_mau_cum_v_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "trang_chu_locales_locale_parent_id_unique" ON "cms"."trang_chu_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "menu_dau_trang_muc_con_locales_locale_parent_id_unique" ON "cms"."menu_dau_trang_muc_con_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "menu_dau_trang_muc_locales_locale_parent_id_unique" ON "cms"."menu_dau_trang_muc_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "dieu_huong_cot_lien_ket_locales_locale_parent_id_unique" ON "cms"."dieu_huong_cot_lien_ket_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "dieu_huong_cot_locales_locale_parent_id_unique" ON "cms"."dieu_huong_cot_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "dieu_huong_thuong_hieu_cam_ket_locales_locale_parent_id_uniq" ON "cms"."dieu_huong_thuong_hieu_cam_ket_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "dieu_huong_locales_locale_parent_id_unique" ON "cms"."dieu_huong_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "loi_di_tiep_nhom_the_locales_locale_parent_id_unique" ON "cms"."loi_di_tiep_nhom_the_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "chu_chung_locales_locale_parent_id_unique" ON "cms"."chu_chung_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "cms"."bai_viet" ADD CONSTRAINT "bai_viet_ban_goc_id_bai_viet_id_fk" FOREIGN KEY ("ban_goc_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_bai_viet_v" ADD CONSTRAINT "_bai_viet_v_version_ban_goc_id_bai_viet_id_fk" FOREIGN KEY ("version_ban_goc_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."chuyen_muc" ADD CONSTRAINT "chuyen_muc_ban_goc_id_chuyen_muc_id_fk" FOREIGN KEY ("ban_goc_id") REFERENCES "cms"."chuyen_muc"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "bai_viet_ngon_ngu_idx" ON "cms"."bai_viet" USING btree ("ngon_ngu");
  CREATE INDEX "bai_viet_ban_goc_idx" ON "cms"."bai_viet" USING btree ("ban_goc_id");
  CREATE UNIQUE INDEX "ngon_ngu_slug_idx" ON "cms"."bai_viet" USING btree ("ngon_ngu","slug");
  CREATE INDEX "_bai_viet_v_version_version_ngon_ngu_idx" ON "cms"."_bai_viet_v" USING btree ("version_ngon_ngu");
  CREATE INDEX "_bai_viet_v_version_version_ban_goc_idx" ON "cms"."_bai_viet_v" USING btree ("version_ban_goc_id");
  CREATE INDEX "_bai_viet_v_snapshot_idx" ON "cms"."_bai_viet_v" USING btree ("snapshot");
  CREATE INDEX "_bai_viet_v_published_locale_idx" ON "cms"."_bai_viet_v" USING btree ("published_locale");
  CREATE INDEX "version_ngon_ngu_version_slug_idx" ON "cms"."_bai_viet_v" USING btree ("version_ngon_ngu","version_slug");
  CREATE INDEX "chuyen_muc_ngon_ngu_idx" ON "cms"."chuyen_muc" USING btree ("ngon_ngu");
  CREATE INDEX "chuyen_muc_ban_goc_idx" ON "cms"."chuyen_muc" USING btree ("ban_goc_id");
  CREATE UNIQUE INDEX "ngon_ngu_slug_1_idx" ON "cms"."chuyen_muc" USING btree ("ngon_ngu","slug");
  CREATE INDEX "_trang_dich_v_snapshot_idx" ON "cms"."_trang_dich_v" USING btree ("snapshot");
  CREATE INDEX "_trang_dich_v_published_locale_idx" ON "cms"."_trang_dich_v" USING btree ("published_locale");
  CREATE INDEX "noi_dung_trang_doan_locale_idx" ON "cms"."noi_dung_trang_doan" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_hoi_dap_locale_idx" ON "cms"."noi_dung_trang_hoi_dap" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_banner_locale_idx" ON "cms"."noi_dung_trang_blocks_banner" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_anh_locale_idx" ON "cms"."noi_dung_trang_blocks_anh" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_nut_moi_locale_idx" ON "cms"."noi_dung_trang_blocks_nut_moi" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_ghi_chu_locale_idx" ON "cms"."noi_dung_trang_blocks_ghi_chu" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_keu_goi_locale_idx" ON "cms"."noi_dung_trang_blocks_keu_goi" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_trich_dan_locale_idx" ON "cms"."noi_dung_trang_blocks_trich_dan" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_video_locale_idx" ON "cms"."noi_dung_trang_blocks_video" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_cong_cu_ds_locale_idx" ON "cms"."noi_dung_trang_blocks_cong_cu_ds" USING btree ("locale");
  CREATE INDEX "noi_dung_trang_blocks_cong_cu_locale_idx" ON "cms"."noi_dung_trang_blocks_cong_cu" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_bai_viet_locale_idx" ON "cms"."noi_dung_trang_blocks_bai_viet" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_hoi_dap_ds_locale_idx" ON "cms"."noi_dung_trang_blocks_hoi_dap_ds" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_hoi_dap_locale_idx" ON "cms"."noi_dung_trang_blocks_hoi_dap" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_loi_moi_locale_idx" ON "cms"."noi_dung_trang_blocks_loi_moi" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_blocks_van_ban_locale_idx" ON "cms"."noi_dung_trang_blocks_van_ban" USING btree ("_locale");
  CREATE INDEX "noi_dung_trang_rels_locale_idx" ON "cms"."noi_dung_trang_rels" USING btree ("locale");
  CREATE INDEX "_noi_dung_trang_v_version_doan_locale_idx" ON "cms"."_noi_dung_trang_v_version_doan" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_version_hoi_dap_locale_idx" ON "cms"."_noi_dung_trang_v_version_hoi_dap" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_banner_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_banner" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_anh_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_anh" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_nut_moi_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_nut_moi" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_ghi_chu_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_ghi_chu" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_keu_goi_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_keu_goi" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_trich_dan_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_trich_dan" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_video_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_video" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_cong_cu_ds_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" USING btree ("locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_cong_cu_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_cong_cu" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_bai_viet_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_bai_viet" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_hoi_dap_ds_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_hoi_dap_ds" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_hoi_dap_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_hoi_dap" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_loi_moi_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_loi_moi" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_blocks_van_ban_locale_idx" ON "cms"."_noi_dung_trang_v_blocks_van_ban" USING btree ("_locale");
  CREATE INDEX "_noi_dung_trang_v_snapshot_idx" ON "cms"."_noi_dung_trang_v" USING btree ("snapshot");
  CREATE INDEX "_noi_dung_trang_v_published_locale_idx" ON "cms"."_noi_dung_trang_v" USING btree ("published_locale");
  CREATE INDEX "_noi_dung_trang_v_rels_locale_idx" ON "cms"."_noi_dung_trang_v_rels" USING btree ("locale");
  CREATE INDEX "mau_cum_blocks_banner_locale_idx" ON "cms"."mau_cum_blocks_banner" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_anh_locale_idx" ON "cms"."mau_cum_blocks_anh" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_nut_moi_locale_idx" ON "cms"."mau_cum_blocks_nut_moi" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_ghi_chu_locale_idx" ON "cms"."mau_cum_blocks_ghi_chu" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_keu_goi_locale_idx" ON "cms"."mau_cum_blocks_keu_goi" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_trich_dan_locale_idx" ON "cms"."mau_cum_blocks_trich_dan" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_video_locale_idx" ON "cms"."mau_cum_blocks_video" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_cong_cu_ds_locale_idx" ON "cms"."mau_cum_blocks_cong_cu_ds" USING btree ("locale");
  CREATE INDEX "mau_cum_blocks_cong_cu_locale_idx" ON "cms"."mau_cum_blocks_cong_cu" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_bai_viet_locale_idx" ON "cms"."mau_cum_blocks_bai_viet" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_hoi_dap_ds_locale_idx" ON "cms"."mau_cum_blocks_hoi_dap_ds" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_hoi_dap_locale_idx" ON "cms"."mau_cum_blocks_hoi_dap" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_loi_moi_locale_idx" ON "cms"."mau_cum_blocks_loi_moi" USING btree ("_locale");
  CREATE INDEX "mau_cum_blocks_van_ban_locale_idx" ON "cms"."mau_cum_blocks_van_ban" USING btree ("_locale");
  CREATE INDEX "mau_cum_rels_locale_idx" ON "cms"."mau_cum_rels" USING btree ("locale");
  CREATE INDEX "_mau_cum_v_blocks_banner_locale_idx" ON "cms"."_mau_cum_v_blocks_banner" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_anh_locale_idx" ON "cms"."_mau_cum_v_blocks_anh" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_nut_moi_locale_idx" ON "cms"."_mau_cum_v_blocks_nut_moi" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_ghi_chu_locale_idx" ON "cms"."_mau_cum_v_blocks_ghi_chu" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_keu_goi_locale_idx" ON "cms"."_mau_cum_v_blocks_keu_goi" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_trich_dan_locale_idx" ON "cms"."_mau_cum_v_blocks_trich_dan" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_video_locale_idx" ON "cms"."_mau_cum_v_blocks_video" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_cong_cu_ds_locale_idx" ON "cms"."_mau_cum_v_blocks_cong_cu_ds" USING btree ("locale");
  CREATE INDEX "_mau_cum_v_blocks_cong_cu_locale_idx" ON "cms"."_mau_cum_v_blocks_cong_cu" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_bai_viet_locale_idx" ON "cms"."_mau_cum_v_blocks_bai_viet" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_hoi_dap_ds_locale_idx" ON "cms"."_mau_cum_v_blocks_hoi_dap_ds" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_hoi_dap_locale_idx" ON "cms"."_mau_cum_v_blocks_hoi_dap" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_loi_moi_locale_idx" ON "cms"."_mau_cum_v_blocks_loi_moi" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_blocks_van_ban_locale_idx" ON "cms"."_mau_cum_v_blocks_van_ban" USING btree ("_locale");
  CREATE INDEX "_mau_cum_v_snapshot_idx" ON "cms"."_mau_cum_v" USING btree ("snapshot");
  CREATE INDEX "_mau_cum_v_published_locale_idx" ON "cms"."_mau_cum_v" USING btree ("published_locale");
  CREATE INDEX "_mau_cum_v_rels_locale_idx" ON "cms"."_mau_cum_v_rels" USING btree ("locale");
  CREATE INDEX "bai_viet_slug_idx" ON "cms"."bai_viet" USING btree ("slug");
  CREATE INDEX "chuyen_muc_slug_idx" ON "cms"."chuyen_muc" USING btree ("slug");
  CREATE INDEX "noi_dung_trang_rels_bai_viet_id_idx" ON "cms"."noi_dung_trang_rels" USING btree ("bai_viet_id","locale");
  CREATE INDEX "_noi_dung_trang_v_rels_bai_viet_id_idx" ON "cms"."_noi_dung_trang_v_rels" USING btree ("bai_viet_id","locale");
  CREATE INDEX "mau_cum_rels_bai_viet_id_idx" ON "cms"."mau_cum_rels" USING btree ("bai_viet_id","locale");
  CREATE INDEX "_mau_cum_v_rels_bai_viet_id_idx" ON "cms"."_mau_cum_v_rels" USING btree ("bai_viet_id","locale");`)

  // Bước 2 — chép dữ liệu tiếng Việt đang có sang locale vi.
  await db.execute(sql`
  INSERT INTO "cms"."noi_dung_trang_lien_ket_locales" ("nhan", "_locale", "_parent_id") SELECT "nhan", 'vi', "id" FROM "cms"."noi_dung_trang_lien_ket";
  INSERT INTO "cms"."noi_dung_trang_muc_locales" ("tieu_de", "noi_dung", "noi_dung_html", "_locale", "_parent_id") SELECT "tieu_de", "noi_dung", "noi_dung_html", 'vi', "id" FROM "cms"."noi_dung_trang_muc";
  INSERT INTO "cms"."noi_dung_trang_loi_di_tiep_locales" ("ten", "mo_ta", "_locale", "_parent_id") SELECT "ten", "mo_ta", 'vi', "id" FROM "cms"."noi_dung_trang_loi_di_tiep";
  INSERT INTO "cms"."noi_dung_trang_locales" ("tieu_de_seo", "mo_ta_seo", "h1", "loi_dan", "chu", "_locale", "_parent_id") SELECT "tieu_de_seo", "mo_ta_seo", "h1", "loi_dan", "chu", 'vi', "id" FROM "cms"."noi_dung_trang";
  INSERT INTO "cms"."_noi_dung_trang_v_version_lien_ket_locales" ("nhan", "_locale", "_parent_id") SELECT "nhan", 'vi', "id" FROM "cms"."_noi_dung_trang_v_version_lien_ket";
  INSERT INTO "cms"."_noi_dung_trang_v_version_muc_locales" ("tieu_de", "noi_dung", "noi_dung_html", "_locale", "_parent_id") SELECT "tieu_de", "noi_dung", "noi_dung_html", 'vi', "id" FROM "cms"."_noi_dung_trang_v_version_muc";
  INSERT INTO "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" ("ten", "mo_ta", "_locale", "_parent_id") SELECT "ten", "mo_ta", 'vi', "id" FROM "cms"."_noi_dung_trang_v_version_loi_di_tiep";
  INSERT INTO "cms"."_noi_dung_trang_v_locales" ("version_tieu_de_seo", "version_mo_ta_seo", "version_h1", "version_loi_dan", "version_chu", "_locale", "_parent_id") SELECT "version_tieu_de_seo", "version_mo_ta_seo", "version_h1", "version_loi_dan", "version_chu", 'vi', "id" FROM "cms"."_noi_dung_trang_v";
  INSERT INTO "cms"."mau_cum_locales" ("chu", "_locale", "_parent_id") SELECT "chu", 'vi', "id" FROM "cms"."mau_cum";
  INSERT INTO "cms"."_mau_cum_v_locales" ("version_chu", "_locale", "_parent_id") SELECT "version_chu", 'vi', "id" FROM "cms"."_mau_cum_v";
  INSERT INTO "cms"."trang_chu_locales" ("thong_bao_chu", "banner_nhan", "banner_tieu_de", "banner_mo_ta", "banner_nut_chu", "bai_viet_tieu_de", "_locale", "_parent_id") SELECT "thong_bao_chu", "banner_nhan", "banner_tieu_de", "banner_mo_ta", "banner_nut_chu", "bai_viet_tieu_de", 'vi', "id" FROM "cms"."trang_chu";
  INSERT INTO "cms"."menu_dau_trang_muc_con_locales" ("nhan", "mo_ta", "_locale", "_parent_id") SELECT "nhan", "mo_ta", 'vi', "id" FROM "cms"."menu_dau_trang_muc_con";
  INSERT INTO "cms"."menu_dau_trang_muc_locales" ("nhan", "_locale", "_parent_id") SELECT "nhan", 'vi', "id" FROM "cms"."menu_dau_trang_muc";
  INSERT INTO "cms"."dieu_huong_cot_lien_ket_locales" ("nhan", "_locale", "_parent_id") SELECT "nhan", 'vi', "id" FROM "cms"."dieu_huong_cot_lien_ket";
  INSERT INTO "cms"."dieu_huong_cot_locales" ("ten", "_locale", "_parent_id") SELECT "ten", 'vi', "id" FROM "cms"."dieu_huong_cot";
  INSERT INTO "cms"."dieu_huong_thuong_hieu_cam_ket_locales" ("chu", "_locale", "_parent_id") SELECT "chu", 'vi', "id" FROM "cms"."dieu_huong_thuong_hieu_cam_ket";
  INSERT INTO "cms"."dieu_huong_locales" ("thuong_hieu_gioi_thieu", "mien_tru", "nhan_ung_ho", "_locale", "_parent_id") SELECT "thuong_hieu_gioi_thieu", "mien_tru", "nhan_ung_ho", 'vi', "id" FROM "cms"."dieu_huong";
  INSERT INTO "cms"."loi_di_tiep_nhom_the_locales" ("ten", "mo_ta", "_locale", "_parent_id") SELECT "ten", "mo_ta", 'vi', "id" FROM "cms"."loi_di_tiep_nhom_the";
  INSERT INTO "cms"."chu_chung_locales" ("chu", "_locale", "_parent_id") SELECT "chu", 'vi', "id" FROM "cms"."chu_chung";
  UPDATE "cms"."noi_dung_trang_rels" SET "locale" = 'vi' WHERE "path" ~ '^(version\\.)?khoi_(tren|duoi|cuoi)\\.';
  UPDATE "cms"."_noi_dung_trang_v_rels" SET "locale" = 'vi' WHERE "path" ~ '^(version\\.)?khoi_(tren|duoi|cuoi)\\.';
  UPDATE "cms"."mau_cum_rels" SET "locale" = 'vi' WHERE "path" ~ '^(version\\.)?khoi_(tren|duoi|cuoi)\\.';
  UPDATE "cms"."_mau_cum_v_rels" SET "locale" = 'vi' WHERE "path" ~ '^(version\\.)?khoi_(tren|duoi|cuoi)\\.';
  ALTER TABLE "cms"."noi_dung_trang_doan" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_hoi_dap" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_banner" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_anh" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_nut_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_ghi_chu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_keu_goi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_trich_dan" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_video" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu_ds" ALTER COLUMN "locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_bai_viet" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_hoi_dap_ds" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_hoi_dap" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_loi_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."noi_dung_trang_blocks_van_ban" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_doan" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_hoi_dap" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_banner" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_anh" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_nut_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_ghi_chu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_keu_goi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_trich_dan" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_video" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" ALTER COLUMN "locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_bai_viet" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_hoi_dap_ds" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_hoi_dap" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_loi_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_van_ban" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_banner" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_anh" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_nut_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_ghi_chu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_keu_goi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_trich_dan" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_video" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu_ds" ALTER COLUMN "locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_bai_viet" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_hoi_dap_ds" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_hoi_dap" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_loi_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."mau_cum_blocks_van_ban" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_banner" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_anh" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_nut_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_ghi_chu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_keu_goi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_trich_dan" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_video" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu_ds" ALTER COLUMN "locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_bai_viet" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_hoi_dap_ds" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_hoi_dap" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_loi_moi" ALTER COLUMN "_locale" DROP DEFAULT;
  ALTER TABLE "cms"."_mau_cum_v_blocks_van_ban" ALTER COLUMN "_locale" DROP DEFAULT;`)

  // Bước 3 — xoá cột cũ (bản sinh tự động).
  await db.execute(sql`
  ALTER TABLE "cms"."noi_dung_trang_lien_ket" DROP COLUMN "nhan";
  ALTER TABLE "cms"."noi_dung_trang_muc" DROP COLUMN "tieu_de";
  ALTER TABLE "cms"."noi_dung_trang_muc" DROP COLUMN "noi_dung";
  ALTER TABLE "cms"."noi_dung_trang_muc" DROP COLUMN "noi_dung_html";
  ALTER TABLE "cms"."noi_dung_trang_loi_di_tiep" DROP COLUMN "ten";
  ALTER TABLE "cms"."noi_dung_trang_loi_di_tiep" DROP COLUMN "mo_ta";
  ALTER TABLE "cms"."noi_dung_trang" DROP COLUMN "tieu_de_seo";
  ALTER TABLE "cms"."noi_dung_trang" DROP COLUMN "mo_ta_seo";
  ALTER TABLE "cms"."noi_dung_trang" DROP COLUMN "h1";
  ALTER TABLE "cms"."noi_dung_trang" DROP COLUMN "loi_dan";
  ALTER TABLE "cms"."noi_dung_trang" DROP COLUMN "chu";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_lien_ket" DROP COLUMN "nhan";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc" DROP COLUMN "tieu_de";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc" DROP COLUMN "noi_dung";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc" DROP COLUMN "noi_dung_html";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep" DROP COLUMN "ten";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep" DROP COLUMN "mo_ta";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "version_tieu_de_seo";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "version_mo_ta_seo";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "version_h1";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "version_loi_dan";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "version_chu";
  ALTER TABLE "cms"."mau_cum" DROP COLUMN "chu";
  ALTER TABLE "cms"."_mau_cum_v" DROP COLUMN "version_chu";
  ALTER TABLE "cms"."trang_chu" DROP COLUMN "thong_bao_chu";
  ALTER TABLE "cms"."trang_chu" DROP COLUMN "banner_nhan";
  ALTER TABLE "cms"."trang_chu" DROP COLUMN "banner_tieu_de";
  ALTER TABLE "cms"."trang_chu" DROP COLUMN "banner_mo_ta";
  ALTER TABLE "cms"."trang_chu" DROP COLUMN "banner_nut_chu";
  ALTER TABLE "cms"."trang_chu" DROP COLUMN "bai_viet_tieu_de";
  ALTER TABLE "cms"."menu_dau_trang_muc_con" DROP COLUMN "nhan";
  ALTER TABLE "cms"."menu_dau_trang_muc_con" DROP COLUMN "mo_ta";
  ALTER TABLE "cms"."menu_dau_trang_muc" DROP COLUMN "nhan";
  ALTER TABLE "cms"."dieu_huong_cot_lien_ket" DROP COLUMN "nhan";
  ALTER TABLE "cms"."dieu_huong_cot" DROP COLUMN "ten";
  ALTER TABLE "cms"."dieu_huong_thuong_hieu_cam_ket" DROP COLUMN "chu";
  ALTER TABLE "cms"."dieu_huong" DROP COLUMN "thuong_hieu_gioi_thieu";
  ALTER TABLE "cms"."dieu_huong" DROP COLUMN "mien_tru";
  ALTER TABLE "cms"."dieu_huong" DROP COLUMN "nhan_ung_ho";
  ALTER TABLE "cms"."loi_di_tiep_nhom_the" DROP COLUMN "ten";
  ALTER TABLE "cms"."loi_di_tiep_nhom_the" DROP COLUMN "mo_ta";
  ALTER TABLE "cms"."chu_chung" DROP COLUMN "chu";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Bước 0 — dọn phần chỉ có ở bản Anh để không lẫn vào bản Việt sau khi bỏ cột ngôn ngữ.
  await db.execute(sql`
  UPDATE "cms"."bai_viet" SET "_status" = 'draft', "slug" = "slug" || '-en-' || "id" WHERE "ngon_ngu" = 'en';
  UPDATE "cms"."chuyen_muc" SET "slug" = "slug" || '-en-' || "id" WHERE "ngon_ngu" = 'en';
  DELETE FROM "cms"."noi_dung_trang_doan" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_hoi_dap" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_banner" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_anh" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_nut_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_ghi_chu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_keu_goi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_trich_dan" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_video" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_cong_cu_ds" WHERE "locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_cong_cu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_bai_viet" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_hoi_dap_ds" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_hoi_dap" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_loi_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_blocks_van_ban" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_version_doan" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_version_hoi_dap" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_banner" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_anh" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_nut_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_ghi_chu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_keu_goi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_trich_dan" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_video" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" WHERE "locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_cong_cu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_bai_viet" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_hoi_dap_ds" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_hoi_dap" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_loi_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_blocks_van_ban" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_banner" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_anh" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_nut_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_ghi_chu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_keu_goi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_trich_dan" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_video" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_cong_cu_ds" WHERE "locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_cong_cu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_bai_viet" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_hoi_dap_ds" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_hoi_dap" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_loi_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_blocks_van_ban" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_banner" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_anh" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_nut_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_ghi_chu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_keu_goi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_trich_dan" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_video" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_cong_cu_ds" WHERE "locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_cong_cu" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_bai_viet" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_hoi_dap_ds" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_hoi_dap" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_loi_moi" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_blocks_van_ban" WHERE "_locale" <> 'vi';
  DELETE FROM "cms"."noi_dung_trang_rels" WHERE "locale" IS NOT NULL AND "locale" <> 'vi';
  DELETE FROM "cms"."_noi_dung_trang_v_rels" WHERE "locale" IS NOT NULL AND "locale" <> 'vi';
  DELETE FROM "cms"."mau_cum_rels" WHERE "locale" IS NOT NULL AND "locale" <> 'vi';
  DELETE FROM "cms"."_mau_cum_v_rels" WHERE "locale" IS NOT NULL AND "locale" <> 'vi';`)

  // Bước 1 — dựng lại cột cũ (chưa NOT NULL) rồi chép ngược từ locale vi.
  await db.execute(sql`
  ALTER TABLE "cms"."noi_dung_trang_lien_ket" ADD COLUMN "nhan" varchar;
  ALTER TABLE "cms"."noi_dung_trang_muc" ADD COLUMN "tieu_de" varchar;
  ALTER TABLE "cms"."noi_dung_trang_muc" ADD COLUMN "noi_dung" jsonb;
  ALTER TABLE "cms"."noi_dung_trang_muc" ADD COLUMN "noi_dung_html" varchar;
  ALTER TABLE "cms"."noi_dung_trang_loi_di_tiep" ADD COLUMN "ten" varchar;
  ALTER TABLE "cms"."noi_dung_trang_loi_di_tiep" ADD COLUMN "mo_ta" varchar;
  ALTER TABLE "cms"."noi_dung_trang" ADD COLUMN "tieu_de_seo" varchar;
  ALTER TABLE "cms"."noi_dung_trang" ADD COLUMN "mo_ta_seo" varchar;
  ALTER TABLE "cms"."noi_dung_trang" ADD COLUMN "h1" varchar;
  ALTER TABLE "cms"."noi_dung_trang" ADD COLUMN "loi_dan" varchar;
  ALTER TABLE "cms"."noi_dung_trang" ADD COLUMN "chu" jsonb;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_lien_ket" ADD COLUMN "nhan" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc" ADD COLUMN "tieu_de" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc" ADD COLUMN "noi_dung" jsonb;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc" ADD COLUMN "noi_dung_html" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep" ADD COLUMN "ten" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep" ADD COLUMN "mo_ta" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "version_tieu_de_seo" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "version_mo_ta_seo" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "version_h1" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "version_loi_dan" varchar;
  ALTER TABLE "cms"."_noi_dung_trang_v" ADD COLUMN "version_chu" jsonb;
  ALTER TABLE "cms"."mau_cum" ADD COLUMN "chu" jsonb;
  ALTER TABLE "cms"."_mau_cum_v" ADD COLUMN "version_chu" jsonb;
  ALTER TABLE "cms"."trang_chu" ADD COLUMN "thong_bao_chu" varchar;
  ALTER TABLE "cms"."trang_chu" ADD COLUMN "banner_nhan" varchar;
  ALTER TABLE "cms"."trang_chu" ADD COLUMN "banner_tieu_de" varchar;
  ALTER TABLE "cms"."trang_chu" ADD COLUMN "banner_mo_ta" varchar;
  ALTER TABLE "cms"."trang_chu" ADD COLUMN "banner_nut_chu" varchar;
  ALTER TABLE "cms"."trang_chu" ADD COLUMN "bai_viet_tieu_de" varchar DEFAULT 'Bài viết mới';
  ALTER TABLE "cms"."menu_dau_trang_muc_con" ADD COLUMN "nhan" varchar;
  ALTER TABLE "cms"."menu_dau_trang_muc_con" ADD COLUMN "mo_ta" varchar;
  ALTER TABLE "cms"."menu_dau_trang_muc" ADD COLUMN "nhan" varchar;
  ALTER TABLE "cms"."dieu_huong_cot_lien_ket" ADD COLUMN "nhan" varchar;
  ALTER TABLE "cms"."dieu_huong_cot" ADD COLUMN "ten" varchar;
  ALTER TABLE "cms"."dieu_huong_thuong_hieu_cam_ket" ADD COLUMN "chu" varchar;
  ALTER TABLE "cms"."dieu_huong" ADD COLUMN "thuong_hieu_gioi_thieu" varchar DEFAULT 'Thần số học, Tử vi, Bát tự, Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot, Kỳ Môn, Chiêm tinh — trong một hồ sơ. Cách tính minh bạch, nguồn rõ ràng, để tự soi chứ không để phán.';
  ALTER TABLE "cms"."dieu_huong" ADD COLUMN "mien_tru" varchar DEFAULT 'Nội dung biên soạn từ thư tịch văn hoá cổ điển, để tham khảo và tự suy ngẫm, không phải dự báo. Nội dung không thay thế ý kiến chuyên môn về y tế, tâm lý, pháp lý, tài chính. Nội dung do Ban biên tập Hiểu Bản Thân biên soạn từ cổ thư và tài liệu tham khảo, chủ biên Đức Luân chịu trách nhiệm.';
  ALTER TABLE "cms"."dieu_huong" ADD COLUMN "nhan_ung_ho" varchar DEFAULT 'Ủng hộ đội ngũ phát triển';
  ALTER TABLE "cms"."loi_di_tiep_nhom_the" ADD COLUMN "ten" varchar;
  ALTER TABLE "cms"."loi_di_tiep_nhom_the" ADD COLUMN "mo_ta" varchar;
  ALTER TABLE "cms"."chu_chung" ADD COLUMN "chu" jsonb;
  UPDATE "cms"."noi_dung_trang_lien_ket" c SET "nhan" = l."nhan" FROM "cms"."noi_dung_trang_lien_ket_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."noi_dung_trang_muc" c SET "tieu_de" = l."tieu_de", "noi_dung" = l."noi_dung", "noi_dung_html" = l."noi_dung_html" FROM "cms"."noi_dung_trang_muc_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."noi_dung_trang_loi_di_tiep" c SET "ten" = l."ten", "mo_ta" = l."mo_ta" FROM "cms"."noi_dung_trang_loi_di_tiep_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."noi_dung_trang" c SET "tieu_de_seo" = l."tieu_de_seo", "mo_ta_seo" = l."mo_ta_seo", "h1" = l."h1", "loi_dan" = l."loi_dan", "chu" = l."chu" FROM "cms"."noi_dung_trang_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."_noi_dung_trang_v_version_lien_ket" c SET "nhan" = l."nhan" FROM "cms"."_noi_dung_trang_v_version_lien_ket_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."_noi_dung_trang_v_version_muc" c SET "tieu_de" = l."tieu_de", "noi_dung" = l."noi_dung", "noi_dung_html" = l."noi_dung_html" FROM "cms"."_noi_dung_trang_v_version_muc_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."_noi_dung_trang_v_version_loi_di_tiep" c SET "ten" = l."ten", "mo_ta" = l."mo_ta" FROM "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."_noi_dung_trang_v" c SET "version_tieu_de_seo" = l."version_tieu_de_seo", "version_mo_ta_seo" = l."version_mo_ta_seo", "version_h1" = l."version_h1", "version_loi_dan" = l."version_loi_dan", "version_chu" = l."version_chu" FROM "cms"."_noi_dung_trang_v_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."mau_cum" c SET "chu" = l."chu" FROM "cms"."mau_cum_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."_mau_cum_v" c SET "version_chu" = l."version_chu" FROM "cms"."_mau_cum_v_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."trang_chu" c SET "thong_bao_chu" = l."thong_bao_chu", "banner_nhan" = l."banner_nhan", "banner_tieu_de" = l."banner_tieu_de", "banner_mo_ta" = l."banner_mo_ta", "banner_nut_chu" = l."banner_nut_chu", "bai_viet_tieu_de" = l."bai_viet_tieu_de" FROM "cms"."trang_chu_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."menu_dau_trang_muc_con" c SET "nhan" = l."nhan", "mo_ta" = l."mo_ta" FROM "cms"."menu_dau_trang_muc_con_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."menu_dau_trang_muc" c SET "nhan" = l."nhan" FROM "cms"."menu_dau_trang_muc_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."dieu_huong_cot_lien_ket" c SET "nhan" = l."nhan" FROM "cms"."dieu_huong_cot_lien_ket_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."dieu_huong_cot" c SET "ten" = l."ten" FROM "cms"."dieu_huong_cot_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."dieu_huong_thuong_hieu_cam_ket" c SET "chu" = l."chu" FROM "cms"."dieu_huong_thuong_hieu_cam_ket_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."dieu_huong" c SET "thuong_hieu_gioi_thieu" = l."thuong_hieu_gioi_thieu", "mien_tru" = l."mien_tru", "nhan_ung_ho" = l."nhan_ung_ho" FROM "cms"."dieu_huong_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."loi_di_tiep_nhom_the" c SET "ten" = l."ten", "mo_ta" = l."mo_ta" FROM "cms"."loi_di_tiep_nhom_the_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."chu_chung" c SET "chu" = l."chu" FROM "cms"."chu_chung_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'vi';
  UPDATE "cms"."menu_dau_trang_muc_con" SET "nhan" = '' WHERE "nhan" IS NULL;
  ALTER TABLE "cms"."menu_dau_trang_muc_con" ALTER COLUMN "nhan" SET NOT NULL;
  UPDATE "cms"."menu_dau_trang_muc" SET "nhan" = '' WHERE "nhan" IS NULL;
  ALTER TABLE "cms"."menu_dau_trang_muc" ALTER COLUMN "nhan" SET NOT NULL;
  UPDATE "cms"."dieu_huong_cot_lien_ket" SET "nhan" = '' WHERE "nhan" IS NULL;
  ALTER TABLE "cms"."dieu_huong_cot_lien_ket" ALTER COLUMN "nhan" SET NOT NULL;
  UPDATE "cms"."dieu_huong_cot" SET "ten" = '' WHERE "ten" IS NULL;
  ALTER TABLE "cms"."dieu_huong_cot" ALTER COLUMN "ten" SET NOT NULL;
  UPDATE "cms"."dieu_huong_thuong_hieu_cam_ket" SET "chu" = '' WHERE "chu" IS NULL;
  ALTER TABLE "cms"."dieu_huong_thuong_hieu_cam_ket" ALTER COLUMN "chu" SET NOT NULL;
  UPDATE "cms"."dieu_huong" SET "mien_tru" = '' WHERE "mien_tru" IS NULL;
  ALTER TABLE "cms"."dieu_huong" ALTER COLUMN "mien_tru" SET NOT NULL;
  UPDATE "cms"."loi_di_tiep_nhom_the" SET "ten" = '' WHERE "ten" IS NULL;
  ALTER TABLE "cms"."loi_di_tiep_nhom_the" ALTER COLUMN "ten" SET NOT NULL;
  UPDATE "cms"."loi_di_tiep_nhom_the" SET "mo_ta" = '' WHERE "mo_ta" IS NULL;
  ALTER TABLE "cms"."loi_di_tiep_nhom_the" ALTER COLUMN "mo_ta" SET NOT NULL;`)

  // Bước 2 — phần còn lại của bản sinh tự động (đã bỏ các dòng ADD COLUMN ở bước 1).
  await db.execute(sql`
   ALTER TABLE "cms"."noi_dung_trang_lien_ket_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."noi_dung_trang_muc_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."noi_dung_trang_loi_di_tiep_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."noi_dung_trang_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_lien_ket_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_muc_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_noi_dung_trang_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."mau_cum_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_mau_cum_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."trang_chu_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."menu_dau_trang_muc_con_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."menu_dau_trang_muc_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."dieu_huong_cot_lien_ket_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."dieu_huong_cot_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."dieu_huong_thuong_hieu_cam_ket_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."dieu_huong_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."loi_di_tiep_nhom_the_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."chu_chung_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."noi_dung_trang_lien_ket_locales" CASCADE;
  DROP TABLE "cms"."noi_dung_trang_muc_locales" CASCADE;
  DROP TABLE "cms"."noi_dung_trang_loi_di_tiep_locales" CASCADE;
  DROP TABLE "cms"."noi_dung_trang_locales" CASCADE;
  DROP TABLE "cms"."_noi_dung_trang_v_version_lien_ket_locales" CASCADE;
  DROP TABLE "cms"."_noi_dung_trang_v_version_muc_locales" CASCADE;
  DROP TABLE "cms"."_noi_dung_trang_v_version_loi_di_tiep_locales" CASCADE;
  DROP TABLE "cms"."_noi_dung_trang_v_locales" CASCADE;
  DROP TABLE "cms"."mau_cum_locales" CASCADE;
  DROP TABLE "cms"."_mau_cum_v_locales" CASCADE;
  DROP TABLE "cms"."trang_chu_locales" CASCADE;
  DROP TABLE "cms"."menu_dau_trang_muc_con_locales" CASCADE;
  DROP TABLE "cms"."menu_dau_trang_muc_locales" CASCADE;
  DROP TABLE "cms"."dieu_huong_cot_lien_ket_locales" CASCADE;
  DROP TABLE "cms"."dieu_huong_cot_locales" CASCADE;
  DROP TABLE "cms"."dieu_huong_thuong_hieu_cam_ket_locales" CASCADE;
  DROP TABLE "cms"."dieu_huong_locales" CASCADE;
  DROP TABLE "cms"."loi_di_tiep_nhom_the_locales" CASCADE;
  DROP TABLE "cms"."chu_chung_locales" CASCADE;
  ALTER TABLE "cms"."bai_viet" DROP CONSTRAINT "bai_viet_ban_goc_id_bai_viet_id_fk";
  
  ALTER TABLE "cms"."_bai_viet_v" DROP CONSTRAINT "_bai_viet_v_version_ban_goc_id_bai_viet_id_fk";
  
  ALTER TABLE "cms"."chuyen_muc" DROP CONSTRAINT "chuyen_muc_ban_goc_id_chuyen_muc_id_fk";
  
  DROP INDEX "cms"."bai_viet_ngon_ngu_idx";
  DROP INDEX "cms"."bai_viet_ban_goc_idx";
  DROP INDEX "cms"."ngon_ngu_slug_idx";
  DROP INDEX "cms"."_bai_viet_v_version_version_ngon_ngu_idx";
  DROP INDEX "cms"."_bai_viet_v_version_version_ban_goc_idx";
  DROP INDEX "cms"."_bai_viet_v_snapshot_idx";
  DROP INDEX "cms"."_bai_viet_v_published_locale_idx";
  DROP INDEX "cms"."version_ngon_ngu_version_slug_idx";
  DROP INDEX "cms"."chuyen_muc_ngon_ngu_idx";
  DROP INDEX "cms"."chuyen_muc_ban_goc_idx";
  DROP INDEX "cms"."ngon_ngu_slug_1_idx";
  DROP INDEX "cms"."_trang_dich_v_snapshot_idx";
  DROP INDEX "cms"."_trang_dich_v_published_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_doan_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_hoi_dap_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_banner_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_anh_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_nut_moi_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_ghi_chu_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_keu_goi_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_trich_dan_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_video_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_cong_cu_ds_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_cong_cu_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_bai_viet_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_hoi_dap_ds_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_hoi_dap_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_loi_moi_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_blocks_van_ban_locale_idx";
  DROP INDEX "cms"."noi_dung_trang_rels_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_version_doan_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_version_hoi_dap_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_banner_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_anh_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_nut_moi_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_ghi_chu_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_keu_goi_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_trich_dan_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_video_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_cong_cu_ds_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_cong_cu_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_bai_viet_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_hoi_dap_ds_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_hoi_dap_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_loi_moi_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_blocks_van_ban_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_snapshot_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_published_locale_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_rels_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_banner_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_anh_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_nut_moi_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_ghi_chu_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_keu_goi_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_trich_dan_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_video_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_cong_cu_ds_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_cong_cu_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_bai_viet_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_hoi_dap_ds_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_hoi_dap_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_loi_moi_locale_idx";
  DROP INDEX "cms"."mau_cum_blocks_van_ban_locale_idx";
  DROP INDEX "cms"."mau_cum_rels_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_banner_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_anh_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_nut_moi_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_ghi_chu_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_keu_goi_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_trich_dan_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_video_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_cong_cu_ds_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_cong_cu_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_bai_viet_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_hoi_dap_ds_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_hoi_dap_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_loi_moi_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_blocks_van_ban_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_snapshot_idx";
  DROP INDEX "cms"."_mau_cum_v_published_locale_idx";
  DROP INDEX "cms"."_mau_cum_v_rels_locale_idx";
  DROP INDEX "cms"."bai_viet_slug_idx";
  DROP INDEX "cms"."chuyen_muc_slug_idx";
  DROP INDEX "cms"."noi_dung_trang_rels_bai_viet_id_idx";
  DROP INDEX "cms"."_noi_dung_trang_v_rels_bai_viet_id_idx";
  DROP INDEX "cms"."mau_cum_rels_bai_viet_id_idx";
  DROP INDEX "cms"."_mau_cum_v_rels_bai_viet_id_idx";
  CREATE UNIQUE INDEX "bai_viet_slug_idx" ON "cms"."bai_viet" USING btree ("slug");
  CREATE UNIQUE INDEX "chuyen_muc_slug_idx" ON "cms"."chuyen_muc" USING btree ("slug");
  CREATE INDEX "noi_dung_trang_rels_bai_viet_id_idx" ON "cms"."noi_dung_trang_rels" USING btree ("bai_viet_id");
  CREATE INDEX "_noi_dung_trang_v_rels_bai_viet_id_idx" ON "cms"."_noi_dung_trang_v_rels" USING btree ("bai_viet_id");
  CREATE INDEX "mau_cum_rels_bai_viet_id_idx" ON "cms"."mau_cum_rels" USING btree ("bai_viet_id");
  CREATE INDEX "_mau_cum_v_rels_bai_viet_id_idx" ON "cms"."_mau_cum_v_rels" USING btree ("bai_viet_id");
  ALTER TABLE "cms"."bai_viet" DROP COLUMN "ngon_ngu";
  ALTER TABLE "cms"."bai_viet" DROP COLUMN "ban_goc_id";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN "version_ngon_ngu";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN "version_ban_goc_id";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN "snapshot";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN "published_locale";
  ALTER TABLE "cms"."chuyen_muc" DROP COLUMN "ngon_ngu";
  ALTER TABLE "cms"."chuyen_muc" DROP COLUMN "ban_goc_id";
  ALTER TABLE "cms"."_trang_dich_v" DROP COLUMN "snapshot";
  ALTER TABLE "cms"."_trang_dich_v" DROP COLUMN "published_locale";
  ALTER TABLE "cms"."noi_dung_trang_doan" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_hoi_dap" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_banner" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_anh" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_nut_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_ghi_chu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_keu_goi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_trich_dan" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_video" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu_ds" DROP COLUMN "locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_bai_viet" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_hoi_dap_ds" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_hoi_dap" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_loi_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_blocks_van_ban" DROP COLUMN "_locale";
  ALTER TABLE "cms"."noi_dung_trang_rels" DROP COLUMN "locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_doan" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_version_hoi_dap" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_banner" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_anh" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_nut_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_ghi_chu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_keu_goi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_trich_dan" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_video" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" DROP COLUMN "locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_bai_viet" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_hoi_dap_ds" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_hoi_dap" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_loi_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_van_ban" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "snapshot";
  ALTER TABLE "cms"."_noi_dung_trang_v" DROP COLUMN "published_locale";
  ALTER TABLE "cms"."_noi_dung_trang_v_rels" DROP COLUMN "locale";
  ALTER TABLE "cms"."mau_cum_blocks_banner" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_anh" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_nut_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_ghi_chu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_keu_goi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_trich_dan" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_video" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu_ds" DROP COLUMN "locale";
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_bai_viet" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_hoi_dap_ds" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_hoi_dap" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_loi_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_blocks_van_ban" DROP COLUMN "_locale";
  ALTER TABLE "cms"."mau_cum_rels" DROP COLUMN "locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_banner" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_anh" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_nut_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_ghi_chu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_keu_goi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_trich_dan" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_video" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu_ds" DROP COLUMN "locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_bai_viet" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_hoi_dap_ds" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_hoi_dap" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_loi_moi" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v_blocks_van_ban" DROP COLUMN "_locale";
  ALTER TABLE "cms"."_mau_cum_v" DROP COLUMN "snapshot";
  ALTER TABLE "cms"."_mau_cum_v" DROP COLUMN "published_locale";
  ALTER TABLE "cms"."_mau_cum_v_rels" DROP COLUMN "locale";
  DROP TYPE "cms"."_locales";
  DROP TYPE "cms"."enum_bai_viet_ngon_ngu";
  DROP TYPE "cms"."enum__bai_viet_v_version_ngon_ngu";
  DROP TYPE "cms"."enum__bai_viet_v_published_locale";
  DROP TYPE "cms"."enum_chuyen_muc_ngon_ngu";
  DROP TYPE "cms"."enum__trang_dich_v_published_locale";
  DROP TYPE "cms"."enum__noi_dung_trang_v_published_locale";
  DROP TYPE "cms"."enum__mau_cum_v_published_locale";`)
}
