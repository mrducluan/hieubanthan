# CMS Hiểu Bản Thân — sổ tay cấu trúc, vận hành và nền SEO · AEO/GEO · Schema

> **Cập nhật:** 2026-12-25, theo code tại commit `9998187` (CMS-16).
> **Dùng để:** hiểu sâu CMS đang chạy và dựng lại ở dự án khác.
> **Cách tin:** mô tả dựng từ việc đọc code, không chạy lại test hay site. Số đo (số bài, số URL) lấy từ các bản audit
> theo ngày. Tài liệu lệch code thì code đúng.
> **Trong tài liệu không có** khoá bí mật hay giá trị biến môi trường, chỉ có tên biến.

## Mục lục

| Mục | Nội dung |
|---|---|
| 0 | Phân vai CMS và trang quản trị |
| 1 | Vì sao chọn mô hình này |
| 2 | Mang sang dự án khác: đọc gì, chép gì, bỏ gì |
| Phần A | Cấu trúc và hạ tầng CMS (A1–A17) |
| Phần B | Cách CMS vận hành về biên tập (B0–B14) |
| Phần C | CMS → Web, SEO, AI Search, schema (C1–C12) |
| 7, 8d, 9 | Triển khai, quy tắc build trên Vercel, lộ trình đã làm |

## 0. Phân vai CMS ↔ /quan-tri (chốt 2026-10-12)

Hai trang quản trị, **không trùng việc**. Quy tắc một câu: *chữ và hình người đọc nhìn thấy → CMS; con số, công tắc
đụng tới tiền, Sao, AI, dữ liệu người dùng, kho tri thức → /quan-tri.*

| Việc | `cms.hieuban.com/admin` (Payload) | `hieuban.com/quan-tri` (tự xây) |
|---|---|---|
| Bài viết `/blog`, chuyên mục, tác giả, thư viện ảnh/video | ✅ | — |
| **Menu đầu trang** (mục cha + menu con thả xuống; trang / bài / chuyên mục; biểu tượng + tab dưới điện thoại ≤ 5) | ✅ global `menu-dau-trang` | — |
| **Điều hướng chân trang** (4 cột Khám phá · Kiến thức · Về chúng tôi · Pháp lý: link trang trong site, bài viết, chuyên mục) | ✅ global `dieu-huong` | — |
| **Trang chủ & banner**: dải thông báo đầu trang, banner trang chủ (ảnh, nút, khung ngày), khối "Bài viết mới" (ghim bài), "Bài viết liên quan" ở trang công cụ / Khám phá / Kiến thức | ✅ global `trang-chu` | — |
| Công tắc nội dung (bật/tắt blog, cột bài trên web) | ✅ global `tinh-nang` | — |
| Kho tri thức engine (nghĩa số, quẻ, sao…) — git là nguồn gốc, xuất bản = PR | — | ✅ |
| Mức thưởng Sao, trần lời mời, thu Sao luận giải, gói nạp, đơn nạp, điều chỉnh Sao | — | ✅ (Supabase, MFA) |
| Vai trò quản trị, nhật ký, nhật ký hỏi đáp ẩn danh, số liệu GSC/GA4/PostHog | — | ✅ |
| Biến bí mật (khoá API, payOS…) | chỉ env Vercel/Render | chỉ báo đã đặt / chưa |

- Dải thông báo trước nằm ở `/quan-tri/cai-dat` (`site.thong_bao`) → **chuyển sang CMS** (chưa có dữ liệu thật vì
  migration 0011 chưa chạy). Khoá `site.*` trong `web/lib/cau-hinh.ts` đã gỡ.
- Thanh menu đầu trang: **CMS "Menu đầu trang"** (2026-10-12, chủ dự án yêu cầu menu cha + menu con). Mặc định
  (`web/lib/menu-dau-trang.ts`) giữ 4 trung tâm Bản thân · Hợp đôi · Khám phá · Tài khoản + Blog; để trống ở CMS = dùng mặc định.
  Mục cha sáng khi đang ở trang của nó hoặc của một menu con (vd /tu-vi → Khám phá) — đổi menu nhớ giữ trang công cụ
  làm menu con để tab vẫn sáng đúng.
- Web đọc globals qua REST (`web/lib/cms.ts`: `menuDauTrangCms`, `dieuHuongCms`, `trangChuCms`, `baiTheoMang`, `baiTrangChu`), cache thẻ
  `cms`; lưu global → webhook làm mới ngay. CMS chưa nối / lỗi → web dùng mặc định trong code (`ChanTrang.COT`), không vỡ.
- Link nhập ở CMS chỉ nhận **đường dẫn trong site** (`/…`, chặn `//x`, `/\x`, `https:`, `javascript:`) — kiểm ở cả CMS
  (validate) lẫn web (`duongLienKet`). Link tới bài chưa xuất bản bị bỏ qua (không hiện link chết).

**Vì sao "chuyên mục" không quản lý cột chân trang:** chuyên mục là *phân loại bài viết* (taxonomy, có trang
`/blog/chuyen-muc/…`, schema CollectionPage). Bốn cột chân trang là *menu điều hướng* trỏ tới trang công cụ, trang kiến
thức, trang pháp lý — phần lớn không phải bài viết. Gộp hai thứ làm hỏng cả hai (chuyên mục "Pháp lý" sẽ thành trang
blog rỗng bị index). Vì vậy: menu = global "Điều hướng chân trang" (mỗi link chọn trang / bài / chuyên mục), chuyên mục
giữ vai trò phân loại, và trang Khám phá / Kiến thức / công cụ **tự kéo bài cùng mảng** (trường "Mảng" của bài).

## 1. Vì sao chọn mô hình này

**Chọn:** Payload CMS 3 chạy thành app **riêng** (`cms/`, tên miền `cms.…`), dữ liệu ở schema riêng trên Postgres sẵn
có. Web chỉ **đọc** qua REST.

| Phương án | Kết quả |
|---|---|
| Nền nhiều tầng (Kafka, AI gateway, sàn thương mại…) | Loại: nhiều hạ tầng phải nuôi, chưa có số liệu nào đòi |
| Nhúng Payload vào app web | Loại: ràng buộc phiên bản Next, admin chung origin với site, nới CSP |
| **App riêng, web đọc REST** | **Chọn:** CMS sập thì web vẫn chạy; admin tách origin; web gần như không đổi |
| Tự xây trình soạn trong trang quản trị | Loại: tốn công mà trình soạn kém hơn |

Ba quyết định đi kèm, nên giữ ở dự án mới:

1. **Chữ lõi của sản phẩm (kho tri thức) ở git**, không ở CMS. Sửa qua PR, có test.
2. **Tiền, công tắc kinh tế, người dùng cuối không vào CMS.** Chúng ở trang quản trị riêng, có 2 bước và nhật ký.
3. **Kiểm định bằng luật cố định, không gọi AI.** Kiểm được, không tốn tiền, không bịa.

## 2. Mang sang dự án khác

### Thứ tự đọc

1. Mục 0 và 1 (ranh giới).
2. Phần A (A17 là thứ tự dựng).
3. Phần B (B0 là năm nguyên tắc, B14 là checklist).
4. Phần C (C11 bài học, C12 checklist SEO).

### Chép, sửa, bỏ

| Nhóm | Gồm | Làm gì |
|---|---|---|
| Khung dùng lại được | `access.ts`, tài khoản + TOTP, `chuoi-db`, `kho-anh`, webhook làm mới, xem trước ký HMAC, bộ lọc HTML, `metaTrang`, `JsonLd`, sitemap/robots/llms/.md/IndexNow | Chép, đổi tên miền và bí mật |
| Khung dùng lại, phải thay dữ liệu | bộ kiểm định, sổ từ khoá, mảng, trang công cụ, menu/chân trang mặc định, sổ trang, chính sách bot AI, câu định nghĩa thương hiệu | Chép khung, viết lại danh sách |
| Riêng Hiểu Bản Thân | nhập bài NotFair / RankYak (nếu không dùng), khối số liệu engine, `mau-cum` + kho tri thức, migration sửa một đợt, chữ ký gán cứng một tác giả | Bỏ, hoặc dựng lại theo sản phẩm mới |

### Bảy điều rút ra, áp từ ngày đầu

1. **Quy hoạch URL và sổ từ khoá trước khi có trang.** Đổi URL về sau tốn suất thu thập.
2. **Điểm kiểm định là điểm hình thức.** Nó không nói bài sẽ được lập chỉ mục (C11).
3. **Đăng theo sức thu thập của Google**, không theo lịch. Máy viết phải có cửa nhịp đăng.
4. **Mỗi bài mới phải có link vào.** Liên kết ngoài (backlink) thì code không làm thay được.
5. **Lỗi hệ thống trả 5xx, không trả 404.**
6. **Trang render động thì tắt prefetch.** Đã từng làm site bị nhà cung cấp tạm dừng.
7. **Không bịa** đánh giá sao, chuyên gia thẩm định, `sameAs`. Sai hại hơn thiếu.

### Việc ngoài code (không nằm trong repo)

Tên miền và DNS · hai project hosting (web, CMS) · database · kho ảnh · Search Console + Bing · tài khoản dịch vụ
Google chỉ đọc · kế hoạch backlink và kênh mạng xã hội chính thức · người chịu trách nhiệm biên tập.

---

# Phần A — Cấu trúc và hạ tầng CMS (Payload 3)

Mô tả theo code ở HEAD (`9998187`, CMS-16). Đường dẫn tính từ gốc repo.
Chỗ nào tài liệu lệch thì code đúng.

## A1. Hình dung nhanh

- CMS là **app riêng** trong `cms/`, chạy ở tên miền riêng (`cms.hieuban.com`).
- Web chỉ **đọc** CMS qua REST. CMS chỉ **báo** web "có thay đổi".
- Postgres dùng chung với web nhưng nằm trong **schema `cms`**.
- Ảnh nằm ở kho S3 (Supabase Storage hoặc R2).
- Kho tri thức (chữ luận giải) **không** nằm trong CMS. Nó ở git. CMS chỉ xem trước.
- Số tiền, công tắc kinh tế, người dùng cuối **không** nằm trong CMS. Chúng ở `/quan-tri` của web.

```
Người biên tập ──> cms (Payload /admin) ──> Postgres schema "cms"
                        │                └─> S3 bucket (ảnh)
                        │  webhook "làm mới"
                        ▼
                  web (Next) ── REST GET ──> cms
                  web ── sổ trang / link nội bộ / NotFair / Google ──> cms (CMS gọi web)
                  cms ── soạn nháp AI / xem trước KB ──> engine
```

## A2. Stack và phiên bản (`cms/package.json`)

| Gói | Bản | Việc |
|---|---|---|
| `payload` | 3.90.2 | Lõi CMS |
| `@payloadcms/next`, `/ui` | 3.90.2 | Giao diện admin trong Next |
| `@payloadcms/db-postgres` | 3.90.2 | Adapter Postgres (drizzle) |
| `@payloadcms/richtext-lexical` | 3.90.2 | Trình soạn |
| `@payloadcms/plugin-seo` | 3.90.2 | Ô meta title / description / image |
| `@payloadcms/storage-s3` | 3.90.2 | Ảnh lên S3 |
| `@payloadcms/translations` | 3.90.2 | Giao diện admin tiếng Việt |
| `next` | 16.4.6 | |
| `react`, `react-dom` | 19.2.6 | |
| `sharp` | 0.35.5 | Đổi WebP, sinh cỡ ảnh |
| `graphql` | 16.11.0 | Payload cần, nhưng GraphQL **đã tắt** |
| dev: `typescript` 5.9.3, `@playwright/test` 1.56.1 | | |

- Node ≥ 20.9. CI dùng Node 22 và Postgres 16.
- `"type": "module"`.
- `overrides` vá lỗ hổng thư viện phụ: `undici`, `dompurify`, `fast-uri`, `happy-dom`, `esbuild`, `ws`.
- Mọi gói `payload` / `@payloadcms/*` **cùng một bản**. Dependabot gom chung một PR (`.github/dependabot.yml`).

Lệnh chính:

| Lệnh | Việc |
|---|---|
| `npm run dev` | cổng 3001 |
| `npm test` | test thuần `node --test` |
| `npm run test:tich-hop` / `test:chuan-hoa` / `test:rankyak` / `test:kho-anh` | test trên Postgres thật (`payload run`) |
| `npm run e2e` | Playwright CMS → web |
| `npm run migrate:create` / `migrate` | migration |
| `npm run generate:types` / `generate:importmap` | sinh kiểu, sinh bản đồ component admin |
| `npm run vercel-build` | `kiem-env` → `van-tay-kb` → `migrate` → `next build` |

## A3. Cây thư mục

```
cms/
  package.json, tsconfig.json       alias @payload-config -> src/payload.config.ts
  next.config.mjs                   header bảo mật, tracing, tắt nén mã máy chủ
  vercel.json                       vùng sin1, ignoreCommand, 1 cron
  playwright.config.ts, e2e/        e2e dựng cả engine + CMS + web
  tests/                            test tích hợp (Postgres thật, S3 giả, mạng giả)
  scripts/                          kiem-env, migrate, bo-qua-build, van-tay-kb
  assets/fonts/                     phông để vẽ ảnh bìa bằng next/og
  public/                           tệp tĩnh (icon)
  src/
    payload.config.ts               cấu hình trung tâm (169 dòng)
    access.ts                       vai trò và mọi hàm quyền
    payload-types.ts                kiểu sinh tự động
    collections/                    8 collection
    globals/                        7 global + loi-di-tiep-mac-dinh.json
    blocks/                         index.ts (khối trong bài), trang.ts (khối quanh trang)
    hooks/                          lamMoiWeb (báo web), goiYNguon
    jobs/                           dong-bo-so-trang
    lib/                            nghiệp vụ (xem A13)
    kiem-dinh/                      luật kiểm định SEO, trùng lặp, vectơ
    components/                     component React của admin
    so-lieu/                        kho số liệu engine chèn vào bài
    bai-khoi-tao/                   bài viết dạng JSON, nạp bằng migration
    migrations/                     migration Payload + index.ts
    app/(payload)/                  admin + REST (khung Payload, có sửa tay)
    app/(frontend)/                 trang gốc redirect /admin
    app/robots.ts                   chặn mọi bot
```

## A4. `payload.config.ts`

### Khung

| Mục | Giá trị |
|---|---|
| `serverURL` | `CMS_URL` (bỏ `/` cuối) |
| `secret` | `PAYLOAD_SECRET` |
| `admin.user` | collection `bien-tap-vien` |
| `graphQL` | `{ disable: true }` |
| `telemetry` | `false` |
| `admin.avatar` | `"default"`: không dùng Gravatar (không gửi băm email ra ngoài) |
| `admin.meta.robots` | `noindex, nofollow` |
| `cors` | chỉ `WEB_URL` |
| `csrf` | `CMS_URL`, `WEB_URL` |
| `upload.limits.fileSize` | 4.500.000 byte (trần thân yêu cầu của hàm Vercel) |
| `editor` | `lexicalEditor()` |

### Database

```ts
postgresAdapter({
  pool: { connectionString: chuoiDb(DATABASE_URI), max: CMS_DB_POOL_MAX || 3,
          idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 },
  schemaName: "cms",
  migrationDir: "src/migrations",
  push: NODE_ENV !== "production" && CMS_DB_PUSH !== "0" && DB_TREN_MAY,
})
```

- `DB_TREN_MAY`: host của `DATABASE_URI` là `localhost`, `127.0.0.1` hoặc `::1`.
- Chỉ DB trên máy mới được **push** (tự đổi cấu trúc). Máy chủ thật chỉ đổi bằng migration.

### Pooler (`src/lib/chuoi-db.ts`)

| Cổng Supabase | Đặc điểm | Ai dùng |
|---|---|---|
| 5432 Session | Giữ kết nối DB riêng tới khi đóng. Hạn mức nhỏ | `payload migrate` |
| 6543 Transaction | Chỉ giữ trong một giao dịch | CMS lúc chạy |

- `DATABASE_URI` đặt chuỗi 5432. Hàm `chuoiDb()` tự đổi sang 6543 lúc chạy.
- Chỉ đổi khi host là `*.pooler.supabase.com` và cổng 5432.
- `CMS_DB_CHE_DO=phien` hoặc `CMS_DB_GIAO_DICH=0`: không đổi.

### Kho ảnh (`src/lib/kho-anh.ts` + plugin `s3Storage`)

- Bật khi đủ `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`. Thiếu thì ghi ổ đĩa (chỉ dùng trên máy).
- `cauHinhS3()` là **một nguồn** cấu hình: bỏ khoảng trắng, xuống dòng, ngoặc thừa. Vùng mặc định `ap-southeast-1`.
- Plugin: `prefix: "cms"`, `disablePayloadAccessControl: true`, `forcePathStyle: true`.
- URL công khai = `S3_PUBLIC_URL/cms/<tên tệp>`. Ảnh không đi qua CMS khi người đọc tải.
- `requestChecksumCalculation` / `responseChecksumValidation` = `WHEN_REQUIRED` (cho Supabase, R2).

### Plugin SEO

| Hàm | Sinh từ |
|---|---|
| Tiêu đề | `tieu_de` cắt 60 ký tự |
| Mô tả | `mo_ta_ngan`, không có thì `tra_loi_nhanh`, cắt ≤ 158 |
| Ảnh | `anh_bia` |
| URL | `WEB_URL/blog/<slug>` hoặc `/en/blog/<slug>` |

### Hai loại ngôn ngữ (đừng lẫn)

1. **`i18n`**: ngôn ngữ của **giao diện admin** (vi, en; mặc định vi).
2. **`localization`**: ngôn ngữ của **dữ liệu**. `vi` mặc định, `en`, `fallback: true`.
   - Áp cho global giao diện và ô chữ của Trang website / Mẫu cụm.
   - **Phải bật fallback**: REST không kèm `?locale` mới trả chữ Việt. Bản Anh muốn để trống thì gọi `?locale=en&fallback-locale=none`.
3. **Bài viết và Chuyên mục không dùng localization.** Mỗi ngôn ngữ là một tài liệu riêng (ô `ngon_ngu`, nối nhau bằng `ban_goc`).

### Tuỳ biến admin

| Chỗ gắn | Component |
|---|---|
| `graphics.Logo/Icon` | `ThuongHieu` |
| `beforeDashboard` | `TongQuan` (bàn làm việc: danh sách việc cần làm) |
| `dashboard` | `{ defaultLayout: [], widgets: [] }` (bỏ lưới thẻ mặc định) |
| `beforeLogin` | `TruocDangNhap` |
| view `/admin/xac-thuc-2-buoc` | `XacThuc` |
| view `/admin/ban-do-tu-khoa` | `BanDoTuKhoa` |
| `afterNavLinks` | `MucMenu` |
| `routes.unauthorized` | `/xac-thuc-2-buoc` |

- `routes.unauthorized` là mẹo quan trọng: tài khoản chưa qua 2 bước có vai trò hiệu lực `null`, Payload tự đẩy sang màn nhập mã.
- Component khai bằng chuỗi đường dẫn. Sau khi thêm/đổi phải chạy `generate:importmap` (tệp `app/(payload)/admin/importMap.js` có commit).

## A5. Vai trò và quyền (`src/access.ts`)

| Vai trò | Ý nghĩa |
|---|---|
| `quan_tri` | Mọi thứ, gồm tài khoản |
| `chu_bien` | Xuất bản, ký thẩm định, sửa giao diện |
| `bien_tap` | Viết và sửa **nháp** |
| `cong_tac_vien` | Chỉ nháp **của mình**, gửi duyệt |
| `may_doc` | Khoá API cho web đọc nháp. Không vào admin |

Hàm nhóm:

