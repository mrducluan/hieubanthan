"""Khoá nguyên văn Tăng Quảng Thẩm Thị Huyền Không Học (1933, Public Domain)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "fixtures" / "nguon" / "tham_thi_huyen_khong_1933.json"
HK_KB = ROOT / "app" / "kb" / "data" / "phongthuy_huyen_khong.json"

_BM1_BAD = re.compile(r"fengshui-xuankong-kb|trang_pdf|avg_conf|đã thẩm định|OCR", re.I)


def _ghep_nguon() -> str:
    fx = json.loads(FIXTURE.read_text(encoding="utf-8"))
    assert fx["ban_quyen"] == "public_domain"
    assert fx["nam_xuat_ban"] == 1933
    assert fx["can_doi_chieu"] is True
    assert fx["phien_am_ai"] is True
    return "\n".join(
        m["van"] for s in fx["sach"].values() for m in s["noi_dung"]
    )


def test_moi_cau_khop_nguyen_van_1933():
    nguon = _ghep_nguon()
    kb = json.loads(HK_KB.read_text(encoding="utf-8"))

    # 1. the_quai & thanh_mon (nằm trong nguyen_tac_tham_thi_1933 để không đổi khung API hiện hành)
    for k in ("the_quai", "thanh_mon"):
        nv = kb["nguyen_tac_tham_thi_1933"][k]
        assert nv["han"] in nguon, f"{k}.nguyen_van.han không khớp kho nguồn 1933"
        assert nv["y_doi_thuong"].strip()
        assert not _BM1_BAD.search(json.dumps(nv, ensure_ascii=False))

    # 2. 7 nguyên tắc cốt lõi (the_quai, thanh_mon + 5 nguyên tắc)
    nt = kb["nguyen_tac_tham_thi_1933"]
    assert len(nt) == 7
    for ma, item in nt.items():
        assert item["han"] in nguon, f"{ma}.han không khớp kho nguồn 1933"
        assert item["y_doi_thuong"].strip()
        assert not _BM1_BAD.search(json.dumps(item, ensure_ascii=False))


def test_khau_quyet_24_son_khop_bang_the_tinh_engine():
    """Tách trực tiếp khẩu quyết 24 sơn trong `the_quai.han` và so khớp 24/24 sơn với `huyen_khong.THE_TINH`."""
    from app.calc import huyen_khong as hk

    kb = json.loads(HK_KB.read_text(encoding="utf-8"))
    han = kb["nguyen_tac_tham_thi_1933"]["the_quai"]["han"]
    han_sang_vi = {
        "子": "Tý", "癸": "Quý", "甲": "Giáp", "申": "Thân",
        "壬": "Nhâm", "卯": "Mão", "乙": "Ất", "未": "Mùi", "坤": "Khôn",
        "乾": "Càn", "亥": "Hợi", "辰": "Thìn", "巽": "Tốn", "巳": "Tỵ", "戌": "Tuất",
        "酉": "Dậu", "辛": "Tân", "丑": "Sửu", "艮": "Cấn", "丙": "Bính",
        "寅": "Dần", "午": "Ngọ", "庚": "Canh", "丁": "Đinh",
    }
    # 5 vế khẩu quyết: tên sao tương ứng 1 (貪狼), 2 (巨門), 6 (武曲), 7 (破軍), 9 (右弼)
    ve_sao = [("貪狼", 1), ("巨門", 2), ("武曲", 6), ("破軍", 7), ("右弼", 9)]
    bang_tach: dict[str, int] = {}
    con = han
    for ten_sao, so in ve_sao:
        assert ten_sao in con, f"Thiếu tên sao {ten_sao} trong khẩu quyết"
        truoc, con = con.split(ten_sao, 1)
        for ch in truoc:
            if ch in han_sang_vi:
                bang_tach[han_sang_vi[ch]] = so
    assert len(bang_tach) == 24, f"Chỉ tách được {len(bang_tach)}/24 sơn"
    assert bang_tach == hk.THE_TINH, f"Lệch bảng THE_TINH: {bang_tach}"

