# -*- coding: utf-8 -*-
"""Tầng KB — SỔ ĐỘ TIN của kho tri thức (KT-TT6). Nội bộ: không route nào trả sổ này ra ngoài (BM-1).

Mỗi tệp trong `kb/data/` (và một số PHẦN trong tệp) mang MỘT mức, xếp theo "lời này truy được về đâu":

- `nguyen_van`         — có nguyên văn cổ thư trong kho nguồn `fixtures/nguon/` VÀ có test so khớp (ghi tên kho + tên test).
- `tom_y_co_thu`       — tóm ý từ cổ thư nêu tên; chưa khớp từng câu với nguyên văn (việc của các đợt đối chiếu sau).
- `luat_tom_y`         — tiên đề / luật logic rút ý từ sách hiện đại còn bản quyền (PR #320 phương án C: không chép nguyên văn, ghi nguồn + trang).
                         ĐIỀU KIỆN (test `tests/test_do_tin_kb.py`): mọi mục cụ thể có số trang đối chiếu (`tr. N`), không chứa chuỗi Hán nào ngoài tên sách / tác giả;
                         tệp chưa ghi được số trang thì để `truyen_thong` — KHÔNG bịa trang.
- `truyen_thong`       — tập quán dân gian, truyền khẩu hoặc trường phái phổ thông chưa đối chiếu trang sách cụ thể.
- `bien_tap`           — ban biên tập soạn (đã rà soát ổn định): lời diễn giải đời thường, ứng dụng, mẫu câu.
- `nhap_ai_cho_duyet`  — nháp mới do AI biên soạn, đang chờ chủ dự án đọc duyệt trước khi chuyển sang `bien_tap`.
- `he_thong`           — tệp kỹ thuật (bảng tên, slug, sổ ngày, số thống kê): không phải tri thức để luận.

Mức KHÔNG phải nhãn "đã thẩm định" (thẩm định là việc của chuyên gia — `tham_dinh.json`) và không hiện cho người dùng.
Mức do NGƯỜI ghi vào sổ, máy chỉ kiểm tính nhất quán: tệp mới phải vào sổ; `nguyen_van` phải có kho + test thật
(`tests/test_do_tin_kb.py`). Nâng mức một phần = nạp nguyên văn vào kho nguồn + viết test so khớp, rồi sửa sổ.
"""
from __future__ import annotations

THANG = ("nguyen_van", "tom_y_co_thu", "luat_tom_y", "truyen_thong", "bien_tap", "nhap_ai_cho_duyet", "he_thong")
TEN_MUC = {
    "nguyen_van": "Có nguyên văn đối chiếu",
    "tom_y_co_thu": "Tóm ý cổ thư, chưa khớp từng câu",
    "luat_tom_y": "Tiên đề logic sách hiện đại (ghi trang)",
    "truyen_thong": "Tập quán / truyền khẩu phổ thông",
    "bien_tap": "Ban biên tập soạn",
    "nhap_ai_cho_duyet": "Nháp AI chờ chủ dự án duyệt",
    "he_thong": "Tệp kỹ thuật",
}

_T = "tests/test_kt_tt_kho_nguon.py"


def _nv(kho: str, test: str, ghi_chu: str = "") -> dict:
    return {"muc": "nguyen_van", "kho": kho, "test": test, "ghi_chu": ghi_chu}


