# Blog theo danh mục Huyền học mới — rà soát + đề xuất (BLOG-13, 29/11/2026)

Khâu: **THU HÚT → công cụ** (bài đuôi dài kéo người tìm về trang công cụ của đúng mảng). Đo: hiển thị/nhấp Search Console
`/blog/mang/*` + bài mới, `cross_cta_clicked{tu: blog, den: <mảng>}`.

## 1. Rà soát (số thật trên hieuban.com, 29/11)

56 bài đã xuất bản. Thanh chủ đề /blog: Thần số 15 · Tử vi 11 · Phong thuỷ 10 · Bát tự 8 · Hiểu bản thân 7 · Kinh Dịch 4 · Xem ngày tốt 1.

| Vấn đề | Hậu quả |
|---|---|
| Blog chỉ biết 8 mảng cũ. Menu Huyền học đã có Nhân tướng, Chỉ tay, Tarot, Kỳ Môn, Chiêm tinh nhưng blog chưa có mảng nào cho chúng | Bài về các môn này không có kệ riêng, CTA cuối bài mời sai công cụ |
| Bài Tam tai, Kim lâu, Hoang ốc, mượn tuổi, xông đất, sao La Hầu (7 bài) nằm ở "Hiểu bản thân" | Kệ "Xem ngày tốt" chỉ 1 bài, trong khi đây là cụm mùa Tết mạnh nhất |
| "Astrology là gì" xếp vào **Tử vi**; luật từ khoá coi "chiêm tinh, cung hoàng đạo" là Tử vi | Bài chiêm tinh mời người đọc lập lá số Tử vi |
| "Xem tướng" ở "Hiểu bản thân"; hai bài hợp đôi / hợp sếp xếp vào Thần số | Lệch kệ |
| Ô "Mảng" trong CMS chỉ có 6 lựa chọn (thiếu cả Hợp đôi, Xem ngày) | Biên tập không chọn đúng được |

## 2. Đã sửa trong PR này

- **Web** (`lib/blog-mang.ts`): thêm 4 mảng **Nhân tướng & chỉ tay · Tarot · Kỳ Môn Độn Giáp · Chiêm tinh**, mỗi mảng có
  kệ trên /blog, trang `/blog/mang/{nhan-tuong, tarot, ky-mon, chiem-tinh}` (0 bài → noindex như cũ), CTA cuối bài mời
  đúng công cụ, hàng "Kiến thức …" (bộ vị, 78 lá, 12 cung hoàng đạo, chỉ tay, đồ hình), hình đại diện SVG riêng.
  "Xem ngày tốt" mở rộng thành **"Lịch & tuổi"** (thêm từ khoá Tam tai, Kim lâu, Hoang ốc, xông đất, sao hạn, mượn tuổi),
  URL `/blog/mang/xem-ngay-tot` → `/blog/mang/lich-va-tuoi` (308; tránh lấn từ khoá "xem ngày tốt" của công cụ — SEO-1).
  "Chiêm tinh / cung hoàng đạo / astrology" rời Tử vi.
- **CMS**: ô "Mảng" thêm 6 lựa chọn (Nhân tướng & chỉ tay, Tarot, Kỳ Môn, Chiêm tinh, Hợp đôi, Lịch & tuổi); ảnh bìa
  vẽ tự động ghi đúng tên mảng; luật đoán mảng khi chuẩn hoá bài RankYak / NotFair cùng bảng với web.
  Migration `blog_13_mang_moi` (thêm giá trị) + `blog_13_gan_mang` (gắn lại mảng 11 bài lạc chỗ, chỉ khi giá trị còn
  đúng như cũ; không tạo phiên bản mới, không đổi chữ). Đã chạy lên / xuống trên Postgres 16.
- Sau deploy, kệ sẽ thành: Thần số 13 · Tử vi 10 · Phong thuỷ 10 · Bát tự 8 · **Lịch & tuổi 7** · Kinh Dịch 4 ·
  Hợp đôi 2 · Nhân tướng 1 · Chiêm tinh 1 · (Hiểu bản thân chỉ còn bài chung thật sự).

## 3. Đề xuất nội dung — dùng thứ chỉ hieuban có

Kế hoạch KW-6T (88 bài) viết trước khi có Kỳ Môn (18/11) và Chiêm tinh (27/11). Đề xuất bổ sung, giữ **quy tắc vàng**:
từ khoá chính thuộc trang công cụ; blog chỉ nhận câu hỏi xung quanh rồi dẫn về đó.

### 3.1. Ba cụm mới (thêm vào KW-6T)

