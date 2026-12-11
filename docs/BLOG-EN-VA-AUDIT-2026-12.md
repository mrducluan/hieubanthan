# BLOG-EN — audit hệ thống blog (VI + EN) cho SEO / AEO / GEO / Brand SERP và mở blog tiếng Anh — 2026-12-11

Chủ dự án hỏi "vì sao trang EN không có blog" rồi giao: phân tích hiện trạng thật chi tiết (ưu, nhược), đề xuất nâng cấp,
sau đó làm blog tiếng Anh cẩn thận. Khâu của vòng tăng trưởng: **THU HÚT** (thị trường tìm kiếm tiếng Anh + trích dẫn AI) →
công cụ bản Anh. Đo bằng: hiển thị / nhấp Search Console cho `/en/blog/*`, `landing_viewed` trang vào `/en/blog/*`,
`cross_cta_clicked{tu: blog_en}`.

## 1. Tóm tắt

- **Vì sao EN không có blog**: không phải lỗi. Giai đoạn 10 của EN-ALL ("CMS + Blog") chưa làm: `/blog` trong
  `web/lib/duong-en.json` để `mo: false`, không có trang dưới `app/en/blog`. Phía CMS đã sẵn (ô "Ngôn ngữ" vi/en, `ban_goc`,
  lọc bài EN khỏi `/blog`). Kết quả: bài tiếng Anh viết trong CMS **không có chỗ hiện**, `/en/blog` trả 404, sitemap-en không
  có bài nào.
- **Blog tiếng Việt mạnh về khung** (schema, chữ ký E-E-A-T, Trả lời nhanh, mục lục, CTA theo mảng, phân trang, RSS,
  IndexNow, bản chụp khi CMS sập) nhưng có **3 lỗi nội dung làm hại AEO / E-E-A-T** đang chạy trên production (mục 3).
- **Đã làm trong PR này**: blog tiếng Anh đầy đủ (mục lục, bài, chuyên mục, chủ đề, phân trang, RSS, sitemap, llms.txt,
  hreflang hai chiều với bài Việt tương ứng, xem trước nháp, webhook) + sửa câu hỏi FAQ lỗi "… là gì?" ở cả CMS lẫn web.

## 2. Hiện trạng đo được (2026-12-11, đọc trên hieuban.com + mã nguồn `main` 252748e)

| Hạng mục | Tiếng Việt | Tiếng Anh |
|---|---|---|
| Số bài | 76 bài, 4 trang phân trang (24 bài/trang) | **0** — `/en/blog` 404 |
| Chủ đề (mảng) | Thần số 20 · Tử vi 14 · Phong thuỷ 13 · Bát tự 11 · Lịch & tuổi 8 · Kinh Dịch 6 · Hợp đôi 2 · Nhân tướng 1 · Chiêm tinh 1 | — |
| Sitemap | `/sitemap.xml` có bài + chuyên mục + `/blog/mang/*` + phân trang | `/sitemap-en.xml` ~250+ URL, **không có bài nào** |
| llms.txt | mục "Bài viết" liệt kê 15 bài | mục "English (/en)" không có bài |
| hreflang bài | không khai (chưa có bản Anh) | — |
| Menu / chân trang EN | — | đã chuẩn bị sẵn chữ "Blog", tự hiện khi mở đường dẫn |
| CMS | `ngon_ngu` vi/en, `ban_goc` (hreflang), slug duy nhất theo (ngôn ngữ, slug), kiểm định chạy cả bản Anh | sẵn |

## 3. Đánh giá — ưu và nhược theo bốn trục

### 3.1 SEO kỹ thuật
**Ưu**
- Bài CMS có schema theo loại (`BlogPosting` / `NewsArticle` / `Article`), `datePublished` + `dateModified` thật,
  `wordCount`, `citation`, breadcrumb, FAQPage khi có hỏi đáp.
- URL chuẩn không dấu (BLOG-7), slug cũ 308 một bước, phân trang canonical tự trỏ, chuyên mục trống noindex.
- CMS sập không thành 404 (BLOG-15: bản chụp + 5xx tạm thời) — Google không bỏ URL.
- IndexNow báo ngay khi xuất bản.

**Nhược**
- **Bản Anh = 0**: mất toàn bộ cụm tìm kiếm thông tin tiếng Anh ("what is BaZi", "Zi Wei Dou Shu palaces",
  "I Ching coin method", "Kua number"…) trong khi công cụ bản Anh đã mở — trang công cụ không có bài dẫn vào.
