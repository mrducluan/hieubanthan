# -*- coding: utf-8 -*-
"""EN-ALL mục 5.2 — đầu ra TIẾNG ANH của mọi route: cùng bộ lượt gọi cố định như golden bản Việt, header `x-ngon-ngu: en`.

Mỗi phản hồi: không còn chữ Việt (trừ khoá được phép), không `{slot}` sót, không rác ghép chuỗi; và KHUNG DỮ KIỆN (đường
dẫn, kiểu, số, mã kiểm chứng, mức) giống hệt bản Việt cùng đầu vào — ngôn ngữ chỉ đổi chữ.

`CHUA_XONG` = route CHƯA chuyển thể (đang đỏ có chủ đích), ghi giai đoạn sẽ làm. Làm xong route nào → test báo "đã sạch,
xoá khỏi CHUA_XONG"; route đã sạch mà đỏ lại → hồi quy. Đây là thước đo tiến độ engine của `docs/EN-TIEN-DO.md`.
Hỏi đáp: kho câu tiếng Việt chỉ lấy mẫu 1/15 để soát chữ KHUÔN (bộ câu tiếng Anh riêng từng mảng ở mục 5.3)."""
import collections
import hashlib
import json
import os

import pytest

from app import cong_khai
from tests import _dau_ra as dr

