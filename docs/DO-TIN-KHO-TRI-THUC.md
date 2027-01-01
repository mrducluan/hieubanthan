# Độ tin của kho tri thức (KT-TT6)

> Tệp này do `engine/scripts/do_tin_kb.py` dựng từ sổ `engine/app/kb/do_tin.py` — **không sửa tay**. Nội bộ, không hiện
> cho người dùng. Mức nói "lời này truy được về đâu", KHÔNG phải "đã thẩm định" (thẩm định là việc của chuyên gia).

## Thang 7 mức

- **Có nguyên văn đối chiếu** (`nguyen_van`)
- **Tóm ý cổ thư, chưa khớp từng câu** (`tom_y_co_thu`)
- **Tiên đề logic sách hiện đại (ghi trang)** (`luat_tom_y`)
- **Tập quán / truyền khẩu phổ thông** (`truyen_thong`)
- **Ban biên tập soạn** (`bien_tap`)
- **Nháp AI chờ chủ dự án duyệt** (`nhap_ai_cho_duyet`)
- **Tệp kỹ thuật** (`he_thong`)

## Số tệp theo mảng

| Mảng | Có nguyên văn đối chiếu | Tóm ý cổ thư, chưa khớp từng câu | Tiên đề logic sách hiện đại (ghi trang) | Tập quán / truyền khẩu phổ thông | Ban biên tập soạn | Nháp AI chờ chủ dự án duyệt | Tệp kỹ thuật |
|---|---|---|---|---|---|---|---|
| Bát tự | 3 | 1 | 2 |  | 8 |  |  |
| Tử vi | 1 | 3 | 4 | 5 | 9 |  |  |
| Kinh Dịch | 4 | 2 |  | 1 | 2 |  |  |
| Phong thuỷ | 2 | 2 | 1 | 1 | 5 |  |  |
| Nhân tướng | 6 | 2 |  | 1 | 2 |  |  |
| Tarot | 1 |  | 1 |  | 1 |  |  |
| Kỳ Môn |  | 1 |  |  | 1 |  |  |
| Chiêm tinh |  |  |  |  | 12 |  |  |
| Thần số | 1 |  |  | 11 | 15 |  |  |
| Lịch · tuổi · tập quán |  | 1 |  | 5 | 3 |  |  |
| Liên mảng · kỹ thuật |  | 1 |  |  | 21 | 1 | 8 |

## Phần đã có nguyên văn đối chiếu (test khoá)

| Tệp | Phần | Kho nguồn | Test | Ghi chú |
|---|---|---|---|---|
| `battu_ban_do_kb.json` | trich | `tam_menh_thong_hoi_du_bo.json` | `test_tuoi_theo_sach_va_nam_that` | ba câu nguyên văn về tuổi của từng trụ |
| `battu_dieu_hau.json` | (cả tệp) | `cung_thong_bao_giam.json` | `test_dieu_hau_khop_nguyen_van_tung_o` |  |
| `battu_doi_song_kb.json` | ngoai_cach | `tu_binh_chan_thuyen.json` | `test_trich_la_nguyen_van` | câu hỷ / kỵ khớp nguyên văn; lời đời thường là tóm ý |
| `battu_kb.json` | co_tho | `uyen_hai_tu_binh.json` | `test_co_tho_nhat_chu_khop_nguyen_van_uyen_hai` |  |
| `battu_kb.json` | co_van_thap_than | `uyen_hai_tu_binh.json` | `test_co_van_thap_than_khop_nguyen_van_uyen_hai` |  |
| `battu_kb.json` | co_van_phu_uc | `trich_thien_tuy.json` | `test_co_van_phu_uc_khop_trich_thien_tuy` | Việc C2: 3 câu nguyên văn Trích Thiên Tủy («衰旺», «中和») theo sức thân mạnh / yếu / cân bằng |
| `battu_kb.json` | cach_cuc_tbct | `tu_binh_chan_thuyen.json` | `test_cach_cuc_tbct_trich_khop_kho_nguon` | Việc C1: 11/11 cách cục có câu nguyên văn đúng thiên Tử Bình Chân Thuyên + nghĩa Việt biên tập |
| `battu_ngay_gio.json` | (cả tệp) | `tam_menh_thong_hoi_du_bo.json` | `test_han_la_chuoi_con_kho_nguon_dung_muc` | TK-2: 120 bài ca chung «六X日Y時斷» quyển 8–9, mỗi câu đúng mục can ngày × giờ |
| `battu_sach_ghi.json` | (cả tệp) | `tam_menh_thong_hoi.json` | `test_moi_muc_qua_bo_kiem` | SX-C: câu Tam Mệnh Thông Hội + Uyên Hải Tử Bình (thần sát, thập thần, lục thân, tính nết, thân thể) khớp kho nguồn |
| `chi_tay_kb.json` | (cả tệp) | `than_tuong_toan_bien.json` | `test_moi_cau_la_nguyen_van` | Chỉ tay: 67 bài thơ vân tay quyển 10 + câu đồ hình tám cung («根基所屬», Luận thủ) khớp kho nguồn; CT-2: câu theo số đo bàn tay (`sach_do_tay`: «論手», «相指掌») + vai và lựa chọn từng cung (`cung_tay`: «根基所屬») qua bộ kiểm SX-C (tests/test_chi_tay_do.py); ngưỡng đo `do_tay` là giả định nhân trắc, can_doi_chieu; lời Việt nói giảm theo SX-C; 5 hình sách đoán về người vợ không đưa vào |
| `chi_tay_tay_kb.json` | (cả tệp) | `chi_tay_cheiro_language_of_the_hand.json` | `test_moi_cau_trich_la_chuoi_con_kho_nguon` | TK-2 chỉ tay phương Tây: câu trích tiếng Anh Cheiro 1894 + Benham 1900 (kho nguồn lớp chữ nhận dạng, can_doi_chieu) khớp từng câu; lời Việt ban biên tập; ngưỡng số đo `do_tay` giả định, can_doi_chieu; không nhóm C; CT-CV3 thêm đường Thuỷ Tinh, vòng cổ tay (lời nhắc giữ sức + không thay bác sĩ), Hoả Tinh, Trực giác, vòng Solomon, một đường ngang |
| `chitay_phuong_tay_kinh_dien.json` | (cả tệp) | `chi_tay_cheiro_palmistry_for_all.json` | `test_moi_cau_trich_la_chuoi_con_kho_nguon` | RS-3: 4 đường chính + 7 gò; 11 câu trích tiếng Anh khớp kho nguồn Cheiro, Palmistry for All (1916) và Dale, Indian Palmistry (1895) (chi_tay_dale_indian_palmistry.json, bản Gutenberg); CT-CV3 thêm 6 đường phụ máy dò trên ảnh, câu trích Benham 1900 / Cheiro 1894 (chi_tay_benham_laws_1900.json, chi_tay_cheiro_language_of_the_hand.json); lời Việt hai mặt ban biên tập viết, nháp |
| `chuyen_nghia_kb.json` | khai_niem | `ky_mon_co_kim_do_thu.json` | `test_moi_muc_qua_bo_kiem` | mỗi khái niệm một câu sách khớp kho nguồn; nghĩa đời nay là biên tập |
| `kinhdich_dich_lam.json` | (cả tệp) | `tieu_thi_dich_lam.json` | `test_kb_la_ban_cat_cua_kho_nguon_va_du_4096_bai` | TK-2: 4.096 bài từ Tiêu Thị Dịch Lâm (quẻ bản → quẻ biến), nguyên văn chưa dịch; bài có chữ nặng không hiện |
| `kinhdich_hao.json` | (cả tệp) | `chu_dich_truyen_nghia.json` | `test_loi_que_loi_hao_trong_kb_khop_ban_tu_kho` | kinh văn khớp nguyên văn; phần dịch và «Hiểu đơn giản» là nháp |
| `kinhdich_kb.json` | bat_quai | `chu_dich_truyen_nghia.json` | `test_loai_tuong_tam_quai_trich_dung_thuyet_quai` | loại tượng khớp Thuyết Quái |
| `kinhdich_legge.json` | (cả tệp) | `kinhdich_legge_que.json` | `test_moi_doan_la_chuoi_con_cua_nguon` | TK-2 việc 4: bản dịch Anh James Legge 1882 (PD) — chỉ quẻ qua kiểm vạch âm dương + kiểm chữ hỏng; chỉ bản /en |
| `kinhdich_tra_loi.json` | tinh_chat_que | `tang_san_boc_dich.json` | `test_trich_la_nguyen_van_va_kb_du_loi` |  |
| `kinhdich_tra_loi.json` | sach_xua_viec | `tang_san_boc_dich.json` | `test_cau_la_nguyen_van_trong_dung_chuong` | WS-5: câu Tăng San Bốc Dịch theo chương ứng với việc; lời Việt là tóm ý |
| `kinhdich_tra_loi.json` | sach_cau_truc | `hoang_kim_sach.json` | `test_cau_la_nguyen_van_trong_dung_chuong` | ĐO-7: câu Hoàng Kim Sách + Tăng San Bốc Dịch gắn theo cấu trúc quẻ (hai kho nguồn); lời Việt chủ dự án đọc duyệt, bản Anh soát như người bản xứ, duyệt 2026-12-15 |
| `kinhdich_truyen_nghia.json` | (cả tệp) | `chu_dich_truyen_nghia.json` | `test_ngo_tat_to_ghep_dung_hao_va_du_do_phu` | bản dịch Ngô Tất Tố ghép theo chữ Hán |
| `ky_mon_kb.json` | cua | `ky_mon_co_kim_do_thu.json` | `test_moi_muc_qua_bo_kiem` | mỗi cửa một câu «釋八門所主» |
| `ky_mon_kb.json` | sao | `ky_mon_co_kim_do_thu.json` | `test_moi_muc_qua_bo_kiem` | mỗi sao một câu «釋九星所主» |
| `ky_mon_kb.json` | cach | `ky_mon_co_kim_do_thu.json` | `test_moi_muc_qua_bo_kiem` | điều kiện từng cách thử bằng ví dụ «假令» của sách (tests/test_ky_mon_cach.py); lời đời thường là tóm ý |
| `nhan_tuong_kb.json` | luu_nien | `than_tuong_toan_bien.json` | `test_luu_nien_nhan_tuong_khop_bai_ca_than_tuong_toan_bien` | WS-2: 20 tuổi mốc khớp tên bộ vị + thứ tự của «流年運氣部位歌»; WS-4 / KT-NT3: tuổi 10–14 sửa theo chữ sách (Nhân Luân, Địa Luân) |
| `nhan_tuong_kb.json` | bai_ca_luu_nien | `than_tuong_toan_bien.json` | `test_moi_chang_la_nguyen_van_va_dung_thu_tu` | WS-4: bài ca cắt theo 67 chặng tuổi, phủ đủ 1–100; lời Việt là tóm ý |
| `nhan_tuong_kieu_hinh.json` | (cả tệp) | `than_tuong_toan_bien.json` | `test_moi_muc_qua_bo_kiem` | SX-C: 119 kiểu hình mày, mắt, mũi, tai, miệng (bài thơ từng kiểu) khớp kho nguồn; 7 mục gắn `ngo` |
| `nhan_tuong_lieu_trang.json` | (cả tệp) | `lieu_trang_tuong_phap.json` | `test_moi_muc_qua_bo_kiem` | SX-C: Liễu Trang tướng pháp — kho nguồn là bản gõ chưa hiệu đính (can_doi_chieu), chỉ trích câu ngắn |
| `nhan_tuong_sach_ghi.json` | (cả tệp) | `than_tuong_toan_bien.json` | `test_moi_muc_qua_bo_kiem` | SX-C: câu Thần Tướng Toàn Biên gắn với nét khảo sát + 12 cung trên mặt |
| `nhantuong_ngu_hanh_va_co_thu.json` | quy_tac_co_thu | `lieu_trang_tuong_phap.json` | `test_moi_muc_qua_bo_kiem` | PR #320 (2026-11-20): 81/150 quy tắc giữ lại, mỗi câu Hán khớp kho nguồn Liễu Trang tướng pháp / Thần Tướng Toàn Biên (than_tuong_toan_bien.json); lời Việt khuôn SX-C do ban biên tập viết |
| `phongthuy_cung_menh.json` | (cả tệp) | `duong_trach_thap_thu.json` | `test_cung_menh_khop_phep_tinh` | SX-C: chín điều bố trí × 8 cung (東/西四位宅圖說); phương + du niên khớp phép tính Bát trạch |
| `phongthuy_huyen_khong.json` | to_hop_81 | `phongthuy_huyen_khong_co_thu.json` | `test_to_hop_81_sach_qua_bo_kiem_sx_c` | Chặng 1 (đã soát nghĩa từng câu): 61/81 tổ hợp sao có câu nguyên văn Huyền Không Bí Chỉ / Tử Bạch Quyết / Phi Tinh Phú qua bộ kiểm SX-C3 (20 cặp còn lại giữ lời biên tập trung thực); Thành Môn Quyết + Hạ Quái/Thế Quái đối chiếu đồ bàn Thẩm Thị (huyen_khong_tham_thi.json) |
| `phongthuy_kb.json` | du_nien | `duong_trach_thap_thu.json` | `test_cau_trich_kb_la_nguyen_van` | KT-PT1: 8 du niên có câu «吉星三 / 凶星五» của Dương Trạch Thập Thư; phép tính du niên + bảng cung phi 180 năm khớp sách (test_dai_du_nien_ca_khop_phep_tinh, test_bang_cung_phi_180_nam_khop_phep_tinh); lời ý nghĩa vẫn là tóm ý |
| `phongthuy_kb.json` | sach_xua_nha | `duong_trach_thap_thu.json` | `test_moi_cau_la_nguyen_van_kho_nguon` | WS-3: câu Dương Trạch Thập Thư cho khối «Sách xưa nói gì về nhà của bạn»; lời Việt là tóm ý |
| `phongthuy_sach_ghi.json` | (cả tệp) | `duong_trach_thap_thu.json` | `test_moi_muc_qua_bo_kiem` | SX-C: 116 điều về thế nhà (論宅外形, 內形篇, 何知經…) khớp kho nguồn; vế 'vì sao hợp lẽ thường' là lời biên tập |
| `tarot_kb.json` | (cả tệp) | `tarot_waite_1910.json` | `test_moi_trich_la_nguyen_van_cua_nguon` | câu trích khớp Waite / Mathers / Book T / Papus 1892 / Case 1920 / Ouspensky 1913; lời lớp Marseille, B.O.T.A., Thoth vẫn là tóm ý (Marseille đã soát với Mathers + Papus, B.O.T.A. ẩn chính với Case 1920) |
| `thanso_chaldean.json` | kep | `thanso_cheiro_book_of_numbers_1926.json` | `test_moi_so_kep_co_cau_sach` | TK-2: 43/43 số kép có câu Cheiro (OCR, can_doi_chieu); bảng chữ 23/26 khớp; lời Việt là tóm ý trung tính |
| `thanso_sach_co_dien.json` | (cả tệp) | `thanso_balliett_philosophy_1908.json` | `test_cau_la_nguyen_van_kho_nguon` | ĐO-7: câu nguyên văn Balliett 1908 (bài chính) + Sepharial 1911 (kho thanso_sepharial_kabala.json, chỉ khối đa phái) |
| `tuvi_co_thu.json` | cau | `tu_vi_dau_so_toan_thu.json` | `test_nguyen_van_khop_kho_nguon_toan_thu_tung_chu` | 84 câu Cốt Tuỷ Phú khớp từng chữ (giản ↔ phồn); phiên âm, nghĩa là nháp; chưa so bản khắc 1600 |
| `tuvi_kb.json` | phu_tinh_cung | `tu_vi_dau_so_toan_thu.json` | `test_phu_tinh_cung_khop_nguyen_van_toan_thu` |  |
| `tuvi_sach_ghi.json` | (cả tệp) | `tu_vi_dau_so_toan_thu.json` | `test_moi_muc_qua_bo_kiem` | SX-C + Việc B: 520 câu Toàn Thư quyển 3 (sao × cung) khớp kho nguồn; lời Việt là tóm ý đã nói giảm (A / B / C) |

