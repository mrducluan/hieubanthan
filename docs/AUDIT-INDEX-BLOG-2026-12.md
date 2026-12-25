# Audit lập chỉ mục blog + lộ trình (IDX-1) — 25/12/2026

Chủ dự án gửi hai ảnh: Search Console báo một bài blog "URL is not on Google · Page with redirect", và bàn làm việc CMS
báo 42 bài không hiện trên Google lần nào trong 28 ngày. Hỏi: vì sao bài đăng lâu mà chưa được lập chỉ mục, và vì sao điểm
kiểm định SEO / GEO / AEO cao mà không có tín hiệu tốt nào.

Khâu vòng tăng trưởng: **THU HÚT**. Chỉ số: số bài blog Google giữ trong chỉ mục / tổng số bài (dòng mới ở đầu bàn làm việc
CMS), số bài ở từng nhóm việc `gg_tai_chua_lap`, `gg_chua_tai`, lượt hiện 28 ngày của blog.

Phiên làm việc này **không đọc được Search Console** (khoá Google chỉ ở máy chủ web). Phần "đã đo" bên dưới là đo thẳng trên
hieuban.com hôm nay; phần "suy ra" ghi rõ là suy ra, và sau khi bản này lên web thì CMS tự có số thật thay cho phần suy ra.

## 1. Trả lời ngắn

1. **Ảnh Search Console không phải lỗi.** Địa chỉ anh kiểm tra có chữ "đ" (`…-va-đoc-12-cung…`). Đó là địa chỉ cũ của bài;
   từ BLOG-7 nó chuyển hướng 308 về địa chỉ không dấu (`…-va-doc-12-cung…`). Google báo "Page with redirect" cho địa chỉ cũ
   là đúng. Muốn biết bài thật đã vào chỉ mục chưa thì kiểm tra địa chỉ không dấu. Dòng "Sitemaps: Temporary processing
   error" và "Referring page: None" cũng chỉ nói về địa chỉ cũ đó.
2. **Không có lỗi kỹ thuật chặn lập chỉ mục** (đo 116 / 116 bài, mục 2).
3. **Nguyên nhân thật có bốn lớp**, xếp theo mức ảnh hưởng (mục 3): site mới chưa có link từ ngoài; đăng quá nhanh so
   với sức Google chịu tải; link nội bộ dồn vào 3 bài mới nhất; nội dung trùng ý, chưa ai đọc lại.
4. **Điểm kiểm định cao không mâu thuẫn với việc không có tín hiệu.** Điểm đó chấm *hình thức* của một bài (độ dài tiêu
   đề, hỏi đáp, ảnh, link). Google quyết định giữ bài theo bốn thứ điểm đó không đo: có ai tìm câu này không, bài có gì
   trang khác chưa có, site có được nơi khác nhắc tới không, và người đọc có ở lại không (mục 4).

## 2. Đã đo trên site (25/12/2026, đọc như Googlebot)

| Kiểm tra | Kết quả |
|---|---|
| Mã trạng thái 116 bài đang xuất bản | 200 cả 116 |
| Thẻ robots | `index, follow` cả 116 |
| Canonical | 113 bài tự trỏ; 3 bài thần số 5 / 7 / 9 trỏ về trang Ý nghĩa số (đúng chủ đích BLOG-EN đợt 2) |
| Có trong `sitemap.xml` | 113 / 113 bài cần index |
| Địa chỉ cũ có "đ" | 308 một bước về địa chỉ mới |
| Thời gian tới byte đầu | trung vị 0,20 giây, chậm nhất 1,0 giây (Q-I3 đã có tác dụng; 11/2026 là 0,8–1,35 giây) |
| Chữ trong bài | 1.324 – 5.483 chữ, trung vị 2.913; nội dung nằm trong HTML máy chủ |
| Khuôn chung giữa các bài | 3,6 % (thấp) |
| Trang danh sách | mọi bài đều có trên `/blog`, `/blog/trang/2…5` hoặc trang chuyên đề |

Các số đáng lo:

