"""Kiểm định nguồn La Kinh Thấu Giải (1823) — 24 Sơn, 240 Phân Số, 120 Phân Kim (PT-NG3 3° vs 4,5°)."""
from __future__ import annotations

import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
NGUON = ROOT / "fixtures" / "nguon" / "la_kinh_thau_giai.json"

_BM1_BAD = re.compile(
    r"/Users/|/tmp/|aicwgw|openclaw|workspace-main|MacBook|"
    r"fengshui-[a-z-]+-kb|ziwei-[a-z-]+-kb|trang_pdf|avg_conf|đã thẩm định",
    re.I,
)


def _tai() -> dict:
    return json.loads(NGUON.read_text(encoding="utf-8"))


def test_la_kinh_thau_giai_co_du_5_muc_va_can_doi_chieu():
    d = _tai()
    assert d["source_id"] == "la_kinh_thau_giai"
    assert d["nam_xuat_ban"] == 1823
    assert d["can_doi_chieu"] is True
    assert d["phien_am_ai"] is True
    assert d["doc_2_luot_doc_lap"] is True
    noi_dung = d["sach"]["LA_KINH_THAU_GIAI_1823"]["noi_dung"]
    assert len(noi_dung) == 5
    for m in noi_dung:
        assert len(m["van"]) >= 50
        assert not re.search(r"[。，、；：！？\s]", m["van"]), f"còn dấu câu trong {m['muc']}"


def test_la_kinh_thau_giai_cau_truc_toan_hoc_pt_ng3():
    """Khóa toán học 240 Phân Số & 120 Phân Kim khớp nguyên văn Tầng 19–20–35 (3° Nhị Bát vs 4,5° Tam Thất)."""
    d = _tai()
    qt = d["quy_doi_toan_hoc_bien_tap"]
    assert qt["so_son"] == 24
    assert qt["phan_moi_son"] == 10
    assert qt["so_son"] * qt["phan_moi_son"] == qt["tong_phan_so"] == 240
    assert abs(360.0 / qt["tong_phan_so"] - qt["do_moi_phan"]) < 1e-9
    # Nhị Bát gia giảm = 2 phần = 3.0°; Tam Thất gia giảm = 3 phần = 4.5°
    assert abs(2 * qt["do_moi_phan"] - qt["nhi_bat_gia_giam_do"]) < 1e-9
    assert abs(3 * qt["do_moi_phan"] - qt["tam_that_gia_giam_do"]) < 1e-9
    # 120 Phân Kim = 24 sơn × 5 = 48 cát (丙丁庚辛 = 2/5) + 72 hung (甲乙壬癸戊己 = 3/5)
    assert qt["so_son"] * qt["phan_kim_moi_son"] == qt["tong_phan_kim"] == 120
    assert qt["phan_kim_cat"] + qt["phan_kim_hung"] == qt["tong_phan_kim"]
    assert qt["phan_kim_cat"] == 48 and qt["phan_kim_hung"] == 72
    assert len(qt["can_cat"]) == 4 and len(qt["can_hung"]) == 6

    # Khớp nguyên văn 3 mệnh đề cốt lõi trong kho nguồn
    toan_van = "".join(m["van"] for m in d["sach"]["LA_KINH_THAU_GIAI_1823"]["noi_dung"])
    assert "每山分金兼二分為二八加減兼三分為三七加減" in toan_van
    assert "取丙丁旺庚辛相共四十八分為吉穴" in toan_van
    assert "羅經四維八干正中一度為大空亡七十二龍縫中一度為小空亡" in toan_van


def test_la_kinh_thau_giai_24_son_chinh_ngu_hanh_du_24_chu():
    """Khóa đủ 24 sơn Chính Ngũ Hành trong Tầng 8 (4 Thủy, 5 Mộc, 4 Hỏa, 5 Kim, 6 Thổ = 24)."""
    d = _tai()
    van_t8 = d["sach"]["LA_KINH_THAU_GIAI_1823"]["noi_dung"][0]["van"]
    assert "亥壬子癸北方水" in van_t8
    assert "寅甲卯乙巽木東" in van_t8
    assert "巳丙丁午南方火" in van_t8
    assert "申庚酉辛乾西金" in van_t8
    assert "辰戌丑未坤艮土" in van_t8
    nhom = ["亥壬子癸", "寅甲卯乙巽", "巳丙丁午", "申庚酉辛乾", "辰戌丑未坤艮"]
    tat_ca = "".join(nhom)
    assert len(tat_ca) == 24 and len(set(tat_ca)) == 24


def test_la_kinh_thau_giai_sach_bm1():
    raw = NGUON.read_text(encoding="utf-8")
    assert not _BM1_BAD.search(raw)
