# Bảng độ phủ theo ý định (ĐO-2)

> Tệp này do `engine/scripts/bang_do_phu.py` dựng — **không sửa tay**. Nội bộ (BM-1).

Ngày đo: 2026-12-14. Hàng = 11 ý định của sổ chung `y_dinh_chung.json`; cột = 9 môn.

Mỗi ô: **dấu ánh xạ · số câu kiểm thử / số câu sách**.

- `✓` sổ chung có mã riêng của môn cho ý định này và mã có thật trong engine · `·` sổ chung để trống ·
  `!` sổ trỏ tới mã không có trong engine · `–` môn chưa vào sổ chung.
- Câu kiểm thử: câu có nhãn trong `engine/fixtures/cau_hoi/` quy về ý định (bảng `LINH_VUC_Y`, `VIEC_TAROT_Y`).
- Câu sách: câu trích nguyên văn (mục KB có `han`) gắn chủ đề quy về ý định (bảng `CHU_DE_Y`; Kinh Dịch: khối
  "Sách xưa nói gì về việc bạn hỏi"). Kinh văn theo quẻ / theo sao không gắn việc nên không tính ở đây.

| Ý định | Tử vi | Bát tự | Kinh Dịch | Phong thuỷ | Thần số | Tarot | Nhân tướng | Chiêm tinh | Kỳ Môn |
|---|---|---|---|---|---|---|---|---|---|
| Công việc, chuyển việc, thăng tiến (`cong_viec`) | ✓ 89 / 62 | ✓ 15 / 64 | ✓ 53 / 2 | ✓ 10 / 19 | ✓ 230 / 0 | – 89 / 0 | – 0 / 91 | – 0 / 0 | – 0 / 33 |
| Tiền bạc, kinh doanh, đầu tư (`kinh_doanh_tien`) | ✓ 75 / 48 | ✓ 13 / 38 | ✓ 14 / 2 | ✓ 0 / 20 | ✓ 79 / 0 | – 79 / 0 | – 0 / 90 | – 0 / 0 | – 0 / 3 |
| Tình cảm, hôn nhân (`tinh_cam`) | ✓ 75 / 54 | ✓ 15 / 11 | ✓ 41 / 1 | ✓ 12 / 4 | ✓ 506 / 0 | – 94 / 0 | – 0 / 26 | – 0 / 0 | – 0 / 1 |
| Cha mẹ, con cái, gia đình (`gia_dinh`) | ! 71 / 132 | ✓ 18 / 37 | ✓ 24 / 1 | ✓ 12 / 33 | ✓ 192 / 0 | – 19 / 0 | – 0 / 58 | – 0 / 0 | – 0 / 0 |
| Học hành, thi cử (`hoc_hanh`) | ✓ 0 / 0 | ✓ 0 / 0 | ✓ 9 / 1 | ✓ 0 / 0 | ✓ 76 / 0 | – 7 / 0 | – 0 / 0 | – 0 / 0 | – 0 / 0 |
| Nhà cửa: mua, bán, sửa, dọn (`nha_cua`) | ✓ 0 / 41 | ✓ 0 / 0 | ✓ 0 / 1 | ✓ 283 / 144 | ✓ 0 / 0 | – 7 / 0 | – 0 / 9 | – 0 / 0 | – 0 / 0 |
| Sức khoẻ, nhịp sống (`suc_khoe`) | ✓ 10 / 42 | ✓ 4 / 28 | ✓ 6 / 0 | ✓ 0 / 27 | ✓ 48 / 0 | – 66 / 0 | – 0 / 74 | – 0 / 0 | – 0 / 0 |
| Đi xa, chuyển chỗ, ra nước ngoài (`di_xa`) | ✓ 0 / 39 | ✓ 0 / 1 | ✓ 0 / 1 | ✓ 0 / 4 | ✓ 0 / 0 | – 9 / 0 | – 0 / 9 | – 0 / 0 | – 0 / 7 |
| Bạn bè, đối tác, tranh chấp (`quan_he`) | ✓ 0 / 32 | ✓ 0 / 0 | ✓ 0 / 2 | ✓ 0 / 1 | ✓ 21 / 0 | – 7 / 0 | – 0 / 9 | – 0 / 0 | – 0 / 1 |
| Chọn lúc: tháng nào, ngày nào (`thoi_diem`) | ✓ 165 / 0 | ✓ 25 / 0 | · 17 / 0 | · 11 / 0 | ✓ 173 / 0 | – 0 / 0 | – 0 / 0 | – 0 / 0 | – 0 / 0 |
| Hiểu mình, đang phân vân (`ban_than`) | ✓ 429 / 70 | ✓ 129 / 58 | ✓ 16 / 0 | · 0 / 9 | ✓ 572 / 0 | – 0 / 0 | – 0 / 258 | – 0 / 0 | – 0 / 19 |
| **Tổng** | 914 / 520 | 219 / 237 | 180 / 11 | 328 / 261 | 1897 / 0 | 377 / 0 | 0 / 624 | 0 / 0 | 0 / 64 |

