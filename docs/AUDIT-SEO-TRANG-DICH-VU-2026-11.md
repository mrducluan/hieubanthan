# SEO-N — vì sao tìm "tử vi hieuban" Google trả trang chủ (audit 2026-11-10)

Khâu của vòng tăng trưởng: **THU HÚT**. Đo: Search Console → Hiệu suất → lọc truy vấn chứa "tử vi" / "bát tự" / "kinh dịch"… →
tab Trang: tỉ lệ hiển thị + nhấp của trang dịch vụ so với trang chủ (trước / sau 2–4 tuần).

## 1. Đã kiểm trên site thật (10/11/2026, tải bằng user-agent Googlebot)

| Hạng mục | `/tu-vi` | Kết luận |
|---|---|---|
| Mã trả về, robots, canonical | 200 · `index, follow` · canonical tự trỏ · thẻ nằm trong `<head>` | Không lỗi |
| Sitemap, robots.txt | Có trong `sitemap.xml`, không bị chặn | Không lỗi |
| Chuyển hướng | `/tu-vi/`, `http://` → 308 một bước | Không lỗi |
| Nội dung máy chủ | H1 + ~2.600 chữ, FAQ, breadcrumb, schema riêng | Đủ |

→ Không phải lỗi kỹ thuật. Nguyên nhân nằm ở **tín hiệu từ khoá**.

## 2. Nguyên nhân

1. **Trang chủ tranh từ khoá với trang dịch vụ.** Tiêu đề trang chủ là "Thần số học, **Tử vi**, Bát tự online miễn phí — Hiểu Bản Thân"
   (SEO-K mục 5): vừa có "Tử vi" vừa có thương hiệu → khớp truy vấn "tử vi hieuban" tốt hơn chính trang `/tu-vi`.
2. **Trang dịch vụ không mang thương hiệu.** Tiêu đề dài hơn 52 ký tự thì bỏ hậu tố "· Hiểu Bản Thân"; 20 trang dịch vụ / trang trụ rơi
   vào nhóm này (`/tu-vi`, `/bat-tu`, `/than-so`, `/kinh-dich`, `/phong-thuy`, `/nhan-tuong`, `/tarot`, `/huyen-hoc`, `/kien-thuc`, `/nam`,
   `/nam/{năm}`, `/xem-ngay-tot`, `/xem-tuoi-lam-nha`, `/tuoi-xong-dat`, `/xem-sao-han`, `/chan-dung`, `/tu-dien`, `/doi-lich-am-duong`…).
   Tiêu đề `/tu-vi` cũ ("Lập lá số Tử vi online: 12 cung, đại hạn…") cũng không có chữ "xem tử vi".
3. **Schema nói ứng dụng nằm ở trang chủ.** `WebApplication` của cả site (url = trang chủ, featureList có "Tử vi: lá số 12 cung…") phát trên
   MỌI trang, kể cả `/tu-vi`.
4. **Chữ liên kết nội bộ chung chung.** ~600 trang kiến thức trỏ về trang dịch vụ bằng "Xem của tôi", "Lá số của tôi".
5. **H1 một chữ trần** ở `/kinh-dich`, `/phong-thuy`, `/nhan-tuong`, `/tarot`.
6. (Không sửa được bằng code) Truy vấn có tên thương hiệu là truy vấn điều hướng — Google thường đặt trang chủ lên đầu và trang con ngay dưới.
   Site mới mở 08/10/2026, Google còn đang thu thập (xem `docs/AUDIT-INDEX-2026-11.md`).

## 3. Đã sửa (SEO-N)

- Tiêu đề trang chủ: **"Hiểu Bản Thân — Thần số học và huyền học online miễn phí"** (thương hiệu + cửa chính thần số; không còn "Tử vi, Bát tự").
- Tiêu đề trang dịch vụ: từ khoá đứng đầu + ≤ 54 ký tự để luôn có "· Hiểu Bản Thân" (ngưỡng hậu tố 52 → 54, tổng vẫn ≤ 70):

