// CMS Hiểu Bản Thân — Payload 3 (headless). Thiết kế: docs/KIEN-TRUC-CMS.md.
// Chạy riêng ở cms.hieuban.com; web hieuban.com chỉ ĐỌC qua REST (web/lib/cms.ts). Kho tri thức engine vẫn ở git.
import { TrangDich } from "./collections/TrangDich";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { en } from "@payloadcms/translations/languages/en";
import { vi } from "@payloadcms/translations/languages/vi";
import { buildConfig } from "payload";
import sharp from "sharp";
import { laChuBien } from "./access";
import { chuoiDb } from "./lib/chuoi-db";
import { BaiViet } from "./collections/BaiViet";
import { BienTapVien } from "./collections/BienTapVien";
import { ChuyenMuc } from "./collections/ChuyenMuc";
import { Media } from "./collections/Media";
import { TacGia } from "./collections/TacGia";
import { MauCum } from "./collections/MauCum";
import { NoiDungTrang } from "./collections/NoiDungTrang";
import { DongBoSoTrangTask } from "./jobs/dong-bo-so-trang";
import { DieuHuong } from "./globals/DieuHuong";
import { MenuDauTrang } from "./globals/MenuDauTrang";
import { TinhNang } from "./globals/TinhNang";
import { KeMua } from "./globals/KeMua";
import { ChuChung } from "./globals/ChuChung";
import { TrangChu } from "./globals/TrangChu";
import { LoiDiTiep } from "./globals/LoiDiTiep";
import { slugViet } from "./kiem-dinh/kiem-dinh";
import { webUrl } from "./lib/web";
import { cauHinhKho, cauHinhS3 } from "./lib/kho-anh";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const cmsUrl = (process.env.CMS_URL || "http://localhost:3001").replace(/\/+$/, "");

// Ảnh: Supabase Storage qua giao thức S3 (bucket công khai) khi đủ biến; thiếu → lưu đĩa (chỉ dùng lúc chạy máy).
// Kiểm tra / chẩn đoán kho: src/lib/kho-anh.ts (nút "Kiểm tra kho ảnh" trong Thư viện ảnh).
// Biến S3_* làm sạch (khoảng trắng, xuống dòng, ngoặc thừa khi dán vào Vercel → chữ ký sai 403 SignatureDoesNotMatch).
const s3 = cauHinhS3();
const coS3 = cauHinhKho().nguon === "s3";

const DB_TREN_MAY = (() => {
  try { return ["localhost", "127.0.0.1", "[::1]"].includes(new URL((process.env.DATABASE_URI || "").trim()).hostname); }
  catch { return false; }
})();