- **Trùng ý định blog ↔ trang kiến thức (SEO-1)**: vd `/blog/than-so-hoc-so-7` ("Thần số học số 7 là gì?") và
  `/than-so/y-nghia-so/so-7` cùng nhắm "thần số học số 7"; bài blog chỉ link về mục lục `/than-so/y-nghia-so`, không link
  về trang `so-7`. Tương tự số 5, 9, "Bát tự là gì", "Phong thuỷ là gì". → đề xuất mục 5, P1.
- Bài blog chưa khai `about` (thực thể Wikipedia / Wikidata) như trang kiến thức (SEO-K mục 7) — chỉ có `articleSection`.

### 3.2 AEO (trả lời trong Google / trợ lý)
**Ưu**: khối "Trả lời nhanh" 40–80 chữ ngay dưới sapo, H2 dạng mục rõ, bảng thật trong bài, FAQPage.

**Nhược — lỗi đang chạy trên production**
- **Câu hỏi FAQ sai ngữ pháp**: bộ chuẩn hoá CMS (RY-3, `hoiDapTuMuc`) ghép máy móc "{tên mục} là gì?" →
  "Vì sao nên hiểu số 7 trong thần số học **là gì?**", "Con số 7 đại diện cho điều gì **là gì?**", "Cách tính và tra cứu …
  **là gì?**". Các câu này đi thẳng vào schema FAQPage → trợ lý AI / Google đọc câu hỏi vô nghĩa, giảm độ tin của cả trang.
  **Đã sửa trong PR này** (mục 4.3).

### 3.3 GEO (được AI trích và dẫn về)
**Ưu**: llms.txt có mục bài viết, bản `.md` của bài, robots tách bot AI trả lời (mở) và bot huấn luyện (chặn).

**Nhược**
- llms.txt chỉ có 15/76 bài (chỉ bài bật "đưa vào llms"), mục English không có bài.
- **Bài không có danh mục nguồn** dù chữ ký ghi "Biên soạn từ sách và tài liệu tham khảo, ghi rõ nguồn" (đã thấy ở
  `/blog/bazi-bat-tu`, `/blog/than-so-hoc-so-7`) → lời hứa trên trang không khớp nội dung; AI và người duyệt chất lượng
  đều thấy. → đề xuất P0: chữ ký chỉ ghi "ghi rõ nguồn" khi bài CÓ mục Nguồn (sửa ở mục 5).
- Hai bản ngôn ngữ chưa nối nhau → AI không biết bài Anh là bản dịch của bài Việt nào. **Đã làm**: hreflang + schema
  `translationOfWork` / `workTranslation`.

### 3.4 Brand SERP (kết quả khi người ta gõ "Hieuban" / "Hiểu Bản Thân")
**Ưu**: Organization một `@id` cho cả site, `DINH_NGHIA_THUONG_HIEU_EN` thống nhất, trang About / Contact / Editorial bản Anh.

**Nhược**
- Người tìm "Hieuban" bằng tiếng Anh chỉ thấy trang công cụ; không có bài nào nói "Hieuban là ai, viết theo phương pháp nào"
  ngoài About. Blog EN có bài gắn `publisher` = Organization `@id` → Google có thêm trang tiếng Anh nối về thực thể.
- `sameAs` mạng xã hội vẫn chờ env `MXH_*` (SEO-K M3) — đây là việc của anh, quan trọng nhất cho Knowledge Panel.
- Hai cách gọi "Hieuban" / "Hiểu Bản Thân" / "Hieu Ban Than": bản Anh dùng "Hieuban", `alternateName` đã khai — giữ nguyên.

## 4. Đã làm trong PR này

### 4.1 Blog tiếng Anh
| URL | Nội dung |
|---|---|
| `/en/blog` (+ `/en/blog/page/{n}`) | mục lục: thanh chủ đề, bài nổi bật, nhóm theo chủ đề, phân trang 24 bài; **chưa có bài nào → noindex** + lối sang Library và công cụ bản Anh (không trang mỏng bị index) |
| `/en/blog/{slug}` | bài CMS `ngon_ngu = en` đã xuất bản: H1, sapo, Quick answer, mục lục dính (cùng khung đọc bản Việt, chữ Anh), thân bài lọc lại, FAQ, Sources, chữ ký theo EEAT-1/BM-1/DX-1 bản Anh, CTA công cụ bản Anh của đúng mảng, bài cùng chủ đề, link "Read in Vietnamese" khi có bản Việt |
| `/en/blog/category/{slug}` | chuyên mục CMS `ngon_ngu = en`, phân trang, trống → noindex |
| `/en/blog/topic/{slug}` | trang cụm theo môn (numerology, zi-wei-dou-shu, bazi, i-ching, feng-shui, tarot, astrology, face-reading, compatibility, calendar-customs, qi-men), không bài → noindex |
| `/en/blog/rss.xml` | RSS tiếng Anh |