| Hàm | Gồm |
|---|---|
| `laQuanTri` | quan_tri |
| `laChuBien` | quan_tri, chu_bien |
| `laNguoiViet` | quan_tri, chu_bien, bien_tap |
| `laNoiBo` | 3 vai trên + may_doc |
| `daDangNhap` | cả 5 |

**Vai trò có hiệu lực** (`vaiTro(req)`), đây là chốt của toàn hệ quyền:

- Tài khoản cần MFA mà thiếu cookie `cms-mfa` hợp lệ → trả `null` (không quyền gì).
- Miễn MFA: khoá API **của `may_doc`**, và script máy chủ (Local API không có cookie, không có `Authorization`).
- Trang admin cũng chạy Local API nhưng mang cookie, nên vẫn bị kiểm.
- Mọi hàm quyền đều đi qua `vaiTro()`. **Không đọc thẳng `user.vai_tro`** khi cấp quyền.

Ma trận tóm tắt (R đọc, C tạo, U sửa, D xoá, P xuất bản):

| Tài nguyên | Khách | may_doc | cộng tác viên | biên tập | chủ biên | quản trị |
|---|---|---|---|---|---|---|
| `bai-viet` | R bản đã đăng | R cả nháp | R bài đăng + bài mình; C/U nháp mình | C/U nháp | C U D P | như chủ biên |
| `trang-dich` | R bản đã đăng | R | R bản đã đăng | C/U nháp | C U D P | |
| `noi-dung-trang` | R bản đã đăng | R | không | C ghi đè, U nháp (trừ pháp lý) | C U D P | |
| `mau-cum` | R bản đã đăng | R | không | U nháp | U D P (không ai tạo tay) | |
| `chuyen-muc`, `tac-gia` | R | R | R | R | C U D | |
| `media` | R | R | C | C U | C U D | |
| `bien-tap-vien` | không | chỉ mình | chỉ mình | R tên của nhau, U mình | R, U mình | C U D, mở khoá |
| global | R | R | R | R + xem phiên bản | U | U |

Quyền theo ô (`FieldAccess`):

- `truongChuBien`: chữ ký (`ky_ten`, `tac_gia`, thẩm định), ghi chú Chủ biên, lời miễn trừ chân trang.
- `truongBienTap`: `canonical`, `noindex`, `dua_vao_llms`, `publishedAt`.
- `truongNoiBo`: `trang_thai_duyet`, `nguoi_tao`, điểm kiểm định (khách không đọc được).

Hai mẹo quyền nên chép:

- Payload hỏi "được xuất bản không" bằng `update` với `data._status = "published"`. Vì vậy chặn xuất bản nằm ngay trong access `update`.
- Cộng tác viên trả về **điều kiện `where`** (`nguoi_tao = mình`), lọc ở DB, không đoán được id.
- `locNgonNguWeb`: lượt đọc của web không nêu `ngon_ngu` chỉ nhận bản tiếng Việt.

## A6. Đăng nhập, MFA, khoá API

### Đăng nhập (`collections/BienTapVien.ts`)

| Cấu hình | Giá trị |
|---|---|
| `tokenExpiration` | 8 giờ |
| `maxLoginAttempts` / `lockTime` | 5 lần / 15 phút |
| Mật khẩu tối thiểu | 12 ký tự (hook `beforeOperation`) |
| Cookie | `SameSite=Lax`, `Secure` ở production |
| `useAPIKey` | bật; chỉ Quản trị (đã qua MFA) được bật/đổi khoá |

- Tài khoản đầu tiên: phải đúng email `CMS_EMAIL_QUAN_TRI`, ép vai `quan_tri`. Production thiếu env → từ chối.
- `apiKey` không trả ra cho ai ngoài Quản trị. Email, trạng thái MFA của người khác bị xoá ở `afterRead`.

### TOTP (`lib/totp.ts`, không thư viện)

- RFC 6238: 6 số, bước 30 giây, SHA-1, cửa sổ ±1 bước.
- Bí mật mã hoá AES-256-GCM, khoá suy từ `PAYLOAD_SECRET` (đổi secret = mọi người phải bật lại).
- Cookie `cms-mfa` = `uid.hết_hạn.chữ_ký`, ký HMAC **kèm mã phiên** `sid`. HttpOnly, 8 giờ.
- Sai 5 lần khoá 15 phút. Đếm bằng **một câu SQL nguyên tử** trước khi kiểm mã.
- Mã đã dùng không dùng lại (`mfa_buoc_cuoi`).
- Endpoint: `/api/bien-tap-vien/mfa/{trang-thai,bat-dau,xac-nhan,dat-lai}`.
- Ai cũng tự bật được. Bắt buộc cho Quản trị + Chủ biên khi `CMS_BAT_BUOC_MFA=1`.

### Khoá API cho web

Web gửi `Authorization: bien-tap-vien API-Key <khoá>` khi xem nháp (`web/lib/cms.ts`).

### Header (`next.config.mjs`)

| Header | Giá trị |
|---|---|
| `X-Robots-Tag` | noindex, nofollow |
| `X-Frame-Options` | SAMEORIGIN |
| `X-Content-Type-Options` | nosniff |
| `Referrer-Policy` | strict-origin-when-cross-origin |
| `Permissions-Policy` | tắt camera, microphone, geolocation |
| `Strict-Transport-Security` | 1 năm, includeSubDomains |
| `Content-Security-Policy` | `frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'` |

Khác trong `next.config.mjs`: `poweredByHeader: false`; `outputFileTracingIncludes` (vân tay KB, phông); `turbopackMinify.server: false`; `withPayload(..., { devBundleServerPackages: false })`.

Tôi không thấy giới hạn tần suất HTTP chung trong CMS. Chỉ có khoá đăng nhập và khoá MFA.

## A7. Collections

### A7.1 `bai-viet` (Bài viết)

Cấu hình: `trash: true`; nháp tự lưu 2 giây; `schedulePublish`; 50 phiên bản; chỉ mục duy nhất `(ngon_ngu, slug)`.

| Nhóm ô | Ô chính |
|---|---|
| Tiêu đề | `tieu_de` (bắt buộc, ≤120) |
| Nội dung | `anh_bia`, `mo_ta_ngan`, `tra_loi_nhanh`, `noi_dung` (Lexical), `noi_dung_html` (sinh tự động), `hoi_dap[]` (≤10), `nguon[]` (≤12) |
| SEO·GEO | `tu_khoa_chinh`, `tu_khoa_phu[]`, `meta{title,description,image}`, `canonical`, `noindex`, `dua_vao_llms` |
| Phân loại | `slug`, `ngon_ngu`, `ban_goc`, `mang`, `loai_bai`, `chuyen_muc[]`, `the[]`, `o_tra`, `bai_lien_quan[]` |
| Quy trình | `trang_thai_duyet` (đang viết / gửi duyệt / cần sửa / đã duyệt), `ghi_chu_duyet`, `nguoi_tao`, `publishedAt` |
| Chữ ký | `ky_ten`, `tac_gia`, `nguoi_tham_dinh`, `ngay_tham_dinh`, `xac_nhan_tham_dinh` |
| Ẩn / hệ thống | `diem_kiem_dinh`, `ghi_chu_kiem_dinh`, `vecto`, `noi_dung_sua_luc`, `slug_cu[]`, `nguon_goc`, `rankyak_id`, `notfair_lien_ket` |
| Khung cột phải (`type: ui`) | Kiểm định, Google, Số liệu engine, Gợi ý liên kết, Trợ lý AI |

Trình soạn: H2–H4, link nội bộ tới bài, bảng, đường kẻ, khối tuỳ biến. Bỏ `relationship`, `checklist`.

Hook theo đúng thứ tự:

1. `beforeValidate`: chuẩn hoá tiếng Việt (NFC, khoảng trắng) → tiêu đề tạm → sinh slug.
2. `beforeChange`: quy trình duyệt → ngày xuất bản → giữ slug cũ (để web 308) → kiểm trùng slug → gợi ý nguồn → **kiểm định** (lỗi chặn thì không xuất bản / không gửi duyệt) → tính `vecto` → tính ngày thân bài đổi.
3. `afterChange` / `afterDelete`: báo web làm mới (chỉ khi bản xuất bản đổi).

Endpoint (`/api/bai-viet/...`):

| Đường | Quyền | Việc |
|---|---|---|
| GET `notfair`, POST `nhap-notfair` | ban biên tập / chủ biên | danh sách và nhập bài đối tác |
| GET/POST `chuan-hoa-notfair` | chủ biên | audit / chuẩn hoá thành nháp |
| POST `tu-dong-notfair`, `tu-dong-rankyak` | bí mật chung `x-cms-bi-mat` | cron của web gọi |
| POST `rankyak` | bí mật webhook RankYak | nhận bài, trả nhanh, phần nặng chạy `after()` |
| POST `goi-y-lien-ket` | đã đăng nhập | gợi ý link theo vectơ từ khoá (không AI) |
| POST `soan-nhap` | đã đăng nhập | AI soạn nháp một đoạn qua engine |
| POST `kiem-trung` | đã đăng nhập | kiểm trùng nội dung |
| POST `:id/tu-khoa` | chủ biên | đổi từ khoá chính tại chỗ |
| GET `:id/google` | đã đăng nhập | số Search Console của bài |
| POST `:id/soan-ban-nam` | ban biên tập | tạo nháp cho năm mới |

### A7.2 `bien-tap-vien`

Ô: `ten_hien_thi`, `vai_tro`, `mfa_bat` (chỉ đọc), 4 ô MFA ẩn (`mfa_bi_mat`, `mfa_buoc_cuoi`, `mfa_sai`, `mfa_khoa_den`). Quyền và hook: xem A6.

### A7.3 `chuyen-muc`

`ten`, `mo_ta` (≤300), `ngon_ngu`, `ban_goc`, `slug`. Duy nhất `(ngon_ngu, slug)`. Không nháp.

### A7.4 `tac-gia`

`ten`, `chuc_danh`, `gioi_thieu`, `anh`, `trang_ho_so` (đường dẫn trong site), `lien_ket[]` (https, sameAs), `slug`.

### A7.5 `media`

- Ô: `alt` (bắt buộc, ≤160), `chu_thich`, `nguon_anh`.
- Chỉ nhận JPEG, PNG, WebP, AVIF. Đổi WebP 82. Có điểm lấy nét.
- Cỡ: `nho` 480, `vua` 960, `lon` 1600 (không phóng to), `og` 1200×630.
- Hook: trên Vercel mà chưa nối S3 → báo lỗi ngay; `afterError` dịch lỗi kho sang tiếng Việt.
- Endpoint: GET `/api/media/kho` (đang lưu đâu, thiếu biến gì), GET `/api/media/kiem-kho` (ký thử, ghi thử ảnh 16×16, đọc lại, xoá).

### A7.6 `trang-dich` (trang sự kiện, `/su-kien/{slug}`)

- `trash`, nháp tự lưu, lịch, 30 phiên bản.
- Ô: `tieu_de`, `mo_ta_seo`, `anh_chia_se`, `khoi[]` (1–20), `slug`, `het_han`, `noindex`.
- 6 khối: `dau_trang`, `cong_cu`, `bai_viet`, `hoi_dap`, `loi_moi`, `van_ban`.
- `readVersions` phải khai riêng, nếu không mọi tài khoản đăng nhập đọc được nháp.
- Hook: chặn ranh giới nội dung khi xuất bản; khôi phục từ thùng rác mà còn lỗi → về nháp.

### A7.7 `noi-dung-trang` ("Trang website": lớp phủ chữ theo URL)

Ý tưởng: mỗi URL công khai là một tài liệu. **Ô trống = web dùng chữ trong code.**

- Tài liệu do job đồng bộ tạo. Người dùng chỉ tạo tay "ghi đè" cho URL thuộc một mẫu cụm có thật.
- Nháp tự lưu, lịch, **giữ mọi phiên bản** (`maxPerDoc: 0`).
- Xem trực tiếp (`livePreview`): web thật ở chế độ nháp cạnh form.

| Ô / tab | Nội dung |
|---|---|
| Hệ thống (chỉ đọc) | `duong`, `ten`, `nhom`, `mau`, `tren_web`, `o` (tab nào được hiện), `mac_dinh` |
| Đầu trang | `h1`, `loi_dan`, `kieu_chu` |
| SEO | `tieu_de_seo`, `mo_ta_seo`, `anh_chia_se` |
| Giới thiệu & hỏi đáp | `doan[]`, `hoi_dap[]`, `lien_ket[]` |
| Mục văn bản | `muc[]` (`neo`, `tieu_de`, `noi_dung`), `loai_sua`, `ngay_hieu_luc`, `da_doi_chieu_phap_ly` |
| Chữ / Hình trên trang | json `chu` (localized), `hinh` |
| Lối đi tiếp | `loi_di_tiep[]` (≤6) |
| Khối thêm | `khoi_tren/duoi/cuoi` (≤6 mỗi chỗ), `che_do_mau` |
| Khác | `ghi_chu_kiem_dinh`, `nguoi_sua`, `ghi_chu_noi_bo` |

Hook `beforeChange` theo thứ tự: giữ ô hệ thống → quyền từng mục → ngày hiệu lực pháp lý → xác nhận pháp lý → lọc `chu` → chụp `hinh` → bỏ ô trùng chữ gốc → kiểm định.

Luật đáng chép:

- Neo `#id` đã có thì không đổi được.
- Trang pháp lý: chỉ Quản trị/Chủ biên; "thay đổi nội dung" bắt ngày hiệu lực mới; mỗi lần xuất bản tích xác nhận lại; không có khối quảng bá.

Endpoint: `dong-bo` (POST, chủ biên), các endpoint "tình trạng trên web" (`cuaTinhTrang`, `lib/tim-toan-site.ts`).

### A7.8 `mau-cum` ("Mẫu cụm trang")

- Một tài liệu cho cả cụm trang dựng từ kho tri thức (vd 168 trang "sao ở cung").
- Không ai tạo tay. 30 phiên bản.
- Ô: `mau_duong` (vd `/tu-vi/sao-o-cung/{slug}`), `ten`, `nhom`, `tren_web`, `bien`, `o`, `nguon_kb`, `mac_dinh`; tab chữ, hình, khối.
- Chữ khối dùng biến `{tieu_de}`… Biến lạ = **chặn xuất bản** (`lib/bien-la.ts`).
- GET `/api/mau-cum/xem-kb?duong=` hiện chữ engine đang trả (chỉ đọc).

## A8. Globals (`src/globals`)

Mọi global: đọc công khai; chỉ chủ biên sửa; **lưu là lên web ngay** (không có nháp); giữ 50 bản cũ (`LICH_SU_CHUNG`); `afterChange` báo web.

| Slug | Nội dung chính | Luật riêng |
|---|---|---|
| `trang-chu` | `thong_bao{bat,chu,link,tu_ngay,den_ngay}`, `banner{…}`, `bai_viet{bat,tieu_de,so_bai,ghim}`, `bai_theo_mang{bat,so_bai}` | kiểm ranh giới |
| `menu-dau-trang` | `muc[]` (≤7, ≤5 ở tab dưới), mỗi mục `con[]` (≤12) | `validate` tự kiểm `maxRows` |
| `dieu-huong` (chân trang) | `cot[]` (≤4, ≤15 link), `thuong_hieu{gioi_thieu,cam_ket≤3}`, `mien_tru`, `nhan_ung_ho` | thiếu trang trụ thì không lưu được (`lib/tru-chan-trang.ts`) |
| `loi-di-tiep` | `bat`, `cum_truoc`, `tu_xep`, `nhom[]` thẻ theo mảng | kiểm ranh giới |
| `ke-mua` | `che_do` (mặc định / tự đặt / tắt), tên, ngày, bài ghim, từ khoá, lối đi | link chỉ trong site |
| `tinh-nang` | công tắc nội dung: `blog_bat`, `muc_luc`, `bai_lien_quan`, `keu_goi_cong_cu`, `llms_txt`, `ban_markdown` | không chứa công tắc tiền |
| `chu-chung` | `mac_dinh` (ẩn, job ghi), `chu` (localized) | lọc theo bảng chữ |

- Mọi link là **đường dẫn trong site**: regex `DUONG_TRONG_SITE = /^\/(?![/\\])[^\s\\]*$/`.
- Menu và chân trang mặc định phải **trùng** bản trong web (`web/lib/menu-dau-trang.ts`, `menu-chan-trang.ts`). E2E kiểm khớp.

## A9. Khối (`src/blocks`)

**Trong thân bài** (`blocks/index.ts`), HTML hoá ở `lib/html.ts`:

| Slug | Khối |
|---|---|
| `so_lieu` | Số liệu engine: chỉ lưu **mã**, chữ số dựng lại lúc đọc |
| `ghi_chu` | Hộp ghi chú (lưu ý, mẹo, tự soi, tóm tắt) |
| `keu_goi` | Mời dùng công cụ |
| `trich_dan` | Trích dẫn có nguồn |
| `video` | Chỉ YouTube (phát qua youtube-nocookie) |

**Quanh trang** (`blocks/trang.ts`): `banner` (có lịch), `anh`, `nut_moi` (có `ma_do` để đo), 4 khối trên trừ `so_lieu`, và `cong_cu`, `bai_viet`, `hoi_dap`, `loi_moi`, `van_ban` mượn từ Trang đích.

"Kiểu chữ" chỉ là lựa chọn có sẵn (cỡ, căn, nền). Không cho CSS tự do.

## A10. Hợp đồng CMS ↔ web ↔ engine (cần khi dựng lại)

| Hướng | Đường | Xác thực |
|---|---|---|
| CMS → web | POST `/api/cms/lam-moi` `{ly_do, slug, duong?, ngon_ngu?}` | `x-cms-bi-mat` = `CMS_WEBHOOK_SECRET` |
| trình duyệt → web | GET `/api/cms/xem-truoc?slug=|duong=&het=&ma=` | HMAC `CMS_PREVIEW_SECRET` |
| CMS → web | GET `/api/so-trang` (sổ URL, bảng chữ) | `x-cms-bi-mat` |
| CMS → web | GET `/api/lien-ket-noi-bo` | công khai |
| CMS → web | GET `/api/cms/notfair`, `/api/cms/google` | `CMS_WEBHOOK_SECRET` |
| web → CMS | REST `GET /api/...` | công khai; nháp dùng khoá API |
| web cron → CMS | POST `tu-dong-notfair`, `tu-dong-rankyak` | `x-cms-bi-mat` |
| CMS → engine | `/v1/quan-tri/soan-nhap`, xem trước KB | `x-engine-key` (+ `x-quan-tri-key`) |

- Web cache lượt đọc 5 phút, thẻ `cms`; webhook xoá ngay.
- Webhook chờ tối đa 4 giây, lỗi chỉ ghi log, **không chặn việc lưu**.
- Link xem trước: `maXemTruoc` = HMAC(`xem-truoc:<slug>:<hết hạn>`). Hạn làm tròn khung 30 phút (sống 1–1,5 giờ) để khung xem trực tiếp không tải lại sau mỗi lần tự lưu.

## A11. Job, cron, scripts

### Cron và job

| Cái gì | Lịch | Ghi chú |
|---|---|---|
| Vercel cron `/api/payload-jobs/run` | 01:00 UTC hằng ngày | gói Hobby chỉ cho cron ngày |
| Task `dong-bo-so-trang` | `0 0 * * *`, 1 lần thử lại | dọn nháp rỗng > 24 giờ, rồi đồng bộ sổ trang |
| `schedulePublish` (có sẵn của Payload) | theo giờ hẹn | xem dưới |
| Lịch "gần đúng giờ" (`lib/lich-tu-chay.ts`) | mỗi lượt GET REST, tối đa 5 phút/lần | chạy bằng `after()`, khoá `pg_try_advisory_xact_lock` chống đăng hai lần |