## Toàn bộ sổ

| Mảng | Tệp | Phần | Mức | Ghi chú |
|---|---|---|---|---|
| Bát tự | `battu_ban_do_kb.json` |  | Ban biên tập soạn | BD-1 Bản đồ Bát tự: lời ô, quan hệ, năm — ban biên tập |
| Bát tự | `battu_ban_do_kb.json` | trich | Có nguyên văn đối chiếu | ba câu nguyên văn về tuổi của từng trụ |
| Bát tự | `battu_dieu_hau.json` |  | Có nguyên văn đối chiếu |  |
| Bát tự | `battu_doi_song_kb.json` |  | Ban biên tập soạn |  |
| Bát tự | `battu_doi_song_kb.json` | cach | Tóm ý cổ thư, chưa khớp từng câu | ba cách Thất Sát / Chính Ấn / Thiên Ấn đã khớp «Luận dụng thần» (Q5) |
| Bát tự | `battu_doi_song_kb.json` | ngoai_cach | Có nguyên văn đối chiếu | câu hỷ / kỵ khớp nguyên văn; lời đời thường là tóm ý |
| Bát tự | `battu_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu |  |
| Bát tự | `battu_kb.json` | co_tho | Có nguyên văn đối chiếu |  |
| Bát tự | `battu_kb.json` | co_van_thap_than | Có nguyên văn đối chiếu |  |
| Bát tự | `battu_kb.json` | co_van_phu_uc | Có nguyên văn đối chiếu | Việc C2: 3 câu nguyên văn Trích Thiên Tủy («衰旺», «中和») theo sức thân mạnh / yếu / cân bằng |
| Bát tự | `battu_kb.json` | cach_cuc_tbct | Có nguyên văn đối chiếu | Việc C1: 11/11 cách cục có câu nguyên văn đúng thiên Tử Bình Chân Thuyên + nghĩa Việt biên tập |
| Bát tự | `battu_kb.json` | nap_am | Tập quán / truyền khẩu phổ thông |  |
| Bát tự | `battu_kb.json` | mau | Ban biên tập soạn |  |
| Bát tự | `battu_kb.json` | giai_thich | Ban biên tập soạn |  |
| Bát tự | `battu_luan_hoi_kb.json` |  | Ban biên tập soạn | lớp Luận theo câu hỏi Bát tự (LH-2) |
| Bát tự | `battu_ngay_gio.json` |  | Có nguyên văn đối chiếu | TK-2: 120 bài ca chung «六X日Y時斷» quyển 8–9, mỗi câu đúng mục can ngày × giờ |
| Bát tự | `battu_sach_ghi.json` |  | Có nguyên văn đối chiếu | SX-C: câu Tam Mệnh Thông Hội + Uyên Hải Tử Bình (thần sát, thập thần, lục thân, tính nết, thân thể) khớp kho nguồn |
| Bát tự | `battu_thien_ly_menh_cao.json` |  | Tiên đề logic sách hiện đại (ghi trang) | 10 quy tắc Thập Thần, Dụng Thần & Cách Cục 2 chiều rút ý từ Thiên Lý Mệnh Cảo (Vi Thiên Lý, 1935 — bazi-kb BAZI_QLMG_HANS); mọi quy tắc đã đối chiếu số trang bản in thật (tr. 26–90), không chép nguyên văn chữ Hán |
| Bát tự | `battu_trich_thien_tuy_bo_chu.json` |  | Tiên đề logic sách hiện đại (ghi trang) | 14 quy tắc 2 chiều (12 nguyên cục + 2 Tuế Vận) + 14 ca mẫu rút ý từ Trích Thiên Tủy Bổ Chú (Từ Lạc Ngô, 1937); số trang do người nạp ghi, chưa kiểm được bằng test (chưa có văn bản nguồn trong fixtures/nguon); mỗi luật ≤ 10 % trên 1.000 lá (test); bản phủ en/ |
| Bát tự | `bo_sung_nhat_chu.json` |  | Ban biên tập soạn |  |
| Bát tự | `bo_sung_thap_than.json` |  | Ban biên tập soạn |  |
| Bát tự | `doanh_chu_gop_von_kb.json` |  | Ban biên tập soạn | GV-1: nhóm ba khâu + điều lệ gợi ý khi góp vốn (nháp); vai trò từng người lấy từ Bản đồ đội ngũ |
| Bát tự | `doanh_chu_lich_kb.json` |  | Ban biên tập soạn | PR #328: lời đời thường Lịch quyết định 12 tháng; mức tháng từ các lớp của Thời gian tới + tháng cá nhân |
| Bát tự | `doanh_chu_quan_ly_kb.json` |  | Ban biên tập soạn | QLNS-1: lời quản lý đội ngũ (kế hoạch 30 ngày, tình huống, câu hỏi 1-1, bản cá nhân); dữ kiện từ Bản đồ đội ngũ |
| Tử vi | `bo_sung_cung.json` |  | Ban biên tập soạn |  |
| Tử vi | `bo_sung_hoa_cung.json` |  | Ban biên tập soạn |  |
| Tử vi | `bo_sung_sao.json` |  | Ban biên tập soạn |  |
| Tử vi | `su_kien_kb.json` |  | Ban biên tập soạn |  |
| Tử vi | `tuvi_ban_do_kb.json` |  | Ban biên tập soạn | TV-BD1 Bản đồ 12 cung Tử vi: lời cung, tam phương, đường bay 2 chặng, năm — ban biên tập |
| Tử vi | `tuvi_cach_cuc.json` |  | Tóm ý cổ thư, chưa khớp từng câu | 7 cách có `sach_ghi` khớp «định phú / quý cục» (test_cach_cuc_sach_ghi_khop_dinh_cuc_toan_thu); 37 cách có cổ ca trỏ Cốt Tuỷ Phú; Quân thần khánh hội + Nguyệt sinh thương hải sửa theo sách (KT-TT8); Mã đầu đới kiếm, Lộc Mã bội ấn giữ cách phổ biến, gắn `khac_dieu_kien` |
| Tử vi | `tuvi_co_thu.json` |  | Tóm ý cổ thư, chưa khớp từng câu |  |
| Tử vi | `tuvi_co_thu.json` | cau | Có nguyên văn đối chiếu | 84 câu Cốt Tuỷ Phú khớp từng chữ (giản ↔ phồn); phiên âm, nghĩa là nháp; chưa so bản khắc 1600 |
| Tử vi | `tuvi_cung_sao_menh_kb.json` |  | Ban biên tập soạn |  |
| Tử vi | `tuvi_doi_song_kb.json` |  | Ban biên tập soạn |  |
| Tử vi | `tuvi_hai_nguoi_kb.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Tử vi | `tuvi_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu |  |
| Tử vi | `tuvi_kb.json` | phu_tinh_cung | Có nguyên văn đối chiếu |  |
| Tử vi | `tuvi_kb.json` | sao_nho | Tập quán / truyền khẩu phổ thông | tóm ý Tử vi đẩu số tân biên + tên phái Trung Châu; từng mục có do_tin |
| Tử vi | `tuvi_kb.json` | mau | Ban biên tập soạn |  |
| Tử vi | `tuvi_kb.json` | giai_thich | Ban biên tập soạn |  |
| Tử vi | `tuvi_kb.json` | doc_tung_buoc | Ban biên tập soạn |  |
| Tử vi | `tuvi_luan_hoi_kb.json` |  | Ban biên tập soạn | lớp Luận theo câu hỏi (LH-1); tập quán dân gian ghi theo phong tục, không phải cổ thư |
| Tử vi | `tuvi_phi_hoa_kb.json` |  | Tập quán / truyền khẩu phổ thông | phi tinh tứ hoá — trường phái hiện đại |
| Tử vi | `tuvi_phi_hoa_luong_672.json` |  | Tiên đề logic sách hiện đại (ghi trang) | PR #320 + Việc D toàn bộ 576 tượng (2026-11-30): 576 tượng phi hoá — TÓM Ý theo phái Lương Nhược Du (sách hiện đại còn bản quyền); đã soát đủ 576/576 tượng (12 cung) đối chiếu bản in gốc Đài Loan (sửa 13 mục vòng mẫu 60 + 88 mục vòng soát toàn bộ = 101/576 mục lệch ý/hướng); không nguyên văn, giữ trang |
| Tử vi | `tuvi_sach_ghi.json` |  | Có nguyên văn đối chiếu | SX-C + Việc B: 520 câu Toàn Thư quyển 3 (sao × cung) khớp kho nguồn; lời Việt là tóm ý đã nói giảm (A / B / C) |
| Tử vi | `tuvi_sao_luu_kb.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Tử vi | `tuvi_tan_bien_nam_phai.json` |  | Tập quán / truyền khẩu phổ thông | TẠM TẮT khỏi bài luận (2026-11-30, chủ dự án) — 4 cách hiếm Nam phái (Kim Sán Quang Huy, Tài Ấm giáp Ấn, Cự Cơ Mão Dậu, Tham Hoả tứ mộ) rút ý từ Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang, 1956); số trang tr. 229–230 do người nạp ghi, chưa kiểm được bằng test (chưa có văn bản nguồn); Cự Cơ / Tham Hoả đọc ls['cach_cuc']; bản phủ en/ |
| Tử vi | `tuvi_tro_luc_kb.json` |  | Ban biên tập soạn | Bản đồ trợ lực 12 cung (8 cặp sao đôi, giáp cung, sao lưu ghép mảnh) — chủ dự án duyệt 2026-12-03 |
| Tử vi | `tuvi_trung_chau_60_tinh_he.json` |  | Tiên đề logic sách hiện đại (ghi trang) | PR #320 (2026-11-20, phương án C): 60 tinh hệ — TÓM Ý theo Trung Châu phái (Vương Đình Chi, sách hiện đại còn bản quyền); không nguyên văn, giữ trang |
| Tử vi | `tuvi_trung_chau_cung.json` |  | Tiên đề logic sách hiện đại (ghi trang) | Việc A (2026-11-30): 660 tinh hệ theo 11 cung ngoài Mệnh — tóm ý từ Thâm tạo giảng nghĩa (Vương Đình Chi, bản lưu hành chữ Giản thể, tr. 366–595); chủ dự án đọc và duyệt 2026-11-30 → luat_tom_y |
| Tử vi | `tuvi_tu_van_thai_tue.json` |  | Tiên đề logic sách hiện đại (ghi trang) | Đợt 4: 6 nguyên tắc cốt lõi Tử Vân (Thái Tuế Nhập Quái · Tam Đại Tiên Hậu Thiên · Giáp Cung — ziwei-ziyun-kb) |
| Tử vi | `tuvi_y_bo_sung.json` |  | Tập quán / truyền khẩu phổ thông | rút ý lời giảng hiện đại, viết lại (TV-YBS) |
| Kinh Dịch | `bo_sung_que.json` |  | Ban biên tập soạn |  |
| Kinh Dịch | `kinhdich_dich_lam.json` |  | Có nguyên văn đối chiếu | TK-2: 4.096 bài từ Tiêu Thị Dịch Lâm (quẻ bản → quẻ biến), nguyên văn chưa dịch; bài có chữ nặng không hiện |
| Kinh Dịch | `kinhdich_doi_song.json` |  | Ban biên tập soạn |  |
| Kinh Dịch | `kinhdich_hao.json` |  | Có nguyên văn đối chiếu | kinh văn khớp nguyên văn; phần dịch và «Hiểu đơn giản» là nháp |
| Kinh Dịch | `kinhdich_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu |  |
| Kinh Dịch | `kinhdich_kb.json` | bat_quai | Có nguyên văn đối chiếu | loại tượng khớp Thuyết Quái |
| Kinh Dịch | `kinhdich_kb.json` | mau | Ban biên tập soạn |  |
| Kinh Dịch | `kinhdich_kb.json` | giai_thich | Ban biên tập soạn |  |
| Kinh Dịch | `kinhdich_legge.json` |  | Có nguyên văn đối chiếu | TK-2 việc 4: bản dịch Anh James Legge 1882 (PD) — chỉ quẻ qua kiểm vạch âm dương + kiểm chữ hỏng; chỉ bản /en |
| Kinh Dịch | `kinhdich_luc_hao_thuc_chien.json` |  | Tập quán / truyền khẩu phổ thông | Đợt 2B + Chuỗi chuẩn: 10 nguyên tắc Lục Hào (thêm Phục Thần & Nhập Mộ, dùng luc_hao.tinh_chat_que, bỏ fallback mặc định, bản phủ en/ chuẩn nap.doc) + 5 Lục Thân thực chiến rút ý từ Vương Hổ Ứng & Thiệu Vĩ Hoa (iching-kb). Giữ trung thực mức truyen_thong (nguồn ebook chia theo Phần N) |
| Kinh Dịch | `kinhdich_tra_loi.json` |  | Tóm ý cổ thư, chưa khớp từng câu |  |
| Kinh Dịch | `kinhdich_tra_loi.json` | tinh_chat_que | Có nguyên văn đối chiếu |  |
| Kinh Dịch | `kinhdich_tra_loi.json` | sach_xua_viec | Có nguyên văn đối chiếu | WS-5: câu Tăng San Bốc Dịch theo chương ứng với việc; lời Việt là tóm ý |
| Kinh Dịch | `kinhdich_tra_loi.json` | sach_cau_truc | Có nguyên văn đối chiếu | ĐO-7: câu Hoàng Kim Sách + Tăng San Bốc Dịch gắn theo cấu trúc quẻ (hai kho nguồn); lời Việt chủ dự án đọc duyệt, bản Anh soát như người bản xứ, duyệt 2026-12-15 |
| Kinh Dịch | `kinhdich_tra_loi.json` | mau | Ban biên tập soạn |  |
| Kinh Dịch | `kinhdich_tra_loi.json` | kieu_cau | Ban biên tập soạn |  |
| Kinh Dịch | `kinhdich_truyen_nghia.json` |  | Có nguyên văn đối chiếu | bản dịch Ngô Tất Tố ghép theo chữ Hán |
| Phong thuỷ | `bo_sung_dau_hieu.json` |  | Ban biên tập soạn |  |
| Phong thuỷ | `doanh_chu_mat_bang_kb.json` |  | Ban biên tập soạn | PR #329: lời đời thường công cụ Mặt bằng & Khai trương; phép tính lấy từ Huyền Không, Bát trạch, Hoàng lịch, Kỳ Môn có sẵn |
| Phong thuỷ | `phongthuy_cung_menh.json` |  | Có nguyên văn đối chiếu | SX-C: chín điều bố trí × 8 cung (東/西四位宅圖說); phương + du niên khớp phép tính Bát trạch |
| Phong thuỷ | `phongthuy_do_thi.json` |  | Ban biên tập soạn |  |
| Phong thuỷ | `phongthuy_doi_song.json` |  | Ban biên tập soạn |  |
| Phong thuỷ | `phongthuy_hoi_gi_kb.json` |  | Ban biên tập soạn |  |
| Phong thuỷ | `phongthuy_huyen_khong.json` |  | Tóm ý cổ thư, chưa khớp từng câu |  |
| Phong thuỷ | `phongthuy_huyen_khong.json` | to_hop_81 | Có nguyên văn đối chiếu | Chặng 1 (đã soát nghĩa từng câu): 61/81 tổ hợp sao có câu nguyên văn Huyền Không Bí Chỉ / Tử Bạch Quyết / Phi Tinh Phú qua bộ kiểm SX-C3 (20 cặp còn lại giữ lời biên tập trung thực); Thành Môn Quyết + Hạ Quái/Thế Quái đối chiếu đồ bàn Thẩm Thị (huyen_khong_tham_thi.json) |
| Phong thuỷ | `phongthuy_huyen_khong.json` | the_quai | Nháp AI chờ chủ dự án duyệt | Khẩu quyết 挨星口訣 24 sơn trích từ ảnh bản in 1933 (tham_thi_huyen_khong_1933.json); đã thêm test tách khẩu quyết 24/24 sơn so THE_TINH; can_doi_chieu=true chờ soát thủ công |
| Phong thuỷ | `phongthuy_huyen_khong.json` | thanh_mon | Nháp AI chờ chủ dự án duyệt | Trích 論城門 bản in 1933 (tham_thi_huyen_khong_1933.json); can_doi_chieu=true chờ soát thủ công |
| Phong thuỷ | `phongthuy_huyen_khong.json` | nguyen_tac_tham_thi_1933 | Nháp AI chờ chủ dự án duyệt | 7 nguyên tắc cốt lõi trích từ ảnh bản in 1933 (chỉ chính văn Thẩm Trúc Nhưng); can_doi_chieu=true chờ soát thủ công |
| Phong thuỷ | `phongthuy_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu | KT-PT1: 7 dấu hiệu `bo_tri` có câu nguyên văn (`sach`); phần còn lại chưa khớp từng câu |
| Phong thuỷ | `phongthuy_kb.json` | du_nien | Có nguyên văn đối chiếu | KT-PT1: 8 du niên có câu «吉星三 / 凶星五» của Dương Trạch Thập Thư; phép tính du niên + bảng cung phi 180 năm khớp sách (test_dai_du_nien_ca_khop_phep_tinh, test_bang_cung_phi_180_nam_khop_phep_tinh); lời ý nghĩa vẫn là tóm ý |
| Phong thuỷ | `phongthuy_kb.json` | sach_xua_nha | Có nguyên văn đối chiếu | WS-3: câu Dương Trạch Thập Thư cho khối «Sách xưa nói gì về nhà của bạn»; lời Việt là tóm ý |
| Phong thuỷ | `phongthuy_sach_ghi.json` |  | Có nguyên văn đối chiếu | SX-C: 116 điều về thế nhà (論宅外形, 內形篇, 何知經…) khớp kho nguồn; vế 'vì sao hợp lẽ thường' là lời biên tập |
| Phong thuỷ | `phongthuy_tam_yeu.json` |  | Tập quán / truyền khẩu phổ thông | SX-C: tóm ý Dương Trạch Tam Yếu + Bát Trạch Minh Kính qua BẢN DỊCH Việt hiện đại; du niên 64 nhà + 64 bếp khớp phép tính |
| Phong thuỷ | `phongthuy_tam_yeu.json` | nguyen_van_doi_chieu | Tóm ý cổ thư, chưa khớp từng câu | 10 câu 【原文】 khớp kho nguồn duong_trach_tam_yeu.json — kho nguồn là chữ máy nhận dạng từ bản in hiện đại (can_doi_chieu), chưa so bản khắc đời Thanh nên CHƯA phải mức nguyên văn |
| Phong thuỷ | `phongthuy_tam_yeu.json` | nguyen_tac | Tóm ý cổ thư, chưa khớp từng câu | Đợt 3B: 7/20 nguyên tắc có câu sách gốc — 6 trường phụ cau_sach (nghĩa sát riêng) + 1 cau_sach_xem trỏ câu đã dịch ở nguyen_van_doi_chieu (một câu, một bản dịch); lời tóm ý giữ tom_y=true; khớp kho nguồn duong_trach_tam_yeu.json; 1/6 câu cau_sach ở đoạn đã soát bản khắc 1787; chưa hiện cho người dùng (tests/test_phongthuy_tam_yeu_nguon.py) |
| Phong thuỷ | `phongthuy_tam_yeu.json` | cong_cu | Ban biên tập soạn | Rà soát 2026-11-21: mức + lời công cụ Cửa – Chủ – Bếp; du niên tính bằng calc.phongthuy.cua_chu_bep (một bộ tính) |
| Phong thuỷ | `phongthuy_tham_thi_trach_van.json` |  | Tiên đề logic sách hiện đại (ghi trang) | 6 quy tắc rút ý từ Thẩm Thị Huyền Không Học (1933) và Trạch Vận Tân Án (1928): 4 cho chế độ Học thuật (thế quái, Hợp Thập · Tam Ban, Thành Môn, bốn cục), 2 cho bản Đời sống (2–5 trùng điệp ở cung cửa, Nguyệt Hoàng táo); số trang do người nạp ghi, chưa kiểm được bằng test; bản phủ en/ |
| Nhân tướng | `chi_tay_kb.json` |  | Có nguyên văn đối chiếu | Chỉ tay: 67 bài thơ vân tay quyển 10 + câu đồ hình tám cung («根基所屬», Luận thủ) khớp kho nguồn; CT-2: câu theo số đo bàn tay (`sach_do_tay`: «論手», «相指掌») + vai và lựa chọn từng cung (`cung_tay`: «根基所屬») qua bộ kiểm SX-C (tests/test_chi_tay_do.py); ngưỡng đo `do_tay` là giả định nhân trắc, can_doi_chieu; lời Việt nói giảm theo SX-C; 5 hình sách đoán về người vợ không đưa vào |
| Nhân tướng | `chi_tay_tay_kb.json` |  | Có nguyên văn đối chiếu | TK-2 chỉ tay phương Tây: câu trích tiếng Anh Cheiro 1894 + Benham 1900 (kho nguồn lớp chữ nhận dạng, can_doi_chieu) khớp từng câu; lời Việt ban biên tập; ngưỡng số đo `do_tay` giả định, can_doi_chieu; không nhóm C; CT-CV3 thêm đường Thuỷ Tinh, vòng cổ tay (lời nhắc giữ sức + không thay bác sĩ), Hoả Tinh, Trực giác, vòng Solomon, một đường ngang |
| Nhân tướng | `chitay_phuong_tay_kinh_dien.json` |  | Có nguyên văn đối chiếu | RS-3: 4 đường chính + 7 gò; 11 câu trích tiếng Anh khớp kho nguồn Cheiro, Palmistry for All (1916) và Dale, Indian Palmistry (1895) (chi_tay_dale_indian_palmistry.json, bản Gutenberg); CT-CV3 thêm 6 đường phụ máy dò trên ảnh, câu trích Benham 1900 / Cheiro 1894 (chi_tay_benham_laws_1900.json, chi_tay_cheiro_language_of_the_hand.json); lời Việt hai mặt ban biên tập viết, nháp |
| Nhân tướng | `nhan_tuong_do_hinh.json` |  | Tóm ý cổ thư, chưa khớp từng câu | lớp phủ đồ hình: nhãn chữ Hán đọc trên bản khắc Thần Tướng Toàn Biên; toạ độ đo trên ảnh; lời Việt rút từ KB |
| Nhân tướng | `nhan_tuong_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu | KT-NT1/2 + KT-N1 + KT-NT3: cả 70 câu trích sách (`dac_diem.*.sach`) khớp kho nguồn `nhan_tuong_co_thu.json` + `than_tuong_toan_bien.json` (Thần Tướng Toàn Biên bản Cổ Kim Đồ Thư Tập Thành, Băng Giám, Tâm Tướng Thiên, Linh Khu, 4 sách Tứ khố — tests/test_kt_nt1_kho_nguon.py); lời luận vẫn là tóm ý, trường `nguon` Ma Y / Thần Tướng Toàn Biên chỉ ghi phái |
| Nhân tướng | `nhan_tuong_kb.json` | luu_nien | Có nguyên văn đối chiếu | WS-2: 20 tuổi mốc khớp tên bộ vị + thứ tự của «流年運氣部位歌»; WS-4 / KT-NT3: tuổi 10–14 sửa theo chữ sách (Nhân Luân, Địa Luân) |
| Nhân tướng | `nhan_tuong_kb.json` | bai_ca_luu_nien | Có nguyên văn đối chiếu | WS-4: bài ca cắt theo 67 chặng tuổi, phủ đủ 1–100; lời Việt là tóm ý |
| Nhân tướng | `nhan_tuong_kieu_hinh.json` |  | Có nguyên văn đối chiếu | SX-C: 119 kiểu hình mày, mắt, mũi, tai, miệng (bài thơ từng kiểu) khớp kho nguồn; 7 mục gắn `ngo` |
| Nhân tướng | `nhan_tuong_lieu_trang.json` |  | Có nguyên văn đối chiếu | SX-C: Liễu Trang tướng pháp — kho nguồn là bản gõ chưa hiệu đính (can_doi_chieu), chỉ trích câu ngắn |
| Nhân tướng | `nhan_tuong_sach_ghi.json` |  | Có nguyên văn đối chiếu | SX-C: câu Thần Tướng Toàn Biên gắn với nét khảo sát + 12 cung trên mặt |
| Nhân tướng | `nhantuong_ngu_hanh_va_co_thu.json` |  | Tập quán / truyền khẩu phổ thông | Đợt 4: 5 Hình Tướng Ngũ Hành tóm ý theo Lillian Bridges (2012, còn bản quyền — không chép nguyên văn) |
| Nhân tướng | `nhantuong_ngu_hanh_va_co_thu.json` | quy_tac_co_thu | Có nguyên văn đối chiếu | PR #320 (2026-11-20): 81/150 quy tắc giữ lại, mỗi câu Hán khớp kho nguồn Liễu Trang tướng pháp / Thần Tướng Toàn Biên (than_tuong_toan_bien.json); lời Việt khuôn SX-C do ban biên tập viết |
| Nhân tướng | `nhantuong_ngu_hanh_va_co_thu.json` | quy_tac_khong_dua | Ban biên tập soạn | 69 quy tắc không đưa ra người dùng, chỉ còn mã + lý do |
| Nhân tướng | `tuong_do_anh_kb.json` |  | Ban biên tập soạn | PR #338: ngưỡng + lời phép đo ước lượng trên ảnh (mặt 3D, vùng ảnh, bàn tay) — ban biên tập tự đặt, chưa hiệu chỉnh trên ảnh thật; ANH-THAT + TON-1: ba câu so hai bàn tay / chân tóc và tên dòng bảng số đo do máy viết, máy đọc lại và duyệt theo lời giao của chủ dự án 2026-12-24 (chủ dự án chưa tự đọc) |
| Nhân tướng | `tuong_menh_doi_chieu_kb.json` |  | Ban biên tập soạn | Chặng 3.2: nháp AI đối chiếu nhịp năm lá số & tướng lưu niên (calc.nhan_tuong) / chỉ tay Saint-Germain, Practical Palmistry 1897 (câu trích trọn câu, khớp kho nguồn), chủ dự án đọc duyệt 2026-12-09 |
| Tarot | `tarot_an_phu_nguoc_kb.json` |  | Ban biên tập soạn | Chặng 3.3: nháp AI 56 lời lá Ẩn Phụ ngược viết sát nghĩa ngược của Waite 1910 (Mathers 1888 phụ); phẩm giá tính bằng calc.tarot (Book T), chủ dự án đọc duyệt 2026-12-09 |
| Tarot | `tarot_greer_nguoc.json` |  | Tiên đề logic sách hiện đại (ghi trang) | Đợt 2B: 22 Lá Ẩn Chính ngược rút ý 2 mặt từ Mary K. Greer (2002), không nguyên văn, giữ trang |
| Tarot | `tarot_kb.json` |  | Có nguyên văn đối chiếu | câu trích khớp Waite / Mathers / Book T / Papus 1892 / Case 1920 / Ouspensky 1913; lời lớp Marseille, B.O.T.A., Thoth vẫn là tóm ý (Marseille đã soát với Mathers + Papus, B.O.T.A. ẩn chính với Case 1920) |
| Kỳ Môn | `ky_mon_bi_kip_cuu_don.json` |  | Tóm ý cổ thư, chưa khớp từng câu | Cửu Độn: lời đời thường tóm ý theo Kỳ Môn Độn Giáp Bí Kíp Đại Toàn q.21 (kho chưa có sách này để kiểm; riêng Thần Độn theo Diễn Nghĩa q.2); câu sách đi kèm (`sach_ghi`) là nguyên văn Độn Giáp Diễn Nghĩa quyển 2, khớp kho nguồn don_giap_dien_nghia.json qua tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem (PR #320, 2026-11-20) |
| Kỳ Môn | `ky_mon_kb.json` |  | Ban biên tập soạn | KM-2 + Đợt 3A: lời đời thường do ban biên tập viết; câu sách của cửa, sao, cách cục, 5/8 thần và 2/11 việc khớp kho nguồn (xem từng phần) |
| Kỳ Môn | `ky_mon_kb.json` | cua | Có nguyên văn đối chiếu | mỗi cửa một câu «釋八門所主» |
| Kỳ Môn | `ky_mon_kb.json` | sao | Có nguyên văn đối chiếu | mỗi sao một câu «釋九星所主» |
| Kỳ Môn | `ky_mon_kb.json` | cach | Có nguyên văn đối chiếu | điều kiện từng cách thử bằng ví dụ «假令» của sách (tests/test_ky_mon_cach.py); lời đời thường là tóm ý |
| Kỳ Môn | `ky_mon_kb.json` | than | Tóm ý cổ thư, chưa khớp từng câu | Đợt 3A (5/8 thần có câu sách): 4 thần câu Cổ Kim Đồ Thư + Trực Phù câu Cảnh Hựu Độn Giáp Phù Ứng Kinh (kho ky_mon_phu_ung_tong_tong, chưa so bản in); Đằng Xà, Câu Trần, Chu Tước chưa có câu định nghĩa riêng nên giữ lời biên tập (tests/test_ky_mon_phu_ung_nguon.py) |
| Kỳ Môn | `ky_mon_kb.json` | viec | Tóm ý cổ thư, chưa khớp từng câu | Đợt 3A (2/11 việc có câu sách: ky_ket, tinh_tam, câu Kỳ Môn Độn Giáp Thống Tông, kho ky_mon_phu_ung_tong_tong, chưa so bản in); di_xa, giay_to, gap_go, hoa_giai, thu_no không mang câu riêng vì câu sách của chúng gần trùng câu cửa / câu khái niệm hiện cùng khối; 4 việc quản trị hiện đại giữ lời biên tập (tests/test_ky_mon_phu_ung_nguon.py) |
| Kỳ Môn | `ky_mon_kb.json` | khong_vong | Ban biên tập soạn | KM-KV 2026-12-24: ba câu sách khớp kho ky_mon_co_kim_do_thu (tests/test_ky_mon_trong_dung_yen.py); lời đời thường + `cach.phuc_ngam.hop`, `cach.phan_ngam.hop` máy viết theo uỷ quyền, chủ dự án chưa đọc |
| Chiêm tinh | `chiem_tinh_cap_goc_kb.json` |  | Ban biên tập soạn | CT-NB đợt 2: lời riêng 35 cặp hành tinh × 3 nhóm góc chiếu (trùng / thuận / căng), bỏ cặp hai hành tinh chậm; ban biên tập tự viết, không trích sách; chủ dự án đọc duyệt 2026-12-10 |
| Chiêm tinh | `chiem_tinh_cung_hoang_dao_kb.json` |  | Ban biên tập soạn | CHT-1: ban biên tập viết 12 cung hoàng đạo (điểm mạnh, điểm dễ vấp, tình yêu, công việc, việc nên làm) cho cụm /chiem-tinh/cung-hoang-dao, chủ dự án đọc duyệt 2026-12-09 |
| Chiêm tinh | `chiem_tinh_du_bao_kb.json` |  | Ban biên tập soạn | CT-DB: nháp AI báo cáo chiêm tinh — 5 chủ đề đời sống theo nhà, Mộc tinh / Thổ tinh qua 12 nhà, lời chạm điểm gốc của 5 hành tinh chậm, năm hạn (annual profection — Valens, Anthology IV) và Điểm Phúc (Lot of Fortune — Ptolemy, Tetrabiblos III.10); ban biên tập tự viết, không trích nguyên văn, chủ dự án đọc duyệt 2026-12-10; BA-10b (2026-12-29) sửa mốc tuổi theo lịch thiên văn, bỏ câu nhắc thuốc / gợi mua nhà, thêm 3 góc còn thiếu — máy viết, máy duyệt theo uỷ quyền, chủ dự án chưa tự đọc |
| Chiêm tinh | `chiem_tinh_goc_chieu_kb.json` |  | Ban biên tập soạn | Chặng 4.2: nháp AI 5 góc chiếu Ptolemaic chính, chủ dự án đọc duyệt 2026-12-09 |
| Chiêm tinh | `chiem_tinh_hanh_tinh_cung_kb.json` |  | Ban biên tập soạn | Chặng 4.2: nháp AI 13 thiên thể × 12 cung Hoàng đạo, mọi ô viết riêng từng cung — Thuỷ / Kim / Hoả tinh đủ chi tiết, Mộc / Thổ tinh nét chung của người sinh cùng quãng, Thiên Vương / Hải Vương / Diêm Vương một dòng về thế hệ (nghĩa riêng ở nhà và góc chiếu), Chiron và hai Nút ngắn; theo truyền thống chiêm tinh phương Tây hiện đại, ban biên tập tự viết — chủ dự án đọc duyệt 2026-12-09 |
| Chiêm tinh | `chiem_tinh_hanh_tinh_nha_kb.json` |  | Ban biên tập soạn | CT-NB đợt 1: 10 hành tinh × 12 nhà viết riêng từng ô (điểm sáng, nên để ý, việc ứng dụng), ban biên tập tự viết theo truyền thống chiêm tinh phương Tây, không trích sách; chủ dự án đọc duyệt 2026-12-10 |
| Chiêm tinh | `chiem_tinh_hop_doi_kb.json` |  | Ban biên tập soạn | Chặng 4.2: nháp AI đối chiếu tương tác 2 bản đồ sao Synastry không chấm điểm, chủ dự án đọc duyệt 2026-12-09 |
| Chiêm tinh | `chiem_tinh_nha_kb.json` |  | Ban biên tập soạn | Chặng 4.2: nháp AI 12 nhà & trục Asc/MC (Whole Sign & Placidus), ý chính từng nhà và Thiên Đỉnh × 12 cung viết riêng, chủ dự án đọc duyệt 2026-12-09 |
| Chiêm tinh | `chiem_tinh_nhip_thang_kb.json` |  | Ban biên tập soạn | CT-NT: nhịp từng tháng của Báo cáo chiêm tinh — 12 tín hiệu (Mặt Trời / Thuỷ / Kim / Hoả tinh qua nhà gốc, đi lùi, trăng mới, trăng tròn, năm hạn chia tháng — Valens, Anthology IV, Mộc / Thổ tinh đổi nhà) × 6 mảng đời sống, mỗi ô có điểm tốt, cần lưu ý, việc nên làm; thêm mảng Sức khoẻ & nếp sống (SK-1); ban biên tập tự viết, không trích nguyên văn — chủ dự án đọc duyệt 2026-12-10 (bản phủ en/ cũng được duyệt 2026-12-10) |
| Chiêm tinh | `chiem_tinh_noi_bat_kb.json` |  | Ban biên tập soạn | CT-NB đợt 1: lời khối "Điều nổi bật nhất của bản đồ sao" (chủ tinh bản đồ theo bảng nhà Ptolemy, cụm sao, nguyên tố / phẩm chất trội – thiếu, góc chiếu sát, hành tinh mạnh); ban biên tập tự viết, chủ dự án đọc duyệt 2026-12-10 |
| Chiêm tinh | `chiem_tinh_transit_kb.json` |  | Ban biên tập soạn | CT-NB đợt 3 + BA-10b: 727 mục transit (10 tổng quan, 120 hành tinh qua nhà, 597 góc chiếu) — ý rút từ Planets in Transit (Robert Hand, 1976; chủ dự án báo 2026-12-30 đã có giấy phép, văn bản chưa đối chiếu trong dự án), ban biên tập viết lại hoàn toàn (chế độ 1, không nguyên văn), lời sức khoẻ ở mức nhịp sinh hoạt; thêm câu giai đoạn của đợt + mảng diễn ra (ban biên tập viết); chủ dự án đọc duyệt 2026-12-10 |
| Chiêm tinh | `chiem_tinh_van_han_kb.json` |  | Ban biên tập soạn | Chặng 4.2: nháp AI chu kỳ Saturn/Jupiter/Solar Return & Transit, chủ dự án đọc duyệt 2026-12-09; 2026-12-24 thêm `saturn_return.da_qua` (CT-MOC) + `solar_return.nha` 12 nhà, `cach_tinh` (CT-VT) — máy viết, chủ dự án giao máy đọc lại và duyệt ("em đọc lại và duyệt … cho anh"), chủ dự án chưa tự đọc hai phần này |
| Thần số | `bo_sung_cap_so.json` |  | Ban biên tập soạn |  |
| Thần số | `bo_sung_nam_ca_nhan.json` |  | Ban biên tập soạn |  |
| Thần số | `bo_sung_nghe.json` |  | Ban biên tập soạn |  |
| Thần số | `bo_sung_no_nghiep.json` |  | Ban biên tập soạn |  |
| Thần số | `bo_sung_so.json` |  | Ban biên tập soạn |  |
| Thần số | `bo_sung_so_kep.json` |  | Ban biên tập soạn |  |
| Thần số | `bo_sung_tinh_yeu.json` |  | Ban biên tập soạn |  |
| Thần số | `thanso_ban_do.json` |  | Ban biên tập soạn |  |
| Thần số | `thanso_bieu_do.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_cap_so.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_chaldean.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_chaldean.json` | kep | Có nguyên văn đối chiếu | TK-2: 43/43 số kép có câu Cheiro (OCR, can_doi_chieu); bảng chữ 23/26 khớp; lời Việt là tóm ý trung tính |
| Thần số | `thanso_chan_dung.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_chi_so_phu.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_chi_so_ten.json` |  | Ban biên tập soạn | TS-TEN: nghĩa đam mê ẩn, số cân bằng, tư duy lý trí, tiềm thức, hai số cầu nối (thần số Pythagoras hiện đại, rút ý, không chép sách còn bản quyền) — chủ dự án đọc duyệt 2026-12-05 |
| Thần số | `thanso_da_phai_kb.json` |  | Ban biên tập soạn | Chặng 3.3: nháp AI so sánh phụ 5 trường phái Thần số (câu Balliett theo đúng số ngày sinh; Westcott, Chaldea dùng chung bo_sung_so / thanso_chaldean), chủ dự án đọc duyệt 2026-12-09 |
| Thần số | `thanso_depth.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_do_thi.json` |  | Ban biên tập soạn |  |
| Thần số | `thanso_doi_chieu.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_giai_thich.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_hom_nay.json` |  | Ban biên tập soạn |  |
| Thần số | `thanso_linh_vuc.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_meanings.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_noi_dau.json` |  | Ban biên tập soạn |  |
| Thần số | `thanso_phillips_kb.json` |  | Ban biên tập soạn |  |
| Thần số | `thanso_quan_he.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Thần số | `thanso_sach_co_dien.json` |  | Có nguyên văn đối chiếu | ĐO-7: câu nguyên văn Balliett 1908 (bài chính) + Sepharial 1911 (kho thanso_sepharial_kabala.json, chỉ khối đa phái) |
| Thần số | `thanso_xu_ly.json` |  | Ban biên tập soạn |  |
| Lịch · tuổi · tập quán | `gia_dinh_kb.json` |  | Tập quán / truyền khẩu phổ thông | GD-1: lời cặp con giáp, điều tập quán từng người — nháp |
| Lịch · tuổi · tập quán | `hoang_lich_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu | bảng nghi / kỵ theo sách lịch; tên Việt + nghĩa là nháp |
| Lịch · tuổi · tập quán | `ke_hoach_thang_kb.json` |  | Ban biên tập soạn | KH-1: việc định làm ↔ số tháng cá nhân / việc sách lịch — nháp |
| Lịch · tuổi · tập quán | `nam_tong_quan_kb.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Lịch · tuổi · tập quán | `sao_han_kb.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Lịch · tuổi · tập quán | `thoi_gian_lop_kb.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Lịch · tuổi · tập quán | `trach_nhat_hiep_ky_kb.json` |  | Ban biên tập soạn | Chặng 4.3: nháp đối chiếu Trạch Nhật Hiệp Kỷ Biện Phương Thư (câu Hán khớp hiep_ky_bien_phuong_thu_du_bo, lời Việt tóm ý theo đúng chữ sách), chủ dự án đọc duyệt 2026-12-09; chỗ thẻ ngày lệch sách ghi ở docs/GHI-CHU-HIEP-KY-TU-LY.md |
| Lịch · tuổi · tập quán | `truong_phai.json` |  | Ban biên tập soạn | TP-1: sổ các chỗ người dùng chọn trường phái — mô tả ban biên tập, câu Hán (trich) khớp kho nguồn (tests/test_truong_phai.py) |
| Lịch · tuổi · tập quán | `tuoi_dan_gian_kb.json` |  | Tập quán / truyền khẩu phổ thông |  |
| Liên mảng · kỹ thuật | `astro_east_west_bridge_kb.json` |  | Ban biên tập soạn | Chặng 4.2: nháp AI Cầu nối Chiêm tinh Phương Tây × Bát tự & Tử vi Phương Đông, chủ dự án đọc duyệt 2026-12-09; mục `cau_noi_v2` (CN-2, lời đối chiếu theo 5 mảng) chủ dự án duyệt bản VI + EN 2026-12-10 |
| Liên mảng · kỹ thuật | `chan_dung_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `chan_dung_net_kb.json` |  | Nháp AI chờ chủ dự án duyệt | CD-3: lời mười hai nét, ba lớp, hai mặt của Chân dung tổng hợp — nháp, chờ chủ dự án đọc duyệt; thẻ bằng chứng (_the) là cụm từ có thật trong kho gốc (tests/test_chan_dung_net.py) |
| Liên mảng · kỹ thuật | `chan_dung_net_ty_le.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `chu_y_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `chuyen_nghia_kb.json` |  | Ban biên tập soạn | nghĩa đời nay do ban biên tập viết |
| Liên mảng · kỹ thuật | `chuyen_nghia_kb.json` | khai_niem | Có nguyên văn đối chiếu | mỗi khái niệm một câu sách khớp kho nguồn; nghĩa đời nay là biên tập |
| Liên mảng · kỹ thuật | `co_van_tam_tai_kb.json` |  | Ban biên tập soạn | Chặng 2: Cố vấn Liên mảng Tam Tài (Nhân – Thiên – Địa). Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap |
| Liên mảng · kỹ thuật | `doanh_chu_cam_nang_kb.json` |  | Ban biên tập soạn | Chặng 2: Cẩm nang Chiến lược Kinh doanh 5 trụ (Thị trường, Địa điểm/Thành Môn, Nhân sự, Văn phòng, Cửa hàng). Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap |
| Liên mảng · kỹ thuật | `dong_thuan_thong_ke.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `giao_thoa_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `go_nut_doi_song_kb.json` |  | Ban biên tập soạn | Chặng 1: 4 mạch gỡ nút đời sống. Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap |
| Liên mảng · kỹ thuật | `goc_nhin.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `goi_y_cheo_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `hoan_canh_kb.json` |  | Ban biên tập soạn | EN-2 mục 5 đã duyệt; phần HC-2 / HC-2b / HC-2c (theo_khai, cau_theo_khai, luan_theo_khai, lech_khai) chủ dự án đọc duyệt 2026-12-03 |
| Liên mảng · kỹ thuật | `loi_tre_kb.json` |  | Ban biên tập soạn | CUA-TRE: cụm người lớn nói lại cho bài trẻ dưới 16 tuổi + danh sách gập — lời ban biên tập |
| Liên mảng · kỹ thuật | `ngay_cap_nhat.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `nhat_quan_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `push_sang_nay.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `sat_ban_kb.json` |  | Ban biên tập soạn | SAT-BAN: điều tự khai → việc nên xem tháng, câu hỏi gợi ý, thứ tự ở Hôm nay, tên gọi người / nơi; không có câu luận, không đổi mức. Chủ dự án giao Claude đọc lại và duyệt thay, 2027-01-01 (chủ dự án chưa tự đọc từng câu) |
| Liên mảng · kỹ thuật | `sinh_nuoc_ngoai_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `slug_en.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `su_vu_chien_thuat_kb.json` |  | Ban biên tập soạn | Chặng 3.1: nháp AI Chiến thuật Sự vụ tức thời (Kỳ Môn Thời Gia · Lục Hào đọc riêng; dụng thần lấy từ kinhdich_tra_loi.dung_than_viec; câu Hán trích nguyên văn ky_mon_co_kim_do_thu & tang_san_boc_dich), chủ dự án đọc duyệt 2026-12-09; 15 câu theo góc sát nhất (`theo_goc`): máy viết, máy đọc lại và duyệt theo lời giao 2026-12-29 |
| Liên mảng · kỹ thuật | `suc_khoe_kb.json` |  | Tóm ý cổ thư, chưa khớp từng câu | hành ↔ tạng phủ theo Nội Kinh; tên bệnh hay gặp là kiến thức phổ thông (SK-2) |
| Liên mảng · kỹ thuật | `ten_en.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `tham_dinh.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `thuat_ngu_en.json` |  | Tệp kỹ thuật |  |
| Liên mảng · kỹ thuật | `tu_dien.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `tuan_hai_nguoi_kb.json` |  | Ban biên tập soạn |  |
| Liên mảng · kỹ thuật | `tuoi_cao_kb.json` |  | Ban biên tập soạn | RIÊNG-1: lời cho người từ 60 tuổi (giai đoạn, năm, tháng, chương Nghỉ ngơi & hưởng thụ) + cụm việc làm nói lại — lời ban biên tập |
| Liên mảng · kỹ thuật | `ung_dung_co_dien_kb.json` |  | Ban biên tập soạn | Chặng 1: ứng dụng Ngũ hành, điều hoà Vận 9 & đối chiếu 2 phái. Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap |
| Liên mảng · kỹ thuật | `y_dinh_chung.json` |  | Ban biên tập soạn |  |

## Chủ dự án đã đọc duyệt chưa (sổ duyệt)

Sổ duyệt tách khỏi mức ở trên: mức nói lời truy được về đâu, sổ duyệt nói lời AI viết đã có người đọc chưa. Không
mức nào là "đã thẩm định" của chuyên gia.

| Mảng | Chủ dự án đọc duyệt | Chủ dự án duyệt một phần | Máy soát theo uỷ quyền, CHƯA có người đọc | Máy soát nội dung, chủ dự án duyệt mẫu | Máy soát luật, chủ dự án duyệt mẫu | Chưa duyệt | Không xét |
|---|---|---|---|---|---|---|---|
| Bát tự | 5 |  | 9 |  |  |  |  |
| Tử vi | 11 |  | 11 |  |  |  |  |
| Kinh Dịch |  |  | 5 | 1 |  |  | 3 |
| Phong thuỷ |  | 1 | 10 |  |  |  |  |
| Nhân tướng | 1 |  | 10 |  |  |  |  |
| Tarot | 1 |  | 2 |  |  |  |  |
| Kỳ Môn |  |  | 2 |  |  |  |  |
| Chiêm tinh | 12 |  |  |  |  |  |  |
| Thần số | 3 |  | 24 |  |  |  |  |
| Lịch · tuổi · tập quán | 3 |  | 6 |  |  |  |  |
| Liên mảng · kỹ thuật | 7 |  | 14 |  |  | 2 | 8 |
| **Tổng** | 43 | 1 | 93 | 1 | 0 | 2 | 11 |

| Mảng | Tệp | Duyệt | Ngày | Ghi chú |
|---|---|---|---|---|
| Bát tự | `battu_ban_do_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-23 | phần cũ duyệt 2026-12-22; mới: mau.nam_ve_tru; uỷ quyền 2026-12-23: «lời mới nháp, em đọc và duyệt thay anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-rieng-1.md` |
| Bát tự | `battu_dieu_hau.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Bát tự | `battu_doi_song_kb.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-4: sáu lượt soát vòng 1 + vòng 2 tách lỗi / chỗ nghi; chủ dự án đọc bảng 59 câu đổi và duyệt 2026-12-16 |
| Bát tự | `battu_kb.json` · **gốc** | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-4: sáu lượt soát vòng 1 + vòng 2 tách lỗi / chỗ nghi; chủ dự án đọc bảng 59 câu đổi và duyệt 2026-12-16 |
| Bát tự | `battu_luan_hoi_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-23 | phần cũ chủ dự án duyệt 2026-12-16; mới: câu thẻ người và lý do duyên muộn; uỷ quyền 2026-12-23: «lời mới nháp, em đọc và duyệt thay anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-rieng-1.md` |
| Bát tự | `battu_ngay_gio.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Bát tự | `battu_sach_ghi.json` · **gốc** | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-4: sáu lượt soát vòng 1 + vòng 2 tách lỗi / chỗ nghi; chủ dự án đọc bảng 59 câu đổi và duyệt 2026-12-16 |
| Bát tự | `battu_thien_ly_menh_cao.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn) |
| Bát tự | `battu_trich_thien_tuy_bo_chu.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn) |
| Bát tự | `bo_sung_nhat_chu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Bát tự | `bo_sung_thap_than.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Bát tự | `doanh_chu_gop_von_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Bát tự | `doanh_chu_lich_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Bát tự | `doanh_chu_quan_ly_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `bo_sung_cung.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `bo_sung_hoa_cung.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `bo_sung_sao.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `su_kien_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `tuvi_ban_do_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `tuvi_cach_cuc.json` · **gốc** | Chủ dự án đọc duyệt | 2026-12-15 | DUYET-3: sáu lượt soát vòng 1 + một lượt phản biện vòng 2; chủ dự án đọc bảng 79 câu đổi, rồi báo đã đọc trọn ~6.100 chuỗi của ba tệp gốc và duyệt 2026-12-15 |
| Tử vi | `tuvi_co_thu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `tuvi_cung_sao_menh_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `tuvi_doi_song_kb.json` | Chủ dự án đọc duyệt | 2026-12-15 | DUYET-2: máy soát nội dung, chủ dự án đọc trang mẫu; sau đó chủ dự án báo đã đọc trọn tệp và duyệt 2026-12-15 |
| Tử vi | `tuvi_hai_nguoi_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `tuvi_kb.json` · **gốc** | Chủ dự án đọc duyệt | 2026-12-15 | DUYET-3: sáu lượt soát vòng 1 + một lượt phản biện vòng 2; chủ dự án đọc bảng 79 câu đổi, rồi báo đã đọc trọn ~6.100 chuỗi của ba tệp gốc và duyệt 2026-12-15 |
| Tử vi | `tuvi_luan_hoi_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-23 | phần cũ chủ dự án duyệt 2026-12-16; mới: hai_mat, nam_viec, vi_sao_muon, sao_kiem_tien, dong_mang.hai_chieu; uỷ quyền 2026-12-23: «lời mới nháp, em đọc và duyệt thay anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-rieng-1.md` |
| Tử vi | `tuvi_phi_hoa_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-16 | DUYET-6: soát toàn tệp — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; lời người lớn giữ, thêm lời riêng cho người chưa đủ 16 tuổi; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-16: «làm tiếp tuvi_phi_hoa_kb (248 câu), chu_y_kb (35) và suc_khoe_kb (27) đi em, nhớ review QC kỹ cho anh và duyệt luôn cho anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-phi-hoa-chu-y-suc-khoe.md` |
| Tử vi | `tuvi_phi_hoa_luong_672.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn) |
| Tử vi | `tuvi_sach_ghi.json` · **gốc** | Chủ dự án đọc duyệt | 2026-12-15 | DUYET-3: sáu lượt soát vòng 1 + một lượt phản biện vòng 2; chủ dự án đọc bảng 79 câu đổi, rồi báo đã đọc trọn ~6.100 chuỗi của ba tệp gốc và duyệt 2026-12-15 |
| Tử vi | `tuvi_sao_luu_kb.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-7: máy soát nội dung (đối chiếu Toàn Thư) + vòng 2; chủ dự án đọc bảng câu đổi và duyệt hết |
| Tử vi | `tuvi_tan_bien_nam_phai.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-12: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-tuvi-battu-con-lai.md` |
| Tử vi | `tuvi_tro_luc_kb.json` | Chủ dự án đọc duyệt | 2026-12-03 | TL-2 |
| Tử vi | `tuvi_trung_chau_60_tinh_he.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn) |
| Tử vi | `tuvi_trung_chau_cung.json` | Chủ dự án đọc duyệt | 2026-11-30 | CD-C2: 660 mục Trung Châu theo cung |
| Tử vi | `tuvi_tu_van_thai_tue.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn) |
| Tử vi | `tuvi_y_bo_sung.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn) |
| Kinh Dịch | `bo_sung_que.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-kinhdich.md` |
| Kinh Dịch | `kinhdich_dich_lam.json` | Không xét |  | nguyên văn Tiêu Thị Dịch Lâm, chưa có lời Việt |
| Kinh Dịch | `kinhdich_doi_song.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-kinhdich.md` |
| Kinh Dịch | `kinhdich_hao.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-kinhdich.md` |
| Kinh Dịch | `kinhdich_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-kinhdich.md` |
| Kinh Dịch | `kinhdich_legge.json` | Không xét |  | nguyên văn Legge 1882 |
| Kinh Dịch | `kinhdich_luc_hao_thuc_chien.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-kinhdich.md` |
| Kinh Dịch | `kinhdich_tra_loi.json` | Máy soát nội dung, chủ dự án duyệt mẫu (mẫu 3%) | 2026-12-15 | ĐO-7: 52 câu sach_cau_truc chủ dự án đọc; phần còn lại (384 nhãn hào, khuôn câu, Thế–Ứng, dụng thần theo việc, sách xưa theo việc) hai agent soát theo chữ đoán / kho nguồn, Claude sửa 8 nhãn + 15 câu, chủ dự án duyệt trước 2026-12-15 («làm tiếp đi em, anh duyệt nhé»); bản Anh en/ chủ dự án duyệt 2026-12-15; báo cáo `docs/soat/2026-12-kinhdich_tra_loi.md` |
| Kinh Dịch | `kinhdich_truyen_nghia.json` | Không xét |  | bản dịch Ngô Tất Tố ghép theo chữ Hán, không phải lời AI |
| Phong thuỷ | `bo_sung_dau_hieu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `doanh_chu_mat_bang_kb.json` | Chủ dự án duyệt một phần | 2026-12-03 | CN-BV: chỉ các khoá thêm ở đợt Cẩm nang bản vẽ; phần MB-1 chưa duyệt |
| Phong thuỷ | `phongthuy_cung_menh.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_do_thi.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_doi_song.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_hoi_gi_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_huyen_khong.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_sach_ghi.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_tam_yeu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Phong thuỷ | `phongthuy_tham_thi_trach_van.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-phongthuy.md` |
| Nhân tướng | `chi_tay_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `chi_tay_tay_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `chitay_phuong_tay_kinh_dien.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `nhan_tuong_do_hinh.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `nhan_tuong_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `nhan_tuong_kieu_hinh.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `nhan_tuong_lieu_trang.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `nhan_tuong_sach_ghi.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `nhantuong_ngu_hanh_va_co_thu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `tuong_do_anh_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-nhantuong.md` |
| Nhân tướng | `tuong_menh_doi_chieu_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Tarot | `tarot_an_phu_nguoc_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Tarot | `tarot_greer_nguoc.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; nhãn da_doi_chieu_sach_goc trong tệp chưa có ghi nhận ai / ngày đối chiếu; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-tarot.md` |
| Tarot | `tarot_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-21: «Làm tiếp các KB và duyệt cho anh»; 3 vòng soát; báo cáo `docs/soat/2026-12-tarot.md` |
| Kỳ Môn | `ky_mon_bi_kip_cuu_don.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Kỳ Môn | `ky_mon_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Chiêm tinh | `chiem_tinh_cap_goc_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | CT-DB · CT-NB · CT-NT |
| Chiêm tinh | `chiem_tinh_cung_hoang_dao_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Chiêm tinh | `chiem_tinh_du_bao_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | CT-DB · CT-NB · CT-NT |
| Chiêm tinh | `chiem_tinh_goc_chieu_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Chiêm tinh | `chiem_tinh_hanh_tinh_cung_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Chiêm tinh | `chiem_tinh_hanh_tinh_nha_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | CT-DB · CT-NB · CT-NT |
| Chiêm tinh | `chiem_tinh_hop_doi_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Chiêm tinh | `chiem_tinh_nha_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Chiêm tinh | `chiem_tinh_nhip_thang_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | CT-DB · CT-NB · CT-NT |
| Chiêm tinh | `chiem_tinh_noi_bat_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | CT-DB · CT-NB · CT-NT |
| Chiêm tinh | `chiem_tinh_transit_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | CT-DB · CT-NB · CT-NT |
| Chiêm tinh | `chiem_tinh_van_han_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Thần số | `bo_sung_cap_so.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `bo_sung_nam_ca_nhan.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `bo_sung_nghe.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `bo_sung_no_nghiep.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `bo_sung_so.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `bo_sung_so_kep.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `bo_sung_tinh_yeu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_ban_do.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_bieu_do.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_cap_so.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_chaldean.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_chan_dung.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_chi_so_phu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_chi_so_ten.json` | Chủ dự án đọc duyệt | 2026-12-05 | TS-TEN |
| Thần số | `thanso_da_phai_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Thần số | `thanso_depth.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_do_thi.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_doi_chieu.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_giai_thich.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_hom_nay.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_linh_vuc.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_meanings.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_noi_dau.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_phillips_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_quan_he.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Thần số | `thanso_sach_co_dien.json` | Chủ dự án đọc duyệt | 2026-12-15 | ĐO-7: chủ dự án giao soát lời Việt và duyệt luôn (không để nháp AI); bản Anh do agent đọc như người bản xứ soát, chủ dự án duyệt 2026-12-15 |
| Thần số | `thanso_xu_ly.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-21 | DUYET-8: soát hai vai (người xem + chuyên gia); uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-thanso.md` |
| Lịch · tuổi · tập quán | `gia_dinh_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Lịch · tuổi · tập quán | `hoang_lich_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Lịch · tuổi · tập quán | `ke_hoach_thang_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Lịch · tuổi · tập quán | `nam_tong_quan_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Lịch · tuổi · tập quán | `sao_han_kb.json` | Chủ dự án đọc duyệt | 2026-12-16 | DUYET-7: máy soát nội dung (đối chiếu Toàn Thư) + vòng 2; chủ dự án đọc bảng câu đổi và duyệt hết |
| Lịch · tuổi · tập quán | `thoi_gian_lop_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Lịch · tuổi · tập quán | `trach_nhat_hiep_ky_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Lịch · tuổi · tập quán | `truong_phai.json` | Chủ dự án đọc duyệt | 2026-12-15 | chủ dự án xác nhận đã đọc (DUYET-1) |
| Lịch · tuổi · tập quán | `tuoi_dan_gian_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `astro_east_west_bridge_kb.json` | Chủ dự án đọc duyệt | 2026-12-10 | Chặng 4.2 duyệt 2026-12-09; mục cau_noi_v2 duyệt 2026-12-10 |
| Liên mảng · kỹ thuật | `chan_dung_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `chan_dung_net_kb.json` | Chưa duyệt |  |  |
| Liên mảng · kỹ thuật | `chan_dung_net_ty_le.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `chu_y_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-16 | DUYET-6: soát toàn tệp — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; lời người lớn giữ, thêm lời riêng cho người chưa đủ 16 tuổi; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-16: «làm tiếp tuvi_phi_hoa_kb (248 câu), chu_y_kb (35) và suc_khoe_kb (27) đi em, nhớ review QC kỹ cho anh và duyệt luôn cho anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-phi-hoa-chu-y-suc-khoe.md` |
| Liên mảng · kỹ thuật | `chuyen_nghia_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `co_van_tam_tai_kb.json` | Chủ dự án đọc duyệt | 2026-11-26 | Chặng 1–2 |
| Liên mảng · kỹ thuật | `doanh_chu_cam_nang_kb.json` | Chủ dự án đọc duyệt | 2026-11-26 | Chặng 1–2 |
| Liên mảng · kỹ thuật | `dong_thuan_thong_ke.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `giao_thoa_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `go_nut_doi_song_kb.json` | Chủ dự án đọc duyệt | 2026-11-26 | Chặng 1–2 |
| Liên mảng · kỹ thuật | `goc_nhin.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `goi_y_cheo_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `hoan_canh_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-23 | phần cũ chủ dự án duyệt 2026-12-03; mới: luật theo tuổi _tuoi_35 / _tuoi_52 / _tuoi_60; uỷ quyền 2026-12-23: «lời mới nháp, em đọc và duyệt thay anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-rieng-1.md` |
| Liên mảng · kỹ thuật | `loi_tre_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-16 | CUA-TRE: Claude quyết theo cách chuyên gia dùng; lời chỉ nói lại cụm người lớn sang tuổi đi học; uỷ quyền 2026-12-16: «làm theo hướng có lợi cho users, … tùy em quyết định nhé, làm xong xanh thì merge cho anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-cua-tre.md` |
| Liên mảng · kỹ thuật | `ngay_cap_nhat.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `nhat_quan_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `push_sang_nay.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `sat_ban_kb.json` | Chưa duyệt |  |  |
| Liên mảng · kỹ thuật | `sinh_nuoc_ngoai_kb.json` | Chủ dự án đọc duyệt | 2026-12-15 | chủ dự án xác nhận đã đọc (DUYET-1) |
| Liên mảng · kỹ thuật | `slug_en.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `su_vu_chien_thuat_kb.json` | Chủ dự án đọc duyệt | 2026-12-09 | Chặng 3–4 |
| Liên mảng · kỹ thuật | `suc_khoe_kb.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-16 | DUYET-6: soát toàn tệp — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; lời người lớn giữ, thêm lời riêng cho người chưa đủ 16 tuổi; bảng câu đổi ở báo cáo; uỷ quyền 2026-12-16: «làm tiếp tuvi_phi_hoa_kb (248 câu), chu_y_kb (35) và suc_khoe_kb (27) đi em, nhớ review QC kỹ cho anh và duyệt luôn cho anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-phi-hoa-chu-y-suc-khoe.md` |
| Liên mảng · kỹ thuật | `ten_en.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `tham_dinh.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `thuat_ngu_en.json` | Không xét |  |  |
| Liên mảng · kỹ thuật | `tu_dien.json` · **gốc** | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `tuan_hai_nguoi_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |
| Liên mảng · kỹ thuật | `tuoi_cao_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-23 | cả tệp là lời mới cho người từ 60 tuổi; uỷ quyền 2026-12-23: «lời mới nháp, em đọc và duyệt thay anh»; 2 vòng soát; báo cáo `docs/soat/2026-12-rieng-1.md` |
| Liên mảng · kỹ thuật | `ung_dung_co_dien_kb.json` | Chủ dự án đọc duyệt | 2026-11-26 | Chặng 1–2 |
| Liên mảng · kỹ thuật | `y_dinh_chung.json` | Máy soát theo uỷ quyền, CHƯA có người đọc | 2026-12-22 | DUYET-13: soát hai vai, phản biện, tìm bằng chứng; uỷ quyền 2026-12-21: «Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)»; 2 vòng soát; báo cáo `docs/soat/2026-12-17-tep-cuoi.md` |