- **Dữ liệu**: web gọi CMS với `where[ngon_ngu][equals]=en` (đúng `docs/VIEC-CUA-ANH.md` EN-CMS) — bài Việt không bao giờ lẫn
  vào, bài Anh không lẫn vào `/blog` (lọc phía CMS `locNgonNguWeb` giữ nguyên).
- **hreflang hai chiều**: bài Anh có `ban_goc` → bài Việt (hoặc bài Việt trỏ `ban_goc` → bài Anh) → cả hai trang khai
  `vi` / `en` / `x-default` (bản Việt), nút đổi ngôn ngữ đi đúng bài; bài không có cặp → nút về `/blog` / `/en/blog`.
- **Schema**: `BlogPosting` / `NewsArticle` / `Article`, `inLanguage: en`, author theo EEAT-1 (chưa thẩm định = tổ chức),
  `publisher` / `isPartOf` về thực thể chung, `about` thực thể Wikipedia của môn, `translationOfWork` khi có bản Việt,
  FAQPage, BreadcrumbList; trang mục lục `Blog` + `ItemList`.
- **Đường dẫn**: `duong-en.json` mở `/blog ↔ /en/blog` dạng `rieng` + `la` (chỉ khớp đúng trang mục lục: bài Anh có slug
  riêng, không suy được từ slug Việt — tránh link chết). Menu đầu trang + chân trang bản Anh tự hiện "Blog".
- **Sitemap-en / llms.txt / RSS / IndexNow / webhook CMS**: thêm bài Anh; CMS báo web kèm `ngon_ngu` để xoá đúng cache
  và báo IndexNow URL `/en/blog/{slug}`.
- **Xem trước nháp** bài Anh: nút "Xem trước" trong CMS đã trỏ `/en/blog/{slug}` — trang nay đọc được bản nháp như bản Việt.

### 4.2 Khung đọc dùng chung
`MucLucBai` / `KhungBaiDoc` nhận `en` → chữ Anh ("Contents", "Reading", "~N min left", "Back to top"); bản Việt không đổi
một ký tự.

### 4.3 Sửa câu hỏi FAQ lỗi
- CMS `hoiDapTuMuc`: chỉ thêm "là gì?" khi tên mục là cụm danh từ; mục bắt đầu bằng từ hỏi ("Vì sao", "Khi nào"…) → giữ câu
  + "?"; "Cách …" / "Các bước …" → "… như thế nào?"; tên mục đã có "điều gì / gì / nào" → chỉ thêm "?"; còn lại không chắc
  → bỏ mục (không tạo câu sai).
- Web `lib/faq-sua.ts`: sửa CÙNG luật lúc hiển thị (thân trang + schema FAQPage) cho bài đã xuất bản — không cần sửa tay
  từng bài; bài sửa trong CMS vẫn thắng.

## 5. Đề xuất nâng cấp tiếp (ưu tiên)

| # | Việc | Vì sao | Cần ai |
|---|---|---|---|
| P0 | **Viết 8–10 bài tiếng Anh đầu** cho 4 mảng QTE-1 + góc Việt Nam (khác biệt với site Anh–Mỹ): *What is BaZi (Four Pillars)? A plain-English guide* · *The 10 Day Masters in BaZi* · *Zi Wei Dou Shu for beginners: the 12 palaces* · *How to cast an I Ching reading with three coins* · *Kua number: find your four good directions* · *Chinese zodiac 2027: the Year of the Fire Goat* (Tết 6/2/2027) · *Vietnamese Tết first-footer (xông đất) custom* · *Kim Lau, Hoang Oc, Tam Tai: Vietnamese age customs for building and weddings* | Blog EN đã mở nhưng 0 bài thì trang noindex — giá trị chỉ đến khi có bài; mỗi bài dẫn vào một công cụ bản Anh đã mở | chủ dự án duyệt danh sách; ban biên tập viết (quy trình LLM + người bản xứ đã duyệt ở QTE-1b) |
| P0 | Chữ ký "ghi rõ nguồn" chỉ khi bài có mục Nguồn; bổ sung Nguồn cho bài đang thiếu | lời hứa E-E-A-T phải khớp trang | em làm khi anh đồng ý (đổi chữ ký bản Việt) |
| P1 | Nút **"Tạo bản tiếng Anh"** trong trình viết bài (QTE-1b 4.4): tạo NHÁP `ngon_ngu = en`, `ban_goc` = bài gốc, slug theo từ khoá Anh — không bao giờ tự xuất bản | nhân bản 76 bài Việt có chọn lọc, giữ hreflang đúng từ đầu | cần duyệt dùng OpenRouter cho blog |
| P1 | **Gỡ trùng ý định** blog ↔ trang kiến thức (số 5/7/9, "Bát tự là gì", "Phong thuỷ là gì"): bài blog đổi góc (câu chuyện, ví dụ, sai lầm hay gặp) + link chữ đúng từ khoá về trang trụ, hoặc canonical về trang kiến thức | SEO-1: hai trang tranh một từ khoá thì cả hai yếu | anh chọn từng cặp |
| P2 | llms.txt: mục "English blog" đủ bài (đã làm), bản Việt thêm "bài mới 30 ngày" ngoài 15 bài chọn tay | GEO | em |
| P2 | `about` thực thể cho bài Việt (như bản Anh) | nối thực thể | em |
| P2 | Brand SERP: đặt env `MXH_*`, `CHUYEN_GIA_SAME_AS_DUC_LUAN` (link hồ sơ thật) | Knowledge Panel cần `sameAs` thật | anh |