- Quyền chạy job: chủ biên, hoặc `Authorization: Bearer CRON_SECRET`.
- `app/(payload)/api/[...slug]/route.ts` **có sửa tay** ở `GET`. Sinh lại tệp thì giữ.
- Đồng bộ sổ trang ghi ô hệ thống **bằng SQL** vào bảng chính và bảng phiên bản. Lý do: `update` của Payload lấy nháp mới nhất làm gốc, có thể vô tình xuất bản nháp dở.
- So JSON phải xếp khoá trước (jsonb tự đổi thứ tự khoá).

### `vercel.json`

`regions: ["sin1"]`, `ignoreCommand: node scripts/bo-qua-build.mjs`, một cron như trên.

### `scripts/`

| Script | Việc |
|---|---|
| `kiem-env.mjs` | Trước migrate: báo thiếu biến bằng tiếng Việt, gợi ý tên gõ sai, chẩn đoán `DATABASE_URI` (Direct IPv6, thiếu `postgres.<mã>`, ký tự đặc biệt). Chỉ in độ dài |
| `migrate.mjs` | Chạy `payload migrate` qua cổng 5432; gặp `EMAXCONNSESSION` thì chạy lại qua 6543 |
| `bo-qua-build.mjs` | Thoát 1 = build, 0 = bỏ. Build khi production hoặc nhánh `main` hoặc không đọc được môi trường |
| `van-tay-kb.mjs` | Băm cụm từ của `engine/app/kb/data/*.json` để kiểm bài chép kho tri thức. Ra `src/kiem-dinh/van-tay-kb.json` (gitignore). Không thấy engine → tệp rỗng |

Project Vercel phải bật "Include files outside Root Directory" nếu muốn phần so kho tri thức.

## A12. Biến môi trường

Không ghi giá trị thật vào git. Mẫu: `cms/.env.example`.

### CMS: cần cho build

| Biến | Việc |
|---|---|
| `DATABASE_URI` | Postgres (Supabase: chuỗi Session pooler 5432) |
| `PAYLOAD_SECRET` | ký phiên, suy khoá MFA (≥ 32 ký tự) |
| `CMS_URL` | địa chỉ CMS |
| `WEB_URL` | địa chỉ web (CORS, webhook, xem trước) |

### CMS: nên có

| Biến | Việc |
|---|---|
| `CMS_EMAIL_QUAN_TRI` | email được tạo tài khoản đầu tiên |
| `CMS_WEBHOOK_SECRET` | bí mật chung với web (≥ 16 ký tự cho endpoint tự động) |
| `CMS_PREVIEW_SECRET` | ký link xem trước |
| `CRON_SECRET` | cron gọi job |
| `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` | kho ảnh |
| `CMS_BAT_BUOC_MFA` | `1` = bắt buộc MFA cho Quản trị/Chủ biên |
| `ENGINE_URL`, `ENGINE_API_KEY`, `ENGINE_QUAN_TRI_KEY` | trợ lý AI, xem trước KB |

### CMS: tích hợp và tinh chỉnh (tuỳ chọn)

| Biến | Việc | Mặc định |
|---|---|---|
| `CMS_DB_POOL_MAX` | cỡ pool | 3 |
| `CMS_DB_PUSH` | `0` tắt push | |
| `CMS_DB_CHE_DO` | `phien` giữ cổng 5432 (script đặt) | |
| `CMS_DB_GIAO_DICH` | `0` tắt đổi cổng | |
| `CMS_NHANH_CHINH` | nhánh được build | main |
| `NOTFAIR_SEO_API_KEY`, `NOTFAIR_SEO_API_URL` | đọc bài đối tác (thiếu thì đọc qua web) | |
| `NOTFAIR_ANH_MIEN` | thêm miền được tải ảnh | |
| `NOTFAIR_TU_XUAT_BAN` | `0` tắt tự xuất bản | bật |
| `NOTFAIR_TU_XUAT_BAN_DIEM` | ngưỡng điểm (50–100) | 85 |
| `NHIP_DANG_CHI_MUC` | % bài phải vào chỉ mục mới tự đăng (0 = bỏ) | 60 |
| `NHIP_DANG_BAI_TUAN` | số bài máy đăng mỗi tuần (0 = không giới hạn) | 3 |
| `RANKYAK_WEBHOOK_SECRET`, `RANKYAK_API_KEY` | nhận bài RankYak | |

Do nền tảng đặt: `NODE_ENV`, `VERCEL`, `VERCEL_ENV`, `VERCEL_TARGET_ENV`, `VERCEL_GIT_COMMIT_REF`.
Chỉ cho test: `CI`, `CMS_E2E_DATABASE_URI`, `E2E_PROD`, `PW_CHROMIUM_PATH`.

### Phía web (để nối)