| Trang | Tiêu đề mới (chưa kể hậu tố) |
|---|---|
| `/tu-vi` | Xem Tử vi online: lập lá số Tử vi miễn phí |
| `/bat-tu` | Xem Bát tự online: lập lá số Tứ trụ miễn phí |
| `/than-so` | Thần số học online: tính số chủ đạo theo ngày sinh |
| `/kinh-dich` | Gieo quẻ Kinh Dịch online miễn phí: 64 quẻ, 384 hào |
| `/phong-thuy` | Xem phong thuỷ nhà ở: hướng hợp tuổi, bố cục nhà |
| `/nhan-tuong` | Xem tướng mặt online: Tam đình, Ngũ quan, 12 cung |
| `/tarot` | Xem Tarot online miễn phí: rút bài, ý nghĩa 78 lá |
| `/huyen-hoc` | Huyền học là gì? Bảy môn huyền học xem online miễn phí |
| `/kien-thuc` | Thư viện kiến thức huyền học và thần số học |
| `/nam`, `/nam/{năm}` | Xem theo năm: năm con gì, Tam tai, làm nhà, xông đất · Năm {năm} là năm con gì, mệnh gì? Tết, Tam tai |
| `/xem-sao-han`, `/chan-dung`, `/tu-dien`, `/doi-lich-am-duong`, `/hom-nay`, `/sinh-o-nuoc-ngoai`, bảng theo năm | rút gọn ≤ 54 ký tự |

- H1: "Gieo quẻ Kinh Dịch: việc này nên hay chưa?" · "Xem phong thuỷ: nhà này có hợp bạn không?" · "Xem tướng mặt: gương mặt bạn nói gì?" ·
  "Xem Tarot: rút bài cho điều bạn đang hỏi" (CMS vẫn ghi đè được).
- Schema: `WebApplication` của site chỉ phát ở trang chủ, có `hasPart` trỏ tới `WebApplication` của từng trang dịch vụ.
- Nút mời cuối trang kiến thức: "Lập lá số Tử vi của tôi", "Gieo quẻ Kinh Dịch", "Xem phong thuỷ nhà tôi"… theo trang đích.
- Sitemap: priority trang dịch vụ 0,7 → 0,9 (Google bỏ qua, Bing có đọc).
- Test: `web/e2e/seo-k.spec.ts` (hai ca SEO-N) khoá lại — 26 URL phải có thương hiệu trong tiêu đề, ≤ 70 ký tự, đúng một H1.

Chữ CMS đã xuất bản ở "Trang website" vẫn thắng mặc định trong code. Không engine, không migration, không dependency.

## 4. Đợt 2 (SEO-N2, anh duyệt "làm mục 1 → 6", 2026-11-10)

### 4.1 Rà từ khoá

Không có công cụ đo lượng tìm (Google gợi ý, Trends, Keyword Planner đều bị chặn mạng trong phiên). Em dựa vào: tiêu đề các trang
đang xếp hạng cho từng cụm (tìm web 10/11), cách người dùng gõ trong kho câu hỏi hỏi đáp, và hiểu biết thị trường. **Cần đối chiếu lại bằng
Search Console → Hiệu suất → Truy vấn sau 4 tuần** — số thật thắng mọi phỏng đoán.