| Số đo | Giá trị | Vì sao đáng lo |
|---|---|---|
| Tuổi tên miền | 78 ngày (mở 08/10/2026) | Google cho site mới một "suất" tải nhỏ |
| Link từ site khác | 0 / 45 theo sổ kế hoạch backlink của anh (bản 27/11) | Không có tín hiệu uy tín nào từ ngoài |
| Số địa chỉ đang xin lập chỉ mục | khoảng 2.360 (1.142 Việt + 1.120 Anh + 96 trang ngày) | Rất nhiều so với một site 78 ngày, 0 link |
| Nhịp đăng blog | 116 bài trong 11 tuần; 58 bài riêng tháng 12; tuần 50 đăng 22 bài | Nhanh hơn Google kịp tải |
| Bài máy tự đăng chưa ai đọc | 57 (bàn làm việc CMS) | |
| Bài chưa ghi nguồn | 65; trong đó 39 bài không có link ra ngoài nào | |
| Bài chưa có từ khoá chính | 21 | |
| Cặp bài trùng từ 20 % cụm 5 chữ | 23 cặp (cụm tuổi làm nhà, Kim lâu, Hoang ốc, Tam tai, xông đất) | Google chỉ giữ một bài cho một ý |
| Link từ ngoài blog tới bài | 20 trang mẫu (công cụ, kiến thức) chỉ trỏ tới 15 / 116 bài | Xem mục 3.3 |
| Bài không có bài nào khác nhắc tới trong thân | 25 | |
| Bài không nằm trên trang 1 của `/blog` | 71 | Chỉ tới được qua phân trang |
| Bài bị sửa hàng loạt cùng ngày | 21 bài ngày 17/11, 11 bài ngày 12/12 | `lastmod` đổi mà nội dung chính không đổi làm Google bớt tin `lastmod` |

## 3. Vì sao Google chưa giữ bài (xếp theo mức ảnh hưởng)

### 3.1 Site chưa có uy tín từ ngoài (suy ra, mức ảnh hưởng lớn nhất)

Google lập chỉ mục theo ngưỡng: site càng được nơi khác nhắc tới thì càng được tải nhiều và giữ nhiều trang. hieuban.com
78 ngày tuổi, chưa có link nào từ site khác, chưa có nguồn độc lập nào nói về thương hiệu (ENT-1 đã ghi nhận). Audit
11/2026 đo được Google chỉ tải 50–100 lượt mỗi ngày cho cả site. Với khoảng 2.360 địa chỉ, một vòng tải hết mất hơn một
tháng, chưa kể tải lại.

Việc này không sửa bằng mã được. Nó sửa bằng việc thực hiện kế hoạch backlink 90 ngày đã có trên Drive (đang 0 / 45) và các
việc ENT-1.

### 3.2 Đăng nhanh hơn Google kịp tải (đã đo)

58 bài trong tháng 12, phần lớn do máy tự đăng khi đạt 85 điểm (BLOG-10, RY-1). Mỗi bài mới chia bớt suất tải của bài cũ
chưa được tải. Đăng thêm lúc này làm chậm cả kho, không làm nhanh hơn.

### 3.3 Link nội bộ dồn vào 3 bài mới nhất (đã đo, **đã sửa trong bản này**)

Khối "Bài viết liên quan" ở khoảng 700 trang kiến thức và các trang công cụ lấy đúng 3 bài mới nhất của mảng. Hệ quả:

- mọi trang của một mảng trỏ về cùng 3 bài; phần còn lại của 116 bài không nhận link nào từ ngoài blog;
- mỗi lần có bài mới, 3 link đó đổi chỗ, nên bài vừa có link vài ngày lại mất;
- trang Tarot, Nhân tướng, Chiêm tinh, Xem ngày tốt, tuổi làm nhà, xông đất, sao hạn không có khối này dù blog đã có bài
  của các mảng đó (BLOG-13).

### 3.4 Trùng ý và chưa có phần riêng (đã đo một phần)

23 cặp bài trùng nhau rõ; CMS-11 đo 18 từ khoá tranh nhau, bàn làm việc báo 21 bài chưa có từ khoá. Khi Google đã tải bài mà
vẫn không giữ ("Crawled – currently not indexed") thì lý do gần như luôn là nhóm này. Sau khi bản này lên web, CMS sẽ nêu
đúng bài nào rơi vào trạng thái đó.

### Không phải nguyên nhân

- Blog không phải mục tin tức theo cách Google hiểu. Sitemap tin tức và Google News chỉ dành cho bài thời sự trong 2 ngày;
  bài kiến thức huyền học không thuộc loại này, làm sitemap tin tức không giúp gì.
- Yêu cầu lập chỉ mục bằng tay từng bài không sửa được gốc. Nó chỉ đáng làm cho bài đã sửa xong.

## 4. Vì sao điểm kiểm định cao mà không có tín hiệu

| Google cần | Điểm kiểm định CMS có đo không | Nay đo ở đâu |
|---|---|---|
| Có người tìm câu này | Không | Search Console trong từng bài (CMS-15), Bản đồ từ khoá (CMS-11) |
| Bài có điều trang khác chưa có | Không (chỉ đếm chữ, hỏi đáp, ảnh) | Khối số liệu engine (CMS-13), hộp dữ kiện (BLOG-HOP) |
| Site được nơi khác nhắc tới | Không | Sổ backlink trên Drive |
| Google có giữ bài không | Không | **Mới (IDX-1): trạng thái lập chỉ mục từng bài ngay trong CMS** |

