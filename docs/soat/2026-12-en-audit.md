# Soát khắt khe 10 mảng huyền học bản tiếng Anh (EN-AUDIT, 26/12/2026)

Cách làm, giống nhau cho cả 10 mảng: chạy 2–3 hồ sơ / lượt gieo ngẫu nhiên thật trên trang `/en`, chụp ở 390 px và 1280 px, đọc
hết chữ như người xem; một agent đọc như người bản xứ soát lời và đối chiếu với engine; sửa lời ở kho tiếng Anh, sửa lỗi ở
engine và giao diện; chạy lại. Hồ sơ thử là hồ sơ dựng (Austin 1988, Toronto 1994, London 1979…), không phải người thật.

Điểm do agent đọc bản xứ chấm (đúng / rõ / ấm / tin được, thang 10). "Trước" là lượt đọc đầu, "Sau" là sau khi sửa lời; các lỗi
engine sửa sau đó chưa được chấm lại.

| Mảng | Trước | Sau | Chuỗi tiếng Anh sửa |
|---|---|---|---|
| Bát tự (BaZi) | 6,5 / 5,5 / 6 / 6 | 8 / 7,5 / 7,5 / 7 | ~540 |
| Tử vi (Zi Wei) | 6,5 / 5,5 / 7 / 6 | 8 / 7,5 / 8 / 7,5 | ~440 |
| Phong thuỷ | — | 6,5 / 7 / 7,5 / 7,5 (trước khi sửa lỗi logic) | ~560 |
| Kinh Dịch | — | 6 / 7 / 7 / 6 (trước khi sửa định tuyến) | ~1.490 + 576 câu lời hào |
| Kỳ Môn | — | 8 / 7 / 6,5 / 9 | ~320 (cả ba mảng) |
| Nhân tướng | — | 7,5 / 8 / 8 / 8,5 | |
| Chỉ tay | — | 8 / 8 / 7,5 / 9 | |
| Tarot | — | 7,5 / 8 / 8 / 7 (trước khi sửa engine) | ~520 |
| Thần số | — | 7 / 8 / 8 / 7 (trước khi sửa engine) | ~530 |
| Chiêm tinh | — | 7,5 / 8 / 7,5 / 8 | ~2.170 dòng |

Tổng: 7.396 chuỗi tiếng Anh đổi trong 90+ tệp kho.

## 1. Lỗi chung mọi mảng

- **Ngày viết lẫn ba kiểu** ("06/02/2028", "6/2027", "2/6"): người Mỹ đọc 06/02 là 2 tháng 6. Nay mọi chỗ là "Feb 6, 2028" / "June 2027".
- Chính tả Anh – Mỹ lẫn lộn → một kiểu Mỹ (đo: 0 từ kiểu Anh còn lại trong kho).
- **Tên phương Tây bị đọc ngược**: "Daniel James Carter" được chào là "Carter" và số tên gọi tính từ "Carter". Nay họ tên Việt lấy
  tiếng cuối, tên phương Tây lấy tiếng đầu → `ENGINE_VERSION` 0.1.13.
- Form mặc định nơi sinh trong nước Việt Nam ở bản Anh → mặc định "Outside Vietnam".
- Bài luận bản Anh (miễn phí) phải bấm thêm một nút mới hiện → tự mở như bản Việt.

## 2. Từng mảng — lỗi nặng nhất đã sửa

- **Bát tự**: tiền tố lặp hai lần trong bảng nghĩa ô; câu "hai cách không giống nhau" in cả ở giai đoạn đã qua; người trên 60 tuổi vẫn
  nhận tục cưới hỏi; con giáp trên bánh xe viết tiếng Việt.
- **Tử vi**: trang kiến thức nói sai điều kiện khi cung không có chính tinh; lời chuỗi hai chặng lệch bản Việt.
- **Phong thuỷ — tự nói ngược**: tháng được khen "tốt để sửa phía cửa" trong khi cả năm dặn phía ấy giữ yên; gợi ý đặt bếp / nhà vệ
  sinh ngay phía cửa chính. Đã sửa cả hai bản Việt và Anh, có test riêng.