| Trang | Cụm chính người ta gõ | Cụm phụ | Tiêu đề chốt |
|---|---|---|---|
| `/tu-vi` | xem tử vi, lá số tử vi | lá số tử vi trọn đời, lập lá số tử vi miễn phí | Xem Tử vi online: lập lá số Tử vi trọn đời miễn phí |
| `/bat-tu` | xem bát tự, tứ trụ | lá số bát tự, mệnh thiếu hành gì, ngũ hành | Xem Bát tự online: lá số Tứ trụ, ngũ hành thiếu gì |
| `/than-so` | thần số học, tra cứu thần số học | số chủ đạo, thần số học theo ngày sinh | Tra cứu thần số học online: số chủ đạo theo ngày sinh |
| `/kinh-dich` | gieo quẻ, gieo quẻ kinh dịch | xin quẻ, 64 quẻ | Gieo quẻ Kinh Dịch online miễn phí: xin quẻ hỏi việc |
| `/phong-thuy` | xem hướng nhà hợp tuổi | phong thủy nhà ở, hướng nhà theo tuổi | Xem hướng nhà hợp tuổi: phong thuỷ nhà ở online |
| `/nhan-tuong` | xem tướng mặt | nhân tướng học khuôn mặt | Xem tướng mặt online: nhân tướng học khuôn mặt |
| `/tarot` | xem tarot, rút bài tarot | ý nghĩa lá bài tarot | Xem Tarot online miễn phí: rút bài, ý nghĩa 78 lá |
| `/hop-doi` | xem hợp đôi, hợp tuổi vợ chồng | thần số học hợp đôi | Xem hợp đôi theo ngày sinh: thần số học hai người |
| `/xem-ngay-tot` | xem ngày tốt, lịch vạn niên | giờ hoàng đạo, ngày hoàng đạo | Xem ngày tốt hôm nay: lịch vạn niên, giờ hoàng đạo |

Mô tả meta 6 trang chính viết lại quanh đúng cụm trên (≤ 160 ký tự). Site viết "thuỷ"; người dùng gõ "thủy" nhiều hơn — Google coi hai
kiểu là một, `TU_KHOA_SITE` đã có cả hai, không đổi chính tả site. "Bói" không đưa vào tiêu đề (trái tinh thần "tham khảo, không phán").

### 4.2 Sáu mục

1. **Trả lời nhanh dưới H1** — 8 trang dịch vụ có một câu hỏi + trả lời 54–65 chữ (`tra_loi_nhanh` trong `lib/so-trang.ts`) trong
   `<details>` ngay dưới H1: chữ có trong HTML máy chủ cho Google / bot AI, gập lại để form nhập vẫn ở màn đầu. Mỗi câu kèm 1–3 link
   xuống cụm kiến thức.
2. **`/tu-vi` → "Tử vi năm {năm} theo tuổi"** — link trong khối Trả lời nhanh, năm = năm trang theo tuổi đang index (`namTuoiSeo`, tự
   sang 2028 khi menu sang năm). Kèm "12 tháng tới theo lá số của bạn" (`/thoi-gian-toi`).
3. **Liên kết về đúng trang dịch vụ bằng đúng từ khoá** — đoạn cuối CMS tự thêm vào bài (chuẩn hoá NotFair) giờ dùng "lập lá số Tử vi
   trọn đời của bạn", "tra cứu thần số học của bạn", "xem Bát tự (Tứ trụ) của bạn", "gieo quẻ Kinh Dịch…"; nút CTA chân bài blog đổi
   tương ứng. Liên kết từ site NGOÀI (fanpage, diễn đàn, đối tác) vẫn là việc của anh — xem `VIEC-CUA-ANH.md` 4al.
4. **Thương hiệu "hieuban"** — Organization + WebSite thêm `alternateName` "Hieuban", "Hiểu Bản"; chân trang ghi "Hiểu Bản Thân
   (hieuban.com)". `sameAs` mạng xã hội vẫn chờ anh đặt env `MXH_*` (không bịa link).
5. **Ảnh lá số mẫu** — `<img>` `/anh/la-so-tu-vi-mau.webp` (1024×1127, 94 KB, chụp từ lá số minh hoạ "Minh An" của
   `/tu-vi/la-so-mau/tu-phu-dong-cung`, không phải người thật) + alt "Lá số Tử vi mẫu 12 cung…", chú thích, `ImageObject`, mục
   "Lá số Tử vi trông thế nào?" cuối `/tu-vi`. Đổi giao diện lá số thì chụp lại.
6. **Cache HTML (Q-I3) — CHƯA làm, cần anh chọn** (xem 4.3).

### 4.3 Vì sao mục 6 chưa làm

Trang nhanh hơn chỉ đến từ việc **dựng sẵn HTML và cache ở CDN**. Nhưng toàn site đang dùng CSP-2: mỗi lượt xem một mã `nonce` mới để
chặn script lạ (XSS). Trang dựng sẵn thì không có nonce riêng từng lượt, nên muốn cache phải chọn một trong:

