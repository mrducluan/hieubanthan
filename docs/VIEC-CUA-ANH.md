# Việc của chủ dự án — danh sách nhắc

> Các việc dưới đây cần quyền tài khoản (Vercel, Render, Supabase, GoDaddy, Google…) nên em không tự làm được.
> **Mỗi phiên làm việc mới, Claude đọc file này và nhắc anh những mục chưa đánh dấu `[x]`.**
> Làm xong mục nào, anh đánh `[x]` (hoặc nhắn em đánh hộ).
> Cập nhật lần cuối: 2026-12-28 (việc mới nhất ở ngay dưới — CD-3; ZH-1; EN-AUDIT; IDX-1; MASTER-2; TON-1; D3; ANH-THAT; UI-D2 + MP-3; KM-KV; MASTER-1; KT-UI; RIÊNG-2; MENU-HN; HN-HOI; HN-NL; HN-GOP; SOAT-V2; RIÊNG-1; DUYET-13; DUYET-12; DUYET-11; DUYET-7; DUYET-6; UX-TD mục 0z; NL-1 mục 0y; AUDIT-W1 mục 0w; PR #416 mục 0v; AC-2 mục 0u; PR #405 mục 0s; soát + sửa #347 #348 #350 #353; RY-1 mục 4az; KM-0 mục 4ay; TK-1 mục 4ax; LH-1 + LH-2 + LH-3 mục 4aw; NF-BT mục 4av; SEO-Q mục 4au; SEO-P mục 4at; WS-2 + WS-1 + PT-NG1 mục 4as; KT-TT mục 4ar; PAY2S-1 mục 4aq; trước đó KW-6T 4ap, BT-UI 4ak, SEO-N 4al, BLOG-10 4am, TR-5 4an, SEO-O 4ao).


---

## SEO-TP (02/01/2027) — tiêu đề + mô tả mới của trang trụ

- Không migration, không env mới. Chỉ web (và sổ từ khoá ở CMS).
- [ ] Sau khi lên web: Search Console → Kiểm tra URL → Yêu cầu lập chỉ mục cho `/tu-vi`, `/bat-tu`, `/chi-tay`, `/than-so`, `/chiem-tinh`,
  `/thoi-gian-toi`, `/lich-am`, `/hop-doi`.
- [ ] Sau 4 tuần: Search Console → Hiệu suất → so 28 ngày trước / sau theo Trang, gửi em ảnh chụp.

---

## SAT-BAN + GIAO-NAM (01/01/2027) — dùng hết điều khách nhập; đầu năm không lẫn hai năm

- Không migration, không env mới. Deploy engine trước, web sau.
- [x] Đọc và duyệt lời mới `engine/app/kb/data/sat_ban_kb.json` — anh giao Claude đọc lại và duyệt thay (01/01/2027).
- [ ] Đọc lại mục "hoàn cảnh bạn tự khai" ở `/chinh-sach-rieng-tu` (ghi thêm nơi dùng, hiệu lực 01/01/2027).

---

## NHAP-CHUNG (01/01/2027) — một cách nhập lá số cho mọi mảng

- Không migration, không env mới. Deploy engine trước, web sau.
- [ ] Mở bằng điện thoại thật (Chrome Android và Safari iPhone): `/tu-vi`, `/chiem-tinh`, `/than-so` — gõ ngày vào ô, chạm
  năm, chọn hoàn cảnh, xem có chỗ nào bàn phím che hay khó bấm thì chụp gửi em.
- [ ] Sau 2 tuần: `/quan-tri/tang-truong` → bảng "Nhập ngày sinh trên điện thoại": xem tỉ lệ xong / mở và câu nào rơi nhiều
  nhất. Không còn nhóm form cũ để so song song; muốn so lại thì nhắn em đặt `TI_LE_BUOC = 0.5`.

---

## BN-4 (31/12/2026) — sổ kết quả của bộ não

- [ ] Chạy `supabase/migrations/0048_bn_ket_qua.sql` (rollback: `0048_bn_ket_qua.down.sql`) — em chạy qua kết nối Supabase
  sau khi job `supabase` của PR xanh. Thêm MỘT bảng `bn_ket_qua` (chỉ con số tổng) + năm hàm; không đổi bảng / hàm cũ.
- [ ] Kiểm: `supabase/kiem_thu/da_chay_chua.sql` có dòng "0048 … | t", hoặc `/quan-tri` → thẻ Migration thấy 0048.
- [ ] Mở `/quan-tri/hoc` → khung "Sổ kết quả": mỗi thay đổi một dòng, 28 ngày sau máy tự ghi kết luận.

---

## BN-3 (31/12/2026) — phiên hằng tuần của bộ não

- Mỗi sáng thứ Hai một phiên tự chạy theo skill `.claude/skills/bo-nao-tuan` (tác vụ định kỳ của ứng dụng Claude trên máy
  anh — máy phải bật và ứng dụng đang mở thì phiên mới chạy). Không migration, không env mới.
- [ ] **Mỗi tuần (~30 phút)**: đọc bản tóm tắt lô ở cuối phiên; đọc các PR **đổi lời** được liệt kê rồi merge hoặc góp ý.
  PR chỉ mã + test em tự merge khi CI xanh; PR đổi lời kho tri thức em KHÔNG tự merge.
- [ ] Muốn đổi cách làm (cho tự merge cả PR lời, đổi số mục mỗi tuần, đổi ngày chạy): nhắn em, em sửa skill qua PR.

---

## BN-2 (30/12/2026) — trọng tài xếp "Hàng đợi tuần này" cho người duyệt

- Thiết kế: `docs/BO-NAO-TU-CAI-TIEN.md` mục 3.2 – 3.3. Máy chỉ XẾP THỨ TỰ từ con số tổng; đọc lại và sửa lời vẫn là
  việc của người duyệt (Kho tri thức → PR). Luật hạ hộp và con số công khai của LG-ĐS không đổi.
- [x] *(đã chạy 30/12/2026 qua kết nối Supabase, sau khi job `supabase` xanh)* Chạy `supabase/migrations/0047_bn_phieu_theo_nhom.sql` (SAU 0034; chạy lại được; rollback
  `0047_bn_phieu_theo_nhom.down.sql`). Chỉ thêm MỘT hàm đọc (gộp phiếu theo nhóm mã, đếm theo người, không trả khoá
  người dùng); không bảng mới. Em chạy thay qua kết nối Supabase sau khi job `supabase` của PR xanh.
- [x] Kiểm: `supabase/kiem_thu/da_chay_chua.sql` có dòng "0047 … | t", hoặc `/quan-tri` → thẻ Migration thấy 0047.
- [ ] Deploy **engine trước web** (web gọi route mới `/v1/quan-tri/bo-nao/hang-doi`; engine cũ → khung báo "máy xếp hàng
  đợi chưa trả lời", không lỗi trang).
- [ ] Mở `/quan-tri/hoc` → khung "Hàng đợi tuần này": đọc từng mục, mở kho tri thức theo link, sửa lời nào thấy chưa đúng.

---

## BN-1 (30/12/2026) — sổ tín hiệu theo tuần của "bộ não tự cải tiến"

Thiết kế cả sáu đợt: `docs/BO-NAO-TU-CAI-TIEN.md`. Đợt này chỉ thêm chỗ GIỮ LỊCH SỬ con số tổng theo tuần.

- [x] *(xong 30/12/2026: khoá cũ trên máy chủ engine chưa từng được đăng ký trong DB nên nhật ký ngừng ghi từ 27/10; đã đặt khoá mới ở cả hai nơi và hỏi thử thấy có dòng mới — còn lại nút "Dựng kho vectơ")* **BN-0 — bật nhật ký câu hỏi thật**: mục 4q bên dưới (chạy `0031_nhat_ky_khoa_rieng.sql`, đặt
  `NHAT_KY_KHOA` + `NHAT_KY_HOI=1` trên Render), rồi `/quan-tri/hoc` → bấm "Dựng kho vectơ" một lần. Chưa làm thì cột
  "Câu hỏi" của sổ luôn là 0 và vòng cải thiện hỏi đáp vẫn học từ câu tự viết.
- [x] *(đã chạy 30/12/2026 qua kết nối Supabase; sổ đã chụp lần đầu)* Supabase → SQL Editor → chạy `supabase/migrations/0046_bn_tin_hieu.sql` (SAU 0034; chạy lại được; rollback
  `0046_bn_tin_hieu.down.sql`). Thêm MỘT bảng `bn_tin_hieu_tuan` (chỉ số tổng: tuần, nguồn, mảng / nhóm mã, ba con số —
  không user_id, không mã hộp, không câu hỏi) và hai hàm. Không đổi bảng nào đang có.
- [x] Kiểm: `supabase/kiem_thu/da_chay_chua.sql` có dòng "0046 … | t", hoặc `/quan-tri` → thẻ Migration thấy 0046.
- [ ] Sáng hôm sau (cron 8:03) mở `/quan-tri/hoc` → khung "Sổ tín hiệu theo tuần" có bảng 12 tuần (lần chụp đầu lấy lại
  tới 26 tuần từ dữ liệu đang giữ). Muốn xem ngay: gọi tay `/api/cron/hang-ngay` như các lần trước.
- [x] Ba con số của 4 tuần gần nhất: em tự đọc qua kết nối Supabase (số liệu không ghi vào repo công khai).
- Thứ tự deploy: chạy migration trước hay sau web đều được (chưa chạy → khung báo "chưa đọc được sổ", cron bỏ qua bước chụp).

---


## CD-3 (28/12/2026) — Chân dung tổng hợp làm lại theo nét người

- [ ] Deploy **engine trước, rồi web** (web mới gửi thêm họ tên; engine cũ sẽ báo lỗi). Không migration, không env.
- [ ] Đọc duyệt lời mới: `/quan-tri` → Kho tri thức → "Chân dung tổng hợp · Mười hai nét, ba lớp, hai mặt" (12 nét, 6 cặp hai mặt; bản Anh cùng tên). Duyệt xong nhắn em chuyển nhãn.
- [ ] Mở `/chan-dung` với hồ sơ của anh và một người thân: câu chân dung đầu trang có đúng người không, nét nào sai thì bấm "Chưa đúng".

---
## UI-6 (27/12/2026) — ba bản Hoa / Hàn đủ bài luận 13 chương, hỏi đáp, lịch ngày tốt
- Deploy **engine trước web**. Không migration, không env bắt buộc. Báo cáo: `docs/soat/2026-12-ui-6.md`.
- [ ] **UI-6a.** Tìm một người Malaysia / Singapore và một người Hàn đọc thử 1 bài (lời hiện do máy viết, máy đọc duyệt).
- [ ] **UI-6b.** Gọi thử các số đường dây hỗ trợ in trên trang nếu có người quen ở đó: Malaysia Befrienders 03-7627 2929, Talian Kasih 15999; Singapore SOS 1767; Đài Loan 1925; Hàn Quốc 109.
- [ ] **UI-6c.** Chọn môn tiếp theo mở cho ba bản (em đề xuất: Hôm nay + Thời gian tới, vì dùng lại kho đã có).

## ZH-1 + ZH-2 (27/12/2026) — bản phồn thể `/zh-hant` (55 trang, miễn phí), đã mở cho Google
- Deploy **engine trước web**. Không migration, không env bắt buộc.
- [x] **ZH-1a.** Đọc duyệt: anh uỷ quyền cho máy đọc như người Đài Loan (27/12/2026). Ba vòng, báo cáo `docs/soat/2026-12-zh-hant.md`. Chưa có người thật đọc.
- [ ] **ZH-1b.** Search Console → Sơ đồ trang web → thêm `https://hieuban.com/sitemap-zh-hant.xml`.
- [ ] **ZH-1c.** Google Ads → Keyword Planner, vị trí Đài Loan + Hồng Kông, tiếng Hoa phồn thể: 紫微斗數, 八字, 紫微斗數排盤, 八字排盤, 夫妻宮, 日主, 塔羅. Xuất CSV gửi em.
- [ ] **ZH-3a.** Bản giản thể `/zh-hans` (Malaysia, Singapore, hải ngoại): Search Console → Sơ đồ trang web → thêm `https://hieuban.com/sitemap-zh-hans.xml`. Muốn ẩn khỏi Google: env web `ZH_HANS_INDEX=0` rồi Redeploy.
- [ ] **ZH-3b.** Keyword Planner, vị trí Malaysia + Singapore, tiếng Hoa giản thể: 紫微斗数, 八字, 八字排盘, 紫微斗数排盘, 夫妻宫. Xuất CSV gửi em.
- [ ] **KO-1a.** Bản tiếng Hàn `/ko` (chỉ Bát tự): Search Console → Sơ đồ trang web → thêm `https://hieuban.com/sitemap-ko.xml`. Ẩn khỏi Google: env web `KO_INDEX=0` rồi Redeploy.
- [ ] **KO-1b.** Keyword Planner, vị trí Hàn Quốc, tiếng Hàn: 사주, 무료사주, 만세력, 사주풀이, 궁합, 일주, 십성. Xuất CSV gửi em. (Naver chiếm khoảng một phần ba tìm kiếm ở Hàn: nếu số Google tốt, em làm tiếp Naver Search Advisor.)
- [x] **UI-5a.** Cờ ở nút ngôn ngữ: anh chốt 2026-12-27 繁體 dùng quả địa cầu thay cờ Đài Loan, 简体 giữ cờ Trung Quốc.
- Muốn ẩn lại khỏi Google: đặt env web `ZH_HANT_INDEX=0` rồi **Redeploy**.
- Sau 8–12 tuần: xem lượt hiện, lượt bấm, `reading_completed` có `nguon = zh-hant` rồi quyết mở rộng hay dừng.

## NN-1 (26/12/2026) — nền nhiều ngôn ngữ, ủng hộ bản Anh, app Rust

- [ ] Deploy engine và web (thứ tự nào cũng được, không migration).
- [ ] Nhận ủng hộ từ khách nước ngoài: đặt env `UNG_HO_PAYPAL` ở dự án web trên Vercel (`paypal.me/tên` hoặc email PayPal) rồi Redeploy. Chưa đặt thì thẻ ủng hộ ở bản Anh chỉ hiện khi có ví `UNG_HO_VI`.
- [ ] Sau deploy mở `/en/bazi`, kéo xuống cuối bài: có thẻ "Support us", bấm ra `/en/support`.
- [ ] Trả lời hai câu còn lại ở `docs/NGHIEN-CUU-NGON-NGU-TIEP-THEO.md` mục 8: ưu tiên phồn thể, Brazil hay Hàn; ngân sách người bản xứ.
- [ ] Trước khi mở bản phồn thể: gửi giấy phép dịch + bán bằng văn bản của bốn cuốn Tử vi Đài Loan / Hồng Kông (mua sách chưa phải là có quyền này).
- [ ] Lấy số từ Google Keyword Planner gửi em: Đài Loan + Hồng Kông `紫微斗數`, `八字`, `紫微命盤`, `八字命盤`; Hàn `사주`, `궁합`, `무료 사주` (thêm số Naver); Brazil `mapa astral`, `bazi`, `horóscopo chinês`.
- [ ] Tìm một người Đài Loan rành tử vi / bát tự để đọc duyệt, hỏi giá theo từ.

---

## EN-AUDIT (26/12/2026) — soát 10 mảng bản tiếng Anh

Báo cáo: `docs/soat/2026-12-en-audit.md`.

- [ ] Deploy **engine trước, rồi web**. Không migration, không env mới.
- [ ] Nhờ một người bản xứ thật đọc ba trang: `/en/bazi`, `/en/i-ching`, `/en/tarot` (mới có agent đọc).
- [x] Chọn ý tưởng ở mục 5 của báo cáo: thẻ "90 ngày tới" (đã làm, mã 90N).
- [ ] Mở `/thoi-gian-toi` và `/en/year-ahead` trên điện thoại, đọc câu tóm tắt và các quãng của thẻ "90 ngày tới" với lá số của anh.
- [ ] Bấm "Tải tệp lịch" ở thẻ ấy trên iPhone và Android, mở tệp xem có vào lịch và nhắc đúng 9 giờ sáng không (em chưa thử được trên máy thật).

## CMS-16 (25/12/2026) — sửa sau lượt soát ba PR

- [ ] Bấm "Soạn bản 2027" cho bài "Sinh con năm 2026" (nay an toàn): đọc 5 chỗ có dấu "[Cần đọc lại cho 2027: …]" (dấu đầu bài liệt kê các câu máy chỉ đổi số năm), sửa rồi xoá dấu; bảng "trước → sau" nằm ở ô Ghi chú của Chủ biên.
- [ ] Nếu bàn làm việc CMS có việc "Lịch hẹn không chạy được" thì mở bài, sửa lỗi ghi ở đó rồi xuất bản hoặc hẹn lại.

## IDX-1 (25/12/2026) — blog chưa được Google lập chỉ mục

Báo cáo + lộ trình: `docs/AUDIT-INDEX-BLOG-2026-12.md`.

- [ ] Deploy **CMS trước, rồi web** (CMS tự chạy 1 migration lúc build; thứ tự ngược lại cũng không vỡ). Không env bắt buộc.
- [ ] Search Console → Sitemap → gửi `https://hieuban.com/sitemap-blog.xml`.
- [ ] Ảnh anh gửi là địa chỉ CŨ có chữ "đ" (đã chuyển hướng). Bài thật: `/blog/cach-xem-tu-vi-lap-la-so-va-doc-12-cung-tung-buoc`.
- [ ] Máy nay tự giữ nháp khi dưới 60 % bài vào chỉ mục hoặc tuần đã đủ 3 bài mới, và tự đăng lại khi đủ điều kiện. Nếu anh đã đặt `NOTFAIR_TU_XUAT_BAN=0` thì gỡ ra sau khi deploy.
- [ ] Mở CMS (chờ khoảng 5 phút sau deploy): đầu bàn làm việc có dòng "Google đang giữ x / y bài blog". Nhắn em con số đó.
- [ ] Làm theo bốn nhóm việc mới ở bàn làm việc; gộp cụm tuổi làm nhà / Kim lâu / Hoang ốc / Tam tai / xông đất trước 15/01/2027.
- [ ] Chạy kế hoạch backlink 90 ngày trên Drive (đang 0 / 45). Đây là việc ảnh hưởng lớn nhất và em không làm thay được.
- [ ] Ba việc ở mục 8 của báo cáo đã làm theo lời anh duyệt. Không muốn gọn sitemap tiếng Anh: đặt `SITEMAP_EN_GON=0` ở dự án web.

## CMS-15 (25/12/2026) — số Google trong từng bài viết

- [x] Nối Google: khoá đã đặt, GA4 đã ra số (25/12/2026).
- [ ] Bản này lên web xong, mở `/quan-tri/tang-truong` xem phần Search Console đã ra số chưa. Không cần đổi biến `GSC_SITE_URL`: web tự chọn mục Search Console mà tài khoản xem được.
- [ ] Vào CMS: việc từ số Google đứng đầu bàn làm việc. Sửa trước các bài ở "Google hiện nhiều mà ít người bấm".

## CMS-14 (25/12/2026) — bài sắp cũ và ngày tháng âm

- [ ] Vào CMS, bàn làm việc → "Bài có năm sắp cũ" → bài **Sinh con năm 2026** → bấm **Soạn bản 2027**. Đọc các đoạn có dấu `[Cần đọc lại…]`, sửa, xoá dấu rồi xuất bản.
- [ ] Bài đó đang ghi lệch 1 ngày ở 7 trong 12 tháng âm (ví dụ tháng Tư 2026 bắt đầu 17/5, bài ghi 16/5). Bản 2027 đã dùng ngày đúng.

## CMS-13 (25/12/2026) — số liệu engine trong bài viết

- [ ] Mở một bài trong CMS: cột phải có **Số liệu cho bài này**. Bấm **Chèn vào bài** hoặc **Chép câu**. Muốn xem cả kho 26 số liệu thì gõ `/so` trong thân bài.
- [ ] Nên chèn trước vào bài đang có người đọc: vô chính diệu, thiếu hành, tuổi làm nhà, hướng nhà.
- [ ] Đọc giúp em lời của 26 số liệu (máy viết, anh chưa đọc). Câu nào chưa ưng thì nhắn em, sửa một chỗ là mọi bài đổi theo.

## CMS-11 + CMS-12 (25/12/2026) — bàn làm việc, bản đồ từ khoá, khu quản trị

- [ ] Vào CMS: đầu bảng điều khiển là danh sách việc cần làm. Làm từ trên xuống.
- [ ] Mở **Bản đồ từ khoá** (menu trái): 11 bài đang cùng nhắm "tử vi", 7 bài "bát tự". Xem gợi ý, sửa nếu cần rồi bấm **Đổi**.
- [ ] Bài "Sinh Con Năm 2026 Tháng Nào Đẹp?" sắp cũ: quyết cập nhật sang 2027 hay gộp.
- [ ] Hẹn giờ thử một bài: bài lên trong khoảng 5 đến 15 phút sau giờ hẹn.
- [ ] `/quan-tri/cai-dat`: sửa vài số rồi bấm một nút **Lưu** ở cuối nhóm.

## CMS-10 (25/12/2026) — màn hình sửa trang mới

- [ ] Không cần đặt gì thêm: web dùng lại `CMS_URL`, `CMS_PREVIEW_SECRET`, `CMS_API_KEY` đang có. Nút "Xem trước" hiện chạy được thì khung xem trực tiếp cũng chạy.
- [ ] Deploy xong, vào CMS → **Trang website** → mở **Tử vi**: bên phải phải thấy trang web thật. Bấm vào tiêu đề trên web, ô "Tiêu đề trang (H1)" bên trái phải mở ra.
- [ ] Thử ô **"Muốn sửa gì trên web?"** ở đầu danh sách: dán một câu, hoặc dán link một trang.
- [ ] Khung bên phải trống: bấm "Ẩn trang web" rồi "Xem web cạnh form"; vẫn trống thì nhắn em (thường là `CMS_URL` trên dự án web khác `https://cms.hieuban.com`).

## CMS-9 (25/12/2026) — sửa 9 lỗi CMS + quản trị

- [ ] Merge xong, Vercel tự deploy CMS và web (thứ tự nào cũng được; không env mới, không migration Supabase). CMS tự chạy 2 migration lúc build.
- [ ] Vào CMS → **Menu đầu trang** → tab **Phiên bản**: phải thấy một bản (trạng thái đang chạy). Lưu nhầm thì mở bản cũ, bấm khôi phục.
- [ ] Xoá thử một bài nháp: bài vào **Thùng rác** (nút ở đầu danh sách Bài viết). Đừng tích ô xoá vĩnh viễn nếu còn muốn lấy lại.
- [ ] Mở `/quan-tri/hoc`: khung "Lệch theo ngôn ngữ" không còn báo thiếu migration 0034.

## MASTER-2 — chạy thử năm mảng kinh doanh (2026-12-24)

- [ ] **Deploy engine trước, rồi web.** Không migration, không env mới, không tăng `ENGINE_VERSION`.
- [ ] Đọc lời mới em viết (chưa ai duyệt): việc "vay vốn" ở `engine/app/kb/data/co_van_tam_tai_kb.json` → `viec.vay_von` (11 câu) và
      câu `tra_loi.nghieng.chua_du`; sáu câu chuỗi quay về ở `tuvi_phi_hoa_kb.json` → `chuoi_chuyen_ky.*.*_quay_ve`; câu "cùng một
      nhịp" của Hợp đôi và hai câu độ lệch của Chân dung (trong mã `luangiai/hop_doi.py`, `chan_dung_tong_hop.py`).
- [ ] Mở `/hop-doi`, nhập một người: dưới "Nhịp năm" có khối "Thêm một cách nhìn · theo tuổi" (ba lớp, không điểm).
- [ ] Mở `/quan-ly-nhan-su` → "Xem thử đội ngũ mẫu": bấm từng người, ô "Nhịp làm việc năm nay" phải khác nhau theo người.
- [ ] Mở `/co-van`, hỏi "Tôi có nên nhận lời mời làm giám đốc kinh doanh ở công ty khác trong 6 tháng tới không?": phải ra
      "chuyển việc · 6 tháng tới".
- [ ] **Sáu việc anh giao em tự chốt — đã làm** (lý do từng việc ở `docs/soat/2026-12-master-2.md` mục cuối). Anh xem và đổi lại
      nếu muốn:
      - Lời mới chưa ai đọc: ba việc `viec.ky_hop_dong`, `viec.tuyen_nguoi`, `viec.dong_cua` (mỗi việc 11 câu, vi + en) ở
        `co_van_tam_tai_kb.json`; câu `khau_gan_nhat` ở `doanh_chu_gop_von_kb.json`.
      - **Tuyển người**: `/co-van` nay trả lời câu CHỈ hỏi thời điểm ("tháng 3 có nên tuyển thêm hai nhân viên"); câu chọn ai
        theo tuổi / mệnh / ngày sinh và câu cho người nghỉ việc vẫn từ chối. Đây là nới hẹp cổng tuyển dụng — anh không muốn
        thì gỡ ba dòng `MASTER-2b` trong `luangiai/co_van_tam_tai.py` (`_kiem_an_toan`).
      - **Chân dung "Một câu hỏi, hai lá số trả lời"**: chương đọc miễn phí "Công việc & tiền" có hai câu, chương trả Sao bốn
        câu. Muốn chương miễn phí không có câu nào: đặt `HAI_LA_TOI_DA["cong_viec_tien"] = 0` trong `chan_dung_tong_hop.py`.
      - Sổ nháp, form đội ngũ, form người được mời không còn ngày sinh mẫu; link hợp đôi quan hệ sếp có nút "Ai là sếp?".
## TON-1 — ba việc tồn + đọc duyệt các câu KB mới (2026-12-24)

- [ ] Deploy **engine trước web** (web cũ bỏ qua trường mới; engine cũ thì ba khối mới tự ẩn).
- [ ] Mở `/phong-thuy`, lập bàn Huyền Không cho nhà xây trước 2024: dưới dòng "Nay đang là vận 9" có khối nói hai sao 9 đang ở phía nào.
- [ ] Mở `/chi-tay`, chụp hai bàn tay: khối so sánh có bảng ba dòng số đo, hai cột Trái / Phải.
- [ ] Mở `/nhan-tuong`, đo ảnh rồi xem bài đọc: dưới dáng mặt có "Số đo trên ảnh bạn vừa dùng" (ba vạch trán / mày–mũi / mũi–cằm).
- [ ] Lời mới của khối vận (`phongthuy_huyen_khong.json → van_doi`, vi + en) do em viết và tự duyệt theo lời anh giao; anh muốn đọc thì ở đó.
- [x] Câu `chi_tay.so_sanh.can_xung` (vi + en): anh duyệt 2026-12-24, đã bỏ vế "bản tính và cách hành động khá nhất quán" —
      hai tay của hầu hết mọi người đều đo giống nhau nên vế ấy gần như ai cũng nhận. Nay chỉ nói hai tay cân xứng, cùng nhóm.

## D3 — bước ngoặt đổi giai đoạn, chạm vào sao, hai lá số giống và khác (2026-12-24)

- [ ] **Deploy engine trước, rồi web.** Không migration, không env mới.
- [ ] Mở `/tu-vi` trên điện thoại: bấm một sao trong "Chi tiết cung" thấy Thế mạnh · Cần lưu ý · Gợi ý; cung có câu sách thì có mục "Sách xưa ghi gì về cung … của bạn".
- [ ] Cuộn qua bài luận ở `/tu-vi` và `/bat-tu`: khối "Hai lá số giống và khác ở đâu?" hiện mức Tử vi và Bát tự từng mảng.
- [ ] Đọc 19 mục "vai trò sao" (`engine/app/kb/data/tuvi_phi_hoa_kb.json` → `vai_tro_sao`): lời có sẵn từ trước, nay mới hiện cho người dùng.
- [ ] Người sắp đổi giai đoạn mười năm (còn ≤ 3 năm) sẽ thấy hộp "Bước ngoặt tuổi N" ở chương "Các giai đoạn cuộc đời" — anh thử một lá số như vậy.

## ANH-THAT — ảnh mặt + ảnh bàn tay thật, tự phóng vùng đo (2026-12-24)

- [ ] Deploy **engine trước web** (web mới gửi thêm `chan_toc_may`; engine cũ bỏ qua nên không vỡ).
- [x] Đọc ba câu mới trong `engine/app/kb/data/tuong_do_anh_kb.json` (+ `en/`): `chi_tay.so_sanh.chuyen_dich`,
      `chi_tay.so_sanh.lech_nhe`, `nhan_tuong.canh_bao_chan_toc` — anh giao em đọc và duyệt 2026-12-24 (TON-1): giữ nguyên cả ba.
- [ ] Quyết: câu so hai bàn tay nay KHÔNG còn nói "bạn đã chủ động rèn luyện" khi tỉ lệ hai tay lệch nhau (lý do: xương
      hai tay một người gần bằng nhau, chênh là do góc chụp). Khung Tiên Thiên / Hậu Thiên vẫn giữ. Anh muốn giữ lời cũ thì báo em.
- [ ] Muốn chỉnh ngưỡng "ngón ngắn", "cằm nhọn", "đầu mũi nhọn" cho sát người thật: cần ảnh của khoảng 20–30 người
      (có đồng ý), một người chưa đủ.

## UI-D2 + MP-3 — sắp lại trang Tử vi / Bát tự, ba chương miễn phí (2026-12-24)

- [ ] **Deploy engine trước, web sau** (web mới đọc trường `nam_cua_ban`; engine cũ chưa có thì khối năm tự ẩn).
- [ ] **Vào `/quan-tri/cai-dat` → "Số chương xem miễn phí"**: nếu ô này đã từng được lưu số 1 thì đặt lại **3** (giá trị đã lưu thắng
  mặc định mới trong mã). Chưa từng lưu thì không cần làm gì.
- [ ] Mở `/tu-vi` và `/bat-tu` trên điện thoại thật, xem: ô "Bạn đang ở chặng nào?", khối "Năm … của bạn", chương 1 đứng trước
  "Tóm tắt cả bài", hai nút Đúng / Chưa đúng nhỏ, nút gập cuối trang.
- [ ] MP-3b + MP-3c: sau khi deploy, thử khai "Đã kết hôn" ở ô "Bạn đang ở chặng nào?" → chương 1 có thêm câu "Theo hoàn cảnh
  bạn khai"; trong mùa Tết (tới mùng 10) khối "Năm … của bạn" phải hiện đủ ba mảng cho khách chưa mở khoá.
- [ ] Theo dõi 2 tuần sau khi bật ba chương miễn phí: tỉ lệ `paywall_viewed → unlock_clicked` và số lượt AI diễn đạt (ba chương
  thay vì một). Bài 4 chương (Bản đồ con số, Thời gian tới) em để 2 chương miễn phí — anh muốn 3 thì báo em.

## MASTER-1 — chạy thử năm mảng, sửa sáu lỗi, nối dữ kiện ra giao diện (2026-12-24)

- [ ] **Deploy engine trước, rồi web.** Không migration, không env mới. `ENGINE_VERSION` lên 0.1.12.
- [x] Đọc hai câu KB mới của cục "ngoài bốn cục (bàn thế quái)" — anh giao em đọc và duyệt 2026-12-24 (TON-1): sửa một chỗ tối nghĩa ở bản Việt ("không cùng về" → "không sao nào về"), bản Anh giữ.
- [ ] Mở `/phong-thuy` với nhà của anh: bàn Huyền Không màu sao theo vận 9; bấm một ô thấy lĩnh vực, mười năm tới, đặt nước, chăm nhà.
- [ ] Mở `/kinh-dich`, gieo một quẻ: khung Lục Hào có "Hào đại diện cho việc bạn hỏi"; cuối bài có link sang trang quẻ.
- [x] Siết luật chấm mức Lục Hào — anh duyệt 2026-12-24, em đã làm theo Tăng San Bốc Dịch (MASTER-1b; sau MASTER-1c: 5,5 % quẻ đổi mức, chi tiết ở `docs/soat/2026-12-master-1.md`).
- [x] Các đề xuất còn tồn — em đã làm ở MASTER-1c (sao tháng từng phía, hộp Lập xuân năm tới, dải ba cách đọc quẻ, lá của ngày theo lĩnh vực, năm cột ngũ hình, Lục Hào thêm tuyệt / hoá mộ / hoá tuyệt / hoá phá).
- [ ] Mở `/phong-thuy`, bấm một ô trên bàn Huyền Không: có "Ba tháng tới ở phía này". Mở `/tarot`, lật lá của ngày: có từ khoá + các nút lĩnh vực.
- [x] Hai tay cạnh nhau, số đo ảnh trong bài Nhân tướng, khối "cục lúc xây ↔ vận đang đi" cho nhà ở — đã làm ở TON-1.
- [ ] Phần đo chỉ tay trên ảnh em chưa thử được (máy phiên không có ảnh bàn tay thật) — nhờ anh thử trên điện thoại.
## RIÊNG-2 — bài Tử vi không tự nói ngược (đợt 1, 2026-12-24)

- [ ] Deploy engine trước web. Không migration, không env mới.
- [ ] Đọc 5 câu lời mới (chờ anh duyệt, đang là nháp): hai câu "hôn nhân hai mặt" ở `tuvi_luan_hoi_kb.json → hai_mat` (mục cuối), và ba câu khuôn của hộp "Năm N sắp tới" + câu "hai nét cùng có" trong `engine/app/luangiai/tuvi_doi_song.py` (`_hop_nam_toi`, `_noi_hai_net`).
- [x] Chọn làm tiếp đợt 2 và đợt 3 — anh đã duyệt cả hai; đợt 3 là mục D3.
## MENU-HN — menu "Bản thân" trỏ thẳng /hom-nay (2026-12-24)

- [ ] Deploy web và CMS (không cần engine, không migration Supabase, không env mới). CMS tự chạy migration dữ liệu `menu_hn_ban_than` lúc deploy.
- [ ] Mở `hieuban.com`, rê vào "Bản thân": sáu dòng, ba dòng đầu là Hôm nay của bạn · Tuần & tháng này · Về tôi. Bấm từng dòng xem có mở đúng phần của trang Hôm nay không (cả trên điện thoại, nút Menu).
- [ ] Nếu menu ở CMS anh từng sửa tay mục "Bản thân": vào CMS → Menu đầu trang kiểm lại (migration chỉ đổi mục cha còn trỏ `/ban-than`, không đè dòng anh đã sửa).
- [ ] Chữ SEO mới của `/hom-nay` chỉ áp khi CMS "Trang website" → /hom-nay chưa sửa tay tiêu đề / mô tả. Sau 4 tuần xem Search Console cụm "ngày cá nhân hôm nay", "hôm nay nên làm gì theo ngày sinh".
- [ ] Việc để sau (chưa làm): muốn lấy cụm "tử vi hôm nay" thì cần một trang riêng đọc được ngay không cần hồ sơ.

## HN-HOI — ô "định làm gì, đang thắc mắc gì" dẫn tới nơi có lời giải (2026-12-24)

- [ ] **Deploy engine trước, rồi web** (không migration, không env mới). Engine cũ thì web chỉ không hiện khối.
- [ ] Mở `hieuban.com/hom-nay`, gõ vào ô "Hôm nay bạn định làm gì, đang thắc mắc gì?" một câu hỏi (vd "Tôi có nên đổi việc không?") → dưới ô hiện khối "Lời giải cho điều bạn hỏi nằm ở đây" với các lối sang từng môn; bấm "Hỏi một quyết định" thì trang Cố vấn đã điền sẵn câu.
- [ ] Đọc thử nhãn các lối: đều là chữ sẵn có của sổ ý định chung (`y_dinh_chung.json`), em không viết câu mới. Tiêu đề ô sửa được ở CMS "Trang website" → /hom-nay → "Tiêu đề mục ý định" (nếu anh đã sửa tay ở CMS thì chữ cũ vẫn giữ).
- [ ] Sau deploy xem PostHog `cross_cta_clicked{tu=hom_nay_hoi}` theo `den`.
## KM-KV — Kỳ Môn: hướng trống và giờ «Bàn đứng yên» (2026-12-24)

- [ ] Deploy **engine trước web** (web cũ bỏ qua trường mới; engine cũ → web không hiện khối).
- [ ] Đọc lời mới trong `engine/app/kb/data/ky_mon_kb.json`: mục `khong_vong` (5 câu + 3 câu sách) và `cach.phuc_ngam.hop`,
      `cach.phan_ngam.hop` (2 câu) — máy viết theo uỷ quyền, anh chưa đọc.
- [ ] Quyết sau khi có số: có thêm việc "Cho đi, thanh lý, quyên góp" để giờ «Bàn lật ngược» có việc gắn không.

## KT-UI — soát Chiêm tinh · Kỳ Môn · Thần số bằng một lá số thật (2026-12-24)

- [ ] **Deploy engine trước, rồi web** (không migration, không env mới). Engine cũ thì web chỉ không hiện bảng hướng × giờ và hai ô mốc.
- [x] `saturn_return.da_qua`: anh giao em đọc lại và duyệt (24/12) — em đã viết lại đủ hai vế + việc nên làm riêng.
- [ ] (Tuỳ chọn) Lướt 12 lời "Vòng tuổi này của bạn" em viết và tự duyệt theo lời anh giao: `chiem_tinh_van_han_kb.json` → `solar_return.nha`. Trên trang: `/chiem-tinh` → đầu khối Vận hạn.
- [ ] Mở `/ky-mon`: dưới mười ba khung giờ có bảng "Hướng nào thuận vào giờ nào" — bấm một ô, la bàn phải chuyển sang giờ ấy và mở đúng hướng ấy.
- [ ] Mở `/chiem-tinh` bằng hồ sơ của anh: thẻ "Chu kỳ Thổ tinh" phải nói đúng mốc anh đã qua + hai ô "Mốc vừa qua / Mốc sắp tới".
- [ ] Hôm nay → "Tuần & tháng": trong 30 ngày trước sinh nhật (hồ sơ có giờ + nơi sinh) phải có thẻ "Vòng tuổi mới của bạn". Sau deploy xem PostHog `cross_cta_clicked{tu=hom_nay_vong_tuoi}`.
- [ ] Mở `/than-so` (phái Phillips): sau "Bản đồ con số" có mục "Đọc sâu hơn" với Biểu đồ ngày sinh, Năm cá nhân, Theo tên.
- [ ] Quyết ba việc em đề xuất làm tiếp: (a) ~~Vòng tuổi~~ đã làm; (b) Kỳ Môn — giờ "đứng yên / lật ngược" hợp việc gì + Không Vong (cần câu sách anh duyệt); (c) Bản đồ con số gọi "Số chủ đạo" khi đang xem Phillips.

## HN-NL — khối "Hôm nay nên làm, nên cân nhắc" (2026-12-23)

- [ ] **Deploy engine trước, rồi web** (không migration, không env mới). Engine cũ thì web chỉ không hiện khối.
- [ ] Mở `hieuban.com/hom-nay`: dưới thẻ ngày có khối "Hôm nay nên làm, nên cân nhắc" — mỗi dòng ghi nguồn (Thần số / Lịch), ba dòng đầu hiện sẵn, bấm "Xem thêm" ra phần còn lại.
- [ ] Đọc thử vài ngày xem lời có hợp không: lời dòng Thần số là câu `cach_lam` sẵn có của kho `thanso_hom_nay` (em không viết câu mới); dòng Lịch là câu của trang ngày.
- [ ] Sau deploy xem PostHog `chart_interacted{kind=nen_lam_them}`.
- [x] Ô "Hôm nay bạn đang thắc mắc gì?": đã làm ở HN-HOI (mục trên).

## HN-GOP — /ban-than gộp vào /hom-nay, ba nhịp (2026-12-23)

- [ ] Deploy web (không cần engine, không migration, không env mới).
- [ ] Mở `hieuban.com/hom-nay` trên điện thoại: dải tên + bốn con số, ba tab, thẻ ngày kiểu mặt số (kim quay tới số hôm nay). Bấm "Tuần & tháng", "Về tôi" xem đủ khối.
- [ ] Mở `hieuban.com/ban-than`: phải tự chuyển sang `/hom-nay#ve-toi`.
- [ ] Bấm một thông báo nhắc cũ (hoặc mở `/hom-nay#tuan-nay`): phải mở đúng nhịp "Tuần & tháng".
- [ ] Xem PostHog 30 ngày: `hub_viewed` so với lượt xem `/hom-nay` (em chưa có số), và sau deploy `chart_interacted{kind=nhip_doi}` theo `muc`.
- [x] Menu "Bản thân" trỏ thẳng `/hom-nay`: đã làm ở MENU-HN (mục trên, anh chốt 2026-12-24).
- [x] Khối "Nên làm · nên cân nhắc": đã làm ở HN-NL (mục trên).

## SOAT-V2 — trọng tài bằng phiếu, phiếu cho người rành nghề (2026-12-23)

- [ ] Nhờ một người rành Tử vi hoặc Tử Bình đọc `docs/phieu/50-hop-cho-nguoi-ranh-nghe.md` (khoảng một giờ), gửi lại em phiếu đã đánh dấu.
- [ ] Vào `/quan-tri/hoc`, bấm "Tải mốc hôm nay" trước khi deploy bản RIÊNG-1 (engine mới); 3–4 tuần sau mở lại tệp ấy ở cùng trang để xem lời sửa có được thấy đúng hơn không.
- [ ] Deploy engine trước web. Không migration.

## RIÊNG-1 — bài luận riêng hơn + lời cho người từ 60 tuổi (2026-12-23)

- [x] Lời mới: anh giao em đọc và duyệt thay 2026-12-23 → sổ duyệt mức `uy_quyen`, bảng câu sửa ở `docs/soat/2026-12-rieng-1.md`.
- [ ] Deploy engine trước web. Không migration.

## DUYET-13 — soát 17 tệp cuối: Kỳ Môn, lịch – tuổi, dùng chung (2026-12-22)

- [x] Kỳ Môn: anh giao em quyết 2026-12-22 → gợi thêm tối đa hai giờ cửa Đỗ / Cảnh ở danh sách riêng "mức vừa" (LUAT-2).
- [x] Xem ngày tốt: anh giao em quyết 2026-12-22 → bỏ, áp cho mọi ngày sách ghi "mọi việc không nên" và mọi việc (LUAT-2).
- [ ] (Tuỳ chọn) Có sách Kỳ Môn Độn Giáp Bí Kíp Đại Toàn (quyển 21) thì gửi em để kiểm lời Cửu Độn.
- [ ] Deploy engine trước web. Không migration.

## DUYET-12 — soát 17 tệp còn lại của Tử vi + Bát tự (2026-12-22)

- [ ] (Tuỳ chọn) Đọc mục "Tìm thấy gì" + bảng bảy ô điều hậu ở `docs/soat/2026-12-tuvi-battu-con-lai.md`; không đồng ý ô nào thì nhắn em trả lại.
- [ ] Deploy engine trước web. Không migration.

## DUYET-11 — sổ duyệt mức "uỷ quyền" + Phong thuỷ theo vận hiện tại trên web (2026-12-21)

- [x] Quyết Phong thuỷ: giữ cách mới (sao + Thành Môn theo vận đang đi).
- [x] Quyết sổ duyệt: thêm mức `uy_quyen`, máy tự ghi khi tệp đạt yêu cầu; duyệt luôn 24 tệp Thần số của #539.
- [ ] (Tuỳ chọn) Muốn nâng một mảng lên "anh đã đọc duyệt": nhắn em dựng trang mẫu ~40 câu của mảng đó để anh đọc 15 phút.
- [ ] Còn chờ anh quyết: bản Anh lời hào Kinh Dịch (viết lại theo Legge 1882 ở PR riêng).
- [x] Không cần deploy theo thứ tự; không migration (web chỉ đọc thêm hai trường engine đã trả từ #541).

## DUYET-7 — soát `tuvi_sao_luu_kb` + `sao_han_kb` (2026-12-16)

- [x] Đọc bảng câu đổi + mục "Nâng cấp" ở `docs/soat/2026-12-sao-luu-sao-han.md` (49 ô lời sao lưu theo mảng mới, ba thế
      sao lưu gặp sao gốc theo Toàn Thư, 8 câu sao hạn sửa). Anh duyệt hết 2026-12-16 — đã ghi sổ `chu_du_an`.
- [x] Duyệt CUA-TRE + gia đạo (anh giao em quyết theo cách chuyên gia dùng, 2026-12-16): đọc `docs/soat/2026-12-cua-tre.md` — một cửa cho bài
      trẻ dưới 16 tuổi (KB `loi_tre_kb.json`: cụm nói lại + danh sách gập), mảng "gia đạo" đổi chấm cung Điền Trạch.
- [x] Không cần deploy theo thứ tự; không migration.

## DUYET-6 — soát `tuvi_phi_hoa_kb`, `chu_y_kb`, `suc_khoe_kb` (2026-12-16)

- [x] Duyệt ba tệp (anh giao duyệt luôn khi giao việc; đã ghi sổ `chu_du_an`). Bảng câu đổi ở
      `docs/soat/2026-12-phi-hoa-chu-y-suc-khoe.md` — anh đọc lại khi rảnh, chỗ nào chưa ưng nhắn em sửa.
- [x] Ba chỗ anh giao em quyết (2026-12-16): nhãn cung phát Đường bay theo nghĩa phi tinh, gia đạo chấm cung Phụ Mẫu,
      mắt chuyển sang Mộc theo Nội Kinh — lý do ở báo cáo mục "Ba chỗ chủ dự án giao em quyết".
- [x] Không cần deploy theo thứ tự (chỉ engine đổi, web không đổi); không migration.

## DUYET-5 — soát kho tri thức trong chương trả Sao (2026-12-16)

- [x] Đọc bảng "Các câu đã đổi" ở `docs/soat/2026-12-tra-sao.md` (151 dòng: Luận theo câu hỏi Tử vi + Bát tự, ý bổ sung,
      phái Lương, Trung Châu, Tử Vân, Trích Thiên Tủy, Thiên Lý) → đạt thì em ghi sổ duyệt cho tám tệp. (Anh duyệt 2026-12-16, đã ghi sổ `chu_du_an`.)
- [x] Tra sách Trung Châu hai câu: Đồng Cự "Sửu nhẹ hơn Mùi" (tr. 56–58), Tham Lang "Dần phát sớm, Thân phát muộn"
      (tr. 188–191) — đúng thì giữ, không thì em bỏ vế. (Anh duyệt giữ nguyên.)
- [x] Quyết ba luật chấm nhãn "Luận theo câu hỏi" có thể nói khác mức cung (báo cáo mục "Còn chờ" 3) — đổi là đổi tỉ lệ nhãn. (Anh duyệt giữ nguyên.)
- [x] Không cần deploy theo thứ tự; không migration.

## DUYET-4 — soát kho Bát tự (2026-12-15)

- [x] Đọc bảng "Các câu đã đổi" ở `docs/soat/2026-12-battu.md` (59 chỗ: `battu_doi_song_kb`, `battu_kb`, `battu_sach_ghi`) →
      đạt thì em ghi sổ duyệt cho ba tệp. (Anh duyệt 2026-12-16, đã ghi sổ `chu_du_an`.)
- [ ] Quyết "Còn mở" Nguyệt Kiếp (giữ lời khớp phép tính, hay đổi nhận diện chỉ Kiếp Tài — tăng `ENGINE_VERSION`).
- [x] Không cần deploy theo thứ tự; không migration.

## DUYET-3 — soát kho gốc Tử vi (2026-12-15)

- [x] Đọc bảng "Các câu đã đổi" ở `docs/soat/2026-12-tuvi-goc.md` (79 câu: `tuvi_kb`, `tuvi_cach_cuc`, `tuvi_sach_ghi`) →
      đạt thì em ghi sổ duyệt `may_soat_noi_dung` cho ba tệp. (Anh duyệt 2026-12-15, đã ghi sổ.)
- [x] Quyết mục "Còn mở" 1 (nói giảm "không có con") và 2 (năm cách cục theo sách, `ENGINE_VERSION` 0.1.11): anh đồng ý
      2026-12-15, em đã làm (PR DUYET-3b).
- [x] Anh báo đã đọc trọn `tuvi_doi_song_kb` (~6.100 câu) và ba tệp gốc → sổ duyệt nâng lên `chu_du_an`.
- [x] Không cần deploy theo thứ tự; không migration.

## DUYET-2 — duyệt kho tri thức theo độ phơi (2026-12-15)

- [x] Đọc trang mẫu "bài thật có tô màu" của `tuvi_doi_song_kb`: anh đọc, đạt, duyệt 2026-12-15 → đã ghi sổ duyệt
      `may_soat_noi_dung`.
- [x] Bài của trẻ chưa đủ 16 tuổi: anh chọn phương án (a) 2026-12-15 — bài Luận giải toàn bộ bỏ chương việc làm, tiền bạc
      (Tử vi thêm chương đường bay).
- [x] Thứ tự các đợt tiếp theo ở `docs/DUYET-KHO-TRI-THUC.md`: anh đồng ý 2026-12-15 (đợt 1 = kho gốc Tử vi).
- [ ] Không cần deploy theo thứ tự; không migration.

## DUYET-1 — sổ duyệt kho tri thức (2026-12-15)

- [x] `sinh_nuoc_ngoai_kb.json` và `truong_phai.json`: anh xác nhận đã đọc, ghi duyệt 2026-12-15.
- [ ] Không cần deploy gì (chỉ sổ nội bộ + báo cáo).

---


## CN-2 — cầu nối Đông – Tây theo 5 mảng đời (2026-12-10)

- [x] Đọc duyệt lời mục `cau_noi_v2` (VI + EN) — anh duyệt 2026-12-10.
- [ ] Deploy engine trước web (web gọi route mới `/v1/chiem-tinh/cau-noi`). Mở `/chiem-tinh` → thẻ Cầu nối Đông – Tây, xem đủ 5 mảng.

## CT-NB — chiêm tinh đợt 1 (2026-12-10)
- [ ] Deploy engine (Render) TRƯỚC, rồi web (Vercel). Không migration, không env mới.
- [ ] Mở `/chiem-tinh`, lập bản đồ có giờ sinh: dưới "Ba điểm nổi bật" có khối **"Điều nổi bật nhất của bản đồ sao"** (3–6 mục); bấm một hành tinh → chi tiết có phần "Ở nhà N".
- [x] Đọc duyệt hai tệp lời đợt 1 (anh duyệt 2026-12-10).
- [x] (anh duyệt 2026-12-10) Đọc duyệt lời đợt 2: `engine/app/kb/data/chiem_tinh_cap_goc_kb.json` (35 cặp hành tinh × trùng / thuận / căng, + bản `en/`). Thử: bấm một dây góc chiếu trên vòng bản đồ sao, lời là của đúng hai hành tinh kèm việc nên làm.
- [x] (anh duyệt 2026-12-10) Đọc duyệt kho transit `engine/app/kb/data/chiem_tinh_transit_kb.json` (724 mục bản viết lại, + `en/`). Em thêm câu "giai đoạn của đợt" (sắp chạm / đang chạm / giữa các lần chạm / đang tách) và "mảng diễn ra" (nhà hành tinh transit đi qua × nhà điểm gốc). Thử: `/chiem-tinh` → Vòng đôi → ba transit đầu có tiêu đề, lời và khung thời gian; mục "Hành tinh chậm đang đi qua nhà nào".
- [ ] Gửi em bản giấy phép *Planets in Transit* khi có (đăng trực tuyến, thương mại, bản gốc hay bản dịch, cấp cho đơn vị nào, thời hạn) — chỉ cần cho phần nguyên văn; bản viết lại đã dùng được.
- [ ] Sau khi PR 498 merge: đóng #488, #493, #495.
- [ ] Xem thử quy tắc "hai vế" (anh dặn 2026-12-10): mọi lời chiêm tinh có nhãn **Điểm sáng** và **Nên để ý** — dây góc chiếu, mục nổi bật, ba transit đầu, hành tinh chậm qua nhà. Em đã viết thêm vế còn thiếu cho 35 cặp góc, 5 loại góc chung, Mộc / Thổ qua 12 nhà, 8 mốc chu kỳ đời, hợp đôi, điểm nổi bật (vi + en).

## CT-NT — lịch 12 tháng chiêm tinh có nhịp tháng thật (2026-12-10)

- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel).** Web mới gặp engine cũ vẫn chạy (hiện bảng chi tiết kiểu cũ); engine mới gặp web cũ cũng chạy (web cũ bỏ qua trường mới, ô "Trọng tâm" hiện màu nền mặc định).
- [x] **Đọc duyệt kho lời mới** `engine/app/kb/data/chiem_tinh_nhip_thang_kb.json` (72 ô = 12 tín hiệu × 6 mảng) — anh duyệt 2026-12-10, đã chuyển `bien_tap`; khi duyệt em sửa 6 ô còn lặp ý giữa "Cần lưu ý" và "Việc nên làm" (Kim / Hoả / Thuỷ tinh đi lùi). Bản Anh vẫn là nháp máy, chờ người bản xứ.
- [ ] Mở `/chiem-tinh` bằng hồ sơ của anh: mảng Tiền bạc không còn 12 ô "Sắp xếp lại" cùng một câu; "Thổ tinh ở nhà 8" nằm ở khối **"Nền của cả giai đoạn"** và là vạch mảnh dưới các ô; bấm từng ô thấy lời riêng của tháng.
- [ ] PR này đụng `BaoCaoSao.tsx` (PR #497 cũng sửa), `do_tin.py` + `test_do_tin_kb.py` + `CLAUDE.md` + tệp này (PR #498 cũng sửa) — merge PR nào sau thì gộp tay mấy dòng đó.

## EN-CMS — CMS hai ngôn ngữ vi / en (thay phần CMS của PR #475, 2026-12-09)

- [ ] **Trước khi merge / deploy CMS: chạy sao lưu DB** (workflow `sao-luu-db`, hoặc Supabase → Backups). Migration `20261209_005918_en_localization` chạy tự động lúc Vercel build CMS: nó DỜI chữ menu, chân trang, trang chủ, lối đi tiếp, chữ dùng chung, Trang website, Mẫu cụm sang bảng `*_locales` (locale `vi`) rồi mới xoá cột cũ. Em đã thử up / down / up trên DB có dữ liệu mẫu và DB trống, chưa thử được trên bản sao DB thật.
- [ ] Deploy xong mở hieuban.com: menu đầu trang, chân trang, dải thông báo, một trang công cụ có chữ CMS (vd `/tu-vi`) vẫn đúng chữ tiếng Việt. Sai → Vercel "Promote" bản CMS trước + báo em (rollback DB: `payload migrate:down` một bước, chữ tiếng Việt được chép ngược).
- [ ] Web bản Việt KHÔNG cần đổi gì (REST không kèm `?locale` vẫn ra tiếng Việt; bài / chuyên mục tiếng Anh không lẫn vào `/blog`). Web bản Anh khi làm: gọi kèm `?locale=en&fallback-locale=none` và `where[ngon_ngu][equals]=en`.
- [ ] Trong admin CMS có nút chọn ngôn ngữ (Tiếng Việt / English) ở Trang website, Mẫu cụm và các global giao diện. Bài viết / Chuyên mục: mỗi ngôn ngữ một bài, chọn ở ô "Ngôn ngữ". Lưu ý: sửa menu / chân trang bằng script thay cả mảng sẽ làm mất nhãn tiếng Anh của mục bị thay.

## 0z. UX-TD — thay PR #461 (2026-12-06)

- [ ] **Đóng PR #461** sau khi PR thay thế được merge (PR mới gồm phần dùng được của #461 + sửa lỗi soát).
- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel)** — engine có lời mới cho câu "kích / tăng tài lộc"; web không phụ thuộc trường mới nào của engine nên lệch thứ tự cũng không vỡ trang. Không migration, không env mới.
- [ ] Mở `/tu-vi` và `/bat-tu` bằng hồ sơ của anh: đầu trang có khối **"Tóm tắt lá số"** (năm nay + nên làm / nên tránh, mười năm, mức từng mảng, câu trả lời mẫu, các câu chương khoá trả lời). Bấm một mảng / một câu hỏi → tới đúng chương của bài luận.
- [ ] `/tu-vi`: bấm giai đoạn 10 năm đang đi trên dải → năm xem giữ năm nay (trước nhảy lùi về 2019); bốn công cụ (đường bay, 3 tháng tới, định giờ, xem 2 người) gom trong một khung gập dưới bài luận.
- [ ] Hỏi đáp Tử vi / Bát tự thử câu "Làm sao kích tài lộc năm nay?" và "Đeo gì để tăng tài lộc?": câu đầu nói thẳng vào điều hỏi, không gợi ý mua / đeo vật gì.
- [ ] Khi anh bật **Hội viên năm** (`sao.hoi_vien.bat` + cổng nạp): hộp mở khoá của mọi báo cáo và khối Tóm tắt tự hiện một dòng mời Hội viên (giá lấy từ cài đặt). Chưa bật thì không hiện ở đâu, `/hop-doi` cũng không còn thẻ dẫn vào trang "Sắp có".
- [ ] Đo sau 2 tuần ở PostHog: `sao_cta_clicked{tu: tom_dau | tom_dau_cau | hop_mo_khoa}`, `chart_interacted{kind: tom_dau_mang | tom_dau_nam | tom_dau_van_han | tom_dau_cau_mau}` so với `unlock_clicked{mo_dun: tuvi | battu}`.

## 0y. NL-1 — thay PR #446 (2026-12-05) — chi tiết `docs/KE-HOACH-NOI-LUAN-GIAI-DONG-BO.md`

- [ ] **Đóng PR #446** sau khi PR thay thế được merge (PR mới đã gồm phần dùng được + sửa lỗi review).
- [ ] Deploy thứ tự nào cũng được (engine cũ từ chối trường mới thì web tự gọi lại không kèm). Không migration.
- [ ] Mở `/bat-tu` một lá (người lớn), mở Luận giải toàn bộ: chương 1 có hai ô "Mảng mạnh nhất · Mảng cần để tâm nhất";
      các chương Công việc / Tiền bạc / Tình cảm… mở ra có câu tóm tắt nêu đúng điểm mạnh + chỗ dễ vấp của lá số, dưới câu có
      nút "Đúng với mình". Câu nào muốn đổi giọng thì báo em — câu dựng từ tiêu đề hộp, sửa ở KB hộp.
- [ ] Đo: để công tắc `/quan-tri/cai-dat` → "Bát tự: câu tóm tắt chương dựng từ lá số" **tắt 2 tuần** (lấy mốc câu cũ), rồi
      **bật 2 tuần**; so tỉ lệ "Đúng với mình" mã `.tom.kb.` và `.tom.hop.` ở `/quan-tri/hoc`. Đạt ngưỡng (mục 4 tài liệu) thì
      em làm Đợt 2 cho Tử vi.

## UI-449 — thay PR #449 (2026-12-05)

- [ ] **Đóng PR #449** sau khi PR thay thế được merge (PR mới gồm phần dùng được của #449; migration 0044 không dùng — lý do ở CLAUDE.md, không cần chạy).
- [ ] Mở `/tu-vi/la-so-mau/menh-vo-chinh-dieu` trên điện thoại, bấm vài thuật ngữ sát mép phải: hộp giải nghĩa nằm trọn màn hình.

## HARNESS-1 — cửa CI mới (2026-12-05)

- [ ] (Tuỳ chọn, nên làm) GitHub → Settings → Branches → luật cho `main` → "Require status checks": thêm `mo-ta-pr` để PR thiếu bằng chứng không merge được. Chưa đặt thì cửa vẫn chạy và hiện đỏ, nhưng không chặn nút Merge.
- [ ] Dặn AICoworker: trước khi đẩy chạy `bash scripts/harness/truoc-khi-day.sh`, mô tả PR theo mẫu mới (`docs/harness/HARNESS.md`).

## 0x. Thực thể thương hiệu ENT-1 (2026-12-05) — chi tiết `docs/BO-NHAN-DIEN-THUC-THE.md`

- [ ] Dán câu định nghĩa (mục 1 của tài liệu) vào bio Facebook Page, TikTok, YouTube, X; tên hiển thị "Hiểu Bản Thân (Hieuban)".
- [x] Tạo **LinkedIn Company Page** "Hiểu Bản Thân (Hieuban)" (linkedin.com/company/hieuban — đã vào code, không cần env); trên hồ sơ LinkedIn cá nhân gắn kinh nghiệm
  "Founder — Hiểu Bản Thân (Hieuban)" + link https://hieuban.com/tac-gia/duc-luan.
- [ ] Chốt pháp nhân thật (đang ghi "Hieu Ban Co Ltd" ở site) → `THONG_TIN_CHU_SO_HUU`, `THONG_TIN_MA_SO`.
- [ ] Google Business Profile → `MXH_GOOGLE`; Bing Places.
- [ ] 2–3 bài báo / phỏng vấn nhắc "Hiểu Bản Thân (hieuban.com)" (gợi ý góc bài ở mục 4 tài liệu).
- [ ] Có nguồn độc lập rồi mới tạo Wikidata (nháp ở mục 5) → dán link vào env `THUC_THE_SAME_AS` → Redeploy web.


## 0t. Bật chế độ nguyên văn khi giấy phép sách hiện đại về (2026-11-30)

- [ ] Gửi em (hoặc luật sư) bản giấy phép để đối chiếu: số hoá, đăng trực tuyến, thương mại, bản gốc hay bản dịch, thời hạn,
      cấp cho đơn vị nào (cần là đơn vị vận hành hieuban.com).
- [ ] Đạt thì tạo kho riêng theo khuôn ở `docs/YEU-CAU-NAP-SACH-CACH-DOC.md` mục 2b (không đưa vào GitHub), đặt lên Render
      bằng Secret Files và đặt biến `KB_RIENG_DIR` trỏ tới thư mục ấy. Không cần sửa code; hết hạn thì engine tự tắt.

## ⭐ VIỆC MỚI NHẤT — làm từ trên xuống (cập nhật 02/12/2026)

Làm xong dòng nào thì đánh `[x]` (hoặc nhắn em). Các mục cũ hơn nằm bên dưới đường kẻ.

### 0y. NHAP-BUOC — so hai cách nhập ngày sinh trên điện thoại (31/12/2026)

- [ ] Sau deploy, mở trên điện thoại `https://hieuban.com/tu-vi?nhap=buoc` (xoá hồ sơ trên máy trước) và lập thử một lá số; so với
  `?nhap=form`. Hai link này không tính vào số đo.
- [ ] Sau khoảng 2 tuần xem `/quan-tri/tang-truong`, khung "Nhập ngày sinh trên điện thoại". Đủ 300 người mỗi nhóm thì khung tự ghi bên nào
  hơn; nhắn em để chốt một bản.

### 0x. PUSH-2 — app cài kẹt bản cũ + thông báo có ảnh, âm thanh (03/12/2026, `docs/NHAC-VIEC-VA-WEB-PUSH.md` mục 2d)

- [ ] Sau deploy, **trên máy đang cài app**: mở app một lần, để ở nền > 10 phút rồi mở lại → app tự tải bản mới (từ nay mọi bản sau
  tự cập nhật). Bản cũ đang mở hiện tại thì đóng hẳn app rồi mở lại một lần.
- [ ] Vercel → env `VAPID_SUBJECT` phải có tiền tố `mailto:` (vd `mailto:contact@hieuban.com`) — code nay tự thêm, nhưng sửa cho chuẩn.
- [ ] Đăng nhập → Hôm nay → khung nhắc: bấm **Xem thử trên máy** (thấy = máy cho phép) rồi **Gửi thử từ máy chủ** (kèm ảnh trên
  Android / Windows). Không thấy: mở "Không thấy thông báo?" (Mac: Cài đặt hệ thống → Thông báo → Google Chrome phải bật).
- [ ] Tích **Sáng nay của bạn** — chưa tích mục nào thì máy chủ chỉ gửi vào ngày có mốc tự đánh dấu (lý do hay gặp nhất của
  "không thấy thông báo").
- [ ] Log Vercel dòng `[cron hang-ngay] push ma_loi` (nếu có): `apple:403` hàng loạt = khoá VAPID / subject sai.

### 0y. Web Push theo múi giờ thiết bị (KM-TZ, 12/12/2026)

- [ ] Supabase → SQL Editor → chạy `supabase/migrations/0045_push_mui_gio.sql` (SAU 0044; chạy lại được). Thêm MỘT cột
  `push_dang_ky.utc` (độ lệch múi giờ của thiết bị, chỉ một con số như +5) và đổi hàm `dang_ky_push` nhận thêm số này —
  **giữ nguyên bản vá chống chiếm đăng ký của 0023**. Chưa chạy thì mọi thứ vẫn như cũ (giờ thuận Kỳ Môn trong thông báo
  theo giờ Việt Nam).
- [ ] Kiểm: `supabase/kiem_thu/da_chay_chua.sql` có dòng "0045 … | t", hoặc `/quan-tri` → thẻ Migration thấy 0045 đã chạy.
- [ ] Thứ tự: engine lên trước (route `/v1/push/ky-mon` nhận `utc`) → chạy 0045 → web. Thiết bị đã bật nhắc tự ghi múi
  giờ ở lần mở trang kế tiếp (chỉ khi khác số đã ghi).
- [ ] Quyết sau (chưa làm): thông báo vẫn gửi một lần lúc 8:03 giờ Việt Nam — ở châu Âu là 2–3 giờ sáng, ở Mỹ là tối hôm
  trước. Gửi đúng buổi sáng theo giờ địa phương cần lịch chạy mỗi giờ (Vercel Hobby chỉ cho mỗi ngày một lần → GitHub
  Actions + secret `CRON_SECRET`).

### 0x. Web Push theo ngôn ngữ (EN-1C, 08/12/2026)

- [x] Supabase → SQL Editor → chạy `supabase/migrations/0044_push_ngon_ngu.sql` (anh báo đã chạy 10/12/2026) (SAU 0043; chạy lại được). Thêm MỘT cột
  `push_dang_ky.ngon_ngu` và đổi hàm `dang_ky_push` nhận thêm ngôn ngữ — **giữ nguyên bản vá chống chiếm đăng ký của 0023**.
  Chưa chạy thì mọi thứ vẫn chạy như cũ (thông báo tiếng Việt cho mọi người).
- [ ] Kiểm: `supabase/kiem_thu/da_chay_chua.sql` có dòng "0044 … | t", hoặc `/quan-tri` → thẻ Migration thấy 0044 đã chạy.
- [ ] Thứ tự: engine (PR EN-1A) lên trước → chạy 0044 → web. Người đã bật nhắc ở bản Việt không bị đổi gì; ai bật nhắc khi
  đang xem bản `/en` thì thiết bị đó nhận thông báo tiếng Anh.

### 0w. Gói vá P0 + P1 sau kiểm toán chuỗi PR #405–#421 (AUDIT-W1, 02/12/2026)

- [ ] **Quy tắc deploy cho #421 (đính chính):** nếu Render (engine) chưa lên #421 thì nhớ **deploy WEB (Vercel) TRƯỚC, rồi mới tới ENGINE (Render)** — vì #421 đổi `chuong[].thuat_ngu` từ object sang mảng mã chuỗi (`thuat_ngu_bai`), web mới đọc được cả hai dạng còn web cũ sẽ lỗi `t.khop` nếu gặp engine #421. Với riêng PR AUDIT-W1 này thì deploy thứ tự nào cũng an toàn (không đổi schema/golden).
- [ ] Không cần chạy migration mới (vẫn giữ nhắc chạy 0043 ở mục 0v dưới nếu chưa chạy).

### 0v. Sao hội viên hết hạn lệch giờ + phân kim ở thẻ "Nhà của tôi" (PR #416, 01/12/2026)

- [ ] Supabase → SQL Editor → chạy `supabase/migrations/0043_sao_ngay_vn.sql` (SAU 0042; chỉ thay thân hàm số dư, không đổi bảng, chạy lại được). Sửa lỗi: từ 0:00 tới 7:00 sáng ngày 1 mỗi tháng, Sao tặng tháng trước của hội viên vẫn còn trong số dư và tiêu được. Chạy xong, `/quan-tri` thẻ "Migration Supabase" hiện 0043 đã chạy.
- [ ] Deploy web như thường (không cần deploy engine). Thử: `/phong-thuy` → Đo hướng nhà → thẻ "Nhà của tôi" có mục "Chi tiết theo la kinh cổ"; tải lại trang mục vẫn còn; chưa chốt được ô thì có nút "Đo chính xác hơn bằng ảnh vệ tinh".

### 0u. Bốn PR AICoworker #406 #408 #409 #414 — đã soát, sửa và gộp vào một PR mới (30/11/2026)
- [ ] **Đóng 4 PR cũ** #406, #408, #409, #414 sau khi PR gộp được merge (PR gộp đã gồm cả bốn + phần sửa).
- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel)**: web mới đọc câu sách của việc trong khối "Sách xưa nói gì về việc này?".
- [ ] Mở `/ky-mon` → chọn "Làm việc sâu, giữ kín" → mở "Sách xưa nói gì về việc này?": dòng đầu "Câu sách về cửa hợp việc này" «杜門無事好逃藏»; không còn dòng câu sách lạc ngay dưới câu chọn hướng.
- [x] Luật Bát tự `tu_tru_ho_hoan_quy_khi` (Tứ Trụ hỗ hoán): đã siết theo ca sách (mỗi sao một chi Lộc riêng), từ ~10 % còn 4–5 % lá số (anh duyệt 30/11/2026).

### 0s. Đợt 2 kho sách (PR #405 thay #391 #396 #397 #399 #400) — sau khi merge (30/11/2026)
- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel)** (web mới đọc trường `can_cu_sach` của chương; engine cũ thì khối "Theo sách" tự ẩn).
- [ ] **Đóng 5 PR cũ** #391, #396, #397, #399, #400 (PR #405 đã gồm phần dùng được và sửa lỗi).
- [ ] **Xác nhận giấy phép đăng CÔNG KHAI** nguyên văn các sách hiện đại (Trích Thiên Tủy Bổ Chú bản Từ Lạc Ngô, Tử Vi Tân Biên, Thẩm Thị bản chú Bạch Hạc Minh, Trạch Vận Tân Án, sách Lục Hào của Thiệu Vĩ Hoa / Vương Hổ Ứng). Repo đang public: giấy phép chỉ cho dùng nội bộ thì em để nguyên văn ở kho riêng, repo chỉ giữ mã băm từng đoạn.
- [ ] **Gửi văn bản nguồn** của các sách trên (thư mục Drive các kho `bazi-kb`, `ziwei-tanbien-kb`, `iching-kb`, `fengshui-xuankong-kb`). Có văn bản thì em viết test kiểm từng số trang đang ghi trong lời (hiện là số người nạp ghi, chưa kiểm được — đã ghi rõ ở sổ độ tin).
- [ ] **Soát chữ khẩu quyết 1933** (`engine/fixtures/nguon/tham_thi_huyen_khong_1933.json`, đọc bằng máy): soát xong câu «廉貞歸五位» thì em đóng được mục "sao 5 thế quái chưa đối chiếu nguyên văn" (RS-1).
- [ ] Mở `/bat-tu` một lá thử: dưới "Vì sao nói vậy" có chip "Theo Trích Thiên Tủy" → bấm mở thấy thẻ sách (tên luật, sự kiện, lời, số trang). `/kinh-dich` gieo một quẻ: khung "Lục Hào thực chiến" không còn dòng lặp bên dưới.

### 0r. CHANG-5b — Chiêm tinh (PR #383 đã gộp lại) — sau khi merge (30/11/2026)
- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel)** (web đọc trường mới: `moc_chu_ky_doi.tu_ngay`, `ban_do_composite.quy_uoc`…; engine cũ thì web vẫn hiện bản cũ).
- [ ] **Đóng PR #383** (đã gộp phần dùng được vào PR mới; script + workflow tự học thay bằng nút "Tải báo cáo tuần" ở `/quan-tri/hoc`). Không cần thêm GitHub Secret `SUPABASE_SERVICE_ROLE_KEY`.
- [ ] Meta Events Manager → pixel Hieuban → Settings: nếu thấy **Conversions API Gateway** đang bật thì tắt (site đã gửi Purchase từ máy chủ; trình duyệt đang bị chặn gọi máy chủ gateway nên chỉ sinh lỗi CSP, không thêm dữ liệu).
- [ ] Mở `/chiem-tinh` thử: lập bản đồ → xem "Cột mốc chu kỳ" (khoảng tháng/năm), Hợp đôi với người không có giờ sinh → Composite ghi "Mặt Trăng … hoặc …".

### 0q. NAP-QR — nạp Sao ngay trong hieuban.com (29/11/2026, `docs/NAP-QR-TRONG-SITE.md`)
- [ ] **Hỏi Pay2S một câu**: "Khách chuyển khoản bằng mã VietQR do website tự tạo (đúng số tài khoản, số tiền, nội dung
  `HBT…` như trang Pay2S) thì Pay2S có bắn IPN về `/api/thanh-toan/webhook/pay2s` không?" — không bắn thì Sao vẫn vào nhờ
  webhook ngân hàng + đối soát, chỉ chậm hơn vài giây.
- [ ] Kiểm Pay2S → Hook giao dịch ngân hàng đã bật và Vercel (web) có `PAY2S_HOOK_TOKEN` (≥ 16 ký tự). Đây là đường báo tiền
  chính khi khách quét mã của website.
- [ ] Vercel (web) thêm `PAY2S_TEN_CHU_TK` = tên chủ tài khoản in hoa không dấu (vd `NGUYEN DUC LUAN`) để hộp nạp ghi tên chủ
  tài khoản như app ngân hàng hiện (không đặt thì hộp chỉ ghi tên ngân hàng). Redeploy.
- [ ] Sau deploy: nạp thử 1 gói nhỏ bằng điện thoại thật — bấm "Lưu ảnh QR", mở app ngân hàng → Quét QR → chọn ảnh, chuyển;
  quay lại tab: hộp phải báo "Đã nhận … Sao" và tự mở chương. Kiểm app ngân hàng hiện đúng số tiền + nội dung.

### 00a. PR #371 (CHANG-0-1-V2) — sau khi merge

- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel)** (web mới đọc `chuoi_chuyen_ky.ma_mau`, `ung_dung_co_dien.diem_hoc_thuat`, `go_nut_doi_song.du_kien_la_so` và gửi `gio` tuỳ chọn ở `/quan-ly-nhan-su`).
- [ ] Mở `/quan-tri/hoc` kiểm tra khung **"Sức khoẻ 8 migration tầng HỌC"** xem còn migration nào chưa chạy trên Supabase production không; mở `/quan-tri/hoi-dap` xem **Radar 8 mạch tò mò**.
- [ ] Đọc lướt 4 mạch trong `/quan-tri/tri-thuc/go_nut_doi_song_kb` và 61 câu sách cổ thư Huyền Không đã soát nghĩa trong `/quan-tri/tri-thuc/phongthuy_huyen_khong` (chỗ nào muốn đổi giọng văn thì sửa ngay trên quản trị → Xuất bản PR).

### 00b. TV-BD1 — Bản đồ 12 cung Tử vi tương tác — sau khi merge

- [ ] **Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel)** (web gọi route mới `POST /v1/tuvi/ban-do`; khi Render chưa lên thì khối tự ẩn êm ái không báo lỗi).
- [ ] Mở `/tu-vi` và `/en/zi-wei-dou-shu` trên điện thoại & máy tính trải nghiệm hai chế độ **Bánh xe 12 cung** (kéo kim năm, bấm nút ▶ chạy qua các năm, chạm cung xem Tam phương tứ chính) và **Mạng đường bay** (lọc Chuỗi 2 chặng `① → ②`); câu nào trong `/quan-tri/tri-thuc/tuvi_ban_do_kb` muốn trau chuốt thêm thì sửa trực tiếp trên quản trị.

### 00. Bốn PR #347 #348 #350 #353 — đã soát và gộp vào một PR mới (25/11/2026, `docs/RA-SOAT-PR-347-353.md`)

- [ ] **Đóng 4 PR cũ** #347, #348, #350, #353 sau khi PR gộp được merge (PR gộp đã gồm phần dùng được của #348, #350, #353; #347 không dùng — lý do ở tài liệu).
- [ ] **Lì xì Tết 2027 (LX-2027)** — theo thứ tự:
  1. Supabase → SQL Editor → chạy `supabase/migrations/0042_li_xi_tet.sql` (SAU 0041). Bản cũ trong PR #350 ghi sai cột tiền nên không bán được đơn nào; bản này đã chạy thử trọn vòng.
  2. Lì xì CHỈ mở bán khi báo cáo Thời gian tới đang thu Sao (`luan_giai.thu_sao` bật, có cổng Pay2S) — không bán quà cho thứ ai cũng đọc miễn phí.
  3. `/quan-tri/cai-dat` → nhóm "LÌ XÌ TẾT 2027" → bật "Mở bán". Thử một đơn 99.000 ₫ thật bằng tài khoản thử: trả tiền → trang kết quả báo "bao sẵn sàng" → chép link → mở bằng tài khoản thứ hai → Nhận → vào `/thoi-gian-toi?nam=2027` → bấm "Mở bằng bao lì xì".
  4. Hoàn tiền một đơn lì xì: CHỈ ở SQL Editor, sau khi đã chuyển trả tiền ngoài: `select hoan_don_li_xi(<mã đơn>, 'lý do');` (đơn có bao đã được nhận thì không hoàn được). Không dùng `hoan_don_nap` cho đơn lì xì.
  5. Có lời chúc tự viết khả nghi (lừa đảo dù đã qua bộ lọc): SQL Editor `update li_xi_tet set loi_chuc = null, ten_nguoi_tang = null where ma = '<mã>';`.
- [ ] **Trang mời cộng tác chuyên gia** `/hop-tac-chuyen-gia` (đã hiện link ở `/tac-gia`): đọc lại con số **"tới 80% tiền câu hỏi (sau phí thanh toán)"** — em giữ theo PR #348; nếu chưa chốt thì nhắn em sửa. Hợp đồng cộng tác + khấu trừ thuế: nhờ luật sư / kế toán (em đã bỏ các số nghị định trên trang vì chưa kiểm được).
- [ ] **12 tình huống hỏi đáp (HD-TH)**: sau khi deploy CMS, vào CMS → Bài viết → 12 bài nháp "Gửi duyệt" (ghi chú HD-TH). Bài còn mỏng (điểm 64–70): muốn đăng thì nhắn em gắn một lá số mẫu do engine tính cho từng bài (hướng ở tài liệu mục 4), hoặc anh tự viết thêm rồi bấm Xuất bản.
- [ ] Đóng PR #347 (cache CDN): Q-I3 đã làm bằng nonce ổn định (CLAUDE.md dòng 2026-11-24), không cần #347 nữa.

### 0. Phong thuỷ PT-V3 (PR #352) — sau khi merge

- [ ] **PT1. Deploy engine (Render) TRƯỚC, rồi mới tới web (Vercel).** Web mới gọi route mới của engine (`/hoi-gi`, `/do-huong` nhận mẫu).
- [ ] **PT2. Thử la bàn trên điện thoại thật** (em không có máy thật): iPhone Safari, Android Chrome, và mở trong Zalo / Facebook.
  Vào `/phong-thuy` → "Đo bằng la bàn điện thoại" → "Giữ yên và đo" → có phiếu đo → Chốt. Thử thêm: xoay ngang máy, đo sát cửa sắt
  (phải báo rung / lệch), "Đo thêm một lần ở chỗ khác". Chỗ nào số sai hoặc không ra số, nhắn em kèm loại máy.
- [ ] **PT3. Thử máy đọc ảnh với 4–6 ảnh thật** (cần `OPENROUTER_API_KEY` trên Render — đã có): xem phòng từng ảnh có đúng không,
  ảnh bằng chứng có đúng tấm không. Chi phí mỗi lượt tăng theo số ảnh; nếu thấy tốn, báo em hạ trần xuống 4.
- [ ] **PT4. Đóng bốn PR nháp cũ** #336, #337, #346, #351 (PR #352 đã gồm cả bốn). PR #335 (Bát tự) chưa soát.

### A. Quảng cáo Facebook — làm cho xong (đang dở)

- [ ] **A1.** Đặt `META_CAPI_TOKEN` trên Vercel (dự án web), Production → Redeploy. (Lấy ở Events Manager → pixel Hieuban → Settings
  → Conversions API → Generate access token.)
- [ ] **A2.** Thử: đặt thêm `META_CAPI_TEST_CODE` = mã ở tab Test events → Redeploy → nạp một gói nhỏ → thấy **Purchase** có cả
  Browser và Server. Thử xong **xoá** `META_CAPI_TEST_CODE` → Redeploy.
- [ ] **A3.** Events Manager → pixel Hieuban → Settings → **Traffic permissions** → chỉ cho phép `hieuban.com` (chặn localhost,
  bản thử *.vercel.app).
- [ ] **A4.** Business Settings → Brand safety → Domains → hieuban.com → **Verify** (cách "meta-tag", thẻ đã có sẵn trên web).
- [ ] **A5.** Vercel env `NEXT_PUBLIC_DANG_NHAP` = `facebook,zalo,google` → Redeploy (khách mở trong app Facebook thấy nút
  Facebook đầu tiên).
- [ ] **A6.** Sau 7 ngày chạy theo Lead: gửi em chi phí / Lead, số AddToCart, InitiateCheckout, Purchase theo nhóm quảng cáo.

### B. Google Ads — chuẩn bị trước, chạy từ 01/12

- [ ] **B1. Chạy migration 0041.** Supabase → SQL Editor → dán nội dung `supabase/migrations/0041_google_don.sql` → Run.
  Kiểm: `/quan-tri` → thẻ "Migration Supabase" có dòng 0041.
- [ ] **B2. Tạo mật khẩu cho tệp chuyển đổi** (Google dùng để tải số đơn đã trả về). Cách tạo, chọn một:
  - Máy Mac: mở **Terminal**, gõ `openssl rand -base64 24` → Enter → ra một chuỗi 32 ký tự, đó là mật khẩu.
  - Hoặc trình quản lý mật khẩu (Chrome, 1Password, Bitwarden…) → "Tạo mật khẩu" → độ dài 24, có chữ hoa, chữ thường, số.
  - Tên đăng nhập: tự đặt, ví dụ `gads-hieuban`.

  **Có, anh lưu lại cả hai** (tên + mật khẩu) vào trình quản lý mật khẩu — sẽ dán ở hai chỗ: B3 (Vercel) và B6 (Google Ads).
  Không gửi em, không dán vào chat. Lỡ quên thì tạo cặp mới và sửa lại ở cả hai chỗ.
- [ ] **B3. Đặt biến trên Vercel** (dự án **web**) → Settings → Environment Variables, chọn Production:
  - `GOOGLE_OFFLINE_USER` = tên ở B2
  - `GOOGLE_OFFLINE_PASS` = mật khẩu ở B2

  → Save → Deployments → Redeploy.
- [ ] **B4. Tạo chuyển đổi trong Google Ads** → Mục tiêu (Goals) → Chuyển đổi (Conversions) → **+ Hành động chuyển đổi mới**:
  1. **"Nap Sao"** (gõ đúng như vậy, không dấu): chọn **Nhập (Import)** → **Các nguồn dữ liệu khác / CRM** → **Lượt nhấp
     (clicks)**. Đếm: **Mọi lượt**. Giá trị: **dùng giá trị khác nhau cho mỗi chuyển đổi**. Đặt **Chính (Primary)**.
  2. **"Tao ho so"**: chọn **Trang web** → **Tự cài thẻ (manual)**. Đếm: **Một lượt**. Giá trị cố định 5.000 ₫. Đặt **Chính**.
     Chép lại **Conversion ID + Conversion Label** (dùng ở B5).
  3. **"Bam mo khoa"** và **"Bat dau nap"**: như số 2 nhưng đặt **Phụ (Secondary)**; mỗi cái chép ID + Label.
- [ ] **B5. Gắn thẻ trong Google Tag Manager** (container GTM-KNZL39CS). Cần sẵn từ B4: **Conversion ID** (dạng
  `AW-123456789`, chung cho cả 3 chuyển đổi — chỉ lấy phần số khi GTM hỏi) và **Label** riêng của "Tao ho so",
  "Bam mo khoa", "Bat dau nap". Thấy ở Google Ads → chuyển đổi đó → **Thiết lập thẻ → Dùng Google Tag Manager**.
  1. Vào tagmanager.google.com → chọn container **GTM-KNZL39CS** (Workspace mặc định).
  2. **Biến** (Variables) → mục "Biến do người dùng xác định" → **Mới** → loại **Biến lớp dữ liệu** (Data Layer Variable):
     - Tên `DLV - value`, ô "Tên biến lớp dữ liệu" gõ `value` → Lưu.
     - Tên `DLV - currency`, ô đó gõ `currency` → Lưu.
  3. **Trình kích hoạt** (Triggers) → **Mới** → loại **Sự kiện tuỳ chỉnh** (Custom Event), "Kích hoạt trên: Tất cả sự kiện
     tuỳ chỉnh". Tạo 3 cái, tên sự kiện gõ đúng từng chữ (chữ thường, có gạch dưới):
     - `TK - hbt_lead` → tên sự kiện `hbt_lead`
     - `TK - hbt_mo_khoa` → `hbt_mo_khoa`
     - `TK - hbt_thanh_toan` → `hbt_thanh_toan`
  4. **Thẻ** (Tags) → **Mới**:
     - **Trình liên kết chuyển đổi** (Conversion Linker): loại "Conversion Linker", trình kích hoạt **Initialization - All
       Pages** (có sẵn). Đã có thẻ này rồi thì bỏ qua.
     - **Ads - Tao ho so**: loại **Google Ads Conversion Tracking** → Conversion ID (phần số), Conversion Label của "Tao ho so",
       để trống ô Giá trị (Google lấy 5.000 ₫ đặt ở B4), trình kích hoạt `TK - hbt_lead`.
     - **Ads - Bam mo khoa**: cùng loại, ID + Label "Bam mo khoa", Conversion Value `{{DLV - value}}`, Currency Code
       `{{DLV - currency}}`, trình kích hoạt `TK - hbt_mo_khoa`.
     - **Ads - Bat dau nap**: như trên, Label "Bat dau nap", trình kích hoạt `TK - hbt_thanh_toan`.
     - Mục "Cài đặt đồng ý" (Consent settings) của các thẻ: để **Không cần thêm sự đồng ý** — site đã tự gửi lựa chọn cookie
       trước khi GTM chạy, thẻ Google Ads tự tuân theo.
     - **KHÔNG** tạo thẻ cho "Nap Sao": số đơn đã trả đi bằng tệp tải theo lịch (B6); thêm thẻ trên trình duyệt sẽ đếm hai lần.
  5. **Xem trước** (Preview, góc trên phải) → gõ `https://hieuban.com/than-so` → Connect. Mở bằng **cửa sổ ẩn danh**
     (sự kiện "Tao ho so" chỉ bắn một lần mỗi máy). Nhập tên + ngày sinh → bấm xem → ở tab Tag Assistant thấy sự kiện
     `hbt_lead` và thẻ **Ads - Tao ho so** ở mục "Tags Fired" là đúng. Hai thẻ còn lại chỉ bắn khi đã bật thu Sao (bấm
     "Mở toàn bộ" / chọn gói nạp) — chưa bật thì bỏ qua, không phải lỗi.
  6. **Gửi** (Submit) → Tên phiên bản `QC-G chuyen doi Google Ads` → **Xuất bản** (Publish).
  7. Sau 1–3 ngày: Google Ads → Chuyển đổi → trạng thái chuyển từ "Chưa xác minh" sang **"Đang ghi nhận"**. Vẫn chưa thì
     chụp màn hình gửi em.
- [ ] **B6. Lên lịch cho Google tự tải số đơn mỗi ngày.** Google Ads → Mục tiêu → Chuyển đổi → **Tải lên (Uploads)** → tab
  **Lịch (Schedules)** → **+**:
  - Nguồn: **HTTPS**
  - URL: `https://hieuban.com/api/qc/google-offline`
  - Tên người dùng + Mật khẩu: đúng cặp ở B2
  - Tần suất: **Hằng ngày**, giờ tuỳ (vd 9:00)

  → bấm **Xem trước (Preview)**. Thấy bảng có tiêu đề "Google Click ID…" (có thể chưa có dòng nào vì chưa có đơn từ Google) là
  đúng → **Lưu**. Nếu Google báo cột **Email** không hợp lệ: thêm biến Vercel `GOOGLE_OFFLINE_EMAIL` = `0` → Redeploy → thử lại.
- [ ] **B7. Bật Tự động gắn thẻ**: Google Ads → Quản trị (Admin) → Cài đặt tài khoản → **Tự động gắn thẻ (Auto-tagging)** → Bật.
- [ ] **B8. Tạo chiến dịch** theo `docs/CHIEN-LUOC-GOOGLE-ADS.md` (mục 3, 4, 8): chỉ Mạng Tìm kiếm, khớp chính xác + cụm từ,
  ~135.000 ₫/ngày, chạy từ **01/12**. URL cuối mỗi nhóm quảng cáo thêm `?kw=…` như bảng mục 3.
- [ ] **B9. Hỏi luật sư** (không gấp): gửi email đã mã hoá (SHA-256) cho Meta + Google có cần xin đồng ý riêng không.

---

### 4ay. KM-0 — nguồn tri thức Kỳ Môn Độn Giáp (2026-11-18, `docs/KY-MON-NGUON.md`)

- [ ] Gửi lên Drive sách ở mục 4 của tài liệu (PDF bôi đen được chữ / tệp chữ, mỗi tệp dưới 10 MB), ưu tiên: **Ngự Định Kỳ Môn Bảo Giám** · **Kỳ Môn Độn Giáp Thống Tông** bản phồn thể có ghi bản in · Bí Kíp Đại Toàn chữ Hán · Cảnh Hựu Độn Giáp Phù Ứng Kinh bản đủ.
- [x] (Đã duyệt 18/11/2026) Dùng `kinqimen` làm bộ đối chiếu sinh golden — không chạy runtime, không thêm dependency; chỗ nó làm khác sách thì ghi chú diễn giải (`docs/KY-MON-NGUON.md` mục 7).
- [x] (Chốt 18/11/2026 theo đề xuất: sách bổ mặc định, trí nhuận là công tắc) (Quyết định — KM-1 đã có kết quả, `docs/KY-MON-NGUON.md` mục 7) Phép định cục mặc định: em đề xuất **sách bổ** (trùng 400/400 với bộ đối chiếu), trí nhuận là công tắc Trường phái. Anh không nói gì thì em giữ đề xuất này.
- [ ] **KM-3: deploy CMS** để migration `km_3_menu_ky_mon` thêm mục "Kỳ Môn Độn Giáp" vào menu Huyền học đã lưu ở CMS (menu CMS trống thì web tự dùng mặc định mới).
- [ ] **KM-2: deploy engine TRƯỚC web**, rồi mở `/ky-mon` đọc thử lời tám cửa và các thế bàn; câu nào anh thấy lệch thì sửa ở `/quan-tri` → Kho tri thức → `ky_mon_kb.json`.
- [x] (Chốt 18/11/2026: vào menu Huyền học, mục thứ 12 — KM-3) (Quyết định) Trang `/ky-mon` đặt ở đâu trên menu: em đề xuất thêm vào menu "Huyền học" (đang 11 mục, còn 1 chỗ) và hub Huyền học ở bước KM-3.
- [x] (Chốt 18/11/2026: giữ như Bát tự + công tắc) (Quyết định) Giờ 23:00–23:59 của Kỳ Môn: giữ như Bát tự (ngày giữ nguyên, giờ Tý của ngày sau) hay đổi ngày lúc 23 giờ như phần lớn phần mềm Kỳ Môn. Em đề xuất giữ như Bát tự + công tắc.

### 4aw. LH-1 — "Luận theo câu hỏi" cho Luận giải Tử vi (2026-11-17, `docs/LUAN-GIAI-DOI-SONG.md` mục 11)

- [ ] **Deploy engine TRƯỚC web** (web cũ bỏ qua trường mới; web mới gặp engine cũ thì không hiện lớp này).
- [ ] Mở `/tu-vi` bằng hồ sơ của anh → Xem luận giải: đọc khối "Người quanh bạn" và 5 chương có "Trả lời thẳng những câu bạn
  hay hỏi". Câu nào anh thấy lệch với kinh nghiệm luận của anh thì báo em mã câu (hoặc sửa ở `/quan-tri` → Kho tri thức →
  `tuvi_luan_hoi_kb.json`, Xuất bản = PR).
- [x] (Quyết định 2026-11-17) Ngưỡng nhãn nặng: anh chọn **nói mạnh tay hơn** → "hai lần đò" nay ~16 % lá Tử vi / ~19 % Bát tự,
  "có dấu hiệu người thứ ba" ~29 % / ~27 % (LH-3). Muốn chỉnh tiếp: báo em, test giữ khoảng 12–20 % và 22–35 %.
- [x] (Quyết định 2026-11-17) Mục "Dân gian thường làm": anh duyệt danh sách hiện có.
- [ ] Bát tự cùng khuôn đã làm (LH-2). Mở `/bat-tu` → Xem luận giải, đọc soát như Tử vi (kho lời riêng:
  `battu_luan_hoi_kb.json`).
- [ ] **Trước ngày bật thu Sao**: đọc soát 27 câu trả lời (các nhãn) của cả hai môn — đây là nội dung người dùng trả tiền để đọc.
- [x] D1 đã làm (LH-3): chương 1 miễn phí có một câu trả lời mẫu "Tôi hợp nghề gì?".
- [ ] (Quyết định) Việc tiếp theo trong D2–D6 của `docs/RA-SOAT-LUAN-HOI-VA-THU-SAO.md` mục 4–6; em khuyên D2 (hỏi đáp dùng
  cùng nhãn với báo cáo).

### 4ba. RY-2 — bài RankYak lên /blog + trạng thái Failed (2026-11-27)
- [ ] Sau khi merge: CMS tự chạy migration `ry_2_thu_lai_bai_chan` (xem log build Vercel, tìm `RY-2:`) → hai bài "Tên thần số học…" và "Lá số tử vi…" tự xuất bản.
- [ ] Bài **"8 địa chỉ phong thủy ở TP.HCM…"** đang giữ nháp đúng luật (có số điện thoại / Zalo cửa hàng, giới thiệu nơi bán vật phẩm).
  Anh đọc ở CMS → Bài viết (ghi chú của Chủ biên nêu lý do): bỏ số điện thoại + phần giới thiệu bán hàng rồi Xuất bản, hoặc bỏ xuất bản hẳn.
  Nên chỉnh RankYak (Content plan) để không tạo bài dạng "danh sách cửa hàng / thầy" — trái quy tắc trang không bán vật phẩm.
- [ ] Bài "Failed" ở RankYak cũ không tự đổi lại; bấm **Resend webhook** ở trang bài nếu muốn RankYak ghi Published (bài đã có trên web).

### 4az. RY-1 — kết nối RankYak (2026-11-21)
Bài RankYak vào CMS như bài NotFair: nháp → chuẩn hoá SEO → tự xuất bản khi ≥ 85 điểm (BLOG-10), chữ ký "Ban biên tập".
- [ ] Vercel → dự án **CMS** (không phải web) → Settings → Environment Variables → thêm `RANKYAK_WEBHOOK_SECRET` (nút "Copy
  secret" ở kết nối Next.js) và `RANKYAK_API_KEY` (Developer zone → API key) → Redeploy (migration `ry_1_rankyak` tự chạy).
- [ ] RankYak → Settings → Integrations → Next.js → Edit settings → Webhook URL: `https://cms.hieuban.com/api/bai-viet/rankyak`
  → Save. RankYak gửi lượt thử; hiện "connected" là xong. **Không** bật webhook ở Developer zone (bài sẽ tới hai lần).
- [ ] Để **tắt** "Publish articles as draft" bên RankYak (CMS tự quyết nháp / xuất bản theo điểm).
- [ ] Vì khoá đã gửi qua chat: khi tiện, bấm Regenerate API key / kết nối lại rồi cập nhật hai biến trên.
- Bài không đạt điểm nằm ở CMS → Bài viết, nguồn "Nhận từ RankYak", ghi chú `BLOG-10: chưa tự xuất bản: …`.
- Lỗi xem ở Vercel (CMS) → Logs, tìm `[rankyak]`.

### 4av. NF-BT — biên tập 21 bài NotFair + 4 bài tuần 3 (2026-11-17, `docs/kw6t/AUDIT-NOTFAIR-2026-11-17.md`)

- [ ] Merge PR → Vercel tự deploy dự án CMS (migration chạy lúc build). Kiểm nhanh sau deploy: `/blog/xem-hop-doi-theo-ngay-sinh-doc-sao-cho-tinh-tao` mở được,
  `/blog/tai-sao-than-so-hoc-ra-2-ket-qua-khac-nhau` có 4 ảnh. Nếu bài chưa đổi: Vercel (CMS) → Logs → tìm `NF-BT:` và `KW-6T:`, chép cho em.
- [ ] Search Console → Yêu cầu lập chỉ mục 4 bài tuần 3 + 3 đường dẫn mới đổi (hợp đôi, hợp sếp, Kinh Dịch hay Bát tự).
- [ ] Đọc lại bài (ghi chú "NF-BT" trong "Ghi chú của Chủ biên" nói máy đã sửa gì), thêm "Góc nhìn chuyên gia" bằng lời của anh, bấm Xuất bản → "Đã duyệt".

### 4au. SEO-Q — tiêu đề blog trong CMS, hồ sơ Đức Luân, rà SEO 2.212 URL (2026-11-17, `docs/AUDIT-SEO-TRANG-DICH-VU-2026-11.md` mục 9)

- [ ] **Deploy CMS** (Vercel tự build khi merge): migration dữ liệu `20261117_090000_seo_q_tieu_de_blog` đổi tiêu đề SEO + mô tả 6 bài
  (2 bài ngũ hành; 3 bài tiêu đề nhồi từ khoá: hợp sếp, hợp đôi, Kinh Dịch/Huyền Không/Bát tự; 1 bài self discovery thiếu dấu cách).
  Không đụng H1, đường dẫn, ảnh, thân bài. Bài nào anh đang có bản nháp sửa dở thì migration bỏ qua (log Vercel ghi "CHƯA").
  Sau deploy: Search Console → Kiểm tra URL → Yêu cầu lập chỉ mục 2 bài ngũ hành.
- [x] (2026-11-17, anh gửi qua Drive; em cắt 512×512 quanh mặt → `web/public/thuong-hieu/duc-luan.{jpg,webp}`) **Ảnh chân dung Đức Luân** — hiện ở trang tác giả, dòng tác giả trang kiến thức, khung ký bài blog + schema Person `image`.
- [ ] (Tuỳ chọn) Hồ sơ công khai khác của Đức Luân (YouTube, TikTok, LinkedIn…): gửi em hoặc tự đặt env Vercel
  `CHUYEN_GIA_SAME_AS_DUC_LUAN` (link https, cách nhau dấu phẩy) — không cần sửa code. Facebook cá nhân đã gắn trong code.
- [ ] Google Business Profile: khi xong, đặt link hồ sơ (dạng `https://maps.google.com/?cid=…` hoặc `https://g.page/…`) vào env
  Vercel **`MXH_GOOGLE`** (em đã thêm khoá này) → Organization `sameAs` + nút "Google" ở chân trang tự có, không cần sửa code.

### 4at. SEO-P — tối ưu theo số liệu Search Console 16/11/2026 (`docs/AUDIT-SEO-TRANG-DICH-VU-2026-11.md` mục 8)

- [ ] **Deploy engine TRƯỚC web** (engine thêm `con_giap` ngày, `tuoi_tron`, câu nhuận đứng đầu, tên chủ thể trong H2 trang kiến thức). Dữ liệu engine được web giữ đệm tối đa 6–24 giờ → tiêu đề mới của trang lịch âm / tuổi hiện chậm nhất 1 ngày sau deploy.
- [ ] Search Console → Kiểm tra URL → **Yêu cầu lập chỉ mục**: `/lich-am/2027`, `/lich-am/2028`, `/lich-am/2029`, `/nam/2026/tuoi-1998`, `/nam/2027/tuoi-1979`, `/bat-tu/thap-than`, `/phong-thuy/dau-hieu/cau-thang-doi-dien-cua-chinh`, `/xem-ngay-tot` (trang ngày mới có bảng 12 con giáp).
- [x] (2026-11-17, đã đặt — Organization `sameAs` có Facebook, TikTok, YouTube, X trên hieuban.com) **Brand SERP**: đặt env `MXH_FACEBOOK` / `MXH_YOUTUBE` / `MXH_TIKTOK`… (link trang chính thức) để Organization có `sameAs` — hiện trống, Google chưa có tín hiệu nối thương hiệu với các trang mạng xã hội. Nên tạo Google Business Profile tên "Hiểu Bản Thân (hieuban.com)".
- [x] (2026-11-17, em sửa bằng migration dữ liệu CMS — xem 4au) **Hai bài blog CMS đang ở trang 1 mà 0 lượt nhấp** (sửa trong CMS, em không sửa được bài CMS từ code): "vòng tròn ngũ hành" (vị trí 7, 27 hiển thị) và "ngũ hành là gì" (vị trí 12). Gợi ý tiêu đề SEO: *"Vòng tròn ngũ hành: sơ đồ tương sinh, tương khắc dễ nhớ"* và *"Ngũ hành là gì? Kim Mộc Thủy Hỏa Thổ và cách sinh khắc"*; mô tả mở bằng câu trả lời 1 dòng.

### 4au. GIA-99 — giá 99 Sao, gói mới, bật thu Sao (2026-11-16, `docs/GOI-XEM-VA-GIA-2026-11.md`)

- [ ] Gộp PR và để Vercel deploy dự án **web**. Sau deploy `/goi-xem` mở được; mọi nơi vẫn ghi "đang miễn phí" cho tới bước 3.
- [ ] Hoàn tất Pay2S ở mục 4aq (migration 0037, bốn biến `PAY2S_*`, thử nạp). Chưa xong bước này thì dù chạy bước 3, báo cáo vẫn miễn phí (web không khoá khi chưa có cổng nạp).
- [ ] **Bật chính thức**: Supabase → SQL Editor → dán và chạy `supabase/bang-gia/2026-11_gia_99.sql` (một lần). Tệp này đổi giá báo cáo 99 Sao (Bản đồ con số 49), câu hỏi 5 Sao, bốn gói nạp mới, hội viên 599.000 ₫, hỏi chuyên gia 299.000 ₫, thưởng mời 33/33, tặng 20 % lần nạp đầu, và bật thu Sao Luận giải. Muốn quay lại: chạy `2026-11_gia_99.down.sql`.
- [ ] Kiểm (5 phút, tài khoản thử): `/goi-xem` hiện giá + bảng "Ba cách trả"; `/nap-sao` có 4 gói, gói Ba lần xem ghi "≈ 83.000 ₫ mỗi lần xem · rẻ hơn 17%"; `/tu-vi` → Luận giải → chương 2 khoá, hộp nạp gợi ý gói Một lần xem và có dòng "Đổi sang gói này"; nạp gói 99.000 ₫ thật → báo cáo tự mở.
- [ ] (Tuỳ chọn) Giới hạn hỏi đáp miễn phí mỗi ngày: `/quan-tri/cai-dat` → "Giới hạn hỏi đáp miễn phí mỗi ngày" (tệp SQL không bật hộ).
- [ ] (Tuỳ chọn) Hội viên năm / Hỏi chuyên gia: công tắc bán vẫn do anh bật ở `/quan-tri/cai-dat`; tệp SQL chỉ đặt giá.
- [ ] Sau 4 tuần: `/quan-tri/doanh-thu` → tỉ lệ từng gói. Gói Ba lần xem dưới 20 % số đơn thì báo em hạ gói lẻ xuống 79.000 ₫.
- [ ] (Quyết định) Nối cổng Sao cho Xem lá số 2 người / Nhà của bạn / Chọn ngày cho cả nhà; gói ghép "Trọn bộ 2027"; "Lì xì báo cáo Tết" — mục 8 của tài liệu.

### 4ax. TK-1 — sách cần bổ sung cho 7 mảng (2026-11-17, `docs/THONG-KE-SACH-VA-DE-XUAT-NAP.md`)

- [x] (Đã chọn A, 17/11/2026) Đọc mục 3 và chọn phương án bản quyền **A / B / C** cho sách hiện đại (em khuyên A: anh mua sách, em đọc và rút quy tắc, không chép câu vào repo công khai).
- [x] (Đã làm cả 5 việc — TK-2) Chọn việc làm trước trong 5 việc em tự làm được (mục 4, việc 1–5): đối chiếu Chaldea với Cheiro · chỉ tay phương Tây · 60 trụ ngày × giờ · Legge cho `/en/i-ching` · bài từ Dịch Lâm.
- [ ] Gửi lên Drive (PDF bôi đen được chữ, mỗi tệp dưới 10 MB), xếp theo ưu tiên: **Thẩm Thị Huyền Không Học** bản đủ + **Trạch Vận Tân Án** · Dương Trạch Tam Yếu / Bát Trạch Minh Kính / Địa Lý Ngũ Quyết chữ Hán · ba bộ bình chú **Từ Lạc Ngô** · Bốc Phệ Chính Tông · Tương Lý Hành Chân · Mệnh Lý Ước Ngôn · Toàn Thư quyển 4.
- [ ] (Nếu chọn A / B) mua và gửi: Phillips *The Complete Book of Numerology* · Goodwin *Numerology: The Complete Guide* · Lương Nhược Du *飛星紫微斗數* · Thiên Lương *Tử vi nghiệm lý* · Thiệu Vĩ Hoa *Dự đoán theo tứ trụ*.

### 4as. PT-NG1 — nguồn tri thức Tarot · Phong thuỷ · Huyền Không còn thiếu (2026-11-12, `docs/KIEM-KE-TRI-THUC-TAROT-PHONG-THUY.md`)

- [x] Mở mạng tới Wikisource, archive.org, Gutenberg (đã duyệt 2026-11-12). Dò lại: sách Tarot của Papus, Wirth em tự tải được;
  ba bộ phong thuỷ dưới đây **không có bản chữ trên mạng mở** → cần anh tải PDF lên Google Drive (thư mục "Phong thuy nguon").
- [x] Đã gửi 7 tệp lên Drive (2026-11-12). Dùng được: Liber 78 (đủ), Bát Trạch Minh Kính bản dịch (tóm ý). Chi tiết: mục 6 của tài liệu.
- [ ] **Thẩm Thị Huyền Không Học (沈氏玄空學)**: tệp anh gửi chỉ là bản xem thử vài trang của sách viết lại năm 2010 → cần **bản đủ** (nguyên tác
  4 / 6 quyển hoặc bản dịch Việt của Nguyễn Anh Vũ), PDF **có lớp chữ**, mỗi tệp **dưới 10 MB** (tách nhỏ nếu cần).
  (2026-11-13) Hai kho GitHub anh gửi không có nguyên văn sách này — em chỉ dùng được làm bộ đối chiếu bảng (mục 7 tài liệu). Vẫn cần bản chữ của sách.
- [ ] (Quyết định) Thế quái khi sao 5 nhập trung: giữ cách engine (thay bằng thế tinh của chính sơn) hay theo cách "sao 5 không thay"? Em đề xuất giữ tới khi có nguyên văn.
- [x] (Đã duyệt + đã làm 2026-11-13, PT-NG5) Có hiện **ngày Tuế Phá, ngày Thụ Tử** ở Xem ngày tốt như nhãn tập quán (không loại ngày) không? Em đề xuất: có, chỉ là nhãn.
- [ ] (PT-NG5) PR đã gộp 2026-11-13: **deploy engine trước web** (web cũ bỏ qua trường nhãn mới).
- [x] (WS-1, 2026-11-13) Em tự dò Wikisource tiếng Trung: nạp được 14 sách vào kho nguồn (Tăng San Bốc Dịch đủ bộ, Hoàng Kim Sách, Hoả Châu Lâm,
  Kinh Thị Dịch Truyện, Mai Hoa Dịch Số, Địa Lý Biện Chính, Thiên Ngọc Kinh Nội Truyện, Thanh Nang Kinh, Huyền Cơ Phú, Hám Long Kinh,
  Nhân Tử Tu Tri, Trích Thiên Tuỷ + Xiển Vi, Thần Phong Thông Khảo); loại 9 sách bản kém tin. Chi tiết: mục 10 của tài liệu.
  **Wikisource không có** Thẩm thị, Dương Trạch Tam Yếu, Bát Trạch Minh Kính, Dương Trạch Thập Thư, Lỗ Ban Kinh, các sách tướng Ma Y / Liễu Trang → các mục dưới vẫn cần anh gửi.
- [ ] (WS-1, quyết định) Chọn việc dùng kho mới trước: câu sách Huyền Cơ Phú cho báo cáo nhà · Trích Thiên Tuỷ cho trang nhật chủ · Hoàng Kim Sách cho hỏi quẻ (mục 10 cuối).
- [ ] **Dương Trạch Tam Yếu (陽宅三要)**: tệp 91 MB là ảnh quét, không có chữ → cần bản có chữ (PDF chữ / Word / txt) hoặc bản dịch Việt gõ chữ.
- [ ] Case *The Tarot* và Papus: tệp trên 10 MB bị cắt (Case chỉ đọc tới lá 2). Gửi lại bản dưới 10 MB hoặc tách 2–3 phần. (Papus em tự lấy từ archive.org.)
- [ ] Chưa gửi: Dương Trạch Thập Thư (陽宅十書), Địa Lý Biện Chính bản có chú, Lỗ Ban Kinh (魯班經); chương Introduction của Mathers 1888.
- Link bản đầy đủ em dò được (2026-11-13; bản in gốc trên archive.org là **ảnh quét**, chữ nhận dạng tự động không đọc được → vẫn cần bản gõ chữ):
  Dương Trạch Tam Yếu `archive.org/details/20260507_20260507_0914` · Bát Trạch Minh Kính `archive.org/details/20260507_20260507_0702` ·
  Lỗ Ban Kinh `archive.org/details/20260605_20260605_0605` · Địa Lý Biện Chính Trực Giải `archive.org/details/20260509_20260509_0115` ·
  Thẩm thị (bản in lại 2009, chỉ cho mượn đọc) `archive.org/details/zengguangshenshi0000shen` · Papus 1896 `archive.org/details/tarotofbohemians00papu_0` ·
  Wirth 1927 `archive.org/details/wirth-o.-1860-1943.-tarot-des-imagiers-du-moyen-age-1927.` · Case 1947 (mượn đọc) `archive.org/details/tarotkeytowisdom0000paul`.
  Chưa tìm thấy: Dương Trạch Thập Thư, chương Introduction của Mathers 1888.
- [x] (WS-2, 2026-11-14) Em tự lấy được **Dương Trạch Thập Thư** và **Thần Tướng Toàn Biên** (đủ bộ, chép trong Cổ Kim Đồ Thư Tập Thành 1725
  trên Wikisource), Chiếu Đảm Kinh, và bản Tứ khố của Linh Thành Tinh Nghĩa, Thôi Quan Thiên, Phát Vi Luận → anh **không cần gửi** hai sách này nữa.
- [ ] (WS-2) Sách còn thiếu — **link tải** ở mục 11 của tài liệu: Thẩm thị, Dương Trạch Tam Yếu, Bát Trạch Minh Kính, Lỗ Ban Kinh (bản khắc 3 MB
  `archive.org/details/02090255.cn`), Tuyết Tâm Phú, Địa Lý Ngũ Quyết, Thủy Kính, Liễu Trang. Tải PDF, mở thử: nếu bôi đen được chữ thì gửi lên Drive.
- [ ] (Quyết định) 6 đề xuất ở mục 5 của tài liệu: hiện "Sách xưa nói gì" trong báo cáo nhà · sửa nhãn nguồn Thanh Long – Bạch Hổ ·
  nối lớp "đa số" vào bài đọc Tarot · thành môn quyết · thước Lỗ Ban · sổ đối chiếu cho mọi KB.

### 4ar. KT-TT — kiểm toán kho tri thức Tử vi · Bát tự · Kinh Dịch (2026-11-12, `docs/KIEM-TOAN-TRI-THUC-2026-11.md`)

- [x] (Q1–Q3 đã duyệt 2026-11-12; điều hậu đã sửa 34 ô — chỉ là phần hiển thị, không đổi phép tính)
- [x] (Quyết định **Q5**) anh giao em quyết 2026-11-12 — đã sửa 2/4 chỗ có căn cứ nguyên văn (Thất Sát, Chính Ấn / Thiên Ấn), 2 chỗ kia không cần sửa; khoảng 3 % lá số đổi một nhãn; `ENGINE_VERSION` 0.1.8 (tài liệu mục 10.6). **Việc của anh: deploy engine trước web.**
- [x] KT-TT4 (2026-11-12): lá số Bát tự thuộc cách cục đặc biệt (≈ 0,6 %) có thêm hộp "Một cách đọc khác" theo «Luận tạp cách» — anh không cần làm gì; khi có phiếu "Đúng với mình" em sẽ báo số.
- [x] KT-TT5 (2026-11-12): bài đọc Kinh Dịch có thêm dòng "Thế chung của quẻ" (quẻ dễ tan / dễ kết / lòng chưa yên…) theo Tăng San Bốc Dịch — anh không cần làm gì.
- [ ] KT-TT6 (2026-11-12): xem `docs/DO-TIN-KHO-TRI-THUC.md` (tệp nào đã có nguyên văn đối chiếu, tệp nào mới là tóm ý / biên tập) và cho em biết muốn nâng mức phần nào trước — em đề xuất thứ tự ở mục 10.10 của tài liệu kiểm toán.
- [x] **KT-NT1/2 (2026-11-13) — sách Nhân tướng**: anh đã gửi; 3 tệp chữ archive.org là chữ máy nhận dạng hỏng (không dùng được),
  em lấy bốn sách tướng thuật bản Tứ khố đã gõ lại → cả 25 câu trích KB nay khớp sách (`docs/KIEM-TOAN-TRI-THUC-2026-11.md` mục 10.14).
  Không cần nạp lại ngay. Nếu sau này muốn thêm nội dung riêng của Liễu Trang / Thuỷ Kính / Ma Y: tìm **bản gõ** (sách in chữ chì có
  chấm câu, hoặc tệp chữ do người soát) — bản quét PDF đẹp nhưng không có lớp chữ.
- [x] KT-TT7 (2026-11-12, xong KT-TT8 2026-11-13: sửa Quân thần + Nguyệt sinh theo sách): bốn cách cục Tử vi đang nhận diện KHÁC chữ Toàn Thư (bảng ở mục 10.11 tài liệu kiểm toán) — anh quyết sửa theo sách hay giữ; em đề xuất sửa Quân thần khánh hội + Nguyệt sinh thương hải, giữ hai cách còn lại.
- [x] (đã lên — kiểm 2026-11-13) Sau khi gộp: **deploy engine trước web** (web cũ bỏ qua trường mới; web mới gặp engine cũ thì các dòng Trình Di / Chu Hy / nghĩa sao nhỏ tự ẩn).
- [ ] **KT-N2 (2026-11-13) — ba thần sát Bát tự đang khác chữ Tam Mệnh Thông Hội** (em KHÔNG đổi phép tính, chỉ ghi rõ trên lá số
  "sách chép cách khác"; anh quyết giữ bảng phổ biến hay đổi theo sách — đổi thì tăng `ENGINE_VERSION`): **Hồng Diễm** (sách: Ất gặp Ngọ,
  Mậu gặp Tý, Nhâm gặp Tỵ; engine: Ất–Thân, Mậu–Thìn, Nhâm–Tý), **Văn Xương** (engine dùng bảng Giáp Tỵ, Ất Ngọ… phổ biến ở sách
  đời sau; câu của Tam Mệnh là bảng khác), **Thiên Y** (không có trong sách này). Em đề xuất: giữ như hiện nay.
- [ ] **SX-1 (2026-11-13)**: sau khi lên, mở `/bat-tu` và `/tu-vi` bằng hồ sơ của anh, đọc khối "Sách xưa nói gì về lá số của bạn" — câu nào lời Việt chưa sát thì báo em (hoặc sửa ở `/quan-tri` → Kho tri thức). **Deploy engine trước web.**
- [ ] **HD-TD (2026-11-13) — hàng đợi thẩm định**: xuất tab "Trang" từ Search Console (CSV) gửi em, em chạy `scripts/tham_dinh.py hang-doi --gsc` ra danh sách 30 trang nên duyệt trước (nhiều hiển thị + có câu sách để so). Cụm "Cổ thư Bát tự" 47 thiên em hoãn — lý do ở `docs/KIEM-TOAN-TRI-THUC-2026-11.md` mục 10.18; anh muốn làm thì báo em, em bắt đầu 8–10 thiên.
- [ ] **KT-N2 — nguồn Phong thuỷ**: kho Tứ khố chỉ có *Trạch Kinh* (24 lộ, âm trạch / dương trạch — không phải Bát trạch engine đang
  dùng), *Táng Thư*, *Hám Long Kinh* (âm trạch, hình thế núi). Sách engine thật sự dựa vào là **Dương Trạch Tam Yếu** (Triệu Cửu Phong,
  đời Thanh) và **Bát Trạch Minh Kính** — không có bản gõ trong kho em vào được. Anh có **bản gõ chữ Hán** (hoặc bản dịch Việt cũ
  đã hết bản quyền) thì gửi em; PDF quét không có lớp chữ thì em không đọc được.
- [ ] (Tuỳ chọn) Mời người rành Dịch / Tử vi đọc soát: 64 trang quẻ (lời Ngô Tất Tố bản điện tử còn lỗi gõ), 74 nghĩa sao nhỏ.
- [x] **Gửi sách em không tự lấy được** (anh đã gửi thư mục Drive 9 tệp 2026-11-12) (Google Drive hoặc đính kèm; PDF chữ tốt hơn ảnh quét) — ưu tiên: (1) *Tử vi đẩu số tân biên* (Vân Đằng Thái Thứ Lang), (2) *Tử vi tổng hợp* (Nguyễn Phát Lộc), (4) *Tử Bình Chân Thuyên* bản chữ — mở `ctext.org/wiki.pl?if=gb&res=413248` trên trình duyệt rồi lưu PDF, (5) *Uyên Hải Tử Bình* bản đủ (ctext res=307303), (6) *Kinh Dịch* Ngô Tất Tố dịch / *Chu Dịch* Phan Bội Châu. Bảng đầy đủ: mục 6 của tài liệu.
- [x] (anh duyệt 2026-11-13) **SK-2 (2026-11-12) — xem lại danh sách tên bệnh** em chọn cho 5 hành + 14 chính tinh (`engine/app/kb/data/suc_khoe_kb.json`, trường `benh`; sửa ở `/quan-tri` → Kho tri thức). Em cố ý KHÔNG đưa bệnh hiểm nghèo (ung thư, đột quỵ, suy thận…) — anh muốn thêm thì báo em. Nên hỏi luật sư một câu: nêu tên bệnh trong lời "nên đi khám để phát hiện sớm …" có cần thêm miễn trừ nào không.
- [x] **Uyên Hải Tử Bình** — anh đã tải lại 2026-11-12, em đã nạp thử vào kho nguồn (`docs/KIEM-TOAN-TRI-THUC-2026-11.md` mục 10.5). (Không gấp) nếu anh có **bản khắc / bản đủ 5 quyển** thì gửi để em so lại — bản hiện tại là bản điện tử đã lược bớt.
- [x] (đã lên — kiểm 2026-11-13) Deploy **engine** để 24 chỗ kinh văn Kinh Dịch vừa sửa lên trang quẻ (web không cần đổi).
- [ ] (Đã làm) Môi trường `hieubanthan` thêm tên miền `zh.wikisource.org` — anh đã duyệt ở hộp thoại; không cần làm gì thêm.

### 4aq. PAY2S-1 — Pay2S thay payOS · thẻ Visa/Mastercard (2026-11-12, `docs/KE-HOACH-THANH-TOAN.md` mục 0b, `docs/SO-SANH-CONG-THE.md`)

- [ ] **Chạy migration `0037_cong_pay2s.sql`** (Supabase → SQL Editor, SAU 0036; kiểm bằng `supabase/kiem_thu/da_chay_chua.sql`).
  Chưa chạy thì nút nạp báo "Cổng thanh toán chưa sẵn sàng" — không thu nhầm tiền.
- [ ] Đăng ký **Pay2S** (pay2s.vn) bằng tài khoản ngân hàng của anh → liên kết tài khoản nhận tiền → mục Tích hợp lấy
  **Partner Code, Access Key, Secret Key**. Không dán khoá vào chat.
- [ ] Vercel (dự án **web**, Production, không `NEXT_PUBLIC_`): `PAY2S_PARTNER_CODE`, `PAY2S_ACCESS_KEY`, `PAY2S_SECRET_KEY`,
  `PAY2S_BANK_ACCOUNTS` = `số tài khoản|mã ngân hàng` (vd `0123456789|ACB`; nhiều tài khoản ngăn bằng `;`),
  `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET` (≥ 16 ký tự) → Redeploy. Xoá 3 biến `PAYOS_*` nếu đã đặt.
  Tuỳ chọn: `PAY2S_TOKEN` nếu trang Tích hợp của Pay2S cấp token API lịch sử giao dịch khác với Base64(Secret Key).
- [ ] **Webhook giao dịch ngân hàng** (đường báo tiền thứ hai, bắt cả khi khách tự chuyển khoản đúng nội dung `HBT…`):
  Pay2S → Webhooks → Thêm webhook: chọn tài khoản nhận tiền, sự kiện **Nhận tiền**, Endpoint
  `https://hieuban.com/api/thanh-toan/webhook/pay2s-ngan-hang` → lưu → **chép token** (Pay2S chỉ hiện một lần) →
  Vercel đặt `PAY2S_HOOK_TOKEN` = token đó (≥ 16 ký tự) → Redeploy. Chưa đặt thì đường này tự khoá (401), IPN vẫn chạy.
- [ ] Thử thật gói nhỏ nhất: nạp → quét QR → thấy "Đã nhận … Sao". IPN về `https://hieuban.com/api/thanh-toan/webhook/pay2s`
  (web tự gửi địa chỉ này mỗi đơn, không cần khai ở Pay2S). Lỡ IPN thì trang kết quả tự đối soát qua lịch sử giao dịch.
- [ ] (Quyết định) **Thẻ Visa/Mastercard**: Pay2S không có. Cổng thẻ Việt Nam (SePay, VNPAY, OnePay) bắt buộc đăng ký
  kinh doanh; Paddle cấm ngành tử vi; Lemon Squeezy nhận cá nhân nhưng rủi ro khoá cửa hàng. Đọc `docs/SO-SANH-CONG-THE.md`
  rồi báo em: đăng ký hộ kinh doanh + hỏi SePay, hay hỏi Lemon Squeezy cho khách nước ngoài.


### 4ap. KW-6T — kế hoạch từ khoá blog 6 tháng (2026-11-11, `docs/KE-HOACH-TU-KHOA-SEO-6-THANG.md`)

- [ ] Đọc Google Sheet "Hieuban — Kế hoạch từ khoá SEO 6 tháng" (Drive của anh) → duyệt / bỏ bài ở tab "Từ khoá & bài viết", cột "Trạng thái".
- [ ] **Sửa 24 bài cũ đã có sẵn trong migration CMS `kw6t_bai_cu`** — merge PR rồi để Vercel deploy dự án CMS (migration chạy lúc build).
  Sau deploy: Vercel (dự án CMS) → Logs → tìm `KW-6T:` — mỗi bài "xong" hoặc lý do (vd "có bản nháp đang sửa — không đè":
  mở bài đó, xuất bản hoặc bỏ bản nháp, rồi báo em chạy lại). Kiểm nhanh: `/blog/xem-hop-doi-xem-tinh-yeu-boi-tinh-yeu-boi-nguoi-do-doc-sao-cho-tinh-tao`
  phải chuyển sang `/blog/xem-hop-doi-theo-ngay-sinh-doc-sao-cho-tinh-tao`; `/blog/tu-vi-ly-so-la-gi-cach-hieu-la-so-va-kiem-tra-du-lieu-sinh`
  chuyển sang `/blog/tu-vi-la-gi-cau-truc-la-so-cach-doc-va-gioi-han`. Muốn trả lại như cũ: `payload migrate:down` (khôi phục bản trước).
- [ ] Đọc lại 24 bài khi rảnh (ghi chú "KW-6T" trong "Ghi chú của Chủ biên" nói rõ máy đã sửa gì); thấy ổn bấm Xuất bản → "Đã duyệt".
- [ ] Search Console → Kiểm tra URL → Yêu cầu lập chỉ mục cho 3 đường dẫn mới (hợp đôi, hợp sếp, Kinh Dịch hay Bát tự).
- [ ] **Hạn chót 10/1/2027**: 15 bài cụm Tết 2027 (C8) đã xuất bản.
- [ ] Nối Search Console + GA4 của hieuban.com vào NotFair, hoặc gửi CSV Truy vấn + Trang 3 tháng → em thay lượng tìm ước lượng bằng số thật.
- [ ] (Tuỳ chọn) Cho phép `trends.google.com` trong mạng môi trường để em kiểm xu hướng 12 tháng của 88 từ khoá.
- [ ] (Quyết định) Có mở cụm chiêm tinh / cung hoàng đạo (cần làm công cụ trước) hay chỉ giữ 1–2 bài cầu nối.

### 4ao. SEO-O — ảnh tóm tắt + nội dung dày cho trang năm, lịch & tuổi (2026-11-10, `docs/AUDIT-SEO-TRANG-DICH-VU-2026-11.md` mục 6)

- [ ] **Deploy engine TRƯỚC web** (route mới `/v1/lich/cac-nam`, trường `le` / `so_ngay` của `/v1/lich/nam`). Web cũ / engine cũ vẫn chạy được: thiếu dữ liệu thì bảng / ảnh tự ẩn.
- [ ] Sau deploy, Search Console → Kiểm tra URL → **Yêu cầu lập chỉ mục** cho: `/lich-am`, `/lich-am/2027`, `/nam`, `/nam/2027`, `/xem-tuoi-lam-nha`, `/xem-tuoi-lam-nha/2027`, `/tuoi-xong-dat`, `/tuoi-xong-dat/2027`, `/xem-sao-han`, `/xem-sao-han/2027`, `/doi-lich-am-duong`, `/xem-ngay-tot`.
- [ ] 2–4 tuần sau: Search Console → Hiệu suất → loại tìm kiếm **Hình ảnh**, lọc trang chứa `/og/tom-tat` để xem ảnh tóm tắt có được hiển thị không.

### 4an. TR-5 — Tarot: tranh lá thật + flow hỏi mới (2026-11-10)

- [ ] **Deploy engine trước web** (bộ bài thêm `goi_y_hoi`, `tu_khoa_nguoc`). Web lên trước thì hàng chip câu hỏi mẫu tự ẩn, không vỡ.
- [x] (3 phút) `/tarot` trên điện thoại: bấm chip "Nhảy việc" → câu mẫu → "Xáo bài · rút 5 lá" → "Rút giúp tôi" → lật một lá
  thấy nghĩa ngay → lật hết tự vào bài đọc; dải "Ý nghĩa từng lá" chạm được.
- [x] Đọc 24 câu hỏi mẫu (`engine/app/kb/data/tarot_kb.json` → `goi_y_hoi`, sửa được ở `/quan-tri` Kho tri thức) — đổi câu nào
  chưa hợp giọng anh muốn.
- [x] (Pháp lý, tuỳ chọn) Tranh lá là bản in 1909 đã hết bản quyền (ghi ở `docs/NGUON-MO.md`); nếu luật sư muốn chắc hơn, có
  phương án dự phòng tranh nét đen trắng từ sách Waite 1910 — báo em đổi.
- [x] (Quyết định, sau 2 tuần có số) Áp cùng flow cho Kinh Dịch: chip việc hay hỏi + thẻ "Quẻ của bạn nói gì" ngay sau khi gieo
  (`docs/NANG-CAP-TAROT.md` mục 11).

### 4am. BLOG-10 — bài NotFair mới tự xuất bản khi đạt điểm (2026-11-10)

- [ ] **Gộp nhánh + để Vercel deploy CMS**: migration `blog_10_xuat_ban_notfair` chạy lúc build — tự nhập mọi bài NotFair
  còn thiếu (gồm "Quẻ Kinh Dịch Mai Hoa…" 10/11) + mọi nháp NotFair chưa từng xuất bản, vẽ ảnh mới, điền nguồn, xuất bản bài
  ≥ 85 điểm. Xem kết quả: Vercel (dự án **CMS**) → Deployments → bản mới → Build Logs → tìm `BLOG-10:` (mỗi bài một dòng
  "xuất bản (N điểm)" hoặc "giữ nháp: lý do").
- [ ] Bài "giữ nháp" (nếu có): mở bài trong CMS, đọc "Ghi chú của Chủ biên" (dòng `BLOG-10: chưa tự xuất bản: …`), sửa rồi
  bấm Xuất bản — hoặc gửi em tên bài để em sửa nội dung.
- [ ] Sau 8:03 sáng: Vercel (dự án web) → Logs → tìm `[cron hang-ngay] blog` — mỗi bài có `xuat_ban: true` hoặc `ly_do`
  (điểm thấp, trùng nội dung, kho ảnh lỗi). Bài không tự lên vẫn nằm ở bảng điều khiển CMS "Bài NotFair mới chờ đọc".
- [ ] Bài máy tự xuất bản vẫn ghi "Gửi duyệt": anh đọc lại khi rảnh, sửa rồi bấm Xuất bản là thành "Đã duyệt"; bài có vấn đề
  thì Bỏ xuất bản.
- [ ] (Tuỳ chọn) Env dự án **CMS**: `NOTFAIR_TU_XUAT_BAN_DIEM` (mặc định 85, 50–100) để nới / siết ngưỡng;
  `NOTFAIR_TU_XUAT_BAN=0` để quay về chỉ nhập nháp như trước.

### 4ak. BT-UI — Bản thân, Hôm nay, Ba lá của ngày (2026-11-10, `docs/DE-XUAT-BAN-THAN-HOM-NAY.md`) — deploy ENGINE trước web

- [ ] **Deploy engine trước web** (trường mới `ba_la` ở `/v1/thanso/hom-nay`, trang `ban_than` ở `/v1/goi-y-cheo`). Web lên trước thì
  Hôm nay vẫn hiện Lá bài đầu ngày cũ và khối "Bảy cách nhìn" tự ẩn — không vỡ trang, tự đúng khi engine xong.
- [x] (anh đã đặt 2026-11-13) **Render → `hieubanthan-engine-sg` → Environment: thêm `LA_NGAY_MUOI`** = một chuỗi ngẫu nhiên ≥ 16 ký tự (vd lấy từ
  trình tạo mật khẩu, 32 ký tự), giữ bí mật. Có biến này thì lá Tarot riêng mới hiện trên thẻ chia sẻ "Ba lá"; chưa đặt thì
  thẻ vẽ lá Tarot úp (vẫn chia sẻ được, không lộ gì). Đặt xong mọi người đổi lá riêng một lần — nên đặt ngay lúc deploy.
- [ ] (3 phút) `/hom-nay`: lật đủ ba lá → "Ba lá ghép lại" → "Chia sẻ ba lá" → mở link thẻ trên máy khác, "Tải ảnh" có QR.
  Xem chip "Giờ tốt sắp tới" có đúng với giờ hiện tại không; mở thử một mục "Đọc thêm".
- [ ] (2 phút) `/ban-than`: hai cột đầu trang cao bằng nhau; "Chia sẻ thẻ" trên thẻ hồ sơ hiện QR; khối "Bảy cách nhìn về bạn"
  có đủ tám ô, ô thiếu dữ liệu bấm ra bảng Sửa hồ sơ.
- [ ] (Tuỳ chọn) CMS → Trang website `/hom-nay` → "Chữ trên trang": tiêu đề khối mới "Ba lá của ngày" sửa được ở đó.
- [x] **Chạy migration 0036** (`supabase/migrations/0036_push_tuan_cua_toi.sql`, sau 0035): mốc Web Push "Sáng thứ Hai: tuần này
  của bạn". Chưa chạy thì ô tích mới báo "Chưa lưu được", cron bỏ qua — không vỡ gì. Chạy xong: Hôm nay → Bật nhắc → tích
  "Sáng thứ Hai: tuần này của bạn" (cần hồ sơ đã lưu vào tài khoản); thứ Hai kế tiếp xem log cron có `tuan_cua_toi ≥ 1`,
  bấm thông báo phải mở Hôm nay đúng mục "Tuần này của bạn". Deploy engine trước web (route mới `/v1/push/tuan`).
- [ ] (Đợt 2, sau deploy — engine trước web) `/hom-nay` → "Đọc thêm": mở "Tuần này của bạn" (bảy ô + ngày đáng để ý) và
  "Hôm nay của hai người" (cần đã lưu một người thân ở `/tu-vi` → "Xem lá số 2 người"); `/ban-than`: bấm "Mặt sau: thẻ 5 mảnh ghép".
- [ ] (Quyết định) Gửi "Tuần của tôi" qua thông báo sáng thứ Hai: cần migration mới thêm một mốc vào tuỳ chọn nhắc — báo em nếu
  anh muốn làm.

### 4al. SEO-N — trang dịch vụ đứng tên từ khoá + thương hiệu (2026-11-10, `docs/AUDIT-SEO-TRANG-DICH-VU-2026-11.md`)

- [ ] **CMS → Trang website**: mở `/`, `/tu-vi`, `/bat-tu`, `/kinh-dich`… — nếu ô "Tiêu đề SEO" / H1 đã có chữ anh tự nhập thì chữ đó vẫn thắng mặc định mới; xoá trống (hoặc sửa theo bảng trong tài liệu) để dùng tiêu đề mới.
- [ ] **Search Console → Kiểm tra URL** cho `https://hieuban.com/` và 7 trang dịch vụ (`/tu-vi`, `/bat-tu`, `/than-so`, `/kinh-dich`, `/phong-thuy`, `/nhan-tuong`, `/tarot`) → "Yêu cầu lập chỉ mục" sau khi deploy (để Google đọc tiêu đề mới sớm).
- [ ] Sau 2–4 tuần: Hiệu suất → truy vấn chứa "tử vi" → tab Trang: `/tu-vi` phải nhận phần lớn hiển thị thay cho trang chủ. Gửi em file xuất nếu chưa đổi.
- [x] 6 đề xuất SEO-N — mục 1–5 đã làm (SEO-N2, 10/11).
- [ ] (Sau deploy, 24/11) **Q-I3 đã làm** (giữ CSP-2, nonce ổn định — CLAUDE.md dòng 2026-11-24). Anh kiểm: mở hieuban.com/tu-vi hai lần ở cửa sổ ẩn danh → DevTools › Network › tài liệu đầu tiên phải có `x-vercel-cache: HIT` lần hai; trang không bị trắng / lỗi CSP. Sau 2 tuần gửi em ảnh Thống kê thu thập (thời gian phản hồi trung bình) để so trước – sau. Nếu thấy trang trắng hoặc lỗi: báo em, em tắt cache bằng một PR nhỏ (rút allowlist).
- [ ] **Liên kết ngoài**: bài trên fanpage / diễn đàn / bài khách trỏ thẳng `https://hieuban.com/tu-vi` (chữ "xem tử vi online", "lá số tử vi"), `/bat-tu`, `/than-so` — không trỏ hết về trang chủ.
- [ ] Đặt env `MXH_FACEBOOK`, `MXH_YOUTUBE`… (Vercel, dự án web) cho các kênh thật → Google nối thương hiệu "hieuban" với site, dễ hiện sitelinks.
- [ ] Sau 4 tuần: Search Console → Hiệu suất → Truy vấn, gửi em file xuất để đối chiếu bảng từ khoá (mục 4.1) với số thật.

### 4aj. HTT-3 — Ý1–Ý7 + QC `/en` (2026-11-09, `docs/DANH-GIA-HYBRID-TWO-TIER.md` mục 9) — deploy ENGINE trước web

- [x] **Chạy migration 0035** (`supabase/migrations/0035_push_thang_hai_la_so.sql`, sau 0034): mốc Web Push "Đầu tháng — hai lá số
  cùng nói". Chưa chạy thì ô tích mới không ghi được (DB từ chối giá trị), cron bỏ qua mốc này.
- [ ] Sau deploy + 0035: Hôm nay → Bật nhắc → tích "Đầu tháng: Tử vi và Bát tự cùng thấy gì" (cần lá số đủ giờ + giới tính + nơi sinh
  trong tài khoản) → ngày 1/12 kiểm log Vercel cron `hang-ngay` có `thang_hai_la_so ≥ 1` và điện thoại nhận một thông báo.
- [ ] **Search Console**: thêm property URL-prefix `https://hieuban.com/en/` (tách số bản Anh); gửi `https://hieuban.com/sitemap-en.xml`.
- [ ] Sau deploy, kiểm nhanh `/en`: `https://hieuban.com/en/khong-co` ra trang 404 tiếng Anh; `view-source:/en/tarot/cards/the-fool`
  có `hreflang="vi"` trỏ `/tarot/la-bai/chang-kho` và `og:image` chứa `lang=en`; mở với trình duyệt Mỹ (Accept-Language en-US) thấy
  `<html lang="en-US">`.
- [ ] Sau deploy: form hồ sơ chọn "Sinh ở nước ngoài → Úc → Sydney" thấy dòng gợi ý hai công tắc; trang
  `https://hieuban.com/sinh-o-nuoc-ngoai/au` hiện bảng giờ mùa hè + lịch âm lệch.
- [ ] Người duyệt (rành Tử vi + Bát tự) đọc `docs/CHAN-DUNG-TONG-HOP.md` mục 6: trên 1.000 lá mẫu hai lá số cùng mức đúng bằng ngẫu
  nhiên → quyết sửa lời hộp "cùng thấy" và ngưỡng "cùng thấy" của Chân dung tổng hợp (em không tự sửa lời luận).
- [ ] Chốt mảng tiếng Anh tiếp theo: em đề xuất Kinh Dịch (`/en/i-ching`, nguồn Legge 1882) trước Bát tự — khác thứ tự QTE-1 mục 2.
- [ ] Sau 8 tuần có phiếu `/en`: xem `/quan-tri/hoc` → "Lệch theo ngôn ngữ" cột "So với" để biết bản phủ `en-us` có khác bản en không.

### 4ai. Hybrid Two-Tier → HTT-1 (2026-11-09, `docs/DANH-GIA-HYBRID-TWO-TIER.md`) — deploy ENGINE trước web

- [x] **Chạy migration 0034** (`supabase/migrations/0034_kiem_chung_ngon_ngu.sql`, sau 0033): phiếu "Đúng với mình" mang ngôn ngữ
  trang; chưa chạy thì phiếu vẫn ghi như cũ, chỉ chưa có khung "Lệch theo ngôn ngữ" ở `/quan-tri/hoc`.
- [x] ~~Quyết H1 / H5 / H6~~ — anh duyệt 2026-11-09, đã làm trong HTT-2 (`docs/DANH-GIA-HYBRID-TWO-TIER.md` mục 7).
- [ ] **Bật công tắc "AI diễn đạt lại hộp giao thoa"** (`/quan-tri/cai-dat` → nhóm "Điểm giao thoa", mặc định tắt) khi hộp
  `ds.giao_thoa.*` có ≥ 30 phiếu "Đúng với mình" (xem `/quan-tri/hoc`); chỉ bản Việt, tốn lượt AI.
- [ ] **H6 cần khoá AI trên engine** (đã có `OPENROUTER_API_KEY`; tuỳ chọn `CHUYEN_NGU_MODEL`) + `QUAN_TRI_GITHUB_TOKEN` trên web
  (đã có từ QT-1). Nút "Soạn lại nháp" chỉ có việc khi khung "Lệch theo ngôn ngữ" có mã (cần 0034 + ≥ 100 phiếu /en mỗi mã).
- [ ] Sau deploy: hồ sơ sinh ở **Sydney / Melbourne / Auckland** → `/bat-tu` → "Lá số chi tiết" → khung Trường phái có dòng
  "Mùa nơi sinh"; chọn "Mùa thực nơi sinh" thì hành điều hậu đổi (Thủy ↔ Hỏa), tứ trụ giữ nguyên. Hồ sơ Tokyo / Việt Nam không có dòng này.
- [x] ~~Chọn ý tưởng tiếp theo trong `docs/DANH-GIA-HYBRID-TWO-TIER.md` mục 8 (Ý1–Ý7)~~ — anh duyệt làm cả bảy 2026-11-09 (HTT-3, mục 4aj).
- [ ] Người bản xứ duyệt `engine/app/kb/data/en/giao_thoa_kb.json` (`_trang_thai: bien_tap`) cùng đợt với các tệp `en/` khác.
- [ ] Đã kiểm 8 QID Wikidata qua API (5 QID trong tài liệu Drive sai thực thể) — không cần anh làm gì; nếu anh muốn thêm thực thể
  khác (vd Chaldea, Lạc Thư) thì báo em tra.
- [ ] Sau deploy: thử `/tu-vi` → "Hiển thị" → khung Trường phái → "Giờ sinh: Theo mặt trời thực" với hồ sơ sinh ở tỉnh xa kinh tuyến
  105° (Điện Biên, Cà Mau) hoặc thành phố nước ngoài → lá số an lại, chip "Giờ mặt trời thực".

### 4ah. Bản tiếng Anh `/en` — Tarot · Thần số · hỏi đáp (QTE-3, 2026-11-09) — deploy ENGINE trước web

- [ ] **Deploy engine trước web** (route mới `GET /v1/thanso/so/{n}`, `GET /v1/tarot/la/{id}`, header `x-ngon-ngu`). Kiểm sau deploy:
      mở `https://hieuban.com/en/tarot` → lá của ngày hiện tiếng Anh; `/en/tarot/cards/the-fool` có "Pictorial Key"; `/en/numerology`
      nhập tên + ngày → bốn số tiếng Anh. Bản Việt `/tarot`, `/than-so` không đổi.
- [ ] **Search Console**: thêm sitemap `https://hieuban.com/sitemap-en.xml`; sau 2–4 tuần xem hiển thị / nhấp của `/en/*` theo nước
      (Mỹ, Anh, Úc, Canada, Singapore…) — cột mốc tuần 8 của `docs/KE-HOACH-QUOC-TE.md` mục 6.
- [ ] **Người bản xứ duyệt** chữ tiếng Anh (`engine/app/kb/data/en/*.json`, `_trang_thai: bien_tap`): ưu tiên 78 lá Tarot (câu sức khoẻ,
      tiền bạc) và chân dung 12 số. Duyệt xong đổi `_trang_thai` → `da_duyet` qua PR.
- [ ] (Quyết định) Có để AI **chuyển ngữ** các KB còn lại (Bát tự, Tử vi) bằng `scripts/chuyen_ngu.py` (cần khoá OpenRouter) rồi người
      bản xứ duyệt, hay tiếp tục ban biên tập viết tay như đợt này?
- [ ] Luật sư đọc `/en/privacy`, `/en/terms` (tóm tắt, bản ràng buộc là tiếng Việt) trước khi quảng bá ra thị trường tiếng Anh (mục 7
      kế hoạch quốc tế).

### 4ag. Đánh giá kiến trúc đa ngôn ngữ + giai đoạn 0 tuần 1 (QTE-2, 2026-11-08) — deploy ENGINE trước web

- [ ] **Đọc + quyết** `docs/DANH-GIA-KIEN-TRUC-DA-NGON-NGU.md` mục 4.3: lời bài đọc tiếng Anh dựng từ mã hộp + mẫu câu tiếng Anh
      (không dịch từng chuỗi Python, không để AI dịch lúc trả lời). Đồng ý thì tuần 3–4 em làm chương 1 Bát tự + Tử vi theo cách này.
- [ ] **Deploy engine trước web** (route mới `/v1/dia-ly/mui-gio`, `/v1/dia-ly/mui-gio/tai`, trường `mui_gio` ở lá số). Kiểm sau deploy:
      Render → Events "Deploy live"; mở `https://hieuban.com/tu-vi`, sửa hồ sơ → Nơi sinh "Sinh ở nước ngoài" → thấy hai ô **Nước** /
      **Thành phố**; chọn Hoa Kỳ → San Jose → dòng "Lúc sinh nơi đó dùng UTC−8…" hiện ra.
- [ ] (Quyết định) Migration **0034** thêm cột `ho_so.mui_gio text` (có `.down.sql`) để đồng bộ thành phố nơi sinh lên tài khoản —
      hiện chỉ lưu trên máy, tài khoản vẫn mang `utc_noi_sinh` cũ. Em viết khi anh gật.
- [ ] (5 phút) Người quen ở nước ngoài mở `/hom-nay` buổi tối giờ địa phương → thẻ ghi đúng ngày hôm đó (không nhảy sang ngày mai
      theo giờ Việt Nam). Các khối phụ của Hôm nay (hoàng lịch, quẻ ngày…) vẫn theo giờ Việt Nam — tuần 2.

### 4af. Mở rộng quốc tế (QTE-1, 2026-11-07) — kế hoạch `docs/KE-HOACH-QUOC-TE.md`

Giai đoạn 0 (tuần 1–2) người Việt ở nước ngoài → tiếng Anh `/en/` (tuần 3–8) → thu tiền quốc tế tháng 3 → phồn thể (nếu đạt mốc tuần 8).
- [ ] Nối Search Console + GA4 của hieuban.com vào NotFair (hiện NotFair chỉ nối site nha khoa), hoặc gửi CSV "Quốc gia" 3 tháng gần nhất — để xếp nước ưu tiên
- [ ] Cho phép `trends.google.com` trong cài đặt mạng môi trường, hoặc nối Google Ads Keyword Planner vào NotFair — để kiểm mốc từ khoá tuần 2 (≥ 20.000 lượt/tháng)
- [ ] **Tuần 1**: nộp hồ sơ cổng thanh toán quốc tế — kiểm Paddle / Lemon Squeezy có nhận doanh nghiệp Việt Nam + có cấm ngành "bói toán / chiêm tinh" không; dự phòng Polar / Dodo → PayPal → pháp nhân Singapore + Stripe
- [ ] Tìm 1 người bản xứ nói tiếng Anh am hiểu Bát tự / phong thuỷ để duyệt nội dung (ngân sách 300–500 USD/tháng)
- [ ] Luật sư xem Chính sách riêng tư + Điều khoản tiếng Anh **trước tuần 9** (trước khi bật thu tiền)
- [ ] (QT-0, 10 phút, tốn ít token) Thử máy chuyển ngữ: `cd engine && OPENROUTER_API_KEY=… PYTHONPATH=. python scripts/chuyen_ngu.py app/kb/data/tu_dien.json --mang bat_tu --thu 20` → xem `app/kb/data/en/tu_dien.json` + `…/en/tu_dien.loi.json`, gửi em nhận xét giọng văn; muốn đổi mô hình thì đặt `CHUYEN_NGU_MODEL`

### 4ae. Kinh Dịch V3 — trả lời theo việc + UI hỏi quẻ (KD-V3, 2026-11-08) — deploy ENGINE trước web

- [ ] **Deploy engine trước web** (route mới `/v1/kinhdich/hieu-cau`, trường `tra_loi` + hộp "Phía người kia" / "Điều cần gỡ trước"
  trong `doc_que`; web cũ bỏ qua trường mới, web mới gặp engine cũ thì dòng "tự nhận chủ đề" không hiện, chip vẫn chọn tay).
- [ ] (5 phút) Mở `/kinh-dich`, bấm câu gợi ý "Tôi có nên nhận lời làm quản lý không?" → câu nằm trong ô, chưa gửi; dòng
  "Câu hỏi dạng có nên · Bạn đang hỏi về Thăng tiến…" hiện sau ~1 giây; gửi → bài đọc có câu đầu nêu nghiêng + lý do riêng,
  nhãn "Lời hào làm chủ: …". Thử "Con tôi năm nay thi đại học có đậu không?" → chủ đề Thi cử, hộp "Phía con bạn".
- [ ] (Chuyên gia, dần dần) Duyệt 384 nhãn xu hướng hào trong `engine/app/kb/data/kinhdich_tra_loi.json` (`hao_xu_huong`,
  8 nhãn) và 108 câu lời khuôn — nháp ban biên tập; đổi nhãn không đổi mức / mã kiểm chứng cũ. Bảng đối chiếu + số đo:
  `docs/NANG-CAP-KINH-DICH-V3.md`.
- [ ] **Hướng C đã nối** (AI diễn đạt riêng phần trả lời quẻ, chỉ chạy khi engine có `OPENROUTER_API_KEY` — đã có cho Tử vi).
  Chọn mô hình: chạy `OPENROUTER_API_KEY=… PYTHONPATH=. .venv/bin/python engine/scripts/so_mo_hinh_kd.py` (12 câu × 3 quẻ,
  ~7 mô hình, vài phút, tốn ít token) → đặt env engine trên Render `KD_DIEN_DAT_MODEL=<mô hình thắng>` (gợi ý: Claude Haiku 4.5
  nếu qua kiểm ≥ 10/12; bảng cân nhắc ở `docs/NANG-CAP-KINH-DICH-V3.md` mục 5). Chưa đặt → dùng `OPENROUTER_MODEL` hiện có.
- [ ] (5 phút, sau deploy) Hỏi một câu ở `/kinh-dich` → dưới quẻ thấy đoạn lời liền mạch + dòng "Phần trả lời được diễn đạt tự
  động…"; không thấy nghĩa là engine chưa có khoá / mô hình trả bản không qua kiểm (bản mẫu — vẫn đúng).
### 4ad. Tarot bài đọc bám câu hỏi (TR-4, 2026-11-08) — deploy ENGINE trước web

- [ ] **Deploy engine trước web** (chương mới `cau_chuyen`, KB `viec_lv`; web cũ vẫn hiện chương mới như các chương khác).
- [ ] (5 phút) `/tarot` → Xem lại trải bài 3 lá "Tôi có nên thay đổi công việc mới không?" → ngay dưới "Câu trả lời" có chương mở sẵn **"Câu chuyện các lá kể"** (kể Quá khứ → Hiện tại → Sắp tới bằng nghĩa trong chuyện đổi việc, câu nối, Điểm tựa, Chỗ cần canh); chương "Việc nên làm trong 72 giờ" nói về công việc.
- [ ] (Chuyên gia, dần dần) Duyệt 624 câu `viec_lv` (việc 72 giờ theo lá × xuôi/ngược × lĩnh vực) + 9 câu nối `mau.cau_chuyen` trong `tarot_kb.json` — nháp ban biên tập.

### 4ac. Tarot trả lời đúng câu hỏi (TR-2, 2026-11-07) — deploy ENGINE trước web

- [ ] **Deploy engine trước web** (route mới `/v1/tarot/hieu-cau`, trải bài `hai_lua_chon`, trường `hieu_cau` trong bài đọc; web cũ bỏ qua trường mới).
- [ ] (5 phút) Mở `/tarot`, gõ lại "Tôi có nên thay đổi công việc mới không?" → thấy dòng "Mình hiểu đây là câu hỏi 'có nên'…", bấm "Dùng trải bài này" (Hai lựa chọn), rút bài → chương 1 "Câu trả lời cho câu hỏi của bạn". Lá ngược có nhãn NGƯỢC.
- [ ] (Chuyên gia, dần dần) Duyệt 78 dòng `nghieng` (lá nào nghiêng có / có điều kiện / chưa nên vội, xuôi và ngược) + 312 câu nghĩa ngược theo lĩnh vực trong `tarot_kb.json` — nháp ban biên tập, ba chỗ agent ghi cần xem đã xét lại theo Waite 1910 ở TR-4: 8 Cốc xuôi giữ có điều kiện, 4 Gậy ngược giữ tiến, Ác Quỷ ngược → có điều kiện.
- [x] (Quyết định) 4 ý tưởng tiếp ở `docs/NANG-CAP-TAROT.md` mục 8 — anh duyệt 07/11, đã làm ở TR-3 (mục 9).
- [ ] **TR-3 — deploy engine trước web** (route mới `/v1/tarot/the`, trải bài `khi_nao`, `dien_dat` ở `/v1/tarot/doc-bai`). Kiểm: `/tarot` gõ "Khi nào tôi có việc mới?" → gợi "Ba lá: Khi nào"; đọc bài có câu hỏi → bấm "Chia sẻ câu trả lời" → mở link thẻ. Diễn đạt AI chỉ chạy khi engine có `OPENROUTER_API_KEY` (đã có cho Tử vi) — đầu bài hiện dòng "Phần trả lời câu hỏi được diễn đạt tự động…".

### 4ab. Tarot (TR-1, 2026-11-07) — sau khi merge (deploy ENGINE trước web)

`/tarot`: nhấn giữ xáo (hạt giống từ nhịp tay, băm trên máy), tự rút từ quạt 78 lá, lật từng lá → bài đọc 7 chương ghép 4 trường phái (Waite · Golden Dawn/Thoth · Marseille · B.O.T.A.); 78 trang `/tarot/la-bai/{lá}`; lá của ngày. Đánh giá seed Drive + 3 phương án UI: `docs/NANG-CAP-TAROT.md`.
- [ ] **Deploy engine trước web** (route mới `/v1/tarot/*`, loại trang `la_bai`; web cũ không gọi gì mới). Kiểm: Render "Deploy live" rồi mở `https://hieuban.com/tarot`, rút thử một trải bài 3 lá.
- [ ] (5 phút) Rút thử trải bài Celtic Cross với một câu hỏi thật của anh; xem đường nối vàng/hổ phách trên bàn và chương "Nhịp thời gian" có đọc "gợi ý" (không ngày dự báo) không; bấm "Đúng với mình" vài hộp → phiếu về mã `ds.tarot.*` (qua 0017, không migration).
- [x] **Menu Huyền học**: anh chốt bỏ "64 quẻ Kinh Dịch" + "Thư viện kiến thức", thêm "Xem Tarot" (web + CMS mặc định đổi cùng lượt; migration Payload `tr_1_menu_tarot` tự sửa menu đã lưu ở CMS khi deploy CMS — dòng anh đã sửa tay thì giữ nguyên). Sau deploy CMS mở trang chủ, rê "Huyền học": thấy "Xem Tarot" là xong.
- [ ] Search Console → Kiểm tra URL `https://hieuban.com/tarot`, `https://hieuban.com/tarot/la-bai/thap`, `https://hieuban.com/tarot/la-bai` → Yêu cầu lập chỉ mục; Sitemaps gửi lại (`sitemap-cum-la-bai.xml` mới).
- [ ] (Quyết định) Bài đọc tarot hiện là bản mẫu tất định (như Nhân tướng). Muốn bật diễn đạt AI (như Tử vi / Bát tự qua `luan_giai_van`) thì báo em nối — cùng bộ kiểm `kiem_ai`, cùng hạn mức RL-1.
- [x] (TR-1b) Mở mạng sách: môi trường cloud `hieubanthan` (anh đã duyệt 2026-11-07) mở sacred-texts / archive.org / gutenberg / hermetic / wikisource / ctext → đã đối chiếu nguyên văn **Waite 1910** (78 lá) + **Book T** (52 lá, luật phẩm giá, decan); sửa 10 tên Book T, 7 lời Waite, luật phẩm giá. Chi tiết `docs/NANG-CAP-TAROT.md` mục 7.
- [x] (TR-1c) **Mathers 1888** — anh lưu 5/6 chương từ sacred-texts vào Drive "Tarot nguon" (2026-11-07); em đã trích 78 lá xuôi/ngược + biểu tượng 22 Key vào KB, test khoá nguyên văn. Chương Introduction thiếu không cần (lịch sử + mô tả bộ bài).
- [ ] (Chuyên gia, dần dần) Lớp Marseille (hướng nhìn nhân vật −1/0/+1), Thoth (Crowley 1944, không PD) và B.O.T.A. vẫn là tóm ý ban biên tập (`can_doi_chieu`); Papus 1896 + Case 1922 đã tải được, em trích tiếp ở đợt sau. Cần một người rành tarot duyệt hai lớp này.
- [ ] (Tuỳ chọn) Thẻ chia sẻ "Trải bài của tôi" (mã HMAC chỉ mang mã lá + trải bài, không câu hỏi) + ảnh `/og/tarot` — em làm khi anh duyệt (khâu MỜI, như thẻ Quẻ của tôi).

### 4aa. Chân dung tổng hợp (CD-1, 2026-11-06) — sau khi merge (deploy ENGINE trước web)

`/chan-dung`: Tử vi · Bát tự · Nhân tướng đặt cạnh nhau theo 6 mảng đời (ma trận + hộp "cùng thấy / nhìn khác nhau", mượn nguyên hộp từng môn). Thiết kế + 3 phương án: `docs/CHAN-DUNG-TONG-HOP.md`.
- [ ] **Deploy tự động**: merge vào `main` → Render dựng engine (route mới `/v1/chan-dung`), Vercel dựng web. Kiểm: Render → `hieubanthan-engine-sg` → Events thấy "Deploy live" TRƯỚC khi Vercel xong (web gọi route chưa có thì trang báo "Chưa tải được"); rồi mở `https://hieuban.com/chan-dung` với hồ sơ đủ giờ sinh.
- [ ] (5 phút) Đọc thử bài của chính anh: ma trận có đúng với mức ở hai bài Tử vi / Bát tự không (mức là chép lại, không tính mới); bấm "Đúng với mình" ở một hộp "Theo Tử vi" → phiếu về mã `ds.tong_quan…` của Tử vi.
- [ ] Menu Huyền học đã đủ 12 mục con — muốn `/chan-dung` vào menu thì chọn một mục nhường chỗ (CMS → Menu đầu trang); hiện vào từ hub `/huyen-hoc`, `/ban-than`, sổ trang, sitemap.
- [ ] Search Console → Kiểm tra URL `https://hieuban.com/chan-dung` → Yêu cầu lập chỉ mục.

**"Tải ảnh chân dung — hệ thống tự đo" (ANH-2) chạy ngay sau khi deploy, không cần biến môi trường, không AI:** ảnh không rời
máy, người dùng chấm 20 điểm, engine đo theo "tam đình ngũ nhãn". Việc của anh: (10 phút) mở `/nhan-tuong` trên điện thoại,
chọn một ảnh chụp thẳng của chính anh, chấm thử 20 điểm, xem gợi ý có hợp không; ngưỡng ở `engine/app/kb/data/nhan_tuong_kb.json`
mục `do_anh.nguong` (biên tập, cần người rành tướng pháp duyệt dần).

**Bật thêm "Cho máy AI xem" (ANH-1, tuỳ chọn) — anh đã có ý kiến luật sư, làm khi muốn gợi ý thêm sắc da, nếp, ánh mắt:** khối tải ảnh đã nằm sẵn đầu trang
`/nhan-tuong` ở trạng thái "đang chờ bật"; thoả thuận riêng (bản `am1`) hỏi người dùng ngay chỗ tải ảnh, máy chủ từ chối lượt thiếu đồng ý.
- [ ] Hỏi luật sư 3 điểm: hợp đồng xử lý dữ liệu với nhà cung cấp AI thị giác (qua OpenRouter → máy chủ ngoài VN), hồ sơ đánh giá tác động
  thêm mục sinh trắc (`docs/ho-so-dlcn/`), thông báo chuyển dữ liệu ra nước ngoài. Xong thì làm các bước dưới.
- [ ] (Tuỳ chọn, GĐ2) Duyệt dependency `@mediapipe/tasks-vision` nếu muốn đo điểm mốc ngay trên máy (ảnh không rời máy; cần mở CSP
  `'wasm-unsafe-eval'` + miền mô hình) — phương án A trong docs; chưa duyệt thì giữ C như hiện tại.

1. Render → dịch vụ `hieubanthan-engine-sg` → **Environment** → Add: `NHAN_TUONG_DOC_ANH` = `1`. `OPENROUTER_API_KEY` phải đã có ở cùng chỗ (đang dùng cho hỏi đáp AI); tuỳ chọn `DOC_ANH_MODEL` (mặc định `google/gemini-2.5-flash`, đổi model thị giác khác trên OpenRouter thì ghi tên vào đây).
2. **Save Changes** → Render tự deploy lại (1–3 phút). Không cần đụng Vercel.
3. Kiểm: mở `https://hieuban.com/api/nhan-tuong/cau-hinh` → `{"doc_anh":true}`; vào `/nhan-tuong` → trong Khảo sát hiện khối "Để máy gợi ý từ ảnh (thử nghiệm)" với ô đồng ý không tích sẵn.
4. Tắt: xoá biến hoặc đặt `0` → Save → khối tự ẩn. Hạn mức lượt đi chung RL-1 (`LLM_LUOT_*`); ảnh không ghi đĩa / không log.

### 4z. Nhân tướng học — mảng mới (NT-1, 2026-11-06) — sau khi merge (deploy ENGINE trước web)

Mảng thứ sáu: `/nhan-tuong` (tự soi gương 31 câu → bài đọc 8 chương, không ảnh) + cụm `/nhan-tuong/bo-vi` (25 trang). Thiết kế + 3 phương án UI: `docs/NANG-CAP-NHAN-TUONG.md`.
- [ ] **Deploy engine trước web** (route mới `/v1/nhan-tuong/*`, loại trang `bo_vi`; web cũ không gọi gì mới).
- [ ] (10 phút) Mở `/nhan-tuong` bằng điện thoại, soi gương trả lời thật 31 câu → đọc bài; bấm "Đúng với mình / Chưa đúng" vài hộp.
  Phiếu đi qua đúng bảng 0017 (mã `ds.nhantuong.*`), không cần migration mới.
- [ ] **CMS → Giao diện website → Menu đầu trang**: mục "Huyền học" thêm menu con `/nhan-tuong` "Nhân tướng học" ngay sau Phong thuỷ,
  bỏ "Từ điển thuật ngữ" khỏi menu này (giới hạn 12 mục con; từ điển vẫn ở chân trang, hub và mọi trang công cụ). Code mặc định đã
  đổi; CMS đang giữ menu riêng thì phải sửa tay. Chữ dùng chung → "Đồng bộ ngay" để có nhóm "Thanh mảng · Nhân tướng".
- [ ] **Quyết định**: có bật "máy gợi ý từ ảnh gương mặt" không? Mặc định TẮT (env engine `NHAN_TUONG_DOC_ANH=1` mới bật). Ảnh gương mặt là
  **dữ liệu sinh trắc** (Luật 91/2025) — em đã viết Chính sách riêng tư (mục `#anh-mat`, hiệu lực 06/11/2026) cho CẢ hai trạng thái;
  khuyên hỏi luật sư trước khi bật (hồ sơ đánh giá tác động `docs/ho-so-dlcn/` cần thêm mục dữ liệu sinh trắc).
- [ ] (Chuyên gia, dần dần) KB `nhan_tuong_kb.json` là nháp ban biên tập viết lại từ cổ thư công cộng (123 nét, 100 vị lưu niên, ngũ hình,
  khí sắc, nốt ruồi) — chưa đối chiếu nguyên bản khắc in (`can_doi_chieu`). Đọc duyệt dần qua Phòng duyệt / Kho tri thức.
- [ ] Search Console → Kiểm tra URL `https://hieuban.com/nhan-tuong` và `/nhan-tuong/bo-vi/an-duong` → Yêu cầu lập chỉ mục; Sitemaps gửi lại.

### 4y. 862 URL "Đã phát hiện – chưa lập chỉ mục" (audit 2026-11-05, `docs/AUDIT-INDEX-2026-11.md`)

Không có lỗi kỹ thuật — Google chưa tải các trang (xếp hàng). Q-I1 + Q-I2 em đã làm (đợi deploy). Việc của anh:
- [x] Thống kê thu thập dữ liệu (anh gửi 05/11: 673 ms trung bình, 98 % OK) · [x] xuất danh sách 862 URL (em đã phân loại, mục 5 báo cáo).
- [ ] **Sau khi deploy web**: Kiểm tra URL → `https://hieuban.com/tu-vi/tu-hoa/hoa-loc-cung-menh` → **Kiểm tra URL đang hoạt động** →
      Xem trang đã kiểm tra → HTML: phải thấy `<title>` và `rel="canonical"` (kiểm Q-I2). Thấy thiếu thì báo em, em hoàn tác ngay.
- [ ] Sau đó **Yêu cầu lập chỉ mục** ~10 hub/ngày theo danh sách mục 5 báo cáo (`/tu-vi/tu-hoa`, `/kinh-dich/que`, `/bat-tu/menh-theo-nam`…),
      không yêu cầu từng trang con. Sơ đồ trang web → gửi lại `sitemap.xml` + `sitemap-ngay.xml` (số URL ngày giảm 406 → ~97 là đúng).
- [ ] **Khoảng 19–26/11/2026 — xem lại Q-I3** (anh chốt 05/11: đợi 2–3 tuần sau Q-I1 + Q-I2). Gửi em 2 ảnh: Search Console →
      Cài đặt → Thống kê thu thập (thời gian phản hồi trung bình, số lượt/ngày) + danh sách "Đã phát hiện – chưa lập chỉ mục" xuất CSV.
      Em quyết theo số: phản hồi vẫn > ~500 ms **hoặc** trang kiến thức (nhóm A) chưa giảm rõ → làm Q-I3 (lưu sẵn HTML trang kiến
      thức, ~670 ms → < 200 ms). Đánh đổi khi làm: trang kiến thức dùng CSP danh sách tên miền thay khoá mỗi lượt — GTM, GA4,
      Meta Pixel vẫn chạy (em ghi sẵn tên miền Google + Meta), nhưng thẻ MỚI gắn qua GTM phải thêm tên miền vào `CSP_THEM_MIEN`
      mới chạy trên trang kiến thức; trang công cụ không đổi. Ngược lại số đã ổn → không làm, giữ CSP-2 như cũ.
- [ ] Sau 2–3 tuần: xuất lại danh sách "Đã phát hiện – chưa lập chỉ mục" gửi em (nhóm kiến thức phải giảm rõ); nếu có danh sách
      "Đã thu thập – hiện chưa lập chỉ mục" thì gửi luôn.

### 4x. Đợt 2 Tử vi + chính sách sức khoẻ mới (TV-ZW2 + SK-1, 2026-11-04) — sau khi merge

- [ ] **Deploy engine trước web** (`ENGINE_VERSION` 0.1.7 — sửa khoảng tuổi đồng hạn; trường mới `cung_sao_menh`, hộp sức khoẻ theo năm,
      cụm `/tu-vi/co-thu`). Web thiếu trường thì ẩn phần mới.
- [ ] (20 phút) Đọc thử lời sức khoẻ mới: mở `/tu-vi` và `/bat-tu` bằng hồ sơ của anh → chương Sức khoẻ, hộp "Năm nên chú ý sức khoẻ hơn";
      hỏi đáp thử "năm nào tôi cần để ý sức khoẻ?", "tôi có bị bệnh tim không?" — xem giọng có ổn không.
- [ ] (Quyết định) Trả lời 7 câu hỏi ở `docs/DE-XUAT-Y-TUVI-BO-SUNG.md` mục 9 (200 ý viết lại từ lời giảng hiện đại) — trả lời xong em mới nối vào sản phẩm.
- [ ] (Chuyên gia, dần dần) Đối chiếu 84 câu Cốt Tuỷ Phú với bản khắc / bản in (`docs/CO-THU-COT-TUY-PHU.md`), duyệt phiên âm + nghĩa.
- [x] (Quyết định nhỏ, KT-TT8: theo sách) Quân thần khánh hội: giữ "Tử Vi + 3/7 cát tinh" hay theo sách "phải đủ Tả Phù + Hữu Bật"? (`docs/DOI-CHIEU-ZIWEI-DOUSHU.md`)
- [ ] Search Console → Kiểm tra URL `https://hieuban.com/tu-vi/co-thu/cot-tuy-phu` → Yêu cầu lập chỉ mục.

### 4w. Học từ repo Tử vi ziwei-doushu (TV-ZW, 2026-11-04) — sau khi merge

- [ ] **Deploy engine trước web** (trường mới `tu_hoa_sao`, `dieu_kien_dat`, `trang_sao_cung`, tháng nhuận `ca_thang_sau`; web thiếu
      trường thì tự ẩn phần mới).
- [ ] (5 phút) Mở `/tu-vi` với hồ sơ của anh → bật lớp đại hạn / lưu niên, bấm một giai đoạn 10 năm, bấm tên sao trong chi tiết cung —
      xem chữ có dễ hiểu không. 13 cách cục mới là **nháp ban biên tập** — đọc lời ở khung "Cách cục" khi gặp.
- [ ] (Quyết định, khi tiện) Đọc mục 5 `docs/HOC-TU-ZIWEI-DOUSHU.md`: cụm "Cốt Tủy Phú" (cần nguyên văn từ bản in thật),
      "Cùng sao Mệnh x %" thay "người nổi tiếng", "Lá số người thân" lưu trên máy.

### 4v. Thanh mảng + breadcrumb + menu Huyền học (TM-1, 2026-11-03) — sau khi merge

- [ ] **CMS → Giao diện website → Menu đầu trang** (sau khi CMS deploy chạy migration `tm_1_menu_huyen_hoc`): mở menu con
      "Huyền học", kiểm thấy 3 mục mới (Sao ở từng cung Tử vi · 64 quẻ Kinh Dịch · Sinh năm nào mệnh gì). Nếu anh từng tự
      sửa chữ 3 mục cũ (Hướng xấu theo năm / Tuổi xông đất / Sao hạn theo tuổi) thì migration giữ nguyên — đổi tay ở đây.
- [ ] **CMS → Chữ dùng chung** (tuỳ chọn): bấm "Đồng bộ ngay" ở Trang website → xuất hiện các nhóm "Thanh mảng · Tử vi…";
      đổi nhãn thanh ở đây (để trống = chữ gốc). Đường dẫn không sửa được ở CMS — muốn thêm / bớt mục thì nhắn em.
- [ ] **Sau 4–6 tuần**: PostHog sự kiện `nav_bar_clicked` (tu = mảng, den = mục) — mục nào ít người bấm thì bỏ / đổi tên;
      Search Console cụm `/tu-vi/sao-o-cung`, `/kinh-dich/que`, `/bat-tu/menh-theo-nam` (lượt hiển thị trước ↔ sau). Sau
      60–90 ngày có số thì quyết làm mega-menu (phương án B, `docs/audit-2026-11/H-de-xuat-dieu-huong.md`) hay không.

### 4u. Kiểm toán SEO/GEO (AUD, 2026-11-03) — sau khi merge (deploy ENGINE trước web)

- [ ] **Deploy engine trước web** (route mới `/v1/phongthuy/cung-phi`, `/v1/lich/viec-thang-dem`); CMS deploy tự chạy
      migration dữ liệu `aud_q2_cung_phi` (mẫu cụm hướng hợp tuổi → trang cung phi).
- [ ] **Search Console (10 phút):** Sitemaps → gửi lại `sitemap.xml`; Kiểm tra URL → `https://hieuban.com/phong-thuy/huong-hop-tuoi/cung-kham-bac`
      và `https://hieuban.com/phong-thuy/huong-hop-tuoi` → "Yêu cầu lập chỉ mục". 46 URL `…/huong-hop-tuoi/tuoi-{năm}` đã 308
      về mục lục — Search Console sẽ báo "Trang có chuyển hướng", đó là đúng.
- [ ] **CMS (nếu có ghi đè chữ cho trang `…/huong-hop-tuoi/tuoi-{năm}`):** chép chữ cần giữ sang trang cung tương ứng
      (Trang website) — migration không tự gộp được vì nhiều năm dồn về một cung.
- [ ] **GA4 (5 phút, tuỳ chọn):** PostHog đã có `landing_viewed.den_tu = ai` + `ai = chatgpt|perplexity|gemini|copilot|claude`;
      GA4 tạo kênh "AI assistants" như mục D `docs/DE-XUAT-CHAT-LUONG-NOI-DUNG.md` nếu muốn xem cả ở GA4.
- [x] ~~Ngày 01/02/2027 — Q4 cửa sổ trang ngày~~ — thay bởi Q-I1 (05/11/2026): `NGAY_SAU` đã rút ngay 400 → 90 (mục 4y).
- [ ] **CMS → Mẫu cụm "Hướng hợp tuổi theo cung phi"** (sau migration `aud_q2_cung_phi`): nếu chữ khối có `{nam}` thì sửa —
      từ 6b (2026-11-04) web KHÔNG hiện khối còn biến lạ và CMS chặn xuất bản, nên khối đó đang bị ẩn tới khi sửa.
- [x] ~~Trả lời 6 câu hỏi ở `docs/AUDIT-SEO-GEO-2026-11.md` mục 6b~~ — anh giao em quyết, đã làm 2026-11-04 (xem mục 6b).
- [ ] **Search Console → Sơ đồ trang web** (một lần, không bắt buộc): thêm `sitemap-cum.xml` + `sitemap-ngay.xml`, bấm gửi lại
      `sitemap.xml`. Không cần khai báo lại sau mỗi lần sửa — robots.txt đã khai cả ba.
- [ ] **Thẩm định thật** 10 trang/tuần theo `scripts/tham_dinh.py hang-doi --gsc Trang.csv` — sổ thẩm định hiện 0 trang
      (máy không làm thay được; đòn bẩy E-E-A-T lớn nhất).

### 4w. Đợt 2026-11-02 (bảo mật thư viện · lời theo hoàn cảnh · EN-5/EN-6)

- [ ] **Deploy engine trước web** (Render dựng lại từ main; web cần trường `tinh_trang` + thần sát tham khảo của engine mới).
- [ ] Chạy migration **0033** (múi giờ nơi sinh vào hồ sơ tài khoản) — mục 4s; chưa chạy thì web vẫn chạy như cũ.
- [ ] GitHub → Security → Dependabot: sau khi merge, các cảnh báo zod / undici / happy-dom / fast-uri / esbuild / glob /
      minimatch / postcss-selector-parser tự đóng. Còn **deepmerge** (mức thấp, nằm trong Payload, chưa có bản vá) — để
      mở hoặc bấm "Dismiss → No bandwidth / tolerable risk".
- [ ] (Khi engine chạy ≥ 2 tiến trình / máy) tạo Redis Upstash miễn phí, đặt ở Render **`HAN_MUC_REDIS_URL`** (https) +
      **`HAN_MUC_REDIS_TOKEN`** + **`HAN_MUC_MUOI`** (chuỗi ngẫu nhiên ≥ 16 ký tự, giữ bí mật) để hạn mức lượt AI đếm
      chung. Một tiến trình như hiện nay thì chưa cần. Khi bật: thêm nhà cung cấp Redis vào Chính sách quyền riêng tư
      (nhận mã băm IP đổi theo ngày, không nhận IP).

### 4t. KHẨN — Vercel tạm dừng cả tài khoản (2026-11-02): hieuban.com + cms.hieuban.com đều tắt

Trang báo "This deployment is temporarily paused" = Vercel trả `402 Payment required · DEPLOYMENT_DISABLED` cho CẢ web lẫn
CMS: tài khoản gói Hobby (miễn phí) đã vượt hạn mức tháng. Gói Hobby không tính thêm tiền mà **tạm dừng mọi deploy, và
không tự mở lại** cho tới khi anh xử lý. Nguyên nhân phía code em đã tìm ra và sửa (mục SỰ CỐ-VERCEL trong CLAUDE.md):
mỗi lượt xem trang sinh 40–100 lượt chạy hàm vì Next.js tải trước mọi link → nay còn 1–2.

- [ ] **Xem chỉ số nào vượt**: vercel.com → chọn team → tab **Usage** → chụp màn hình gửi em (thường là Function
      Invocations / Active CPU / Fast Origin Transfer / Edge Requests). Em đối chiếu với con số đo được.
- [x] **Mở lại site** — anh đã nâng lên Pro (2026-11-02), site chạy lại. Chọn một:
  - **(Nên chọn) Nâng lên Pro** (Settings → Billing → Upgrade; khoảng 20 USD/tháng mỗi thành viên, giá xem trên trang Vercel lúc
    nâng). Site mở lại ngay. Gói Hobby theo điều khoản Vercel chỉ cho dùng **cá nhân, phi thương mại** — hieuban.com có
    bán Sao / thanh toán payOS nên thuộc diện phải dùng Pro (cũng đúng lộ trình GĐ2 trong CLAUDE.md).
  - Giữ Hobby: gửi yêu cầu Vercel Support xin mở lại (họ có thể mở, nhưng có thể từ chối vì site thương mại).
- [ ] **Sau khi mở lại**: merge PR sửa lỗi (nếu chưa) để bản mới deploy; 2–3 ngày sau xem lại tab Usage — đường biểu đồ
      Function Invocations phải giảm mạnh.
- [ ] Nếu lên Pro: Settings → Billing → **Spend Management** — đặt mức báo động (email) thay vì mức "tạm dừng" quá
      thấp, kẻo site lại tắt khi có đợt khách đông.

### 4s. Sau EN-4 … EN-6 nâng cấp engine (2026-11-01)

- [ ] **Chọn mô hình AI diễn đạt mới** (mặc định hiện cũ) rồi **chạy lại bộ 55 câu AI thật** theo
      `docs/CHAY-55-CAU-AI-THAT.md` — cần khoá OpenRouter thật, môi trường cloud của em không có (EN-4).
- [ ] **Deploy engine trước web** cho đợt này: `ENGINE_VERSION` 0.1.6 (lá số của người sinh miền Nam 01/04/1947–01/07/1955,
      người sinh 23:xx ngày cuối tháng âm / nửa sau tháng nhuận / đêm giao thừa có thể đổi so với trước — đúng quy tắc
      đã chốt, không đổi phái).
- [ ] **Chạy migration 0033** (`supabase/migrations/0033_ho_so_utc_noi_sinh.sql`, Supabase → SQL Editor, sau 0007; 2 phút)
      để múi giờ nơi sinh (người sinh ở nước ngoài) đi theo tài khoản sang máy khác (EN-6 BI-3). Chưa chạy thì web vẫn như
      cũ: múi giờ chỉ lưu trên máy. Kiểm: `/quan-tri` thẻ "Migration Supabase" hoặc `supabase/kiem_thu/da_chay_chua.sql`.
      Rollback: `0033_ho_so_utc_noi_sinh.down.sql`.
- [ ] (Khi tiện, 5 phút) **Đọc lại 2 quyết định em đã chốt thay anh** (`docs/QUYET-DINH-EN5-EN6.md`): thần sát Học Đường /
      Thiên La Địa Võng / Kim Thần theo *Tam Mệnh Thông Hội*, chỉ tham khảo, không đổi mức (EN-5.3); tháng đại lợi / tiểu
      lợi theo tuổi cô dâu chỉ là nhãn tập quán vì chính *Hiệp Kỷ Biện Phương Thư* đã bác thuyết này (EN-5.1). Muốn đổi
      phái hay muốn tháng đại lợi được xếp ngày lên trước → báo em.
- [ ] **Deploy engine trước web** cho đợt 2026-11-02 (trường mới `than_sat_tham_khao`, `thang_gia_thu`; web cũ bỏ qua).

### 4r. Bản đồ vệ tinh để đo hướng nhà trên máy tính (DH-PC2, 2026-10-27, `docs/DO-HUONG-MAY-TINH.md`)

- [ ] console.cloud.google.com → tạo dự án (vd `hieuban-maps`) → **Billing**: gắn thẻ (Google bắt buộc, có hạn mức miễn phí
  hằng tháng — xem docs).
- [ ] APIs & Services → **Enable APIs**: bật **Maps JavaScript API** và **Geocoding API** (ô tìm địa chỉ).
- [ ] APIs & Services → Credentials → **Create credentials → API key** → Edit:
  - Application restrictions: **Websites** → thêm `https://hieuban.com/*` và `https://www.hieuban.com/*`.
  - API restrictions: chỉ chọn Maps JavaScript API + Geocoding API → Save.
- [ ] (Khuyên) Quotas: Maps JavaScript API → "Map loads per day" đặt ~300; Billing → **Budgets & alerts** ngân sách
  100.000 ₫/tháng có cảnh báo email — tránh hoá đơn bất ngờ.
- [ ] Vercel (dự án **web**) → Environment Variables → Production: **`NEXT_PUBLIC_GOOGLE_MAPS_KEY`** = khoá vừa tạo →
  **Redeploy** (biến `NEXT_PUBLIC_` chỉ vào trang khi build lại). Kiểm: `/phong-thuy` → khung Đo hướng nhà có nút
  "Chọn trên ảnh vệ tinh" → bấm → thấy ảnh vệ tinh, bấm mái nhà + mặt đường → hiện hướng.
- Khoá này lộ ra trình duyệt là bình thường (Google thiết kế vậy) — an toàn nhờ giới hạn tên miền ở bước 3.


### DN-1 — đăng nhập: tắt số điện thoại, thêm Facebook / Apple (2026-11-17) — hướng dẫn đủ ở `docs/DANG-NHAP.md`
- [ ] Supabase → Authentication → Providers → **Phone** → tắt (nút trên web đã ẩn, nhưng phải tắt ở đây mới hết rủi ro tốn tiền SMS).
- [ ] Facebook Login (miễn phí): tạo app ở developers.facebook.com → dán App ID + Secret vào Supabase → Vercel env
  `NEXT_PUBLIC_DANG_NHAP` = `google,facebook` → Redeploy.
- [ ] **Zalo** (miễn phí, DN-2): tạo app ở developers.zalo.me, Callback `https://hieuban.com/auth/zalo/callback` → Vercel env
  `ZALO_APP_ID`, `ZALO_APP_SECRET`, thêm `zalo` vào `NEXT_PUBLIC_DANG_NHAP` → Redeploy (`docs/DANG-NHAP.md` mục 5).
- [ ] **Google không lộ supabase.co** (DN-3): Google Cloud → OAuth client đang dùng cho Supabase → thêm redirect
  `https://hieuban.com/auth/google/callback` + origin `https://hieuban.com`; Branding: tên "Hiểu Bản Thân", logo, trang chủ,
  chính sách, điều khoản; Vercel env `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (cùng cặp trong Supabase) → Redeploy
  (`docs/DANG-NHAP.md` mục 6).
- [ ] (Để sau) Apple: Apple Developer Program 99 USD/năm → Services ID + khoá `.p8` → Supabase → thêm `apple` vào env;
  khoá JWT của Apple hết hạn 6 tháng một lần.

## UD-1 (2026-11-17) — ưu đãi có hạn + quyền chủ sở hữu

- [ ] **Cấp quyền chủ sở hữu cho tài khoản của anh** (nếu chưa): đăng nhập hieuban.com bằng email đó một lần, rồi Supabase → SQL Editor chạy
  `insert into vai_tro_quan_tri (user_id, vai_tro) select id, 'chu_so_huu' from auth.users where email = '<email của anh>' on conflict (user_id) do update set vai_tro = 'chu_so_huu';`
  Sau đó vào `/quan-tri`, quét mã QR bật mã xác thực 2 bước. Từ lúc này: mọi Luận giải toàn bộ mở sẵn cho anh (không trừ Sao);
  `/quan-tri/nguoi-dung` → "Ví của tôi" để tự cộng Sao, hoặc gõ email người khác để cộng cho họ (mỗi bút toán ±1000, có lý do).
- [ ] **Chạy đợt ưu đãi đầu tiên** (sau khi đã bật thu Sao ở mục GIA-99): `/quan-tri/cai-dat` → nhóm "Ưu đãi có hạn" → điền mức giảm,
  hạn chót (dạng 2026-11-30), số suất + mã đợt (nếu muốn "còn N suất"), bật công tắc sau cùng. Bảng hướng dẫn: `docs/UU-DAI-CO-HAN.md` mục 2.
- [ ] (Nên) Hỏi luật sư về thủ tục khuyến mại giảm giá (NĐ 81/2018) cùng lượt với `docs/PHAP-LY-2026.md`.

## Bảng tổng việc còn lại (rà 27/10/2026)

Đã bật tài khoản + thu tiền (hội viên, nạp Sao, hỏi chuyên gia) → mấy việc trước đây "để sau" giờ thành **gấp**. Chi tiết
từng việc ở mục ghi trong ngoặc.

**P0 — làm ngay (đang thu tiền thật):**
1. **Vercel Pro** cho dự án web — gói Hobby cấm dùng thương mại (WP12, mục WP-GĐ2).
2. **Sao lưu Supabase**: lên Supabase Pro (sao lưu tự động hằng ngày) — ví Sao / đơn nạp / hội viên không có bản nào khác (mục D2). Trong lúc chờ: đặt 2 secret cho workflow sao lưu mã hoá hằng tuần (mục 4q, 5 phút).
3. **Danh nghĩa vận hành + MST + địa chỉ** (hộ kinh doanh / công ty) → đặt `THONG_TIN_MA_SO`, `THONG_TIN_DIA_CHI` (mục E, TT-a).
4. **Hộp thư `contact@hieuban.com`** — đang in trên chân trang và trang pháp lý (mục E).
5. **Luật sư rà**: 3 trang pháp lý, điều khoản Sao + hoàn tiền + hội viên, chuyển dữ liệu ra nước ngoài, `docs/ho-so-dlcn/`
   (mục E, TT-d, WP6, WP11, `docs/PHAP-LY-2026.md`).
6. **Bảo mật đăng nhập**: Supabase Auth → Rate Limits + CAPTCHA (SEC-2 bước 7) · Security Advisor (SEC-2 bước 3) ·
   xác thực 2 bước CMS rồi `CMS_BAT_BUOC_MFA=1` (SEC-2 bước 4) · GitHub bật Dependabot/secret scanning (SEC-2 bước 6).

**P1 — vận hành và đo (trong tuần):**
7. UptimeRobot 2 monitor + kiểm Render Singapore Starter, `/health` có `"khoa_engine": true` (mục D2, 4b, 5b).
8. Sentry DSN cho web + engine (mục D2) — đang thu tiền thì cần thấy lỗi ngay.
9. `/quan-tri/hoc` → bấm **"Dựng kho vectơ"** một lần (mục LG-ĐS).
10. Search Console: gửi `sitemap-ngay.xml`, `sitemap-cum.xml`; yêu cầu lập chỉ mục trang Tết 2027; Bing Webmaster (mục 4h–4k).
11. Số liệu cho quản trị: Search Console + GA4 (Q7) · khoá OpenRouter cho bộ 55 câu (D1).
12. Vercel → Spend Management đặt trần chi tiêu (SEC-2 bước 9).
13. **Khoá Google Maps** cho "Chọn trên ảnh vệ tinh" ở Đo hướng nhà (mục 4r, 10 phút) — chưa đặt thì nút tự ẩn.
13b. **Menu "Năm 2027" + lập chỉ mục trang năm, Tử vi theo tuổi** trước ~10/11/2026 (mục 4s, 15 phút).

**P2 — nội dung và chuyên môn (anh là chủ biên):**
13. CMS: đọc + xuất bản 3 bài khởi tạo (4n) · nhập + chuẩn hoá bài NotFair rồi xuất bản (4e, BLOG7).
14. Hồ sơ chuyên gia M1–M3 (tiểu sử, ảnh, link mạng xã hội → `MXH_*`, `CHUYEN_GIA_SAME_AS_DUC_LUAN`) · duyệt kho theo cụm M4, góc nhìn M6.
15. Người rành Tử Bình duyệt bảng hỷ/kỵ Bát tự (`docs/DUYET-HY-KY-BAT-TU.md`).
16. Thử chiến dịch mời đầu tiên ở `/quan-tri/cai-dat` (Q10).

**P3 — quyết định chờ anh:** mở `Google-Extended` hay giữ chặn · dịch vụ tạo ảnh AI cho trang trụ · Mệnh vô chính diệu
gặp Tuần/Triệt (mục LG-ĐS) · ý tưởng mục 7 `docs/DANH-GIA-KIEN-TRUC-PHONG-THUY-DRIVE.md` · VNPay/OnePay nhận thẻ quốc tế (TT-c) ·
ủng hộ crypto (TT-f) · tuyển 3–5 chuyên gia mảng (M5).

**P4 — thử trên máy thật (mỗi việc 5 phút):** la bàn đo hướng (D3) · thông báo đẩy Android / iPhone + cài app (WP4, WP5,
WP9, WP10) · lật lá bài đầu ngày trên iPhone (Hôm nay) · luồng mua hội viên + nâng hạng bằng thẻ thật số tiền nhỏ rồi hoàn.

## Anh đã chốt (2026-10-08)

- **Mở web công khai luôn**: vào `hieuban.com` là dùng được, không còn hỏi tên + mật khẩu. Đã gỡ hẳn lớp mật khẩu
  staging khỏi code (PR "mở công khai"). Sau khi merge và Vercel deploy xong là có hiệu lực.
- **Bỏ giai đoạn người dùng thử (Gate 0)**: không tuyển 20–50 người thử riêng; đo trực tiếp người dùng thật bằng PostHog.
- **Chưa bật đăng nhập tài khoản**: hồ sơ lưu trên máy người dùng (vẫn dùng đủ 5 mảng). Nút đăng nhập tự ẩn khi chưa có
  khoá Supabase trên Vercel, trang Tài khoản ghi "đang được chuẩn bị". Vì vậy **không cần làm** A3 phần Supabase/Google,
  A4, B3 và phần khoá Supabase của B4. Hướng dẫn được giữ ở mục F để khi nào cần thì bật.

## Thứ tự nên làm

1. [x] Tên miền `hieuban.com` trỏ về Vercel (A1, A2)
2. [x] Chạy migration 0001–0009 (B1, B2)
3. [x] Ba biến môi trường bắt buộc (mục G) — anh báo xong 2026-10-08
4. [x] Merge PR "mở công khai" (#50) + giới hạn lượt AI (#51)
4b. [ ] **Bảo mật (SEC-1, 1 phút):** sau khi PR SEC-1 deploy, mở `https://hieubanthan-engine-sg.onrender.com/health` →
   phải thấy `"khoa_engine": true`. Nếu `false` → Render → Environment → thêm `ENGINE_API_KEY` (giống Vercel) → Save.
   Báo cáo đầy đủ + việc còn mở: `docs/BAO-MAT.md`.
4c. [ ] **Khi web vượt ~100.000 người dùng/tháng** (xem GA4): Vercel → Environment Variables → thêm
   `NEXT_PUBLIC_HOI_DONG_Y_COOKIE=1` → Redeploy — hộp hỏi đồng ý cookie hiện lại khi mở trang (quyết định 2026-10-09).
4g. [x] **Tầng HỌC thần số (TS-V3, 2026-10-20):** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* sau khi merge PR, Supabase → SQL Editor → chạy
   `supabase/migrations/0016_thanso_hoc.sql` (rollback: `0016_thanso_hoc.down.sql`). Chưa chạy thì góp ý "đúng / chưa
   đúng" vẫn hiện nhưng không lưu; xem kết quả ở `/quan-tri/hoc`. Cron xoá dữ liệu hết hạn (`/api/cron/don-du-lieu-hoc`,
   3:41 sáng UTC) dùng chung `CRON_SECRET` với cron đối soát — đã có thì không cần làm gì. Đọc kỹ quy tắc riêng tư mới ở CLAUDE.md (mục Quy tắc
   code) — nhờ luật sư rà cùng chính sách quyền riêng tư (mục E).
4h. [x] **Kiểm chứng "Xem lá số 2 người" (HN-2N, 2026-10-22):** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* sau khi merge PR, Supabase → SQL Editor → chạy
   `supabase/migrations/0021_kiem_chung_hai_nguoi.sql` (SAU 0017; rollback: `0021_kiem_chung_hai_nguoi.down.sql` — xoá
   phiếu loại hai người). Kiểm bằng `supabase/kiem_thu/da_chay_chua.sql` (dòng 0021 = true). Chưa chạy thì nút "Đúng với
   mình / Chưa đúng" dưới hộp điểm 2 người vẫn hiện, PostHog vẫn đếm, nhưng máy chủ không lưu phiếu (Sentry báo một lần
   `kiem_chung_tu_choi` — đó là dấu hiệu chưa chạy). Nếu chưa chạy 0018 (`hồ sơ nhà + nhắc việc`) thì chạy 0018 trước.
4d. [ ] **NotFair blog (/blog):** Vercel → Settings → Environment Variables → thêm `NOTFAIR_SEO_API_KEY` = khoá `nfbl_…`
   (Production + Preview, **không** thêm tiền tố `NEXT_PUBLIC_`) → Redeploy. Rồi mở `https://hieuban.com/blog` và một bài
   `/blog/{slug}`: thấy ảnh bìa, mục lục bấm được, bảng cuộn ngang trên điện thoại. Chưa đặt khoá thì /blog chỉ hiện "Chưa có bài viết".
   Khoá đã lộ trong khung chat → nên tạo khoá mới trong NotFair (Integrations → Next.js) rồi dùng khoá mới.
4e. [ ] **Sửa bài NotFair trong CMS (BLOG-3 / BLOG-3b, 2026-10-24):** KHÔNG cần đặt `NOTFAIR_SEO_API_KEY` cho dự án CMS nữa —
   CMS đọc bài qua hieuban.com bằng `CMS_WEBHOOK_SECRET` + `WEB_URL` (đã có). Sau khi PR merge + **deploy web trước, CMS
   sau**: vào CMS → Bài viết → "Bài trao đổi NotFair — nhập vào CMS để sửa" → **Nhập tất cả** (hoặc từng bài) → mở bài → sửa
   chữ, ảnh → Xuất bản. Giữ nguyên link của đối tác + dòng ghi nguồn cuối bài. Nếu bảng vẫn trống: kiểm `CMS_WEBHOOK_SECRET`
   hai dự án (web + CMS) có giống nhau không.
4f. [x] **Audit AIO/SEO — anh đã quyết 7 mục (2026-10-21, SEO-K)**. Còn chờ anh: ngày cập nhật thật cho kho (`CAP_NHAT`),
   slug NotFair có dấu, `/ung-ho` có index không (bảng đầu `docs/AUDIT-AIO-SEO-2026-10.md`). `GoogleOther`: em đã chặn
   (2026-10-22, không ảnh hưởng Google Search — lý do ở audit). Đề xuất SEO tiếp theo chờ anh chọn: audit mục "SEO-L".
4h. [ ] **Sau khi merge SEO-K (15 phút) — làm theo thứ tự:**
   - **(1) Engine (Render) lên bản mới.** Merge vào `main` thì Render và Vercel **tự** deploy cùng lúc, anh không phải bấm
     theo thứ tự. Chỉ cần kiểm: Render → dịch vụ `hieubanthan-engine-sg` → **Events** → dòng mới nhất "Deploy live" có
     commit SEO-K (thường 5–10 phút). Nếu sau 15 phút vẫn "Build failed"/"Deploy failed" → bấm **Manual Deploy → Deploy
     latest commit**, rồi báo em log. Trong vài phút web lên trước engine, 46 trang tuổi hợp hướng trả 404 tạm — web
     KHÔNG lưu cache lỗi (chỉ cache phản hồi 200), engine lên là trang tự hết lỗi, không cần redeploy web.
     Kiểm nhanh: mở `https://hieuban.com/phong-thuy/huong-hop-tuoi/tuoi-1990` → thấy "Nam mệnh Khảm, nữ mệnh Cấn" là xong;
     mở `https://hieuban.com/phong-thuy/huong-hop-tuoi/tuoi-1990-nam` → tự chuyển về trang trên.
   - **(2) CMS: xem log migration.** Vercel → dự án **CMS** (cms.hieuban.com) → **Deployments** → bản Production mới nhất
     (Ready) → **Build Logs** → ô tìm kiếm gõ `SEO-K`. Có 3 khả năng:
     không thấy dòng nào = anh chưa sửa trang tuổi nào trong CMS, **xong**;
     `SEO-K tuổi nam: đổi N` = N trang đã tự chuyển sang trang gộp, **xong**;
     `TRÙNG đích bỏ qua: /phong-thuy/huong-hop-tuoi/tuoi-1990-nu` = năm 1990 anh sửa riêng cả nam lẫn nữ → em giữ bản
     nam; vào CMS → **Trang website** → mở `…/tuoi-1990` → chép phần chữ cần giữ từ bản `…/tuoi-1990-nu` sang → Xuất bản
     → xoá bản `-nu`. Build CMS báo đỏ ở bước `payload migrate` → gửi em ảnh log.
   - **(3) Search Console** → Sơ đồ trang web → ô "Thêm sơ đồ trang web mới" gõ `sitemap-ngay.xml` → Gửi.
   - **(4) Đo tốc độ (TTFB) — không cần cài gì:** GitHub → repo `hieubanthan` → tab **Actions** → bên trái chọn
     **"Kiểm tra SEO"** → nút **Run workflow** (để nguyên `https://hieuban.com`) → Run. Chờ 15–30 phút (quét ~950 trang)
     → bấm vào lượt chạy → mục **Summary** có dòng `TTFB (… trang): p50 … ms · p90 … ms` → chụp/chép gửi em.
     (Lượt chạy báo đỏ nghĩa là bộ rà tìm thấy LỖI SEO — danh sách nằm ngay dưới, gửi em luôn.) Máy GitHub đặt ở Mỹ nên
     số cao hơn người dùng Việt Nam thấy ~150–250 ms; em tính phần đó khi đề xuất.
4j. [ ] **Sau khi merge SEO-L (5 phút):** Search Console → **Kiểm tra URL** → dán lần lượt `https://hieuban.com/tuoi-xong-dat/2027`,
   `https://hieuban.com/xem-tuoi-lam-nha/2027`, `https://hieuban.com/xem-ngay-tot/cuoi-hoi-thang-12-2026` → **Yêu cầu lập chỉ mục**
   (đẩy nhanh trang mùa Tết). IndexNow giờ tự chạy mỗi sáng 06:13 — không cần làm gì.
4k. [ ] **Sau khi merge SEO-M (10 phút):**
   - **Search Console** → Sơ đồ trang web → gửi `sitemap-cum.xml` (một lần; Google tự đọc 16 sitemap con). Từ đó mục
     "Trang" lọc theo từng sitemap = biết cụm nào đã/chưa lập chỉ mục. **90 ngày sau**: cụm nào không có lượt hiển thị →
     báo em gộp hoặc tạm noindex.
   - **Search Console** → Cài đặt → bật **"Search generative AI"** (báo cáo trang được AI trích) nếu tài khoản có.
   - **Bing Webmaster Tools** → Sitemaps → gửi `sitemap.xml`, `sitemap-ngay.xml`, `sitemap-cum.xml` (Bing là nguồn tìm
     trang của ChatGPT). Xem thêm mục AI Performance của Bing nếu có.
   - **Phòng duyệt / đọc nhanh**: 205 trang kiến thức có thêm 500–980 chữ (nháp ban biên tập, ghi nguồn sách). Ưu tiên
     đọc đoạn "Sách xưa nói gì" ở thập thần / nhật chủ / tứ hoá — trích dẫn cổ thư cần người đối chiếu.
   - **Ảnh AI cho trang trụ** (anh chọn "cả hai"): cần một dịch vụ tạo ảnh có khoá API (vd qua OpenRouter đang dùng) —
     báo em dịch vụ + đặt khoá vào env thì em làm; hiện mọi trang đã có ảnh tóm tắt vẽ bằng code (có QR).
   - **Quyết định còn chờ** (audit SEO-M): mở bot `Google-Extended` (Gemini app trích được site, đổi lại cho phép dùng
     huấn luyện — lệch BM-2) hay giữ chặn.
4s. [ ] **Menu "Năm 2027" + trang năm + "Thời gian tới" + Tử vi theo tuổi (NAM-1/2/3, 2026-10-30 → 11-01, 15 phút, sau khi merge — deploy ENGINE trước web):**
   (1) Nếu anh **đã từng lưu Menu đầu trang trong CMS** (Giao diện website → Menu đầu trang): bản CMS thắng menu mặc định
   trong code, nên phải tự sửa theo `MENU_DAU_MAC_DINH` trong `cms/src/globals/MenuDauTrang.ts`: thêm mục cha **"Năm {nam}"**
   → `/nam/{nam}` (biểu tượng Lịch, hiện ở tab dưới) + 12 menu con; **Hợp đôi** thêm 3 menu con; **Huyền học** thêm "Hướng nhà
   hợp tuổi", "Dấu hiệu trong nhà", "Từ điển thuật ngữ". Gõ nguyên chữ `{nam}` — web tự thay bằng 2027 (từ ~tháng 10/2027
   tự thành 2028). Chưa từng lưu menu thì không cần làm gì. Tương tự **Điều hướng chân trang** (cột Huyền học + 8 link lịch &
   tuổi, cột Về chúng tôi + "Đội ngũ biên soạn") nếu anh đã lưu chân trang trong CMS.
   (2) Search Console → **Kiểm tra URL** → yêu cầu lập chỉ mục `https://hieuban.com/nam/2027`, `/nam/2027/tuoi-1990` (một
   trang mẫu), `/nam/2027/sinh-con`, `/nam/2027/cuoi-hoi`, `/thoi-gian-toi`; gửi lại `sitemap.xml` (thêm ~92 trang tuổi +
   ~70 trang ngày tốt theo việc). Nên làm trước ~10/11 (người Việt bắt đầu tìm Tết ~3 tháng trước).
   (3) Mở `/thoi-gian-toi` trên điện thoại với hồ sơ có giờ sinh: đọc 4 chương. Khi bật thu Sao (`luan_giai.thu_sao`), chương
   1 (3 tháng + tóm tắt năm) vẫn miễn phí, 3 chương sau mở bằng 29 Sao — báo cáo này dùng **công tắc chung**, không có công tắc riêng.
4r. [ ] **Sau khi merge HH-1 "Huyền học" (5 phút, 2026-10-27):** CMS deploy tự chạy migration đổi `/kham-pha` → `/huyen-hoc`
   (Trang website, menu, chân trang). Rồi: (1) mở https://hieuban.com/kham-pha → phải tự chuyển sang `/huyen-hoc`;
   (2) CMS → **Trang website** → `/huyen-hoc`: nếu trước đây anh có ghi đè tiêu đề SEO / H1 kiểu "Khám phá…" thì xoá ô đó
   để dùng chữ mới; (3) Search Console → **Kiểm tra URL** → `https://hieuban.com/huyen-hoc` → **Yêu cầu lập chỉ mục**.
4n. [ ] **Bài khởi tạo + Lối đi tiếp (BLOG-6 / CTA-2b, 2026-10-26):** sau khi merge, CMS deploy tự chạy migration → vào CMS
   → **Bài viết**: 3 bài nháp "Gửi duyệt" (gieo quẻ 3 đồng xu, Bát tự là gì, hướng nhà hợp tuổi). Đọc kỹ, thêm trải nghiệm thật
   của anh, bấm thử các link nguồn ngoài, rồi **Xuất bản**. Nếu bài có đoạn "[Ảnh chưa nhập…" (kho ảnh lỗi) → tải ảnh trong
   `cms/src/bai-khoi-tao/anh/` hoặc dùng phiếu nhập em gửi. **Giao diện website → Lối đi tiếp cuối trang**: xem/sửa thẻ bù
   theo mảng; để "Tự xếp theo lượt bấm" TẮT tới khi `/quan-tri/tang-truong` có ≥ 3 thẻ đủ mẫu trong cùng nhóm.
4m. [x] **Sao viral SAO-V (2026-10-25) — chạy migration 0025** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (sau 0024): Supabase → SQL Editor → dán toàn bộ
   `supabase/migrations/0025_sao_viral.sql` → Run (rollback: `0025_sao_viral.down.sql`). Kiểm bằng
   `supabase/kiem_thu/da_chay_chua.sql` (dòng 0025 = true). Sửa luôn lỗi số dư: Sao mua không bao giờ hết hạn, tiêu Sao
   luôn trừ Sao tặng trước. Sau đó vào `/quan-tri/cai-dat` bật từng phần khi muốn chạy: **Hoa hồng nạp Sao**
   (`sao.hoa_hong.bat`, mặc định 20% đơn nạp đầu), **Chuỗi ngày ghé**, **Tặng một chương**, và **Thu Sao riêng:
   Bản đồ con số** (chạy thử thu Sao một mảng trước). Tất cả mặc định TẮT. Cần tài khoản (Supabase Auth) đã bật trên web
   thì các phần này mới chạy.
4n. [x] **Chống gian lận SAO-GL (2026-10-26) — chạy migration 0026** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (SAU 0025): Supabase → SQL Editor → dán toàn bộ
   `supabase/migrations/0026_chong_gian_lan.sql` → Run (rollback: `0026_chong_gian_lan.down.sql`). Kiểm bằng
   `supabase/kiem_thu/da_chay_chua.sql` (dòng 0026 = true). **Chạy 0026 TRƯỚC khi bật hoa hồng.** Mặc định bật: một máy
   nhận lời mời cho ≥ 3 tài khoản / 30 ngày, hoặc người mời và người được mời cùng máy → người mời không được thưởng /
   hoa hồng, ghi cờ ở `/quan-tri/doanh-thu` → "Cờ gian lận lời mời". Gia đình dùng chung một máy → tăng ngưỡng ở
   `/quan-tri/cai-dat`. Cần `SAO_KHOA_SECRET` (đã có cho SAO-2) để tính mã băm thiết bị.
4o. [x] **Nạp đầu SAO-ND (2026-10-26) — chạy migration 0027** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (SAU 0026): Supabase → SQL Editor → dán toàn bộ
   `supabase/migrations/0027_nap_dau.sql` → Run (rollback: `0027_nap_dau.down.sql`). Kiểm bằng `da_chay_chua.sql` (dòng
   0027 = true). Rồi bật ở `/quan-tri/cai-dat` nhóm "Nạp Sao": gói Khởi đầu 19.000 ₫ / 19 Sao — cùng 10 Sao chào mừng vừa đủ 1 báo cáo 29 Sao (`sao.goi_khoi_dau.bat`; đổi giá báo cáo thì xem lại cỡ gói này)
   và tặng Sao lần nạp đầu (`sao.nap_dau.bat`, mặc định 20%). **Thứ tự 0025 → 0026 → 0027 bắt buộc, và KHÔNG chạy lại
   0025 sau khi đã chạy 0027** (0025 đặt lại danh sách loại Sao chưa có `nap_dau` → lỗi ràng buộc khi đã có dòng tặng).
4p. [x] **Hội viên năm · Hỏi chuyên gia · chuỗi/huy hiệu (2026-10-26) — chạy migration 0028 → 0029 → 0030** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (SAU 0027,
   đúng thứ tự này; rollback ngược lại 0030 → 0029 → 0028). Supabase → SQL Editor → dán từng tệp
   `supabase/migrations/0028_hoi_vien.sql`, `0029_chuyen_gia.sql`, `0030_chuoi_huy_hieu.sql` → Run. Kiểm bằng
   `da_chay_chua.sql` (ba dòng 0028, 0029, 0030 = true) — hoặc nhìn thẻ **"Migration Supabase"** ở `/quan-tri` (báo "Đủ"
   khi xong; trước đó công tắc hội viên / chuyên gia / hoa hồng… ở Cài đặt bị khoá kèm nhãn "Cần migration 00xx"). Rồi ở
   `/quan-tri/cai-dat`:
   1. **Hỏi chuyên gia** (`sao.chuyen_gia.bat`): giá mặc định 199.000 ₫/câu, câu đầu giảm 30 %, hạn trả lời 48 giờ.
      Anh (chủ sở hữu, đã bật MFA) trả lời ở **Quản trị → Hỏi chuyên gia**; quá hạn thì hoàn 100 % ngoài hệ thống rồi bấm
      "Hoàn". Bật cái này TRƯỚC hội viên (hội viên thường kèm 1 câu hỏi/năm, hạng Chuyên gia 6 câu).
   2. **Hội viên năm — hai hạng** (anh chốt phương án a): bật `sao.hoi_vien.bat` = bán **hạng thường 399.000 ₫/năm** (1 câu hỏi chuyên gia/năm). Khi anh sẵn thời gian trả lời trong 24 giờ, bật thêm `sao.hoi_vien.cg.bat` = bán **hạng Chuyên gia 1.990.000 ₫/năm** (6 câu/năm, hạn 24 giờ; người hạng thường thấy nút nâng hạng, giá tự trừ phần còn lại). 15 Sao tặng/tháng cả hai hạng, không cộng dồn. Đổi số ở cài đặt chỉ áp cho người mua SAU khi đổi. Chính sách hoàn tiền ở Điều khoản mục "Hội viên năm".
   3. **Chuỗi ngày** (`sao.chuoi.bat`, của 0025): bật xong thì ngày nghỉ chuỗi (1 ngày/7 ngày) + huy hiệu tự chạy, không
      cần công tắc riêng. Lá bài đầu ngày và "Hẹn với chính mình" chạy trên máy người dùng, không cần migration.
   **Lưu ý rollback 0028**: tệp down XOÁ đơn `don_nap` loại hội viên/chuyên gia (không khớp ràng buộc cũ) — xuất CSV
   bảng `hoi_vien`, `cau_hoi_chuyen_gia`, `don_nap` trước khi rollback trên production.
4l. [ ] **Bảo mật SEC-2 (2026-10-23, `docs/BAO-MAT.md` mục SEC-2) — làm theo thứ tự:**
   1. [x] Render có `ENGINE_API_KEY` — anh xác nhận 2026-10-23.
   2. [x] **Chạy migration** (sau khi merge PR SEC-2) *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)*: Supabase → **SQL Editor** → New query → dán toàn bộ nội dung
      `supabase/migrations/0023_sec2_rls_quyen.sql` → **Run**; làm tiếp với `0024_sec2_hoan_sao_hoc.sql`. Kiểm: dán
      `supabase/kiem_thu/da_chay_chua.sql` → Run → hai dòng 0023, 0024 phải là `true`.
   3. [ ] **Security Advisor (3 phút)** — "trình quét lỗi cấu hình" có sẵn của Supabase:
      - Vào https://supabase.com/dashboard → chọn dự án của hieuban.com → menu trái **Advisors** (biểu tượng cái khiên)
        → **Security Advisor** → bấm **Rerun linter** (góc phải).
      - Tab **Errors** phải **trống**. Trước 0023 sẽ thấy 7 dòng "RLS Disabled in Public" (bảng `sources`, `schools`,
        `thanso_*`) — chạy 0023 xong bấm Rerun là hết.
      - Tab **Warnings / Info** — các dòng sau là **đúng thiết kế, bỏ qua**: "RLS Enabled No Policy" ở `luot_hoi`,
        `thanso_phan_hoi`, `thanso_cum_bat_thuong`, `cau_hoi_vec`, `de_xuat_luat` (bảng chỉ máy chủ ghi, cố ý không cho ai
        đọc); hàm `cau_hinh_cong_khai` cho anon (cài đặt công khai của site, không chứa bí mật).
      - Nếu có "Leaked Password Protection Disabled": Authentication → **Sign In / Providers** → Email → bật
        **Prevent use of leaked passwords**. "Auth OTP long expiry": Email OTP Expiration ≤ 3600 giây.
      - Dòng nào khác ngoài danh sách trên → chụp màn hình gửi em, em sửa bằng migration.
      (Em đã chạy thử toàn bộ migration trên Postgres trong máy: không còn bảng tắt RLS, không hàm nào thiếu
      `search_path`.)
   3b. [ ] **Sự cố CMS 2026-10-24 (build lỗi `EMAXCONNSESSION … pool_size: 15`, /admin "This page couldn't load")** —
      không do `ENGINE_QUAN_TRI_KEY`: CMS giữ hết 15 kết nối của cổng Session 5432. Bản sửa: CMS lúc chạy tự đi cổng
      Transaction 6543 (`cms/src/lib/chuoi-db.ts`), chỉ `payload migrate` dùng 5432 — **không cần đổi biến nào**. Nếu
      build vẫn báo đầy kết nối (kết nối cũ chưa nhả): Supabase → **SQL Editor** → chạy
      `select pg_terminate_backend(pid) from pg_stat_activity where usename = 'postgres' and state = 'idle' and pid <> pg_backend_pid();`
      → Vercel CMS → Deployments → bản mới nhất → **Redeploy**.
   4. [ ] **CMS — bật xác thực 2 bước (đã sửa lỗi "chưa có quyền")**: deploy CMS xong → đăng nhập
      https://cms.hieuban.com/admin → bảng điều khiển có dòng 🔒 **"Bật ngay (1 phút)"** (hoặc mở thẳng
      https://cms.hieuban.com/admin/xac-thuc-2-buoc) → **Bật xác thực 2 bước** → mở Google Authenticator / Microsoft
      Authenticator → **Quét mã QR** → nhập mã 6 số → Xác nhận. Mọi tài khoản Quản trị / Chủ biên làm xong thì đặt
      `CMS_BAT_BUOC_MFA=1` ở Vercel dự án **CMS** → Redeploy. Tài khoản không phải Máy đọc mà đang bật "Enable API Key" → tắt.
   5. [ ] **Khoá riêng cho AI quản trị (5 phút, tuỳ chọn nhưng nên làm):** tạo một chuỗi ngẫu nhiên dài (vd
      `openssl rand -hex 32`), đặt **cùng giá trị** biến `ENGINE_QUAN_TRI_KEY` ở 3 nơi: Render (engine), Vercel dự án web,
      Vercel dự án CMS → redeploy cả ba (engine trước). Chưa đặt thì vẫn chạy như cũ.
   6. [ ] **GitHub (5 phút)** — em không có quyền đổi cài đặt repo, anh bấm:
      - Repo → **Settings** → **Advanced Security** (hoặc "Code security") → bấm **Enable** cho: *Dependency graph*,
        *Dependabot alerts*, *Dependabot security updates*, *Secret Protection* (secret scanning) + *Push protection*,
        *Code scanning → CodeQL → Default setup* (repo công khai: miễn phí).
      - **Settings → Rules → Rulesets** → mở ruleset của `main` (đã có) → tích **Restrict deletions**, **Block force
        pushes**, **Require status checks to pass** → Add checks: `engine`, `web`, `supabase`, `cms`, `e2e` → Save.
        (Giữ như mục 10: không bắt "Require approvals" hoặc thêm anh vào Bypass list để em vẫn tự merge khi CI xanh.)
   7. [ ] **Supabase Auth (khi bật tài khoản):** Authentication → **Rate Limits** (giới hạn gửi SMS/email OTP), bật
      CAPTCHA (Turnstile/hCaptcha) cho đăng nhập SMS — chống bị gửi SMS rác tốn tiền.
   8. [ ] **GA4 / GTM (tuỳ chọn):** thẻ GA4 trong GTM đặt `page_location` bỏ đoạn mã thẻ `/the/...` và `?the=` (PostHog
      em đã lọc trong code).
   9. [ ] **Vercel (tuỳ chọn, thay cho Cloudflare ở GĐ1):** Settings → Billing → **Spend Management** đặt trần chi tiêu;
      Firewall → bật Attack Challenge Mode khi thấy lưu lượng lạ.
4i. [ ] **sameAs cho Google nhận ra thương hiệu + anh (5 phút, Vercel → web → Environment Variables):** kênh của site
   `MXH_FACEBOOK`, `MXH_YOUTUBE`, `MXH_TIKTOK`, `MXH_ZALO`, `MXH_INSTAGRAM`, `MXH_LINKEDIN`, `MXH_X`, `MXH_THREADS` (link https);
   hồ sơ cá nhân của anh `CHUYEN_GIA_SAME_AS_DUC_LUAN` = các link https cách nhau dấu phẩy (Facebook cá nhân, YouTube,
   LinkedIn…). Chỉ link thật của anh — em không tự điền. Đặt biến nào thì chân trang tự hiện nút kênh đó (vd `MXH_X` →
   nút "X (Twitter)") và schema `sameAs` tự có — xong bấm **Redeploy** dự án web.
5. [x] **Search Console + GA4 trong GTM** (mục H) — anh báo xong 2026-10-09
5b. [ ] **Render engine** (mục D2): kiểm vùng Singapore + gói Starter, bấm *Save, rebuild, and deploy* sau khi sửa biến
   (anh đang đặt `NHAT_KY_HOI`, `SUPABASE_*`, `LLM_LUOT_*` — 2026-10-09)
6. [ ] **Pháp lý còn lại** → mục E (tên đơn vị + email đã có trong code; còn MST, địa chỉ, luật sư)
7. [ ] Các việc còn lại → mục D (em đã ghi rõ việc nào em làm, việc nào cần anh)
8. [ ] **Lộ trình đến Gate 2** → mục L (đọc số funnel, chạy 55 câu, bật AI, pháp lý trước khi thu tiền)
9. [x] **Trang quản trị `/quan-tri`** → mục Q *(Q5 đã xong 2026-10-10; còn Q7, Q10 ở mục Q)* (Q1–Q4 xong 2026-10-09; còn **Q5 token GitHub** cho Kho tri thức)
10. [ ] **GitHub ruleset** (để em tự merge PR khi CI xanh): GitHub → repo → Settings → Rules → Rulesets → ruleset của
   `main` → bỏ "Require approvals" hoặc thêm anh/ứng dụng Claude vào **Bypass list** → Save.
11. [ ] **Render engine báo "Deploy failed — invalid local: … Dockerfile: not a directory"** → làm theo
   `docs/TRIEN-KHAI.md` mục **1b**: Docker Build Context Directory = `engine` (thư mục), Dockerfile Path =
   `engine/Dockerfile`, Instance Type **Starter**, Region **Singapore** (sai vùng thì tạo lại bằng Blueprint).
12. [x] **NotFair:** bài slug có chữ "đ" bị 404 *(đóng 27/10: BLOG-7 đổi mọi slug sang không dấu, đường dẫn cũ có dấu 308 về bài mới)* — **em đã sửa** (PR #78). Sau khi merge + deploy, mở lại bài
   `/blog/xem-than-so-hoc-numerology-cach-tinh-va-đoc-ho-so-tinh-tao` và bấm "Verify/Publish" lại trong NotFair.

---

## G. Ba biến bắt buộc trước khi mở công khai — ✅ xong 2026-10-08 (Vercel → Settings → Environment Variables → Production → Redeploy)

| Biến | Giá trị | Thiếu thì sao |
|---|---|---|
| `LOI_MOI_SECRET` | Chuỗi ngẫu nhiên ≥ 16 ký tự (`openssl rand -hex 24`). **Đặt một lần rồi giữ nguyên** | Nút **Chia sẻ** và **link mời hợp đôi báo lỗi** trên web thật |
| `NEXT_PUBLIC_SITE_URL` | `https://hieuban.com` | Code đã tự lấy `hieuban.com` khi thiếu, nhưng nên đặt cho rõ |
| `NEXT_PUBLIC_POSTHOG_KEY` | Project API key PostHog (posthog.com, tạo project vùng EU hoặc US) | Không biết có bao nhiêu người vào, dừng ở bước nào — thay cho Gate 0 |

Kiểm tra lại hai biến web đã có từ trước (web đang chạy được thì nhiều khả năng đã đúng):
`ENGINE_URL` (địa chỉ engine Render) và `ENGINE_API_KEY` (giống hệt bên Render).

Xoá luôn `STAGING_USER`, `STAGING_PASS` trên Vercel nếu còn (code mới không đọc nữa, xoá cho gọn).

**Kiểm tra:** sau Redeploy, trên máy anh chạy

```bash
cd web && node scripts/kiem-tra-trien-khai.mjs https://hieuban.com
```

Phải ra 14/14 ✓. Mở `hieuban.com` trên điện thoại (cả trong Zalo/Facebook) — vào thẳng, không hỏi mật khẩu.

## H. Google Search Console + Google Tag Manager + Google Analytics — ✅ anh báo xong 2026-10-09

**Vì sao em không tự làm được:** công cụ Google đang kết nối với phiên làm việc này là tài khoản của một doanh nghiệp
khác (Nha Khoa Tâm Đức), không có `hieuban.com`. Em **không đụng** vào tài khoản đó. Phần code em đã làm xong
(PR SEO-D), anh chỉ cần bấm trong tài khoản Google của anh và dán mã vào Vercel.

### H1. Search Console — ✅ anh đã cài (2026-10-08)

Còn kiểm 3 việc nhỏ dưới mục "Sau khi xác minh" (sitemap, yêu cầu index, Bing). Hướng dẫn xác minh giữ lại để tra.

**Cách 1 — DNS (khuyên dùng, xác minh cả `www` lẫn mọi đường dẫn):**
1. search.google.com/search-console → **Add property** → ô **Domain** → nhập `hieuban.com` → Continue.
2. Google đưa chuỗi `google-site-verification=…`. GoDaddy → `hieuban.com` → **DNS** → **Add New Record** → Type **TXT**,
   Name `@`, Value dán nguyên chuỗi → Save.
3. Quay lại Google bấm **Verify** (DNS có thể mất vài phút đến vài giờ; báo lỗi thì đợi rồi bấm lại).

**Cách 2 — thẻ meta (nhanh, không đụng DNS):**
1. Add property → ô **URL prefix** → `https://hieuban.com` → mục **HTML tag** → chép phần `content="…"` (chỉ chuỗi
   trong ngoặc kép).
2. Vercel → Environment Variables → `GOOGLE_SITE_VERIFICATION` = chuỗi đó → **Redeploy** → quay lại Google bấm Verify.

**Sau khi xác minh:**
- [x] Mục **Sitemaps** → nhập `sitemap.xml` → Submit (gửi 2026-10-09; lúc gửi Search Console báo *Couldn't fetch* —
  xoá dòng gửi nhầm `http://hieuban.com/`, kiểm lại sau 1–2 ngày phải thành **Success**; nếu vẫn lỗi: URL Inspection →
  dán `https://hieuban.com/sitemap.xml` → **Test live URL** → gửi em ảnh). Gửi lại sau mỗi đợt trang mới (sitemap hiện có 625 URL).
- [x] Mục **URL Inspection** → dán `https://hieuban.com/` → **Request indexing** (làm thêm cho `/kien-thuc`, `/tu-dien`).
- [x] **IndexNow** (Bing, Yandex, Seznam, Naver): tự báo toàn bộ URL sau mỗi lần merge vào `main` (workflow `indexnow`,
  khoá công khai ở `/indexnow.txt`) — không cần làm gì.
- [x] Bing Webmaster Tools (bing.com/webmasters) → **Import from Google Search Console** — Bing cũng cấp dữ liệu cho
  Copilot và ChatGPT tìm kiếm. (Muốn xác minh Bing bằng thẻ meta: env `BING_SITE_VERIFICATION`.)
- [ ] Nếu muốn em tự gửi sitemap, đọc báo cáo từ khoá hằng tuần: kết nối tài khoản Google có `hieuban.com` vào
  claude.ai (Settings → Connectors) rồi nhắn em.

### H1b. Rà SEO kỹ thuật — em đã làm (2026-10-08)

Công cụ `web/scripts/kiem-tra-seo.mjs` đọc sitemap rồi mở từng trang, kiểm tra: title, description, canonical, đúng một
thẻ H1, không noindex nhầm, Open Graph và Twitter, JSON-LD hợp lệ, breadcrumb, alt ảnh, link nội bộ hỏng, file .md, llms.txt.
Lần đầu chạy ra 5 lỗi và 52 cảnh báo, em đã sửa hết, giờ là **0 lỗi, 0 cảnh báo trên 150 trang**. Muốn tự chạy lại trên web thật:

```bash
cd web && node scripts/kiem-tra-seo.mjs https://hieuban.com
```

### H2. Google Analytics 4 + Google Tag Manager

Code đã sẵn (anh chốt 2026-10-09): **GTM nạp trên mọi trang, đo lường bật mặc định**, chưa hỏi đồng ý cookie khi
traffic còn thấp; người dùng vẫn tắt được ở "Tuỳ chọn cookie" (chân trang). Vượt ~100k người dùng/tháng → mục 4c.
Chính sách quyền riêng tư đã ghi đúng cách chạy này.

- [x] **GTM đã gắn vào web**: container `GTM-KNZL39CS` (anh gửi 2026-10-08) là mặc định trong code — không cần đặt
  biến trên Vercel. Từ 2026-10-09: nạp ngay khi mở trang (mang nonce CSP nên không bị chặn) + `<noscript>` iframe.
  Thẻ bên thứ ba khác (vd Meta Pixel) cài qua GTM → thêm tên miền vào env `CSP_THEM_MIEN` trên Vercel.
1. [x] **GA4:** analytics.google.com → Admin → **Create property** "Hiểu Bản Thân", múi giờ Việt Nam, tiền VND →
   **Web stream** `https://hieuban.com` → chép **Measurement ID** dạng `G-XXXXXXX`.
   - Admin → Data retention → **14 months** (khớp chính sách quyền riêng tư).
   - Admin → Data collection → **tắt** Google signals (không cần, giảm dữ liệu cá nhân).
2. [x] **Trong GTM `GTM-KNZL39CS`:** Tags → New → **Google Tag** → Tag ID = `G-XXXXXXX` → Trigger **Initialization – All
   Pages** → Save → **Submit → Publish**. (Không có bước này thì GTM nạp nhưng chưa gửi gì sang GA4.)
3. [x] **Kiểm tra:** mở `hieuban.com` ở cửa sổ ẩn danh → GA4 → Reports → **Realtime**
   thấy 1 người đang xem. Hoặc dùng nút **Preview** trong GTM (Tag Assistant).
4. Đổi container khác: đặt env `NEXT_PUBLIC_GTM_ID` trên Vercel. Tắt hẳn: đặt `NEXT_PUBLIC_GTM_ID=off`.
5. [x] Search Console → Settings → **Associations** → liên kết với GA4 property vừa tạo (xem từ khoá ngay trong GA4).

---

## A. Gắn tên miền hieuban.com (GoDaddy → Vercel) — ✅ xong

Web chạy trên Vercel. GoDaddy chỉ giữ tên miền, nên anh chỉ cần trỏ DNS của GoDaddy về Vercel. **Không** chuyển
tên miền khỏi GoDaddy, **không** mua hosting của GoDaddy.

### A1. Khai tên miền trên Vercel

1. Vào vercel.com → dự án web → **Settings → Domains → Add**.
2. Nhập `hieuban.com` → Add. Vercel hỏi có thêm `www.hieuban.com` không → chọn cách **đề xuất** (thường là
   `www` tự chuyển về `hieuban.com`).
3. Vercel hiện chữ **Invalid Configuration** kèm các bản ghi DNS cần tạo. **Chép đúng giá trị Vercel hiện ra.**
   Thường có dạng:

   | Loại | Tên (Host) | Giá trị |
   |---|---|---|
   | A | `@` | `76.76.21.21` (hoặc IP khác Vercel hiện, vd `216.198.79.1`) |
   | CNAME | `www` | `cname.vercel-dns.com` (hoặc chuỗi riêng dạng `xxxx.vercel-dns-0xx.com`) |

### A2. Sửa DNS trên GoDaddy

1. godaddy.com → đăng nhập → **My Products → Domains** → bấm `hieuban.com` → tab **DNS** (DNS Records).
2. **Bản ghi A có tên `@`:** GoDaddy thường để sẵn một bản ghi trỏ về trang "Parked".
   - Bấm biểu tượng bút để **sửa** bản ghi đó (đừng thêm bản ghi thứ hai).
   - Giá trị: dán IP Vercel đưa. TTL: 1 giờ (hoặc 600 giây).
3. **Bản ghi CNAME có tên `www`:** GoDaddy thường để sẵn giá trị `@`.
   - **Sửa** giá trị thành chuỗi Vercel đưa.
4. Mục **Forwarding** (chuyển tiếp tên miền) phải **để trống**. Nếu đang bật thì xoá, vì nó đè lên bản ghi A.
5. Giữ nguyên bản ghi **NS** và **SOA**. Nếu sau này có bản ghi **MX** hoặc **TXT** cho email, cũng giữ nguyên.
6. Quay lại Vercel → Domains: sau 5 phút đến vài giờ, dòng `hieuban.com` chuyển sang **Valid Configuration**.
   Vercel tự cấp chứng chỉ SSL (https), anh không cần mua SSL.

## B. "Bước 2" — migration và biến môi trường — ✅ B1, B2 xong

**Giải thích ngắn:**

- Code đã có sẵn các tính năng tài khoản, ví Sao, link mời và lời văn AI. Nhưng chúng chỉ **chạy thật** khi:
  1. cơ sở dữ liệu Supabase **đã có bảng** (tạo bằng các file *migration*), và
  2. Vercel/Render **có khoá** (biến môi trường).
- Thiếu hai thứ này, web vẫn chạy nhưng tự ẩn các phần đó: không có nút đăng nhập, hồ sơ chỉ lưu trên máy,
  link chia sẻ dùng khoá tạm, câu trả lời dùng mẫu thay cho AI.

### B1. Kiểm tra anh đã chạy migration nào chưa (1 phút)

1. Vào supabase.com → dự án → **SQL Editor → New query**.
2. Mở file `supabase/kiem_thu/da_chay_chua.sql` trong repo, chép toàn bộ, dán vào → bấm **Run**.
   File này chỉ đọc, không sửa gì.
3. Kết quả có 9 dòng, từ 0001 đến 0009. Cột `da_chay`:
   - `true` nghĩa là migration đó đã chạy;
   - `false` nghĩa là chưa chạy.

### B2. Chạy các migration còn `false` (theo đúng thứ tự số)

Mỗi file trong `supabase/migrations/` (bỏ qua file `.down.sql`):

1. Mở file trên GitHub.
2. Chép toàn bộ nội dung → dán vào SQL Editor → **Run**.
3. Thấy "Success" mới chạy file tiếp theo.

Các file đều chạy lại được, nên lỡ chạy lại một file đã chạy cũng không sao.

| File | Làm gì | Ai cần |
|---|---|---|
| `0006_ho_so.sql` | Bảng hồ sơ tài khoản (chỉ chủ hồ sơ đọc/sửa, xoá ngay khi bấm xoá) | Đăng nhập, lưu hồ sơ |
| `0007_ho_so_noi_sinh.sql` | Thêm nơi sinh, giờ mùa hè, độ tin giờ sinh vào hồ sơ | Hồ sơ Tử vi / Bát tự |
| `0008_sao_credit.sql` | Ví Sao, mã mời, thưởng mời bạn (một tầng) | Ví Sao, link mời có thưởng |
| `0009_kb_thanso_chan_dung_quan_he.sql` | Đưa 2 kho tri thức mới (chân dung 12 số × 4 mặt, hợp đôi theo 5 loại quan hệ) lên Supabase | Lưu trữ/duyệt nội dung |

Ghi chú về 0009: engine **hiện vẫn đọc kho tri thức thần số v2 từ file** trong code. Vì vậy chạy hay chưa chạy
0009 thì người dùng vẫn thấy chân dung và hợp đôi như nhau. 0009 để kho trên Supabase đầy đủ, chuẩn bị cho việc
duyệt nội dung trên bảng.

Muốn gỡ một migration thì chạy file `.down.sql` cùng tên (gỡ theo thứ tự ngược lại).

Các bước B3 (bật đăng nhập) và phần khoá Supabase của B4 **chưa cần** vì chưa bật tài khoản → xem mục F.
Các biến bắt buộc của B4 đã gom vào mục G.

---

## C. Mở cho người dùng — ĐÃ CHỐT: mở công khai (2026-10-08)

- [x] Bỏ mật khẩu staging (gỡ khỏi code, không phụ thuộc biến trên Vercel nữa).
- [x] Bỏ giai đoạn người thử riêng; đo bằng PostHog (mục G) + Search Console (mục H).

Rủi ro em ghi lại để anh biết (anh đã chấp nhận khi chốt):
- Trang pháp lý chưa có tên đơn vị vận hành + email liên hệ (mục E) → nên điền **trong tuần đầu**.
- Giới hạn lượt AI đã có (RL-1): mỗi người 40 lượt/giờ, tổng 400 lượt/giờ, 3000 lượt/ngày; hết lượt thì trả bản mẫu.
  Với model tầm trung, 3000 lượt/ngày tốn khoảng vài USD/ngày là cùng. AI vẫn tắt cho tới khi anh đặt `OPENROUTER_API_KEY`.
- Render gói Free ngủ sau 15 phút → người vào đầu tiên chờ 30–60 giây. Nên lên gói Starter Singapore (mục D).

## M. Chủ biên Đức Luân — hồ sơ và thẩm định bài (EEAT-1, 2026-10-09)

Vì sao và cách làm: `docs/EEAT-VA-CHUYEN-GIA.md`. Tóm tắt: anh đứng tên **Chủ biên** trên mọi bài, **Tác giả** trên
12 bài ý nghĩa số anh tự viết, **Thẩm định** trên bài anh đã đọc và duyệt. Bài chưa duyệt ghi "biên soạn có AI hỗ trợ,
đang chờ chuyên gia thẩm định" — không ghi tên anh là người viết.

- [ ] **M1. Tiểu sử thật** cho `/tac-gia/duc-luan` (hiện chỉ ghi điều anh đã nói: người sáng lập, hơn 15 năm nghiên cứu
  5 mảng). Gửi em những gì anh muốn công bố: học từ ai/đâu, sách đã đọc kỹ, kinh nghiệm luận giải, bài báo, khoá dạy…
  **Chỉ ghi điều có thật** — em không tự thêm.
- [ ] **M2. Ảnh chân dung** (tuỳ chọn; hiện dùng chữ "ĐL"). Ảnh anh gửi được phép đăng công khai.
- [ ] **M3. Link mạng xã hội / kênh của anh** (Facebook, YouTube, TikTok…) → schema `sameAs`, giúp Google nhận ra anh.
  Từ SEO-K đặt thẳng env `CHUYEN_GIA_SAME_AS_DUC_LUAN` (mục 4i), không cần sửa code.
- [ ] **M4. Duyệt kho tri thức theo cụm tại Phòng duyệt** — https://claude.ai/artifact/5ok13DRcbdxDGF7iMQ1TP4 (trang riêng,
  chỉ anh mở và ghi được; dùng tốt trên điện thoại). 496 bài chia 14 cụm: chọn cụm → mở bài → bấm **Đạt** (đúng với hiểu
  biết và trường phái của anh) hoặc **Cần sửa** + ghi chú; ô Góc nhìn chuyên gia tuỳ chọn. Bài Đạt → web ghi "Biên soạn &
  thẩm định: Đức Luân"; bài Cần sửa → em sửa, anh duyệt lại. Xong mỗi buổi nhắn em "cập nhật duyệt". Gợi ý thứ tự: 14
  chính tinh → 12 cung → 10 nhật chủ → 10 thập thần → 64 quẻ → các cụm dài.
- [ ] **M6. Góc nhìn chuyên gia** (GN-1): khi duyệt bài, gửi kèm 2–4 câu kinh nghiệm thật của anh theo mẫu
  `duyệt <link>` + `góc nhìn: …`. Em chỉ sửa chính tả, không thêm ý. Viết như đang nói với khách: một hiểu lầm hay gặp,
  một điều sách ít nói, hoặc câu anh hay trả lời. Không phán, không bệnh tật/tiền bạc cụ thể, không vật phẩm/giải hạn,
  không số điện thoại hay link. Ưu tiên 30 bài nhiều người xem nhất.
- [ ] **M7. Số liệu Search Console cho hàng đợi thẩm định**: chọn một trong hai —
  (a) **kết nối hieuban.com** vào công cụ Search Console mà em đang dùng (hiện công cụ đó chỉ thấy trang Nha khoa Tâm
  Đức, em không động vào) → em tự kéo hằng tuần; hoặc (b) mỗi tuần vào Search Console → Hiệu suất → tab **Trang** →
  Xuất → CSV, gửi em file `Trang.csv`. Em xếp hàng đợi: bài Google đã cho hiển thị nhiều mà ít người bấm lên trước.
- [ ] **M5. Chuyên gia mảng (GĐ1)**: sau 2 tháng, chọn 3–5 người cộng tác (mỗi mảng một người) — xem lộ trình mục 4
  của tài liệu trên.

## E. Thông tin pháp lý cho footer + trang Chính sách (PL-1)

Khung đã làm xong. Thông tin thật do anh điền trên **Vercel → Environment Variables** (Production) rồi **Redeploy**.
Biến nào để trống thì footer ẩn dòng đó, còn trang pháp lý ghi "đang cập nhật". Code không chứa thông tin thật nào.

| Biến | Ví dụ | Ghi chú |
|---|---|---|
| `THONG_TIN_CHU_SO_HUU` | `Hộ kinh doanh Hiểu Bản Thân` hoặc tên anh | Bên chịu trách nhiệm về dữ liệu |
| `THONG_TIN_MA_SO` | MST / số GCN đăng ký kinh doanh | Bắt buộc khi bán Sao (website thương mại điện tử) |
| `THONG_TIN_NOI_CAP` | `Sở KH&ĐT TP. Hà Nội, cấp ngày …` | Tuỳ chọn |
| `THONG_TIN_DIA_CHI` | Địa chỉ liên hệ | |
| `THONG_TIN_EMAIL` | `lienhe@hieuban.com` | Nên tạo email theo tên miền (mục A4) |
| `THONG_TIN_EMAIL_DU_LIEU` | `dulieu@hieuban.com` | Nhận yêu cầu xem/sửa/xoá dữ liệu; trống thì dùng email liên hệ |
| `THONG_TIN_DIEN_THOAI` | `09xx xxx xxx` | Điện thoại / Zalo |
| `THONG_TIN_BO_CONG_THUONG_URL` | link online.gov.vn | Chỉ điền **sau khi** đã thông báo Bộ Công Thương |
| `MXH_FACEBOOK`, `MXH_ZALO`, `MXH_TIKTOK`, `MXH_YOUTUBE` | `https://…` | Trống thì không hiện |

- [x] Tên đơn vị **Hieu Ban Co Ltd** và email **contact@hieuban.com** (anh chốt 2026-10-08): em đặt làm mặc định trong
  code, footer + trang pháp lý + schema đã hiện. Muốn đổi thì đặt env cùng tên trên Vercel (env thắng mặc định).
- [ ] **Tạo hộp thư `contact@hieuban.com`** (chưa có thì thư người dùng gửi sẽ bị trả về): Google Workspace, Zoho Mail
  (gói miễn phí) hoặc chuyển tiếp miễn phí của ImprovMX về Gmail anh. Mỗi dịch vụ đưa bản ghi **MX** (+ TXT SPF) → thêm
  vào DNS GoDaddy.
- [ ] Còn trống: `THONG_TIN_MA_SO` (mã số doanh nghiệp), `THONG_TIN_DIA_CHI` — trang pháp lý đang ghi "đang cập nhật".

Ưu tiên điền trước: `THONG_TIN_CHU_SO_HUU` và `THONG_TIN_EMAIL` — web đã công khai nên người dùng cần biết ai vận hành và
liên hệ ở đâu để xem/sửa/xoá dữ liệu (Luật 91/2025).

Việc pháp lý đi kèm. Đây là đề xuất, cần luật sư xác nhận:

- [ ] **Chọn danh nghĩa vận hành:** cá nhân, hộ kinh doanh hay công ty. Trước khi thu tiền (mua Sao) cần có đăng ký
  kinh doanh và thông báo website thương mại điện tử với Bộ Công Thương (online.gov.vn).
- [ ] **Luật sư rà 3 trang** `/chinh-sach-rieng-tu`, `/dieu-khoan`, `/mien-tru-trach-nhiem` (web đã mở, nên rà sớm). Căn cứ: Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (hiệu lực 01/01/2026) và Nghị định 356/2025/NĐ-CP.
- [ ] **Chuyển dữ liệu ra nước ngoài:** OpenRouter, PostHog và Sentry đặt ở Mỹ/EU. Hỏi luật sư xem dự án có thuộc diện
  miễn lập hồ sơ đánh giá tác động (doanh nghiệp nhỏ/khởi nghiệp, có điều kiện) hay phải lập và nộp Bộ Công an (A05).
- [ ] **Giữ đúng thời hạn lưu đã ghi trong chính sách:**
  - PostHog: Project settings → Data retention → 12 tháng (nếu gói cho phép; nếu không, sửa con số trong trang).
  - Sentry: mặc định ≤ 90 ngày.
  - Nhật ký câu hỏi tối đa 24 tháng: chạy định kỳ trong Supabase SQL Editor (hoặc đặt lịch bằng pg_cron):
    ```sql
    delete from thanso_hoi_nhat_ky   where created_at < now() - interval '24 months';
    delete from huyenhoc_hoi_nhat_ky where created_at < now() - interval '24 months';
    ```
- [x] Ô đồng ý lưu hồ sơ vào tài khoản **không tích sẵn** (đúng NĐ 356: cấm đồng ý mặc định), có link tới chính sách.

## Q. Trang quản trị `/quan-tri` (QT-0, 2026-10-09)

Thiết kế: `docs/KIEN-TRUC-QUAN-TRI.md`. Cần **bật tài khoản trước** (mục F: Google + 3 biến Supabase trên Vercel).

- [x] **Q1. Chạy migration:** Supabase → SQL Editor → New query → dán toàn bộ `supabase/migrations/0010_quan_tri.sql`
  → Run. (Gỡ: chạy `0010_quan_tri.down.sql`.)
- [x] **Q2. Bật MFA TOTP:** Supabase → Authentication → **Multi-Factor** → TOTP = *Enabled* (thường bật sẵn) → Save.
- [x] **Q3. Tự cấp quyền chủ sở hữu:** vào `https://hieuban.com/dang-nhap`, đăng nhập bằng Google **một lần** (để có
  tài khoản), rồi SQL Editor chạy (thay email):

  ```sql
  insert into vai_tro_quan_tri (user_id, vai_tro)
  select id, 'chu_so_huu' from auth.users where email = 'email-cua-anh@gmail.com';
  ```

  Phải báo `INSERT 0 1`. Báo `INSERT 0 0` nghĩa là sai email hoặc chưa đăng nhập lần nào.
- [x] **Q4. Vào trang quản trị:** cài **Google Authenticator** trên điện thoại → mở `https://hieuban.com/quan-tri` →
  bấm **Tạo mã QR** → quét → nhập mã 6 số. Lần sau chỉ cần nhập mã 6 số.
  ⚠️ Mất điện thoại = không vào được `/quan-tri`. Khi đó vào Supabase → Authentication → Users → chọn tài khoản →
  xoá factor MFA, rồi đăng ký lại.

**Không vào được `/quan-tri`? Xem màn hình đang báo gì (2026-10-27, kiểm bằng chuỗi thật `e2e-that/quan-tri-that.spec.ts`):**

| Màn hình báo | Nguyên nhân | Cách sửa |
|---|---|---|
| "Tài khoản chưa được bật" | Vercel thiếu `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Đặt ở Vercel (Production) → **Redeploy** |
| Đăng nhập xong lại quay về trang đăng nhập | Supabase chưa cho phép quay về hieuban.com | Supabase → Authentication → **URL Configuration**: Site URL `https://hieuban.com`, Redirect URLs thêm `https://hieuban.com/**` |
| "Chưa chạy migration quản trị" | Chưa chạy 0010 | Mục Q1 |
| "Tài khoản này chưa có quyền quản trị" (có dòng "Đang đăng nhập: email…") | Chưa cấp vai trò, hoặc cấp cho email khác | Chạy câu SQL mục Q3 với **đúng email đang hiện trên màn hình** (đăng nhập Google và đăng nhập bằng mã email là cùng tài khoản chỉ khi cùng email) |
| "Chưa tạo được mã QR" | TOTP đang tắt | Mục Q2 |
| "Mã chưa đúng hoặc đã hết hạn" | Giờ điện thoại lệch / mã cũ | Bật giờ tự động trên điện thoại, nhập mã mới (đổi mỗi 30 giây) |
| Vào được nhưng **bật công tắc báo "Chưa chạy migration 00xx"** | Supabase chưa có bảng của tính năng đó | Bảng điều khiển có thẻ **"Migration Supabase"** liệt kê migration còn thiếu → chạy theo thứ tự số (mục 4m → 4p) → tải lại |

- [x] **Q5. Kết nối GitHub cho "Kho tri thức" (QT-1)** (anh báo xong 2026-10-10; còn bước 5 sửa thử một chữ) — để sửa nội dung ngay trong `/quan-tri/tri-thuc`:
  1. GitHub → ảnh đại diện → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens**
     → **Generate new token**.
  2. Token name `hieuban-quan-tri` · Expiration **1 năm** (hết hạn thì tạo lại) · Repository access: **Only select
     repositories** → chọn `hieubanthan`.
  3. Permissions → Repository permissions: **Contents = Read and write**, **Pull requests = Read and write** (còn lại
     để No access) → **Generate token** → copy (chỉ hiện một lần).
  4. Vercel → Settings → Environment Variables → **Production**: `QUAN_TRI_GITHUB_TOKEN` = token vừa copy → Save →
     **Redeploy**.
  5. Mở `hieuban.com/quan-tri/tri-thuc` → thấy 20 file. Sửa thử một chữ → **Xuất bản…** → **Xuất bản (mở PR)** → mở PR
     trên GitHub, chờ CI xanh → **Merge**. Web/engine cập nhật sau khi Vercel + Render triển khai (vài phút).

  ⚠️ Token này ghi được code của repo — chỉ đặt trên Vercel, không dán vào chat/email. Lộ thì vào GitHub xoá token
  (Revoke) rồi tạo cái mới.

Thêm người quản trị khác: sau Q6, vào `/quan-tri/nguoi-dung` → nhập email (người đó phải đăng nhập hieuban.com một
lần trước) → chọn vai trò → **Cấp / đổi vai trò**.

### QT-2 → QT-4 (2026-10-10)

- [x] **Q6. Chạy migration `0011_quan_tri_2.sql`** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (bắt buộc cho Cài đặt, Người dùng & Sao, Hỏi đáp, chuỗi tuần ở
  Tổng quan): Supabase → SQL Editor → New query → dán toàn bộ file → Run → phải báo *Success*. Chỉ thêm hàm, không
  thêm/xoá bảng, không đụng dữ liệu. Gỡ: chạy `0011_quan_tri_2.down.sql`.
- [ ] **Q7. Search Console + GA4 trong `/quan-tri/tang-truong`** (tuỳ chọn, 10 phút):
  1. console.cloud.google.com → chọn/tạo project → **APIs & Services → Library** → bật **Google Search Console API**
     và **Google Analytics Data API**.
  2. **IAM & Admin → Service Accounts → Create** (tên `hieuban-doc-so-lieu`, không cần cấp role) → vào tài khoản đó
     → **Keys → Add key → JSON** → tải file về.
  3. Search Console → hieuban.com → **Cài đặt → Người dùng và quyền → Thêm người dùng** → dán email của service
     account (dạng `…@….iam.gserviceaccount.com`) → quyền **Bị hạn chế**.
  4. GA4 → **Quản trị → Quản lý quyền truy cập thuộc tính → +** → cùng email → vai trò **Người xem**. Ghi lại
     **Mã thuộc tính** (Quản trị → Chi tiết thuộc tính, là một dãy số).
  5. Vercel → Environment Variables → Production: `GOOGLE_SERVICE_ACCOUNT_JSON` = **toàn bộ nội dung file JSON**,
     `GA4_PROPERTY_ID` = dãy số ở bước 4 (không cần `GSC_SITE_URL`, web
     tự chọn mục Search Console) → Save → **Redeploy**.
  ⚠️ File JSON là khoá bí mật (chỉ đọc số liệu) — chỉ dán vào Vercel, xoá file trên máy sau khi dán.
- [x] **Q8. Phễu PostHog (anh báo xong 2026-10-13) trong `/quan-tri/tang-truong`** (tuỳ chọn): PostHog → avatar → **Personal API keys → Create**
  → scope **Query: Read** (chỉ chọn project hieuban) → copy. Vercel: `POSTHOG_PERSONAL_API_KEY` = khoá,
  `POSTHOG_PROJECT_ID` = số trong URL dự án (`us.posthog.com/project/12345`) → Redeploy. (Dự án ở EU thì thêm
  `POSTHOG_API_HOST=https://eu.posthog.com`.)
- [ ] **Q9. Trợ lý AI trong Kho tri thức** dùng `OPENROUTER_API_KEY` sẵn có trên Render — không cần làm gì. Muốn đổi
  model riêng cho biên tập hoặc hạn mức: Render → Environment: `OPENROUTER_MODEL_QUAN_TRI`, `LLM_QT_LUOT_NGAY`
  (mặc định 200 lượt/ngày), `LLM_QT_LUOT_GIO` (mặc định 60).
- [ ] **Q10. Thử chiến dịch mời đầu tiên** ở `/quan-tri/cai-dat`: dải thông báo + thưởng mời (vd 30/30 trong một
  tuần), xem hệ số K ở Tổng quan tuần sau. Xem `docs/MUC-TIEU-TANG-TRUONG.md`.

---

## CMS. Phòng biên tập Payload (bản đồ tổng + kế hoạch tiếp: `docs/KE-HOACH-HOAN-THIEN.md`) — cms.hieuban.com (CMS-1, 2026-10-11)

Chi tiết + lý do chọn: `docs/KIEN-TRUC-CMS.md` mục 7. Chưa làm các bước này thì web vẫn chạy như cũ.

- [ ] CMS1. Supabase → Storage → tạo bucket `cms-media` (Public) → Settings → Storage → S3 Connection → tạo Access key.
  **Lỗi tải ảnh "There was a problem while uploading the file." (anh báo 2026-10-24) — em đã tìm ra và sửa:** khi CMS có
  biến `S3_*`, bảng ảnh cần thêm 2 cột (`prefix`, `_objectKey`) mà migration cũ chưa có → mọi lần tải ảnh đều hỏng. Sau khi
  PR merge, CMS redeploy sẽ **tự chạy migration** `cot_kho_anh_s3`. Rồi anh vào CMS → Thư viện ảnh → bấm **"Kiểm tra kho
  ảnh"** (nút đầu danh sách): tải thử một ảnh 16×16 rồi tự xoá, báo từng bước ✓/✕ + việc cần làm bằng tiếng Việt (bucket
  chưa tạo, khoá sai, bucket chưa Public…). Lỗi tải ảnh từ nay cũng báo rõ lý do thay vì câu tiếng Anh chung chung.
  Ảnh tối đa **4,5 MB** (trần của Vercel), lớn hơn thì nén trước.
  **Lần 2 (2026-10-24, ảnh anh gửi: `SignatureDoesNotMatch` / "Something went wrong." / nhập NotFair lỗi):** Supabase đã
  nhận mã khoá nhưng chữ ký sai → **khoá bí mật** (`S3_SECRET_ACCESS_KEY`) sai/dán thừa ký tự, hoặc **`S3_REGION`** khác
  vùng dự án. Sau khi PR mới merge + CMS redeploy: Thư viện ảnh → **Kiểm tra kho ảnh** → dòng "Khoá + vùng S3" nói đúng
  biến cần sửa. Thường gặp nhất = khoá bí mật: Supabase → Project Settings → Storage → S3 Connection → **New access key**
  (khoá bí mật chỉ hiện một lần) → Vercel dự án **cms** → Settings → Environment Variables → sửa CẢ HAI
  `S3_ACCESS_KEY_ID` + `S3_SECRET_ACCESS_KEY` (Production) → **Redeploy** → bấm Kiểm tra kho ảnh lại cho tới khi ✓.
  Bài NotFair giờ **nhập được ngay cả khi kho ảnh lỗi** (chữ đầy đủ, ảnh thành đoạn "[Ảnh chưa nhập …]" — sửa kho xong
  thì tải ảnh vào và chèn thay; còn đoạn đó thì chưa xuất bản được). Supabase vẫn không được → chuyển **Cloudflare R2**:
  `docs/LUU-TRU-MEDIA.md` mục 4 (không sửa code; lưu ý tên miền ảnh khi DNS còn ở GoDaddy).
- [x] CMS2. (anh báo deploy thành công 2026-10-12) Vercel → Add New Project → repo này, **Root Directory `cms`** → nhập biến theo `cms/.env.example`
  (`DATABASE_URI` = Session pooler, `PAYLOAD_SECRET`, `CMS_URL`, `WEB_URL`, `CMS_EMAIL_QUAN_TRI` = email của anh,
  `CMS_WEBHOOK_SECRET`, `CMS_PREVIEW_SECRET`, `CRON_SECRET`, `S3_*`). Không dán khoá vào chat.
- [ ] CMS2b. Kiểm build log CMS có dòng `[van-tay-kb] 19 tệp, … cụm` (kiểm trùng với kho tri thức, CG-6). Nếu thấy
  "không thấy engine/app/kb/data" → Vercel project cms → Settings → Build and Deployment → Root Directory → bật
  **Include files outside the root directory in the Build Step** → Redeploy.
- [x] CMS3. (xong 2026-10-12) GoDaddy: CNAME `cms` → Vercel; gắn `cms.hieuban.com` vào project CMS.
- [x] CMS4. (xong 2026-10-12) Mở `https://cms.hieuban.com/admin` → tạo tài khoản đầu tiên bằng đúng email đã khai.
- [x] CMS5. (xong 2026-10-12) CMS → Ban biên tập → tạo "Web hieuban.com", vai trò **Máy đọc**, tick Enable API Key → chép khoá.
- [x] CMS6. (xong 2026-10-12) Vercel project **web** thêm `CMS_URL`, `CMS_API_KEY`, `CMS_WEBHOOK_SECRET`, `CMS_PREVIEW_SECRET` (giống
  bên CMS), `CMS_ANH_URL` → Redeploy.
- [ ] CMS7. Tạo tài khoản cho người viết (vai trò Biên tập viên — chỉ lưu nháp; anh là Chủ biên/Quản trị bấm Xuất bản).
- [ ] CMS8. Thử quy trình **Cộng tác viên / chuyên gia** (2026-10-12): Ban biên tập → tạo tài khoản vai trò "Cộng tác
  viên / chuyên gia" → người đó viết, chọn "Duyệt bài → Gửi duyệt" → anh thấy ô **Chờ duyệt** ở Tổng quan → ghi chú
  "Cần sửa" hoặc Xuất bản. Lộ trình chuyên gia + vì sao không làm hoa hồng nhiều tầng: `docs/KE-HOACH-CHUYEN-GIA.md`.
- [ ] TDG1. (2026-10-14) Sau khi PR "Tuổi làm nhà / hướng xấu năm / xông đất" merge: nếu Menu đầu trang đã sửa trong CMS thì thêm 3 menu con dưới "Khám phá": **/xem-tuoi-lam-nha**, **/huong-xau-nam**, **/tuoi-xong-dat**; gửi lại sitemap trong Search Console (thêm ~190 trang). Nếu nhà mình theo cách đếm Hoang ốc / Kim lâu khác (vd tính tuổi dương) thì báo em — đổi một hàm.
- [ ] HL1. (2026-10-13) Sau khi PR "Xem ngày tốt" merge + Render deploy engine: nếu anh đã tự sửa **Menu đầu trang** trong CMS (Giao diện website → Menu đầu trang) thì thêm menu con **"Xem ngày tốt" → /xem-ngay-tot** dưới mục "Bản thân" (menu mặc định trong code đã có; menu CMS đã lưu thì thắng menu mặc định). Search Console → Sitemaps → gửi lại `sitemap.xml` (thêm 15 trang lịch tháng + 43 trang số kép).
- [ ] CMS10. (2026-10-12) Sau khi PR "Giao diện website" merge + CMS Vercel redeploy (tự chạy migration): vào CMS → nhóm
  **Giao diện website** → *Điều hướng chân trang* (4 cột chân trang, mỗi link chọn Trang / Bài viết / Chuyên mục) và
  *Trang chủ & banner* (dải thông báo đầu trang, banner trang chủ, khối Bài viết mới + ghim bài, Bài viết liên quan).
  Bấm Lưu → hieuban.com đổi sau vài giây. Dải thông báo **không còn** ở /quan-tri/cai-dat (nếu anh từng đặt chữ ở đó thì đặt lại bên CMS; dòng cũ trong Supabase sẽ được xoá ở migration kế tiếp) (phân vai: `docs/KIEN-TRUC-CMS.md` mục 0).
- [x] SAO2. (anh báo xong bước 1–3 ngày 2026-10-13 — tài khoản đã bật, migration 0012 + 0013 đã chạy, khoá đã đặt) (2026-10-12) Cơ chế miễn phí ↔ Sao đã có code, **mặc định tắt**. Để bật (sau khi bật tài khoản mục F):
  1) Supabase SQL Editor chạy `supabase/migrations/0013_sao_2.sql` (sau 0012).
  2) Vercel web: `SUPABASE_SERVICE_ROLE_KEY` (đã cần cho payOS) + `SAO_KHOA_SECRET` (chuỗi ngẫu nhiên ≥ 32 ký tự,
     không dán vào chat) → Redeploy.
  3) /quan-tri/cai-dat → nhóm "Luận giải toàn bộ" bật thu Sao; nhóm "Hỏi đáp" bật giới hạn khi chi phí AI tăng.
  4) Xem tiền + người nạp ở /quan-tri/doanh-thu. Quy tắc + lộ trình: `docs/KE-HOACH-MIEN-PHI-VA-SAO.md`.
- [x] SAO3. (2026-10-14) **Nhiệm vụ kiếm Sao** (Lưu hồ sơ · Hỏi 3 câu · Mời 1 bạn → nhận Sao) đã có code, **mặc định tắt**:
  1) Supabase SQL Editor chạy `supabase/migrations/0014_nhiem_vu.sql` (sau 0013). Kiểm: `supabase/kiem_thu/da_chay_chua.sql`.
  2) Không cần khoá mới — dùng `SUPABASE_SERVICE_ROLE_KEY` đã đặt (để đếm câu hỏi của người đã đăng nhập).
  3) /quan-tri/cai-dat → nhóm "Nhiệm vụ kiếm Sao": xem mức (mặc định 5/5/5 Sao — cộng THÊM ngoài 10 Sao chào mừng và
     20+20 Sao mời) rồi bật "Thưởng Sao cho nhiệm vụ". Chưa bật: người đã đăng nhập vẫn thấy tiến độ, khách không thấy hộp.
  4) Câu hỏi chỉ được đếm từ lúc chạy 0014 (trước đó không có bộ đếm theo tài khoản).
- [ ] CMS11. (2026-10-12, CMS-2) Vercel project **cms** thêm `ENGINE_URL` + `ENGINE_API_KEY` (giống bên web) → Redeploy →
  khung **Trợ lý AI soạn nháp** ở cột phải trang viết bài chạy được (cần `OPENROUTER_API_KEY` trên Render).
- [ ] CMS12. (2026-10-12, CMS-2) Bật **xác thực 2 bước** cho chính anh: đăng xuất CMS → mở
  `https://cms.hieuban.com/admin/xac-thuc-2-buoc` sau khi đăng nhập → "Bật xác thực 2 bước" → thêm khoá vào Google
  Authenticator → nhập mã. Xong rồi mới đặt env `CMS_BAT_BUOC_MFA=1` ở Vercel cms → Redeploy (bắt buộc với Quản
  trị/Chủ biên). Mất điện thoại: một Quản trị khác đặt lại, hoặc em xoá cột MFA của tài khoản anh bằng SQL.
- [ ] CMS13. (2026-10-12, CMS-3/4) Sau khi PR merge + CMS redeploy: thử tạo **Trang đích** (Giao diện website → Trang đích)
  cho một chiến dịch (vd "Mời bạn tháng 11") → xuất bản → xem ở `hieuban.com/su-kien/{slug}`. Khi viết bài, mở khung
  **Gợi ý liên kết nội bộ** ở cột phải để chèn 2–5 link tới trang kiến thức/bài liên quan (tốt cho SEO).
- [ ] CMS14. (2026-10-12) **Kiểm thử go-live trên cms.hieuban.com** (CMS production đã deploy bản mới lúc 19:28 — trước đó
  bị kẹt ở bản #81 do lỗi bước bỏ qua build, đã sửa ở PR #90). Mất ~10 phút, làm theo thứ tự:
  1) Mở `https://cms.hieuban.com/admin` → thấy nhóm **Giao diện website** (Trang đích · Trang chủ & banner · **Menu đầu
     trang** · Điều hướng chân trang). Không thấy → nhấn Ctrl+F5; vẫn không → chụp màn hình Vercel project cms → Deployments.
  2) **Menu đầu trang** (sau khi PR menu merge): mỗi *Mục cha* có ô *Menu con* — thêm "Blog" → menu con trỏ tới Chuyên
     mục / Bài viết / Trang. Lưu → hieuban.com đổi sau vài giây (máy tính: rê chuột vào mũi tên; điện thoại: nút ☰ góc phải).
  3) **Điều hướng chân trang**: cột Kiến thức đã có "Blog" mặc định; thêm chuyên mục / trang đích nếu muốn.
  4) **Bài viết → Tạo mới**: viết thử một bài ngắn; cột phải có **Kiểm định** (chấm điểm), **Gợi ý liên kết nội bộ**
     (bấm "Tìm trang liên quan") và **Trợ lý AI soạn nháp** (dán một đoạn → Soạn nháp; cần CMS11). Xuất bản → mở
     `hieuban.com/blog/{slug}`: cuối bài có "Đọc tiếp" (bài liên quan theo nghĩa, cần ≥ 2 bài).
  5) **Trang đích → Tạo mới**: thêm khối Đầu trang, Thẻ công cụ, Danh sách bài viết, Hỏi đáp, Lời mời → Xuất bản →
     `hieuban.com/su-kien/{slug}`.
  Thấy chỗ nào lỗi: chụp màn hình gửi em. Em đã chạy đúng 5 bước này trên bản sao cục bộ (ảnh trong báo cáo QC).
- [ ] QHURL. (2026-10-19, quy hoạch URL phương án B) Sau khi PR merge + deploy:
  1) Search Console → Sơ đồ trang web → gửi lại `https://hieuban.com/sitemap.xml` (≈ 640 URL mới; URL cũ tự 308).
     Theo dõi báo cáo "Trang" 4 tuần: URL cũ chuyển dần sang "Trang có chuyển hướng" là đúng.
  2) CMS redeploy tự chạy migration `qh_url_doi_duong`: mọi "Trang website" + "Mẫu cụm trang" (kể cả bản ghi đè từng URL,
     `/la-so-mau`, `/huong-xau-nam`) **tự đổi sang đường dẫn mới, giữ nguyên chữ/ảnh anh đã sửa**. Sau đó bấm
     **Đồng bộ ngay** (Trang website). Chỉ khi log deploy CMS có dòng "TRÙNG đích bỏ qua" (đồng bộ lỡ chạy trước, đã tạo
     nháp trống ở URL mới) thì xoá nháp trống ở URL mới, đổi đường dẫn dòng cũ sang URL mới.
  3) Nếu đã tự sửa **Menu đầu trang / Điều hướng chân trang** trong CMS: đổi link `/huong-xau-nam` → `/phong-thuy/huong-xau-nam`,
     `/la-so-mau` → `/tu-vi/la-so-mau`, `/kien-thuc/…` → link mới (link cũ vẫn chạy nhờ 308 nhưng nên trỏ thẳng).
- [ ] ND7. (2026-10-22, ND-7 "Chữ trên trang") Sau khi PR merge, CMS redeploy tự chạy migration `nd_7_chu_tren_trang`
  (không cần biến mới). Thử ~5 phút:
  1) CMS → **Giao diện website → Trang website** → bấm **"Đồng bộ ngay"** (mang bảng chữ mới sang CMS + 6 mẫu cụm mới).
  2) Mở trang `/` → tab **"Chữ trên trang"**: mỗi dòng có chữ gốc + ô gõ chữ mới (vd sửa chip "30 giây · không cần tài
     khoản", 9 câu "Điểm mù", từng hàng bảng so sánh, thẻ 4 mảng) → **Xuất bản** → hieuban.com đổi sau vài giây. Để trống =
     chữ gốc; `*chữ*` = đoạn nhấn (vd tiêu đề `Bạn là *số mấy?*` giữ màu vàng); giữ nguyên `{ngay}`, `{ten}`… nếu có.
  3) Trang công cụ (`/than-so`, `/tu-vi`…): tab "Chữ trên trang" sửa dòng nhỏ trên tiêu đề, tiêu đề các mục, "Hỏi đáp cùng AI",
     "Kiến thức {mảng}", "Về công cụ {ten}".
  4) **Mẫu cụm trang** → "Xem ngày tốt · trang ngày" (và tháng, tuổi làm nhà, xông đất, hướng xấu năm): đổi tiêu đề cho cả
     cụm, thêm khối (banner, ảnh, video…). Riêng một ngày/năm: Trang website → Tạo mới → nhập đường dẫn (vd `/xem-ngay-tot/2027-02-17`).
  5) Tên + mô tả thẻ chủ đề ở `/kien-thuc`: sửa **H1 / Lời dẫn** của chính trang chủ đề (vd `/tu-vi/sao-o-cung`).
  Ảnh tải lên chỉ lưu lâu dài khi đã làm **CMS1** (bucket `cms-media`).
- [ ] ND7b. (2026-10-22, ND-7 đợt 2) Sau khi PR merge, CMS redeploy tự chạy migration `nd_7_dot_2_hinh_chu_chung` (không cần
  biến mới; xem trước dùng `CMS_PREVIEW_SECRET` đã có). Thử ~5 phút:
  1) Trang website → **"Đồng bộ ngay"** (mang bảng hình + chữ dùng chung sang CMS).
  2) Mở `/` → sửa một chữ → **Lưu nháp** (chưa xuất bản) → bấm **"Xem trước"**: web hiện bản nháp + dải "Đang xem bản nháp"
     (bấm "Thoát" để về bản công khai). Mẫu cụm cũng có "Xem trước" (mở một trang ví dụ của cụm).
  3) `/` → tab **"Hình trên trang"**: thay hình lớn đầu trang, 4 biểu tượng mảng (`/kham-pha`: 5 thẻ) bằng ảnh thư viện hoặc
     tải ảnh mới (ghi mô tả ảnh) → Xuất bản. "Về hình gốc" = hình vẽ cũ. Mẫu cụm có ô **"Ảnh chia sẻ"** (ảnh hiện khi dán link
     lên Facebook/Zalo) cho cả cụm — nên ảnh 1200×630.
  4) **Giao diện website → Chữ dùng chung**: nhãn + nút form "Họ tên / Ngày sinh / Xem con số của tôi", ô vào trang chủ, ô hỏi
     đáp, "Thử lại"; từ đợt 3 thêm nút góp ý cuối bài ("Có, khá trúng / Một phần / Chưa" — đổi chữ không lệch số Gate),
     "Đúng với mình / Chưa đúng", các nút chia sẻ (gửi, chép link, tải ảnh story), "Vì sao nói vậy" — sửa một lần, mọi trang
     đổi theo. Bấm "Đồng bộ ngay" sau mỗi lần web deploy có khoá mới.
  **Ảnh cần CMS1** (bucket `cms-media`): chưa làm thì ảnh tải lên có thể mất sau lần deploy CMS kế tiếp.
- [ ] ND45. (2026-10-19, ND-4/ND-5) Sau khi PR merge, CMS redeploy tự chạy migration `nd_4_5_anh_phap_ly`. Thử ~5 phút:
  1) **Trang pháp lý** (Trang website → `/dieu-khoan`…): sửa Mục / ngày hiệu lực → chọn "Thay đổi nội dung" + ngày mới
     → **tích ô "Tôi đã đối chiếu…"** → Xuất bản. Ô tự bỏ tích sau mỗi lần xuất bản (lần sau xác nhận lại). Đổi nội dung
     chính sách nên hỏi luật sư trước (mục E).
  2) **Trang kiến thức** (~600 trang): Giao diện website → **Mẫu cụm trang** → chọn cụm (vd "Trang con · Kinh Dịch") →
     thêm khối (Ảnh, Banner, Nút kêu gọi, Đoạn văn… — gõ `{tieu_de}` để chèn tên trang) → Xuất bản → áp cho cả cụm.
     Muốn riêng một URL: Trang website → Tạo mới → nhập đường dẫn → chọn "Ẩn khối mẫu" / "Thêm sau" / "Thay".
  3) **Ảnh**: tải ảnh vào Media (ghi "Mô tả ảnh"), rồi dùng khối **Ảnh** ở bất kỳ trang nào; trang Giới thiệu / Liên hệ /
     pháp lý chèn ảnh ngay trong Mục. Chữ của trang kiến thức (nghĩa sao, quẻ…) vẫn sửa ở `/quan-tri/tri-thuc` (git).
- [ ] ND23. (2026-10-14, ND-2/ND-3) Sau khi PR merge: CMS → **Giao diện website → Trang website** → mở một trang (vd `/tu-vi`,
  `/`, `/gioi-thieu`) → sửa Tiêu đề SEO / H1 / Lời dẫn / Đoạn giới thiệu / Hỏi đáp, thêm khối (Banner, Video, Nút kêu gọi…)
  → **Xuất bản** → hieuban.com đổi sau vài giây. Để trống ô nào = chữ cũ trong code; **gỡ xuất bản** = về nguyên bản.
  /gioi-thieu, /lien-he: sửa theo **Mục** (giữ đúng neo, vd `su-menh`, `nguon`). Video chỉ tải khi người đọc bấm phát.
  Nút kêu gọi có ô "Mã đo" → xem số bấm ở PostHog sự kiện `cms_khoi_bam`. Trang pháp lý + trang kiến thức: pha sau (ND-4, ND-5).
- [x] CMS15. (2026-10-13, ND-0/ND-1 — sửa nội dung từng trang) Sau khi PR merge, CMS redeploy tự chạy migration
  `noi_dung_trang`. Không cần biến mới (dùng `WEB_URL` + `CMS_WEBHOOK_SECRET` + `ENGINE_URL` đã có). Thử ~5 phút:
  1) CMS → **Giao diện website → Trang website** → bấm **"Đồng bộ ngay"** → danh sách hiện ~39 trang (công cụ, trang
     tĩnh, pháp lý, chủ đề) + **Mẫu cụm trang** (16 mẫu cho trang kiến thức). Lần sau tự đồng bộ mỗi ngày 08:00.
  2) **Điều hướng chân trang** → nhóm *Khối thương hiệu*: sửa lời giới thiệu / 3 cam kết / lời miễn trừ → Lưu →
     hieuban.com đổi sau vài giây; để trống = chữ cũ. Cuối trang có danh sách **"Sửa nội dung các trang trong chân trang"**.
  3) Mở một *Mẫu cụm trang* (vd sao ở cung) → xem trước chữ kho tri thức + nút **"Sửa nội dung này trong Kho tri thức"**
     (cần Q5 token GitHub để sửa được).
  Trang công cụ/trang tĩnh **chưa** đọc chữ từ CMS (pha ND-2, ND-3 làm tiếp) — sửa ở đó bây giờ chưa hiện lên web.
- [ ] CMS9. Ảnh/video: giữ **Supabase Storage** bây giờ, video đăng YouTube rồi chèn khối "Video YouTube"; chuyển R2
  khi vượt ~50 GB ảnh hoặc ~200 GB băng thông/tháng (`docs/LUU-TRU-MEDIA.md`).
- [ ] CG-a. Chốt **không làm hoa hồng nhiều tầng** (đa cấp dịch vụ bị cấm; Điều 217a BLHS) — thay bằng lộ trình chuyên
  gia + chia doanh thu theo kết quả của chính mình (`docs/KE-HOACH-CHUYEN-GIA.md` mục 1–2). Anh đồng ý thì nhắn em.

## TT. Thanh toán nạp Sao (kế hoạch + các bước bật: `docs/KE-HOACH-THANH-TOAN.md` mục 0b)

Code đã làm (2026-10-12, hình thức cá nhân): `/nap-sao`, payOS, webhook, đối soát, migration 0012, trang `/ung-ho`.
**2026-11-12: Pay2S thay payOS** — bước bật ở mục 4aq (TT-b cũ không làm nữa).

- [x] TT-0. Chạy migration **`0012_thanh_toan.sql`** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (sau khi bật tài khoản — mục F).
- [x] TT-b. ~~Đăng ký payOS~~ *(bỏ 12/11/2026: anh chọn Pay2S — làm theo mục 4aq)*.
- [ ] TT-g. **Ủng hộ bản Anh (PayPal)**: Vercel (dự án web) đặt `UNG_HO_PAYPAL` = email tài khoản PayPal nhận tiền (hoặc `paypal.me/tên`) rồi Redeploy — trang `/en/support` + nút ở chân trang bản Anh chỉ hiện khi có biến này. Email chỉ nằm ở env, không vào repo công khai. Nên dùng tài khoản PayPal Business khi khoản nhận tăng.
- [ ] TT-f. **Ủng hộ crypto**: Vercel đặt `UNG_HO_VI` = `USDT (TRC20)|<địa chỉ>;Bitcoin|<địa chỉ>` (tuỳ chọn
  `UNG_HO_NGAN_HANG` = `Ngân hàng|Số TK|Chủ TK`) → Redeploy → nút ủng hộ hiện ở chân trang, `/ung-ho`, cuối bài.
- [ ] TT-a. Hộ kinh doanh + MST (anh bổ sung sau) → em làm hoá đơn điện tử (TT-6), mở thẻ Visa (TT-3).
- [ ] TT-c. Thẻ Visa/Master/JCB: xem `docs/SO-SANH-CONG-THE.md` (SePay / VNPAY / OnePay cần đăng ký kinh doanh).
- [ ] TT-d. Luật sư rà điều khoản Sao + hoàn tiền; chọn nhà cung cấp hoá đơn điện tử.
- [ ] TT-e. Quyết bật tài khoản (mục F) — Sao cần gắn tài khoản.

## F. Khi nào muốn bật lại đăng nhập tài khoản (CHƯA cần — giữ để tra)

Làm đủ 4 việc dưới, nút Đăng nhập tự hiện, không cần sửa code:

1. **Supabase → Authentication → Sign In / Providers:** bật Email; Google (nhập Client ID/secret từ Google Cloud
   Console); Phone (SMS) tuỳ chọn, cần Twilio… có phí.
2. **Supabase → Authentication → URL Configuration:** Site URL = `https://hieuban.com`; Redirect URLs thêm
   `https://hieuban.com/**` và `https://www.hieuban.com/**`.
3. **Google Cloud Console** (nếu bật Google): OAuth consent screen → Authorized domains thêm `hieuban.com`;
   Credentials → OAuth client → Authorized JavaScript origins thêm `https://hieuban.com`. Redirect URI giữ
   `…supabase.co/auth/v1/callback`.
4. **Vercel** (Production) rồi Redeploy:

   | Biến | Giá trị |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL (Supabase → Project Settings → API) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | khoá `anon` / `publishable` |
   | `SUPABASE_SERVICE_ROLE_KEY` | khoá `service_role` (**tuyệt đối không** thêm tiền tố `NEXT_PUBLIC_`) — cho nút "Xoá tài khoản" |

5. **Email gửi thư đăng nhập (SMTP)**: email mặc định của Supabase chỉ gửi vài thư mỗi giờ. Đăng ký Resend / Brevo /
   Amazon SES gửi từ `no-reply@hieuban.com`, thêm bản ghi SPF/DKIM (TXT/CNAME) vào GoDaddy, rồi nhập vào
   Supabase → Project Settings → Authentication → SMTP Settings.

Ví Sao, link mời có thưởng chỉ chạy khi đã bật tài khoản.

**Render (engine)** — đặt khi cần, không liên quan đăng nhập:

| Biến | Giá trị | Khi nào |
|---|---|---|
| `OPENROUTER_API_KEY` | Khoá openrouter.ai | **Sau** khi chạy bộ 55 câu (mục D). Giới hạn lượt đã có (RL-1) |
| `LLM_LUOT_NGUOI_GIO`, `LLM_LUOT_TONG_GIO`, `LLM_LUOT_TONG_NGAY` | Mặc định 40 / 400 / 3000 | Hạn mức lượt AI: mỗi người mỗi giờ / tổng mỗi giờ / tổng mỗi ngày. Hết lượt thì người dùng vẫn nhận câu trả lời bản mẫu. Chỉ đặt khi muốn đổi |
| `NHAT_KY_HOI` + `SUPABASE_URL`, `SUPABASE_ANON_KEY` + **`NHAT_KY_KHOA`** | `1` + khoá Supabase + chuỗi ≥ 32 ký tự (mục 4q) | Muốn ghi câu hỏi đã lọc (không user_id/tên/ngày sinh) cho vòng tự cải thiện. Từ 0031 thiếu `NHAT_KY_KHOA` thì engine không ghi |
| `SENTRY_DSN` | Tuỳ chọn | Báo lỗi engine |

### 4q. Nhật ký hỏi đáp bằng khoá riêng (migration 0031) + sao lưu DB hằng tuần (2026-10-27)

- [ ] **Chạy migration 0031** (`supabase/migrations/0031_nhat_ky_khoa_rieng.sql`) trong SQL Editor — bỏ quyền ghi nhật ký
  của khoá anon công khai (người ngoài không ghi rác được nữa). Rollback: tệp `.down.sql` cùng tên.
- [ ] Tạo một chuỗi ngẫu nhiên: `openssl rand -hex 32` (hoặc trình tạo mật khẩu, ≥ 32 ký tự). Trong SQL Editor chạy
  `select dat_khoa_nhat_ky('<chuỗi đó>');` → trả `da_dat` (DB chỉ giữ mã băm).
- [ ] Render (engine) → Environment: thêm **`NHAT_KY_KHOA`** = đúng chuỗi đó → Save (engine tự khởi động lại). Chỉ cần
  khi bật `NHAT_KY_HOI=1`. Kiểm: hỏi một câu trên site → Table Editor `thanso_hoi_nhat_ky` có dòng mới.
- [x] **Sao lưu DB hằng tuần** (workflow `sao-luu-db`, Chủ nhật 03:17): anh đặt hai secret 10/12/2026; bản đầu
  `hbt-db-2026-12-10.tar.gpg` (4,2 MB, 206 bảng, có tài khoản) — Actions run 48553831205, giữ tới 14/01/2027.
  (Trước đó 5 lần chạy 07/11 → 06/12 báo xanh nhưng bỏ qua vì chưa có secret.) GitHub → repo → Settings → Secrets and variables →
  Actions → New repository secret:
  - `SUPABASE_DB_URL` = Supabase → Connect → **Session pooler** (cổng 5432, dạng
    `postgresql://postgres.<ref>:<mật khẩu DB>@aws-0-<vùng>.pooler.supabase.com:5432/postgres`) — không dùng "Direct
    connection" (máy GitHub không có IPv6).
  - `BACKUP_PASSPHRASE` = mật khẩu ≥ 20 ký tự, **cất thêm ở nơi khác** (trình quản lý mật khẩu) — mất là không mở được
    bản sao lưu.
  - Actions → `sao-luu-db` → **Run workflow** để thử ngay → bản `hbt-db-<ngày>.tar.gpg` ở mục Artifacts (giữ 35 ngày).
    Repo công khai nên tệp luôn được mã hoá AES-256 trước khi rời máy chạy.
- Khôi phục (khi cần, vào dự án Supabase MỚI hoặc DB thử, không bao giờ vào DB đang chạy): tải tệp → máy có `psql` +
  `gpg` → `BACKUP_PASSPHRASE='…' DICH_DB_URL='postgresql://…' supabase/sao-luu/khoi-phuc.sh hbt-db-<ngày>.tar.gpg` →
  script tự đếm dòng từng bảng so với lúc sao lưu. Đây là bản THỨ HAI, không thay mục bật sao lưu / PITR của Supabase.

### 4r. "Tháng của tôi" — migration 0032 (2026-10-29)

- [ ] **Chạy migration 0032** (`supabase/migrations/0032_nhat_ky_ghe.sql`, sau 0030) trong SQL Editor: bảng nhật ký ngày ghé
  theo tài khoản (ngày + số ngày cá nhân + lá đã lật — không ngày sinh), `diem_danh()` thêm hai tham số tuỳ chọn, huy hiệu
  "Đủ 9 nhịp". Chưa chạy thì web vẫn chạy bằng nhật ký trên máy (tổng kết tháng ghi "Đếm trên máy này"). Rollback: tệp
  `.down.sql` cùng tên. Kiểm: `/quan-tri` thẻ Migration báo 0032 đã chạy; mở `/hom-nay` khi đăng nhập → Table Editor
  `nhat_ky_ghe` có dòng hôm nay.

## D. Các việc còn lại — em làm gì, anh cần làm gì

- [x] ~~Gate 0 – 20–50 người thử~~ → anh chốt bỏ, mở công khai luôn. Thay bằng: sau 1–2 tuần có PostHog + GA4, gửi em
  ảnh/số funnel (vào trang → bắt đầu → xem xong → lưu hồ sơ) và góp ý để em đọc và đề xuất sửa.
- [x] **Phái tính tháng hạn Tử vi (lưu nguyệt):** đã làm 5 phái (`docs/LUU-NGUYET-TUVI.md`).
- [x] **Trang pháp lý + footer** (PL-1) · **giới hạn lượt AI** (RL-1) · **SEO kỹ thuật + bản .md cho bot AI** (SEO-D).

### D1. Chạy bộ 55 câu với AI thật — anh 3 phút, phần còn lại em làm
1. [ ] openrouter.ai → đăng nhập → **Credits** nạp 5 USD → **Keys** → Create key → chép.
2. [ ] GitHub → repo `hieubanthan` → **Settings → Secrets and variables → Actions → New repository secret**: tên
   `OPENROUTER_API_KEY`, giá trị là khoá.
3. [ ] Nhắn em "đã thêm khoá". **Em tự bấm chạy workflow llm-55** với 2 model, đọc báo cáo, sửa phần lỗi, rồi đề xuất
   bật AI cho mảng nào đạt ngưỡng. Khi đó anh chỉ cần thêm cùng khoá vào **Render → Environment** (`OPENROUTER_API_KEY`).

### D2. Hạ tầng — anh làm trên tài khoản của anh (em không có quyền vào Render/Sentry)
- [ ] **Báo sập + giữ engine không ngủ (miễn phí, 5 phút, làm trước):** uptimerobot.com → Add New Monitor → HTTP(s):
  1. `https://hieuban.com` — mỗi 5 phút;
  2. địa chỉ engine + `/health` (vd `https://hieubanthan-engine-sg.onrender.com/health`) — mỗi 5 phút.

  Gõ email anh vào mục Alert. Bonus: engine Render gói Free ngủ sau 15 phút không ai gọi — UptimeRobot gọi 5 phút/lần
  nên engine luôn thức, người vào đầu tiên không phải chờ 30–60 giây.
- [ ] **Render gói Starter Singapore (7 USD/tháng)** khi người dùng thật tăng (Free chỉ 512 MB RAM, dễ chậm khi
  nhiều người cùng xem lá số): Render → New → **Blueprint** → chọn repo (đọc sẵn `render.yaml`) → nhập
  `ENGINE_API_KEY` giống Vercel → Create. Xong đổi `ENGINE_URL` trên Vercel sang địa chỉ mới → Redeploy. Chi tiết:
  `docs/TRIEN-KHAI.md`.
- [ ] **Sentry (miễn phí, tuỳ chọn):** sentry.io → tạo 2 project (Next.js, FastAPI) → chép DSN → Vercel
  `NEXT_PUBLIC_SENTRY_DSN`, Render `SENTRY_DSN`. Code đã tắt gửi body/cookie/IP.
- [ ] **Sao lưu Supabase — CẦN NGAY (mở lại 27/10/2026):** tài khoản, ví Sao, đơn nạp, hội viên giờ chỉ nằm trong
  Supabase (không có bản gốc trong git). Gói Free không có bản sao lưu tải về được → lên **Supabase Pro** (sao lưu tự động
  hằng ngày, giữ 7 ngày). Trước khi lên Pro: Database → Backups (nếu có) hoặc chạy `pg_dump` hằng tuần.

### D3. Việc cần người thật
- [ ] **Thử la bàn đo hướng nhà trên điện thoại thật** (trang Phong thuỷ → "Đo hướng nhà"): một iPhone + một Android,
  đứng ở cửa nhìn ra ngoài, so với app la bàn của máy hoặc la bàn thật; lệch ≤ 15° là đạt. Nhắn em: máy gì, lệch bao
  nhiêu độ. Lệch nhiều thì em chỉnh.
- [ ] **Duyệt nội dung nháp AI:** quẻ, sao, chân dung thần số, hợp đôi theo quan hệ. Cần người có nghề đọc dần;
  duyệt xong file nào thì đổi `trang_thai` sang `da_duyet` (hoặc nhắn em danh sách, em đổi).
- [ ] **Phong thuỷ xem qua ảnh nhà:** phần không cần ảnh đã xong (form Khảo sát nhà, schema, luật, công cụ chấm).
  Anh hỗ trợ giúp em 3 việc:
  1. Thu **50–100 bộ ảnh nhà thật**: mỗi nhà 5–15 ảnh (mặt tiền, cửa chính nhìn vào, phòng khách, bếp, phòng ngủ, WC,
     cầu thang). Mỗi bộ có **phiếu đồng ý** theo `docs/MAU-DONG-Y-ANH-NHA.md`. Ảnh để ở Google Drive riêng, không gửi
     qua chat công khai.
  2. Với mỗi nhà, ghi lại: **độ hướng nhà** (đo bằng mục "Đo hướng nhà" trên web), phòng nào ở phương nào, và đánh
     dấu 18 câu hỏi dấu hiệu, chính là các câu trong form Khảo sát nhà. Em chuyển thành nhãn JSON.
     Hướng dẫn: `engine/fixtures/phongthuy_anh/README.md`.
  3. Chọn model thị giác trên OpenRouter để em chạy thử PT-V2 (dùng chung khoá OpenRouter ở D1).
- [ ] **PT-V2 "Để máy đọc ảnh" (2026-10-23, anh đã duyệt gửi ảnh tới dịch vụ AI bên thứ ba):** Render → dịch vụ engine →
  Environment → thêm `DOC_ANH_MODEL` (tuỳ chọn, mặc định `google/gemini-2.5-flash`; đổi model thị giác khác trên
  OpenRouter thì ghi tên vào đây). `OPENROUTER_API_KEY` đã có — có khoá là có đọc ảnh; chưa đặt khoá thì web tự báo
  "chưa bật", người dùng tích tay. Ảnh chỉ đi qua lượt gọi khi người dùng tự tích đồng ý, không lưu ở đâu. Chính sách
  riêng tư đã thêm dòng "Ảnh nhà để máy đọc" (hiệu lực 23/10/2026) — nhờ luật sư rà cùng mục E.

Vẫn **chặn cho tới khi qua cổng đánh giá**: thanh toán (mua Sao), cộng đồng, marketplace, app di động.

## L. Lộ trình đến Gate 2 (lập 2026-10-09)

Gate theo `docs/THIET-KE-UI.md` §2 và §9 (giả định G1–G4), hạ tầng theo `docs/KIEN-TRUC-VAN-HANH.md` §4.
**Ngưỡng có dấu (đề xuất) là em đề xuất — anh chốt.** Đọc số khi đủ **≥ 300 người bắt đầu bài đọc**
(`reading_started`), ít hơn thì số dao động quá mạnh.

| Cổng | Câu hỏi | Đo bằng (PostHog) | Ngưỡng |
|---|---|---|---|
| **Gate 1** — bài đọc có giá trị | Người ta có đọc hết và thấy hữu ích? | `reading_completed / reading_started` (G1) · tỉ lệ "có giúp" trong `feedback_submitted` (G4) · `profile_created / reading_completed` | ≥ 50% đọc hết (đề xuất) · ≥ 60% "có giúp" (đề xuất) · ≥ 20% lưu hồ sơ (đề xuất) |
| **Gate 2** — tự lan truyền | Người đọc có mang người khác đến? | `share_created / reading_completed` (G2) · K = `referral_signup / share_created` (G3) | ≥ 8% chia sẻ · K > 0,15 |

Qua Gate 2 → mới mở **giai đoạn 2 hạ tầng + thu tiền** (Vercel Pro, Supabase Pro, cổng AI, thanh toán Sao).

**Đọc số ở đâu (2026-10-13):** `/quan-tri/tang-truong` → khung **Gate 1 · Gate 2** tự tính 5 tỉ lệ, so ngưỡng đề xuất,
báo "chưa đủ mẫu" khi < 300 người bắt đầu, và bảng **theo mảng** (Thần số, Tử vi, Bát tự, Kinh Dịch, Phong thuỷ, Hợp
đôi, Hôm nay) để thấy mảng nào rơi nhiều nhất — anh không cần tự dựng funnel trong PostHog (chỉ cần làm Q8: khoá
PostHog cá nhân). Định nghĩa sự kiện đã sửa cho đúng nghĩa cổng: `reading_started` = kết quả của một mảng hiện ra
(trước đây gắn vào lúc lưu hồ sơ → tỉ lệ sai), `reading_completed` = cuộn tới cuối bài đọc VÀ đã ở lại ≥ 10 giây, mỗi phiên một lần mỗi mảng; "lưu hồ sơ" = chủ động lưu
vào tài khoản (chưa bật tài khoản thì bảng ghi "chờ số");
góp ý 1 chạm có ở MỌI mảng; `landing_viewed` ở mọi trang vào đầu tiên (không chỉ trang chủ); link chia sẻ "Hôm nay" mang
mã → bạn bè tạo hồ sơ được tính `referral_signup` (K). Bảng Gate chỉ tính sự kiện từ bản đo mới (`gate_v1`, từ 2026-10-13) — số cũ không trộn vào.

**Bước 1 — tuần này (anh):**
- [ ] Render: kiểm dịch vụ engine đang ở **Singapore + Starter** (mục D2); `/health` có `"khoa_engine": true` (mục 4b).
- [ ] UptimeRobot 2 monitor (mục D2) — 5 phút.
- [ ] Hộp thư `contact@hieuban.com` (mục E) — địa chỉ này đang in trên footer và trang pháp lý.
- [ ] Sitemap chuyển **Success** trong Search Console (mục H1).

**Bước 2 — tuần 1–2 (anh 3 phút + em làm):** chạy bộ 55 câu với AI thật (mục D1) → em sửa lỗi → bật
`OPENROUTER_API_KEY` trên Render cho mảng đạt ngưỡng. Hỏi đáp có AI là phần giữ chân chính sau bài đọc.

**Bước 3 — tuần 1–4 (lấy người đến, anh):** đăng bài/clip giới thiệu thần số (Facebook, TikTok, nhóm Zalo) dẫn về
trang chủ — mỗi tuần vài bài; Search Console + IndexNow lo phần tìm kiếm. Mục tiêu: đủ 300 `reading_started`.

**Bước 4 — khi đủ số (em):** anh gửi em ảnh funnel PostHog (Insights → Funnel: `landing_viewed` → `reading_started` →
`reading_completed` → `profile_created` → `share_created`) + số góp ý. Em đọc, chỉ ra bước rơi nhiều nhất, đề xuất sửa
UI/nội dung, làm PR; đo lại 1–2 tuần. Lặp tới khi qua Gate 1.

**Bước 5 — Gate 2:** đo chia sẻ + K-factor (link mời hợp đôi đã chạy, không cần tài khoản). Nếu dưới ngưỡng: em đề
xuất sửa thẻ chia sẻ / lời mời. Thưởng Sao khi mời bạn **cần bật tài khoản** (mục F) — chỉ bật khi anh muốn thử đòn bẩy này.

**Trước khi thu tiền (song song, anh + luật sư):** mục E — danh nghĩa vận hành, MST, thông báo Bộ Công Thương,
luật sư rà 3 trang pháp lý, hồ sơ chuyển dữ liệu ra nước ngoài. Thiếu phần này thì **không** bật bán Sao dù đã qua Gate 2.

## TV-V2. Nâng cấp Tử vi (2026-10-19)
- [ ] Sau khi PR TV-V2 merge + Render deploy engine: mở `/tu-vi`, thử 4 khối mới (Đường bay tứ hoá, 3 tháng tới, Định giờ sinh, Xem lá số 2 người — nay có điểm tham khảo hợp – khắc) với lá số của anh.
- [x] Quyết: lưu "Không biết giờ" vào tài khoản — **đã chốt: lưu** (migration 0015 nới `do_tin_gio` nhận `unknown`).
- [x] Quyết: định giờ hiện khoảng giờ theo **giờ đồng hồ** nơi sinh (kèm dòng "theo giờ lịch" khi lệch) — **đã chốt**; chế độ 12 canh: Tý = 00:00–00:59 ngày đã nhập, nhập 23:xx thì thêm ứng viên "Giờ Tý muộn" — **đã chốt**.
- [x] Chạy migration `supabase/migrations/0015_do_tin_gio_unknown.sql` *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* trên Supabase → SQL Editor (sau 0007). Kiểm bằng `supabase/kiem_thu/da_chay_chua.sql` (dòng 0015). Chưa chạy thì web vẫn lưu được, chỉ là "Không biết giờ" lưu như chưa có giờ.

## LG-ĐS. Luận giải Tử vi đời sống + tầng HỌC Tử vi (2026-10-21, `docs/LUAN-GIAI-DOI-SONG.md`)
- [x] Supabase → Database → Extensions → bật **vector** (schema `extensions`), rồi chạy `supabase/migrations/0017_tuvi_hoc.sql` *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (sau 0015, 0016). Kiểm bằng `supabase/kiem_thu/da_chay_chua.sql`.
- [ ] Vercel (web): đã có `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_*`, `SAO_KHOA_SECRET` (hoặc `LOI_MOI_SECRET`, ≥ 16 ký tự) — thiếu thì kiểm chứng / lưu bài / kho vectơ tự tắt, trang không lỗi. Tuỳ chọn `Y_DINH_NGUONG` (mặc định 0,82).
- [ ] Sau khi chạy 0017: `/quan-tri/hoc` → bấm **"Dựng kho vectơ"** một lần (làm lại khi kho câu hỏi đổi).
- [ ] Cập nhật Chính sách quyền riêng tư: bài luận lưu (12 tháng, chỉ khi bấm Lưu/bật Tự lưu), phiếu "Đúng với mình" (24 tháng, khoá ẩn danh), câu hỏi đã lọc lưu khi người dùng chọn chủ đề / xác nhận "đúng ý tôi hỏi".
- [ ] Deploy engine Render rồi mở `/tu-vi` → "Luận giải toàn bộ" với lá số của anh, đọc thử 12 chương.
- [ ] Quyết (khi rảnh): Mệnh vô chính diệu gặp Tuần/Triệt — Nam phái thường coi là tốt, hiện bài vẫn ghi "việc đến chậm". Giữ hay đổi?

## Phiên 2026-10-21 — Xem lá số 2 người, 3 tháng tới, Bát tự đời sống, thẻ chia sẻ QR, CTA cuối trang, Vận hạn
Việc kỹ thuật đã xong trên nhánh `claude/confident-heisenberg-08dtom` (chi tiết: các dòng HN-2N, NHIP-2, BT-ĐS, TCS-1,
CTA-1, VH-1 trong CLAUDE.md). Việc của anh:
- [ ] Sau khi merge + Render deploy engine (ENGINE_VERSION 0.1.5): mở `/tu-vi` và `/bat-tu` với lá số của anh — đọc
  "Xem lá số 2 người" (điểm tham khảo), "3 tháng tới", luận giải toàn bộ (chương mới "Vận hạn & điều nên tránh"),
  khối "Điều ngày sinh còn kể về bạn" cuối trang; thử tạo thẻ "5 mảnh ghép làm nên tôi" + trò đoán số trên điện thoại.
- [x] Quyết: thêm loại kiểm chứng `hai_nguoi` *(đã làm: HN-2N-KC, migration 0021)* (migration nhỏ sau 0017) để bật nút "Đúng với mình" cho phần 2 người.
- [x] Quyết: Tử vi "3 tháng tới" — Kỵ tháng rơi THẲNG vào Mệnh / Tài Bạch / Quan Lộc → **có gắn "Cần thận trọng"**
  (anh chốt 2026-10-22, đã làm: luật `ky_nhap_cung_chinh`).
- [x] Quyết 4 ý tưởng nạp Sao cần migration *(đã làm: SAO-V, migration 0025 — tặng chương, hoa hồng, chuỗi ngày, thu Sao theo mảng)* (`docs/MUC-TIEU-TANG-TRUONG.md`): tặng bạn một chương đã mở · thưởng Sao
  chuỗi ngày ghé · thưởng mời gắn lần nạp đầu · gói Sao theo dịp.
- [x] Quyết (khi rảnh): Bát tự — "cách nào đúng với mình" → đã làm theo đề xuất của em (2026-10-22): khối "Cách nào đúng
  với bạn?" trên `/bat-tu` hỏi lại những năm đã qua mà hai cách đọc khác nhau (`docs/LUAN-GIAI-DOI-SONG.md` mục 9).
- [ ] **Tìm người rành Tử Bình duyệt bảng hỷ/kỵ theo cách cục** — phiếu duyệt + phân tích tác động sẵn ở
  `docs/DUYET-HY-KY-BAT-TU.md` (mục 3 có 3 nghi vấn ưu tiên: Chính Quan, Tài cách thân nhược, Thực Thần thân nhược).
  Ước 1–2 giờ đọc + điền cột "Ý kiến chuyên gia". Gửi lại cho em để áp bằng PR (có đo trước/sau).
- [x] Đại vận "đang đi" tính theo ngày khởi vận (anh giao 2026-10-22, đã sửa).
- [ ] Nhờ luật sư rà thêm: điểm "Xem lá số 2 người" ghi rõ là tham khảo; chương Vận hạn dùng "Nên tránh / Nên làm",
  không doạ, không vật phẩm.

## PT-KD-ĐS. Nâng cấp Phong thuỷ + Kinh Dịch (2026-10-21, `docs/NANG-CAP-PHONG-THUY-KINH-DICH.md`)

- [x] **Đọc mục 3 (đề xuất kiến trúc) và duyệt từng ý** *(đã duyệt + làm: KC-1…KC-5)*: khuôn bài đọc chung mọi mảng · "hồ sơ nhà" lưu trên máy · chip ý định dùng
  chung · nhắc ứng kỳ opt-in · tín hiệu ngầm thay bình chọn. Em chưa làm mục nào trong 5 mục này.
- [ ] **Bảng lưu nguyệt trong tài liệu Drive lệch quy tắc chuẩn** (2024 Thìn ghi tháng Dần nhập trung 8; sách Thẩm thị: 5). Em dùng quy
  tắc chuẩn; nếu anh có nguồn khác cho bảng đó, báo em để thêm công tắc phái.
- [ ] Sau khi merge: mở `/kinh-dich` hỏi "Tôi nên mua hay bán căn nhà này?" → phải thấy câu hỏi lại trước khi gieo; mở `/phong-thuy` →
  khối "Nhà của bạn" dưới phần Đo hướng.

## KC. Hồ sơ nhà · nhắc việc · CTA (2026-10-21, đợt 2 của PT-KD-ĐS)

- [x] **Chạy migration 0018** `supabase/migrations/0018_ho_so_nha_nhac_viec.sql` *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (rollback `.down.sql`): bảng `ho_so_nha` (lưu nhà
  vào tài khoản) + `nhac_viec` (mốc nhắc trong tài khoản). Chưa chạy thì hai nút "Lưu nhà vào tài khoản" / "cả trên tài khoản" báo
  "máy chủ chưa bật" — mọi thứ khác vẫn chạy trên máy người dùng.
- [x] **Web Push**: anh duyệt GĐ1 (2026-10-21) — em đã làm (PR #112), việc của anh ở mục **WP** cuối file.
- [x] **Bật thu Sao theo mảng** *(đã làm: SAO-V — công tắc `luan_giai.thu_sao.{thanso,tuvi,battu}` ở /quan-tri/cai-dat)*: đọc `docs/Y-TUONG-VIRAL-VA-NAP-SAO.md` mục C.1 — hiện công tắc `luan_giai.thu_sao` là chung; anh
  chốt có tách theo mảng (Bản đồ con số + Tử vi trước) không, em làm công tắc ở /quan-tri/cai-dat.
- [ ] Sau khi merge: mở `/hom-nay` sau khi đã đo hướng nhà ở `/phong-thuy` → thấy thẻ "Tháng này nhà bạn"; cuối mỗi bài đọc có khối
  gợi mở + luận giải + rủ bạn + ủng hộ.

## WP. Nhắc việc qua thông báo điện thoại — Web Push GĐ1 (2026-10-21, `docs/NHAC-VIEC-VA-WEB-PUSH.md` mục 2b)

- [x] **WP1. Chạy migration** trên Supabase → SQL Editor, theo thứ tự: `0018_ho_so_nha_nhac_viec.sql` (nếu chưa) rồi
  `0019_push_dang_ky.sql`. Kiểm bằng `supabase/kiem_thu/da_chay_chua.sql` (dòng 0018, 0019 = true). Rollback: `.down.sql` cùng tên.
- [x] **WP2. Tạo khoá VAPID (một lần)**: máy có Node → trong thư mục `web` chạy `node scripts/tao-khoa-vapid.mjs` → in ra 3 dòng
  `VAPID_PUBLIC_KEY=…`, `VAPID_PRIVATE_KEY=…`, `VAPID_SUBJECT=mailto:contact@hieuban.com`. **Không dán khoá vào chat/git.**
  (Không có Node: nhờ em chạy rồi anh tự đổi lại sau cũng được, nhưng tốt nhất anh tự chạy để khoá riêng chỉ anh có.)
- [x] **WP3. Đặt env trên Vercel** (project web → Settings → Environment Variables → Production + Preview): 3 biến trên. Kiểm
  `CRON_SECRET` đã có (≥ 16 ký tự, cùng biến cron dọn dữ liệu) và `SUPABASE_SERVICE_ROLE_KEY`. → **Redeploy**. Đổi khoá VAPID về
  sau = mọi thiết bị đã bật phải bật lại.
- [ ] **WP4. Thử trên Android/máy tính**: đăng nhập → `/kinh-dich` gieo một quẻ → ở "Mốc đáng để ý" bấm **Nhắc tôi hôm đó** →
  `/hom-nay` (hoặc `/tai-khoan`) bấm **Bật nhắc trên điện thoại** → cho phép. Muốn thấy thông báo ngay không chờ 8h sáng: tạo một
  mốc đúng ngày hôm nay rồi Vercel → project web → Settings → Cron Jobs → `/api/cron/hang-ngay` → **Run** (cron ngày đã gộp gửi nhắc + dọn dữ liệu vì
  Hobby chỉ cho 2 cron). Kết quả trả về dạng `{"nhac":{"nguoi":1,"ok":1,…},"don":{…}}`; mỗi người chỉ 1 thông báo/ngày nên chạy lại sẽ ra `nguoi: 0`.
- [ ] **WP5. Thử trên iPhone** (iOS 16.4+): Safari mở hieuban.com → Chia sẻ → **Thêm vào màn hình chính** → mở từ biểu tượng →
  đăng nhập → Hôm nay → Bật nhắc. (Safari thường không có nút — đúng như thiết kế, trang sẽ hiện hướng dẫn 2 bước.)
- [ ] **WP6. Luật sư rà** dòng mới trong Chính sách quyền riêng tư (mục dữ liệu + bên xử lý: dịch vụ thông báo của trình duyệt),
  ngày hiệu lực đã đổi 21/10/2026. Nếu anh đã sửa trang này trong CMS thì thêm hai dòng đó ở CMS (CMS thắng code).

## PT-81 · HỌC-ĐS · kiến trúc Drive (2026-10-22)
- [x] **Quyết bảng Q1–Q8** — anh chốt làm Q1 → Q7, không Q8 (đã làm xong cùng ngày, mục Q1–Q7 bên dưới).
- [ ] Đọc lướt `docs/VONG-TU-CAI-THIEN.md` mục 3 (ranh giới máy / người) — nếu anh muốn máy được làm thêm điều gì (vd tự đổi
  phái đọc mặc định theo tín hiệu ngầm), báo em để ghi thành quyết định.
- [ ] Sau deploy: mở `/phong-thuy` → "Nhà của bạn" nhập hướng 180, năm 2008 → chương 2 có đoạn "Hướng tinh … tiền bạc" và
  "năm nên chủ động hơn"; dưới mỗi hộp có nút "Đúng với mình / Chưa đúng" (Phong thuỷ, Kinh Dịch nay cũng có). Số "x%" chỉ
  hiện khi migration 0017 đã chạy và mã đủ 30 phiếu.
## Q1–Q7 · đồ thị theo ý định · lưu ý lửa điện (2026-10-22, `docs/DANH-GIA-KIEN-TRUC-PHONG-THUY-DRIVE.md` mục 6)
- [x] **Chạy migration `0022_kiem_chung_sau_de_xuat_luat.sql`** *(đánh dấu 27/10/2026: anh báo xong việc, thẻ "Migration Supabase" ở /quan-tri báo Đủ — nếu chưa đúng thì bỏ dấu)* (sau 0017 và 0021; rollback `.down.sql`). Kiểm bằng
  `supabase/kiem_thu/da_chay_chua.sql` (dòng 0022 = true). Chưa chạy: Hôm nay vẫn hỏi lại sau 30 ngày, phiếu chỉ lên PostHog;
  `/quan-tri/hoc` khối "Đề xuất luật" báo chưa đọc được.
- [ ] **Deploy engine Render trước web** (route mới `/v1/phongthuy/huong-ban-do`, `/v1/phongthuy/do-thi/{ý định}`, BoCuc 0.2 `mat_bang`,
  `goc_nhin`, `y_dinh` — web gửi trường mới, engine cũ sẽ 422).
- [ ] **Thử sau deploy**: `/phong-thuy` → Khảo sát nhà: chọn "Căn hộ chung cư", tích "Vẽ mặt bằng", tô ô, đặt Cửa hàng 1 / WC giữa /
  Ban công hàng cuối → kết quả báo "Nhà vệ sinh ở vùng giữa nhà", "Cửa chính nhìn thẳng ra ban công", nhãn **Xử lý trước**, việc
  0 đồng / ít tiền / sửa chữa, hai luật căn hộ. Nhà của bạn: chọn một điều băn khoăn → mục "Theo điều bạn đang băn khoăn"; chương
  Việc nên làm có nút "xếp theo chi phí". Đo hướng: "Lấy hướng từ bản đồ" dán hai toạ độ.
- [ ] **Thử phiếu sau 30 ngày**: bấm "Đúng với mình" ở một hộp Nên để ý; muốn thử ngay thì trong DevTools sửa `ngay` của
  `localStorage["hbt.kc_sau.v1"]` lùi 35 ngày rồi mở `/hom-nay` → hộp "35 ngày trước bạn thấy đúng điều này".
- [ ] **Đọc 7 luật thực hành** ở `engine/app/kb/data/phongthuy_kb.json` → `quy_tac_thuc_hanh` (nháp AI viết lại từ Drive) và
  20 câu "giải thích theo đời sống" (`bo_tri[*].giai_thich_hien_dai`) — sai chỗ nào sửa ở Kho tri thức.
- [ ] Ý tưởng mới em ghi ở `docs/DANH-GIA-KIEN-TRUC-PHONG-THUY-DRIVE.md` mục 7 — anh tích cái nào em làm cái đó.

## WP-GĐ2. Sáng nay của bạn · mốc lịch · hỏi lại hôm qua · mời cài app (2026-10-22)

- [x] **WP7. Chạy migration `0020_push_tuy_chon.sql`** (sau 0018, 0019; rollback `.down.sql`). Kiểm bằng `supabase/kiem_thu/da_chay_chua.sql`
  (dòng 0020 = true). Chưa chạy thì nhắc mốc tự đánh dấu vẫn gửi, chỉ phần tuỳ chọn (sáng nay, mốc lịch) ẩn đi.
- [x] **WP8. Deploy engine Render** (route mới `/v1/push/sang-nay`) **trước** khi merge web — web gọi engine trong cron sáng.
- [ ] **WP9. Thử**: điện thoại Android đã bật nhắc → Tài khoản → tích "Sáng nay của bạn" (cần đã lưu hồ sơ vào tài khoản) →
  Vercel → Cron Jobs → `/api/cron/hang-ngay` → Run → nhận một thông báo "Sáng nay của bạn · Ngày cá nhân N". Hôm trước chọn một
  ý định ở "Hôm nay bạn định làm gì?" thì thông báo có thêm hai nút "Đúng với mình / Chưa đúng".
- [ ] **WP10. Thử cài app**: Chrome Android/máy tính mở `/hom-nay` hai ngày khác nhau → thấy thẻ "Mở Hiểu Bản Thân nhanh hơn mỗi
  sáng" → Cài. iPhone: thẻ hướng dẫn 2 bước. Sau 1–2 tuần xem `/quan-tri/tang-truong` (PostHog `pwa_*`, `landing_viewed.app`).
- [ ] **WP11. Luật sư rà** dòng "Mốc nhắc, thiết bị và tuỳ chọn nhận thông báo" + dòng Tiện ích trong Chính sách quyền riêng tư
  (hiệu lực 22/10/2026). Nếu đã sửa trang này trong CMS thì thêm ở CMS (CMS thắng code).
- [ ] **WP12. Quyết Vercel Pro** trước khi bật thu Sao / muốn chọn giờ nhận thông báo (Hobby: 2 cron, cấm thương mại).
- [ ] BLOG7. (2026-10-26) Sau khi PR "BLOG-7 chuẩn hoá bài NotFair" merge + CMS deploy (migration tự chạy): vào CMS → Bài viết → mở khung
  "Bài trao đổi NotFair" → nếu còn bài chưa nhập bấm "Nhập tất cả". Khung **"Chuẩn hoá SEO / GEO bài NotFair"** (đầu danh sách
  Bài viết, luôn hiện) → bấm **Audit** để xem trước sẽ sửa gì (chưa ghi), rồi **"Chuẩn hoá SEO tất cả"** (chạy lại an toàn).
  Mỗi bài thành bản nháp "Gửi duyệt": đọc "Ghi chú của Chủ biên" (danh sách thay đổi + điểm trước → sau), xem ảnh bìa nền sáng,
  sửa chữ nếu cần, bấm **Xuất bản**. Đường dẫn có dấu cũ tự chuyển 308 sang đường dẫn không dấu. Sau khi xuất bản hết: Search Console →
  gửi lại `sitemap.xml`. Nếu NotFair (đối tác) phản hồi link kiểm tra bị chuyển hướng → báo em, em đặt lại slug gốc cho bài đó.

## EN-V3. Kế hoạch nâng cấp engine (2026-11-01, `docs/KE-HOACH-NANG-CAP-ENGINE.md` mục 4)

- [ ] Chốt 3 sửa đổi biên làm đổi kết quả cũ (lên `ENGINE_VERSION` 0.1.6): giờ miền Nam 1947–1955 · giờ Tý muộn ngày cuối
  tháng âm · múi giờ nơi sinh ở nước ngoài cho Bát tự. Em khuyên làm cả ba.
- [ ] Chọn mô hình AI diễn đạt mới qua OpenRouter (mặc định hiện `anthropic/claude-3.5-sonnet` đã cũ) — đặt env `OPENROUTER_MODEL`.
- [ ] Hỏi luật sư: Luật Trí tuệ nhân tạo 134/2025 (hiệu lực 01/3/2026) về nhãn "nội dung AI" cho "Hỏi đáp chuyên sâu".
- [ ] Quyết từng sản phẩm mới ngoài 4 mảng: báo cáo chủ đề giá thấp · đặt tên con · sổ người thân · bản đồ nhóm · xem số SIM/biển số · Tarot · đọc thành tiếng.
- [ ] Duyệt thứ tự EN-1 → EN-6 (em đề xuất làm EN-1 an toàn + đúng ngay).

## GN-2. Ô "Góc nhìn chuyên gia" để anh tự viết (2026-11-12, thay cho việc em viết "kinh nghiệm" hộ)

- [ ] **GN2-1.** Vào `/quan-tri` → **Kho tri thức** → tệp **"Góc nhìn chuyên gia — ô để anh tự viết (42 trang)"** (`goc_nhin.json`). Mỗi trang có
  4 phần: `trang` (tên), `goi_y` (3 câu hỏi gợi ý, không hiện công khai), **`noi_dung`** (để trống — anh viết 2–4 câu kinh nghiệm THẬT của
  anh, 60–800 ký tự) và **`ngay`** (gõ `2026-11-12` kiểu năm-tháng-ngày). Bấm **Xuất bản** → mở PR → CI kiểm luật → anh merge là hiện khung
  "Góc nhìn chuyên gia" dưới "Trả lời nhanh" của đúng trang đó. Ô trống thì web không hiện gì.
- Luật nội dung (CI chặn nếu vi phạm): không phán ("sẽ phá sản", "định mệnh"…), không tên bệnh / tuổi thọ, không vật phẩm / giải hạn, không
  link / số điện thoại. Em chỉ sửa chính tả khi anh nhờ, không thêm ý. Điền ô **không** tự biến trang thành "đã thẩm định" — thẩm định vẫn
  là việc riêng anh quyết (Phòng duyệt → `scripts/ap_duyet.py`).
- Gợi ý cách làm nhanh: mỗi trang kể MỘT tình huống anh thật sự đã gặp (ẩn danh) hoặc một điều anh thấy khác sách; 5–10 phút/trang; làm
  trước 14 chính tinh + 12 cung + 3 trang dấu hiệu nhà đang có hiển thị.
- Bài viết blog trong CMS: đã có sẵn mục chữ ký "Chuyên gia là tác giả / thẩm định" (anh tự tích xác nhận) — không cần ô riêng.

## META-QC. Đo quảng cáo Meta: sự kiện chuẩn + API chuyển đổi (2026-11-16)

- [ ] **MQ-1.** Chạy migration **0038** (`supabase/migrations/0038_meta_capi.sql`) trong Supabase → SQL Editor. Bảng `meta_don` chỉ máy chủ đọc
  được, tự xoá sau 8 ngày. Kiểm: `/quan-tri` thẻ "Migration Supabase" có dòng 0038 đã chạy.
- [ ] **MQ-2.** Meta Events Manager → chọn Pixel `2153819128819535` → **Settings** → **Conversions API** → **Generate access token** → chép vào
  Vercel (dự án web) env **`META_CAPI_TOKEN`** (Production) → Redeploy. Chưa đặt thì web vẫn chạy, chỉ không gửi từ máy chủ.
- [ ] **MQ-3.** (Thử trước khi chạy quảng cáo) Events Manager → **Test events** → chép mã thử (dạng `TEST12345`) vào env
  **`META_CAPI_TEST_CODE`** → nạp thử một gói nhỏ → thấy "Purchase" hai nguồn (Browser + Server) gộp một ("Deduplicated"). Thử xong **xoá**
  env này (để nguyên thì sự kiện thật chỉ hiện ở mục thử).
- [ ] **MQ-4.** Events Manager → **Aggregated Event Measurement / Web events** xếp ưu tiên: Purchase > InitiateCheckout > Lead > ViewContent.
- [ ] **MQ-5.** Chạy quảng cáo: tuần đầu tối ưu theo **Lead** (tạo hồ sơ) vì đơn nạp còn ít; khi ~50 Purchase/tuần thì chuyển tối ưu theo
  **Purchase / giá trị**. Gắn link quảng cáo `?utm_source=facebook&utm_campaign=<tên>` (fbclid Meta tự thêm). Xem phễu người đến từ quảng
  cáo ở `/quan-tri/tang-truong` → khung "Người đến từ quảng cáo Meta" (cần khoá PostHog như các khung khác).
- [ ] **MQ-6.** Xác minh tên miền: web đã có sẵn thẻ `facebook-domain-verification` trong `<head>` (mã `yc7164ai9ptzswsj79rn9aen2eduk8`,
  env `FACEBOOK_DOMAIN_VERIFICATION` ghi đè). Sau khi bản mới lên production: Business Settings → Brand safety → Domains → hieuban.com →
  **Verify Domain** (chọn "Add a meta-tag").
- [ ] **MQ-7.** Pixel Hieuban → Settings → tắt **Automatic advanced matching** (bật thì Meta tự đọc ô nhập như email — trái Chính sách riêng tư).
- Chữ quảng cáo: không ngầm nói biết đặc điểm riêng của người xem ("Bạn đang buồn chuyện tình cảm?") — chính sách Meta; nên viết "Xem lá số
  Tử vi của bạn", "Năm 2027 của tuổi …".

## CRO-1. Quảng cáo → nạp Sao: 0 đơn sau 1,23 triệu ₫ (2026-11-22, `docs/CRO-1-QUANG-CAO-NAP-SAO.md`)

Code đã sửa trong PR CRO-1 (lỗi hộp thoại Thần số, giá bằng ₫, đăng nhập trong app Facebook, Bát tự, thanh mở khoá, gói 59k,
pixel chặn localhost, AddToCart). Việc của anh, theo thứ tự:
- [x] **CR-1.** Merge PR → Vercel deploy web.
- [x] **CR-2.** Supabase → SQL Editor → chạy **`supabase/migrations/0040_goi_lan_dau.sql`** (sau 0039). Kiểm: `/quan-tri` thẻ Migration có 0040.
- [x] **CR-3.** `/quan-tri/cai-dat` → nhóm "Nạp Sao" → **bật "Bán gói Lần đầu (59.000 ₫ / 59 Sao)"**. Bật luôn "Tặng Sao lần nạp đầu" nếu chưa.
- [ ] **CR-4.** Vercel (web) env `NEXT_PUBLIC_DANG_NHAP`: để **`facebook,zalo,google`** (Facebook đứng đầu khi khách mở trong app
  Facebook/Instagram — Google bị chặn trong trình duyệt nhúng). Zalo cần `ZALO_APP_ID` + `ZALO_APP_SECRET` (docs/DANG-NHAP.md). Redeploy.
- [ ] **CR-5.** Làm MQ-1, MQ-2 ở mục META-QC dưới (migration 0038 + `META_CAPI_TOKEN`) — hiện API chuyển đổi chưa từng gửi sự kiện nào.
- [ ] **CR-6.** Events Manager → tạo **Custom Conversion "Lead – hieuban"** (sự kiện Lead, URL chứa `hieuban.com`) — loại sự kiện thử cũ.
  Mở tab **Diagnostics** (đang báo 2 lỗi) xem là gì, gửi em nếu cần sửa code.
- [x] **CR-7.** Ads Manager — chiến dịch "BAT TU|CTW" (đang tối ưu Lượt xem trang đích → Meta mang người bấm cho vui):
  1. Tạo chiến dịch mới mục tiêu **Leads (hoặc Sales)**, vị trí chuyển đổi **Website**, sự kiện **Lead – hieuban**.
  2. Hai nhóm quảng cáo: **/bat-tu** (quảng cáo HB|Bát Tự|01) và **/than-so** (quảng cáo Than-so) — không chung một nhóm.
  3. Vị trí: Feed + Reels + Stories của Facebook và Instagram; **bỏ Audience Network, cột phải, Threads**.
  4. Ngân sách 60k/ngày tìm khách mới + 30k/ngày chạy lại (bước 5). Tắt chiến dịch LPV cũ khi chiến dịch mới chạy được 3 ngày.
  5. Chiến dịch chạy lại: đối tượng tuỳ chỉnh từ pixel = **ReadingCompleted hoặc Lead 30 ngày**, loại **Purchase 180 ngày**; nội dung
     "Chương 2 bài đọc của bạn đang chờ" + giá thật (69 Sao ≈ 59.000 ₫ với gói Lần đầu, hết 30/11).
  6. Khi AddToCart (bấm "Mở toàn bộ") đạt ≥ 50/tuần → thử tối ưu theo **AddToCart**; khi Purchase ≥ 25–50/tuần → theo **Purchase**.
- [ ] **CR-8.** Video: nói lời hứa cụ thể trong 3 giây đầu ("Bạn là số mấy?", "Mệnh bạn thiếu hành gì?") — người xem chỉ ở lại 11–13 giây.
- [ ] **CR-9.** Sau 7 ngày gửi em: chi phí / Lead, số AddToCart, InitiateCheckout, Purchase theo nhóm quảng cáo.

## QC-G. Google Ads (2026-11-23)
Đã chuyển lên đầu trang, mục **"VIỆC MỚI NHẤT"**.

## LA-UI / NS-QT / GD-1 (2026-11-16) — lịch âm mới + hai đề xuất chờ anh quyết
- **Deploy engine trước web** cho lịch âm mới (web gọi route mới `/v1/lich/nam-ngay/{năm}`; engine cũ thì trang chỉ thiếu khối lịch, không lỗi).
- [x] **NS-QT** — đã làm theo đề xuất (môi trường đã mở `download.geonames.org`). Còn tuỳ anh: migration (số sau 0039) `ho_so.mui_gio` để đồng bộ nơi sinh nước ngoài lên tài khoản (hiện chỉ lưu trên máy).
- [x] **GD-1 đợt 1** — trang `/gia-dinh` (chỉ trên máy). Đợt 2 (lớp ngày giờ sinh, thẻ cặp sâu, link mời, chương Sao) và đợt 3 (đồng bộ tài khoản — cần luật sư về dữ liệu trẻ em) chờ anh giao.
- [x] **GD-1 đợt 2** — từng cặp nhiều lớp, sơ đồ nhà, năm năm tới, lá số của anh nhìn về nhà mình. Deploy engine trước web.
- [ ] **GD-1 đợt 3** — chạy migration **0039** (`supabase/migrations/0039_gia_dinh.sql`) trong Supabase → SQL Editor để nút "Lưu nhà mình vào
  tài khoản" hoạt động (chưa chạy thì nút báo lỗi nhẹ, trang vẫn chạy). Bảng chỉ nhận vai + năm sinh + giới tính. Anh đã quyết (16/11/2026): năm sinh người trong gia đình được lưu và xem trên
  hieuban khi người dùng tự tích đồng ý. Kiểm: `/quan-tri` thẻ "Migration Supabase" có dòng 0039.

## ĐO-6. Cửa cho agent (2026-12-15, `docs/CUA-AGENT.md`)

- [ ] Cho em biết con bot bình luận chạy ở repo / dịch vụ nào, để em đổi nó sang gọi `/v1/agent/hoi` thay cho kho riêng.
- [ ] Khi nối bot: đặt env `ENGINE_AGENT_KEY` (≥ 32 ký tự ngẫu nhiên) trên Render engine và đưa cùng khoá cho bot. Chưa đặt thì cửa đóng.