Cách gọi đúng từ nay: điểm kiểm định là **điểm hình thức**. Đạt 85 điểm nghĩa là bài không mắc lỗi trình bày, không
nghĩa là bài đáng được Google giữ.

## 5. Đã làm trong bản này (IDX-1)

1. **Máy tự hỏi Google trạng thái lập chỉ mục của từng bài** (URL Inspection API, cùng khoá Google đã nối ở CMS-15, không
   cần đặt gì thêm). Web hỏi mỗi 12 giờ, CMS đọc qua `GET /api/cms/google?chi_muc=1`.
   - Đầu bàn làm việc có một dòng: "Google đang giữ x / y bài blog trong chỉ mục".
   - Nhóm "42 bài không hiện" tách thành bốn nhóm, mỗi nhóm một cách xử lý:

     | Nhóm | Nghĩa | Việc làm |
     |---|---|---|
     | Google từ chối vì lỗi | chuyển hướng, trùng trang khác, bị chặn | sửa trước mọi việc khác |
     | Google đã đọc nhưng không lập chỉ mục | bài chưa đáng giữ | gộp vào bài trụ hoặc thêm phần riêng; không đăng thêm |
     | Google chưa tải lần nào | bài xếp hàng | cần link, không cần sửa chữ |
     | Đã vào chỉ mục nhưng không hiện | chưa nhắm đúng câu người ta gõ | đổi từ khoá chính hoặc gộp |

   - Khung "Google nói gì về bài này" trong từng bài cũng nói theo trạng thái đó.
   - Anh không phải dán từng link vào Search Console nữa, nên không còn kiểm nhầm địa chỉ cũ.
2. **Rải link nội bộ đều cho mọi bài** (`web/lib/bai-xoay.ts`): ô đầu của khối "Bài viết liên quan" vẫn là bài mới nhất của
   mảng; các ô còn lại chọn tất định theo đường dẫn của trang đang đặt khối. Mỗi bài có một nhóm trang trỏ tới, không đổi
   khi đăng bài mới. Test: 168 trang "sao ở cung" trỏ tới đủ mọi bài của mảng.
3. **Thêm khối bài viết** cho trang Tarot, Nhân tướng, Chiêm tinh, Xem ngày tốt, tuổi làm nhà, xông đất, sao hạn và các
   trang kiến thức của Nhân tướng, Tarot, Chiêm tinh.
4. **`/sitemap-blog.xml`**: sitemap riêng cho bài blog, đã khai trong robots.txt. Trong Search Console, mục Trang → lọc
   theo sitemap này sẽ ra đúng số bài blog đã vào chỉ mục và lý do của từng bài chưa vào.

## 6. Lộ trình

### Tuần 1 (việc của anh, khoảng 30 phút)

1. Deploy CMS rồi web (thứ tự nào cũng không vỡ).
2. Search Console → Sitemap → gửi `https://hieuban.com/sitemap-blog.xml`.
3. Máy tự giữ nháp theo tỉ lệ chỉ mục (mục 8), anh không cần đặt env. Nếu anh đã đặt `NOTFAIR_TU_XUAT_BAN=0` thì gỡ ra
   sau khi bản này lên, để máy tự đăng lại khi đủ điều kiện.
4. Mở CMS sau khoảng 5 phút (lượt đầu web cần gần một phút để hỏi Google): đọc dòng "Google đang giữ x / y bài".

### Tuần 2–4 (trong CMS, theo bàn làm việc)

5. Nhóm "Google từ chối vì lỗi": sửa hết.
6. Nhóm "đã đọc nhưng không lập chỉ mục": mỗi bài chọn một trong hai — gộp vào bài trụ cùng ý (địa chỉ cũ tự chuyển
   hướng), hoặc chèn số liệu engine (cột phải "Số liệu cho bài này") cùng một ví dụ tính từ đầu đến cuối. Sửa xong mới bấm
   Yêu cầu lập chỉ mục cho đúng bài đó.
7. 23 cặp trùng ở cụm tuổi làm nhà / Kim lâu / Hoang ốc / Tam tai / xông đất: gộp còn một bài trụ mỗi ý. Đây là cụm mùa
   Tết, nên làm trước 15/01/2027.
8. 21 bài chưa có từ khoá chính, 18 từ khoá tranh nhau: xử lý ở Bản đồ từ khoá.
9. 57 bài máy tự đăng: đọc, bài nào không đạt thì bỏ xuất bản. Ít bài tốt có lợi hơn nhiều bài trung bình.