| Cách | Lợi | Đánh đổi |
|---|---|---|
| A. Trang kiến thức dùng CSP `'unsafe-inline'` cho script (bỏ nonce) | Phản hồi ~0,5 s → < 0,2 s cho ~600 trang | Lớp chặn XSS yếu đi trên 600 trang (đảo một phần CSP-2) |
| B. Tách root layout cho trang kiến thức + CSP theo hash | Giữ CSP chặt | Phải dời ~600 trang vào nhóm route mới; script nội dòng của Next đổi theo trang nên hash khó giữ — việc lớn, rủi ro vỡ đo lường GTM |
| C. Giữ nguyên, đo trước | Không rủi ro | Google vẫn tải ~0,5–0,6 s/trang |

Đo 10/11 (site thật, bot Googlebot, đã ấm): `/tu-vi` 0,51 s, trang sao ở cung 0,57–0,79 s, quẻ 0,64–0,98 s, trang ngày 0,60–0,80 s
(robots.txt 0,17 s = phần mạng). Em đề nghị **C tới mốc anh hẹn 19–26/11** (xem Thống kê thu thập: nếu "Thời gian phản hồi trung bình"
> 1.000 ms thì làm A cho riêng trang kiến thức; nếu < 600 ms thì không cần).

## 5. Đề xuất cũ (đã làm ở mục 4)


1. **Trang ý định "xem tử vi {năm}" / "tử vi trọn đời"**: `/nam/2027/tuoi-*` đã có; thêm một đoạn + link nổi bật từ `/tu-vi` sang "Tử vi năm 2027
   theo tuổi" (mùa Tết là đỉnh tìm kiếm của chữ "tử vi").
2. **Tên thương hiệu**: người dùng gõ "hieuban" nhưng thương hiệu hiển thị là "Hiểu Bản Thân". Thêm "hieuban.com" vào chân trang / trang giới
   thiệu dạng chữ, và khai `sameAs` mạng xã hội (env `MXH_*` còn trống) để Google dựng thực thể thương hiệu → có sitelinks dưới trang chủ.
3. **Liên kết ngoài về đúng trang dịch vụ**: bài NotFair / bài khách trỏ thẳng `/tu-vi`, `/bat-tu` bằng chữ "xem tử vi online", không trỏ trang chủ.
4. **GEO**: mỗi trang dịch vụ thêm khối "Trả lời nhanh" 40–60 chữ ngay dưới H1 (hiện chỉ trang kiến thức có) — câu AI dễ trích nhất.
5. **Q-I3 cache HTML** (đang chờ duyệt ở AUDIT-INDEX): phản hồi nhanh hơn → Google thu thập nhiều trang hơn mỗi ngày.
6. **Ảnh chụp lá số mẫu thật** (không phải SVG) trên `/tu-vi` có alt "lá số tử vi" → vào Google Hình ảnh, nơi chữ "lá số tử vi" có lượng tìm lớn.

## 6. Đợt 3 (SEO-O, 2026-11-10) — trang năm, lịch & tuổi trong menu "Năm" + "Huyền học"

**Đo trước khi sửa** (bản build cục bộ, đếm chữ trong `<main>`): không URL nào trong menu có `<img>` (chỉ SVG nội dòng — Google Hình ảnh không lấy); trang mỏng: `/lich-am` 188 chữ, `/lich-am/2027` 290, `/doi-lich-am-duong` 320, `/tuoi-xong-dat` 354, `/nam` 421, trang gốc công cụ ~450–500; các trang mục lục cụm (sao ở cung, mệnh theo năm, dấu hiệu…) không có câu trả lời ngắn.