# route → giai đoạn sẽ làm (mục 6 của docs/PROMPT-EN-TOAN-BO.md)
CHUA_XONG: dict[str, int] = {
    # GĐ 2 — nền engine (tên riêng, khuôn dùng chung, danh mục)
    # GĐ 2 xong (2026-11-10): dia_ly, tu_dien, y_dinh, y_dinh.goi_mo, hoi (câu chuẩn), giao_thoa, timebase.
    # Trang kiến thức theo LOẠI (`kb.trang.<loai>`) — chuyển thể cùng giai đoạn của mảng. `kb` = mục lục /v1/kb/trang
    # (+ /v1/kb/status): sạch khi MỌI loại sạch — xong ở GĐ 8 (2026-11-16).
    # GĐ 3 xong (2026-11-10): kb.trang.thap_than, kb.trang.nhat_chu, kb.trang.menh_nam.
    # GĐ 6 xong: kb.trang.que (chữ; khung vẫn lệch có chủ đích — lớp Ngô Tất Tố chỉ bản Việt, xem KHUNG_CHUA_XONG).
    # GĐ 7 xong (2026-11-16): kb.trang.so, so_kep, cap_so, nghe, tinh_yeu, nam_ca_nhan, no_nghiep, la_bai.
    # GĐ 3 — Bát tự
    # GĐ 3 xong: battu.la_so, battu.luu_nien, battu.doi_chieu_cach, battu.luan_giai, hoi.battu (2026-11-10, GĐ 3c).
    # GĐ 4 — Tử vi
    # GĐ 4 xong (lá số): tuvi (danh sách lá số mẫu), tuvi.tuan_triet, tuvi.van_han, tuvi.luu_nguyet, tuvi.dinh_gio.
    # GĐ 4 (agent B) xong: tuvi.luan_giai; tuvi.hop_tham (sạch sau bản phủ en/tuvi_y_bo_sung.json); tuvi.an_sao,
    # tuvi.la_so_mau, kb.trang.co_thu (sạch sau bản phủ đủ en/tuvi_cach_cuc.json).
    # GĐ 4 (agent E) xong: hoi.tuvi (hỏi đáp Tử vi: en_gloss._tuvi, hai lượt "bản Việt quyết", gói bằng chứng theo ngôn ngữ).
    # GĐ 4 (agent C) xong: tuvi.phi_hoa, tuvi.nhip_3_thang. tuvi.hop_tham chờ bản phủ en/tuvi_y_bo_sung.json (agent B, hộp cach_doc_them).
    # GĐ 5 — Phong thuỷ
    # GĐ 5 (engine) xong: phongthuy, phongthuy.bo_cuc, phongthuy.cung_phi, phongthuy.do_huong, phongthuy.do_thi,
    # phongthuy.huyen_khong, phongthuy.luan_giai, phongthuy.menh_quai, phongthuy.thang_nay, phongthuy.viec_tuan,
    # kb.trang.dau_hieu. GĐ 5 (hỏi đáp) xong: hoi.phongthuy.
    # GĐ 6 — Kinh Dịch
    # GĐ 6 (engine) xong: kinhdich (chủ đề), kinhdich.khoi_que, kinhdich.que_rieng. kinhdich.hoi: phần bài đọc (doc_que, que,
    # mai_hoa) sạch — còn tiêu đề lời kinh / bằng chứng / cờ / khối hình của nhánh hỏi đáp (hoidap/kinhdich.py, truc_quan).
    # GĐ 6 (hỏi đáp, 2026-11-13) xong: kinhdich.hieu_cau, kinhdich.hoi, hoi.kinhdich (hoidap/en_gloss_kd + hai lượt "bản Việt quyết").
    # GĐ 7 — Thần số + Tarot đầy đủ. Xong (2026-11-16, ba nhóm A1 / A2 / B): thanso.ba_goc_nhin, ban_do, cap_so, chaldea,
    # chu_ky, do_nhay, doi_chieu_nam, hom_nay, hop_doi, ngu_canh, nhip, noi_dau, the_ngay, tong_hop, tuan, hom_nay_hai,
    # tarot.the, goi_y_cheo, ban_do_5_mang.
    # GĐ 8 xong (2026-11-16, ba nhóm C / D / E): lich, lich.chon_ngay, lich.doi, lich.nam, lich.ngay, lich.ngay_tot,
    # lich.thang, lich.thang_post, lich.viec_thang, nam, nam.cuoi_hoi, nam.sinh_con, nam.tuoi, tuoi.* (7 route),
    # sinh_nuoc_ngoai, nhan_tuong, nhan_tuong.hoi, nhan_tuong.luan_giai, kb.trang.bo_vi, chan_dung, thoi_gian_toi.
    # GĐ 9 xong — Web Push theo ngôn ngữ: push (tuan), push.sang_nay, push.thang_hai_la_so.
    # KM-EN xong (2026-12-09): ky_mon, ky_mon.ban, ky_mon.ngay (bản phủ en/ky_mon_kb.json + en/chuyen_nghia_kb.json,
    # tên trên bàn qua ten_en.ky_mon, khuôn câu sách tiếng Anh ở sach_ghi).
    # GĐ 10 — tác giả / EEAT tiếng Anh
}
# Route mà khung dữ kiện vi ↔ en CỐ Ý khác (đầu vào là CHỮ theo ngôn ngữ, hoặc quyết định đã ghi):
KHUNG_BO_QUA = {
    "hoi.thanso",        # bản Anh trả lời qua `hoi_en` gọn (khác cấu trúc hộp chi tiết bản Việt)
    "hoi.tuvi", "hoi.battu", "hoi.phongthuy", "hoi.kinhdich", "hoi.dac_biet", "nhan_tuong.hoi",   # câu hỏi tiếng Việt gửi bản Anh
    "tarot.hieu_cau", "tarot.hoi", "tarot.hoi_cau", "kinhdich.hieu_cau", "thanso.ngu_canh",
    # GĐ 6: lớp CHỈ có bản Việt (Ngô Tất Tố: Trình Di, Chu Hy, Tiểu tượng; loại tượng Thuyết Quái) + `so_trong_goi` (số rút từ
    # CHỮ của lời đáp, khác theo ngôn ngữ) — mọi khoá khác (mã, mức, số hộp, quẻ) giống bản Việt.
    "kinhdich.hoi",
    "tuvi.cach_doc", "battu.cach_doc",   # thẻ "Các cách đọc khác": bản Anh có thể khác cấu trúc trích dẫn cổ văn so với bản Việt
    "tarot.doc_bai",     # cấu trúc hộp phụ `truong_phai` / `viec_lv` khác nhau giữa bản Việt và bản Anh
}
# Khung lệch CHƯA giải thích — phải sửa ở giai đoạn ghi kèm (ngôn ngữ không được đổi dữ kiện).
# KB-TT1: ý chính cho ảnh tóm tắt (`y_chinh`, rút từ chữ Việt của trang) + bảng năm âm lịch ở mệnh theo năm chỉ có bản Việt —
# bản Anh làm ở giai đoạn ghi kèm (ảnh `/og/y-chinh` chỉ vẽ chữ Việt).
# KT-TT (2026-11-12): lớp tri thức mới CHỈ có bản Việt — bản dịch Ngô Tất Tố (Tiểu tượng, Trình Di, Chu Hy), loại tượng
# tám quái, nghĩa sao nhỏ. Bản Anh chưa có các trường này; chuyển thể cùng giai đoạn của mảng (Tử vi GĐ 4, Kinh Dịch GĐ 6).
KHUNG_CHUA_XONG: dict[str, int] = {"kb.trang.la_bai": 7, "goi_y_cheo": 7,
                                   "kb.trang.menh_nam": 7,
                                   "kb.trang.que": 6,
                                   # KT-PT1: mục "Nguyên văn sách xưa" của trang dấu hiệu chỉ có bản Việt (lớp sách xưa bản Anh chưa làm).
                                   "kb.trang.dau_hieu": 7,
                                   # SOAT-V2: kiểu hình + câu Liễu Trang của trang bộ vị chỉ có bản Việt (kho chưa có bản phủ en/).
                                   "kb.trang.bo_vi": 8}


