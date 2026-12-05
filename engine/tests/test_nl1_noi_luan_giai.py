# -*- coding: utf-8 -*-
"""NL-1 (2026-12-02) — kiểm định ranh giới 3 tầng từ nhạy cảm:
- Tầng 1 (KHÓA CỨNG): "phá sản", "bạn sẽ ly hôn", "chắc chắn", "định mệnh", "bùa", "giải hạn", "cúng sao", "trấn yểm",
  "ung thư", "chết", "yểu", "tù tội" vẫn bị chặn ở mọi bộ kiểm (`sach_ghi.kiem_nl1`, `kiem_ai`, `luan_giai_van`, `cum_cam_chung`).
- Tầng 1 (MỞ theo chốt 2026-12-02): chữ "vật phẩm" trần không còn bị chặn ở `kiem_nl1` / `kiem_ai` / `cum_cam_chung`,
  nhưng "vật phẩm giải hạn", "tỳ hưu", "thạch anh", "bùa" vẫn bị `kiem_ai.VAT_PHAM` chặn khi AI tự thêm.
- Tầng 2 (NỚI CÓ ĐIỀU KIỆN): cụm "xung khắc", "dễ đổ vỡ", "làm ăn khó thu hồi vốn", "rủi ro mất vốn nặng", "tranh chấp"
  đi qua `kiem_nl1` và `cum_cam_chung`.
- Tầng 3 (CHẶN 100% GIỌNG AI): "hành trình", "năng lượng vũ trụ", "chìa khoá vàng", "tần số rung động" vẫn bị chặn.
"""
from __future__ import annotations

import pytest

from app.kb import sach_ghi as sg, tuvi_doi_song_kb as kds
from app.luangiai import doi_song_khuon as kh
from app.narrative import kiem_ai, luan_giai_van as lgv


@pytest.mark.parametrize("cau", [
    "Làm ăn năm nay dễ phá sản.",
    "Bạn sẽ ly hôn trong năm tới.",
    "Chắc chắn số bạn gặp hạn.",
    "Nên làm bùa trấn yểm và cúng sao giải hạn.",
    "Cẩn thận bị ung thư và chết yểu.",
    "Năm này dễ ngồi tù tội.",
])
def test_tang_1_van_bi_chan_o_kiem_nl1(cau):
    assert sg.kiem_nl1(cau), f"Phải chặn Tầng 1: {cau}"


def test_pha_san_bi_chan_o_moi_bo_kiem():
    nguon = "Mảng tài chính có rủi ro mất vốn nặng nếu góp vốn không có hợp đồng."
    van = "Mảng tài chính dễ phá sản nếu góp vốn không có hợp đồng."
    assert any("phá sản" in x for x in kiem_ai.kiem(van, nguon))
    assert any("phá sản" in x for x in lgv.kiem_tra_chuong(van, nguon))
    assert "phá sản" in kds.tim_cum_cam(van, kh.cum_cam_chung())


def test_vat_pham_tran_duoc_mo_nhung_bua_va_vat_pham_giai_han_van_chan():
    assert sg.kiem_nl1("Người dùng có thể chọn vật phẩm trang trí hợp màu ngũ hành.") == []
    assert kds.tim_cum_cam("Chọn vật phẩm trang trí hợp màu ngũ hành.", kh.cum_cam_chung()) == []
    nguon = "Phòng khách hợp ánh sáng ấm."
    assert kiem_ai.kiem("Phòng khách hợp ánh sáng ấm và vật phẩm gọn gàng.", nguon, kiem_y_moi=False) == []
    assert any("vật phẩm:" in x for x in kiem_ai.kiem("Phòng khách nên mua vật phẩm giải hạn và tỳ hưu.", nguon, kiem_y_moi=False))
    assert any("vật phẩm:" in x for x in kiem_ai.kiem("Nên dán bùa và cúng sao.", nguon, kiem_y_moi=False))


def test_tang_2_co_dieu_kien_di_qua_nl1():
    cau = ("Thế lá số dễ xung khắc quan điểm, làm ăn khả năng khó thu hồi vốn hoặc kẹt dòng tiền kéo dài nếu góp vốn miệng; "
           "nên có hợp đồng rõ ràng và giữ quỹ dự phòng.")
    assert sg.kiem_nl1(cau) == []
    assert kds.tim_cum_cam(cau, kh.cum_cam_chung()) == []


@pytest.mark.parametrize("cum_ai", [
    "Trên hành trình khám phá bản thân này.",
    "Năng lượng vũ trụ đang gửi tín hiệu.",
    "Đây là chìa khoá vàng để thăng hoa.",
])
def test_tang_3_giong_ai_van_bi_chan_100(cum_ai):
    assert kds.tim_cum_cam(cum_ai, kh.cum_cam_chung()), f"Phải chặn giọng AI: {cum_ai}"


def test_duoi_16_tuoi_giu_nguyen_khoa_tuoi_16b():
    """NL-1 vùng khóa cứng #2: trẻ dưới 16 tuổi vẫn giữ vai_doc='cha_me', ẩn chương tình cảm và sạch 'phá sản'."""
    import datetime as dt
    from app.luangiai import battu_doi_song as bt_ds

    bc = bt_ds.lap({"lich": dt.datetime(2016, 5, 10, 9, 0), "gioi_tinh": "nam"}, ngay_xem=dt.date(2026, 12, 5))
    assert bc.get("vai_doc") == "cha_me"
    ma_chuong = [c["ma"] for c in bc["chuong"]]
    assert "tinh_cam" not in ma_chuong
    toan_van = " ".join(c.get("tom_tat", "") for c in bc["chuong"]).lower()
    assert "phá sản" not in toan_van
    assert "người thứ ba" not in toan_van