**Đã làm:**
1. **Ảnh tóm tắt có chữ thật** `/og/tom-tat?kieu=…` (1080×1350, nền giấy sáng, QR + đường dẫn trang + hieuban.com) cho trang năm, sinh con, cưới hỏi, Tử vi theo tuổi, tuổi làm nhà (năm + tuổi), xông đất, sao hạn, hướng xấu, lịch âm, ngày, tháng. Ý chính do engine tính (`web/lib/tom-tat-anh.ts`, ≤ 6 dòng) — **cùng một hàm** dựng chữ trong ảnh, `alt`, chú thích và `ImageObject`, nên alt luôn khớp ảnh. `<img>` thật, có `width/height`, `loading=lazy`.
2. **Khối "… năm X: tóm tắt"** (`TomTatNam`) trên trang gốc công cụ (`/xem-tuoi-lam-nha`, `/tuoi-xong-dat`, `/xem-sao-han`, `/nam`, `/doi-lich-am-duong`, `/xem-ngay-tot`): câu trả lời nhanh của engine + ý chính + link bảng đầy đủ + ảnh. Trước đó trang gốc chỉ có ô nhập.
3. **Lịch âm**: engine `lich_nam` thêm ngày lễ âm lịch (Rằm tháng Giêng, Hàn thực, Giỗ Tổ, Phật đản, Đoan ngọ, Vu Lan, Trung thu, Hạ nguyên, ông Công ông Táo, giao thừa) + 4 câu hỏi đáp; route mới `GET /v1/lich/cac-nam` (bảng Tết nhiều năm). `/lich-am/{năm}` có bảng "Ngày lễ, ngày rằm", `/lich-am` có câu trả lời "Tết năm sau ngày nào", bảng Tết 15 năm, hỏi đáp FAQPage.
4. **Trang mục lục cụm** (`TrangChuDe`) có câu trả lời ngắn dưới lời dẫn (số trang lấy từ engine).

**Đo sau** (cục bộ): mọi URL trong hai ảnh menu có 1 ảnh có alt (trừ trang mục lục cụm — chỉ thêm câu trả lời); `/lich-am` 188 → 520 chữ, `/tuoi-xong-dat` 354 → 505, `/xem-tuoi-lam-nha` 519 → 696, `/nam` 421 → 567, `/doi-lich-am-duong` 320 → 424.

**Không làm (có lý do):** `/hop-doi`, `/thoi-gian-toi`, `/chan-dung` là công cụ cá nhân — ảnh tóm tắt cần dữ liệu người dùng, không có câu trả lời chung để vẽ. Dữ liệu lịch đã cache ở tầng fetch: URL engine thêm `?b=le` để bản cache cũ (thiếu `le`) không còn dùng sau deploy.

## 7. Đợt 4 (SEO-O2, 2026-11-11) — rà H1/H2/H3 cho AEO/GEO

Rà dàn ý heading 28 trang (năm, lịch & tuổi, ngày tốt, mục lục cụm, hub): **không lỗi cấu trúc** (đúng 1 H1, không nhảy cấp, không heading rỗng / trùng). Sửa phần nội dung heading để mỗi mục **tự đứng được** khi Google / AI trích riêng:
- Mục lục cụm: H2 "Tử Vi · 12", "1950–1959 · 10" → "Sao Tử Vi ở 12 cung", "Sinh năm 1950–1959 mệnh gì", "Số 3 hợp với số nào", "Ý nghĩa số kép 10–19", "Quẻ có quái trên Càn (Trời)", "Hoá Lộc ở 12 cung"; số trang dời ra ngoài H2.
- Trang ngày: "Giờ hoàng đạo", "Sách lịch ghi nên / kiêng", "Xuất hành", "Việc lớn hôm nay" (sai ở trang ngày khác) → "Giờ hoàng đạo ngày 20/11/2026", "Ngày 20/11/2026 nên làm gì / kiêng làm gì", "Hướng xuất hành ngày …", "Ngày … có hợp cưới hỏi, khai trương, động thổ?"; lịch tháng "Lịch âm dương tháng 11/2026".
- H1 dạng câu hỏi người ta gõ: `/nam`, `/lich-am`, `/phong-thuy/huong-xau-nam/{năm}`, `/tuoi-xong-dat/{năm}` (CMS vẫn ghi đè được).
- `/xem-ngay-tot`: khối tóm tắt hôm nay bỏ danh sách ý chính trùng thẻ ngày (giữ câu trả lời nhanh + ảnh).

## 8. Đợt 5 (SEO-P, 2026-11-16) — tối ưu theo số liệu Search Console thật