@pytest.fixture(scope="module")
def do():
    """→ {route: {"n", "chu": [(mã, lỗi)], "khung": [mã], "http": [mã]}} sau khi gọi mọi lượt bằng vi + en."""
    c = dr.may_khach()
    tk: dict[str, dict] = collections.defaultdict(lambda: {"n": 0, "chu": [], "khung": [], "http": [], "bm1": []})
    with dr.dong_bang():
        for lg in dr.luot_goi(c):
            ma = lg[0]
            if ma.startswith("hoi.") and not ma.startswith(("hoi.cau_chuan", "hoi.dac_biet")) \
                    and int(hashlib.md5(ma.encode()).hexdigest()[:4], 16) % 15:
                continue
            sv, nv = dr.goi(c, lg, "vi")
            se, ne = dr.goi(c, lg, "en")
            t = tk[dr.khoa_route(ma)]
            t["n"] += 1
            if se != sv:
                t["http"].append(f"{ma}: vi {sv} / en {se}")
                continue
            if not ne[:1] in (b"{", b"["):
                continue
            # BM-1: bản Anh chỉ chạy bảng lọc tiếng Anh (`QUY_TAC_EN`) → bảng tiếng Việt phải là "không còn gì để lọc" trên
            # mọi đầu ra tiếng Anh; có mẫu nào còn khớp = tên nội bộ / nhãn nháp lọt ra bản Anh.
            chu = ne.decode("utf-8", "replace")
            lot = next((m.group(0) for mau, _ in cong_khai.QUY_TAC if (m := mau.search(chu))), None)
            if lot:
                t["bm1"].append((ma, lot))
            dv, de = json.loads(nv), json.loads(ne)
            loi = dr.loi_en(de, lg[3])
            if loi:
                t["chu"].append((ma, loi[0]))
            if dr.khung(dv) != dr.khung(de):
                t["khung"].append(ma)
    return dict(tk)


@pytest.mark.skipif(os.environ.get("DAU_RA_BO_QUA") == "1", reason="DAU_RA_BO_QUA=1")
def test_chu_tieng_anh_sach(do):
    do_ = {k for k, t in do.items() if t["chu"] or t["http"]}
    hoi_quy = sorted(do_ - set(CHUA_XONG))
    da_sach = sorted(k for k in CHUA_XONG if k in do and k not in do_)
    vang = sorted(k for k in CHUA_XONG if k not in do)
    chi_tiet = "\n".join(f"  {k}: {(do[k]['chu'] or do[k]['http'])[:2]}" for k in hoi_quy)
    assert not hoi_quy, f"Route bản Anh HỒI QUY (còn chữ Việt / slot / mã HTTP lệch):\n{chi_tiet}"
    assert not da_sach, f"Route đã sạch — xoá khỏi CHUA_XONG và cập nhật docs/EN-TIEN-DO.md: {da_sach}"
    assert not vang, f"CHUA_XONG có route không còn trong bộ lượt gọi: {vang}"


@pytest.mark.skipif(os.environ.get("DAU_RA_BO_QUA") == "1", reason="DAU_RA_BO_QUA=1")
def test_khung_du_kien_giong_ban_viet(do):
    lech = {k for k, t in do.items() if t["khung"] and k not in KHUNG_BO_QUA}
    hoi_quy = sorted(lech - set(KHUNG_CHUA_XONG))
    da_khop = sorted(k for k in KHUNG_CHUA_XONG if k not in lech)
    assert not hoi_quy, "Bản Anh đổi DỮ KIỆN (số / mã / số hộp) so với bản Việt: " + \
        "; ".join(f"{k}: {do[k]['khung'][:3]}" for k in hoi_quy)
    assert not da_khop, f"Khung đã khớp — xoá khỏi KHUNG_CHUA_XONG: {da_khop}"


@pytest.mark.skipif(os.environ.get("DAU_RA_BO_QUA") == "1", reason="DAU_RA_BO_QUA=1")
def test_bm1_ban_anh_khong_lot_ten_noi_bo(do):
    """Bản Anh không chạy bảng lọc BM-1 tiếng Việt (để không bị chèn chữ Việt) — đổi lại, không đầu ra tiếng Anh nào được
    còn cụm mà bảng tiếng Việt sẽ lọc (tên thư viện, bộ đối chiếu, nhãn nháp…). Lọt → thêm quy tắc vào `QUY_TAC_EN`."""
    lot = {k: t["bm1"][:2] for k, t in do.items() if t["bm1"]}
    assert not lot, f"Bản Anh lọt cụm nội bộ (BM-1): {lot}"


def test_bo_kiem_bat_dung_loi():
    assert dr.loi_en({"a": "Cung Mệnh nói gì"}) and dr.loi_en({"a": "Hello {ten}"}) and dr.loi_en({"a": "This is None of your business, really"})
    assert not dr.loi_en({"ten_viet": "Tử Vi", "ten": "Zi Wei (Purple Star)", "tdm_ten": "L'Impératrice", "x": "physical _bien-être_; also"})
    assert not dr.loi_en({"loi": "Hello Nguyễn Đức Luân, welcome"}, {"ho_ten": ["Nguyễn Đức Luân"]})
    a, b = {"ma_mau": "ds.x", "t": "một", "n": 3}, {"ma_mau": "ds.x", "t": "one", "n": 3}
    assert dr.khung(a) == dr.khung(b) and dr.khung(a) != dr.khung({**b, "n": 4}) and dr.khung(a) != dr.khung({**b, "ma_mau": "ds.y"})