### Thứ tự soát: kho gốc trước (DUYET-2)

Tệp **gốc** là nơi các tệp khác của mảng lấy nghĩa. Gốc lệch thì tệp dẫn xuất lệch theo, nên mỗi mảng soát gốc
trước. Tệp dẫn xuất đã soát mà gốc chưa soát thì dòng của nó ghi rõ "gốc chưa soát".

| Nhóm | Tệp gốc | Duyệt |
|---|---|---|
| Liên mảng · kỹ thuật | `suc_khoe_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Liên mảng · kỹ thuật | `chu_y_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Liên mảng · kỹ thuật | `tu_dien.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Tử vi | `tuvi_kb.json` | Chủ dự án đọc duyệt |
| Tử vi | `tuvi_cach_cuc.json` | Chủ dự án đọc duyệt |
| Tử vi | `tuvi_sach_ghi.json` | Chủ dự án đọc duyệt |
| Bát tự | `battu_kb.json` | Chủ dự án đọc duyệt |
| Bát tự | `battu_sach_ghi.json` | Chủ dự án đọc duyệt |
| Kinh Dịch | `kinhdich_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Kinh Dịch | `kinhdich_hao.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Phong thuỷ | `phongthuy_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Phong thuỷ | `phongthuy_sach_ghi.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Nhân tướng | `nhan_tuong_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Nhân tướng | `nhan_tuong_sach_ghi.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Tarot | `tarot_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Thần số | `thanso_meanings.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Thần số | `thanso_chan_dung.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Kỳ Môn | `ky_mon_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Lịch · tuổi · tập quán | `hoang_lich_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |
| Lịch · tuổi · tập quán | `tuoi_dan_gian_kb.json` | Máy soát theo uỷ quyền, CHƯA có người đọc |

## Cách nâng mức một phần

1. Nạp nguyên văn cổ thư công cộng vào `engine/fixtures/nguon/` (bộ nạp trong `engine/scripts/nap_*.py`).
2. Thêm trường trích vào KB và viết test "câu trích là chuỗi con nguyên văn".
3. Sửa sổ `do_tin.py` (ghi tên kho + tên test) rồi chạy lại script này.