## 6. Không làm (cố ý)
- Không tự dịch bài Việt sang Anh trong PR này (cần quy trình người bản xứ duyệt — QTE-1b).
- Không localization Payload cho Bài viết (đã chốt hướng B: mỗi ngôn ngữ một bài).
- Không đổi schema DB / migration (CMS đã có đủ trường).

## 7. Lượt 2 (2026-12-11): sửa nốt hai lỗi bản Việt, chụp giao diện, đo tốc độ

**Đã sửa**
- Chữ ký cuối bài Việt (`components/blog/KhungKyBai.tsx`): chỉ nói "nguồn ghi ở mục Nguồn tham khảo" khi bài CÓ mục Nguồn;
  bài không có nguồn ghi "chưa có chuyên gia đứng tên thẩm định" (không hứa điều trang không có). Bản Anh đã theo luật này.
- Gỡ trùng từ khoá blog ↔ trang kiến thức (`lib/trang-tru-bai.ts`, có test): bài "thần số học số N" (một số, có trang riêng)
  trỏ về `/than-so/y-nghia-so/so-N`; bài "Thần số học / Tử vi / Bát tự / Phong thuỷ / Kinh Dịch / Tarot là gì" trỏ về trang trụ
  của môn — một dòng ngay sau "Trả lời nhanh", chữ link đúng từ khoá trang đích (SEO-1). Tiêu đề có hai số (bài so cặp) → không trỏ.
  JSON-LD bài Việt thêm `about` = thực thể của môn (Wikipedia / Wikidata, như bản Anh).
- CMS giả của e2e trả được bài tiếng Anh; `e2e-cms/blog-en.spec.ts` khoá bài Anh, danh sách Anh, link trang trụ.

**Đo tốc độ** (Lighthouse 12, bản build chạy trên máy kiểm thử, không CDN; điện thoại = mô phỏng 4G chậm + CPU chậm 4 lần;
3 lượt mỗi trang):

| Trang | Máy tính | Điện thoại | LCP điện thoại | TBT điện thoại | CLS |
|---|---|---|---|---|---|
| `/blog/bat-tu-la-gi` | 98 | 67 · 70 · 74 | 5,1–5,7 s | 200–460 ms | 0,004 |
| `/en/blog/what-is-bazi` | 99 | 74 · 77 · 78 | 5,0–5,2 s | 190–300 ms | 0 |
| so sánh: `/blog` · `/gioi-thieu` | — | 79 · 83 | 5,1 · 4,2 s | 160 · 170 ms | — |

SEO 100, Accessibility 100 ở cả bốn lượt. Kết luận: máy tính đã nhanh; điện thoại CHƯA đạt ngưỡng "tốt" của Google
(LCP ≤ 2,5 s) — chung cả site (trang Giới thiệu cũng 4,2 s), bài viết nặng hơn ~100–300 ms việc chạy JS (mục lục dính,
ô tra, khối mời). Phần tử LCP là ảnh bìa (đã `fetchpriority=high`, tìm thấy ngay trong HTML — không phải lỗi tải ảnh);
thời gian dồn vào luồng chính bận vẽ + chạy JS. Số thật của người dùng (Search Console → Chỉ số quan trọng) mới là thước đo cuối.

## 8. Lượt 3 (2026-12-11): ý 1–3 — trả lời trước, bớt JS, ảnh đúng cỡ