### Tuần 2–12 (ngoài site)

10. Chạy kế hoạch backlink 90 ngày (đang 0 / 45). Thứ đáng đưa đi nhất là số liệu gốc engine tính được (26 số liệu của
    CMS-13, hộp dữ kiện BLOG-HOP): báo và blog khác có lý do để dẫn nguồn.
11. Việc ENT-1: hồ sơ thương hiệu ở các kênh, nguồn độc lập đầu tiên.

### Khi tỉ lệ chỉ mục từ 60 %

12. Mở lại đăng bài, tối đa 3 bài mỗi tuần, mỗi bài phải có ít nhất một thứ chỉ hieuban có.

## 7. Luật để không lặp lại (ghi vào CLAUDE.md, dòng IDX-1)

1. **Điểm kiểm định là điểm hình thức.** Không dùng nó để kết luận bài "tốt cho SEO".
2. **Nhịp đăng theo tỉ lệ chỉ mục.** Dưới 60 % bài đã vào chỉ mục thì không đăng thêm bài mới; trên 60 % thì tối đa 3 bài
   mỗi tuần cho tới khi site có link từ ngoài.
3. **Kiểm tra chỉ mục bằng CMS, không dán link tay.** Nếu phải dán thì lấy địa chỉ từ nút xem bài trên web, không lấy từ
   danh sách cũ của Search Console.
4. **Mỗi bài mới phải có link vào từ ngoài blog.** Khối "Bài viết liên quan" nay tự lo phần này; thêm mảng blog mới thì phải
   khai mảng cho trang công cụ và trang kiến thức của mảng đó.
5. **Không đổi địa chỉ, không sửa hàng loạt nếu nội dung chính không đổi.** Mỗi lần đổi là Google phải tải lại.
6. **Trước khi thêm một cụm trang mới (kể cả bản ngôn ngữ mới): xem tỉ lệ chỉ mục của cụm cũ.** Bản tiếng Anh thêm 1.120
   địa chỉ khi bản Việt chưa vào chỉ mục xong; lần sau mở từng cụm nhỏ.
7. **"Đã đọc nhưng không lập chỉ mục" là tín hiệu chất lượng**: xử lý bằng gộp hoặc viết thêm, không bằng yêu cầu lập chỉ
   mục lại.

## 8. Ba việc anh duyệt thêm (đã làm, cùng PR)

1. **Cửa nhịp đăng** (`cms/src/lib/nhip-dang.ts`, đổi luật BLOG-10): bài mới của NotFair / RankYak dù đạt 85 điểm vẫn ở nháp khi
   Google mới giữ dưới 60 % bài blog, hoặc 7 ngày qua đã có 3 bài mới. Ghi chú bài ghi rõ "nhịp đăng: …". Cron ngày tự đăng lại
   bài cũ nhất khi đủ điều kiện, nên anh không phải bấm tay và không cần đặt `NOTFAIR_TU_XUAT_BAN=0` nữa. Bài đã từng lên web
   (bản viết lại) không qua cửa này. Chỉnh bằng env CMS `NHIP_DANG_CHI_MUC` (mặc định 60, 0 = tắt) và `NHIP_DANG_BAI_TUAN`
   (mặc định 3, 0 = tắt). Chưa đọc được số Google thì chỉ còn giới hạn 3 bài mỗi tuần.
2. **Ngày sửa theo thân bài**: cột mới `noi_dung_sua_luc` (migration Payload `20261209_020000_idx_1_noi_dung_sua_luc`, có
   up / down). Chỉ đổi khi tiêu đề, mô tả, trả lời nhanh, thân bài hoặc hỏi đáp đổi. Web dùng nó cho `lastmod` trong sitemap,
   `dateModified` và dòng "Cập nhật" trên bài. Bài đang có lấy mốc đầu là ngày lưu gần nhất.
3. **Sitemap tiếng Anh gọn lại khi blog Việt dưới 60 %**: tạm không khai trang tiếng Anh dựng theo mẫu (kiến thức con, ngày,
   tháng, tuổi) chưa có lượt hiện nào trong 28 ngày. Trang công cụ, trang cụm và blog tiếng Anh luôn được khai. Trang bị bỏ
   khỏi sitemap vẫn mở được, vẫn cho index, vẫn có link nội bộ, và tự vào lại khi có lượt hiện hoặc khi blog Việt đạt 60 %.
   Không đọc được số Google thì khai đủ như cũ. Tắt hẳn bằng env web `SITEMAP_EN_GON=0`. Tác dụng của việc này khiêm tốn vì
   Google vẫn lần theo link; nó chỉ bớt lời mời tải, không chặn.
