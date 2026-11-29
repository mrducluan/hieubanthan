# Cập nhật báo cáo kho tri thức — 29/11/2026 (sau PR #390, #391)

Gốc đối chiếu: `origin/main` @ d396306 (kho nguồn 61 tệp, không đổi so với báo cáo sáng cùng ngày) + PR #391 (chưa merge).

## 1. Thay đổi mới
| Việc | Trạng thái | Nhận xét |
|---|---|---|
| Dương Trạch Tam Yếu (đồ hình, sơ đồ Cửa–Chủ–Bếp, 24 sơn) | **Đã nằm trong main** (PR #331, #360, TY-1/TY-2) | Không cần PR lại. Kho nguồn vẫn là chữ máy nhận dạng từ bản in hiện đại. |
| PR #391 — chính văn Thẩm Trúc Nhưng (bản in 1933) | **Chưa merge**, 9 mục, đọc từ ảnh bằng mô hình thị giác | Xem mục 2. |
| PR #390 — bảng tiến độ AICoworker | Chưa merge, chỉ tài liệu | Số commit gốc (`da05f93`) đã cũ; không ảnh hưởng. |
| 4 tệp KB Chặng 1–2 | Đã nâng `bien_tap` (đã duyệt 26/11) | Bảng tiến độ ghi còn chờ duyệt → lỗi thời. |

## 2. Soát PR #391 (Thẩm Thị Huyền Không 1933)
Đáng lấy: đây là nguồn đầu tiên của chính **sách Thẩm thị**, đúng chỗ còn thiếu (thế quái, thành môn, 20/81 cặp sao). Bản quyền chính văn của Thẩm Trúc Nhưng (mất 1906) ổn.

Chỗ phải sửa trước khi merge:
1. **Test "khớp chuỗi con" là vòng tròn**: KB khớp với tệp nguồn, nhưng tệp nguồn do mô hình đọc từ ảnh → lỗi đọc sai không bao giờ bị bắt. Mức `nhap_ai_cho_duyet` là đúng; nhưng **không được hiện chữ Hán này cho người dùng** (SX-C: câu Hán phải là chuỗi con kho nguồn *đã đối chiếu*) cho tới khi người đọc đối chiếu với trang ảnh.
2. **Một chỗ nghi sai**: bài ca thế quái `挨星口訣` ghi "酉辛丑艮丙天星說破軍"; các bản em từng thấy ghi "…位位是破軍". Kho `phongthuy_co_thu.json` (Tứ khố) chỉ có một dòng ngắn không so được. Cần soát ảnh trang này.
3. **Lẫn lời biên tập**: bản 1933 là "Tăng quảng" — xen lời Thẩm Điệt Dân, Vương Tắc Tiên, Giang Vu Sinh. Mô hình tự tách "chính văn" nên chưa chắc đúng; mục `Q2…` (21 chữ), `Q3…` (48 chữ, câu kết "cẩn thận khi dùng") trông như lời biên tập hơn là chính văn.
4. Mới 9/379 trang: Luận La Kinh, Luận Tử Bạch, Quyển 2 chưa có.

## 3. Cần anh gửi / quyết (cập nhật)
| # | Việc | Ai | Ghi chú |
|---|---|---|---|
| 1 | Bản ảnh trang của 9 mục đã nạp + cho phép người đọc chữ Hán đối chiếu | anh | Trọng tâm: soát bài ca thế quái, thành môn |
| 2 | Trang web chữ gõ sẵn "沈氏玄空学" (Trung Hoa Điển Tàng): copy toàn bộ chữ vào Drive | anh | Máy em không vào được trang đó (403). Có chữ gõ thì đối chiếu tự động được toàn bộ 9 mục |
| 3 | Quyển Luận Tử Bạch + Luận La Kinh của bản 1933 | anh/AICoworker | Lấp 20/81 cặp sao |
| 4 | Bản chữ Hán gõ được của Dương Trạch Tam Yếu, Bát Trạch Minh Kính | anh | Thay chữ máy nhận dạng |
| 5 | La Kinh Thấu Giải, Tuyển Trạch Cầu Chân, Ma Y | anh | Chưa tìm được bản số hoá |
| 6 | Ngọc Hạp Chánh Tông, Tử Vi Hàm Số, Nghiệm Lý, Phú Giải, Bát Tự Chuyên Đề 3–4 | anh | Sách Việt, chỉ tóm ý |
| 7 | Quyết: merge #391 ở dạng "chưa hiện ra người dùng" hay chờ đối chiếu xong | anh | Em khuyên: merge được, nhưng `phongthuy_huyen_khong.json` không hiện chữ Hán mới |