**Số liệu** (07/10 → 13/11/2026, 1.765 hiển thị, 58 nhấp): trang chủ giữ phần lớn lượt nhấp (CTR 47 %); nhiều trang đã ở **trang 1 nhưng 0 nhấp** vì tiêu đề không trả lời đúng câu người ta gõ:

| Truy vấn (gộp biến thể) | Trang | Vị trí | Vấn đề | Đã sửa |
|---|---|---|---|---|
| "năm 2027 có nhuận không" (~60 hiển thị, 10 biến thể), "2028 có nhuận", "năm 2029 có nhuận" | `/lich-am/{năm}` | 6–17 | Tiêu đề "Lịch âm 2027: Tết, tháng nhuận…" không trả lời | Tiêu đề "Năm 2027 có nhuận không? Lịch âm 2027, Tết ngày nào"; mô tả + câu trả lời nhanh + hỏi đáp đầu tiên mở bằng câu trả lời (engine); khối "Các năm gần: năm nào có tháng nhuận?" (−3 … +5 năm, link nội bộ) |
| "1998 bao nhiêu tuổi 2026", "1979 năm 2027 bao nhiêu tuổi" | `/nam/{năm}/tuoi-{năm sinh}` | 6–10 | Trang không nêu tuổi tròn | Engine `tuoi_tron`; tiêu đề "1998 năm 2026 bao nhiêu tuổi? Tử vi tuổi Mậu Dần 2026"; câu đầu + hỏi đáp đầu "bước sang 28 tuổi, tuổi mụ 29" |
| "tử vi ngày … của 12 con giáp" | `/xem-ngay-tot/{ngày}` | 20–60 | Trang chỉ có "xung tuổi X" | Engine `con_giap` (12 con giáp × quan hệ với chi ngày, đúng hàm quan hệ tuổi của hồ sơ, lời KB); khối "12 con giáp ngày …: tuổi nào hợp, tuổi nào xung?" (câu trả lời nhanh giữ trần 90 từ nên không thêm câu tuổi hợp) |
| "thập thần trong bát tự" | `/bat-tu/thap-than` | 57 | Tiêu đề "10 thập thần Bát tự" | Trang mục lục cụm có `h1` dạng câu hỏi (10 cụm: thập thần, nhật chủ, mệnh theo năm, sao ở cung, tứ hoá, 64 quẻ, dấu hiệu nhà…) |
| "cầu thang đâm ra cửa / quay ra cửa", "đường đâm vào nhà", "sông nước trước nhà" | `/phong-thuy/dau-hieu/*` | 17–102 | Trang gọi bằng tên khác | KB `bo_tri.ten_khac` → mô tả + câu trả lời nhanh "Còn gọi là …" |

**Heading trang kiến thức (668 trang)**: không trang nào có H2 trùng (sửa trang dấu hiệu nhà lặp "Sách xưa nói gì"); ~50 heading chung lặp ở mọi trang của cụm ("Mặt tối", "Sách xưa nói gì", "Câu hỏi tự soi", "Dễ hoà ở đâu"…) nay mang tên chủ thể ("Mặt tối của quẻ Càn", "Số 3 và số 5 dễ hoà ở đâu", "Câu hỏi tự soi cho người sinh năm 2019") — chỉ bản Việt (`kb/trang.py` `_H2_CHUNG`, test `tests/test_seo_p.py`).

**Độ dày + ảnh + liên kết nội bộ**: trang kiến thức đã dày (1.100–2.100 chữ, ảnh tóm tắt có alt); điểm yếu là liên kết nội bộ (8–10 link trong bài) → khối **"Xem thêm trong {cụm}"**: 8 trang kề trước / sau trong mục lục, chữ link là tiêu đề dạng câu hỏi của trang đích (vd trang "sinh năm 2019 mệnh gì" dẫn sang 2015–2023).

**Brand SERP**: tiêu đề trang chủ, `WebSite`/`Organization` (`alternateName` Hieuban, hieuban.com), logo PNG 512, favicon, HSTS — đủ. Thiếu `sameAs` (env `MXH_*` chưa đặt) → việc của anh (`docs/VIEC-CUA-ANH.md` 4at). `http://hieuban.com/` trong báo cáo là lượt cũ trước khi chuyển hướng HTTPS, không cần làm gì.