`CMS_URL`, `CMS_API_KEY` (khoá `may_doc`), `CMS_ANH_URL` (miền ảnh cho bộ lọc HTML và CSP), `CMS_WEBHOOK_SECRET`, `CMS_PREVIEW_SECRET`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL`, `GSC_API_URL`, `GSC_KIEM_URL`.

## A13. `src/lib` theo nhóm

| Nhóm | Tệp |
|---|---|
| Hạ tầng | `chuoi-db`, `kho-anh`, `web`, `bi-mat-chung`, `totp`, `qr`, `slug`, `html`, `video`, `ranh-gioi-khoi` |
| Sổ trang / chữ trên trang | `so-trang`, `chu-trang`, `noi-dung-trang`, `o-chu`, `tim-toan-site`, `kb-trang`, `bien-la`, `tru-chan-trang` |
| Biên tập | `ban-lam-viec(-may-chu)`, `lich-tu-chay`, `don-nhap`, `trung-lap`, `lien-ket`, `soan-nhap`, `noi-dung-sua`, `so-tu-khoa`, `google-bai`, `google-may-chu`, `nhip-dang`, `cap-nhat-nam-may-chu` |
| Nhận bài ngoài | `notfair*`, `rankyak*`, `html-lexical`, `chuan-hoa-bai`, `chuan-hoa-notfair`, `tu-dong-notfair` |
| Ảnh vẽ bằng máy | `anh-minh-hoa`, `anh-bieu-do` |
| Sửa dữ liệu một đợt (migration gọi) | `kw6t-bai-cu`, `seo-q-bai-cu`, `notfair-bien-tap`, `blog-vi-cum`, `blog-vi-tru*`, `blog-tarot-nguoc-so` |

Sang dự án mới: chép 3 nhóm đầu. Nhóm "sửa một đợt" bỏ đi.

Mẹo cấu trúc: phần **thuần** (không import Payload) tách riêng để test bằng `node --test` (`rankyak-thuan`, `blog-vi-tru-thuan`, `notfair-nguon`, `the`).

## A14. Migration

### Tạo

1. Sửa schema trong code.
2. `npm run migrate:create -- <ten>` → sinh `.ts` (up/down) + `.json` (ảnh chụp schema) và thêm vào `index.ts`.
3. **Bật `S3_*` (giả cũng được)** khi migration đụng Ảnh.
4. Đọc SQL trước khi commit. Thử **up → down → up** trên Postgres thật, có dữ liệu.
5. `vercel-build` tự chạy `payload migrate` khi deploy.

Hiện có 65 migration (`index.ts`).

### Ba loại

| Loại | Đặc điểm | Ví dụ |
|---|---|---|
| Schema (sinh máy) | có `.json` | `..._khoi_tao`, `..._thung_rac_lich_su` |
| Dữ liệu bằng SQL | chỉ `.ts`, thêm tay vào `index.ts` | `menu_hn_ban_than`, `blog_13_gan_mang` |
| Dữ liệu bằng Local API | gọi hàm trong `lib` | `seo_q_tieu_de_blog`, `blog_10_xuat_ban_notfair`, `lich_su_cau_hinh_ban_dau` |

### Khuôn migration dữ liệu (nên chép)

- **Idempotent**: đã có thì bỏ qua.
- **Chỉ đổi dòng còn đúng giá trị cũ / mặc định.** Người biên tập sửa tay thì không đè.
- `down` chỉ gỡ đúng thứ `up` đã thêm.
- Bài đang có nháp sửa dở → bỏ qua.
- Việc phụ (nội dung): `try/catch`, ghi log, **không chặn deploy**.
- Đổi cả bảng chính và bảng phiên bản (`_..._v`).
- Đánh dấu để chạy lại không đổi thêm (dấu trong ghi chú).

### Bẫy migration

| Bẫy | Cách tránh |
|---|---|
| Localization: chữ nằm ở bảng `*_locales` | SQL dữ liệu phải ghi bảng `_locales` với `_locale='vi'` |
| Thêm giá trị enum rồi dùng ngay trong cùng giao dịch → Postgres từ chối | tách hai migration (`blog_13_mang_moi`, `blog_13_gan_mang`) |
| Migration dữ liệu Local API cần cột mà migration **sau** mới thêm (DB trống) | đặt tên migration schema với **mốc ngày lùi**, dùng `IF NOT EXISTS` (CMS-9, IDX-1) |
| `migrate:down` thoát trước khi xoá xong, `migrate` ngay sau tưởng đã chạy | chờ bảng `payload_migrations` biến mất (`.github/workflows/cms.yml`) |
| Bật lịch sử cho global: bản đang chạy mất ở lần Lưu đầu | migration ghi bản đầu (`createGlobalVersion`) |
| Migration tạo giá trị mà code đã dùng bị sót | thử tích hợp trên DB dựng thuần bằng migration, không push |

Lưu ý (suy luận, tôi chưa chạy thử): nhiều tệp đặt ngày lùi và có tệp viết tay không có `.json`. Sau `migrate:create` phải đọc kỹ SQL xem có lặp thay đổi cũ không.

## A15. Test và CI

| Lớp | Ở đâu | Kiểm gì |
|---|---|---|
| Thuần | `src/{kiem-dinh,lib,bai-khoi-tao,hooks,so-lieu}/*.test.ts` | luật kiểm định, TOTP, chuỗi DB, slug, parser HTML |
| Tích hợp | `tests/tich-hop.ts`, `en-localization.ts` | phân quyền, chặn xuất bản, HTML, slug |
| Nhận bài | `tests/chuan-hoa-notfair.ts`, `rankyak.ts` | mạng giả |
| Kho ảnh | `tests/kho-anh-s3.ts` + `s3-gia.ts` | S3 giả **có kiểm chữ ký SigV4** |
| Thử trên bản sao dữ liệu thật | `tests/*-du-lieu-that.ts` | không chạy trong CI |
| E2E | `e2e/cms.spec.ts` | dựng engine :8000, CMS :3001, web :3000; bản build chạy migrate trước |

- E2E dùng DB có chữ `e2e` trong tên; `lam-sach-db.ts` từ chối DB khác.
- DB đã chạy dev (push) thì bản build cần **DB khác** (`cms_e2e_build`).

`.github/workflows/cms.yml` (job `cms`, `ubuntu-24.04`, Postgres 16, 30 phút), chỉ chạy khi đổi `cms/**`, `engine/app/kb/**` hoặc phần web đọc CMS:

1. `npm ci` → `tsc --noEmit` → `npm test`.
2. Migration lên → xuống → lên trên DB trống, so số dòng với số tệp.
3. `test:tich-hop`, `test:chuan-hoa`, `test:rankyak`, `test:kho-anh` (đều `CMS_DB_PUSH=0`).
4. Cài web + engine + Chromium → `npm run e2e`.

`.github/workflows/giam-sat-blog.yml`: 30 phút một lần gọi API bài viết và mở một bài. Đỏ thì GitHub gửi mail.

## A16. Bẫy đã gặp (hạ tầng)

| # | Triệu chứng | Nguyên nhân | Cách sửa | Nguồn |
|---|---|---|---|---|
| 1 | Build `EMAXCONNSESSION`, `/admin` 500 | Session pooler đầy vì bản hàm "ngủ" giữ kết nối | Pool 3; chạy qua 6543; migrate có đường lùi | `lib/chuoi-db.ts`, `scripts/migrate.mjs` |
| 2 | `ENETUNREACH` | dùng chuỗi "Direct connection" (chỉ IPv6) | dùng pooler | `scripts/kiem-env.mjs` |
| 3 | `payload migrate` treo hỏi "data loss (y/N)" | từng `npm run dev` trỏ DB thật → ghi dấu `dev` | chỉ push khi DB ở localhost | `payload.config.ts` |
| 4 | CMS đứng ở bản cũ nhiều lần merge | `ignoreCommand` dựa một mình `VERCEL_ENV` bỏ cả main | xét nhiều tín hiệu, không rõ thì build, in log | `scripts/bo-qua-build.mjs` |
| 5 | Preview migrate lên DB thật | nhánh PR có env thật | không build preview; kiểm CMS ở CI | mục 8d |
| 6 | "There was a problem while uploading the file." | plugin S3 thêm cột `prefix`, `_objectkey` mà migration sinh lúc không có S3 | migration bù; sinh migration phải bật S3 | `migrations/20261024_045231_cot_kho_anh_s3.ts` |
| 7 | 403 `SignatureDoesNotMatch` | khoá dính khoảng trắng, sai vùng, sai host | làm sạch biến; nút ký thử; S3 giả kiểm chữ ký | `lib/kho-anh.ts`, `docs/LUU-TRU-MEDIA.md` |
| 8 | Ảnh 4,6–5 MB lỗi khó hiểu | trần thân hàm Vercel | giới hạn 4,5 MB | `payload.config.ts` |
| 9 | Một ảnh lỗi huỷ cả bài nhập | ảnh tạo chung giao dịch `req` | tạo ảnh trong giao dịch riêng | `lib/notfair.ts` (theo tài liệu) |
| 10 | Mọi lỗi thành "An unknown error occurred." | Next 16.4 nén mã máy chủ, mất tên lớp lỗi | `turbopackMinify.server: false` | `next.config.mjs` |
| 11 | Chữ tiếng Việt trống trên web | tắt `localization.fallback` | `fallback: true` | `payload.config.ts` |
| 12 | Bài tiếng Anh lẫn vào blog Việt | web cũ không lọc ngôn ngữ | access tự lọc `ngon_ngu` | `access.ts` |
| 13 | Khoá API Quản trị vượt MFA | mọi khoá API từng được miễn | chỉ miễn `may_doc`; bật khoá cần MFA | `access.ts`, `BienTapVien.ts` |
| 14 | Đoán mã TOTP song song | đọc rồi ghi số lần sai | giữ lượt bằng một câu SQL | `BienTapVien.ts` |
| 15 | Tự khoá mình khi bật bắt buộc MFA | chưa bật MFA trước | bật MFA cho mình rồi mới đặt env | `.env.example` |
| 16 | Đọc được nháp qua phiên bản / thùng rác | không khai `readVersions`; `?trash=true` | khai `readVersions`; lọc `deletedAt` | `TrangDich.ts`, `access.ts` |
| 17 | Admin tải script từ CDN ngoài | ô `json` dùng Monaco | component `DocChiJson` cho ô json | `components/DocChiJson.tsx` |
| 18 | Ô JSON/biên tập bị đè khi đồng bộ; đồng bộ lúc nào cũng "có thay đổi" | `update` lấy nháp; jsonb đổi thứ tự khoá | ghi SQL; so sâu có xếp khoá | `lib/so-trang.ts` |
| 19 | Webhook đối tác báo "Failed" dù bài đã lên | xử lý ảnh ~10 giây | trả lời ngay, phần nặng `after()`, cron vớt | `BaiViet.ts` `/rankyak` |
| 20 | Lịch đăng trễ cả ngày | gói Hobby chỉ cron ngày | chạy lịch theo lượt đọc + khoá tư vấn | `lib/lich-tu-chay.ts` |
| 21 | Đầy danh sách nháp trống | tự lưu tạo tài liệu ngay khi "Tạo mới" | job dọn nháp rỗng | `lib/don-nhap.ts` |
| 22 | CMS sập 500, không ai biết | không giám sát | workflow gọi API mỗi 30 phút | `.github/workflows/giam-sat-blog.yml` |
| 23 | Nháp đầu trùng slug | tiêu đề tạm sinh slug | tiêu đề tạm không sinh slug | `lib/slug.ts` |
| 24 | Sinh slug sai chữ "đ" | slugify mặc định | `slugViet` | `lib/slug.ts` |

## A17. Thứ tự dựng lại ở dự án mới

1. Tạo app Next + Payload riêng, cùng bản mọi gói `@payloadcms/*`.
2. Postgres: schema riêng, `push` chỉ trên localhost, `chuoi-db` nếu dùng pooler.
3. `access.ts` + collection tài khoản + MFA. Làm **trước** mọi collection khác.
4. Kho ảnh S3 (bật trước khi sinh migration đầu tiên).
5. Migration đầu, `kiem-env`, `migrate`, `bo-qua-build`.
6. Collection nội dung + kiểm định ở hook.
7. Webhook làm mới + xem trước ký HMAC + khoá Máy đọc.
8. Global giao diện (mặc định trùng code web, có e2e so khớp).
9. Nếu cần sửa chữ mọi URL: sổ trang + `noi-dung-trang` + `mau-cum`.
10. CI: migration lên/xuống/lên, tích hợp Postgres, e2e, giám sát.

---

# Phần B — Cách CMS vận hành về mặt biên tập

Phần này mô tả `cms/src` tại HEAD (commit CMS-16, `9998187`). Đọc để hiểu logic và dựng lại ở dự án khác.
Công nghệ: Payload 3 (app riêng `cms/`), Postgres schema `cms`, ảnh ở kho S3. Web chỉ **đọc** CMS qua REST.

## B0. Năm nguyên tắc nên mang theo

1. **Máy gợi ý, người quyết.** AI chỉ soạn nháp. Kiểm định là luật cố định, không gọi AI.
2. **Một luật, hai nơi chạy.** Kiểm định chạy khi gõ (trình duyệt) và khi lưu (máy chủ).
3. **Chỉ chặn thứ thật sự không được lên trang.** Còn lại là cảnh báo và trừ điểm.
4. **Ô để trống = web dùng chữ trong code.** CMS là lớp phủ, không phải nguồn duy nhất.
5. **Phân vai:** chữ và hình hiển thị ở CMS; số, tiền, công tắc ở `/quan-tri` của web; tri thức lõi ở git (mục 0).

### Bản đồ nội dung trong CMS (`src/payload.config.ts`)

| Loại | Tên | Dùng để | Nháp / xuất bản |
|---|---|---|---|
| Collection | `bai-viet` | Bài blog `/blog`, `/en/blog` | Có, thùng rác, 50 phiên bản |
| Collection | `chuyen-muc`, `tac-gia` | Phân loại, người ký tên | Không (chỉ Chủ biên sửa) |
| Collection | `media` | Thư viện ảnh | Không |
| Collection | `trang-dich` | Trang sự kiện `/su-kien/{slug}` | Có, thùng rác |
| Collection | `noi-dung-trang` | Lớp phủ cho từng URL của web | Có, giữ mọi phiên bản |
| Collection | `mau-cum` | Lớp phủ cho cả cụm trang sinh tự động | Có |
| Collection | `bien-tap-vien` | Tài khoản | — |
| Global | `trang-chu`, `menu-dau-trang`, `dieu-huong`, `loi-di-tiep`, `ke-mua`, `tinh-nang`, `chu-chung` | Khung website | **Không có nháp: Lưu là lên web**; giữ 50 bản cũ |

Hai ngôn ngữ: bài và chuyên mục mỗi ngôn ngữ **một tài liệu riêng** (`ngon_ngu`, nối bằng `ban_goc`). Ô của trang và global dùng `localized` của Payload (vi mặc định, `fallback: true`).

## B1. Vai trò và đăng nhập (`src/access.ts`, `collections/BienTapVien.ts`)

| Vai trò | Được làm | Không được |
|---|---|---|
| `quan_tri` | Mọi thứ, gồm tài khoản | — |
| `chu_bien` | Xuất bản, chữ ký chuyên gia, global, xoá, chuyên mục, tác giả | Quản lý tài khoản |
| `bien_tap` | Viết và sửa **nháp** | Xuất bản; ô chữ ký; sửa trang pháp lý |
| `cong_tac_vien` | Chỉ bài **của mình**, tải ảnh, gửi duyệt | Xuất bản; đặt "Cần sửa / Đã duyệt"; canonical, noindex |
| `may_doc` | Khoá API cho web đọc nháp khi xem trước | Vào trang admin |

- Quyền của cộng tác viên được lọc **ở database** (điều kiện `nguoi_tao = mình`), đoán id cũng không mở được.
- Xác thực 2 bước (TOTP): tự bật ở `/admin/xac-thuc-2-buoc`. Env `CMS_BAT_BUOC_MFA=1` thì bắt buộc với Quản trị và Chủ biên. Đã cần mà chưa qua → **không có quyền gì**.
- Khoá API chỉ được miễn 2 bước cho `may_doc`.
- Sai mã 5 lần → khoá 15 phút, đếm nguyên tử trong SQL. Mật khẩu ≥ 12 ký tự. Phiên 8 giờ.
- Tài khoản đầu tiên bị khoá theo env `CMS_EMAIL_QUAN_TRI`.

## B2. Vòng đời một bài (`collections/BaiViet.ts`)

### Hai trục trạng thái

| Trục | Giá trị | Nghĩa |
|---|---|---|
| `_status` (Payload) | `draft` / `published` | Có lên web không |
| `trang_thai_duyet` | Đang viết → Gửi duyệt → Cần sửa / Đã duyệt | Người đã đọc chưa |

Chủ biên bấm Xuất bản → tự thành "Đã duyệt". Máy tự xuất bản thì **vẫn là "Gửi duyệt"** (máy đăng khác người duyệt).

### Thứ tự hook khi lưu

1. `beforeValidate`: chuẩn hoá tiếng Việt (NFC, gộp khoảng trắng, bỏ khoảng trắng trước dấu câu, cả cây Lexical) → tiêu đề tạm "(Chưa đặt tiêu đề)" → sinh slug.
2. `beforeChange`: quy trình duyệt → ngày xuất bản → giữ slug cũ → chặn trùng `(ngon_ngu, slug)` → gợi ý nguồn → **kiểm định** → tính vectơ → `noi_dung_sua_luc`.
3. `afterChange` / `afterDelete`: báo web làm mới.

### Quy tắc cần nhớ

| Việc | Luật |
|---|---|
| Tự lưu | 2 giây một lần |
| Gợi ý nguồn (`hooks/goiYNguon.ts`) | Chỉ khi Gửi duyệt / Xuất bản và mục Nguồn trống: lấy link uy tín **đã có trong bài** |
| Chặn | Chỉ khi Xuất bản hoặc chuyển sang Gửi duyệt. Lưu nháp luôn được |
| Slug | Tiếng Việt bỏ cả "đ" (`slugViet`, tối đa 80; kiểm định khuyên ≤ 75) |
| Đổi slug | Bài đã từng xuất bản (`publishedAt`) → slug cũ vào `slug_cu` → web 308 |
| `noi_dung_sua_luc` (`lib/noi-dung-sua.ts`) | Chỉ đổi khi tiêu đề, sapo, trả lời nhanh, thân bài, hỏi đáp đổi. Web dùng cho `lastmod` và `dateModified` |
| Xoá | Vào Thùng rác (chỉ Chủ biên). Bài trong rác vẫn giữ slug. Khôi phục bài "đã xuất bản" còn lỗi chặn → về nháp |
| Nháp trống | Job ngày xoá nháp thật sự trống, để yên > 24 giờ, chưa từng xuất bản (`lib/don-nhap.ts`) |

### Chữ ký E-E-A-T (ô `ky_ten`, chỉ Chủ biên)

| Lựa chọn | Bắt buộc kèm (thiếu → chặn) |
|---|---|
| Ban biên tập (mặc định) | — |
| Tác giả | Chọn tác giả |
| Thẩm định | Người thẩm định + ngày + ô "Chuyên gia đã đọc toàn bài" |

### Hẹn giờ đăng (`lib/lich-tu-chay.ts`)

- Lưới an toàn: cron CMS 1 lần/ngày, `0 1 * * *` UTC (`cms/vercel.json`) → `/api/payload-jobs/run`.
- Gần đúng giờ: mỗi lượt **GET** API của CMS (web đọc liên tục), tối đa 5 phút một lần, CMS chạy bài tới hạn **sau khi trả lời** (`after`). Đoạn này sửa tay trong `app/(payload)/api/[...slug]/route.ts`.
- Khoá tư vấn Postgres để hai bản hàm không đăng trùng.
- Lịch hỏng hoặc quá giờ > 1 giờ → việc đứng đầu bàn làm việc.
- Sửa UI Payload (`components/NutXuatBan.tsx`): bài chưa từng đăng thì ngăn hẹn giờ chọn sẵn "Xuất bản" (mặc định của Payload là "Ẩn").

### Xem trước và làm mới cache

| Việc | Cách làm (`lib/web.ts`, `web/app/api/cms/*`) |
|---|---|
| Xem trước bài | Link ký HMAC (`CMS_PREVIEW_SECRET`), hạn làm tròn khung nửa giờ, sống 1–1,5 giờ. Web bật draft mode + cookie **chỉ cho đúng bài đó**, đọc nháp bằng khoá `may_doc` (`CMS_API_KEY` ở web) |
| Web làm mới | CMS gọi `POST /api/cms/lam-moi` với header `x-cms-bi-mat` = `CMS_WEBHOOK_SECRET`, chờ tối đa 4 giây, lỗi chỉ ghi log |
| Khi nào báo | Bài: chỉ khi bản xuất bản đổi (đăng, sửa bài đang đăng, gỡ). Lưu nháp không báo |
| Web làm gì | Xoá thẻ cache `cms`, `/blog`, sitemap, `llms.txt`, `/en/blog`; báo IndexNow |
| Dự phòng | Web tự đọc lại sau 300 giây (`web/lib/cms.ts`) |

## B3. Bộ kiểm định bài (`src/kiem-dinh/kiem-dinh.ts`)

### Cách tính điểm

- Mỗi mục: `dat` (hệ số 1), `canh_bao` (0,3), `loi` (0).
- Điểm = Σ(trọng số × hệ số) / Σ(trọng số của các mục **có xuất hiện**) × 100, làm tròn.
- Có lỗi chặn → điểm tối đa **40**.
- Mục không có trọng số (0) không đổi điểm.
- Cảnh báo quan trọng: mức "lỗi" **không** đồng nghĩa "chặn". Chỉ mục có cờ chặn mới chặn.
- Điểm này là **điểm hình thức**. Nó không đo có người tìm hay Google có giữ bài không.

### Nhóm SEO

| Mã | Đạt khi | Không đạt | Chặn | Trọng số |
|---|---|---|---|---|
| `tieu_de` | 20–70 ký tự | Ngoài khoảng: cảnh báo. Trống / tiêu đề tạm: lỗi | **Trống: chặn** | 3 |
| `meta_title` (trống thì lấy tiêu đề) | 30–60 | Cảnh báo; trống: lỗi | Không | 2 |
| `meta_description` (trống thì lấy sapo) | 70–160 | Cảnh báo | Không | 3 |
| `slug` | chữ thường không dấu, gạch ngang, ≤ 75 | Cảnh báo | Không | 2 |
| `tu_khoa` | Đã đặt từ khoá chính | Cảnh báo | Không | 2 |
| `tu_khoa_tieu_de` | Cả cụm có trong tiêu đề hoặc tiêu đề SEO | Cảnh báo | Không | 2 |
| `tu_khoa_mo_ta` | Lõi từ khoá có trong mô tả | Cảnh báo | Không | 1 |
| `tu_khoa_doan_dau` | Có trong 120 chữ đầu | Cảnh báo | Không | 2 |
| `tu_khoa_h2` | Có trong một H2/H3 | Cảnh báo | Không | 1 |
| `mat_do_tu_khoa` | ≤ 3 % | Cảnh báo | Không | 1 |
| `do_dai` | ≥ 600 chữ | 450–599: cảnh báo. < 450: lỗi. Trống: lỗi | **1–449 chữ: chặn** (trừ `tin_tuc`) | 3 |
| `tieu_de_phu` | Bài ≥ 500 chữ có ≥ 2 H2 | Cảnh báo | Không | 2 |
| `h1_than_bai` | Thân không có H1 | Cảnh báo | Không | 1 |
| `thu_tu_tieu_de` | Không nhảy cấp | Cảnh báo | Không | 1 |
| `lien_ket_noi_bo` | ≥ 2 | Cảnh báo | Không | 2 |
| `cta_cong_cu` | ≥ 1 link tới trang công cụ (danh sách regex) | Cảnh báo | Không | 1 |
| `alt_anh` | Mọi ảnh trong thân có alt | Cảnh báo | Không | 2 |
| `doan_dai` | Đoạn dài nhất ≤ 150 chữ | Cảnh báo | Không | 1 |
| `anh_bia` | Có ảnh bìa hoặc ảnh chia sẻ | Cảnh báo | Không | 2 |
| `backlink_notfair` (chỉ bài NotFair) | Còn đủ link đối tác | Lỗi | Không | 0 |

- "Lõi từ khoá": từ khoá "X là gì" thì mô tả, mở bài, H2 chỉ cần "X" (tiếng Việt).
- Thân trống không bị cờ chặn, nhưng ô thân bài là bắt buộc của Payload.
- Các mục đếm trên thân bài chỉ xuất hiện khi thân có chữ.

### Nhóm AI SEO / GEO

| Mã | Đạt khi | Không đạt | Trọng số |
|---|---|---|---|
| `tra_loi_nhanh` | 25–90 chữ (lời khuyên 40–80) | Cảnh báo | 3 |
| `hoi_dap` | ≥ 3 câu đủ hỏi + đáp | Cảnh báo | 3 |
| `tieu_de_cau_hoi` | Một H dạng câu hỏi, hoặc có hỏi đáp | Cảnh báo | 1 |
| `nguon` | ≥ 1 nguồn | Cảnh báo | 2 |
| `cau_truc` | Có danh sách / bảng (khối số liệu tính là bảng) | Cảnh báo | 1 |
| `dinh_nghia` (khi có từ khoá) | Đoạn đầu có từ khoá và chữ " là " (EN: is/are/means) | Cảnh báo | 1 |

Không mục nào trong nhóm này chặn.

### Nhóm E-E-A-T

| Mã | Luật | Chặn | Trọng số |
|---|---|---|---|
| `tham_dinh` | Ký thẩm định mà thiếu người / ngày / xác nhận | **Chặn** | 0 |
| `tac_gia` | Ký tác giả mà chưa chọn | **Chặn** | 0 |
| `ky_ten` | Chữ ký hợp lệ → đạt | — | 1 |
| `chuyen_gia` | Ký Ban biên tập → cảnh báo gợi ý | Không | 1 |

### Nhóm ranh giới nội dung — bài tiếng Việt

Văn bản được quét: tiêu đề, tiêu đề SEO, mô tả, sapo, trả lời nhanh, thân, hỏi đáp.

| Mã | Nội dung bắt | Mức | Trọng số |
|---|---|---|---|
| `vung_cam` | chết sớm, sẽ chết, chết yểu, khắc chết, chữa bệnh, chữa khỏi, xổ số, lô đề, số đề, trúng số, bùa, cúng sao, dâng sao, sẽ ốm, sẽ (bị) bệnh, sẽ mắc bệnh, đổ bệnh, năm nào ốm | **Chặn** | 0 |
| `ten_benh` | ung thư, tiểu đường, đột quỵ, tai biến, xơ gan, viêm gan, suy thận, suy tim, (cao / tăng) huyết áp; "trầm cảm", "khối u" khi là lời đoán | **Chặn** | 0 |
| `ten_benh_ho_tro` | "trầm cảm", "khối u" khi chỉ giải thích | Cảnh báo | 0 |
| `nhay_cam` | giải hạn, hoá giải, vật phẩm, tai nạn, phá sản, lời nguyền, ly hôn, bệnh | Cảnh báo | 0 |
| `giong_ai` | ≥ **3** cụm văn mẫu khác nhau (danh sách `GIONG_AI_VI`) | Cảnh báo | 1 |
| `giong_phan` | chắc chắn sẽ, định mệnh, số phận đã, không thể tránh, tiền định, 100% | Cảnh báo | 0 |
| `lien_he` | số dài, email, zalo, hotline, link `tel:`/`mailto:` | Cảnh báo | 0 |
| `anh_chua_nhap` | còn đoạn "[Ảnh chưa nhập" | **Chặn** | 0 |
| `can_doc_nam` | còn dấu "[Cần đọc lại cho …" | **Chặn** | 0 |
| `ngay_am` | khoảng ngày tháng âm lệch 1 ngày | Cảnh báo | 0 |
| `ten_noi_bo` | tên thư viện, nhà cung cấp hạ tầng | **Chặn** | 0 |
| `tieng_viet` | còn chữ dạng tổ hợp (NFD) | Cảnh báo | 1 |
| `kieu_dau` | trộn "hoà, thuỷ" và "hòa, thủy" | Cảnh báo | 1 |

Ba mẹo khớp cụm (đã từng gây chặn oan):

1. Khớp **trọn từ** ("ung thư" không khớp "cung thường").
2. Chỉ dời dấu thanh trong vần oa / oe / uy. Không bỏ dấu toàn bộ ("trùng số" khác "trúng số").
3. Cụm may rủi / bùa / chữa bệnh được **bỏ qua** khi trong cùng câu, ≤ 90 ký tự phía trước có lời cảnh báo (không, đừng, hứa, lừa, dấu hiệu…).

Ghi chú: "mua vật phẩm" không còn trong danh sách chặn.

### Nhóm ranh giới — bài tiếng Anh

| Mã | Nội dung | Mức |
|---|---|---|
| `vung_cam` | "you will die / divorce / get sick", guaranteed, destined to, cursed, lottery numbers, medical/financial advice (trừ câu phủ định)… | Chặn |
| `vat_pham_en` | Khuyên mua / đeo bùa, vật phẩm đổi vận | Chặn |
| `ten_benh` | cancer, diabetes, stroke, hypertension…; "Cancer" là cung khi bài nhắc ≥ 2 cung khác | Chặn |
| `giong_ai_en` | delve, tapestry, unlock your potential, in conclusion… | Chặn |
| `con_tieng_viet` | còn chữ có dấu tiếng Việt (trừ Tết, Đức Luân, Tiếng Việt) | Chặn |

### Bộ ranh giới cho ô chữ ngoài bài (`kiemRanhGioi`)

Dùng cho trang, mẫu cụm, menu, banner, chân trang, trang đích. Khác bài viết ở chỗ **nghiêm hơn**:

- Số điện thoại / email / Zalo gõ tay → **chặn** (bài viết chỉ cảnh báo).
- Tự ghi "đã thẩm định", "chuyên gia đã duyệt" → chặn (`tham_dinh_gia`).
- Ở khối lời mời: xui xẻo, kẻo, chỉ còn, sắp hết, đếm ngược, cơ hội cuối… → chặn (`doa`).

## B4. Trùng lặp và "gần nghĩa"

### Kiểm trùng (`kiem-dinh/trung-lap.ts`, `lib/trung-lap.ts`)

- Vân tay = băm mọi cụm **5 từ liên tiếp** (bỏ dấu, viết thường). So trả lời nhanh + thân + câu trả lời hỏi đáp.
- Dưới 20 cụm thì chưa kiểm.
- Ngưỡng: ≥ **20 %** cảnh báo; ≥ **50 %** chặn **chỉ với cộng tác viên** (ban biên tập chỉ cảnh báo).
- So với mọi bài khác trong CMS và vân tay kho tri thức (`scripts/van-tay-kb.mjs` dựng lúc build, chỉ lưu mã băm).
- Chạy khi Gửi duyệt, Xuất bản, hoặc bấm "Kiểm trùng". Không chạy lúc tự lưu.
- Báo kèm đoạn trùng dài nhất. Bài nháp của người khác không lộ tiêu đề.
- Viết lại bằng lời mình thì không bị bắt. Chép rồi đổi dấu câu thì vẫn bắt.

### Gần nghĩa (`kiem-dinh/vecto.ts`)

- Không AI, không pgvector. Vectơ 40 từ / cụm hai âm tiết nặng nhất, bỏ hư từ.
- Trọng số: tiêu đề và từ khoá chính 4; từ khoá phụ, thẻ, H2 2; sapo, trả lời nhanh 1,5; 6.000 ký tự đầu thân 0,5.
- Tính khi lưu, so bằng cosine + idf. Web có bản sao hàm (`web/lib/lien-quan.ts`).
- Dùng cho "bài liên quan" và **gợi ý liên kết nội bộ** khi viết (bài đã đăng cùng ngôn ngữ + trang của web, top 10).

## B5. Ranh giới trợ lý AI (`lib/soan-nhap.ts`, `engine/app/quan_tri_ai.py`)

| Có | Không |
|---|---|
| Sửa **một đoạn** 10–4.000 ký tự | Không viết cả bài |
| 5 việc: viết lại, sâu hơn, rút gọn, soát chính tả, lời đời thường | Không tự ghi vào bài |
| Trả nháp + cảnh báo | Không xuất bản |
| Người viết đọc, chép, tự dán | Không thêm dữ kiện, tên bệnh, lời phán, link |

- CMS gọi engine `/v1/quan-tri/soan-nhap` bằng khoá máy chủ. `may_doc` không dùng được.
- Hạn mức riêng: env `LLM_QT_LUOT_GIO` (60), `LLM_QT_LUOT_NGAY` (200).
- Kiểm nháp bằng luật: giọng phán, vùng cấm, liên hệ (so với bản gốc), **con số không có trong bản gốc**, độ dài đổi > 2,5 lần hoặc < 0,3 lần.
- Thiếu khoá hoặc lỗi → báo lý do, không bịa.

## B6. Đường nhập bài tự động

### Sơ đồ chung

```
Nguồn (NotFair / RankYak)
  → tạo NHÁP trong CMS (ảnh vào Thư viện ảnh)
  → chuẩn hoá SEO (tất định, không AI)
  → cửa 1: kho ảnh không lỗi
  → cửa 2: không trùng ý định tìm kiếm (sổ từ khoá)
  → cửa 3: không lỗi chặn, điểm ≥ 85
  → cửa 4: không trùng nội dung ≥ 50 %
  → cửa 5: nhịp đăng (chỉ bài CHƯA từng lên web)
  → tự xuất bản (vẫn "Gửi duyệt")  |  không đạt: giữ nháp + ghi lý do
```

Lý do ghi vào "Ghi chú của Chủ biên": `BLOG-10: chưa tự xuất bản: …` (`lib/tu-dong-notfair.ts`).
Env: `NOTFAIR_TU_XUAT_BAN_DIEM` (mặc định 85, kẹp 50–100), `NOTFAIR_TU_XUAT_BAN=0` để tắt. Áp cho cả RankYak.

### B6.1 NotFair (bài trao đổi)

| Bước | Chi tiết |
|---|---|
| Kích hoạt | Cron web `3 1 * * *` UTC (`/api/cron/hang-ngay`) gọi `POST /api/bai-viet/tu-dong-notfair`, header bí mật chung |
| Giới hạn | 2 bài hoặc 25 giây mỗi lượt |
| Đọc nguồn | Khoá riêng của CMS, hoặc đọc **qua web** (`lib/notfair-nguon.ts`) |
| Nhập | Giữ nguyên slug gốc; lưu `notfair_lien_ket`; đã có slug (kể cả trong `slug_cu`, thùng rác) thì bỏ qua |
| Chữ ký | Máy gán "Tác giả" = hồ sơ slug `duc-luan` (**viết cứng**; quyết định riêng của chủ dự án, lệch nguyên tắc "không ký thay" — dự án mới nên bỏ) |
| Việc thêm | Thử lại nháp cũ chưa từng đăng; `dangLaiTheoNhip` đăng bài bị giữ vì nhịp (tối đa 3) |
| Bằng tay | Ở danh sách bài: "Nhập" (Chủ biên), "Audit" (xem trước), "Chuẩn hoá SEO" |
| Phía web | CMS đã có bài thì danh sách, sitemap, RSS **chỉ hiện bài CMS** (`web/lib/blog-gop.ts`, `chiBanCms`) |

Tải ảnh: chỉ https từ miền cho phép (`notfair.co`, `rankyak.com`, env `NOTFAIR_ANH_MIEN`), ≤ 5 MB, kiểm miền lại ở từng bước chuyển hướng.

### B6.2 RankYak (webhook + cron)

| Bước | Chi tiết (`lib/rankyak.ts`) |
|---|---|
| Webhook | `POST /api/bai-viet/rankyak`. Bí mật `RANKYAK_WEBHOOK_SECRET` (≥ 16 ký tự) so với **mọi header** |
| Lượt thử | Không có bài → trả 200 |
| Lượt 1 | **Chỉ ghi chữ**, trả 200 trong khoảng 1 giây |
| Lượt 2 (`after`) | Tải ảnh, chuẩn hoá, tự xuất bản, báo URL thật về RankYak |
| Cập nhật | Thành bản nháp mới cùng bài (`rankyak_id`); bài Chủ biên đã duyệt không tự đăng lại |
| Bài đã bỏ rác | Không hồi sinh |
| Cron vớt | `POST /tu-dong-rankyak`: kéo REST, nhập bài thiếu và nháp dở (chưa có ảnh bìa) |
| Chữ ký | Ban biên tập |
| Lỗi ghi | Trả 502 để nguồn tự gửi lại |

### B6.3 Chuẩn hoá bài (`lib/chuan-hoa-bai.ts` + `chuan-hoa-notfair.ts`)

Nguyên tắc: **chỉ điền chỗ trống hoặc sửa chỗ sai luật**. Lời lấy từ chính bài.

| Việc | Cách làm |
|---|---|
| Dòng ghi công nguồn | Bỏ |
| Kiểu bỏ dấu | Đổi sang "hoà, thuỷ", trừ chữ gắn link |
| Slug | Không dấu, ≤ 75; slug cũ vào `slug_cu` |
| Tiêu đề / mô tả SEO, sapo | Cắt từ tiêu đề và đoạn mở |
| Trả lời nhanh | Ghép câu đoạn mở, khoảng 40–85 chữ |
| Từ khoá | Từ thẻ / vế đầu tiêu đề |
| Mảng | Luật từ khoá có trọng số (cùng bảng với web) |
| Hỏi đáp | Từ tiêu đề dạng câu hỏi; thiếu thì dựng "{tên mục} là gì?", tránh câu vô nghĩa (`cauHoiTuMuc`) |
| Nguồn | Chỉ link uy tín đã có trong bài |
| Link nội bộ | Thiếu thì thêm một đoạn cuối, 2 link theo mảng |
| Ảnh | Xem dưới |

Kết quả ghi thành **nháp "Gửi duyệt"** kèm danh sách thay đổi. Chạy lại không đổi thêm.

### B6.4 Ảnh tự vẽ (`lib/anh-minh-hoa.ts`, `anh-bieu-do.ts`, `qr.ts`)

- Vẽ bằng `next/og` trong CMS, 1600×900, nền giấy sáng, phông OFL ở `cms/assets/fonts`.
- Mỗi ảnh có dải chân: tên miền, đường dẫn bài, mã QR tự viết.
- Loại: bìa; biểu đồ số chữ từng phần (bài < 3 phần thì tóm tắt chữ); lộ trình; câu hỏi thường gặp; biểu đồ số liệu.
- Chỉ vẽ số liệu **có thật**. Chữ SEO nằm ở alt (≤ 160) và chú thích (≤ 200).
- Vẽ bìa khi: thiếu bìa, bìa NotFair, hoặc độ sáng < 0,42.
- Ảnh thân bài NotFair bị bỏ (chữ in sẵn hay sai dấu). Bài RankYak **không** vẽ thêm.

### B6.5 Cửa nhịp đăng (`lib/nhip-dang.ts`)

| Điều kiện giữ nháp | Env (0 = tắt) |
|---|---|
| Google giữ < **60 %** bài blog (chỉ xét khi có số của ≥ 20 bài; bài tiếng Việt) | `NHIP_DANG_CHI_MUC` |
| 7 ngày qua đã có **3** bài mới | `NHIP_DANG_BAI_TUAN` |

Bài bị giữ không phải bài kém. Cron tự đăng lại bài cũ nhất khi đủ điều kiện.

### B6.6 Sổ từ khoá (`lib/so-tu-khoa.ts`)

Mỗi ý định tìm kiếm có **một** trang đứng tên. Hai bảng `SO_TU_KHOA` và `SO_TU_KHOA_EN`.
Bài mới bị coi là trùng khi:

1. "Đầu tiêu đề" (trước `:`, `?`, `—`) trùng một ý định đã có chủ (sau khi bỏ từ đệm).
2. Cùng từ khoá chính có ≥ 4 từ nội dung (EN: 3).
3. Đầu tiêu đề giống ≥ 75 % (≥ 3 từ, con số phải giống nhau).

Thêm bài trụ mới → thêm một dòng vào sổ.

## B7. Khối số liệu engine và "bản năm mới"

### Khối "Số liệu Hiểu Bản Thân" (`src/so-lieu/`)

- Kho `so-lieu.json` (26 mục, vi + en) do engine tính: `python -m scripts.so_lieu_blog`. Test engine bắt kho lệch phép tính.
- **Bài chỉ lưu mã mục.** Chữ, số, bảng dựng lại mỗi lần đọc. Kho đổi thì bài đổi theo.
- Chèn: gõ "/" trong trình soạn, hoặc cột "Số liệu cho bài này". Gợi ý bằng luật từ khoá, không AI.
- Thêm số liệu = thêm một `muc(...)` trong script. Không gõ tay vào JSON.

### "Soạn bản {năm}" (`so-lieu/cap-nhat-nam.ts`, `lib/cap-nhat-nam-may-chu.ts`)

Dùng cho bài có năm trong tiêu đề sắp cũ (từ tháng 11 nhắm năm sau).

| Máy làm | Máy không làm |
|---|---|
| Đổi năm, can chi, ngày Tết, ngày đầu / cuối tháng âm (khi câu nói rõ), thứ trong tuần | Sửa câu trích, số liệu, nguồn, điều tính riêng từng năm |
| Vẽ lại bìa do CMS vẽ (tiếng Việt), bỏ năm khỏi slug | Xuất bản |

- Luật: **không chắc thì luôn đánh dấu**. Mọi câu bị đổi năm phải có người đọc.
- Dấu `[Cần đọc lại cho N: …]` chặn xuất bản cho tới khi xoá.
- Chỉ chạy khi bài đang đăng và không có bản sửa chờ. Ghi chú có bảng "trước → sau".
- Dữ kiện năm: `so-lieu/nam.json` (2024–2037). Hết dải năm thì phải dựng thêm.

## B8. Sửa trang website từ CMS

### Mô hình dữ liệu

```
Web khai "sổ trang" (GET /api/so-trang): URL, các ô được sửa, chữ gốc, bảng chữ, bảng hình
        ↓ job hằng ngày "dong-bo-so-trang" hoặc nút "Đồng bộ ngay"
CMS: "Trang website" (một dòng mỗi URL) + "Mẫu cụm trang" (một dòng mỗi cụm)
        ↓ biên tập gõ đè, xuất bản
Web: ô có chữ thì dùng CMS, ô trống thì dùng code
```

Luật đồng bộ (`lib/so-trang.ts`):

- URL mới → tạo nháp trống. URL mất → `tren_web = false`, không xoá.
- Chỉ ghi ô hệ thống, **không bao giờ đè chữ biên tập**.
- Ghi thẳng SQL vào bảng chính và mọi phiên bản. Lý do: `update` của Payload lấy bản nháp mới nhất làm gốc, có thể vô tình xuất bản nháp dở.
- So JSON không phụ thuộc thứ tự khoá (jsonb tự sắp lại khoá).

### Các tab của một trang (`collections/NoiDungTrang.ts`)

| Tab | Nội dung |
|---|---|
| Đầu trang | H1, lời dẫn, kiểu chữ (lựa chọn sẵn, không CSS) |
| SEO | Tiêu đề (≤ 70), mô tả (≤ 160), ảnh chia sẻ |
| Giới thiệu & hỏi đáp | Đoạn, FAQ, "Đọc thêm" |
| Mục văn bản | Sửa theo neo `#id`; neo đã có không đổi được |
| Chữ trên trang | Mọi chuỗi cố định có khoá (`chu`) |
| Hình trên trang | Thay hình vẽ bằng ảnh thư viện; bỏ chọn = hình gốc |
| Lối đi tiếp | Thẻ ưu tiên cuối trang của URL |
| Khối thêm | ≤ 6 khối mỗi vị trí (trên, dưới, cuối) |
| Mặc định trong code | Chỉ đọc |

- Khối: banner, ảnh, video, đoạn văn, nút mời… (`blocks/trang.ts`), có khung ngày hiện.
- Ô chép từ chữ gốc rồi để nguyên → tự trả về trống. Code đổi chữ thì web đổi theo.
- "Chữ trên trang" (`lib/chu-trang.ts`): chỉ nhận khoá có trong bảng, chữ thuần, cắt theo giới hạn (mặc định 300). Web lọc lại lần hai.
- Link trong khối và ô chữ: chỉ đường dẫn trong site.

### Mẫu cụm và ghi đè

- Mẫu cụm đặt khối quanh nội dung sinh tự động của cả cụm. Chữ tri thức vẫn sửa ở git (`/quan-tri`); CMS chỉ xem trước.
- Chữ khối dùng biến `{tieu_de}`… Biến lạ → **chặn xuất bản** (`lib/bien-la.ts`).
- Ghi đè một URL: tạo tay, chỉ cần đường dẫn; phải khớp một mẫu cụm có thật. Mỗi vị trí chọn: thay / thêm sau / ẩn mẫu.

### Trang pháp lý

- Chỉ Quản trị / Chủ biên sửa. Không có khối quảng bá.
- Mỗi lần xuất bản phải tích "đã đối chiếu" (tự bỏ tích sau đó).
- "Sửa chữ" giữ ngày hiệu lực. "Thay đổi nội dung" bắt buộc ngày mới hơn.

### Màn sửa trực quan (CMS-10)

- Web thật hiện cạnh form (`livePreview`, khung điện thoại / máy tính).
- Bấm một câu trên web → CMS mở đúng ô. Đang gõ ô nào → câu đó sáng lên.
- **Không gắn mã ô vào HTML.** So khớp bằng chuỗi (`lib/o-chu.ts`): chữ đang có hoặc chữ gốc, `{bien}` khớp chữ bất kỳ.
- Thanh đầu màn: số ô đã sửa, danh sách "cũ → mới", nút "Xuất bản N thay đổi", ô dán câu.
- Danh sách: cột "Trên web" và ô "Muốn sửa gì trên web?" (dán câu hoặc link).
- An toàn: chỉ lượt có cookie xem nháp mới cho origin CMS nhúng khung; tin nhắn hai chiều kiểm origin; cookie giữ tối đa 6 trang; đang xem nháp thì không đo lường.

## B9. Menu, chân trang, banner và các global

| Global | Giới hạn và luật |
|---|---|
| Menu đầu trang | ≤ 7 mục cha, ≤ 12 menu con, ≤ 5 tab điện thoại. Trống = menu trong code. `{nam}` được web thay bằng năm đang mời xem |
| Chân trang (`DieuHuong.ts`) | ≤ 4 cột, ≤ 15 link. **Không cho lưu nếu thiếu trang trụ** (`lib/tru-chan-trang.ts`). Lời miễn trừ chỉ Chủ biên |
| Trang chủ & banner | Dải thông báo, banner (đều có khung ngày), khối bài mới (2–6, ghim), bài liên quan theo mảng (1–6) |
| Kệ theo mùa | "Theo lịch có sẵn" / "Tự đặt" / "Tắt". Ghim ≤ 6, từ khoá gom bài, ≤ 6 lối đi. Không tạo URL mới |
| Lối đi tiếp cuối trang | Thẻ bù ô trống. Thứ tự: thẻ của URL → cụm cùng mảng → nhóm mảng → nhóm Chung. Có "tự xếp theo lượt bấm" |
| Tính năng nội dung | Công tắc: blog (tắt khẩn), mục lục, đọc tiếp, mời công cụ, llms.txt, bản `.md` |
| Chữ dùng chung | Chuỗi lặp nhiều trang; bảng gốc do đồng bộ ghi |

- Global **không có nháp**. Lưu là có hiệu lực sau vài giây. Khôi phục ở tab Phiên bản.
- Chữ đều qua `chanKhoi` / `kiemRanhGioi` trước khi lưu (`lib/ranh-gioi-khoi.ts`).
- Mỗi mặc định phải trùng bản trong code web (e2e so khớp).

**Trang đích** (`collections/TrangDich.ts`): ghép 1–20 khối (hero, thẻ công cụ, danh sách bài, FAQ, lời mời, đoạn văn). Có hạn `het_han` → web báo đã kết thúc + noindex. Chỉ chặn khi xuất bản.

**Ảnh** (`collections/Media.ts`): alt bắt buộc; JPG/PNG/WebP/AVIF ≤ 4,5 MB; tự sinh webp 480 / 960 / 1600 / 1200×630. Chủ biên có nút "Kiểm tra kho ảnh".

## B10. Bàn làm việc, bản đồ từ khoá, số Google

### Bàn làm việc (`lib/ban-lam-viec.ts`, `components/TongQuan.tsx`)

Trang đầu CMS là **danh sách việc**, không phải biểu đồ. Mỗi việc hiện tối đa 5 bài.
Thứ tự: lịch hẹn hỏng → việc từ Google → việc biên tập:

gửi duyệt · lệch ngày âm · khối số liệu mất · bản sửa chưa đăng · trang có thay đổi chưa lên web · năm sắp cũ · từ khoá tranh nhau · thiếu từ khoá · thiếu nguồn · máy đã đăng chưa ai đọc · nên chèn số liệu · kho số liệu thiếu năm.

Cộng tác viên chỉ thấy bài của mình và ghi chú.

### Bản đồ từ khoá (`/admin/ban-do-tu-khoa`)

- Mỗi từ khoá chính → trang đứng tên + bài đang nhắm. Dòng tranh nhau lên đầu.
- Tên môn trần ("tử vi") thuộc trang công cụ, bài không được lấy.
- Một luật chung `chuCuaTuKhoa`: khớp cả biến thể chỉ khác từ đệm / thứ tự.
- Đổi tại chỗ (chỉ Chủ biên): `POST /:id/tu-khoa`. Trả 409 nếu từ đã có chủ hoặc bài đang có bản sửa. Không đổi trạng thái duyệt.

### "Google nói gì về bài này" (`lib/google-bai.ts`, `google-may-chu.ts`)

- Khoá Google **chỉ ở web**; CMS hỏi `GET /api/cms/google`. CMS nhớ 1 giờ (lỗi 1 phút).
- Số 28 ngày, so 28 ngày trước, cộng cả đường dẫn cũ. Câu gõ được đối chiếu với chữ đang soạn.

| Nhận xét | Điều kiện |
|---|---|
| Ít người bấm | Lượt bấm mong đợi ≥ 3 và thực tế ≤ 40 % mong đợi |
| Đang tụt | Trước ≥ 60 lượt hiện, nay ≤ 50 % |
| Người ta gõ câu khác | Câu đầu ≥ 10 lượt, gấp đôi từ khoá chính |
| Gần trang một | Vị trí 7,5–20, ≥ 15 lượt |
| Hai trang tranh một câu | ≥ 10 lượt, trang kia ≥ 50 % |
| Số còn ít | < 60 lượt hiện |
| Bài mới | < 21 ngày thì chỉ "chờ" |

Trạng thái chỉ mục khi bài không hiện: lỗi (chuyển hướng / trùng / chặn) · đã đọc không lập chỉ mục · chưa tải · đã lập nhưng không hiện. Mỗi loại một cách xử lý (B12).

## B11. Sửa hàng loạt bằng migration dữ liệu

Khi phải sửa nhiều bài, **không sửa tay trên production**. Viết migration Payload.
Ví dụ: `migrations/*_bai_khoi_tao`, `*_bv_1_gop_cum` (`lib/blog-vi-cum.ts`), `*_bv_2_viet_lai_tru` (`lib/blog-vi-tru.ts`).

Khuôn an toàn:

| Luật | Cách làm |
|---|---|
| Nội dung ở git | `src/bai-khoi-tao/…` (JSON); số liệu ở hộp dữ kiện engine, test khoá mọi số |
| Chạy lại không đổi | Ghi dấu (vd `BV-2`) vào ghi chú bài |
| Không đè người | Bỏ qua bài chưa đăng, bài có nháp đang sửa |
| Đi qua cùng cửa | Ghi nháp → `tuXuatBanNeuDat`; không đạt thì bản đang đăng giữ nguyên |
| Có `down` | Khôi phục phiên bản đã đăng ngay trước dấu (`hoanTacKw6t`) |
| Không làm hỏng deploy | Mỗi bài tự cam kết; lỗi chỉ ghi log |
| Thử trước | Script chạy trên Postgres thật với bản sao bài (`cms/tests/*-du-lieu-that.ts`) |
| Lô bài mới | `bai-khoi-tao/tao.ts`: đã có slug thì bỏ; kho ảnh lỗi thì chèn "[Ảnh chưa nhập"; mặc định không xuất bản |

Lưu ý từ dự án: một lần "không đè nháp" đã làm cả lô không chạy, vì máy đã để lại nháp ở mọi bài. Khi đó phải mở cờ `boQuaNhap` có chủ ý.

## B12. Việc hằng ngày của biên tập viên

### Buổi sáng (10 phút)

1. Đăng nhập, qua 2 bước.
2. Đọc bàn làm việc từ trên xuống.
3. **Lịch hẹn hỏng** → sửa lỗi, đăng hoặc hẹn lại.
4. **Bài gửi duyệt** → đọc, ghi "Cần sửa" hoặc Xuất bản.
5. **Bài máy đã tự đăng** → đọc. Ổn thì bấm Xuất bản. Kém thì Bỏ xuất bản.

### Viết một bài

1. Mở **Bản đồ từ khoá**, chọn câu chưa có chủ.
2. Viết bài mới: tiêu đề 20–70, từ khoá chính, mảng, loại bài.
3. Mở bài bằng câu "X là …". Viết "Trả lời nhanh" 40–80 chữ.
4. Thân ≥ 600 chữ, ≥ 2 H2, đoạn < 150 chữ, có danh sách hoặc bảng.
5. Chèn số liệu engine nếu có. Thêm ≥ 2 link nội bộ, có 1 link công cụ.
6. ≥ 3 hỏi đáp, ≥ 1 nguồn thật, ảnh bìa có alt.
7. Xem khung Kiểm định: hết ⛔, điểm ≥ 85. Bấm Kiểm trùng.
8. Xem trước → Gửi duyệt. Chủ biên xuất bản.

### Hằng tuần

| Việc | Cách |
|---|---|
| Sửa bài ít bấm / đang tụt | Sửa tiêu đề SEO và mô tả |
| Gỡ tranh từ khoá | Gộp bài: thôi xuất bản bài phụ, thêm slug của nó vào `slug_cu` bài chính (`slug_cu` ẩn trên form → làm bằng migration) |
| Đã đọc nhưng không lập chỉ mục | Gộp hoặc thêm phần riêng. Đừng chỉ bấm "yêu cầu lập chỉ mục" |
| Chưa tải | Đặt link từ trang đang có người đọc |
| Từ tháng 11 | Bấm "Soạn bản năm mới", đọc hết chỗ đánh dấu |

### Sửa một chữ trên trang

Trang website → "Muốn sửa gì trên web?" → dán câu → sửa → xem khung bên cạnh → Xuất bản.
Sửa menu, chân trang, banner: nhớ rằng **Lưu là lên web ngay**.

## B13. Bẫy đã gặp và cách sửa

| Bẫy | Hậu quả | Sửa / luật |
|---|---|---|
| Bỏ dấu toàn bộ khi so cụm cấm | "trùng số" bị coi là "trúng số", bài bị chặn | Chỉ chuẩn hoá oa/oe/uy; khớp trọn từ |
| Cấm cụm mà không xét ngữ cảnh | Bài cảnh báo lừa đảo bị chặn | Bỏ qua khi có lời ngăn trong cùng câu |
| Bài mỏng chỉ cảnh báo | 12 bài 230–345 chữ lên web | Chặn < 450 chữ, migration gỡ bài cũ |
| Webhook làm việc nặng trước khi trả lời | Nguồn ghi "Failed" dù bài đã lên | Ghi chữ, trả 200, phần nặng trong `after` |
| Tham số REST `exclude_h1=true` | Nguồn trả 422, cron chưa từng chạy | Dùng `1` |
| Slug nhập ngoài còn chữ "đ" | Web bỏ qua bài | Slug chuẩn không dấu + 308 qua `slug_cu` |
| Ảnh đối tác có chữ sai dấu | Không sửa được | CMS tự vẽ ảnh thay |
| Migration Ảnh sinh khi không bật S3 | Thiếu cột, mọi lần tải ảnh lỗi chung chung | Sinh migration với `S3_*` bật (giả cũng được) |
| Khoá S3 dán thừa ký tự / sai vùng | 403 SignatureDoesNotMatch | `cauHinhS3()` làm sạch biến; nút "Kiểm tra kho ảnh"; test S3 giả phải **kiểm chữ ký** |
| Tạo ảnh trong cùng giao dịch với bài | Kho lỗi → mất cả bài | Ảnh giao dịch riêng, chỗ thiếu là đoạn đánh dấu |
| Session pooler 5432 của Supabase (giới hạn 15) | Build lỗi, `/admin` 500 | Chạy qua cổng 6543, migrate giữ 5432 (`lib/chuoi-db.ts`, `scripts/migrate.mjs`), pool max 3 |
| `push` schema khi DB là production | `payload migrate` hỏi "data loss" và treo | Chỉ push khi DB ở localhost |
| Bước bỏ build dựa `VERCEL_ENV` | Bỏ qua cả bản main, CMS đứng ở bản cũ | `cms/scripts/bo-qua-build.mjs` xét nhiều tín hiệu |
| Next 16.4 nén mã máy chủ | Mọi lỗi thành "An unknown error occurred" | `turbopackMinify.server: false` |
| Collection có nháp không khai `readVersions` | Mọi tài khoản đọc được nháp | Luôn khai |
| `update` của Payload khi đồng bộ hệ thống | Có thể xuất bản nháp dở | Ghi ô hệ thống bằng SQL |
| Ngăn hẹn giờ chọn sẵn "Ẩn" | Hẹn đăng thành hẹn ẩn | Chọn sẵn "Xuất bản" cho bài chưa đăng |
| Khung nhập số trống hiểu là 0, sửa năm im lặng | Sai dữ liệu | "Không chắc thì đánh dấu" (CMS-16) |
| Coi điểm kiểm định là chất lượng SEO | Đăng nhiều, Google không giữ | Đo tỉ lệ chỉ mục, cửa nhịp đăng (`docs/AUDIT-INDEX-BLOG-2026-12.md`) |
| Máy viết đăng ồ ạt, trùng ý | Ăn thịt từ khoá, phải gộp 17 bài | Sổ từ khoá chặn từ cửa nhận (`docs/AUDIT-BLOG-VI-2026-12.md`) |
| Khối "bài liên quan" luôn lấy 3 bài mới nhất | Phần lớn bài không có link vào | 1 ô mới nhất + các ô còn lại chọn tất định theo URL (`web/lib/bai-xoay.ts`) |
| Sửa hàng loạt làm đổi `updatedAt` | `lastmod` mất tin cậy | Dùng `noi_dung_sua_luc` |

## B14. Checklist dựng lại ở dự án khác

1. CMS app riêng, schema DB riêng; web chỉ đọc; hai bí mật (webhook, xem trước).
2. Vai trò + 2 bước; quyền lọc ở database.
3. Vòng đời nháp → duyệt → đăng, `slug_cu`, thùng rác, phiên bản.
4. Một hàm kiểm định thuần dùng chung trình duyệt và máy chủ; ít lỗi chặn, nhiều cảnh báo.
5. Kiểm trùng bằng vân tay; sổ từ khoá một ý một trang.
6. Lớp phủ nội dung theo URL: sổ trang do code khai, ô trống = chữ trong code.
7. Mọi đường tự động đi qua **cùng một cửa** xuất bản; có nhịp đăng.
8. Số liệu trong bài lưu bằng mã, không gõ tay.
9. Sửa hàng loạt bằng migration có `down`.
10. Bàn làm việc là danh sách việc, nối số tìm kiếm thật.

**Cần thay khi mang đi:** danh sách cụm cấm, tên nội bộ, trang công cụ (regex `CONG_CU`), mảng, sổ từ khoá, trang trụ, slug tác giả mặc định, tên miền trong regex liên kết nội bộ.

---

# Phần C — CMS → Web, SEO, AI Search (AEO/GEO/AIO), dữ liệu có cấu trúc

Sổ tay để dựng lại ở dự án khác. Chỉ mô tả việc **mã đang làm** (HEAD). Đường dẫn tính từ gốc repo.

Mục lục: C1 CMS → Web · C2 URL, silo · C3 Metadata, noindex, trang lập trình · C4 JSON-LD, E-E-A-T, thực thể · C5 Sitemap, robots, llms.txt · C6 Nội dung AEO/GEO, ảnh · C7 Liên kết nội bộ · C8 Hiệu năng, bảo mật · C9 Đo lường · C10 Bộ rà, test · C11 Bài học · C12 Checklist dự án mới

## C1. Kiến trúc CMS → Web

### C1.1 Nguyên tắc
- CMS là app riêng (Payload, `cms/`). Web (Next.js, `web/`) **chỉ đọc** qua REST. Mọi lời gọi chạy ở máy chủ.
- CMS chỉ "báo có thay đổi" sang web. Không đẩy nội dung.
- CMS lỗi thì web vẫn đứng được. Luôn có chữ mặc định trong code.
- Ba nguồn nội dung: **kho tri thức trong git** (engine dựng trang lập trình) · **CMS** (bài viết, chữ và khối phủ lên trang) · **code** (chữ mặc định).

```
Kho tri thức (git) → Engine → Web ← CMS (REST, cache thẻ) 
                               ↑ webhook /api/cms/lam-moi
```

### C1.2 Tệp chính

| Việc | Tệp |
|---|---|
| Đọc CMS | `web/lib/cms.ts` |
| Phân biệt "không có" và "CMS hỏng" | `web/lib/cms-loi.ts` |
| Lọc HTML | `web/lib/cms-html.ts`, `web/lib/notfair-article.ts` |
| Phủ chữ / SEO / khối lên từng URL | `web/lib/noi-dung-trang.ts`, `web/lib/so-trang.ts` |
| Webhook làm mới cache | `web/app/api/cms/lam-moi/route.ts`, `cms/src/hooks/lamMoiWeb.ts`, `cms/src/lib/web.ts` |
| Xem trước nháp | `web/app/api/cms/xem-truoc/route.ts` |
| Bản chụp blog dự phòng | `web/scripts/chup-bai-blog.mjs` |

### C1.3 Cache và thẻ

| Dữ liệu | Cách cache |
|---|---|
| CMS thường | `revalidate: 300`, thẻ `cms` (+ `trang:<đường dẫn>`) |
| CMS xem nháp | `no-store`, dùng khoá API tài khoản "máy đọc" |
| Trang KB từ engine | `revalidate` 6 giờ (`web/lib/kien-thuc.ts`) |
| Hạn chờ CMS | 4 giây (bài), 1,5 giây (menu, chân trang, khối) |

Webhook (header bí mật, so `timingSafeEqual`): `revalidateTag("cms", {expire: 0})`, thẻ của trang vừa đổi, `revalidatePath` cho `/blog`, các sitemap, `llms.txt`; rồi báo IndexNow sau khi đã trả lời. Lưu nháp **không** gọi webhook.

Khoá đệm mục lục engine kèm mã commit deploy (`?b=<sha>`). Không có nó thì cụm trang mới bị 5xx vài giờ vì đệm dữ liệu sống qua các lần deploy.

### C1.4 Khi CMS hoặc engine hỏng

```ts
// web/lib/cms-loi.ts — chỉ 404 mới là "không có"
if (nem && status !== 404) throw new LoiCms(duong, status);
return null;
```

| Tình huống | Web làm gì |
|---|---|
| Khối phụ (menu, banner) lỗi | `null` → dùng bản trong code |
| Trang bài, CMS lỗi | đọc bản chụp lúc build; không có thì 5xx (không 404) |
| Danh sách blog, sitemap, RSS | dùng bản chụp |
| Trang KB, engine lỗi | ném `LoiEngine` → 5xx; chỉ 404/422 mới thành 404 |
| Mục lục engine rỗng | `noStore()`, không đệm bản rỗng |
| `/sitemap-cum-*` khi engine lỗi | 503 + `retry-after` |

Workflow `.github/workflows/giam-sat-blog.yml` kiểm CMS và trang blog mỗi 30 phút.

### C1.5 Lọc HTML
CMS sinh HTML từ Lexical nhưng web **vẫn lọc lại** (phòng tài khoản CMS bị lộ):
- Allowlist thẻ, thuộc tính, lớp CSS (`sanitize-html`). Không script, style nội dòng, form.
- `iframe` chỉ `youtube-nocookie` đúng mẫu mã 11 ký tự.
- Ảnh chỉ từ CMS / kho ảnh. Ảnh được `loading="lazy"`.
- Link ngoài thêm `rel="noopener noreferrer"`. Bài của đối tác trao đổi: link ra ngoài `rel="sponsored nofollow noopener noreferrer"`, link về site giữ follow.
- Sau khi lọc mới gắn `id` cho H2/H3 (mục lục, link neo).

### C1.6 Xem trước nháp
- Link: `HMAC(bí mật, "xem-truoc:<mục>:<hạn>")`, hạn khoảng 1 giờ.
- Draft mode của Next là một cookie cho cả site. Nên thêm **cookie phạm vi** ký riêng: chỉ đúng bài / trang đó được đọc nháp.
- URL nháp mang `?xem-nhap=1` để không bao giờ trúng HTML công khai đã đệm.
- Bài blog nháp: không phát JSON-LD, `noindex`.

### C1.7 Phủ nội dung theo URL
Thứ tự ưu tiên: **tài liệu CMS của đúng URL > mẫu cụm > chữ trong code**. CMS trống thì metadata trả về nguyên đối tượng gốc (`apDungSeo`). Biến `{tieu_de}` thay ở web; khối còn biến lạ `{x}` bị bỏ (không hiện chữ trần).

## C2. URL, silo, chuyển hướng

### C2.1 Quy tắc silo
- Trang công cụ là **trang trụ**: `/tu-vi`, `/bat-tu`, `/phong-thuy`…
- Kiến thức nằm dưới trụ: `/{mảng}/{cụm}/{trang}`. Breadcrumb đi đúng đường dẫn.
- Công cụ dùng chung (lịch, tuổi) giữ URL gốc. Không nhét vào hub (tránh chuyển hướng hàng nghìn URL lần hai).

### C2.2 Một từ khoá, một trang
- Mỗi từ khoá chính chỉ **một** trang sở hữu (title, H1, chữ link trỏ về).
- Trang chủ đứng tên thương hiệu + lĩnh vực chung, không nêu tên môn của trang trụ.
- Trang khác dùng từ khoá môn chỉ khi có bổ ngữ đổi ý định ("hợp đôi … hai người").

Cách giữ luật:

| Công cụ | Tệp |
|---|---|
| Sổ tiêu đề mọi trang | `web/lib/so-trang.ts` |
| Test tiêu đề trang chủ | `web/e2e/seo-k.spec.ts` |
| Bài blog trỏ về trang sở hữu từ khoá, ngay đầu bài | `web/lib/trang-tru-bai.ts` |
| Canonical tay cho bài trùng ý | ô `canonical` + `web/lib/canonical-khac.ts` |
| Sổ ý định + chặn bài máy trùng ý | `cms/src/lib/so-tu-khoa.ts` (`trungYDinh`) |
| Bản đồ từ khoá trong CMS | `/admin/ban-do-tu-khoa` |

### C2.3 Bảng chuyển hướng 308

| Nguồn | Áp cho |
|---|---|
| `web/lib/chuyen-huong.json` + `redirects()` trong `web/next.config.mjs` | đổi URL cụm và trang, cả bản `.md`, **một bước** |
| `web/lib/duong-silo.ts` `duongMoi` | chuẩn hoá link engine còn trả URL cũ |
| Trang bài blog | slug cũ (`slug_cu`), slug có dấu → slug không dấu |
| `/blog/trang/1`, `.../trang/1` | về trang 1 |
| Chuyên mục đã gỡ | về trang chuyên đề cùng môn (`duongThayChuyenMuc`) |
| Cặp số ngược thứ tự | về thứ tự chuẩn |
| `web/lib/duong-en.ts` `suaDuongLac` | URL Anh mang slug Việt |
| `web/proxy.ts` | `*.vercel.app` của production → tên miền chính |

Một nguồn JSON cho cả đường dẫn lẫn redirect. Đổi ở đó là đổi URL công khai, luôn kèm 308. Trong CMS còn có migration dữ liệu đổi `duong` của tài liệu phủ.

```js
// web/next.config.mjs — mỗi mục đổi URL sinh 3 luật
{ source: cu, destination: moi, permanent: true },
{ source: `${cu}.md`, destination: `${moi}.md`, permanent: true },
{ source: `${cu}/:trang`, destination: `${moi}/:trang`, permanent: true },
```

## C3. Metadata, canonical, ngôn ngữ, noindex

### C3.1 Hàm dùng chung

| Hàm | Tệp | Việc |
|---|---|---|
| `siteUrl`, `urlDayDu` | `web/lib/seo.ts` | build production mặc định tên miền chính, không bao giờ trỏ localhost |
| `metaTrang` | `web/lib/seo.ts` | title, description, canonical, OG, Twitter, ảnh |
| `tieuDeSeo` | `web/lib/tieu-de-seo.ts` | gắn thương hiệu, giữ ≤ 70, `<title>` khác H1 |
| `catMoTa` | cùng tệp | ≤ 160, cắt ở ranh giới từ |
| `apDungSeo`, `metaMacDinh`, `kemHreflang` | `web/lib/noi-dung-trang.ts` | phủ CMS, hreflang |
| `metaEn`, `metaTrangEn`, `tieuDeVua` | `web/lib/en/seo.ts` | bản tiếng Anh |

Luật tiêu đề: ≤ 54 ký tự thêm " · Tên đầy đủ"; 55–60 thêm " · Tên ngắn"; dài hơn bỏ vế cuối.

Bẫy Next: `openGraph` của trang **thay** bản layout, không gộp. Trang nào khai thì phải khai đủ.

Layout (`web/app/layout.tsx`): `metadataBase`, template tiêu đề, `robots` với `max-snippet: -1`, `max-image-preview: large`, thẻ xác minh Google / Bing qua env, link `llms.txt`.

### C3.2 `htmlLimitedBots`

```js
htmlLimitedBots: /.*/,   // web/next.config.mjs
```

Metadata luôn nằm trong `<head>` cho mọi user-agent. Lý do: CDN đệm HTML không tách theo user-agent; bản "stream" (metadata cuối `<body>`) do người xem ghi vào đệm sẽ trả cho bot không chạy JS.

### C3.3 Canonical và hreflang
- Canonical tự trỏ bằng đường dẫn tương đối.
- Bản `.md` gửi header `Link: <trang HTML>; rel="canonical"`.
- Phân trang: trang n canonical tự trỏ.
- Đa ngôn ngữ tự làm (không thư viện): thư mục `/en`, bảng cặp đường dẫn `web/lib/duong-en.json` (`mo` = đã mở, `rieng` = trang viết riêng, `la` = khớp đúng). `web/proxy.ts` rewrite URL Anh về trang Việt, đặt header `x-ngon-ngu`.
- hreflang hai chiều `vi` / `en` / `x-default` (bản gốc). Chỉ khai khi trang đích **cùng nội dung**, không trỏ về mục lục.
- Trang chưa mở bản Anh trả 404, không trả chữ Việt ở URL Anh.

### C3.4 Luật noindex

| Loại trang | Luật |
|---|---|
| Cá nhân: tài khoản, đăng nhập, nạp tiền, quản trị, thẻ chia sẻ, lời mời, quà | `noindex` + robots chặn |
| Trang chưa mở bán (hội viên, chuyên gia) | `noindex` khi công tắc tắt |
| Trang ngày | index −7 … +90 ngày (`NGAY_SAU` trong `web/lib/hoang-lich.ts`) |
| Lịch tháng | −12 … +24 tháng |
| Ngày tốt theo việc × tháng | tháng này … +6; tháng 0 ngày tốt → noindex |
| Trang theo tuổi | chỉ **một** năm sắp tới |
| Lịch âm | ±10 năm |
| Chuyên đề / chuyên mục không có bài, `/en/blog` rỗng | noindex |
| Bài nhờ canonical sang trang khác | coi như noindex cho sitemap, RSS, llms |
| Bản blog đối tác chưa biên tập (khi đã có CMS) | `noindex, follow` |
| Trang KB nháp có phần riêng < 30 % | `index=false` tự động |

Trang ngoài cửa sổ vẫn mở được (`noindex, follow`). **Cùng một hàm** quyết cả `robots` lẫn sitemap, nếu không hai bên sẽ lệch.

### C3.5 Trang lập trình và chốt chặn trang mỏng

| Cụm | Nguồn dựng |
|---|---|
| Trang KB (sao × cung, quẻ, số, lá bài…) | `engine/app/kb/trang.py`, `trang_*.py` |
| Trang tuổi, năm, ngày, tháng | engine RULES, `web/lib/{nam,tuoi-dan-gian,hoang-lich}.ts` |

Năm chốt chặn:
1. **Đo phần riêng**: tỉ lệ cụm 6 từ chỉ có ở một trang trong họ (`engine/app/kb/do_rieng.py`, ngưỡng `0.30`). Trang engine đo bằng `engine/scripts/do_rieng_cong_cu.py` (chỉ báo cáo).
2. **Dời phần chung** lên trang mẹ, trang con chỉ còn một câu + link.
3. **Gộp trang trùng** (46 trang theo năm sinh → 8 trang theo cung), 308 về neo.
4. **Nội dung bổ sung viết riêng** ở `bo_sung_<loại>.json` (`kb/bo_sung.py`; chuẩn: `docs/NOI-DUNG-BO-SUNG.md`): trả lời trước, một bảng thật, ≥ 250 chữ mới, hỏi đáp, trích sách có thật, test tự chặn.
5. **Ngày cập nhật thật**: băm nội dung từng trang vào `ngay_cap_nhat.json` (`scripts/ngay_cap_nhat.py`); test bắt quên chạy. Không gắn một ngày chung cho cả kho.

## C4. Dữ liệu có cấu trúc (JSON-LD)

Một component, escape `<`: `web/components/seo/JsonLd.tsx`. Gói nhiều nút bằng `goiLd()` → `@graph`.

### C4.1 Bảng mọi kiểu schema.org đang phát

| `@type` | Trang | Hàm / tệp |
|---|---|---|
| `Organization` (+`ContactPoint`, logo `ImageObject`, `founder`, `knowsAbout`, `sameAs`) | mọi trang | `ldToChuc` (`lib/seo.ts`), gắn ở `app/layout.tsx` |
| `WebSite` (`alternateName`, `keywords`) | mọi trang | `ldWebsite` |
| `Service` (+`ServiceChannel`, `Offer` 0 đồng) | trang công cụ; trang chủ có thêm `OfferCatalog` | `ldCongCu`, `ldUngDung` |
| `UseAction` + `EntryPoint` | trang công cụ | `components/seo/GioiThieuCongCu.tsx` |
| `WebPage` | công cụ, ngày, năm, tuổi, lịch âm, trang KB, trang đích | `ldTrangWeb`, `ldTrangWebEn`, inline |
| `CollectionPage` | cụm kiến thức, thư viện, hub, chuyên đề, chuyên mục, blog trang n | `TrangChuDe.tsx`, `TrangChuyenMuc.tsx`, … |
| `ItemList` / `ListItem` | hub, cụm, bảng tuổi theo năm, chuyên mục | cùng chỗ trên |
| `Article` | trang KB, cung phi, lá số mẫu | `TrangKienThuc.tsx`, `ldBaiEn` |
| `BlogPosting` / `NewsArticle` / `Article` | bài blog theo loại (`KIEU_LD`) | `components/blog/BaiCms.tsx`, `blog-en/BaiEn.tsx`, `app/blog/[slug]/page.tsx` |
| `Blog` | `/blog`, `/en/blog` | `TrangBlog.tsx`, `TrangDsEn.tsx` |
| `FAQPage` / `Question` / `Answer` | trang có hỏi đáp hiển thị | `ldHoiDap` |
| `BreadcrumbList` | gần như mọi trang | `ldDuongDan`, `ldDuongDanEn`; dữ liệu `lib/duong-dan.ts` dùng chung với breadcrumb hiển thị |
| `Person` | trang tác giả, đội ngũ, bài do chuyên gia ký, hỏi chuyên gia | `ldNguoi` (`lib/chuyen-gia.ts`) |
| `ProfilePage` | `/tac-gia/{slug}` | trang đó |
| `AboutPage` | `/gioi-thieu`, `/en/about` | trang đó |
| `DefinedTermSet` / `DefinedTerm` | từ điển | `app/tu-dien/page.tsx` |
| `ImageObject` | ảnh đại diện, ảnh tóm tắt, ảnh mẫu | `ldAnh`, `AnhTomTat.tsx` |
| `MediaObject` (bản .md) | hub | `app/huyen-hoc/page.tsx` |
| `CreativeWork` | `citation` của bài blog | `BaiCms.tsx` |
| `Thing` (+`sameAs` Wikipedia/Wikidata) | `about` | `ldThucThe`, `THUC_THE` |

**Cố ý không phát:** `WebApplication`/`SoftwareApplication` (Google đòi đánh giá sao; không bịa), `AggregateRating`, `Review`, `HowTo`, `Speakable`.

### C4.2 Đồ thị `@id`

| `@id` | Ai trỏ tới |
|---|---|
| `<site>/#to-chuc` | `publisher`, `provider`, `worksFor`, `mainEntity` của AboutPage |
| `<site>/#website` | `isPartOf` |
| `<site>/tac-gia/<slug>#nguoi` | `author`, `editor`, `reviewedBy`, `founder`, `ProfilePage.mainEntity` |
| `<url>#trang` | `Article.mainEntityOfPage` |
| `<url>#bai` | bài viết |
| `<url>#ung-dung` | `Service`; `WebPage.mainEntity`, `OfferCatalog` |
| `/tu-dien#<mã>` | từng thuật ngữ |