# tệp → {"muc": mức mặc định của tệp, "mang": mảng, "phan": {khoá gốc trong tệp: mức riêng}, "ghi_chu"}
SO: dict[str, dict] = {
    # ---- Bát tự
    "battu_ngay_gio.json": {"mang": "battu", **_nv("tam_menh_thong_hoi_du_bo.json", "tests/test_tk2_battu_ngay_gio.py::test_han_la_chuoi_con_kho_nguon_dung_muc",
                                                "TK-2: 120 bài ca chung «六X日Y時斷» quyển 8–9, mỗi câu đúng mục can ngày × giờ")},
    "battu_sach_ghi.json": {"mang": "battu", **_nv("tam_menh_thong_hoi.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                                                "SX-C: câu Tam Mệnh Thông Hội + Uyên Hải Tử Bình (thần sát, thập thần, lục thân, tính nết, thân thể) khớp kho nguồn")},
    "battu_dieu_hau.json": {"mang": "battu", **_nv("cung_thong_bao_giam.json", f"{_T}::test_dieu_hau_khop_nguyen_van_tung_o")},
    "battu_thien_ly_menh_cao.json": {"mang": "battu", "muc": "luat_tom_y",
                                     "ghi_chu": "10 quy tắc Thập Thần, Dụng Thần & Cách Cục 2 chiều rút ý từ Thiên Lý Mệnh Cảo (Vi Thiên Lý, 1935 — bazi-kb BAZI_QLMG_HANS); mọi quy tắc đã đối chiếu số trang bản in thật (tr. 26–90), không chép nguyên văn chữ Hán"},
    "battu_trich_thien_tuy_bo_chu.json": {"mang": "battu", "muc": "luat_tom_y",
                                          "ghi_chu": "14 quy tắc 2 chiều (12 nguyên cục + 2 Tuế Vận) + 14 ca mẫu rút ý từ Trích Thiên Tủy Bổ Chú (Từ Lạc Ngô, 1937); số trang do người nạp ghi, chưa kiểm được bằng test (chưa có văn bản nguồn trong fixtures/nguon); mỗi luật ≤ 10 % trên 1.000 lá (test); bản phủ en/"},
    "battu_kb.json": {"mang": "battu", "muc": "tom_y_co_thu", "phan": {
        "co_tho": _nv("uyen_hai_tu_binh.json", f"{_T}::test_co_tho_nhat_chu_khop_nguyen_van_uyen_hai"),
        "co_van_thap_than": _nv("uyen_hai_tu_binh.json", f"{_T}::test_co_van_thap_than_khop_nguyen_van_uyen_hai"),
        "co_van_phu_uc": _nv("trich_thien_tuy.json", "tests/test_battu_cach_doc_nguon.py::test_co_van_phu_uc_khop_trich_thien_tuy",
                             "Việc C2: 3 câu nguyên văn Trích Thiên Tủy («衰旺», «中和») theo sức thân mạnh / yếu / cân bằng"),
        "cach_cuc_tbct": _nv("tu_binh_chan_thuyen.json", "tests/test_battu_cach_doc_nguon.py::test_cach_cuc_tbct_trich_khop_kho_nguon",
                             "Việc C1: 11/11 cách cục có câu nguyên văn đúng thiên Tử Bình Chân Thuyên + nghĩa Việt biên tập"),
        "nap_am": {"muc": "truyen_thong"}, "mau": {"muc": "bien_tap"}, "giai_thich": {"muc": "bien_tap"}}},
    "battu_doi_song_kb.json": {"mang": "battu", "muc": "bien_tap", "phan": {
        "cach": {"muc": "tom_y_co_thu", "ghi_chu": "ba cách Thất Sát / Chính Ấn / Thiên Ấn đã khớp «Luận dụng thần» (Q5)"},
        "ngoai_cach": _nv("tu_binh_chan_thuyen.json", "tests/test_battu_ngoai_cach.py::test_trich_la_nguyen_van",
                          "câu hỷ / kỵ khớp nguyên văn; lời đời thường là tóm ý")}},
    "battu_ban_do_kb.json": {"mang": "battu", "muc": "bien_tap", "ghi_chu": "BD-1 Bản đồ Bát tự: lời ô, quan hệ, năm — ban biên tập", "phan": {
        "trich": _nv("tam_menh_thong_hoi_du_bo.json", "tests/test_battu_ban_do.py::test_tuoi_theo_sach_va_nam_that",
                     "ba câu nguyên văn về tuổi của từng trụ")}},
    "bo_sung_nhat_chu.json": {"mang": "battu", "muc": "bien_tap"},
    "bo_sung_thap_than.json": {"mang": "battu", "muc": "bien_tap"},
    # ---- Kỳ Môn
    "ky_mon_kb.json": {"mang": "kymon", "muc": "bien_tap", "ghi_chu": "KM-2 + Đợt 3A: lời đời thường do ban biên tập viết; câu sách của cửa, sao, cách cục, 5/8 thần và 2/11 việc khớp kho nguồn (xem từng phần)", "phan": {
        "cua": _nv("ky_mon_co_kim_do_thu.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem", "mỗi cửa một câu «釋八門所主»"),
        "sao": _nv("ky_mon_co_kim_do_thu.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem", "mỗi sao một câu «釋九星所主»"),
        "cach": _nv("ky_mon_co_kim_do_thu.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                    "điều kiện từng cách thử bằng ví dụ «假令» của sách (tests/test_ky_mon_cach.py); lời đời thường là tóm ý"),
        "than": {"muc": "tom_y_co_thu",
                 "ghi_chu": "Đợt 3A (5/8 thần có câu sách): 4 thần câu Cổ Kim Đồ Thư + Trực Phù câu Cảnh Hựu Độn Giáp Phù Ứng Kinh (kho ky_mon_phu_ung_tong_tong, chưa so bản in); Đằng Xà, Câu Trần, Chu Tước chưa có câu định nghĩa riêng nên giữ lời biên tập (tests/test_ky_mon_phu_ung_nguon.py)"},
        "viec": {"muc": "tom_y_co_thu",
                 "ghi_chu": "Đợt 3A (2/11 việc có câu sách: ky_ket, tinh_tam, câu Kỳ Môn Độn Giáp Thống Tông, kho ky_mon_phu_ung_tong_tong, chưa so bản in); di_xa, giay_to, gap_go, hoa_giai, thu_no không mang câu riêng vì câu sách của chúng gần trùng câu cửa / câu khái niệm hiện cùng khối; 4 việc quản trị hiện đại giữ lời biên tập (tests/test_ky_mon_phu_ung_nguon.py)"},
        "khong_vong": {"muc": "bien_tap", "ghi_chu": "KM-KV 2026-12-24: ba câu sách khớp kho ky_mon_co_kim_do_thu (tests/test_ky_mon_trong_dung_yen.py); lời đời thường + `cach.phuc_ngam.hop`, `cach.phan_ngam.hop` máy viết theo uỷ quyền, chủ dự án chưa đọc"}}},
    "ky_mon_bi_kip_cuu_don.json": {"mang": "kymon", "muc": "tom_y_co_thu",
                                   "ghi_chu": "Cửu Độn: lời đời thường tóm ý theo Kỳ Môn Độn Giáp Bí Kíp Đại Toàn q.21 (kho chưa có sách này để kiểm; riêng Thần Độn theo Diễn Nghĩa q.2); câu sách đi kèm "
                                              "(`sach_ghi`) là nguyên văn Độn Giáp Diễn Nghĩa quyển 2, khớp kho nguồn don_giap_dien_nghia.json "
                                              "qua tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem (PR #320, 2026-11-20)"},
    # ---- Liên mảng — kho chuyển nghĩa (2026-11-18): khái niệm cổ → nghĩa đời nay theo lĩnh vực
    "chuyen_nghia_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "nghĩa đời nay do ban biên tập viết", "phan": {
        "khai_niem": _nv("ky_mon_co_kim_do_thu.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                         "mỗi khái niệm một câu sách khớp kho nguồn; nghĩa đời nay là biên tập")}},
    # ---- Tử vi
    "tuvi_sach_ghi.json": {"mang": "tuvi", **_nv("tu_vi_dau_so_toan_thu.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                                               "SX-C + Việc B: 520 câu Toàn Thư quyển 3 (sao × cung) khớp kho nguồn; lời Việt là tóm ý đã nói giảm (A / B / C)")},
    "tuvi_kb.json": {"mang": "tuvi", "muc": "tom_y_co_thu", "phan": {
        "phu_tinh_cung": _nv("tu_vi_dau_so_toan_thu.json", f"{_T}::test_phu_tinh_cung_khop_nguyen_van_toan_thu"),
        "sao_nho": {"muc": "truyen_thong", "ghi_chu": "tóm ý Tử vi đẩu số tân biên + tên phái Trung Châu; từng mục có do_tin"},
        "mau": {"muc": "bien_tap"}, "giai_thich": {"muc": "bien_tap"}, "doc_tung_buoc": {"muc": "bien_tap"}}},
    "tuvi_cach_cuc.json": {"mang": "tuvi", "muc": "tom_y_co_thu",
                           "ghi_chu": "7 cách có `sach_ghi` khớp «định phú / quý cục» (test_cach_cuc_sach_ghi_khop_dinh_cuc_toan_thu); 37 cách có cổ ca trỏ Cốt Tuỷ Phú; Quân thần khánh hội + Nguyệt sinh thương hải sửa theo sách (KT-TT8); Mã đầu đới kiếm, Lộc Mã bội ấn giữ cách phổ biến, gắn `khac_dieu_kien`"},
    "tuvi_co_thu.json": {"mang": "tuvi", "muc": "tom_y_co_thu", "phan": {
        "cau": _nv("tu_vi_dau_so_toan_thu.json", "tests/test_tuvi_co_thu.py::test_nguyen_van_khop_kho_nguon_toan_thu_tung_chu",
                   "84 câu Cốt Tuỷ Phú khớp từng chữ (giản ↔ phồn); phiên âm, nghĩa là nháp; chưa so bản khắc 1600")}},
    "tuvi_phi_hoa_kb.json": {"mang": "tuvi", "muc": "truyen_thong", "ghi_chu": "phi tinh tứ hoá — trường phái hiện đại"},
    "tuvi_phi_hoa_luong_672.json": {"mang": "tuvi", "muc": "luat_tom_y",
                                    "ghi_chu": "PR #320 + Việc D toàn bộ 576 tượng (2026-11-30): 576 tượng phi hoá — TÓM Ý theo phái Lương Nhược Du (sách hiện đại còn bản quyền); đã soát đủ 576/576 tượng (12 cung) đối chiếu bản in gốc Đài Loan (sửa 13 mục vòng mẫu 60 + 88 mục vòng soát toàn bộ = 101/576 mục lệch ý/hướng); không nguyên văn, giữ trang"},
    "tuvi_trung_chau_60_tinh_he.json": {"mang": "tuvi", "muc": "luat_tom_y",
                                        "ghi_chu": "PR #320 (2026-11-20, phương án C): 60 tinh hệ — TÓM Ý theo Trung Châu phái (Vương Đình Chi, sách hiện đại còn bản quyền); không nguyên văn, giữ trang"},
    "tuvi_trung_chau_cung.json": {"mang": "tuvi", "muc": "luat_tom_y",
                                  "ghi_chu": "Việc A (2026-11-30): 660 tinh hệ theo 11 cung ngoài Mệnh — tóm ý từ Thâm tạo giảng nghĩa (Vương Đình Chi, bản lưu hành chữ Giản thể, tr. 366–595); chủ dự án đọc và duyệt 2026-11-30 → luat_tom_y"},
    "tuvi_tu_van_thai_tue.json": {"mang": "tuvi", "muc": "luat_tom_y",
                                  "ghi_chu": "Đợt 4: 6 nguyên tắc cốt lõi Tử Vân (Thái Tuế Nhập Quái · Tam Đại Tiên Hậu Thiên · Giáp Cung — ziwei-ziyun-kb)"},
    "tuvi_tan_bien_nam_phai.json": {"mang": "tuvi", "muc": "truyen_thong",
                                    "ghi_chu": "TẠM TẮT khỏi bài luận (2026-11-30, chủ dự án) — 4 cách hiếm Nam phái (Kim Sán Quang Huy, Tài Ấm giáp Ấn, Cự Cơ Mão Dậu, Tham Hoả tứ mộ) rút ý từ Tử Vi Đẩu Số Tân Biên (Thái Thứ Lang, 1956); số trang tr. 229–230 do người nạp ghi, chưa kiểm được bằng test (chưa có văn bản nguồn); Cự Cơ / Tham Hoả đọc ls['cach_cuc']; bản phủ en/"},
    "tuvi_sao_luu_kb.json": {"mang": "tuvi", "muc": "truyen_thong"},
    "tuvi_y_bo_sung.json": {"mang": "tuvi", "muc": "truyen_thong", "ghi_chu": "rút ý lời giảng hiện đại, viết lại (TV-YBS)"},
    "tuvi_doi_song_kb.json": {"mang": "tuvi", "muc": "bien_tap"},
    "tuvi_tro_luc_kb.json": {"mang": "tuvi", "muc": "bien_tap",
                             "ghi_chu": "Bản đồ trợ lực 12 cung (8 cặp sao đôi, giáp cung, sao lưu ghép mảnh) — chủ dự án duyệt 2026-12-03"},
    "tuvi_ban_do_kb.json": {"mang": "tuvi", "muc": "bien_tap",
                            "ghi_chu": "TV-BD1 Bản đồ 12 cung Tử vi: lời cung, tam phương, đường bay 2 chặng, năm — ban biên tập"},
    "battu_luan_hoi_kb.json": {"mang": "battu", "muc": "bien_tap", "ghi_chu": "lớp Luận theo câu hỏi Bát tự (LH-2)"},
    "tuvi_luan_hoi_kb.json": {"mang": "tuvi", "muc": "bien_tap", "ghi_chu": "lớp Luận theo câu hỏi (LH-1); tập quán dân gian ghi theo phong tục, không phải cổ thư"},
    "tuvi_hai_nguoi_kb.json": {"mang": "tuvi", "muc": "truyen_thong"},
    "tuvi_cung_sao_menh_kb.json": {"mang": "tuvi", "muc": "bien_tap"},
    "su_kien_kb.json": {"mang": "tuvi", "muc": "bien_tap"},
    "bo_sung_sao.json": {"mang": "tuvi", "muc": "bien_tap"},
    "bo_sung_cung.json": {"mang": "tuvi", "muc": "bien_tap"},
    "bo_sung_hoa_cung.json": {"mang": "tuvi", "muc": "bien_tap"},
    # ---- Kinh Dịch
    "kinhdich_truyen_nghia.json": {"mang": "kinhdich", **_nv(
        "chu_dich_truyen_nghia.json", f"{_T}::test_ngo_tat_to_ghep_dung_hao_va_du_do_phu", "bản dịch Ngô Tất Tố ghép theo chữ Hán")},
    "kinhdich_dich_lam.json": {"mang": "kinhdich", **_nv(
        "tieu_thi_dich_lam.json", "tests/test_tk2_dich_lam.py::test_kb_la_ban_cat_cua_kho_nguon_va_du_4096_bai",
        "TK-2: 4.096 bài từ Tiêu Thị Dịch Lâm (quẻ bản → quẻ biến), nguyên văn chưa dịch; bài có chữ nặng không hiện")},
    "kinhdich_legge.json": {"mang": "kinhdich", **_nv(
        "kinhdich_legge_que.json", "tests/test_tk2_legge.py::test_moi_doan_la_chuoi_con_cua_nguon",
        "TK-2 việc 4: bản dịch Anh James Legge 1882 (PD) — chỉ quẻ qua kiểm vạch âm dương + kiểm chữ hỏng; chỉ bản /en")},
    "kinhdich_hao.json": {"mang": "kinhdich", **_nv(
        "chu_dich_truyen_nghia.json", "tests/test_nguon_chu_dich_truyen_nghia.py::test_loi_que_loi_hao_trong_kb_khop_ban_tu_kho",
        "kinh văn khớp nguyên văn; phần dịch và «Hiểu đơn giản» là nháp")},
    "kinhdich_kb.json": {"mang": "kinhdich", "muc": "tom_y_co_thu", "phan": {
        "bat_quai": _nv("chu_dich_truyen_nghia.json", f"{_T}::test_loai_tuong_tam_quai_trich_dung_thuyet_quai",
                        "loại tượng khớp Thuyết Quái"),
        "mau": {"muc": "bien_tap"}, "giai_thich": {"muc": "bien_tap"}}},
    "kinhdich_tra_loi.json": {"mang": "kinhdich", "muc": "tom_y_co_thu", "phan": {
        "tinh_chat_que": _nv("tang_san_boc_dich.json", "tests/test_kt_tt5_tinh_chat_que.py::test_trich_la_nguyen_van_va_kb_du_loi"),
        "sach_xua_viec": _nv("tang_san_boc_dich.json", "tests/test_ws5_sach_xua_kinhdich.py::test_cau_la_nguyen_van_trong_dung_chuong",
                             "WS-5: câu Tăng San Bốc Dịch theo chương ứng với việc; lời Việt là tóm ý"),
        "sach_cau_truc": _nv("hoang_kim_sach.json", "tests/test_do7_sach_kinhdich_cau_truc.py::test_cau_la_nguyen_van_trong_dung_chuong",
                             "ĐO-7: câu Hoàng Kim Sách + Tăng San Bốc Dịch gắn theo cấu trúc quẻ (hai kho nguồn); lời Việt chủ dự án đọc duyệt, bản Anh soát như người bản xứ, duyệt 2026-12-15"),
        "mau": {"muc": "bien_tap"}, "kieu_cau": {"muc": "bien_tap"}}},
    "kinhdich_doi_song.json": {"mang": "kinhdich", "muc": "bien_tap"},
    "bo_sung_que.json": {"mang": "kinhdich", "muc": "bien_tap"},
    # ---- Phong thuỷ
    "phongthuy_cung_menh.json": {"mang": "phongthuy", **_nv("duong_trach_thap_thu.json", "tests/test_sx_c_sach_ghi.py::test_cung_menh_khop_phep_tinh",
                                                     "SX-C: chín điều bố trí × 8 cung (東/西四位宅圖說); phương + du niên khớp phép tính Bát trạch")},
    "phongthuy_sach_ghi.json": {"mang": "phongthuy", **_nv("duong_trach_thap_thu.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                                                    "SX-C: 116 điều về thế nhà (論宅外形, 內形篇, 何知經…) khớp kho nguồn; vế 'vì sao hợp lẽ thường' là lời biên tập")},
    "phongthuy_tam_yeu.json": {"mang": "phongthuy", "muc": "truyen_thong",
                               "ghi_chu": "SX-C: tóm ý Dương Trạch Tam Yếu + Bát Trạch Minh Kính qua BẢN DỊCH Việt hiện đại; du niên 64 nhà + 64 bếp khớp phép tính",
                               "phan": {
                                   "nguyen_van_doi_chieu": {"muc": "tom_y_co_thu",
                                                            "ghi_chu": "10 câu 【原文】 khớp kho nguồn duong_trach_tam_yeu.json — kho nguồn là chữ máy nhận dạng từ bản in hiện đại (can_doi_chieu), chưa so bản khắc đời Thanh nên CHƯA phải mức nguyên văn"},
                                   "nguyen_tac": {"muc": "tom_y_co_thu",
                                                  "ghi_chu": "Đợt 3B: 7/20 nguyên tắc có câu sách gốc — 6 trường phụ cau_sach (nghĩa sát riêng) + 1 cau_sach_xem trỏ câu đã dịch ở nguyen_van_doi_chieu (một câu, một bản dịch); lời tóm ý giữ tom_y=true; khớp kho nguồn duong_trach_tam_yeu.json; 1/6 câu cau_sach ở đoạn đã soát bản khắc 1787; chưa hiện cho người dùng (tests/test_phongthuy_tam_yeu_nguon.py)"},
                                   "cong_cu": {"muc": "bien_tap",
                                               "ghi_chu": "Rà soát 2026-11-21: mức + lời công cụ Cửa – Chủ – Bếp; du niên tính bằng calc.phongthuy.cua_chu_bep (một bộ tính)"},
                               }},
    "phongthuy_kb.json": {"mang": "phongthuy", "muc": "tom_y_co_thu", "phan": {
        "du_nien": _nv("duong_trach_thap_thu.json", "tests/test_kt_pt1_kho_nguon.py::test_cau_trich_kb_la_nguyen_van",
                       "KT-PT1: 8 du niên có câu «吉星三 / 凶星五» của Dương Trạch Thập Thư; phép tính du niên + bảng cung phi "
                       "180 năm khớp sách (test_dai_du_nien_ca_khop_phep_tinh, test_bang_cung_phi_180_nam_khop_phep_tinh); "
                       "lời ý nghĩa vẫn là tóm ý"),
        "sach_xua_nha": _nv("duong_trach_thap_thu.json", "tests/test_ws3_sach_xua_nha.py::test_moi_cau_la_nguyen_van_kho_nguon",
                            "WS-3: câu Dương Trạch Thập Thư cho khối «Sách xưa nói gì về nhà của bạn»; lời Việt là tóm ý")},
        "ghi_chu": "KT-PT1: 7 dấu hiệu `bo_tri` có câu nguyên văn (`sach`); phần còn lại chưa khớp từng câu"},
    "phongthuy_huyen_khong.json": {
        "mang": "phongthuy", "muc": "tom_y_co_thu",
        "phan": {
            "to_hop_81": _nv("phongthuy_huyen_khong_co_thu.json",
                             "tests/test_huyen_khong_tham_thi.py::test_to_hop_81_sach_qua_bo_kiem_sx_c",
                             "Chặng 1 (đã soát nghĩa từng câu): 61/81 tổ hợp sao có câu nguyên văn Huyền Không Bí Chỉ / Tử Bạch Quyết / Phi Tinh Phú qua bộ kiểm SX-C3 (20 cặp còn lại giữ lời biên tập trung thực); "
                             "Thành Môn Quyết + Hạ Quái/Thế Quái đối chiếu đồ bàn Thẩm Thị (huyen_khong_tham_thi.json)"),
            "the_quai": {"muc": "nhap_ai_cho_duyet",
                         "ghi_chu": "Khẩu quyết 挨星口訣 24 sơn trích từ ảnh bản in 1933 (tham_thi_huyen_khong_1933.json); đã thêm test tách khẩu quyết 24/24 sơn so THE_TINH; can_doi_chieu=true chờ soát thủ công"},
            "thanh_mon": {"muc": "nhap_ai_cho_duyet",
                          "ghi_chu": "Trích 論城門 bản in 1933 (tham_thi_huyen_khong_1933.json); can_doi_chieu=true chờ soát thủ công"},
            "nguyen_tac_tham_thi_1933": {"muc": "nhap_ai_cho_duyet",
                                         "ghi_chu": "7 nguyên tắc cốt lõi trích từ ảnh bản in 1933 (chỉ chính văn Thẩm Trúc Nhưng); can_doi_chieu=true chờ soát thủ công"},
        },
    },
    "phongthuy_doi_song.json": {"mang": "phongthuy", "muc": "bien_tap"},
    "phongthuy_do_thi.json": {"mang": "phongthuy", "muc": "bien_tap"},
    "phongthuy_hoi_gi_kb.json": {"mang": "phongthuy", "muc": "bien_tap"},
    "phongthuy_tham_thi_trach_van.json": {"mang": "phongthuy", "muc": "luat_tom_y",
                                          "ghi_chu": "6 quy tắc rút ý từ Thẩm Thị Huyền Không Học (1933) và Trạch Vận Tân Án (1928): 4 cho chế độ Học thuật (thế quái, Hợp Thập · Tam Ban, Thành Môn, bốn cục), 2 cho bản Đời sống (2–5 trùng điệp ở cung cửa, Nguyệt Hoàng táo); số trang do người nạp ghi, chưa kiểm được bằng test; bản phủ en/"},
    "bo_sung_dau_hieu.json": {"mang": "phongthuy", "muc": "bien_tap"},
    # ---- Nhân tướng · Tarot
    "nhan_tuong_sach_ghi.json": {"mang": "nhantuong", **_nv("than_tuong_toan_bien.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                                                     "SX-C: câu Thần Tướng Toàn Biên gắn với nét khảo sát + 12 cung trên mặt")},
    "nhan_tuong_kieu_hinh.json": {"mang": "nhantuong", **_nv("than_tuong_toan_bien.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                                                      "SX-C: 119 kiểu hình mày, mắt, mũi, tai, miệng (bài thơ từng kiểu) khớp kho nguồn; 7 mục gắn `ngo`")},
    "nhan_tuong_lieu_trang.json": {"mang": "nhantuong", **_nv("lieu_trang_tuong_phap.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                                                       "SX-C: Liễu Trang tướng pháp — kho nguồn là bản gõ chưa hiệu đính (can_doi_chieu), chỉ trích câu ngắn")},
    "tuong_do_anh_kb.json": {"mang": "nhantuong", "muc": "bien_tap",
                             "ghi_chu": "PR #338: ngưỡng + lời phép đo ước lượng trên ảnh (mặt 3D, vùng ảnh, bàn tay) — ban biên tập tự đặt, chưa hiệu chỉnh trên ảnh thật; ANH-THAT + TON-1: ba câu so hai bàn tay / chân tóc và tên dòng bảng số đo do máy viết, máy đọc lại và duyệt theo lời giao của chủ dự án 2026-12-24 (chủ dự án chưa tự đọc)"},
    "nhantuong_ngu_hanh_va_co_thu.json": {"mang": "nhantuong", "muc": "truyen_thong",
                                          "ghi_chu": "Đợt 4: 5 Hình Tướng Ngũ Hành tóm ý theo Lillian Bridges (2012, còn bản quyền — không chép nguyên văn)", "phan": {
        "quy_tac_co_thu": _nv("lieu_trang_tuong_phap.json", "tests/test_sx_c_sach_ghi.py::test_moi_muc_qua_bo_kiem",
                              "PR #320 (2026-11-20): 81/150 quy tắc giữ lại, mỗi câu Hán khớp kho nguồn Liễu Trang tướng pháp / "
                              "Thần Tướng Toàn Biên (than_tuong_toan_bien.json); lời Việt khuôn SX-C do ban biên tập viết"),
        "quy_tac_khong_dua": {"muc": "bien_tap", "ghi_chu": "69 quy tắc không đưa ra người dùng, chỉ còn mã + lý do"}}},
    "doanh_chu_lich_kb.json": {"mang": "battu", "muc": "bien_tap",
                              "ghi_chu": "PR #328: lời đời thường Lịch quyết định 12 tháng; mức tháng từ các lớp của Thời gian tới + tháng cá nhân"},
    "doanh_chu_quan_ly_kb.json": {"mang": "battu", "muc": "bien_tap",
                                  "ghi_chu": "QLNS-1: lời quản lý đội ngũ (kế hoạch 30 ngày, tình huống, câu hỏi 1-1, bản cá nhân); dữ kiện từ Bản đồ đội ngũ"},
    "doanh_chu_mat_bang_kb.json": {"mang": "phongthuy", "muc": "bien_tap",
                                   "ghi_chu": "PR #329: lời đời thường công cụ Mặt bằng & Khai trương; phép tính lấy từ Huyền Không, Bát trạch, Hoàng lịch, Kỳ Môn có sẵn"},
    "chitay_phuong_tay_kinh_dien.json": {"mang": "nhantuong", **_nv("chi_tay_cheiro_palmistry_for_all.json",
                                         "tests/test_rs3_chitay_kinh_dien.py::test_moi_cau_trich_la_chuoi_con_kho_nguon",
                                         "RS-3: 4 đường chính + 7 gò; 11 câu trích tiếng Anh khớp kho nguồn Cheiro, Palmistry "
                                         "for All (1916) và Dale, Indian Palmistry (1895) (chi_tay_dale_indian_palmistry.json, "
                                         "bản Gutenberg); CT-CV3 thêm 6 đường phụ máy dò trên ảnh, câu trích Benham 1900 / "
                                         "Cheiro 1894 (chi_tay_benham_laws_1900.json, chi_tay_cheiro_language_of_the_hand.json); "
                                         "lời Việt hai mặt ban biên tập viết, nháp")},
    "chi_tay_tay_kb.json": {"mang": "nhantuong", **_nv("chi_tay_cheiro_language_of_the_hand.json",
                                                    "tests/test_tk2_chi_tay_tay.py::test_moi_cau_trich_la_chuoi_con_kho_nguon",
                                                    "TK-2 chỉ tay phương Tây: câu trích tiếng Anh Cheiro 1894 + Benham 1900 (kho nguồn lớp chữ "
                                                    "nhận dạng, can_doi_chieu) khớp từng câu; lời Việt ban biên tập; ngưỡng số đo `do_tay` "
                                                    "giả định, can_doi_chieu; không nhóm C; CT-CV3 thêm đường Thuỷ Tinh, vòng cổ tay (lời nhắc "
                                                    "giữ sức + không thay bác sĩ), Hoả Tinh, Trực giác, vòng Solomon, một đường ngang")},
    "chi_tay_kb.json": {"mang": "nhantuong", **_nv("than_tuong_toan_bien.json", "tests/test_chi_tay.py::test_moi_cau_la_nguyen_van",
                                             "Chỉ tay: 67 bài thơ vân tay quyển 10 + câu đồ hình tám cung («根基所屬», Luận thủ) khớp kho nguồn; "
                                             "CT-2: câu theo số đo bàn tay (`sach_do_tay`: «論手», «相指掌») + vai và lựa chọn từng cung "
                                             "(`cung_tay`: «根基所屬») qua bộ kiểm SX-C (tests/test_chi_tay_do.py); ngưỡng đo `do_tay` "
                                             "là giả định nhân trắc, can_doi_chieu; lời Việt nói giảm theo SX-C; 5 hình sách đoán về "
                                             "người vợ không đưa vào")},
    "nhan_tuong_do_hinh.json": {"mang": "nhantuong", "muc": "tom_y_co_thu",
                                "ghi_chu": "lớp phủ đồ hình: nhãn chữ Hán đọc trên bản khắc Thần Tướng Toàn Biên; toạ độ đo trên ảnh; lời Việt rút từ KB"},
    "nhan_tuong_kb.json": {"mang": "nhantuong", "muc": "tom_y_co_thu", "phan": {
        "luu_nien": _nv("than_tuong_toan_bien.json",
                        "tests/test_ws2_kho_nguon_bo_sung.py::test_luu_nien_nhan_tuong_khop_bai_ca_than_tuong_toan_bien",
                        "WS-2: 20 tuổi mốc khớp tên bộ vị + thứ tự của «流年運氣部位歌»; WS-4 / KT-NT3: tuổi 10–14 sửa theo chữ sách (Nhân Luân, Địa Luân)"),
        "bai_ca_luu_nien": _nv("than_tuong_toan_bien.json", "tests/test_ws4_bai_ca_luu_nien.py::test_moi_chang_la_nguyen_van_va_dung_thu_tu",
                               "WS-4: bài ca cắt theo 67 chặng tuổi, phủ đủ 1–100; lời Việt là tóm ý")},
        "ghi_chu": "KT-NT1/2 + KT-N1 + KT-NT3: cả 70 câu trích sách (`dac_diem.*.sach`) khớp kho nguồn `nhan_tuong_co_thu.json` + `than_tuong_toan_bien.json` (Thần Tướng Toàn Biên bản Cổ Kim Đồ Thư Tập Thành, Băng Giám, Tâm Tướng Thiên, Linh Khu, 4 sách Tứ khố — tests/test_kt_nt1_kho_nguon.py); lời luận vẫn là tóm ý, trường `nguon` Ma Y / Thần Tướng Toàn Biên chỉ ghi phái"},
    "tarot_kb.json": {"mang": "tarot", **_nv("tarot_waite_1910.json", "tests/test_tarot_nguon.py::test_moi_trich_la_nguyen_van_cua_nguon",
                                             "câu trích khớp Waite / Mathers / Book T / Papus 1892 / Case 1920 / Ouspensky 1913; lời lớp Marseille, "
                                             "B.O.T.A., Thoth vẫn là tóm ý (Marseille đã soát với Mathers + Papus, B.O.T.A. ẩn chính với Case 1920)")},
    "tarot_greer_nguoc.json": {"mang": "tarot", "muc": "luat_tom_y",
                               "ghi_chu": "Đợt 2B: 22 Lá Ẩn Chính ngược rút ý 2 mặt từ Mary K. Greer (2002), không nguyên văn, giữ trang"},
    "kinhdich_luc_hao_thuc_chien.json": {"mang": "kinhdich", "muc": "truyen_thong",
                                         "ghi_chu": "Đợt 2B + Chuỗi chuẩn: 10 nguyên tắc Lục Hào (thêm Phục Thần & Nhập Mộ, dùng luc_hao.tinh_chat_que, bỏ fallback mặc định, bản phủ en/ chuẩn nap.doc) + 5 Lục Thân thực chiến rút ý từ Vương Hổ Ứng & Thiệu Vĩ Hoa (iching-kb). "
                                                    "Giữ trung thực mức truyen_thong (nguồn ebook chia theo Phần N)"},
    # ---- Thần số (truyền thống phương Tây hiện đại — không có "cổ thư")
    **{f: {"mang": "thanso", "muc": "truyen_thong"} for f in (
        "thanso_meanings.json", "thanso_depth.json", "thanso_chaldean.json", "thanso_cap_so.json", "thanso_chi_so_phu.json",
        "thanso_bieu_do.json", "thanso_chan_dung.json", "thanso_linh_vuc.json", "thanso_quan_he.json", "thanso_giai_thich.json",
        "thanso_doi_chieu.json")},
    # TK-2: số kép 10–52 có câu nguyên văn Cheiro (khoá `kep.*.trich`) — phần này lên mức có nguyên văn đối chiếu
    "thanso_chaldean.json": {"mang": "thanso", "muc": "truyen_thong", "phan": {
        "kep": _nv("thanso_cheiro_book_of_numbers_1926.json", "tests/test_tk2_thanso_cheiro.py::test_moi_so_kep_co_cau_sach",
                   "TK-2: 43/43 số kép có câu Cheiro (OCR, can_doi_chieu); bảng chữ 23/26 khớp; lời Việt là tóm ý trung tính")}},
    **{f: {"mang": "thanso", "muc": "bien_tap"} for f in (
        "thanso_ban_do.json", "thanso_hom_nay.json", "thanso_noi_dau.json", "thanso_xu_ly.json", "thanso_do_thi.json",
        "thanso_phillips_kb.json",
        "bo_sung_so.json", "bo_sung_so_kep.json", "bo_sung_cap_so.json", "bo_sung_nghe.json", "bo_sung_tinh_yeu.json",
        "bo_sung_nam_ca_nhan.json", "bo_sung_no_nghiep.json")},
    # ---- Lịch, tuổi, tập quán
    "hoang_lich_kb.json": {"mang": "lich", "muc": "tom_y_co_thu", "ghi_chu": "bảng nghi / kỵ theo sách lịch; tên Việt + nghĩa là nháp"},
    "sao_han_kb.json": {"mang": "lich", "muc": "truyen_thong"},
    "tuoi_dan_gian_kb.json": {"mang": "lich", "muc": "truyen_thong"},
    "nam_tong_quan_kb.json": {"mang": "lich", "muc": "truyen_thong"},
    "gia_dinh_kb.json": {"mang": "lich", "muc": "truyen_thong", "ghi_chu": "GD-1: lời cặp con giáp, điều tập quán từng người — nháp"},
    "thoi_gian_lop_kb.json": {"mang": "lich", "muc": "truyen_thong"},
    "ke_hoach_thang_kb.json": {"mang": "lich", "muc": "bien_tap", "ghi_chu": "KH-1: việc định làm ↔ số tháng cá nhân / việc sách lịch — nháp"},
    # ---- Liên mảng (lời ghép, ranh giới, mẫu câu)
    "suc_khoe_kb.json": {"mang": "chung", "muc": "tom_y_co_thu", "ghi_chu": "hành ↔ tạng phủ theo Nội Kinh; tên bệnh hay gặp là kiến thức phổ thông (SK-2)"},
    "co_van_tam_tai_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "Chặng 2: Cố vấn Liên mảng Tam Tài (Nhân – Thiên – Địa). Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap"},
    "su_vu_chien_thuat_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "Chặng 3.1: nháp AI Chiến thuật Sự vụ tức thời (Kỳ Môn Thời Gia · Lục Hào đọc riêng; dụng thần lấy từ kinhdich_tra_loi.dung_than_viec; câu Hán trích nguyên văn ky_mon_co_kim_do_thu & tang_san_boc_dich), chủ dự án đọc duyệt 2026-12-09; 15 câu theo góc sát nhất (`theo_goc`): máy viết, máy đọc lại và duyệt theo lời giao 2026-12-29"},
    "tuong_menh_doi_chieu_kb.json": {"mang": "nhantuong", "muc": "bien_tap", "ghi_chu": "Chặng 3.2: nháp AI đối chiếu nhịp năm lá số & tướng lưu niên (calc.nhan_tuong) / chỉ tay Saint-Germain, Practical Palmistry 1897 (câu trích trọn câu, khớp kho nguồn), chủ dự án đọc duyệt 2026-12-09"},
    "thanso_sach_co_dien.json": {"mang": "thanso", **_nv("thanso_balliett_philosophy_1908.json",
        "tests/test_do7_thanso_sach_co_dien.py::test_cau_la_nguyen_van_kho_nguon",
        "ĐO-7: câu nguyên văn Balliett 1908 (bài chính) + Sepharial 1911 (kho thanso_sepharial_kabala.json, chỉ khối đa phái)")},
    "thanso_chi_so_ten.json": {"mang": "thanso", "muc": "bien_tap", "ghi_chu": "TS-TEN: nghĩa đam mê ẩn, số cân bằng, tư duy lý trí, tiềm thức, hai số cầu nối (thần số Pythagoras hiện đại, rút ý, không chép sách còn bản quyền) — chủ dự án đọc duyệt 2026-12-05"},
    "thanso_da_phai_kb.json": {"mang": "thanso", "muc": "bien_tap", "ghi_chu": "Chặng 3.3: nháp AI so sánh phụ 5 trường phái Thần số (câu Balliett theo đúng số ngày sinh; Westcott, Chaldea dùng chung bo_sung_so / thanso_chaldean), chủ dự án đọc duyệt 2026-12-09"},
    "tarot_an_phu_nguoc_kb.json": {"mang": "tarot", "muc": "bien_tap", "ghi_chu": "Chặng 3.3: nháp AI 56 lời lá Ẩn Phụ ngược viết sát nghĩa ngược của Waite 1910 (Mathers 1888 phụ); phẩm giá tính bằng calc.tarot (Book T), chủ dự án đọc duyệt 2026-12-09"},
    "doanh_chu_cam_nang_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "Chặng 2: Cẩm nang Chiến lược Kinh doanh 5 trụ (Thị trường, Địa điểm/Thành Môn, Nhân sự, Văn phòng, Cửa hàng). Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap"},
    "chiem_tinh_hanh_tinh_cung_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "Chặng 4.2: nháp AI 13 thiên thể × 12 cung Hoàng đạo, mọi ô viết riêng từng cung — Thuỷ / Kim / Hoả tinh đủ chi tiết, Mộc / Thổ tinh nét chung của người sinh cùng quãng, Thiên Vương / Hải Vương / Diêm Vương một dòng về thế hệ (nghĩa riêng ở nhà và góc chiếu), Chiron và hai Nút ngắn; theo truyền thống chiêm tinh phương Tây hiện đại, ban biên tập tự viết — chủ dự án đọc duyệt 2026-12-09"},
    "chiem_tinh_cung_hoang_dao_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CHT-1: ban biên tập viết 12 cung hoàng đạo (điểm mạnh, điểm dễ vấp, tình yêu, công việc, việc nên làm) cho cụm /chiem-tinh/cung-hoang-dao, chủ dự án đọc duyệt 2026-12-09"},
    "chiem_tinh_nha_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "Chặng 4.2: nháp AI 12 nhà & trục Asc/MC (Whole Sign & Placidus), ý chính từng nhà và Thiên Đỉnh × 12 cung viết riêng, chủ dự án đọc duyệt 2026-12-09"},
    "chiem_tinh_goc_chieu_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "Chặng 4.2: nháp AI 5 góc chiếu Ptolemaic chính, chủ dự án đọc duyệt 2026-12-09"},
    "chiem_tinh_van_han_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "Chặng 4.2: nháp AI chu kỳ Saturn/Jupiter/Solar Return & Transit, chủ dự án đọc duyệt 2026-12-09; 2026-12-24 thêm `saturn_return.da_qua` (CT-MOC) + `solar_return.nha` 12 nhà, `cach_tinh` (CT-VT) — máy viết, chủ dự án giao máy đọc lại và duyệt (\"em đọc lại và duyệt … cho anh\"), chủ dự án chưa tự đọc hai phần này"},
    "chiem_tinh_du_bao_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CT-DB: nháp AI báo cáo chiêm tinh — 5 chủ đề đời sống theo nhà, Mộc tinh / Thổ tinh qua 12 nhà, lời chạm điểm gốc của 5 hành tinh chậm, năm hạn (annual profection — Valens, Anthology IV) và Điểm Phúc (Lot of Fortune — Ptolemy, Tetrabiblos III.10); ban biên tập tự viết, không trích nguyên văn, chủ dự án đọc duyệt 2026-12-10; BA-10b (2026-12-29) sửa mốc tuổi theo lịch thiên văn, bỏ câu nhắc thuốc / gợi mua nhà, thêm 3 góc còn thiếu — máy viết, máy duyệt theo uỷ quyền, chủ dự án chưa tự đọc"},
    "chiem_tinh_transit_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CT-NB đợt 3 + BA-10b: 727 mục transit (10 tổng quan, 120 hành tinh qua nhà, 597 góc chiếu) — ý rút từ Planets in Transit (Robert Hand, 1976; chủ dự án báo 2026-12-30 đã có giấy phép, văn bản chưa đối chiếu trong dự án), ban biên tập viết lại hoàn toàn (chế độ 1, không nguyên văn), lời sức khoẻ ở mức nhịp sinh hoạt; thêm câu giai đoạn của đợt + mảng diễn ra (ban biên tập viết); chủ dự án đọc duyệt 2026-12-10"},
    "chiem_tinh_cap_goc_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CT-NB đợt 2: lời riêng 35 cặp hành tinh × 3 nhóm góc chiếu (trùng / thuận / căng), bỏ cặp hai hành tinh chậm; ban biên tập tự viết, không trích sách; chủ dự án đọc duyệt 2026-12-10"},
    "chiem_tinh_hanh_tinh_nha_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CT-NB đợt 1: 10 hành tinh × 12 nhà viết riêng từng ô (điểm sáng, nên để ý, việc ứng dụng), ban biên tập tự viết theo truyền thống chiêm tinh phương Tây, không trích sách; chủ dự án đọc duyệt 2026-12-10"},
    "chiem_tinh_noi_bat_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CT-NB đợt 1: lời khối \"Điều nổi bật nhất của bản đồ sao\" (chủ tinh bản đồ theo bảng nhà Ptolemy, cụm sao, nguyên tố / phẩm chất trội – thiếu, góc chiếu sát, hành tinh mạnh); ban biên tập tự viết, chủ dự án đọc duyệt 2026-12-10"},
    "chiem_tinh_nhip_thang_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "CT-NT: nhịp từng tháng của Báo cáo chiêm tinh — 12 tín hiệu (Mặt Trời / Thuỷ / Kim / Hoả tinh qua nhà gốc, đi lùi, trăng mới, trăng tròn, năm hạn chia tháng — Valens, Anthology IV, Mộc / Thổ tinh đổi nhà) × 6 mảng đời sống, mỗi ô có điểm tốt, cần lưu ý, việc nên làm; thêm mảng Sức khoẻ & nếp sống (SK-1); ban biên tập tự viết, không trích nguyên văn — chủ dự án đọc duyệt 2026-12-10 (bản phủ en/ cũng được duyệt 2026-12-10)"},
    "chiem_tinh_hop_doi_kb.json": {"mang": "chiemtinh", "muc": "bien_tap", "ghi_chu": "Chặng 4.2: nháp AI đối chiếu tương tác 2 bản đồ sao Synastry không chấm điểm, chủ dự án đọc duyệt 2026-12-09"},
    "astro_east_west_bridge_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "Chặng 4.2: nháp AI Cầu nối Chiêm tinh Phương Tây × Bát tự & Tử vi Phương Đông, chủ dự án đọc duyệt 2026-12-09; mục `cau_noi_v2` (CN-2, lời đối chiếu theo 5 mảng) chủ dự án duyệt bản VI + EN 2026-12-10"},
    "truong_phai.json": {"mang": "lich", "muc": "bien_tap", "ghi_chu": "TP-1: sổ các chỗ người dùng chọn trường phái — mô tả ban biên tập, câu Hán (trich) khớp kho nguồn (tests/test_truong_phai.py)"},
    "trach_nhat_hiep_ky_kb.json": {"mang": "lich", "muc": "bien_tap", "ghi_chu": "Chặng 4.3: nháp đối chiếu Trạch Nhật Hiệp Kỷ Biện Phương Thư (câu Hán khớp hiep_ky_bien_phuong_thu_du_bo, lời Việt tóm ý theo đúng chữ sách), chủ dự án đọc duyệt 2026-12-09; chỗ thẻ ngày lệch sách ghi ở docs/GHI-CHU-HIEP-KY-TU-LY.md"},
    "doanh_chu_gop_von_kb.json": {"mang": "battu", "muc": "bien_tap",
                                  "ghi_chu": "GV-1: nhóm ba khâu + điều lệ gợi ý khi góp vốn (nháp); vai trò từng người lấy từ Bản đồ đội ngũ"},
    "tuoi_cao_kb.json": {"mang": "chung", "muc": "bien_tap",
                         "ghi_chu": "RIÊNG-1: lời cho người từ 60 tuổi (giai đoạn, năm, tháng, chương Nghỉ ngơi & hưởng thụ) + cụm việc làm nói lại — lời ban biên tập"},
    "loi_tre_kb.json": {"mang": "chung", "muc": "bien_tap",
                        "ghi_chu": "CUA-TRE: cụm người lớn nói lại cho bài trẻ dưới 16 tuổi + danh sách gập — lời ban biên tập"},
    "hoan_canh_kb.json": {"mang": "chung", "muc": "bien_tap",
                          "ghi_chu": "EN-2 mục 5 đã duyệt; phần HC-2 / HC-2b / HC-2c (theo_khai, cau_theo_khai, luan_theo_khai, lech_khai) chủ dự án đọc duyệt 2026-12-03"},
    "sat_ban_kb.json": {"mang": "chung", "muc": "bien_tap",
                        "ghi_chu": "SAT-BAN: điều tự khai → việc nên xem tháng, câu hỏi gợi ý, thứ tự ở Hôm nay, tên gọi người / nơi; không có câu luận, không đổi mức. Chủ dự án giao Claude đọc lại và duyệt thay, 2027-01-01 (chủ dự án chưa tự đọc từng câu)"},
    "chan_dung_net_kb.json": {"mang": "chung", "muc": "nhap_ai_cho_duyet",
                              "ghi_chu": "CD-3: lời mười hai nét, ba lớp, hai mặt của Chân dung tổng hợp — nháp, chờ chủ dự án đọc duyệt; thẻ bằng chứng (_the) là cụm từ có thật trong kho gốc (tests/test_chan_dung_net.py)"},
    "go_nut_doi_song_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "Chặng 1: 4 mạch gỡ nút đời sống. Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap"},
    "ung_dung_co_dien_kb.json": {"mang": "chung", "muc": "bien_tap", "ghi_chu": "Chặng 1: ứng dụng Ngũ hành, điều hoà Vận 9 & đối chiếu 2 phái. Chủ dự án đọc duyệt 2026-11-26, nâng bien_tap"},
    **{f: {"mang": "chung", "muc": "bien_tap"} for f in (
        "chu_y_kb.json", "chan_dung_kb.json", "giao_thoa_kb.json", "goi_y_cheo_kb.json", "nhat_quan_kb.json",
        "push_sang_nay.json", "sinh_nuoc_ngoai_kb.json", "tuan_hai_nguoi_kb.json", "tu_dien.json", "y_dinh_chung.json")},
    # ---- Tệp kỹ thuật
    **{f: {"mang": "chung", "muc": "he_thong"} for f in (
        "chan_dung_net_ty_le.json", "dong_thuan_thong_ke.json", "goc_nhin.json", "ngay_cap_nhat.json", "slug_en.json", "ten_en.json", "tham_dinh.json",
        "thuat_ngu_en.json")},
}


# ---------------------------------------------------------------------------------------------------------------------
# SỔ DUYỆT (DUYET-1, 2026-12-15) — "chủ dự án đã đọc lời này chưa?". Tách khỏi MỨC ở trên: mức nói lời truy được về đâu,
# sổ duyệt nói AI viết xong đã có NGƯỜI đọc chưa. Nhãn `trang_thai` trong từng tệp KB KHÔNG dùng cho việc này (nó đi ra API,
# quyết định index + dòng tác giả của trang kiến thức — đổi là đổi trang công khai), nên sổ duyệt là MỘT nguồn.
#
# - `chu_du_an`          — chủ dự án đọc trọn tệp và duyệt (bắt buộc có ngày).
# - `chu_du_an_mot_phan` — chủ dự án mới duyệt một phần (ghi rõ phần nào); phần còn lại là nháp.
# - `may_soat_noi_dung`  — DUYET-2: máy soát NỘI DUNG có nguồn đối chiếu (câu sách trong kho nguồn, kho nghĩa gốc của mảng —
#                          ghi ở `doi_chieu_voi`) + luật dự án, theo độ phơi (`docs/DO-PHOI-KHO-TRI-THUC.md`); chủ dự án đọc
#                          mọi câu máy đo là đổi nghĩa và một mẫu trong bài thật (bắt buộc ngày + tỉ lệ mẫu + báo cáo soát).
# - `may_soat_luat`      — DUYET-2: tệp KHÔNG có nguồn nào để đối chiếu nội dung (câu khung, lời ban biên tập tự viết): máy
#                          chỉ soát được luật dự án, giọng văn, trùng lời, câu chết — KHÔNG nói được lời đúng hay sai về
#                          học thuật. Cùng yêu cầu ngày + tỉ lệ mẫu + báo cáo. Hai kiểu này KHÔNG phải đọc trọn.
# - `uy_quyen`           — DUYET-11 (chủ dự án quyết 2026-12-21): chủ dự án UỶ QUYỀN cho máy duyệt thay ("em tự duyệt cho
#                          anh khi đạt yêu cầu"), không đọc từng câu. Chỉ ghi được khi tệp ĐẠT mọi yêu cầu máy kiểm ở
#                          `scripts/do_tin_kb.yeu_cau_uy_quyen()` (test khoá): lời uỷ quyền + ngày, báo cáo soát có thật và nêu tên tệp, ≥ 2
#                          vòng soát (đọc → phản biện / tìm bằng chứng), tệp không còn ở mức nháp AI, sổ nợ Tầng 2 ở bài người
#                          lớn bằng 0. Tên hiển thị nói thẳng "CHƯA có người đọc" (2026-12-23): máy viết, máy soát thì
#                          dễ mù cùng một chỗ. Phiếu cho người rành nghề: `docs/phieu/`. Chủ dự án đọc trang mẫu của mảng → nâng lên `chu_du_an`.
# - `chua`               — nháp AI / nháp ban biên tập chưa ai duyệt (mặc định của tệp không ghi trong sổ).
# - `khong_xet`          — tệp kỹ thuật, hoặc chỉ có nguyên văn / bản dịch cổ (không có lời AI viết).
#
# Không mức nào ở đây là "đã thẩm định" (EEAT-1: thẩm định là việc của chuyên gia, sổ `tham_dinh.json`).
KIEU_DUYET = ("chu_du_an", "chu_du_an_mot_phan", "uy_quyen", "may_soat_noi_dung", "may_soat_luat", "chua", "khong_xet")
KIEU_MAY = ("may_soat_noi_dung", "may_soat_luat")
TEN_DUYET = {
    "chu_du_an": "Chủ dự án đọc duyệt",
    "chu_du_an_mot_phan": "Chủ dự án duyệt một phần",
    "may_soat_noi_dung": "Máy soát nội dung, chủ dự án duyệt mẫu",
    "may_soat_luat": "Máy soát luật, chủ dự án duyệt mẫu",
    "uy_quyen": "Máy soát theo uỷ quyền, CHƯA có người đọc",
    "chua": "Chưa duyệt",
    "khong_xet": "Không xét",
}


def _cd(ngay: str, ghi_chu: str = "") -> dict:
    return {"kieu": "chu_du_an", "ngay": ngay, "ghi_chu": ghi_chu}


# Lời uỷ quyền của chủ dự án (nguyên văn trong cuộc trò chuyện) — một nguồn cho mọi dòng `uy_quyen`.
UY_QUYEN = {
    "duyet6": ("2026-12-16", "làm tiếp tuvi_phi_hoa_kb (248 câu), chu_y_kb (35) và suc_khoe_kb (27) đi em, nhớ review QC kỹ "
                             "cho anh và duyệt luôn cho anh"),
    "cua_tre": ("2026-12-16", "làm theo hướng có lợi cho users, … tùy em quyết định nhé, làm xong xanh thì merge cho anh"),
    "duyet10": ("2026-12-21", "Làm tiếp các KB và duyệt cho anh"),
    "duyet11": ("2026-12-21", "Sổ duyệt: em đề xuất thêm một mức mới thay vì bắt anh đọc 605 câu. em tự duyệt cho anh khi đạt "
                              "yêu cầu (Em nhớ duyệt các tệp KB ở #539 luôn cho anh)"),
    "rieng1": ("2026-12-23", "lời mới nháp, em đọc và duyệt thay anh"),
    # ZH-2: áp cho mọi ngôn ngữ dịch / soạn mới từ đây — máy đóng vai người bản xứ rành nghề đọc rồi duyệt, không chờ người thật.
    "zh2": ("2026-12-27", "em gọi AI Agent bản địa đọc và duyệt toàn bộ lời sau này nhé, anh ủy quyền cho Ai Agent nhé"),
}


def _uq(ngay: str, bao_cao: str, uy: str, ghi_chu: str, vong: int = 2) -> dict:
    """Dòng `uy_quyen`: ngày ghi duyệt, báo cáo soát, khoá lời uỷ quyền, số vòng soát."""
    return {"kieu": "uy_quyen", "ngay": ngay, "bao_cao": bao_cao, "uy_quyen": uy, "vong": vong, "ghi_chu": ghi_chu}


DUYET: dict[str, dict] = {
    **{f: _cd("2026-11-26", "Chặng 1–2") for f in (
        "co_van_tam_tai_kb.json", "doanh_chu_cam_nang_kb.json", "go_nut_doi_song_kb.json", "ung_dung_co_dien_kb.json")},
    "tuvi_trung_chau_cung.json": _cd("2026-11-30", "CD-C2: 660 mục Trung Châu theo cung"),
    "hoan_canh_kb.json": _cd("2026-12-03", "EN-2 mục 5 + HC-2 / 2b / 2c"),
    "tuvi_tro_luc_kb.json": _cd("2026-12-03", "TL-2"),
    "thanso_chi_so_ten.json": _cd("2026-12-05", "TS-TEN"),
    "thanso_sach_co_dien.json": _cd("2026-12-15", "ĐO-7: chủ dự án giao soát lời Việt và duyệt luôn (không để nháp AI); bản Anh do agent đọc như người bản xứ soát, chủ dự án duyệt 2026-12-15"),
    **{f: _cd("2026-12-09", "Chặng 3–4") for f in (
        "su_vu_chien_thuat_kb.json", "tuong_menh_doi_chieu_kb.json", "thanso_da_phai_kb.json", "tarot_an_phu_nguoc_kb.json",
        "trach_nhat_hiep_ky_kb.json", "chiem_tinh_cung_hoang_dao_kb.json", "chiem_tinh_hanh_tinh_cung_kb.json",
        "chiem_tinh_nha_kb.json", "chiem_tinh_goc_chieu_kb.json", "chiem_tinh_van_han_kb.json", "chiem_tinh_hop_doi_kb.json")},
    "astro_east_west_bridge_kb.json": _cd("2026-12-10", "Chặng 4.2 duyệt 2026-12-09; mục cau_noi_v2 duyệt 2026-12-10"),
    **{f: _cd("2026-12-10", "CT-DB · CT-NB · CT-NT") for f in (
        "chiem_tinh_du_bao_kb.json", "chiem_tinh_nhip_thang_kb.json", "chiem_tinh_hanh_tinh_nha_kb.json",
        "chiem_tinh_noi_bat_kb.json", "chiem_tinh_cap_goc_kb.json", "chiem_tinh_transit_kb.json")},
    **{f: _cd("2026-12-15", "chủ dự án xác nhận đã đọc (DUYET-1)") for f in ("sinh_nuoc_ngoai_kb.json", "truong_phai.json")},
    "tuvi_doi_song_kb.json": {"kieu": "chu_du_an", "ngay": "2026-12-15",
                              "bao_cao": "docs/soat/2026-12-tuvi_doi_song_kb.md",
                              "doi_chieu_voi": ["tuvi_sach_ghi.json"],
                              "ghi_chu": "DUYET-2: máy soát nội dung, chủ dự án đọc trang mẫu; sau đó chủ dự án báo đã đọc trọn tệp "
                                         "và duyệt 2026-12-15"},
    **{f: {"kieu": "chu_du_an", "ngay": "2026-12-15",
           "bao_cao": "docs/soat/2026-12-tuvi-goc.md",
           "doi_chieu_voi": ["tu_vi_dau_so_toan_thu.json"],
           "ghi_chu": "DUYET-3: sáu lượt soát vòng 1 + một lượt phản biện vòng 2; chủ dự án đọc bảng 79 câu đổi, rồi báo "
                      "đã đọc trọn ~6.100 chuỗi của ba tệp gốc và duyệt 2026-12-15"}
       for f in ("tuvi_kb.json", "tuvi_cach_cuc.json", "tuvi_sach_ghi.json")},
    **{f: {"kieu": "chu_du_an", "ngay": "2026-12-16",
           "bao_cao": "docs/soat/2026-12-battu.md",
           "doi_chieu_voi": ["cung_thong_bao_giam.json", "tu_binh_chan_thuyen.json", "tam_menh_thong_hoi.json"],
           "ghi_chu": "DUYET-4: sáu lượt soát vòng 1 + vòng 2 tách lỗi / chỗ nghi; chủ dự án đọc bảng 59 câu đổi và "
                      "duyệt 2026-12-16"}
       for f in ("battu_doi_song_kb.json", "battu_kb.json", "battu_sach_ghi.json")},
    **{f: {"kieu": "chu_du_an", "ngay": "2026-12-16",
           "bao_cao": "docs/soat/2026-12-tra-sao.md",
           "ghi_chu": "DUYET-5: soát câu hiện trong chương trả Sao — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; "
                      "chủ dự án đọc bảng câu đổi và duyệt 2026-12-16 (giữ hai câu Trung Châu, giữ luật chấm nhãn)"}
       for f in ("tuvi_luan_hoi_kb.json", "battu_luan_hoi_kb.json", "tuvi_y_bo_sung.json", "tuvi_phi_hoa_luong_672.json",
                 "tuvi_trung_chau_60_tinh_he.json", "tuvi_tu_van_thai_tue.json", "battu_trich_thien_tuy_bo_chu.json",
                 "battu_thien_ly_menh_cao.json")},
    **{f: {**_uq("2026-12-16", "docs/soat/2026-12-phi-hoa-chu-y-suc-khoe.md", "duyet6", ""),
           "ghi_chu": "DUYET-6: soát toàn tệp — vòng 1 bảy lượt, vòng 2 phản biện + tìm bằng chứng; lời người lớn giữ, "
                      "thêm lời riêng cho người chưa đủ 16 tuổi; bảng câu đổi ở báo cáo"}
       for f in ("tuvi_phi_hoa_kb.json", "chu_y_kb.json", "suc_khoe_kb.json")},
    "doanh_chu_mat_bang_kb.json": {"kieu": "chu_du_an_mot_phan", "ngay": "2026-12-03",
                                   "ghi_chu": "CN-BV: chỉ các khoá thêm ở đợt Cẩm nang bản vẽ; phần MB-1 chưa duyệt"},
    "kinhdich_tra_loi.json": {"kieu": "may_soat_noi_dung", "ngay": "2026-12-15", "ty_le_mau": 0.03,
                              "bao_cao": "docs/soat/2026-12-kinhdich_tra_loi.md",
                              "doi_chieu_voi": ["chu_dich_truyen_nghia.json", "tang_san_boc_dich.json",
                                                "hoang_kim_sach.json"],
                              "ghi_chu": "ĐO-7: 52 câu sach_cau_truc chủ dự án đọc; phần còn lại (384 nhãn hào, khuôn câu, "
                                         "Thế–Ứng, dụng thần theo việc, sách xưa theo việc) hai agent soát theo chữ đoán / "
                                         "kho nguồn, Claude sửa 8 nhãn + 15 câu, chủ dự án duyệt trước 2026-12-15 "
                                         "(«làm tiếp đi em, anh duyệt nhé»); bản Anh en/ chủ dự án duyệt 2026-12-15"},
    **{f: {"kieu": "chu_du_an", "ngay": "2026-12-16", "bao_cao": "docs/soat/2026-12-sao-luu-sao-han.md",
           "ghi_chu": "DUYET-7: máy soát nội dung (đối chiếu Toàn Thư) + vòng 2; chủ dự án đọc bảng câu đổi và duyệt hết"}
       for f in ("tuvi_sao_luu_kb.json", "sao_han_kb.json")},
    "loi_tre_kb.json": _uq("2026-12-16", "docs/soat/2026-12-cua-tre.md", "cua_tre",
                           "CUA-TRE: Claude quyết theo cách chuyên gia dùng; lời chỉ nói lại cụm người lớn sang tuổi đi học"),
    # DUYET-10 (2026-12-21): chủ dự án giao «làm tiếp các KB và duyệt cho anh» (2026-12-20) rồi «làm cho anh KB kinh dịch,
    # phong thủy, nhân tướng và tarot» — cùng lối DUYET-6 (giao duyệt khi giao việc). Vòng 1 người xem + chuyên gia, vòng 2
    # phản biện + tìm bằng chứng, vòng 3 các ô còn sót; bảng câu đổi (máy đo đổi nghĩa / sửa chữ) ở từng báo cáo.
    **{f: {**_uq("2026-12-21", "docs/soat/2026-12-kinhdich.md", "duyet10", ""), "vong": 3,
           "doi_chieu_voi": ["chu_dich_truyen_nghia.json", "tang_san_boc_dich.json", "hoang_kim_sach.json"],
           "ghi_chu": "DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo"}
       for f in ("kinhdich_kb.json", "kinhdich_hao.json", "kinhdich_doi_song.json", "kinhdich_luc_hao_thuc_chien.json",
                 "bo_sung_que.json")},
    **{f: {**_uq("2026-12-21", "docs/soat/2026-12-phongthuy.md", "duyet10", ""), "vong": 3,
           "doi_chieu_voi": ["phongthuy_co_thu.json", "duong_trach_thap_thu.json", "duong_trach_tam_yeu.json",
                             "phongthuy_huyen_khong_co_thu.json"],
           "ghi_chu": "DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo"}
       for f in ("phongthuy_kb.json", "phongthuy_sach_ghi.json", "phongthuy_huyen_khong.json", "phongthuy_cung_menh.json",
                 "phongthuy_tam_yeu.json", "phongthuy_tham_thi_trach_van.json", "phongthuy_do_thi.json",
                 "phongthuy_doi_song.json", "phongthuy_hoi_gi_kb.json", "bo_sung_dau_hieu.json")},
    **{f: {**_uq("2026-12-21", "docs/soat/2026-12-nhantuong.md", "duyet10", ""), "vong": 3,
           "doi_chieu_voi": ["than_tuong_toan_bien.json", "nhan_tuong_co_thu.json", "lieu_trang_tuong_phap.json"],
           "ghi_chu": "DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo"}
       for f in ("nhan_tuong_kb.json", "nhan_tuong_sach_ghi.json", "nhan_tuong_kieu_hinh.json", "nhan_tuong_lieu_trang.json",
                 "nhan_tuong_do_hinh.json", "nhantuong_ngu_hanh_va_co_thu.json", "tuong_do_anh_kb.json",
                 "chi_tay_kb.json", "chi_tay_tay_kb.json", "chitay_phuong_tay_kinh_dien.json")},
    **{f: {**_uq("2026-12-21", "docs/soat/2026-12-tarot.md", "duyet10", ""), "vong": 3,
           "doi_chieu_voi": ["tarot_waite_1910.json", "tarot_mathers_1888.json", "tarot_book_t.json"],
           "ghi_chu": "DUYET-10: ba vòng soát hai vai; bảng câu đổi ở báo cáo" + g}
       for f, g in (("tarot_kb.json", ""),
                    ("tarot_greer_nguoc.json", "; nhãn da_doi_chieu_sach_goc trong tệp chưa có ghi nhận ai / ngày đối chiếu"))},
    # DUYET-8 (#539) Thần số: vòng 1 sáu lượt hai vai, vòng 2 phản biện + tìm bằng chứng (báo cáo 2026-12-thanso.md); ba tệp
    # không có câu đổi (thanso_chi_so_phu, thanso_noi_dau, thanso_do_thi) Claude đọc lại toàn bộ chuỗi hiện ở DUYET-11.
    # DUYET-13: 17 tệp cuối (Kỳ Môn, lịch – tuổi – tập quán, dùng chung nhiều mảng).
    **{f: _uq("2026-12-22", "docs/soat/2026-12-17-tep-cuoi.md", "duyet11", "DUYET-13: soát hai vai, phản biện, tìm bằng chứng")
       for f in (
        "ky_mon_kb.json", "ky_mon_bi_kip_cuu_don.json", "chuyen_nghia_kb.json", "hoang_lich_kb.json", "tuoi_dan_gian_kb.json",
        "nam_tong_quan_kb.json", "gia_dinh_kb.json", "thoi_gian_lop_kb.json", "ke_hoach_thang_kb.json", "nhat_quan_kb.json",
        "tuan_hai_nguoi_kb.json", "chan_dung_kb.json", "giao_thoa_kb.json", "goi_y_cheo_kb.json", "push_sang_nay.json",
        "y_dinh_chung.json", "tu_dien.json")},
    **{f: _uq("2026-12-22", "docs/soat/2026-12-tuvi-battu-con-lai.md", "duyet11", "DUYET-12: soát hai vai, phản biện, tìm bằng chứng")
       for f in (
        "battu_ngay_gio.json", "battu_dieu_hau.json", "battu_ban_do_kb.json", "bo_sung_nhat_chu.json",
        "bo_sung_thap_than.json", "doanh_chu_lich_kb.json", "doanh_chu_quan_ly_kb.json", "doanh_chu_gop_von_kb.json",
        "tuvi_co_thu.json", "tuvi_tan_bien_nam_phai.json", "tuvi_ban_do_kb.json", "tuvi_hai_nguoi_kb.json",
        "tuvi_cung_sao_menh_kb.json", "su_kien_kb.json", "bo_sung_sao.json", "bo_sung_cung.json",
        "bo_sung_hoa_cung.json")},
    **{f: _uq("2026-12-21", "docs/soat/2026-12-thanso.md", "duyet11", "DUYET-8: soát hai vai (người xem + chuyên gia)")
       for f in ("thanso_meanings.json", "thanso_depth.json", "thanso_chaldean.json", "thanso_cap_so.json",
                 "thanso_chi_so_phu.json", "thanso_bieu_do.json", "thanso_chan_dung.json", "thanso_linh_vuc.json",
                 "thanso_quan_he.json", "thanso_giai_thich.json", "thanso_doi_chieu.json", "thanso_ban_do.json",
                 "thanso_hom_nay.json", "thanso_noi_dau.json", "thanso_xu_ly.json", "thanso_do_thi.json",
                 "thanso_phillips_kb.json", "bo_sung_so.json", "bo_sung_so_kep.json", "bo_sung_cap_so.json",
                 "bo_sung_nghe.json", "bo_sung_tinh_yeu.json", "bo_sung_nam_ca_nhan.json", "bo_sung_no_nghiep.json")},
    **{f: {"kieu": "khong_xet", "ghi_chu": g} for f, g in (
        ("kinhdich_legge.json", "nguyên văn Legge 1882"),
        ("kinhdich_dich_lam.json", "nguyên văn Tiêu Thị Dịch Lâm, chưa có lời Việt"),
        ("kinhdich_truyen_nghia.json", "bản dịch Ngô Tất Tố ghép theo chữ Hán, không phải lời AI"))},
    # RIÊNG-1 (2026-12-23): phần cũ của bốn tệp đầu chủ dự án đã đọc / giao duyệt trước; lời MỚI duyệt theo uỷ quyền, không phải
    # chủ dự án tự đọc — cả tệp ghi mức thấp hơn (`uy_quyen`) để sổ không nói quá.
    **{f: _uq("2026-12-23", "docs/soat/2026-12-rieng-1.md", "rieng1", ghi)
       for f, ghi in (
           ("tuvi_luan_hoi_kb.json", "phần cũ chủ dự án duyệt 2026-12-16; mới: hai_mat, nam_viec, vi_sao_muon, sao_kiem_tien, dong_mang.hai_chieu"),
           ("battu_luan_hoi_kb.json", "phần cũ chủ dự án duyệt 2026-12-16; mới: câu thẻ người và lý do duyên muộn"),
           ("battu_ban_do_kb.json", "phần cũ duyệt 2026-12-22; mới: mau.nam_ve_tru"),
           ("hoan_canh_kb.json", "phần cũ chủ dự án duyệt 2026-12-03; mới: luật theo tuổi _tuoi_35 / _tuoi_52 / _tuoi_60"),
           ("tuoi_cao_kb.json", "cả tệp là lời mới cho người từ 60 tuổi"))},
}


# DUYET-2 — "soát kho gốc trước": tệp GỐC của mỗi mảng là nơi các tệp khác lấy nghĩa (nghĩa sao, cung, quẻ, thập thần…,
# câu sách đã chọn). Gốc lệch thì mọi tệp dẫn xuất lệch theo — nên mỗi mảng soát gốc trước, rồi mới tới tệp lời đời thường.
# Nhóm "chung" là tệp mọi mảng cùng dùng (sức khoẻ, năm nên chú ý, từ điển).
GOC = {
    "chung": ("suc_khoe_kb.json", "chu_y_kb.json", "tu_dien.json"),
    "tuvi": ("tuvi_kb.json", "tuvi_cach_cuc.json", "tuvi_sach_ghi.json"),
    "battu": ("battu_kb.json", "battu_sach_ghi.json"),
    "kinhdich": ("kinhdich_kb.json", "kinhdich_hao.json"),
    "phongthuy": ("phongthuy_kb.json", "phongthuy_sach_ghi.json"),
    "nhantuong": ("nhan_tuong_kb.json", "nhan_tuong_sach_ghi.json"),
    "tarot": ("tarot_kb.json",),
    "thanso": ("thanso_meanings.json", "thanso_chan_dung.json"),
    "kymon": ("ky_mon_kb.json",),
    "lich": ("hoang_lich_kb.json", "tuoi_dan_gian_kb.json"),
}


def la_goc(tep: str) -> bool:
    return any(tep in ds for ds in GOC.values())


def goc_chua_soat(tep: str) -> list[str]:
    """Tệp gốc (của mảng + nhóm chung) CHƯA có ai / máy soát — tệp dẫn xuất đã soát vẫn mang rủi ro này; báo cáo ghi rõ."""
    mang = (SO.get(tep) or {}).get("mang")
    ds = [*GOC.get(mang, ()), *(GOC["chung"] if mang != "chung" else ())]
    return [g for g in ds if g != tep and duyet(g)["kieu"] == "chua"]


def duyet(tep: str) -> dict:
    """Trạng thái duyệt của một tệp: {kieu, ngay?, ty_le_mau?, ghi_chu}. Tệp kỹ thuật = không xét; không ghi = chưa duyệt."""
    if tep in DUYET:
        return {"ngay": None, "ghi_chu": "", **DUYET[tep]}
    kieu = "khong_xet" if (SO.get(tep) or {}).get("muc") == "he_thong" else "chua"
    return {"kieu": kieu, "ngay": None, "ghi_chu": ""}


def muc(tep: str, phan: str | None = None) -> str | None:
    """Mức của một tệp (hoặc một phần gốc trong tệp — phần không ghi riêng thì theo mức của tệp)."""
    t = SO.get(tep)
    if not t:
        return None
    return ((t.get("phan") or {}).get(phan) or t)["muc"] if phan else t["muc"]


def bang() -> list[dict]:
    """Sổ dạng phẳng, một dòng mỗi tệp / phần: {tep, phan, mang, muc, kho, test, ghi_chu} — cho script báo cáo."""
    ra = []
    for tep in sorted(SO):
        t = SO[tep]
        ra.append({"tep": tep, "phan": None, "mang": t["mang"], "muc": t["muc"], "kho": t.get("kho"), "test": t.get("test"),
                   "ghi_chu": t.get("ghi_chu", "")})
        for p, x in (t.get("phan") or {}).items():
            ra.append({"tep": tep, "phan": p, "mang": t["mang"], "muc": x["muc"], "kho": x.get("kho"), "test": x.get("test"),
                       "ghi_chu": x.get("ghi_chu", "")})
    return ra
