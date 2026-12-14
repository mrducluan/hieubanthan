# Audit blog tiếng Việt (NotFair + RankYak) — SEO / AEO / GEO — 2026-12-11

Phạm vi: **76 bài** đang xuất bản ở `/blog` (đọc thẳng từ CMS `cms.hieuban.com/api/bai-viet`, ngôn ngữ vi) +
Search Console 90 ngày (12/09 → 11/12/2026, gồm cả AI Overviews). Khâu vòng tăng trưởng: **THU HÚT** (Google + trích dẫn AI) → công cụ.

| Nguồn | Số bài | Nhận diện |
|---|---|---|
| RankYak | 20 | ảnh bìa `rankyak-*`, chữ ký Ban biên tập, **không có từ khoá, thẻ, nguồn** |
| NotFair | 40 | bìa CMS vẽ (BLOG-7), tiêu đề Viết Hoa Từng Chữ, chữ ký "Tác giả Đức Luân", từ khoá chính chung chung ("tử vi", "bát tự"…) |
| Ban biên tập (bài khởi tạo, KW-6T) | 16 | đủ trường, có nguồn, bài ngắn 800–1.100 chữ |

## 1. Tóm tắt (đọc 30 giây)

1. **Blog gần như chưa có traffic**: cả 76 bài chỉ được **113 lượt hiển thị, 5 lượt nhấp trong 90 ngày** (13 URL có hiển thị). Đây là
   lúc **rẻ nhất để gộp bài**: gần như không mất thứ hạng nào. Hai bài có truy vấn thật là `vong-tron-ngu-hanh…` ("vòng tròn ngũ hành",
   vị trí 7) và `ngu-hanh-la-gi…` (31 hiển thị) → giữ cả hai.
2. **Ăn thịt từ khoá nặng**: 17 bài đang tranh cùng ý định với bài khác (vd **5 bài** cùng nhắm "bát tự là gì / lập lá số bát tự",
   **4 bài** "lá số tử vi / cách đọc 12 cung", **3 bài** "đo hướng nhà bằng la bàn", hai bài có **tiêu đề gần như y hệt**
   "Cách tính thần số học từ ngày sinh và họ tên"). Thêm lỗi ở tầng dữ liệu: **27 bài NotFair khai cùng một từ khoá chính chung**
   ("tử vi", "bát tự", "thần số học", "kinh dịch") → chính CMS đang dạy Google là các bài này giống nhau.
   Đề xuất **gộp 17 bài vào 13 bài trụ → còn 59 bài**, URL cũ 308 một bước (cơ chế `slug_cu` đã có).
3. **Bài va chạm trang công cụ (SEO-1)**: các tiêu đề "lập lá số tử vi miễn phí", "lập tứ trụ online", "gieo quẻ online", "hướng nhà
   hợp tuổi" là từ khoá của trang công cụ `/tu-vi`, `/bat-tu`, `/kinh-dich`, `/phong-thuy`. Blog nên giữ ý định **"là gì / cách đọc /
   vì sao"**, chữ "online / miễn phí / lập" để trang công cụ đứng tên.
4. **Trường CMS thiếu hàng loạt** (cả 76 bài): 0 bài có "bài liên quan", 20/20 bài RankYak không từ khoá + không
   nguồn + alt ảnh bìa = nguyên tiêu đề, 10 bài < 3 hỏi đáp, 8 bài tiêu đề SEO quá ngắn (30–40 ký tự), bài NotFair chỉ 1–3 link nội bộ.
5. **Giọng văn**: cụm sáo kiểu AI đã ít (đợt NF-BT đã lọc), nhưng vấn đề nằm ở **khuôn**: NotFair viết giọng "tư vấn hoài nghi" (dẫn
   Britannica, Đài thiên văn Hồng Kông, "xem như giả thuyết", "không làm căn cứ duy nhất") mà **không có một lá số thật, một câu cổ thư,
   một phép tính đi từ đầu đến cuối**; RankYak lặp "tấm gương, không phải bản án" ở gần mọi bài. Một chuyên gia huyền học sẽ dạy bằng
   ví dụ thật — đúng thứ engine + KB của mình có sẵn mà đối thủ không có.

## 2. Bảng gộp bài (17 → 13 bài trụ)