## 9. Đợt 6 (SEO-Q, 2026-11-17) — rà 2.212 URL sitemap, tiêu đề blog trong CMS, E-E-A-T Đức Luân

**Quét**: mọi URL của `sitemap.xml` + `sitemap-ngay.xml` + `sitemap-en.xml` (2.212 URL, Googlebot UA): tiêu đề ≤ 70, mô tả 50–170,
canonical tự trỏ, không noindex trong sitemap, đúng 1 H1, H2 trùng, < 300 chữ, ảnh thiếu alt.
- 0 lỗi tiêu đề / mô tả / canonical / H1 / alt. (Lần quét song song 12 luồng thấy ~1.000 trang "không có `<title>` trong `<head>`":
  khi máy chủ chậm, Next stream metadata xuống cuối `<body>` cho Googlebot (Q-I2 — Googlebot chạy JS nên vẫn đọc được); quét lại
  từng trang thì tiêu đề nằm đúng trong `<head>`. Theo dõi ở Search Console → Kiểm tra URL → HTML đã hiển thị.)
- **32 bài blog có hai H2 "Đọc tiếp" trùng `id`** (thân bài KW-6T có mục "Đọc tiếp" + khối bài cùng chuyên mục của trang) → khối
  trang đổi thành "Bài viết cùng chủ đề" (`#bai-cung-chu-de`).
- Mỏng (< 300 chữ): `/blog/mang/*` (trang danh sách, ít bài — để tự dày theo số bài), `/en/terms`, `/en/numerology/karmic-debt`.
- `/chi-tay`: tiêu đề ghi "67 hình", thư viện engine trả 66 → "hơn 60 hình" (không lệch khi KB đổi).
- H1 `/blog` "Blog" → có từ khoá; H1 trang chuyên đề "Blog {mảng}: bài viết và hướng dẫn tự xem".

**Tiêu đề blog trong CMS** (migration dữ liệu `20261117_090000_seo_q_tieu_de_blog`, chỉ tiêu đề SEO + mô tả, có down): 2 bài ngũ hành
(trang 1, 0 nhấp) + 3 tiêu đề nhồi từ khoá + 1 lỗi dấu cách. Mô tả mở bằng câu trả lời.

**Liên kết nội bộ**: ~700 trang kiến thức (mảng có chuyên mục blog) có khối "Bài viết liên quan" cùng mảng — vd 78 trang "Sinh năm X
mệnh gì" dẫn tới "Ngũ hành là gì" / "Vòng tròn ngũ hành" (đang ở trang 1).

**E-E-A-T / brand SERP**: Organization `sameAs` đã có (Facebook, TikTok, YouTube, X). Person Đức Luân `sameAs` = Facebook cá nhân
(chủ dự án gửi), nút `rel="me"` ở trang tác giả; bài blog do Đức Luân ký nhúng Person đầy đủ (trước chỉ `@id`). Khoá env `MXH_GOOGLE`
cho hồ sơ Google Business Profile. Còn thiếu: ảnh chân dung (schema `image`).

## 10. Đợt 7 (SEO-TP, 2027-01-02) — bộ tiêu đề + mô tả trang trụ theo câu người ta thật sự gõ

**Vì sao**: chủ dự án chỉ ra `/chi-tay` có tiêu đề "Xem chỉ tay online: sách tướng xưa & phương Tây · Hiểu Bản Thân" — từ không ai tìm, và
tên thương hiệu dài chiếm chỗ. Rà 65 trang trụ trên site thật (02/01/2027): 45 tiêu đề > 60 ký tự, 22 mô tả bị cắt "…", 34 mô tả > 150.

**Nguồn số** (lần đầu có số, thay phỏng đoán của mục 4.1): Google Trends Việt Nam 12 tháng (40 nhóm, 5 cụm mỗi nhóm, số tương đối
0–100 TRONG nhóm) + gợi ý tìm kiếm của Google (hl=vi, gl=vn, ~150 cụm). Không phải lượng tìm tuyệt đối — muốn số tuyệt đối cần
Keyword Planner hoặc Semrush.