```ts
{ "@type": "Article", "@id": `${url}#bai`,
  mainEntityOfPage: { "@id": `${url}#trang` },
  author: { "@type": "Organization", name: "Ban biên tập …" },
  editor: { "@id": idChuyenGia("…") },
  publisher: { "@id": `${site}/#to-chuc` } }
```

### C4.3 E-E-A-T: ai được đứng tên

| Trạng thái bài | Hiển thị | Schema |
|---|---|---|
| Chuyên gia tự viết | "Tác giả: …" | `author` = Person |
| Chuyên gia đã đọc và duyệt | "Biên soạn & thẩm định: …" | `author` Person, `reviewedBy`, `lastReviewed` |
| Chủ biên duyệt xuất bản cả kho | "Ban biên tập … · Chủ biên … duyệt" | `author` Organization, **không** `reviewedBy` |
| Chưa thẩm định | "Ban biên tập" + chủ biên | như trên |

- Sổ thẩm định trong git: `engine/app/kb/data/tham_dinh.json`, sửa bằng script, không sửa tay.
- Không ghi chuyên gia là tác giả bài họ chưa đọc. Phần ban biên tập thêm vào bài chuyên gia ghi "Ban biên tập bổ sung".
- "Góc nhìn chuyên gia" chỉ do chính chuyên gia viết.
- Hồ sơ chỉ ghi điều người đó đã công bố (`web/lib/chuyen-gia.ts`).
- Lộ trình: `docs/EEAT-VA-CHUYEN-GIA.md`.

### C4.4 Entity SEO
1. **Một câu định nghĩa cố định** (`DINH_NGHIA_THUONG_HIEU` trong `lib/seo.ts`): "Tên (tên không dấu, tên miền) là … do … sáng lập: làm gì … — ranh giới". Dùng nguyên văn ở `Organization.disambiguatingDescription`, trang Giới thiệu, `llms.txt`, bio mọi mạng xã hội.
2. Tên trùng cụm từ thông thường thì luôn kèm tên miền.
3. `alternateName` đủ biến thể người dùng gõ (không dấu, viết liền).
4. `/gioi-thieu` là "nhà" của thực thể (`AboutPage` → `#to-chuc`); `mainEntityOfPage` trỏ về đó.
5. `sameAs` chỉ link thật, đặt qua env (`web/lib/van-hanh.ts`): `MXH_*`, `THUC_THE_SAME_AS`, `CHUYEN_GIA_SAME_AS_<SLUG>`.
6. `about` nối Wikipedia/Wikidata. Phải **tra và mở thử**; QID sai hại hơn thiếu (đã gặp bộ mã trỏ sai hoàn toàn).
7. Chỉ tạo mục Wikidata khi đã có nguồn độc lập.