- **Kinh Dịch**: (a) lời 384 hào tiếng Anh giống bản dịch Wilhelm / Baynes 1950 còn bản quyền → viết lại toàn bộ 576 câu từ nguyên văn
  Hán + bản Legge 1882; (b) câu hỏi tiếng Anh bị xếp nhầm chủ đề: bộ 60 câu viết riêng 38 → 57 / 60 (bộ này sau đó dùng để sửa nên
  không còn là phép đo độc lập); (c) câu trả lời nằm dưới hai màn hình → đưa lên đầu.
- **Kỳ Môn · Nhân tướng · Chỉ tay**: tên giờ có con giáp trong ngoặc làm vỡ bảng; hai câu ngũ hành khuôn mặt ↔ lá số bị ghép ngược chiều sinh.
- **Tarot**: hỏi "What does card 2 mean?" — câu do chính trang gợi ý — trả "không hiểu"; lá ngược ở hỏi đáp nhận việc của lá xuôi;
  lá tốt ở vị trí trở ngại đọc như lời "có"; mọi lá đều thuận vẫn bịa một "chỗ cần canh".
- **Thần số**: nét "khi căng thẳng bạn hay…" bị đặt vào ô "việc nên làm" (cả bản Việt); câu hỏi về giai đoạn đời, đam mê ẩn, thử thách
  chính không hiểu; trang nói mặc định là Pythagorean trong khi mặc định là Phillips; bài viết kể lại đúng các hộp ngay trên → gập lại.
- **Chiêm tinh**: nhà của Thiên Đỉnh lấy sai khi dùng nhà Placidus; một ngày in hai lần; "hôm nay" viết sai dấu.

## 3. Test mới

`tests/test_en_audit_2026_12.py`, `tests/test_en_dinh_dang.py`, `tests/test_en_kinhdich_chu_de.py`,
`tests/test_phongthuy_khong_nguoc.py`; `_dau_ra.loi_en` nay chặn cả ngày dạng số, chữ lặp, "None" lọt ra ở mọi đầu ra tiếng Anh.

## 4. Biết mà chưa làm

- Phong thuỷ: kích thước nhà chỉ có mét, chưa có feet; loại nhà mặc định là nhà phố kiểu Việt Nam.
- Bản đồ con số chưa có lời riêng cho người dưới 16 và trên 60 tuổi; Chiêm tinh còn nói chuyện công việc với người đã nghỉ hưu.
- Chiêm tinh: ngày giáp ranh hai cung hoàng đạo ở trang tra nhanh tính theo giờ Việt Nam.
- Tarot: lá trên "đường A" / "đường B" vẫn mang câu có – không của chính nó, có lúc nghe ngược với tên đường.
- Bát tự: tháng theo tiết khí in ngày theo giờ Việt Nam.
- Chưa có người bản xứ thật đọc; mọi lượt đọc là agent.

## 5. Ý tưởng từ dữ kiện engine đã có 

1. Thẻ "90 ngày tới" gộp Tử vi, Bát tự, Chiêm tinh: chỉ ngày và mức đã tính. **Đã làm** 26/12/2026 (mã 90N), có cả bản Việt.
2. Tệp lịch `.ics`. **Đã làm** 26/12/2026, vi + en: thẻ "90 ngày tới" (chọn nhóm, một tệp nhiều sự kiện), khoảng ngày gợi ý của Tarot,
   giờ hợp việc của Kỳ Môn, ngày hành tinh chạm đúng của Chiêm tinh (bản Anh thêm vòng tuổi mới và mốc chu kỳ).
3. Lá bài lặp lại: lá, bộ hay con số cứ quay lại qua các lần rút đã lưu trên máy. **Đã làm** 26/12/2026 (mã LAP), vi + en.
4. Lá nào làm đổi câu trả lời: câu trả lời vững hay đang treo ở lá nào, kèm nút đối chiếu với đời thật. **Đã làm** 26/12/2026
   (mã DOI), vi + en.
5. Nhìn lại những năm đã qua ở Tử vi (trước chỉ Bát tự có): người xem kể trước, lá số nói sau, so khớp thật thà, lệch nhiều thì gợi
   xem lại giờ sinh. **Đã làm** 27/12/2026 (mã NLTV), vi + en.
