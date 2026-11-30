"""Kho nguồn La Kinh Thấu Giải (1823) — 24 Sơn, 240 Phân Số, 120 Phân Kim, Không Vong.

Sách phái Tam Hợp: giải thích nguồn gốc hai con số Nhị Bát / Tam Thất của phép phân kim. KHÔNG phải nguyên văn cho
ngưỡng kiêm hướng của thế quái Huyền Không (PT-NG3 vẫn chờ Thẩm thị) — test cuối khoá engine không đổi ngưỡng.
"""
from __future__ import annotations

import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
NGUON = ROOT / "fixtures" / "nguon" / "la_kinh_thau_giai.json"

_CAN = "甲乙丙丁戊己庚辛壬癸"
_CHI = "子丑寅卯辰巳午未申酉戌亥"
_RO_RI = re.compile(r"/Users/|/tmp/|\.sqlite|trang_pdf|avg_conf|đã thẩm định", re.I)


def _tai() -> dict:
    return json.loads(NGUON.read_text(encoding="utf-8"))


def _muc(d: dict) -> list[dict]:
    return d["sach"]["LA_KINH_THAU_GIAI_1823"]["noi_dung"]


def _toan_van(d: dict) -> str:
    return "".join(m["van"] for m in _muc(d))


def test_khuon_kho_nguon_va_nhan_ban():
    d = _tai()
    assert d["source_id"] == "la_kinh_thau_giai"
    assert d["school_id"] == "phongthuy_tam_hop"
    assert d["ban"] and d["can_doi_chieu"] is True and d["doc_2_luot_doc_lap"] is True
    # Năm nguyên tác và năm bản ảnh thật sự đọc là hai trường riêng (không ghi "bản in 1823").
    assert d["nam_nguyen_tac"] == 1823 and d["nam_ban_doi_chieu"] == 1926
    assert "phien_am_ai" not in d  # tệp không có phiên âm
    assert len(_muc(d)) == 5
    for m in _muc(d):
        assert len(m["van"]) >= 50
        assert not re.search(r"[。，、；：！？\s]", m["van"]), f"còn dấu câu trong {m['muc']}"


def test_240_phan_so_chac_chan_tu_chu_sach():
    d = _tai()
    qt = d["quy_doi_toan_hoc_bien_tap"]
    van = _toan_van(d)
    assert "每山之數十分共二十四山一山得十分" in van
    assert "每山分金兼二分為二八加減兼三分為三七加減" in van
    assert qt["so_son"] * qt["phan_moi_son"] == qt["tong_phan_so"] == 240
    assert abs(360.0 / qt["tong_phan_so"] - qt["do_moi_phan"]) < 1e-9
    assert abs(2 * qt["do_moi_phan"] - qt["nhi_bat_gia_giam_do"]) < 1e-9
    # Tam Thất đọc trên thiên bàn — con số độ là cách hiểu, phải mang cờ.
    assert qt["tam_that_la_cach_hieu"] is True
    assert "THIÊN BÀN" in qt["_ghi_chu"] and "cách hiểu" in qt["_ghi_chu"]


def _phan_kim_theo_quy_tac() -> dict[str, list[str]]:
    """Dựng phân kim từ quy tắc sách: «每支之下有五個分金» — mỗi chi có 5 phân kim là 5 trụ Giáp Tý mang chi ấy."""
    luc_giap = [_CAN[i % 10] + _CHI[i % 12] for i in range(60)]
    return {chi: [g for g in luc_giap if g[1] == chi] for chi in _CHI}


def test_120_phan_kim_dung_tu_quy_tac_khop_chu_sach():
    d = _tai()
    van = _toan_van(d)
    qt = d["quy_doi_toan_hoc_bien_tap"]
    pk = _phan_kim_theo_quy_tac()
    assert "每支之下有五個分金" in van
    # Can tốt / cần tránh rút từ chính câu sách, rồi mới so với khối quy đổi của ban biên tập.
    assert "獨取丙丁為旺庚辛為相避甲乙為孤壬癸為虛戊己為煞曜" in van
    assert set(qt["can_cat"]) == set("丙丁庚辛") and set(qt["can_hung"]) == set("甲乙壬癸戊己")
    # Gấp đôi 60 → 120 có chữ sách: «一百二十分金重一六十甲子».
    assert "一百二十分金重一六十甲子" in van
    assert all(len(v) == 5 for v in pk.values())
    # Ví dụ chính sách nêu: «亥山一宮有乙亥丁亥己亥辛亥癸亥».
    assert "".join(pk["亥"]) == "乙亥丁亥己亥辛亥癸亥" and "乙亥丁亥己亥辛亥癸亥" in van
    # «獨取丙丁為旺庚辛為相» — mỗi chi đúng 2/5 phân kim tốt (một Bính/Đinh, một Canh/Tân).
    for chi, ds in pk.items():
        cat = [g for g in ds if g[0] in qt["can_cat"]]
        assert len(cat) == 2, chi
        assert {g[0] for g in cat} & set("丙丁") and {g[0] for g in cat} & set("庚辛"), chi
        assert all(g[0] in qt["can_hung"] for g in ds if g not in cat)
    # 60 trụ dùng hai lần trên 24 sơn → 120; 48 tốt / 72 cần tránh, khớp «共四十八分為吉穴 … 共七十二分為凶穴».
    cat_60 = sum(1 for ds in pk.values() for g in ds if g[0] in qt["can_cat"])
    assert 2 * 60 == qt["tong_phan_kim"] == qt["so_son"] * qt["phan_kim_moi_son"] == 120
    assert 2 * cat_60 == qt["phan_kim_cat"] == 48 and 120 - 2 * cat_60 == qt["phan_kim_hung"] == 72
    assert "共四十八分為吉穴" in van and "共七十二分為凶穴" in van


def test_24_son_chinh_ngu_hanh_du_24_chu():
    van_t8 = _muc(_tai())[0]["van"]
    nhom = {"水": "亥壬子癸", "木": "寅甲卯乙巽", "火": "巳丙丁午", "金": "申庚酉辛乾", "土": "辰戌丑未坤艮"}
    for hanh, son in nhom.items():
        assert son in van_t8, hanh
    tat_ca = "".join(nhom.values())
    assert len(tat_ca) == 24 and len(set(tat_ca)) == 24


def test_khong_ro_ri_va_khong_doi_nguong_the_quai():
    raw = NGUON.read_text(encoding="utf-8")
    assert not _RO_RI.search(raw)
    # Nguồn này không phải căn cứ ngưỡng kiêm hướng Huyền Không: engine vẫn > 3° tới khi có nguyên văn Thẩm thị.
    from app.calc import huyen_khong as hk
    nguon_hk = pathlib.Path(hk.__file__).read_text(encoding="utf-8")
    assert "abs(lech) > 3" in nguon_hk
    assert "PT-NG3" in _tai()["_nguon"] or "Thẩm thị" in _tai()["_nguon"]