## C5. Máy đọc: sitemap, robots, llms.txt, .md, IndexNow, RSS

### C5.1 Sitemap

| URL | Tệp | Chứa gì | Làm mới |
|---|---|---|---|
| `/sitemap.xml` | `app/sitemap.ts` | trang tĩnh, cụm, trang KB index, tuổi, năm, lịch, blog | 6 giờ |
| `/sitemap-ngay.xml` | route cùng tên | trang ngày trong cửa sổ (chừa 1 ngày hai đầu) | 6 giờ |
| `/sitemap-cum.xml` → `/sitemap-cum-<mã>.xml` | `lib/sitemap-cum.ts` | mỗi cụm KB một tệp | 6 giờ |
| `/sitemap-blog.xml` | route cùng tên | chỉ bài blog index | 1 giờ |
| `/sitemap-en.xml` | route cùng tên | bản Anh + hreflang trong sitemap | 6 giờ |

- Một URL nằm ở nhiều sitemap là hợp lệ. Tách để Search Console báo chỉ mục **theo cụm**.
- Sitemap con đặt ở gốc site (rewrite).
- `lastmod` chỉ khi có ngày sửa **thân bài** thật. Trang tĩnh không có `lastmod`.
- `sitemap-en` tạm bỏ trang dựng theo mẫu chưa có lượt hiện khi blog Việt dưới 60 % vào chỉ mục (`enGonTheoChiMuc`; tắt bằng `SITEMAP_EN_GON=0`).