Từ khoá chính chốt cuối cùng của từng bài nằm ở `cms/src/lib/blog-vi-cum.ts` (`KE_BV1`); cột dưới là ý định của cụm.

Nguyên tắc chọn bài giữ: (1) có hiển thị Search Console, (2) ý định rõ nhất, (3) slug ngắn đúng từ khoá, (4) bài Ban biên tập có
nguồn tốt hơn. Bài gộp: thôi xuất bản, slug vào `slug_cu` của bài trụ → 308; phần riêng có giá trị (ví dụ, bảng) chuyển vào bài trụ.

| Cụm | Bài trụ (giữ) | Gộp vào | Từ khoá chính mới của bài trụ |
|---|---|---|---|
| Tử vi nhập môn | 17 `tu-vi-la-gi-…` | 106 `cau-truc-la-so-tu-vi` | tử vi là gì, cấu trúc lá số tử vi |
| Đọc lá số | 2 `cach-xem-tu-vi-…-12-cung` | 79 `la-so-tu-vi`, 85 `la-so-tu-vi-mien-phi` | cách đọc lá số tử vi 12 cung |
| Luận lá số mẫu | 97 `luan-giai-la-so-tu-vi-mau` | 16 `luan-giai-la-so-tu-vi-tron-doi-…` | luận giải lá số tử vi mẫu (lá số thật do engine lập) |
| Đại vận | 31 `xem-van-han-…-dai-han-…` (7 hiển thị) | 50 `cach-doc-dai-van-…` | cách xem đại vận, vận hạn tử vi |
| Thiếu giờ sinh | 51 `khong-biet-gio-sinh-…` | 56 `thieu-gio-sinh-lap-la-so-…` | không biết giờ sinh xem tử vi |
| Bát tự nhập môn | 12 `bat-tu-la-gi-cach-doc-tu-tru` | 61 `bat-tu`, 95 `bazi-bat-tu`, 82 `tu-tru-viet-nam-…` | bát tự là gì, tứ trụ, bazi |
| Thần số nhập môn | 1 `than-so-hoc-la-gi` | 59 `than-so-hoc`, 44 `…-cho-nguoi-moi-bat-dau` | thần số học là gì |
| Cách tính | 65 `cach-tinh-than-so-hoc` | 27 `cach-tinh-than-so-hoc-tu-ngay-sinh-va-ho-ten` (trùng tiêu đề) | cách tính thần số học |
| Tên | 89 `bang-chu-cai-than-so-hoc` | 107 `cach-sua-loi-nhap-ten-…` | bảng chữ cái thần số học |
| Đo hướng | 103 `cach-do-huong-nha` | 62 `cach-dung-la-ban-…-do-huong-nha` | cách đo hướng nhà |
| Hướng hợp tuổi | 14 `cach-xem-huong-nha-hop-tuoi` | 48 `tieu-chi-chon-huong-…-theo-tuoi` | cách tính cung phi, hướng tốt theo tuổi |
| Gieo quẻ | 13 `cach-gieo-que-kinh-dich-bang-3-dong-xu` | 104 `gieo-que-kinh-dich-online-…` | cách gieo quẻ kinh dịch bằng đồng xu |
| Tự hiểu mình | 10 `self-discovery-…` (15 hiển thị, vị trí 4,4) | 88 `long-tu-trong-la-gi-…` (lệch chủ đề, đang gắn mảng Thần số) | tự hiểu bản thân |

**Giữ nguyên nhưng tách ý rõ hơn** (trùng một phần, mỗi bài có truy vấn riêng): 15 ↔ 23 (ngũ hành là gì ↔ vòng tròn ngũ hành —
cả hai có hiển thị), 49 ↔ 53 (tính đường đời từng bước ↔ vì sao ra 33 hay 6), 63 (la bàn là gì, các vòng) ↔ 103 (đo hướng), 46 (Bát quái
Phục Hy) ↔ 13, 37 ↔ 39 (xông đất), cụm Lịch & tuổi 38/40/41/43 (trùng ~12 % do đoạn mẫu chung — cắt đoạn mẫu, giữ cả 4 từ khoá).

**Cần anh quyết theo SEO-1**: 101/108/91 "thần số học số 7/5/9" ↔ trang kiến thức `/than-so/y-nghia-so/so-N` (luồng việc trước
đang xử lý, em không đụng để tránh làm hai lần).

