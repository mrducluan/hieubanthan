# -*- coding: utf-8 -*-
"""GĐ A — Kiểm định Bridge Layer Fuzzy Z-Score cho Nhân Tướng (Bridges 5 Ngũ Hành) & Chỉ Tay (4 Dạng Tay)."""
from __future__ import annotations

import re

from app import ngon_ngu
from app.calc import tuong_fuzzy as tf

_VIET = re.compile(r"[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]", re.I)


def test_fuzzy_zscore_muot_va_dung_ranh_gioi():
    thap = tf.fuzzy_zscore(0.24, 0.33, 0.04, "ngan", "vua", "cao")
    vua = tf.fuzzy_zscore(0.33, 0.33, 0.04, "ngan", "vua", "cao")
    cao = tf.fuzzy_zscore(0.42, 0.33, 0.04, "ngan", "vua", "cao")
    assert thap["semantic_tag"] == "ngan" and thap["z_score"] < -1.5
    assert vua["semantic_tag"] == "vua" and 0.55 <= vua["confidence"] <= 0.98
    assert cao["semantic_tag"] == "cao" and cao["z_score"] > 1.5


def test_cau_noi_nhan_tuong_bridges_va_en_sach():
    sd = {"cao_rong": 1.44, "tran_ma": 0.90, "ham_ma": 0.84, "may_khoe": 0.95, "tam_dinh": {"thuong": 37, "trung": 32, "ha": 31}}
    kq = tf.cau_noi_nhan_tuong(sd)
    assert kq["chi_so_fuzzy"]["thuong_dinh"]["semantic_tag"] == "thuong_dinh_cao_rong"
    assert kq["ngu_hanh_bridges"]["hanh"] == "moc"
    assert kq["ngu_hanh_bridges"]["nghia_doi_thuong"]
    assert kq["ngu_hanh_bridges"]["mat_tieu_cuc_can_chu_y"]
    assert kq["ngu_hanh_bridges"]["sach_ghi"]["nguon"] and "trich" not in kq["ngu_hanh_bridges"]["sach_ghi"]

    with ngon_ngu.dung("en"):
        kq_en = tf.cau_noi_nhan_tuong(sd)
        assert not _VIET.search(str(kq_en)), f"Rò chữ Việt ở bản EN: {kq_en}"


def test_cau_noi_chi_tay_4_dang_va_en_sach():
    # ANH-THAT (2026-12-24): nhóm dùng CÙNG thước với nhãn phương Đông (KB `chi_tay_kb.do_tay.nguong`: lòng 0,63–0,77 ·
    # ngón 0,91–1,07) thay cho mốc riêng 0,85 · 0,82 — số trong ca thử đổi theo, bốn nhóm giữ nguyên nghĩa.
    cases = [
        ({"rong_long": 0.92, "ngon": {"giua": 0.74}, "tro_ap_ut": 0.98}, "tho"),
        ({"rong_long": 0.92, "ngon": {"giua": 1.10}, "tro_ap_ut": 1.04}, "khi"),
        ({"rong_long": 0.60, "ngon": {"giua": 0.74}, "tro_ap_ut": 0.93}, "hoa"),
        ({"rong_long": 0.60, "ngon": {"giua": 1.10}, "tro_ap_ut": 0.99}, "thuy"),
    ]
    for sd, ky_vong in cases:
        kq = tf.cau_noi_chi_tay(sd)
        assert kq["dang_ban_tay"]["ma"] == ky_vong
        assert kq["dang_ban_tay"]["nghia_doi_thuong"]
        assert kq["dang_ban_tay"]["mat_tieu_cuc_can_chu_y"]
        with ngon_ngu.dung("en"):
            kq_en = tf.cau_noi_chi_tay(sd)
            assert kq_en["dang_ban_tay"]["ma"] == ky_vong
            assert not _VIET.search(str(kq_en)), f"Rò chữ Việt ở bản EN: {kq_en}"


def test_ghi_chu_nguong_tu_dat_ca_hai_ngon_ngu():
    """Chủ dự án giữ lớp này (2026-11-20) với điều kiện đầu ra nói rõ ngưỡng / độ tin do ban biên tập tự đặt."""
    sd = {"cao_rong": 1.30, "ham_ma": 0.78}
    for kq in (tf.cau_noi_nhan_tuong(sd), tf.cau_noi_chi_tay({"rong_long": 0.9})):
        assert kq["do_tin"] == "bien_tap_tu_dat" and "tự đặt" in kq["ghi_chu"] and "chưa hiệu chỉnh" in kq["ghi_chu"]
    with ngon_ngu.dung("en"):
        for kq in (tf.cau_noi_nhan_tuong(sd), tf.cau_noi_chi_tay({"rong_long": 0.9})):
            assert "editorial" in kq["ghi_chu"] and not _VIET.search(kq["ghi_chu"])