### C5.2 robots.txt (`app/robots.ts`)

| Nhóm | Ví dụ | Quyền |
|---|---|---|
| Mọi bot | `*` | mở, chặn trang cá nhân, API, `/md/` |
| AI trả lời / tìm kiếm | OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, DuckAssistBot, MistralAI-User, meta-externalfetcher, Google-Extended | mở + `/llms.txt` |
| AI huấn luyện | GPTBot, ClaudeBot, anthropic-ai, CCBot, Applebot-Extended, Bytespider, meta-externalagent, cohere-ai, Amazonbot, GoogleOther… | `Disallow: /` |

- Đây là **lựa chọn kinh doanh**, không phải chuẩn. Dự án mới tự quyết.
- Google-Extended không tách được grounding với huấn luyện; chủ dự án chọn mở.
- `Allow` dài hơn thắng `Disallow` ngắn (cần `Allow: /hop-doi/cap-so` khi chặn `/hop-doi/`).
- Tham số chỉ đổi giao diện (`?cau=`, `?cach=`) bị chặn theo danh sách `lib/robots-tham-so.ts`. Giữ `/og?…` và `?tu=` (nếu chặn thì mạng xã hội mất ảnh xem trước).
- Test quét: URL trong sitemap không được bị robots chặn.

### C5.3 llms.txt (`lib/llms.ts`, `app/llms.txt/route.ts`)
Mục tiêu: AI trích đúng và **dẫn người dùng bấm về**.
- Mở bằng câu định nghĩa thương hiệu.
- Hướng dẫn cho AI: câu hỏi cá nhân thì chỉ tới công cụ, đừng đoán.
- Công cụ miễn phí → mục mùa vụ → "trả lời nhanh theo câu hỏi hay gặp" (câu hỏi → URL) → thư viện **mỗi cụm một dòng** (số trang, mẫu URL, một ví dụ) → bài viết ≤ 15.
- Link trỏ trang HTML, không trỏ `.md`. Giữ ≤ khoảng 15 KB. Không có `llms-full.txt`.
- `bocUrl`: bọc URL trần trong `<>`, mẫu `{…}` trong dấu code, để AI không dính dấu câu hay coi mẫu là link.

### C5.4 Bản Markdown `.md`
- `"<url>.md"` rewrite sang `app/md/[...duong]/route.ts`; `/index.md` = llms.txt.
- Dựng từ **cùng dữ liệu** với HTML (`lib/markdown.ts`): tiêu đề, URL, tác giả, ngày, trả lời nhanh, bảng, trích dẫn, hỏi đáp, nguồn, khối CMS.
- Header `Link: rel=canonical` về HTML để không trùng nội dung.
- HTML khai `alternates.types["text/markdown"]`, **chỉ khi** route trả được.
- `/pricing.md` (`lib/pricing-md.ts`): bảng giá đọc từ cấu hình thật, không lệch.

### C5.5 IndexNow (Bing, Yandex…; Google không dùng)

| Lúc nào | Tệp |
|---|---|
| CMS xuất bản / gỡ bài | `lib/indexnow.ts` (10 phút mới báo lại một URL) |
| Sau merge `web/**` | `.github/workflows/indexnow.yml` (toàn sitemap) |
| Hằng ngày | cùng workflow, `--ngay`: trang ngày 30 ngày tới + trang sửa trong 3 ngày |

Khoá công khai theo thiết kế, phục vụ ở `/indexnow.txt`. Dự án mới sinh khoá riêng.

### C5.6 RSS
`/blog/rss.xml`, `/en/blog/rss.xml`: RSS 2.0, 50 bài, bỏ noindex, có `category`, `enclosure`.

## C6. Cấu trúc nội dung AEO / GEO và ảnh

### C6.1 Khuôn một trang kiến thức (`components/kien-thuc/TrangKienThuc.tsx`)

| Thứ tự | Khối |
|---|---|
| 1 | Breadcrumb |
| 2 | H1 = câu người ta gõ |
| 3 | Ngày đăng / cập nhật, dòng tác giả (`data-nosnippet`) |
| 4 | **Trả lời nhanh** — đứng trước hình |
| 5 | Hình minh hoạ |
| 6 | (Góc nhìn chuyên gia) |
| 7 | Mục H2 có tên chủ thể; bảng thật; trích sách |
| 8 | Ảnh tóm tắt dọc |
| 9 | Hỏi đáp |
| 10 | Lời mời công cụ (`data-nosnippet`) |
| 11 | Đọc tiếp, trang kề trong cụm, bài viết liên quan |
| 12 | Nguồn, miễn trừ |

Trang công cụ cũng render ở máy chủ: H1, "Trả lời nhanh" (trong `<details>`), khối "Về công cụ" + hỏi đáp (`GioiThieuCongCu`). Công cụ chạy JS nhưng chữ phải có trong HTML máy chủ.

### C6.2 Luật viết cho máy trích
- Câu đầu "Trả lời nhanh" **tự đứng**: nêu tên đối tượng, mang một dữ kiện kiểm được.
- H2 tự đứng ("Mặt tối của quẻ Càn", không phải "Mặt tối"). H2 trang ngày mang ngày cụ thể.
- Bảng HTML thật, không ảnh chụp bảng.
- Nguồn ghi sách thật; nguyên văn chỉ khi chắc đúng chữ.
- FAQ: chỉ câu hiển thị trên trang; câu máy ghép lỗi phải sửa (`lib/faq-sua.ts`). Google đã bỏ rich result FAQ/HowTo cho đa số site; giữ FAQ vì người đọc và AI.
- `data-nosnippet` cho: lời mời, khung tác giả, chân ảnh QR, mục chung chung.
- Meta keywords đã bỏ.

### C6.3 Ảnh và SEO ảnh

| Loại | Route | Cỡ | Ghi chú |
|---|---|---|---|
| Ảnh chia sẻ theo mảng | `/og?tieu_de=&mang=` | 1200×630 | `anhBai()` |
| Ảnh ý chính trang KB | `/og/y-chinh` | 1080×1350 | ý chính lấy từ chính trang (`kb/y_chinh_tu_dong.py`) |
| Ảnh tóm tắt năm / lịch / tuổi | `/og/tom-tat` | 1080×1350 | chữ, `alt`, chú thích cùng một hàm `lib/tom-tat-anh.ts` |
| Bìa và biểu đồ bài blog | CMS vẽ (`cms/src/lib/anh-minh-hoa.ts`, `anh-bieu-do.ts`) | 1600×900 | chỉ số liệu có thật |

- Google Hình ảnh không lấy SVG nội dòng. Cần `<img>` thật, có `alt`, `figcaption`, `width`/`height`, `loading="lazy"`.
- `ImageObject` kèm bản quyền (`creator`, `creditText`, `license`, `acquireLicensePage`) — `banQuyenAnh()`.
- Ảnh có QR + tên miền để lan truyền vẫn dẫn về.
- Không dùng ảnh AI có chữ (sai dấu tiếng Việt).

## C7. Liên kết nội bộ

| Khối | Tệp | Luật |
|---|---|---|
| "Kiến thức {mảng}" ở trang trụ | `lib/kien-thuc.ts` `dsCumTru` | trụ trỏ xuống mọi cụm |
| Trang con → trụ | `NUT_CONG_CU` trong `TrangKienThuc.tsx` | chữ link đúng từ khoá trụ |
| "Xem thêm trong {cụm}" | `trangKe` | 8 trang kề, vòng tròn; chữ link = tiêu đề trang đích |
| Bài viết liên quan theo mảng | `components/blog/BaiLienQuanMang.tsx` + `lib/bai-xoay.ts` | ô đầu = bài mới, ô còn lại chọn tất định theo đường dẫn trang |
| Bài liên quan trong blog | `lib/cms.ts` `baiLienQuan` | chọn tay, thiếu thì gần nghĩa |
| Lưới cuối trang không ô trống | `lib/the-lap.ts`, `lib/loi-di-tiep.ts` | thẻ bù là lối đi có thật, biên tập trong CMS |

```ts
// web/lib/bai-xoay.ts — rải link đều, ổn định qua các lần đăng
const dau = ds[0], vong = ds.slice(1).sort(bySlug), tu = bam(duong) % vong.length;
return [dau, ...Array.from({ length: n - 1 }, (_, i) => vong[(tu + i) % vong.length])];
```

Trước bản này, ~700 trang cùng trỏ về 3 bài mới nhất; đa số bài không nhận link nào.

## C8. Hiệu năng và bảo mật (ảnh hưởng SEO)

### C8.1 CSP nonce + đệm CDN
| Vùng | Trang | Nonce | Đệm |
|---|---|---|---|
| Công khai (allowlist) | trụ, kiến thức, blog, lịch, pháp lý; không query | **ổn định** = HMAC(bí mật, mã deploy, đường dẫn) | `s-maxage=300`, SWR ≤ 1 giờ, không qua nửa đêm giờ VN |
| Riêng | tài khoản, thanh toán, quản trị, `/en`, có query | ngẫu nhiên | không |

- Tệp: `web/proxy.ts`, `web/lib/csp.ts`, `web/lib/vung-cache-cong-khai.ts`.
- Có cookie đăng nhập / xem nháp thì không **ghi** đệm.
- `script-src` giữ `'strict-dynamic'`. Không đổi an toàn lấy tốc độ bằng `unsafe-inline`.
- Thiếu bí mật trên Vercel → không đệm.
- Deploy mới = khoá đệm mới.

### C8.2 Sự cố prefetch
Mọi trang render động, nên mỗi `next/link` trong khung nhìn = một lần chạy hàm. Một lượt xem sinh 40–100 lượt gọi; hết hạn mức gói, site và CMS bị tạm dừng.
- Sửa: mọi link qua `components/khung/Lien.tsx` (`prefetch={false}`).
- Test `e2e/khong-prefetch.spec.ts` cấm import `next/link`.
- `proxy.ts` chỉ chạy cho trang (bỏ ảnh, tệp tĩnh, `/og`, API).

### C8.3 Hoãn đo lường
`lib/cho-ranh.ts`: PostHog, GTM, client đăng nhập chỉ nạp khi người dùng tương tác hoặc 8 giây sau `load`. Đổi lại: khách thoát sớm không được đo.

### C8.4 Khác
- Header bảo mật nền ở `next.config.mjs`; HSTS.
- `lib/lam-sach-url.ts`: thay mã thẻ / lời mời trong URL bằng `:ma` trước khi gửi đo lường.
- Proxy đặt `x-robots-tag: noindex` cho quản trị.
- Vercel Ignored Build Step (`web/scripts/bo-qua-build.mjs`): Redeploy cùng commit phải vẫn build (biến `NEXT_PUBLIC_*`).

## C9. Đo lường

### C9.1 Search Console và URL Inspection
- `web/lib/so-lieu-ngoai.ts`: tài khoản dịch vụ Google **chỉ đọc**, tự ký JWT, không thư viện. Env `GOOGLE_SERVICE_ACCOUNT_JSON`, `GA4_PROPERTY_ID`, `POSTHOG_*`.
- Search Console có hai loại mục (URL-prefix và domain). Web tự chọn mục tài khoản xem được (`chonMuc`).
- `lib/gsc-blog.ts`: gom số theo bài, phân loại chỉ mục: `da_lap`, `tai_chua_lap`, `chua_tai`, `chuyen_huong`, `trung`, `chan`, `loi`.
- CMS đọc qua `/api/cms/google` → hiện "Google nói gì về bài này" và bàn làm việc (`cms/src/lib/google-bai.ts`). **Khoá Google chỉ ở web.**

