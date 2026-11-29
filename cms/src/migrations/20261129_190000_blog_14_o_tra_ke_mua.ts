import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
// BLOG-14 — ô "Ô tra giữa bài" của Bài viết (o_tra) + global "Kệ theo mùa" (ke-mua, bảng lối đi + bài ghim).
// Chỉ thêm cột / bảng / kiểu mới; down xoá đúng những thứ đó. Giá trị mảng mới đã có ở blog_13_mang_moi.

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum_bai_viet_o_tra" AS ENUM('tu_dong', 'tat', 'so_chu_dao', 'cung_hoang_dao', 'nam_theo_tuoi', 'huong_hop_tuoi');
  CREATE TYPE "cms"."enum__bai_viet_v_version_o_tra" AS ENUM('tu_dong', 'tat', 'so_chu_dao', 'cung_hoang_dao', 'nam_theo_tuoi', 'huong_hop_tuoi');
  CREATE TYPE "cms"."enum_ke_mua_che_do" AS ENUM('mac_dinh', 'tu_dat', 'tat');
  CREATE TABLE "cms"."ke_mua_lien_ket" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nhan" varchar NOT NULL,
  	"duong" varchar NOT NULL
  );
  
  CREATE TABLE "cms"."ke_mua" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"che_do" "cms"."enum_ke_mua_che_do" DEFAULT 'mac_dinh' NOT NULL,
  	"ten" varchar,
  	"mo_ta" varchar,
  	"tu_ngay" timestamp(3) with time zone,
  	"den_ngay" timestamp(3) with time zone,
  	"tu_khoa" varchar,
  	"dai_trong_bai" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "cms"."ke_mua_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"bai_viet_id" integer
  );
  
  ALTER TABLE "cms"."bai_viet" ADD COLUMN "o_tra" "cms"."enum_bai_viet_o_tra" DEFAULT 'tu_dong';
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN "version_o_tra" "cms"."enum__bai_viet_v_version_o_tra" DEFAULT 'tu_dong';
  ALTER TABLE "cms"."ke_mua_lien_ket" ADD CONSTRAINT "ke_mua_lien_ket_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."ke_mua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."ke_mua_rels" ADD CONSTRAINT "ke_mua_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."ke_mua"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."ke_mua_rels" ADD CONSTRAINT "ke_mua_rels_bai_viet_fk" FOREIGN KEY ("bai_viet_id") REFERENCES "cms"."bai_viet"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "ke_mua_lien_ket_order_idx" ON "cms"."ke_mua_lien_ket" USING btree ("_order");
  CREATE INDEX "ke_mua_lien_ket_parent_id_idx" ON "cms"."ke_mua_lien_ket" USING btree ("_parent_id");
  CREATE INDEX "ke_mua_rels_order_idx" ON "cms"."ke_mua_rels" USING btree ("order");
  CREATE INDEX "ke_mua_rels_parent_idx" ON "cms"."ke_mua_rels" USING btree ("parent_id");
  CREATE INDEX "ke_mua_rels_path_idx" ON "cms"."ke_mua_rels" USING btree ("path");
  CREATE INDEX "ke_mua_rels_bai_viet_id_idx" ON "cms"."ke_mua_rels" USING btree ("bai_viet_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."ke_mua_lien_ket" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."ke_mua" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."ke_mua_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."ke_mua_lien_ket" CASCADE;
  DROP TABLE "cms"."ke_mua" CASCADE;
  DROP TABLE "cms"."ke_mua_rels" CASCADE;
  ALTER TABLE "cms"."bai_viet" DROP COLUMN "o_tra";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN "version_o_tra";
  DROP TYPE "cms"."enum_bai_viet_o_tra";
  DROP TYPE "cms"."enum__bai_viet_v_version_o_tra";
  DROP TYPE "cms"."enum_ke_mua_che_do";`)
}