## Theo môn

| Môn | Phép tính | Hỏi đáp | Câu kiểm thử quy về ý định | Câu kiểm thử không quy về ý định | Câu sách theo việc |
|---|---|---|---|---|---|
| Tử vi | có | có | 914 | ky_thuat 54, nguoi_khac 6, ngoai_pham_vi 6, khung_hoang 4 | 520 |
| Bát tự | có | có | 219 | ky_thuat 31, khung_hoang 2, ngoai_pham_vi 2 | 237 |
| Kinh Dịch | có | có | 180 | quyet_dinh 433, ky_thuat 107, ngoai_pham_vi 6, khung_hoang 4 | 11 |
| Phong thuỷ | có | có | 328 | ky_thuat 25, ngoai_pham_vi 5, khung_hoang 2 | 261 |
| Thần số | có | có | 1897 | ky_thuat 56, nguoi_khac 34, khung_hoang 26, ngoai_pham_vi 20 | 0 |
| Tarot | có | có | 377 | (không nhãn) 33 | 0 |
| Nhân tướng | có | có | 0 | 0 | 624 |
| Chiêm tinh | có | **không** | 0 | 0 | 0 |
| Kỳ Môn | có | **không** | 0 | 0 | 64 |

## Danh sách việc

Ưu tiên 1 = chặn việc đo hoặc chặn trả lời; 2 = mỏng, nên bù; 3 = cần chốt hướng. Mỗi dòng là một việc làm được.