- **Ý 1** "Trả lời nhanh" (+ dòng trang trụ) đứng TRƯỚC ảnh bìa ở bài Việt và bài Anh: màn hình đầu điện thoại có câu
  trả lời. Thêm so với đề xuất ban đầu: giữ ảnh bìa `fetchpriority=high` (ảnh vẫn ở màn đầu máy tính).
- **Ý 2** phần phụ không tải JS lúc mở trang: khối mời chân bài (máy chủ vẽ sẵn bản tĩnh đủ chữ + link — Google vẫn thấy,
  bản tương tác tải khi cuộn gần ~900px, `components/blog/TaiKhiGan.tsx`), ô tra giữa bài (tải khi cuộn gần mốc), hộp gửi
  của nút chia sẻ (tải khi bấm), thẻ bên lề + mốc đọc xong tách tệp riêng (trước kéo theo cả khối cuối bài và thư viện
  chuyển động). Đo: JS tải lúc mở bài Việt 393 → 312 KB, bài Anh 376 → 285 KB.
- **Ý 3** ảnh bìa có `srcset` 480 / 960 / 1600 (các cỡ CMS đã sinh sẵn) + `sizes` theo cột chữ.

| Lighthouse điện thoại (3 lượt) | Trước | Sau |
|---|---|---|
| `/blog/bat-tu-la-gi` | 67 · 70 · 74 (TBT 200–460 ms) | 79 · 80 (TBT 100–120 ms) |
| `/en/blog/what-is-bazi` | 74 · 77 · 78 (TBT 190–300 ms) | 81 · 82 · 83 (TBT 90–140 ms) |
| Máy tính | 98 · 99 | 99 · 99 |

LCP điện thoại vẫn ~4,7–5,2 s trong phòng thử (mạng 4G chậm mô phỏng) — phần còn lại là việc chung của cả site (CSS, phông,
khung trang), không riêng bài viết.

## 9. Lượt 4 (2026-12-11): ý 4–6

- **Ý 4 — 8 bài tiếng Anh đầu** (`cms/src/bai-khoi-tao/en-dot-1/`, migration `20261211_180000_blog_en_dot_1`): What is BaZi ·
  10 Day Masters · Zi Wei Dou Shu 12 palaces · I Ching three coin method · Kua number · Chinese zodiac 2027 (Fire Goat) ·
  Xong Dat first footer · Kim Lau / Hoang Oc / Tam Tai. Số liệu lấy từ engine (Tết 6/2/2027, Lập xuân 4/2/2027, Đinh Mùi —
  nạp âm Thiên Hà Thủy, hạn năm 2027, mệnh quái 1985/1990/2000, Kim lâu theo tuổi mụ, Tam tai nhóm Hợi–Mão–Mùi, ví dụ xông
  đất chủ nhà 1990). Mỗi bài qua bộ kiểm định CMS tiếng Anh: 96 điểm, 600–660 chữ, 0 lỗi (chỉ còn cảnh báo ảnh bìa + chữ ký
  chuyên gia). Tạo thành **nháp "Gửi duyệt", không tự xuất bản** — chờ người đọc tiếng Anh bản xứ duyệt (QTE-1b); bài có bài
  Việt cùng chủ đề thì tự nối `ban_goc` (hreflang). Đã chạy migration trên Postgres 16 sạch.
- **Ý 5 — mục Nguồn cho mọi bài**: hook `cms/src/hooks/goiYNguon.ts` — lúc Gửi duyệt / Xuất bản, mục Nguồn trống thì điền từ
  link tới trang uy tín CÓ SẴN trong thân bài (cùng luật BLOG-10, không bịa nguồn, bỏ link đối tác); migration
  `20261211_180100_blog_en_nguon_bai_cu` điền cho bài đã xuất bản (bỏ qua bài có nháp mới hơn).
- **Ý 6 — bài "số 5 / 7 / 9"**: chọn **canonical về trang kiến thức** thay vì viết lại thân bài: thân bài ba bài này trùng ý
  định với `/than-so/y-nghia-so/so-N` (định nghĩa, tính cách, nghề, tình yêu), đổi tiêu đề mà giữ thân thì tiêu đề nói một
  đằng, bài nói một nẻo; viết lại hẳn là bài mới (đã có trong kế hoạch KW-6T). Migration `20261211_180200_blog_en_canonical_so`
  (chỉ khi ô canonical trống, down gỡ đúng giá trị đã đặt); web bỏ bài có canonical sang trang khác khỏi sitemap, RSS, llms.txt
  (`web/lib/canonical-khac.ts`). Bài vẫn đọc được và trỏ về trang chính ngay đầu bài (lượt 2).
