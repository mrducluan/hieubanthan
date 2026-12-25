// Thùng rác (cột deleted_at cho Bài viết, Trang đích) + bảng lịch sử của 7 cấu hình chung (menu, chân trang, banner…) + 4 công cụ mới
// trong khối của trang sự kiện. Chỉ THÊM bảng / cột / giá trị.
// Tên mang mốc 09/12 (dựng 25/12) CÓ CHỦ Ý: các migration dữ liệu sau 09/12 ghi bài bằng Local API, cần cột mới ngay khi chạy trên DB
// trống. DB đã chạy các bản sau đó vẫn chạy tệp này bình thường (Payload chạy mọi tệp chưa có trong payload_migrations).
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "cms"."enum__menu_dau_trang_v_version_muc_con_loai" AS ENUM('duong_dan', 'bai', 'chuyen_muc');
  CREATE TYPE "cms"."enum__menu_dau_trang_v_version_muc_loai" AS ENUM('duong_dan', 'bai', 'chuyen_muc');
  CREATE TYPE "cms"."enum__menu_dau_trang_v_version_muc_bieu_tuong" AS ENUM('lap_lanh', 'trai_tim', 'la_ban', 'sach', 'bao', 'sao', 'lich', 'nguoi');
  CREATE TYPE "cms"."enum__dieu_huong_v_version_cot_lien_ket_loai" AS ENUM('duong_dan', 'bai', 'chuyen_muc');
  CREATE TYPE "cms"."enum__dieu_huong_v_version_thuong_hieu_cam_ket_bieu_tuong" AS ENUM('khien', 'may_chu', 'lap_lanh', 'khoa', 'bat_tay', 'sach', 'can', 'la_ban');
  CREATE TYPE "cms"."enum__loi_di_tiep_v_version_nhom_the_nhan" AS ENUM('kien_thuc', 'cong_cu', 'thu_vien');
  CREATE TYPE "cms"."enum__loi_di_tiep_v_version_nhom_the_hinh" AS ENUM('than-so', 'tu-vi', 'bat-tu', 'kinh-dich', 'phong-thuy', 'nhan-tuong', 'tarot');
  CREATE TYPE "cms"."enum__loi_di_tiep_v_version_nhom_tru" AS ENUM('/than-so', '/hop-doi', '/tu-vi', '/bat-tu', '/kinh-dich', '/phong-thuy', '/nhan-tuong', '/tarot', 'chung');
  CREATE TYPE "cms"."enum__ke_mua_v_version_che_do" AS ENUM('mac_dinh', 'tu_dat', 'tat');
  ALTER TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds" ADD VALUE 'nhan_tuong';
  ALTER TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds" ADD VALUE 'tarot';
  ALTER TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds" ADD VALUE 'ky_mon';
  ALTER TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds" ADD VALUE 'chiem_tinh';
  ALTER TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang" ADD VALUE 'nhan_tuong' BEFORE 'chung';
  ALTER TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang" ADD VALUE 'tarot' BEFORE 'chung';
  ALTER TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang" ADD VALUE 'ky_mon' BEFORE 'chung';
  ALTER TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang" ADD VALUE 'chiem_tinh' BEFORE 'chung';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds" ADD VALUE 'nhan_tuong';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds" ADD VALUE 'tarot';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds" ADD VALUE 'ky_mon';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds" ADD VALUE 'chiem_tinh';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang" ADD VALUE 'nhan_tuong' BEFORE 'chung';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang" ADD VALUE 'tarot' BEFORE 'chung';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang" ADD VALUE 'ky_mon' BEFORE 'chung';
  ALTER TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang" ADD VALUE 'chiem_tinh' BEFORE 'chung';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds" ADD VALUE 'nhan_tuong';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds" ADD VALUE 'tarot';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds" ADD VALUE 'ky_mon';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds" ADD VALUE 'chiem_tinh';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang" ADD VALUE 'nhan_tuong' BEFORE 'chung';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang" ADD VALUE 'tarot' BEFORE 'chung';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang" ADD VALUE 'ky_mon' BEFORE 'chung';
  ALTER TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang" ADD VALUE 'chiem_tinh' BEFORE 'chung';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds" ADD VALUE 'nhan_tuong';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds" ADD VALUE 'tarot';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds" ADD VALUE 'ky_mon';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds" ADD VALUE 'chiem_tinh';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang" ADD VALUE 'nhan_tuong' BEFORE 'chung';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang" ADD VALUE 'tarot' BEFORE 'chung';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang" ADD VALUE 'ky_mon' BEFORE 'chung';
  ALTER TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang" ADD VALUE 'chiem_tinh' BEFORE 'chung';
  ALTER TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds" ADD VALUE 'nhan_tuong';
  ALTER TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds" ADD VALUE 'tarot';
  ALTER TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds" ADD VALUE 'ky_mon';
  ALTER TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds" ADD VALUE 'chiem_tinh';
  ALTER TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang" ADD VALUE 'nhan_tuong' BEFORE 'chung';
  ALTER TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang" ADD VALUE 'tarot' BEFORE 'chung';
  ALTER TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang" ADD VALUE 'ky_mon' BEFORE 'chung';
  ALTER TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang" ADD VALUE 'chiem_tinh' BEFORE 'chung';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds" ADD VALUE 'nhan_tuong';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds" ADD VALUE 'tarot';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds" ADD VALUE 'ky_mon';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds" ADD VALUE 'chiem_tinh';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang" ADD VALUE 'nhan_tuong' BEFORE 'chung';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang" ADD VALUE 'tarot' BEFORE 'chung';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang" ADD VALUE 'ky_mon' BEFORE 'chung';
  ALTER TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang" ADD VALUE 'chiem_tinh' BEFORE 'chung';
  CREATE TABLE "cms"."_trang_chu_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_thong_bao_bat" boolean DEFAULT false,
  	"version_thong_bao_link" varchar,
  	"version_thong_bao_tu_ngay" timestamp(3) with time zone,
  	"version_thong_bao_den_ngay" timestamp(3) with time zone,
  	"version_banner_bat" boolean DEFAULT false,
  	"version_banner_anh_id" integer,
  	"version_banner_nut_link" varchar,
  	"version_banner_tu_ngay" timestamp(3) with time zone,
  	"version_banner_den_ngay" timestamp(3) with time zone,
  	"version_bai_viet_bat" boolean DEFAULT true,
  	"version_bai_viet_so_bai" numeric DEFAULT 3,
  	"version_bai_theo_mang_bat" boolean DEFAULT true,
  	"version_bai_theo_mang_so_bai" numeric DEFAULT 3,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_trang_chu_v_locales" (
  	"version_thong_bao_chu" varchar,
  	"version_banner_nhan" varchar,
  	"version_banner_tieu_de" varchar,
  	"version_banner_mo_ta" varchar,
  	"version_banner_nut_chu" varchar,
  	"version_bai_viet_tieu_de" varchar DEFAULT 'Bài viết mới',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_trang_chu_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"bai_viet_id" integer
  );
  
  CREATE TABLE "cms"."_menu_dau_trang_v_version_muc_con" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"loai" "cms"."enum__menu_dau_trang_v_version_muc_con_loai" DEFAULT 'duong_dan',
  	"duong_dan" varchar,
  	"bai_id" integer,
  	"chuyen_muc_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_menu_dau_trang_v_version_muc_con_locales" (
  	"nhan" varchar NOT NULL,
  	"mo_ta" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_menu_dau_trang_v_version_muc" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"loai" "cms"."enum__menu_dau_trang_v_version_muc_loai" DEFAULT 'duong_dan',
  	"duong_dan" varchar,
  	"bai_id" integer,
  	"chuyen_muc_id" integer,
  	"bieu_tuong" "cms"."enum__menu_dau_trang_v_version_muc_bieu_tuong" DEFAULT 'la_ban',
  	"di_dong" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_menu_dau_trang_v_version_muc_locales" (
  	"nhan" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_menu_dau_trang_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_version_cot_lien_ket" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"loai" "cms"."enum__dieu_huong_v_version_cot_lien_ket_loai" DEFAULT 'duong_dan',
  	"duong_dan" varchar,
  	"bai_id" integer,
  	"chuyen_muc_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_version_cot_lien_ket_locales" (
  	"nhan" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_version_cot" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_version_cot_locales" (
  	"ten" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"bieu_tuong" "cms"."enum__dieu_huong_v_version_thuong_hieu_cam_ket_bieu_tuong" DEFAULT 'khien' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket_locales" (
  	"chu" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_dieu_huong_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_dieu_huong_v_locales" (
  	"version_thuong_hieu_gioi_thieu" varchar DEFAULT 'Thần số học, Tử vi, Bát tự, Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot, Kỳ Môn, Chiêm tinh — trong một hồ sơ. Cách tính minh bạch, nguồn rõ ràng, để tự soi chứ không để phán.',
  	"version_mien_tru" varchar DEFAULT 'Nội dung biên soạn từ thư tịch văn hoá cổ điển, để tham khảo và tự suy ngẫm, không phải dự báo. Nội dung không thay thế ý kiến chuyên môn về y tế, tâm lý, pháp lý, tài chính. Nội dung do Ban biên tập Hiểu Bản Thân biên soạn từ cổ thư và tài liệu tham khảo, chủ biên Đức Luân chịu trách nhiệm.' NOT NULL,
  	"version_nhan_ung_ho" varchar DEFAULT 'Ủng hộ đội ngũ phát triển',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_loi_di_tiep_v_version_nhom_the" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"duong" varchar NOT NULL,
  	"nhan" "cms"."enum__loi_di_tiep_v_version_nhom_the_nhan" DEFAULT 'kien_thuc' NOT NULL,
  	"hinh" "cms"."enum__loi_di_tiep_v_version_nhom_the_hinh" DEFAULT 'than-so' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_loi_di_tiep_v_version_nhom_the_locales" (
  	"ten" varchar NOT NULL,
  	"mo_ta" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cms"."_loi_di_tiep_v_version_nhom" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tru" "cms"."enum__loi_di_tiep_v_version_nhom_tru" NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_loi_di_tiep_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_bat" boolean DEFAULT true,
  	"version_cum_truoc" boolean DEFAULT true,
  	"version_tu_xep" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_ke_mua_v_version_lien_ket" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"nhan" varchar NOT NULL,
  	"duong" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "cms"."_ke_mua_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_che_do" "cms"."enum__ke_mua_v_version_che_do" DEFAULT 'mac_dinh' NOT NULL,
  	"version_ten" varchar,
  	"version_mo_ta" varchar,
  	"version_tu_ngay" timestamp(3) with time zone,
  	"version_den_ngay" timestamp(3) with time zone,
  	"version_tu_khoa" varchar,
  	"version_dai_trong_bai" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_ke_mua_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"bai_viet_id" integer
  );
  
  CREATE TABLE "cms"."_tinh_nang_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_blog_bat" boolean DEFAULT true,
  	"version_muc_luc" boolean DEFAULT true,
  	"version_bai_lien_quan" boolean DEFAULT true,
  	"version_keu_goi_cong_cu" boolean DEFAULT true,
  	"version_llms_txt" boolean DEFAULT true,
  	"version_ban_markdown" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_chu_chung_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_mac_dinh" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "cms"."_chu_chung_v_locales" (
  	"version_chu" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "cms"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "cms"."bai_viet" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "cms"."_bai_viet_v" ADD COLUMN "version_deleted_at" timestamp(3) with time zone;
  ALTER TABLE "cms"."trang_dich" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "cms"."_trang_dich_v" ADD COLUMN "version_deleted_at" timestamp(3) with time zone;
  ALTER TABLE "cms"."_trang_chu_v" ADD CONSTRAINT "_trang_chu_v_version_banner_anh_id_media_id_fk" FOREIGN KEY ("version_banner_anh_id") REFERENCES "cms"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_trang_chu_v_locales" ADD CONSTRAINT "_trang_chu_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_trang_chu_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_trang_chu_v_rels" ADD CONSTRAINT "_trang_chu_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_trang_chu_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_trang_chu_v_rels" ADD CONSTRAINT "_trang_chu_v_rels_bai_viet_fk" FOREIGN KEY ("bai_viet_id") REFERENCES "cms"."bai_viet"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_con" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_con_bai_id_bai_viet_id_fk" FOREIGN KEY ("bai_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_con" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_con_chuyen_muc_id_chuyen_muc_id_fk" FOREIGN KEY ("chuyen_muc_id") REFERENCES "cms"."chuyen_muc"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_con" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_con_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_menu_dau_trang_v_version_muc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_con_locales" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_con_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_menu_dau_trang_v_version_muc_con"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_bai_id_bai_viet_id_fk" FOREIGN KEY ("bai_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_chuyen_muc_id_chuyen_muc_id_fk" FOREIGN KEY ("chuyen_muc_id") REFERENCES "cms"."chuyen_muc"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_menu_dau_trang_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_locales" ADD CONSTRAINT "_menu_dau_trang_v_version_muc_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_menu_dau_trang_v_version_muc"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_lien_ket" ADD CONSTRAINT "_dieu_huong_v_version_cot_lien_ket_bai_id_bai_viet_id_fk" FOREIGN KEY ("bai_id") REFERENCES "cms"."bai_viet"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_lien_ket" ADD CONSTRAINT "_dieu_huong_v_version_cot_lien_ket_chuyen_muc_id_chuyen_muc_id_fk" FOREIGN KEY ("chuyen_muc_id") REFERENCES "cms"."chuyen_muc"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_lien_ket" ADD CONSTRAINT "_dieu_huong_v_version_cot_lien_ket_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v_version_cot"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_lien_ket_locales" ADD CONSTRAINT "_dieu_huong_v_version_cot_lien_ket_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v_version_cot_lien_ket"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot" ADD CONSTRAINT "_dieu_huong_v_version_cot_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_locales" ADD CONSTRAINT "_dieu_huong_v_version_cot_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v_version_cot"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket" ADD CONSTRAINT "_dieu_huong_v_version_thuong_hieu_cam_ket_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket_locales" ADD CONSTRAINT "_dieu_huong_v_version_thuong_hieu_cam_ket_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_dieu_huong_v_locales" ADD CONSTRAINT "_dieu_huong_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_dieu_huong_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_loi_di_tiep_v_version_nhom_the" ADD CONSTRAINT "_loi_di_tiep_v_version_nhom_the_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_loi_di_tiep_v_version_nhom"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_loi_di_tiep_v_version_nhom_the_locales" ADD CONSTRAINT "_loi_di_tiep_v_version_nhom_the_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_loi_di_tiep_v_version_nhom_the"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_loi_di_tiep_v_version_nhom" ADD CONSTRAINT "_loi_di_tiep_v_version_nhom_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_loi_di_tiep_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_ke_mua_v_version_lien_ket" ADD CONSTRAINT "_ke_mua_v_version_lien_ket_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_ke_mua_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_ke_mua_v_rels" ADD CONSTRAINT "_ke_mua_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "cms"."_ke_mua_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_ke_mua_v_rels" ADD CONSTRAINT "_ke_mua_v_rels_bai_viet_fk" FOREIGN KEY ("bai_viet_id") REFERENCES "cms"."bai_viet"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cms"."_chu_chung_v_locales" ADD CONSTRAINT "_chu_chung_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "cms"."_chu_chung_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_trang_chu_v_version_banner_version_banner_anh_idx" ON "cms"."_trang_chu_v" USING btree ("version_banner_anh_id");
  CREATE INDEX "_trang_chu_v_created_at_idx" ON "cms"."_trang_chu_v" USING btree ("created_at");
  CREATE INDEX "_trang_chu_v_updated_at_idx" ON "cms"."_trang_chu_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_trang_chu_v_locales_locale_parent_id_unique" ON "cms"."_trang_chu_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_trang_chu_v_rels_order_idx" ON "cms"."_trang_chu_v_rels" USING btree ("order");
  CREATE INDEX "_trang_chu_v_rels_parent_idx" ON "cms"."_trang_chu_v_rels" USING btree ("parent_id");
  CREATE INDEX "_trang_chu_v_rels_path_idx" ON "cms"."_trang_chu_v_rels" USING btree ("path");
  CREATE INDEX "_trang_chu_v_rels_bai_viet_id_idx" ON "cms"."_trang_chu_v_rels" USING btree ("bai_viet_id");
  CREATE INDEX "_menu_dau_trang_v_version_muc_con_order_idx" ON "cms"."_menu_dau_trang_v_version_muc_con" USING btree ("_order");
  CREATE INDEX "_menu_dau_trang_v_version_muc_con_parent_id_idx" ON "cms"."_menu_dau_trang_v_version_muc_con" USING btree ("_parent_id");
  CREATE INDEX "_menu_dau_trang_v_version_muc_con_bai_idx" ON "cms"."_menu_dau_trang_v_version_muc_con" USING btree ("bai_id");
  CREATE INDEX "_menu_dau_trang_v_version_muc_con_chuyen_muc_idx" ON "cms"."_menu_dau_trang_v_version_muc_con" USING btree ("chuyen_muc_id");
  CREATE UNIQUE INDEX "_menu_dau_trang_v_version_muc_con_locales_locale_parent_id_u" ON "cms"."_menu_dau_trang_v_version_muc_con_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_menu_dau_trang_v_version_muc_order_idx" ON "cms"."_menu_dau_trang_v_version_muc" USING btree ("_order");
  CREATE INDEX "_menu_dau_trang_v_version_muc_parent_id_idx" ON "cms"."_menu_dau_trang_v_version_muc" USING btree ("_parent_id");
  CREATE INDEX "_menu_dau_trang_v_version_muc_bai_idx" ON "cms"."_menu_dau_trang_v_version_muc" USING btree ("bai_id");
  CREATE INDEX "_menu_dau_trang_v_version_muc_chuyen_muc_idx" ON "cms"."_menu_dau_trang_v_version_muc" USING btree ("chuyen_muc_id");
  CREATE UNIQUE INDEX "_menu_dau_trang_v_version_muc_locales_locale_parent_id_uniqu" ON "cms"."_menu_dau_trang_v_version_muc_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_menu_dau_trang_v_created_at_idx" ON "cms"."_menu_dau_trang_v" USING btree ("created_at");
  CREATE INDEX "_menu_dau_trang_v_updated_at_idx" ON "cms"."_menu_dau_trang_v" USING btree ("updated_at");
  CREATE INDEX "_dieu_huong_v_version_cot_lien_ket_order_idx" ON "cms"."_dieu_huong_v_version_cot_lien_ket" USING btree ("_order");
  CREATE INDEX "_dieu_huong_v_version_cot_lien_ket_parent_id_idx" ON "cms"."_dieu_huong_v_version_cot_lien_ket" USING btree ("_parent_id");
  CREATE INDEX "_dieu_huong_v_version_cot_lien_ket_bai_idx" ON "cms"."_dieu_huong_v_version_cot_lien_ket" USING btree ("bai_id");
  CREATE INDEX "_dieu_huong_v_version_cot_lien_ket_chuyen_muc_idx" ON "cms"."_dieu_huong_v_version_cot_lien_ket" USING btree ("chuyen_muc_id");
  CREATE UNIQUE INDEX "_dieu_huong_v_version_cot_lien_ket_locales_locale_parent_id_" ON "cms"."_dieu_huong_v_version_cot_lien_ket_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_dieu_huong_v_version_cot_order_idx" ON "cms"."_dieu_huong_v_version_cot" USING btree ("_order");
  CREATE INDEX "_dieu_huong_v_version_cot_parent_id_idx" ON "cms"."_dieu_huong_v_version_cot" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_dieu_huong_v_version_cot_locales_locale_parent_id_unique" ON "cms"."_dieu_huong_v_version_cot_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_dieu_huong_v_version_thuong_hieu_cam_ket_order_idx" ON "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket" USING btree ("_order");
  CREATE INDEX "_dieu_huong_v_version_thuong_hieu_cam_ket_parent_id_idx" ON "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_dieu_huong_v_version_thuong_hieu_cam_ket_locales_locale_par" ON "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_dieu_huong_v_created_at_idx" ON "cms"."_dieu_huong_v" USING btree ("created_at");
  CREATE INDEX "_dieu_huong_v_updated_at_idx" ON "cms"."_dieu_huong_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_dieu_huong_v_locales_locale_parent_id_unique" ON "cms"."_dieu_huong_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_loi_di_tiep_v_version_nhom_the_order_idx" ON "cms"."_loi_di_tiep_v_version_nhom_the" USING btree ("_order");
  CREATE INDEX "_loi_di_tiep_v_version_nhom_the_parent_id_idx" ON "cms"."_loi_di_tiep_v_version_nhom_the" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_loi_di_tiep_v_version_nhom_the_locales_locale_parent_id_uni" ON "cms"."_loi_di_tiep_v_version_nhom_the_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_loi_di_tiep_v_version_nhom_order_idx" ON "cms"."_loi_di_tiep_v_version_nhom" USING btree ("_order");
  CREATE INDEX "_loi_di_tiep_v_version_nhom_parent_id_idx" ON "cms"."_loi_di_tiep_v_version_nhom" USING btree ("_parent_id");
  CREATE INDEX "_loi_di_tiep_v_created_at_idx" ON "cms"."_loi_di_tiep_v" USING btree ("created_at");
  CREATE INDEX "_loi_di_tiep_v_updated_at_idx" ON "cms"."_loi_di_tiep_v" USING btree ("updated_at");
  CREATE INDEX "_ke_mua_v_version_lien_ket_order_idx" ON "cms"."_ke_mua_v_version_lien_ket" USING btree ("_order");
  CREATE INDEX "_ke_mua_v_version_lien_ket_parent_id_idx" ON "cms"."_ke_mua_v_version_lien_ket" USING btree ("_parent_id");
  CREATE INDEX "_ke_mua_v_created_at_idx" ON "cms"."_ke_mua_v" USING btree ("created_at");
  CREATE INDEX "_ke_mua_v_updated_at_idx" ON "cms"."_ke_mua_v" USING btree ("updated_at");
  CREATE INDEX "_ke_mua_v_rels_order_idx" ON "cms"."_ke_mua_v_rels" USING btree ("order");
  CREATE INDEX "_ke_mua_v_rels_parent_idx" ON "cms"."_ke_mua_v_rels" USING btree ("parent_id");
  CREATE INDEX "_ke_mua_v_rels_path_idx" ON "cms"."_ke_mua_v_rels" USING btree ("path");
  CREATE INDEX "_ke_mua_v_rels_bai_viet_id_idx" ON "cms"."_ke_mua_v_rels" USING btree ("bai_viet_id");
  CREATE INDEX "_tinh_nang_v_created_at_idx" ON "cms"."_tinh_nang_v" USING btree ("created_at");
  CREATE INDEX "_tinh_nang_v_updated_at_idx" ON "cms"."_tinh_nang_v" USING btree ("updated_at");
  CREATE INDEX "_chu_chung_v_created_at_idx" ON "cms"."_chu_chung_v" USING btree ("created_at");
  CREATE INDEX "_chu_chung_v_updated_at_idx" ON "cms"."_chu_chung_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_chu_chung_v_locales_locale_parent_id_unique" ON "cms"."_chu_chung_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "bai_viet_deleted_at_idx" ON "cms"."bai_viet" USING btree ("deleted_at");
  CREATE INDEX "_bai_viet_v_version_version_deleted_at_idx" ON "cms"."_bai_viet_v" USING btree ("version_deleted_at");
  CREATE INDEX "trang_dich_deleted_at_idx" ON "cms"."trang_dich" USING btree ("deleted_at");
  CREATE INDEX "_trang_dich_v_version_version_deleted_at_idx" ON "cms"."_trang_dich_v" USING btree ("version_deleted_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."_trang_chu_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_trang_chu_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_trang_chu_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_con" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_con_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_menu_dau_trang_v_version_muc_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_menu_dau_trang_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_lien_ket" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_lien_ket_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_version_cot_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_dieu_huong_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_loi_di_tiep_v_version_nhom_the" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_loi_di_tiep_v_version_nhom_the_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_loi_di_tiep_v_version_nhom" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_loi_di_tiep_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_ke_mua_v_version_lien_ket" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_ke_mua_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_ke_mua_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_tinh_nang_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_chu_chung_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cms"."_chu_chung_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "cms"."_trang_chu_v" CASCADE;
  DROP TABLE "cms"."_trang_chu_v_locales" CASCADE;
  DROP TABLE "cms"."_trang_chu_v_rels" CASCADE;
  DROP TABLE "cms"."_menu_dau_trang_v_version_muc_con" CASCADE;
  DROP TABLE "cms"."_menu_dau_trang_v_version_muc_con_locales" CASCADE;
  DROP TABLE "cms"."_menu_dau_trang_v_version_muc" CASCADE;
  DROP TABLE "cms"."_menu_dau_trang_v_version_muc_locales" CASCADE;
  DROP TABLE "cms"."_menu_dau_trang_v" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_version_cot_lien_ket" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_version_cot_lien_ket_locales" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_version_cot" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_version_cot_locales" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_version_thuong_hieu_cam_ket_locales" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v" CASCADE;
  DROP TABLE "cms"."_dieu_huong_v_locales" CASCADE;
  DROP TABLE "cms"."_loi_di_tiep_v_version_nhom_the" CASCADE;
  DROP TABLE "cms"."_loi_di_tiep_v_version_nhom_the_locales" CASCADE;
  DROP TABLE "cms"."_loi_di_tiep_v_version_nhom" CASCADE;
  DROP TABLE "cms"."_loi_di_tiep_v" CASCADE;
  DROP TABLE "cms"."_ke_mua_v_version_lien_ket" CASCADE;
  DROP TABLE "cms"."_ke_mua_v" CASCADE;
  DROP TABLE "cms"."_ke_mua_v_rels" CASCADE;
  DROP TABLE "cms"."_tinh_nang_v" CASCADE;
  DROP TABLE "cms"."_chu_chung_v" CASCADE;
  DROP TABLE "cms"."_chu_chung_v_locales" CASCADE;
  ALTER TABLE "cms"."trang_dich_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds";
  CREATE TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds" AS ENUM('than_so', 'hom_nay', 'hop_doi', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy');
  ALTER TABLE "cms"."trang_dich_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE "cms"."enum_trang_dich_blocks_cong_cu_ds" USING "value"::"cms"."enum_trang_dich_blocks_cong_cu_ds";
  ALTER TABLE "cms"."trang_dich_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  DROP TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang";
  CREATE TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang" AS ENUM('tat_ca', 'than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."trang_dich_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum_trang_dich_blocks_bai_viet_mang" USING "mang"::"cms"."enum_trang_dich_blocks_bai_viet_mang";
  ALTER TABLE "cms"."_trang_dich_v_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds";
  CREATE TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds" AS ENUM('than_so', 'hom_nay', 'hop_doi', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy');
  ALTER TABLE "cms"."_trang_dich_v_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE "cms"."enum__trang_dich_v_blocks_cong_cu_ds" USING "value"::"cms"."enum__trang_dich_v_blocks_cong_cu_ds";
  ALTER TABLE "cms"."_trang_dich_v_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  DROP TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang";
  CREATE TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang" AS ENUM('tat_ca', 'than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."_trang_dich_v_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum__trang_dich_v_blocks_bai_viet_mang" USING "mang"::"cms"."enum__trang_dich_v_blocks_bai_viet_mang";
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds";
  CREATE TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds" AS ENUM('than_so', 'hom_nay', 'hop_doi', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy');
  ALTER TABLE "cms"."noi_dung_trang_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE "cms"."enum_noi_dung_trang_blocks_cong_cu_ds" USING "value"::"cms"."enum_noi_dung_trang_blocks_cong_cu_ds";
  ALTER TABLE "cms"."noi_dung_trang_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  DROP TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang";
  CREATE TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang" AS ENUM('tat_ca', 'than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."noi_dung_trang_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum_noi_dung_trang_blocks_bai_viet_mang" USING "mang"::"cms"."enum_noi_dung_trang_blocks_bai_viet_mang";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds";
  CREATE TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds" AS ENUM('than_so', 'hom_nay', 'hop_doi', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy');
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE "cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds" USING "value"::"cms"."enum__noi_dung_trang_v_blocks_cong_cu_ds";
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  DROP TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang";
  CREATE TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang" AS ENUM('tat_ca', 'than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."_noi_dung_trang_v_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang" USING "mang"::"cms"."enum__noi_dung_trang_v_blocks_bai_viet_mang";
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds";
  CREATE TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds" AS ENUM('than_so', 'hom_nay', 'hop_doi', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy');
  ALTER TABLE "cms"."mau_cum_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE "cms"."enum_mau_cum_blocks_cong_cu_ds" USING "value"::"cms"."enum_mau_cum_blocks_cong_cu_ds";
  ALTER TABLE "cms"."mau_cum_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  DROP TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang";
  CREATE TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang" AS ENUM('tat_ca', 'than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."mau_cum_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum_mau_cum_blocks_bai_viet_mang" USING "mang"::"cms"."enum_mau_cum_blocks_bai_viet_mang";
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds";
  CREATE TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds" AS ENUM('than_so', 'hom_nay', 'hop_doi', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy');
  ALTER TABLE "cms"."_mau_cum_v_blocks_cong_cu_ds" ALTER COLUMN "value" SET DATA TYPE "cms"."enum__mau_cum_v_blocks_cong_cu_ds" USING "value"::"cms"."enum__mau_cum_v_blocks_cong_cu_ds";
  ALTER TABLE "cms"."_mau_cum_v_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE text;
  DROP TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang";
  CREATE TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang" AS ENUM('tat_ca', 'than_so', 'tu_vi', 'bat_tu', 'kinh_dich', 'phong_thuy', 'chung');
  ALTER TABLE "cms"."_mau_cum_v_blocks_bai_viet" ALTER COLUMN "mang" SET DATA TYPE "cms"."enum__mau_cum_v_blocks_bai_viet_mang" USING "mang"::"cms"."enum__mau_cum_v_blocks_bai_viet_mang";
  DROP INDEX "cms"."bai_viet_deleted_at_idx";
  DROP INDEX "cms"."_bai_viet_v_version_version_deleted_at_idx";
  DROP INDEX "cms"."trang_dich_deleted_at_idx";
  DROP INDEX "cms"."_trang_dich_v_version_version_deleted_at_idx";
  ALTER TABLE "cms"."bai_viet" DROP COLUMN "deleted_at";
  ALTER TABLE "cms"."_bai_viet_v" DROP COLUMN "version_deleted_at";
  ALTER TABLE "cms"."trang_dich" DROP COLUMN "deleted_at";
  ALTER TABLE "cms"."_trang_dich_v" DROP COLUMN "version_deleted_at";
  DROP TYPE "cms"."enum__menu_dau_trang_v_version_muc_con_loai";
  DROP TYPE "cms"."enum__menu_dau_trang_v_version_muc_loai";
  DROP TYPE "cms"."enum__menu_dau_trang_v_version_muc_bieu_tuong";
  DROP TYPE "cms"."enum__dieu_huong_v_version_cot_lien_ket_loai";
  DROP TYPE "cms"."enum__dieu_huong_v_version_thuong_hieu_cam_ket_bieu_tuong";
  DROP TYPE "cms"."enum__loi_di_tiep_v_version_nhom_the_nhan";
  DROP TYPE "cms"."enum__loi_di_tiep_v_version_nhom_the_hinh";
  DROP TYPE "cms"."enum__loi_di_tiep_v_version_nhom_tru";
  DROP TYPE "cms"."enum__ke_mua_v_version_che_do";`)
}