| Cụm | Trang trụ | Bài đề xuất (tiêu đề dạng câu hỏi) | Tài sản sẵn có để viết |
|---|---|---|---|
| **C12 Chiêm tinh** | `/chiem-tinh` | Sinh ngày giáp ranh thuộc cung hoàng đạo nào? · Cung Mọc là gì, vì sao cần giờ sinh · Mặt Trăng trong bản đồ sao nói gì về cảm xúc · Sao Thuỷ nghịch hành 2027 rơi vào ngày nào (chỉ lịch, không doạ) · Cung hoàng đạo và con giáp khác nhau thế nào · Hợp đôi chiêm tinh: đọc góc chiếu hai người không chấm điểm | Bảng giờ vào cung 1976–2035, 12 trang cung, KB hành tinh × cung, thẻ chia sẻ "Bản đồ sao" |
| **C13 Kỳ Môn** | `/ky-mon` | Kỳ Môn Độn Giáp là gì, khác xem ngày tốt ở đâu · Tám cửa Kỳ Môn: Khai, Hưu, Sinh dùng vào việc gì ngày nay · Chọn giờ gặp đối tác theo Kỳ Môn: 4 bước · "Ra quân" trong sách xưa nghĩa là gì với người kinh doanh | 21 cách cục có ví dụ sách, kho chuyển nghĩa (CN-1), bàn theo giờ, giờ thuận ở Hôm nay |
| **C14 Chỉ tay** (tách khỏi C7) | `/chi-tay` | Ba đường chỉ tay lớn nói gì · Tay trái hay tay phải, xem tay nào · 67 hình vân tay trong sách xưa · Chỉ tay phương Đông và phương Tây khác nhau ra sao | Đồ hình bát quái bàn tay, KB vân, phái Tây Cheiro/Benham, đo tay trên ảnh không rời máy |

### 3.2. Bài "dữ liệu thật" — góc không trang nào khác có

Engine tính được trên hàng nghìn lá số; mỗi bài một con số **đếm thật**, kèm cách tính (đúng phong cách bài "33 hay 6"):

- Bao nhiêu % ngày sinh 1940–2010 rơi vào giáp ranh hai cung hoàng đạo — và vì sao cần giờ sinh.
- Trong 1.000 lá số, bao nhiêu % có cung Mệnh Vô Chính Diệu? (đọc đúng, không phải "xấu").
- Một năm có bao nhiêu giờ Kỳ Môn "bàn đứng yên / lật ngược" — vì sao không phải giờ nào cũng chọn được.
- Bao nhiêu % lá số Bát tự thuộc ngoại cách (~0,6 %) — vì sao đa số không nên tự nhận "tòng cách".
- Tarot: xác suất rút ít nhất một lá ngược trong trải 3 lá — lá ngược không phải điềm xấu.

### 3.3. Loạt "Sách xưa nói gì" (E-E-A-T)

Mỗi bài một câu nguyên văn trong kho nguồn (đã có test khớp chữ) + nghĩa + cách dùng hôm nay: Cốt Tuỷ Phú, Tăng San
Bốc Dịch, Dương Trạch Thập Thư, Thần Tướng Toàn Biên, Book T (Tarot). Ghi đúng sách, quyển; nhóm C theo khuôn SX-C3.

### 3.4. Cầu nối giữa các môn (chặn người đọc rời site)

"Tarot hay Kinh Dịch: hỏi việc gì nên dùng gì" · "Tử vi, Bát tự, chiêm tinh khác nhau ra sao, xem cái nào trước" ·
"Cung hoàng đạo và cung Mệnh Tử vi của bạn nói giống hay khác" (dẫn về `/chiem-tinh` có cầu nối Đông–Tây) ·
"Hỏi một quyết định: vì sao ba cách xem có thể nói khác nhau" (dẫn về `/co-van`).

## 4. Đề xuất sản phẩm cho blog

> Mục 1 và 2 đã làm ở BLOG-14 (29/11/2026): ô tra **tự cài theo mảng** (CMS chỉ để tắt / đổi loại) và **kệ theo mùa** dùng lại được mọi mùa + dải cuối bài cùng mùa. Xem CLAUDE.md dòng BLOG-14.

1. **Khối "Công cụ nhúng" trong CMS**: chèn vào giữa bài ô tra nhỏ (ngày sinh → số chủ đạo; ngày sinh → cung hoàng đạo;
   năm sinh → Tam tai / Kim lâu). Người đọc thử ngay giữa bài, không phải đi tìm nút cuối bài. Cần code web + khối CMS
   (migration Payload); web chỉ gọi engine.
2. **Kệ "Mùa Tết 2027"** đầu /blog từ 15/12 tới 15/2: gom bài C8 + Lịch & tuổi + C12 (tử vi / cung hoàng đạo năm mới).
3. **Gắn mảng khi nhập bài RankYak / NotFair** đã tự động (luật mới) — nên rà 1 lượt/tháng ở bảng điều khiển CMS các bài
   bị đoán "chung".
4. **Bỏ chuyên mục CMS thừa**: hiện 0 chuyên mục có bài; thanh chủ đề đã dùng mảng. Giữ chuyên mục chỉ cho loạt bài
   (vd "Sách xưa nói gì", "Mùa Tết 2027") — lớp lọc thứ hai, không trùng mảng.

## 5. Việc của anh

- Duyệt thêm C12–C14 vào kế hoạch KW-6T (hoặc thay bớt bài thần số tuần 14–17).
- Chọn có làm "Công cụ nhúng" (mục 4.1) không.
- Sau deploy: kiểm /blog thấy kệ mới; CMS → Bài viết → ô Mảng có 12 lựa chọn.
