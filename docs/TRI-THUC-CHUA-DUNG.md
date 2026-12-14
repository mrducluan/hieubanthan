# Tri thức chưa dùng (ĐO-1)

> Tệp này do `engine/scripts/tri_thuc_chua_dung.py` dựng — **không sửa tay**. Chạy lại sau mỗi đợt nạp sách hay
> thêm câu trích. Nội bộ: không đưa ra trang công khai (BM-1).

Ngày đo: 2026-12-14. Kho nguồn có **63 tệp** (12.529 KB): 49 đã ra chữ, 2 chỉ được nhắc tên, **12 chưa dùng** (1.096 KB).

Cách đo (máy đo, không chấm tay): một sách **đã ra chữ** khi có ít nhất một đoạn của kho tri thức nằm nguyên trong
sách (chữ Hán ≥ 8 chữ liền, hoặc tiếng Anh ≥ 8 từ liền); **chỉ được nhắc tên** khi không đoạn nào khớp
nhưng mã sách có trong `engine/app/` (thường là lời tóm ý ghi `nguon`); **chưa dùng** khi cả hai đều không.
Giới hạn: khớp đúng mặt chữ (giản ↔ phồn thể không khớp); kinh văn dùng chung tính cho mọi sách chứa nó.

## Danh sách việc

Xếp: chưa dùng trước, sách lớn trước. Cột "Nhắc ở scripts/tests" cho biết sách chỉ còn phục vụ nạp / kiểm.