export default buildConfig({
  serverURL: cmsUrl,
  secret: process.env.PAYLOAD_SECRET || "",
  admin: {
    user: BienTapVien.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: " · CMS Hiểu Bản Thân",
      description: "Phòng biên tập Hiểu Bản Thân",
      robots: "noindex, nofollow",
      icons: [{ rel: "icon", type: "image/svg+xml", url: "/icon.svg" }],
    },
    dateFormat: "dd/MM/yyyy HH:mm",
    avatar: "default",   // không dùng Gravatar (gửi mã băm email biên tập viên ra máy chủ ngoài)
    components: {
      graphics: { Logo: "/components/ThuongHieu#Logo", Icon: "/components/ThuongHieu#Icon" },
      beforeDashboard: ["/components/TongQuan#TongQuan"],
      beforeLogin: ["/components/TruocDangNhap#TruocDangNhap"],
      // CMS-2: tài khoản cần MFA mà chưa xác thực bị Payload chuyển sang "unauthorized" → trỏ route đó về màn 2 bước.
      views: { xacThuc: { Component: "/components/XacThuc#XacThuc", path: "/xac-thuc-2-buoc", exact: true },
        // CMS-11: từ khoá nào thuộc trang nào, bài nào tranh nhau.
        banDoTuKhoa: { Component: "/components/BanDoTuKhoa#BanDoTuKhoa", path: "/ban-do-tu-khoa", exact: true, meta: { title: "Bản đồ từ khoá" } } },
      afterNavLinks: ["/components/MucMenu#MucMenu"],
    },
    // Bàn làm việc (beforeDashboard) thay lưới thẻ lặp lại đúng menu bên trái.
    dashboard: { defaultLayout: [], widgets: [] },
    routes: { unauthorized: "/xac-thuc-2-buoc" },
  },
  i18n: { supportedLanguages: { vi, en }, fallbackLanguage: "vi" },
  localization: {
    locales: [
      { label: "Tiếng Việt", code: "vi" },
      { label: "English", code: "en" },
    ],
    defaultLocale: "vi",
    // PHẢI bật: REST không kèm ?locale (cách web bản Việt đang gọi) chỉ được Payload đưa về locale mặc định khi
    // fallback bật — tắt thì locale rỗng và mọi ô theo locale trả về trống (mất chữ tiếng Việt trên web).
    // Bản Anh muốn "chưa dịch thì để trống" gọi kèm ?locale=en&fallback-locale=none.
    fallback: true,
  },
  collections: [BaiViet, ChuyenMuc, TacGia, Media, TrangDich, NoiDungTrang, MauCum, BienTapVien],
  globals: [TrangChu, MenuDauTrang, DieuHuong, LoiDiTiep, KeMua, TinhNang, ChuChung],
  editor: lexicalEditor(),
  db: postgresAdapter({
    // Vercel chạy nhiều bản hàm song song, mỗi bản giữ pool riêng. pg mặc định max=10 → vài bản là vượt hạn mức
    // Session pooler của Supabase ("max clients reached") → trang /admin lúc được lúc lỗi 500. Giữ pool nhỏ + nhả sớm,
    // và lúc chạy đi cổng Transaction 6543 (`chuoiDb`) — migrate vẫn cổng Session.
    pool: {
      connectionString: chuoiDb(process.env.DATABASE_URI || ""),
      max: Number(process.env.CMS_DB_POOL_MAX) || 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    },
    // Bảng CMS nằm trong schema riêng "cms" — không lẫn với bảng của web (public) trên cùng Supabase.
    schemaName: "cms",
    migrationDir: path.resolve(dirname, "migrations"),
    // Máy chủ thật chỉ đổi cấu trúc bằng migration (có down) — không tự "push". Chỉ push khi DB nằm trên chính máy
    // (localhost): lỡ chạy `npm run dev` trỏ vào Supabase thật thì push sẽ ghi dấu "dev" vào payload_migrations →
    // lần build sau `payload migrate` dừng hỏi "data loss (y/N)" và treo trên Vercel.
    push: process.env.NODE_ENV !== "production" && process.env.CMS_DB_PUSH !== "0" && DB_TREN_MAY,
  }),
  sharp,
  graphQL: { disable: true },
  // 4,5 MB = trần thân yêu cầu của hàm Vercel; để 5 MB thì ảnh 4,6–5 MB bị Vercel chặn với lỗi khó hiểu.
  upload: { limits: { fileSize: 4_500_000 } },
  cors: [webUrl()],
  csrf: [cmsUrl, webUrl()],
  // Lịch xuất bản + ND-0 đồng bộ sổ trang: Vercel Cron gọi /api/payload-jobs/run với Authorization: Bearer CRON_SECRET.
  jobs: {
    tasks: [DongBoSoTrangTask],
    access: {
      run: ({ req }) => {
        if (laChuBien(req)) return true;   // SEC-2: phiên chưa qua MFA / khoá Máy đọc không chạy được hàng việc
        const bi = process.env.CRON_SECRET;
        return Boolean(bi) && req.headers.get("authorization") === `Bearer ${bi}`;
      },
    },
  },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  telemetry: false,
  plugins: [
    seoPlugin({
      uploadsCollection: "media",
      generateTitle: ({ doc }) => String((doc as { tieu_de?: string }).tieu_de ?? "").slice(0, 60),
      generateDescription: ({ doc }) => {
        const d = doc as { tra_loi_nhanh?: string; mo_ta_ngan?: string };
        const s = (d.mo_ta_ngan || d.tra_loi_nhanh || "").replace(/\s+/g, " ").trim();
        return s.length > 158 ? s.slice(0, s.lastIndexOf(" ", 155)) + "…" : s;
      },
      generateImage: ({ doc }) => {
        const a = (doc as { anh_bia?: number | { id: number } }).anh_bia;
        return typeof a === "object" && a ? a.id : (a as number);
      },
      generateURL: ({ doc }) => {
        const d = doc as { slug?: string; tieu_de?: string; ngon_ngu?: string };
        const prefix = d.ngon_ngu === "en" ? "/en/blog" : "/blog";
        return `${webUrl()}${prefix}/${d.slug || slugViet(String(d.tieu_de ?? ""))}`;
      },
    }),
    s3Storage({
      enabled: coS3,
      bucket: s3.bucket,
      collections: {
        media: {
          prefix: "cms",
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) => `${s3.public}/${prefix ? `${prefix}/` : ""}${filename}`,
        },
      },
      config: {
        endpoint: s3.endpoint,
        region: s3.region,
        forcePathStyle: true,
        credentials: { accessKeyId: s3.key, secretAccessKey: s3.secret },
        // SDK ≥ 3.729 mặc định gửi checksum CRC32 cho mọi lệnh; kho S3 tương thích (Supabase, R2…) không cần → chỉ khi bắt buộc.
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      },
    }),
  ],
});