| Điều đo được | Kéo theo |
|---|---|
| "chỉ tay phương tây" 0; "sách tướng" có lượt nhưng gợi ý là tên sách / pdf | bỏ khỏi tiêu đề `/chi-tay` |
| "đường chỉ tay" 39 ≥ "xem chỉ tay" 33; gợi ý đầu: nam, nữ, qua hình ảnh | "Xem chỉ tay qua ảnh: ý nghĩa đường chỉ tay nam, nữ" |
| "mệnh khuyết" 21 (4 tuần gần đây 81), "vượng gì" 19 > "xem bát tự" 14; "thiếu hành gì" 10 | "mệnh khuyết gì, vượng gì" + một câu hỏi đáp giải nghĩa "khuyết" |
| "bản đồ sao" 47 so "chiêm tinh" 16 | "Bản đồ sao cá nhân" đứng đầu |
| "tính số chủ đạo" 40 so "tra cứu thần số học" 2 (nhóm khác) | "tính số chủ đạo" |
| "gieo quẻ" 49 so "xin quẻ" 1 (nhóm khác; "xin quẻ" nghiêng về xăm Quan Âm) | bỏ "xin quẻ", giữ "hỏi việc" |
| "lá số tử vi" 46 so "xem tử vi" 23 | "Lập lá số Tử vi" đứng đầu, "xem Tử vi trọn đời" vế sau |
| gợi ý thứ 3 của "xem tử vi": "xem tử vi 2027 theo ngày tháng năm sinh" | `/thoi-gian-toi` (trước: "3 tháng tới, 12 tháng tới…", không ai gõ) |
| "hiểu bản thân" gợi ý: "là gì", "để chọn nghề"…; người tìm site gõ "hieuban" | hậu tố trang trụ " · Hieuban" (10 ký tự thay 16) |

**Hai hướng đã cân**: (A) *ăn theo từ khoá to nhất* — "Tử vi 2027, lá số tử vi, xem tử vi online"; (B) *một trang một ý định* — từ khoá
chính đúng câu người ta gõ + một ý định phụ + tên ngắn. Chọn **B**: site mới nên chưa lên được từ khoá đầu; A nhồi chữ nên Google
hay tự viết lại tiêu đề, và hai trang cùng từ khoá tranh nhau (trái SEO-1).

**Luật mới** (test `web/lib/tieu-de-tru.test.mjs` khoá): tiêu đề ≤ 60 ký tự kể cả hậu tố; mô tả 90–150 ký tự, ý chính nằm trong ~110 ký
tự đầu (điện thoại cắt ở đó); từ khoá đứng đầu; không hai trang trụ trùng bốn chữ đầu; tiêu đề hứa gì thì trang phải có. `{nam}` trong
tiêu đề / mô tả SEO = năm của menu, tự sang năm.

**Gỡ tranh từ khoá**: `/tarot` bỏ "ý nghĩa 78 lá" (của `/tarot/la-bai`) · `/phong-thuy` giữ "hướng nhà hợp tuổi", `/phong-thuy/huong-hop-tuoi`
chuyển "hướng nhà theo năm sinh" · `/doi-lich-am-duong` bỏ "ngày âm hôm nay", `/lich-am` giữ "lịch âm hôm nay". Sổ từ khoá CMS
(`cms/src/lib/so-tu-khoa.ts`) thêm các ý định này để bài blog máy viết không tranh.

**Cụm có người tìm mà chưa có trang** (đề xuất, chưa làm): "hợp tuổi vợ chồng" (39 so "thần số học tình yêu" 6; `/hop-doi` chỉ xem thần
số nên không được hứa "hợp tuổi") và "nốt ruồi trên mặt" (50 so "xem tướng mặt" 18).

**Đo**: Search Console, 28 ngày trước / sau, theo trang: lượt hiện, tỉ lệ bấm, vị trí. Chờ 3–4 tuần rồi mới kết luận.