| # | Sách | Mảng | Cỡ | Nhóm | Nhắc trong app | Nhắc ở scripts/tests | Việc nên làm |
|---|---|---|---|---|---|---|---|
| 1 | `thanso_sepharial_kabala.json` Sepharial (Walter Gorn Old), The Kabala of Numbers: A Handbook of… | Thần số | 261 KB | Chưa dùng | 0 | 3 | nghĩa số 1–9, số kép, chu kỳ — nguồn thứ hai cạnh Cheiro cho phái Chaldea |
| 2 | `trich_thien_tuy_xien_vi.json` 滴天髓闡微 (Trích Thiên Tuỷ Xiển Vi), Nhậm Thiết Tiều chú (Thanh) | Bát tự | 243 KB | Chưa dùng | 0 | 2 | Lấy mệnh mẫu kèm lời bình làm bộ đề (đo engine) và nguồn cho khối "mệnh trong sách gần giống bạn" |
| 3 | `thanso_balliett_day_of_wisdom_1917.json` Mrs. L. Dow Balliett, The Day of Wisdom According to Number Vibration (1917;… | Thần số | 192 KB | Chưa dùng | 0 | 1 | nghĩa từng con số theo ngày sinh và tên — đối chiếu lời KB nghĩa số |
| 4 | `kham_du_tu_kho.json` 靈城精義 (Hà Phổ, Nam Đường), 催官篇 (Lại Văn Tuấn, Tống), 發微論 (Thái Nguyên Định, Tống) | Phong thuỷ | 135 KB | Chưa dùng | 0 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |
| 5 | `kinh_thi_dich_truyen.json` 京氏易傳 (Kinh Thị Dịch Truyện), Kinh Phòng (Hán), Lục Tích chú | Kinh Dịch | 71 KB | Chưa dùng | 0 | 2 | Trích câu theo việc (cầu tài, hôn nhân, xuất hành…) cho khối "Sách xưa nói gì về việc bạn hỏi" |
| 6 | `hoang_kim_sach.json` 黃金策 (Hoàng Kim Sách), Lưu Cơ (truyền, Minh) | Kinh Dịch | 56 KB | Chưa dùng | 0 | 3 | Trích câu theo việc (cầu tài, hôn nhân, xuất hành…) cho khối "Sách xưa nói gì về việc bạn hỏi" |
| 7 | `hoa_chau_lam.json` 火珠林 (Hoả Châu Lâm), Ma Y đạo giả (truyền, Tống) | Kinh Dịch | 54 KB | Chưa dùng | 0 | 2 | Trích câu theo việc (cầu tài, hôn nhân, xuất hành…) cho khối "Sách xưa nói gì về việc bạn hỏi" |
| 8 | `nhan_tu_tu_tri.json` 人子須知 (Nhân Tử Tu Tri (Địa lý nhân tử tu tri)), Từ Thiện Kế, Từ Thiện Thuật… | Phong thuỷ | 36 KB | Chưa dùng | 0 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |
| 9 | `thien_ngoc_kinh_noi_truyen.json` 天玉經內傳 (Thiên Ngọc Kinh Nội Truyện), Dương Quân Tùng (truyền, Đường) | Phong thuỷ | 26 KB | Chưa dùng | 0 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |
| 10 | `thanh_nang_kinh.json` 青囊經 (Thanh Nang Kinh), Hoàng Thạch Công (truyền) | Phong thuỷ | 16 KB | Chưa dùng | 0 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |
| 11 | `chiem_tinh_co_dien.json` Kho đối chiếu chiêm tinh cổ điển: câu trích NGUYÊN VĂN từ bản quét phạm vi công… | Chiêm tinh | 5 KB | Chưa dùng | 0 | 1 | Nền nguồn cho lời chiêm tinh tự viết (đối chiếu từng câu) |
| 12 | `huyen_co_phu.json` 玄機賦 (Huyền Cơ Phú), Ngô Cảnh Loan (truyền, Tống) | Phong thuỷ | 2 KB | Chưa dùng | 0 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |
| 13 | `ham_long_kinh.json` 撼龍經 (Hám Long Kinh · Nghi Long Kinh), Dương Quân Tùng (Đường) | Phong thuỷ | 77 KB | Chỉ được nhắc tên | 1 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |
| 14 | `dia_ly_bien_chinh.json` 地理辨正 (Địa Lý Biện Chính), Tưởng Đại Hồng chú (đầu Thanh) | Phong thuỷ | 26 KB | Chỉ được nhắc tên | 1 | 2 | Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu |

## Theo mảng

| Mảng | Số sách | Đã ra chữ | Chỉ nhắc tên | Chưa dùng | Cỡ chưa dùng |
|---|---|---|---|---|---|
| Bát tự | 9 | 8 | 0 | 1 | 243 KB |
| Tử vi | 1 | 1 | 0 | 0 | 0 KB |
| Kinh Dịch | 9 | 6 | 0 | 3 | 180 KB |
| Phong thuỷ | 15 | 8 | 2 | 5 | 213 KB |
| Nhân tướng · chỉ tay | 9 | 9 | 0 | 0 | 0 KB |
| Tarot | 7 | 7 | 0 | 0 | 0 KB |
| Kỳ Môn | 3 | 3 | 0 | 0 | 0 KB |
| Thần số | 6 | 4 | 0 | 2 | 454 KB |
| Chiêm tinh | 1 | 0 | 0 | 1 | 5 KB |
| Lịch · chọn ngày | 3 | 3 | 0 | 0 | 0 KB |

## Sách đã ra chữ

Số đoạn khớp = số đoạn khác nhau của kho tri thức nằm nguyên trong sách. "Nguyên văn" = sổ độ tin
ghi sách này làm kho cho một phần mức `nguyen_van` (có test so khớp).

| Sách | Mảng | Cỡ | Số đoạn khớp | Nguyên văn |
|---|---|---|---|---|
| `tieu_thi_dich_lam.json` 焦氏易林 | Kinh Dịch | 251 KB | 3912 | có |
| `chu_dich_truyen_nghia.json` 周易傳義大全 (Chu Dịch Truyện Nghĩa Đại Toàn), Hồ Quảng và các soạn giả vâng mệnh… | Kinh Dịch | 701 KB | 965 | có |
| `tu_vi_dau_so_toan_thu.json` 紫微斗數全書 (Tử Vi Đẩu Số Toàn Thư) | Tử vi | 204 KB | 479 | có |
| `than_tuong_toan_bien.json` 神相全編 (Thần Tướng Toàn Biên) | Nhân tướng · chỉ tay | 515 KB | 334 | có |
| `lieu_trang_tuong_phap.json`  | Nhân tướng · chỉ tay | 127 KB | 246 | có |
| `kinhdich_legge_1899.json` James Legge (dịch), The Yî King (The Sacred Books of China, part II; Sacred… | Kinh Dịch | 917 KB | 208 |  |
| `kinhdich_legge_que.json` James Legge (dịch), The Yî King (The Sacred Books of China, part II; Sacred… | Kinh Dịch | 207 KB | 207 | có |
| `duong_trach_thap_thu.json` 陽宅十書 (Dương Trạch Thập Thư) | Phong thuỷ | 114 KB | 205 | có |
| `tam_menh_thong_hoi_du_bo.json` 三命通會 | Bát tự | 1.374 KB | 194 | có |
| `tarot_waite_1910.json`  | Tarot | 87 KB | 167 | có |
| `tarot_mathers_1888.json` S. L. MacGregor Mathers, The Tarot: Its Occult Signification, Use in… | Tarot | 20 KB | 140 |  |
| `thanso_cheiro_book_of_numbers_1926.json` Cheiro (William John Warner, Count Louis Hamon), Cheiro's Book of Numbers… | Thần số | 312 KB | 81 | có |
| `tam_menh_thong_hoi.json` 三命通會 (Tam Mệnh Thông Hội), Vạn Dân Anh soạn (đời Minh) | Bát tự | 115 KB | 64 | có |
| `uyen_hai_tu_binh.json` 淵海子平 (Uyên Hải Tử Bình), Từ Thăng (Từ Tử Bình môn hạ, đời Tống) soạn; bản hợp… | Bát tự | 161 KB | 60 | có |
| `phongthuy_co_thu.json` Kanseki Repository (kanripo.org) | Phong thuỷ | 7 KB | 59 |  |
| `tarot_book_t.json`  | Tarot | 59 KB | 57 |  |
| `hiep_ky_bien_phuong_thu_du_bo.json` 協紀辨方書 | Lịch · chọn ngày | 704 KB | 56 |  |
| `tarot_papus_1892.json` Papus (Gérard Encausse, 1865–1916), The Tarot of the Bohemians: The Most… | Tarot | 54 KB | 56 |  |
| `ky_mon_co_kim_do_thu.json` 奇門遁甲 (Kỳ Môn Độn Giáp) | Kỳ Môn | 452 KB | 54 | có |
| `chi_tay_cheiro_language_of_the_hand.json` Cheiro (William John Warner, Count Louis Hamon), Cheiro's Language of the Hand… | Nhân tướng · chỉ tay | 344 KB | 39 | có |
| `tham_thi_huyen_khong_1933.json` Tăng Quảng Thẩm Thị Huyền Không Học (《增廣沈氏玄空學》, Thẩm Trúc Nhưng nguyên tác;… | Phong thuỷ | 4 KB | 32 |  |
| `chi_tay_benham_laws_1900.json` William G. Benham, The Laws of Scientific Hand Reading (1900; bản in 1912) | Nhân tướng · chỉ tay | 1.052 KB | 31 |  |
| `chi_tay_cheiro_palmistry_for_all.json` Cheiro (William John Warner, Count Louis Hamon), Palmistry for All (1916) | Nhân tướng · chỉ tay | 239 KB | 25 | có |
| `phongthuy_huyen_khong_co_thu.json` Cổ thư Huyền Không phạm vi công cộng (bản chép Thư viện Nam Kinh & nguyên văn… | Phong thuỷ | 33 KB | 23 | có |
| `tang_san_boc_dich.json` 增刪卜易 (Tăng San Bốc Dịch), Dã Hạc lão nhân soạn, Lý Văn Huy tăng san (đời Thanh) | Kinh Dịch | 305 KB | 21 | có |
| `tarot_ouspensky_1913.json` P. D. Ouspensky (1878–1947), The Symbolism of the Tarot: Philosophy of… | Tarot | 39 KB | 20 |  |
| `thanso_balliett_philosophy_1908.json` Mrs. L. Dow Balliett, The Philosophy of Numbers: Their Tone and Colors (1908;… | Thần số | 174 KB | 20 |  |
| `tu_binh_chan_thuyen.json` 子平真詮 (Tử Bình Chân Thuyên), Thẩm Hiếu Chiêm, đời Thanh | Bát tự | 66 KB | 20 | có |
| `ky_mon_phu_ung_tong_tong.json` Cảnh Hựu Độn Giáp Phù Ứng Kinh (đủ 3 quyển, đời Tống, Public Domain) + Kỳ Môn… | Kỳ Môn | 161 KB | 19 |  |
| `nhan_tuong_co_thu.json` Cổ thư Nhân tướng công cộng: 冰鑑 (Băng Giám, đời Thanh), 心相篇 (Tâm Tướng Thiên),… | Nhân tướng · chỉ tay | 344 KB | 18 |  |
| `thanso_westcott_numbers_1911.json` W. Wynn Westcott, Numbers: Their Occult Power and Mystic Virtues (1890; bản in… | Thần số | 209 KB | 18 |  |
| `cung_thong_bao_giam.json` 窮通寶鑑 (Cùng Thông Bảo Giám; còn gọi Lan Giang Võng, Tạo Hoá Nguyên Thược), Dư… | Bát tự | 30 KB | 16 | có |
| `tarot_case_1920.json` Paul Foster Case (1884–1954), An Introduction to the Study of the Tarot (New… | Tarot | 105 KB | 16 |  |
| `don_giap_dien_nghia.json` 遁甲演義 | Kỳ Môn | 105 KB | 14 |  |
| `duong_trach_tam_yeu.json` 陽宅三要 (Dương Trạch Tam Yếu) | Phong thuỷ | 105 KB | 14 |  |
| `phongthuy_bat_trach_minh_kinh.json` Bát Trạch Minh Kính (八宅明鏡) | Phong thuỷ | 2 KB | 14 |  |
| `chi_tay_saint_germain_1897.json` Comte C. de Saint-Germain, Practical Palmistry (1897; bản in 1897) | Nhân tướng · chỉ tay | 280 KB | 12 |  |
| `la_kinh_thau_giai.json` 《羅經透解》 (Vương Đạo Hanh 王道亨, đời Thanh, nguyên tác Đạo Quang năm thứ 3 / 1823) | Phong thuỷ | 7 KB | 12 |  |
| `than_phong_thong_khao.json` 神峰通考 (Thần Phong Thông Khảo), Trương Nam (Minh) | Bát tự | 378 KB | 4 |  |
| `hiep_ky_bien_phuong_thu.json` 協紀辨方書 (Hiệp Kỷ Biện Phương Thư), Doãn Lộc và các quan Khâm Thiên Giám soạn theo… | Lịch · chọn ngày | 6 KB | 3 |  |
| `tinh_lich_khao_nguyen.json` 御定星歷考原 | Lịch · chọn ngày | 166 KB | 3 |  |
| `chi_tay_dale_indian_palmistry.json` Mrs. J. B. Dale, Indian Palmistry (1895) | Nhân tướng · chỉ tay | 73 KB | 2 |  |
| `mai_hoa_dich_so.json` 梅花易數 (Mai Hoa Dịch Số), Thiệu Ung (truyền, Tống) | Kinh Dịch | 103 KB | 2 |  |
| `thanso_balliett_success_1905.json` Mrs. L. Dow Balliett, How to Attain Success Through the Strength of Vibration… | Thần số | 85 KB | 2 |  |
| `trich_thien_tuy.json` 滴天髓 (Trích Thiên Tuỷ), Kinh Đồ soạn, Lưu Cơ chú (truyền) | Bát tự | 37 KB | 2 | có |
| `chieu_dam_kinh.json` 照膽經 (Chiếu Đảm Kinh) | Nhân tướng · chỉ tay | 78 KB | 1 |  |
| `menh_ly_duong_tong.json` 李虛中命書、玉照定真經、珞琭子賦注、珞琭子三命消息賦注、三命指迷賦、星命總括 | Bát tự | 407 KB | 1 |  |
| `phongthuy_huyen_khong_bang.json` Bảng thông hành của phái Huyền Không phi tinh, chép lại từ hai kho mã mở dùng… | Phong thuỷ | 1 KB | 1 |  |
| `tarot_liber_78.json` Liber LXXVIII | Tarot | 10 KB | 1 |  |