| Trạng thái | Nghĩa | Việc làm |
|---|---|---|
| Lỗi / trùng / chặn | kỹ thuật | sửa trước |
| Đã tải, không lập chỉ mục | chưa đáng giữ | gộp hoặc viết thêm phần riêng |
| Chưa tải | đang xếp hàng | cần link, không cần sửa chữ |
| Đã lập, không hiện | chưa đúng câu người ta gõ | đổi từ khoá |

`web/scripts/phan-loai-gsc.mjs Table.csv`: phân loại file xuất Search Console theo cụm.

### C9.2 Sự kiện liên quan SEO (PostHog, `lib/do-luong.ts`)

| Sự kiện | Dùng để |
|---|---|
| `landing_viewed{nguon, loai, den_tu, ai}` | tách trang kiến thức; nguồn AI (ChatGPT, Perplexity…) bằng **mã**, không gửi URL giới thiệu (`lib/nguon-vao.ts`) |
| `reading_started` / `reading_completed` | SEO → dùng công cụ |
| `cross_cta_viewed/clicked{tu, den}` | blog / trang → công cụ |
| `end_cta_viewed/clicked` | khối cuối trang (`components/khung/DoKhoiCuoi.tsx`) |
| `share_clicked`, `referral_signup` | link chia sẻ `?tu=` |

Chỉ gửi mã. Thuộc tính đi qua danh sách cho phép.

## C10. Công cụ kiểm và test chặn

### C10.1 Bộ rà `web/scripts/kiem-tra-seo.mjs`
```
node scripts/kiem-tra-seo.mjs https://ten-mien
node scripts/kiem-tra-seo.mjs … --mau 200     # quét mẫu ổn định
node scripts/kiem-tra-seo.mjs … --chi-en      # chỉ bản Anh
```
Đọc như GPTBot (không chạy JS). Kiểm: HTTP, title/description/canonical trong `<head>`, noindex trong sitemap, robots chặn URL sitemap, H1/H2/nhảy cấp/heading rỗng, nội dung < 300 chữ, ít link nội bộ, OG, JSON-LD (Article thiếu tác giả/ảnh; loại ứng dụng không đánh giá), ảnh thiếu alt, link hỏng, hreflang hai chiều, chữ Việt lọt vào bản Anh, TTFB p50/p90/p99. Lỗi → mã thoát 1. Chạy tay trên site thật bằng workflow "Kiểm tra SEO".

### C10.2 Test e2e giữ luật (`web/e2e/`)

| Spec | Giữ gì |
|---|---|
| `seo*.spec.ts`, `seo-sr.spec.ts` | tiêu đề, H1, schema, `.md`, sitemap, `head` cho Chrome lẫn Googlebot |
| `quy-hoach-url.spec.ts` | URL cũ 308 một bước |
| `aud-geo.spec.ts` | trả lời nhanh trước hình, cửa sổ index, llms.txt gọn |
| `eeat.spec.ts` | đúng người đứng tên, không lộ chi tiết nội bộ |
| `csp.spec.ts`, `q-index.spec.ts` | nonce, đệm, chặn XSS |
| `khong-prefetch.spec.ts` | không prefetch |
| `noi-dung-trang.spec.ts` | mọi URL sitemap sửa được ở CMS |

### C10.3 Kiểm định bài trong CMS (`cms/src/kiem-dinh/kiem-dinh.ts`)
Luật cố định, không AI. Bốn nhóm: `seo` (tiêu đề, meta, slug, từ khoá, độ dài, link, alt), `geo` (trả lời nhanh, hỏi đáp, tiêu đề dạng câu hỏi, nguồn, định nghĩa), `eeat` (chữ ký, tác giả), `noi_dung` (cụm cấm, tên bệnh, tên nội bộ, giọng AI). Lỗi **chặn xuất bản**: dưới 450 chữ (trừ tin tức), vượt ranh giới nội dung, ký thẩm định thiếu dữ kiện, ảnh chưa nhập, tên nội bộ.

**Cửa nhịp đăng** (`cms/src/lib/nhip-dang.ts`): bài máy viết đạt điểm vẫn giữ nháp khi < 60 % bài đã vào chỉ mục, hoặc đã đăng 3 bài trong 7 ngày.

## C11. Bài học — lỗi đã mắc

### C11.1 Điểm on-page cao **không** nghĩa là được lập chỉ mục hay có traffic
Nguồn: `docs/AUDIT-INDEX-BLOG-2026-12.md` (đo 25/12/2026).
- 116/116 bài không lỗi kỹ thuật, điểm kiểm định cao, mà nhiều bài không hiện trên Google.
- Điểm đó chỉ chấm **hình thức**. Google quyết theo: có ai tìm không · bài có gì riêng · site có được nơi khác nhắc không · người đọc có ở lại không.
- Bốn nguyên nhân: tên miền mới, 0 link ngoài · đăng nhanh hơn sức thu thập (58 bài trong một tháng) · link nội bộ dồn vào 3 bài mới · bài trùng ý.
- "Page with redirect" cho URL cũ là bình thường. Kiểm đúng URL chuẩn.

Luật rút ra:
1. Gọi đúng tên: **điểm hình thức**.
2. Đăng theo tỉ lệ chỉ mục, không theo lịch.
3. Kiểm chỉ mục bằng API, không dán link tay.
4. Mỗi bài mới phải có link vào từ ngoài blog.
5. Không sửa hàng loạt nếu thân bài không đổi (hỏng `lastmod`).
6. Trước khi mở cụm mới hay ngôn ngữ mới, xem cụm cũ đã vào chỉ mục chưa.
7. "Đã tải, không lập chỉ mục" → gộp hoặc viết thêm, không bấm yêu cầu lại.

### C11.2 Lỗi kỹ thuật

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| robots chặn cả cụm có trong sitemap | hơn 40 trang không index được | test robots ↔ sitemap |
| CMS sập → 404 | Google có thể bỏ URL | 404 chỉ khi thật không có; 5xx + bản chụp |
| Engine khởi động lại → hàng trăm trang 404 | như trên | ném lỗi 5xx |
| Đệm mục lục rỗng 6 giờ | sitemap thiếu | không đệm bản rỗng; khoá đệm theo deploy |
| Metadata stream + đệm CDN | bot thấy `<head>` thiếu title | `htmlLimitedBots: /.*/` |
| Prefetch trên trang động | site bị tạm dừng | `prefetch={false}` |
| Đổi URL hàng loạt 3 lần trong một tháng | tốn suất thu thập | quy hoạch URL **trước** |
| ~1.400 URL trên tên miền vài tuần tuổi, 80 % theo mẫu | hàng đợi dài | mở cụm từ từ, thu cửa sổ ngày |
| Mở thêm hơn nghìn URL tiếng Anh khi bản chính chưa index | loãng suất | mở từng cụm |
| Sitemap và robots dùng hai luật | trang index mà thiếu sitemap, hoặc ngược | một hàm chung |
| `WebApplication` không đánh giá | lỗi rich result | `Service` |
| `<title>` trùng H1 | báo trùng | `tieuDeSeo` |
| "Trả lời nhanh" nằm sau hình và khung tác giả | câu trả lời bị chôn | đưa lên, `data-nosnippet` khối phụ |
| Máy ghép "… là gì?" vào mọi mục | schema FAQ vô nghĩa | luật + sửa lúc hiển thị |
| Heading chung lặp ở mọi trang cụm | H2 không tự đứng | H2 mang tên chủ thể |
| Slug còn chữ "đ" | URL xấu, trùng | một hàm slug chung CMS và web |
| Trang đúng trang 1 mà 0 nhấp | tiêu đề không trả lời câu gõ | sửa theo truy vấn thật |
| Trang chủ tranh từ khoá trang dịch vụ | Google trả trang chủ | một từ khoá một trang |

Ghi chú: tài liệu `docs/AUDIT-*` là ảnh chụp theo ngày. Vài số đã đổi (cửa sổ trang ngày từ +400 còn +90; `llms-full.txt` đã bỏ). Chú thích trong mã cũng có chỗ cũ (`trang.py` ghi ngưỡng 20 %, giá trị thật 30 %). **Tin mã, không tin chú thích.**

## C12. Checklist dựng dự án mới

### Ngày 0 — quyết định
- [ ] Tên miền chính; câu định nghĩa thương hiệu.
- [ ] Sơ đồ silo: trụ → cụm → trang. Sổ từ khoá "một ý một trang".
- [ ] Chính sách bot AI (trả lời / huấn luyện).
- [ ] Ai đứng tên, ai thẩm định, ghi thế nào khi chưa thẩm định.
- [ ] Vùng nội dung cấm và luật kiểm.

### Nền kỹ thuật
- [ ] Trang render ở máy chủ; chữ chính có trong HTML khi tắt JS.
- [ ] `siteUrl`, `metaTrang`, hàm tiêu đề, một component JSON-LD.
- [ ] `Organization` + `WebSite` với `@id` cố định; breadcrumb chung dữ liệu với HTML.
- [ ] `robots`, sitemap theo cụm, RSS, `llms.txt`, `.md` + header canonical, IndexNow.
- [ ] File JSON chuyển hướng dùng chung.
- [ ] 404 đúng 404, sự cố là 5xx.
- [ ] Link nội bộ không prefetch nếu trang render động.
- [ ] Quyết sớm CSP và đệm CDN.
- [ ] `htmlLimitedBots` nếu dùng Next và đệm HTML.

### CMS
- [ ] Web chỉ đọc; webhook có bí mật; thẻ cache.
- [ ] Lọc HTML ở web. Xem nháp ký HMAC, có hạn, theo từng trang.
- [ ] Chữ mặc định trong code khi CMS trống hoặc sập; bản chụp bài lúc build.
- [ ] Trường: slug cũ, canonical, noindex, trả lời nhanh, hỏi đáp, nguồn, kiểu ký, ngày sửa thân bài.

### Nội dung
- [ ] Mỗi trang: H1 = câu hỏi, trả lời nhanh tự đứng, ≥ 1 dữ kiện riêng, bảng, nguồn, lối đi tiếp.
- [ ] Đo phần riêng trước khi cho index; ngưỡng và cửa sổ ngày ngay từ đầu.
- [ ] Ngày cập nhật thật.
- [ ] Ảnh `<img>` có alt; OG theo mảng.

### Trước và sau khi mở
- [ ] Chạy bộ rà: 0 lỗi.
- [ ] Xác minh Search Console (domain) + Bing; gửi các sitemap.
- [ ] Kế hoạch backlink và kênh chính thức (`sameAs`). Mã không làm thay được.
- [ ] Mở ít trang trước (trụ + hub), đợi vào chỉ mục rồi mở cụm mẫu.
- [ ] Hằng tuần: tỉ lệ chỉ mục theo cụm, truy vấn trang 1 không nhấp, lượt từ AI.

*Tài liệu nguồn để đọc sâu:* `docs/QUY-HOACH-URL.md`, `docs/KIEN-TRUC-NOI-DUNG-TRANG.md`, `docs/EEAT-VA-CHUYEN-GIA.md`, `docs/NOI-DUNG-BO-SUNG.md`, `docs/BO-NHAN-DIEN-THUC-THE.md`, `docs/AUDIT-AIO-SEO-2026-10.md`, `docs/AUDIT-INDEX-2026-11.md`, `docs/AUDIT-SEO-GEO-2026-11.md`, `docs/AUDIT-SEO-TRANG-DICH-VU-2026-11.md`, `docs/AUDIT-INDEX-BLOG-2026-12.md`.

---

## 7. Triển khai — việc của chủ dự án (cũng ghi ở `docs/VIEC-CUA-ANH.md` mục CMS)

Danh sách biến đầy đủ, kể cả phần tuỳ chọn: A12.

1. **Supabase** → Storage → tạo bucket **`cms-media`**, bật Public. Project Settings → Storage → **S3 Connection** →
   tạo Access key.
2. **Vercel** → Add New Project → chọn repo này, **Root Directory = `cms`**. Build Command để mặc định (`vercel-build`
   tự chạy migration rồi build). Thêm biến theo `cms/.env.example`:

   | Biến | Giá trị |
   |---|---|
   | `DATABASE_URI` | chuỗi **Session pooler** của Supabase (cổng 5432 — dùng cho `payload migrate`; lúc chạy CMS tự đổi sang cổng Transaction 6543, `src/lib/chuoi-db.ts`) |
   | `PAYLOAD_SECRET` | `openssl rand -base64 48` |
   | `CMS_URL` | `https://cms.hieuban.com` |
   | `WEB_URL` | `https://hieuban.com` |
   | `CMS_EMAIL_QUAN_TRI` | email của anh |
   | `CMS_WEBHOOK_SECRET`, `CMS_PREVIEW_SECRET` | hai chuỗi ngẫu nhiên |
   | `CRON_SECRET` | chuỗi ngẫu nhiên |
   | `S3_*` | thông tin bucket `cms-media` vừa tạo |

3. **Tên miền**: thêm `cms.hieuban.com` vào project CMS (bản ghi CNAME ở GoDaddy như mục A).
4. Mở `https://cms.hieuban.com/admin` → tạo tài khoản đầu tiên bằng đúng email đã khai báo.
5. Trong CMS: Ban biên tập → tạo tài khoản **"Web hieuban.com"**, vai trò **Máy đọc**, tick **Enable API Key** → chép khoá.
6. **Vercel project web** thêm:

   | Biến | Giá trị |
   |---|---|
   | `CMS_URL` | `https://cms.hieuban.com` |
   | `CMS_API_KEY` | khoá vừa chép |
   | `CMS_WEBHOOK_SECRET`, `CMS_PREVIEW_SECRET` | **giống hệt** bên CMS |
   | `CMS_ANH_URL` | `https://<project>.supabase.co/storage/v1/object/public/cms-media` |

   Sau đó Redeploy.
7. **Lịch xuất bản:** Vercel Hobby chỉ cho cron 1 lần/ngày (`vercel.json` đặt 08:00 giờ VN). Bài hẹn giờ lên trong
   ngày đó. Lên Vercel Pro (GĐ2) thì đổi lịch thành mỗi 5 phút.

Không đặt các biến trên thì web chạy như cũ (blog chỉ có NotFair). CMS lỗi hoặc chậm quá 4 giây thì `/blog` bỏ qua
bài CMS, trang không vỡ.

## 8d. Chỉ build bản chính thức trên Vercel (2026-10-12)

`cms/vercel.json` → `ignoreCommand: node scripts/bo-qua-build.mjs`: bỏ qua mọi bản Preview (nhánh PR). Lý do: bản Preview
không có biến môi trường (kiem-env dừng build), và nếu đặt biến trỏ DB thật thì `payload migrate` của nhánh PR sẽ chạy lên
DB thật trước khi merge. Kiểm thử CMS cho PR do GitHub Actions job `cms` đảm nhận (Postgres riêng). Cần xem trước giao
diện CMS → tạo DB riêng rồi bỏ dòng `ignoreCommand`.

**Sự cố 2026-10-12:** bản đầu dùng `[ "$VERCEL_ENV" != "production" ]` → Vercel bỏ qua CẢ bản main ("Canceled by
Ignored Build Step" từ #83 tới #89) → cms.hieuban.com đứng ở bản #81 (không có Giao diện website, Trang đích, MFA…).
Script mới build khi `VERCEL_ENV`/`VERCEL_TARGET_ENV` = production **hoặc** nhánh = `main` (đổi bằng env
`CMS_NHANH_CHINH`), không đọc được gì thì vẫn build; luôn in giá trị ra log build. Đã thử đường nâng cấp DB thật: DB ở
trạng thái #81 có dữ liệu → `vercel-build` chạy 5 migration mới + build xanh.

**Không bao giờ chạy `npm run dev` của CMS trỏ vào Supabase thật**: Payload sẽ "push" schema và ghi dấu `dev` vào
`payload_migrations` → lần build sau `payload migrate` dừng hỏi "data loss (y/N)" và treo. Cấu hình nay chỉ push khi DB ở
localhost (`DB_TREN_MAY` trong `payload.config.ts`).

## 9. Lộ trình đã làm

> Mã CMS-2…CMS-5 dưới đây là **lộ trình**. Việc đã làm ngoài lộ trình mang tên riêng: CMS-CTV (cộng tác viên, tiếng Việt,
> video), CMS-GD (giao diện website + phân vai, mục 0).

| Mã | Việc | Khâu |
|---|---|---|
| CMS-2 ✅ | AI soạn nháp từng đoạn trong CMS (khung "Trợ lý AI" cột phải → `/api/bai-viet/soan-nhap` → engine `/v1/quan-tri/soan-nhap`, kèm kiểm định; người viết tự chép vào bài) · MFA TOTP (`cms/src/lib/totp.ts`, node:crypto, RFC 6238; màn `/admin/xac-thuc-2-buoc`; cookie ký `cms-mfa` 8 giờ; thiếu cookie → `vaiTro()` = null; bắt buộc Quản trị/Chủ biên khi `CMS_BAT_BUOC_MFA=1`; sai 5 lần khoá 15 phút; chặn dùng lại mã; Quản trị đặt lại khi mất máy) | 1 |
| CMS-3 ✅ | Trang đích (landing) dựng bằng khối — collection **Trang đích** (nhóm Giao diện website): 6 khối (đầu trang, thẻ công cụ, danh sách bài, hỏi đáp → FAQPage, lời mời bạn nhận Sao, đoạn văn), link chỉ trong site, nháp + lịch xuất bản, `het_han` → web báo kết thúc + noindex + rời sitemap. Web: `/su-kien/{slug}` | 4 |
| CMS-4 ✅ | "Bài liên quan theo nghĩa" — **không dùng pgvector/AI**: vectơ từ khoá có trọng số (âm tiết + cụm 2 âm tiết, tiêu đề/từ khoá/thẻ/tiêu đề mục nặng hơn thân bài) tính khi lưu (`cms/src/kiem-dinh/vecto.ts`, trường `vecto`), web xếp cosine + idf (`web/lib/lien-quan.ts`) khi Chủ biên không chọn tay. Khung **Gợi ý liên kết nội bộ** khi viết: bài CMS + mọi trang kiến thức/công cụ (`/api/lien-ket-noi-bo` của web) xếp theo độ gần. pgvector để sau khi > 1.000 bài hoặc cần tìm theo câu hỏi tự nhiên | 1–2 |
| CMS-5 ✅ | Web lên **Next 16.3.8** (cùng bản với `cms/`): `middleware.ts` → `proxy.ts` (hàm `proxy`, Node runtime — CSP nonce, làm mới phiên, 308 *.vercel.app giữ nguyên), `revalidateTag(tag, { expire: 0 })` (xoá cache ngay như cũ). Sentry 11, notfair-nextjs-blog nhận Next 16 không cần đổi; build Turbopack mặc định, không cảnh báo | nền móng |

Sau lộ trình trên: CMS-9 (vá quyền, thùng rác, lịch sử cấu hình) · CMS-10 (sửa trang ngay trên web thật) · CMS-11 (bàn
làm việc, bản đồ từ khoá, hẹn giờ gần đúng) · CMS-12 (dọn trang quản trị web) · CMS-13 (khối số liệu engine) · CMS-14
(soạn bản năm mới) · CMS-15 (số Search Console trong bài) · CMS-16 (vá bản năm mới, quyền, lịch hẹn) · IDX-1 (trạng thái
chỉ mục, nhịp đăng). Web và CMS hiện ở Next 16.4.6. Chi tiết từng đợt: bảng "Quyết định đã chốt" trong `CLAUDE.md`.