## 3. Trường CMS còn thiếu — máy tự điền (đợt 1)

| Trường | Hiện trạng | Sẽ điền |
|---|---|---|
| Từ khoá chính | 13 bài RankYak trống; 27 bài NotFair khai chung "tử vi / bát tự / thần số học / kinh dịch" | từ khoá riêng theo bảng phân cụm (không hai bài trùng một từ khoá chính) |
| Từ khoá phụ | RankYak 0; NotFair có nhưng lạc ("văn hoá việt nam", "tự khám phá") | 3–5 biến thể đúng ý định + câu hỏi PAA |
| Bài liên quan | 0/76 | 3 bài cùng cụm (bài trụ ↔ bài vệ tinh) |
| Link nội bộ | NotFair 1–3 link/bài | ≥ 1 link về trang công cụ của mảng (chữ link = từ khoá trang công cụ) + ≥ 2 link cùng cụm |
| Nguồn tham khảo | 0 ở 20 bài RankYak + 12 bài NotFair | cổ thư công cộng mà KB đã có (`source_id`), không bịa nguồn |
| Hỏi đáp | 10 bài < 3 câu | câu hỏi thật (PAA), trả lời ≤ 45 chữ |
| Tiêu đề SEO | 8 bài 30–40 ký tự; NotFair Viết Hoa Từng Chữ | 50–60 ký tự, viết hoa kiểu câu |
| Alt / chú thích ảnh bìa | RankYak alt = tiêu đề, không chú thích | alt mô tả đúng ảnh + chủ đề; chú thích |
| Mảng | 88 lòng tự trọng, 32 tài lộc gắn "Thần số"; 25 tên ngũ hành gắn "Phong thuỷ" | sửa đúng mảng |

## 4. Viết lại (đợt 2) — giọng chuyên gia, dữ liệu từ engine

Ưu tiên **13 bài trụ** trước (đã gộp phần hay của bài phụ), rồi các bài NotFair còn lại. Khuôn mỗi bài:
- Mở bằng câu trả lời thẳng (Trả lời nhanh 40–80 chữ), rồi **một ví dụ thật chạy bằng engine** từ đầu đến cuối: lá số Tử vi mẫu
  (`/tu-vi/la-so-mau`), tứ trụ có tiết khí, phép cộng đường đời hai cách, quẻ có hào động + quẻ biến, cung phi + 8 hướng.
- **Một câu cổ thư nguyên văn** từ kho nguồn (`fixtures/nguon/`, đi qua `sach_ghi`), có tên sách — thay các trích dẫn Britannica / Đài
  thiên văn Hồng Kông.
- Một bảng thật, H2 dạng câu hỏi người ta gõ, bỏ khuôn "Bước 1 / Việc đầu tiên" lặp ở 40 bài, bỏ câu rào "giả thuyết / căn cứ duy nhất /
  bản án" (giữ một câu giới hạn ở cuối, không rải khắp bài).
- Không đụng ranh giới đã chốt: không phán, không vật phẩm hoá giải, sức khoẻ kèm "không thay lời bác sĩ" (SK-1), NL-1 tầng 1–2.
- Kiểm: bộ kiểm định CMS ≥ 90 điểm, phần riêng (cụm 5 từ) với bài khác < 20 %, thêm **bộ bắt giọng AI tiếng Việt** vào kiểm định
  (hiện CMS chỉ có bản tiếng Anh).

## 5. Ảnh bài NotFair (đợt 3)

Hiện trạng: bìa NotFair là thẻ chữ CMS vẽ (BLOG-7 / NF-BT) — đúng dấu nhưng giống nhau, ít hấp dẫn; thân bài gần như không có ảnh.
Đề xuất mỗi bài **3 ảnh**:
1. **Bìa minh hoạ theo chủ đề, không chữ trong ảnh** (la bàn trên bản vẽ nhà, ba đồng xu trên giấy dó, lá số trên bàn gỗ…) — sinh ảnh
   AI hoặc ảnh có giấy phép tự do; chữ tiêu đề đặt ở web, không in vào ảnh (tránh sai dấu như bìa NotFair cũ).