| # | Ưu tiên | Môn | Việc | Ý định | Ghi chú |
|---|---|---|---|---|---|
| 1 | 1 | Tử vi | Sổ chung trỏ tới mã không có trong engine | Cha mẹ, con cái, gia đình | Mã: Tử Tức |
| 2 | 1 | Tử vi | Không có câu kiểm thử nào cho ý định | Học hành, thi cử, Nhà cửa: mua, bán, sửa, dọn, Đi xa, chuyển chỗ, ra nước ngoài, Bạn bè, đối tác, tranh chấp | Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng. |
| 3 | 1 | Bát tự | Không có câu kiểm thử nào cho ý định | Học hành, thi cử, Nhà cửa: mua, bán, sửa, dọn, Đi xa, chuyển chỗ, ra nước ngoài, Bạn bè, đối tác, tranh chấp | Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng. |
| 4 | 1 | Kinh Dịch | Không có câu kiểm thử nào cho ý định | Nhà cửa: mua, bán, sửa, dọn, Đi xa, chuyển chỗ, ra nước ngoài, Bạn bè, đối tác, tranh chấp | Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng. |
| 5 | 1 | Phong thuỷ | Không có câu kiểm thử nào cho ý định | Tiền bạc, kinh doanh, đầu tư, Học hành, thi cử, Sức khoẻ, nhịp sống, Đi xa, chuyển chỗ, ra nước ngoài, Bạn bè, đối tác, tranh chấp, Hiểu mình, đang phân vân | Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng. |
| 6 | 1 | Thần số | Không có câu kiểm thử nào cho ý định | Nhà cửa: mua, bán, sửa, dọn, Đi xa, chuyển chỗ, ra nước ngoài | Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng. |
| 7 | 1 | Tarot | Không có câu kiểm thử nào cho ý định | Chọn lúc: tháng nào, ngày nào, Hiểu mình, đang phân vân | Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng. |
| 8 | 1 | Nhân tướng | Có route hỏi đáp nhưng chưa có bộ câu kiểm thử nào | — | Không đo được tỉ lệ trả lời thẳng của môn. Viết bộ câu có nhãn ý định trước khi chạy engine. |
| 9 | 2 | Tử vi | Có lời theo ý định nhưng không câu sách nào | Học hành, thi cử | Tìm câu trong kho nguồn hiện có (khuôn SX-C). |
| 10 | 2 | Bát tự | Câu kiểm thử mỏng (< 10 câu) | Sức khoẻ, nhịp sống | suc_khoe: 4 |
| 11 | 2 | Bát tự | Có lời theo ý định nhưng không câu sách nào | Học hành, thi cử, Nhà cửa: mua, bán, sửa, dọn, Bạn bè, đối tác, tranh chấp | Sách chưa ra chữ cùng môn: trich_thien_tuy_xien_vi.json |
| 12 | 2 | Kinh Dịch | Câu kiểm thử mỏng (< 10 câu) | Học hành, thi cử, Sức khoẻ, nhịp sống | hoc_hanh: 9, suc_khoe: 6 |
| 13 | 2 | Kinh Dịch | 433 câu kiểm thử chưa gắn việc đời sống | — | Nhãn chung (quyet_dinh / không nhãn) không cho biết câu hỏi về việc gì → không đo được theo ý định. |
| 14 | 2 | Kinh Dịch | Có lời theo ý định nhưng không câu sách nào | Sức khoẻ, nhịp sống, Hiểu mình, đang phân vân | Sách chưa ra chữ cùng môn: hoa_chau_lam.json, hoang_kim_sach.json, kinh_thi_dich_truyen.json |
| 15 | 2 | Phong thuỷ | Có lời theo ý định nhưng không câu sách nào | Học hành, thi cử | Sách chưa ra chữ cùng môn: dia_ly_bien_chinh.json, ham_long_kinh.json, huyen_co_phu.json, kham_du_tu_kho.json, nhan_tu_tu_tri.json, thanh_nang_kinh.json, thien_ngoc_kinh_noi_truyen.json |
| 16 | 2 | Thần số | Chưa có câu sách nào gắn theo việc | — | Sách chưa ra chữ cùng môn: thanso_balliett_day_of_wisdom_1917.json, thanso_sepharial_kabala.json |
| 17 | 2 | Tarot | Chưa vào sổ ý định chung | — | Ánh xạ bộ việc riêng của môn vào 11 ý định chung (bước 3: sổ ý định chung). |
| 18 | 2 | Tarot | Câu kiểm thử mỏng (< 10 câu) | Học hành, thi cử, Nhà cửa: mua, bán, sửa, dọn, Đi xa, chuyển chỗ, ra nước ngoài, Bạn bè, đối tác, tranh chấp | hoc_hanh: 7, nha_cua: 7, di_xa: 9, quan_he: 7 |
| 19 | 2 | Tarot | 33 câu kiểm thử chưa gắn việc đời sống | — | Nhãn chung (quyet_dinh / không nhãn) không cho biết câu hỏi về việc gì → không đo được theo ý định. |
| 20 | 2 | Nhân tướng | Chưa vào sổ ý định chung | — | Ánh xạ bộ việc riêng của môn vào 11 ý định chung (bước 3: sổ ý định chung). |
| 21 | 2 | Chiêm tinh | Chưa có route hỏi đáp (POST /hoi) | — | Câu hỏi đời sống về môn này chỉ đi được qua trang công cụ; quyết định có mở hỏi đáp không. |
| 22 | 2 | Chiêm tinh | Chưa vào sổ ý định chung | — | Ánh xạ bộ việc riêng của môn vào 11 ý định chung (bước 3: sổ ý định chung). |
| 23 | 2 | Kỳ Môn | Chưa có route hỏi đáp (POST /hoi) | — | Câu hỏi đời sống về môn này chỉ đi được qua trang công cụ; quyết định có mở hỏi đáp không. |
| 24 | 2 | Kỳ Môn | Chưa vào sổ ý định chung | — | Ánh xạ bộ việc riêng của môn vào 11 ý định chung (bước 3: sổ ý định chung). |
| 25 | 3 | Kinh Dịch | Sổ chung để trống: môn có trả lời ý định này không? | Chọn lúc: tháng nào, ngày nào | Chốt có / không. Có thì thêm mã riêng; không thì ghi lý do để agent khỏi định tuyến vào. |
| 26 | 3 | Phong thuỷ | Sổ chung để trống: môn có trả lời ý định này không? | Chọn lúc: tháng nào, ngày nào, Hiểu mình, đang phân vân | Chốt có / không. Có thì thêm mã riêng; không thì ghi lý do để agent khỏi định tuyến vào. |