2. **Ảnh dữ liệu thật vẽ từ engine**: lá số 12 cung, bàn 24 sơn có hướng tô màu, quẻ 6 hào + quẻ biến, bảng chữ cái → số, vòng ngũ hành.
3. **Ảnh tóm tắt dọc** (khuôn `/og/y-chinh` có sẵn) cho Google Ảnh / Pinterest.
Mọi ảnh: WebP 1600×900, tên tệp theo từ khoá, alt ≤ 125 ký tự mô tả đúng ảnh, chú thích, dải QR + đường dẫn bài (QR-ANH).
"Lấy hình trên mạng": chỉ dùng ảnh **phạm vi công cộng / CC0** (vd Wikimedia Commons) kèm ghi nguồn — ảnh báo, ảnh Google Images có
bản quyền thì không.

## 6. Những việc anh chưa nêu nhưng nên làm để thông minh hơn

1. **Chặn trùng ngay từ cửa nhận bài**: mỗi bài RankYak / NotFair mới so tiêu đề + từ khoá với **sổ từ khoá** (bảng ở mục 2 + trang
   công cụ); trùng ý định → giữ nháp, báo "nên viết thành phần của bài X". Không có cái này, 3 tháng nữa lại phải gộp.
2. **Bộ bắt giọng AI tiếng Việt trong kiểm định CMS** (đã có danh sách `cum_giong_ai` trong KB, chỉ cần nối vào).
3. **Bản đồ cụm chủ đề (pillar–cluster)** cho từng mảng: bài trụ link xuống bài vệ tinh, vệ tinh link lên trụ và về trang công cụ.
4. **Lịch viết theo khoảng trống**, không theo ý thích của máy viết: hiện chưa có bài về "12 cung hoàng đạo", "64 quẻ quẻ nào hay gặp",
   "thập thần", "sao hạn 2027 theo tuổi" — trong khi 4 bài trùng nhau về "lá số tử vi".
5. **Chữ ký trung thực (EEAT-1)**: 40 bài NotFair đang ghi "Tác giả: Đức Luân" dù máy viết. Sau khi em viết lại, anh đọc và bấm thẩm
   định thì chữ ký mới thật; trước đó nên ghi "Ban biên tập · Chủ biên Đức Luân duyệt xuất bản".
6. **Đo trước – sau**: chụp số Search Console + AI Overviews hôm nay (mục 1) làm mốc, xem lại sau 28 và 56 ngày.
7. **Ngày sửa thật**: bài viết lại thì cập nhật `dateModified`, bài chỉ điền trường thì không (tránh "làm mới giả").

## 7. Cách triển khai (đúng quy trình repo)

Mọi thay đổi đi bằng **migration dữ liệu Payload** (như `nf_bt_bien_tap`, `kw6t_tuan_3`): nội dung bài viết lại nằm trong git
(`cms/src/bai-khoi-tao/…`), chạy khi deploy CMS, có `down` khôi phục, chạy lại không đổi thêm. Mỗi đợt một PR, có test
(kiểm định ≥ 90, phần riêng, 308 cho slug gộp), anh merge mới lên production.

- Đợt 1 — điền trường + gộp 17 bài + sổ từ khoá chặn trùng + bộ bắt giọng AI tiếng Việt.
- Đợt 2 — viết lại 13 bài trụ bằng engine + KB (sau đó các bài NotFair còn lại theo mức ưu tiên). **Đã làm (BV-2, 2026-12-14)**:
  migration `20261214_100000_bv_2_viet_lai_tru`, nội dung ở `cms/src/bai-khoi-tao/tru-dot-2/`, số liệu ở hộp dữ kiện
  `cms/src/bai-khoi-tao/hop/tru-*.json` (dựng bằng `engine/scripts/hop_du_kien_blog.py`, test engine bắt hộp lệch phép tính).
  Giữ tiêu đề mục và ảnh cũ (đặt bằng `{{anh:N}}`), thêm biểu đồ số liệu ở 5 bài; tự xuất bản khi đạt luật BLOG-10, chạy lại
  không đổi, `down` khôi phục. Thử trên Postgres với bản sao 76 bài thật: `cms/tests/bv2-du-lieu-that.ts` (13/13 xuất bản).
- Đợt 3 — bộ ảnh mới cho bài NotFair.
