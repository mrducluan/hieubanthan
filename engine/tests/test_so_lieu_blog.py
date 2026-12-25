"""CMS-13 — kho số liệu chèn vào bài viết phải khớp phép tính engine hiện tại (đổi phép tính mà quên chạy lại → đỏ)."""
import json
import re

import pytest

from app.calc import phongthuy, tuoi_dan_gian
from scripts import so_lieu_blog as s

KHO = {m["ma"]: m for m in s.kho()["muc"]}


def test_kho_khop_engine():
    assert s.TEP.read_text(encoding="utf-8") == s.dung(), \
        "kho số liệu lệch engine — chạy: python -m scripts.hop_du_kien_blog && python -m scripts.so_lieu_blog"


@pytest.mark.parametrize("ma", sorted(KHO))
def test_moi_muc_du_hai_ngon_ngu(ma):
    m = KHO[ma]
    vi, en = m["vi"], m["en"]
    assert len(vi["dong"]) == len(en["dong"]) and len(vi["dau"]) == len(en["dau"])
    assert m["link"].startswith("/") and m["link_en"].startswith("/en/") and len(m["tu_khoa"]) >= 3
    assert not re.search(r"[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]", json.dumps(en, ensure_ascii=False).lower()), ma
    # câu trả lời tự đứng được khi trích: có con số, không quá dài
    for x in (vi, en):
        assert re.search(r"\d", x["cau"]) and 40 <= len(x["cau"]) <= 330, (ma, len(x["cau"]))
    # không lộ tên nội bộ (BM-1), không phán
    assert not re.search(r"engine|iztro|vsop|hồ ngọc đức|chắc chắn|sẽ bị|đại kỵ", json.dumps(m, ensure_ascii=False).lower()), ma


def test_so_kiem_tay():
    assert KHO["vo-chinh-dieu"]["vi"]["so"] == "16,4%" and KHO["vo-chinh-dieu"]["en"]["so"] == "16.4%"
    assert KHO["tet-10-nam"]["vi"]["dong"][3][2] == "2/2/2030"          # Tết Việt Nam 2030 (Trung Quốc 3/2)
    # hợp tuổi: mỗi con giáp có 2 con tam hợp + 1 con lục hợp trên 12
    assert KHO["con-giap-hop-xung"]["vi"]["so"] == "25%"
    assert tuoi_dan_gian.quan_he_chi("Tý", "Ngọ") == "xung"
    assert phongthuy.du_nien(phongthuy.menh_quai(1992, "nam")["quai"], "Tây")["cat"]
    k = KHO["khuyet-hanh"]["vi"]
    pt = [float(r[2].replace("%", "").replace(",", ".")) for r in k["dong"] if "dưới" not in r[2]]
    assert abs(sum(pt) - 100) < 0.3 and abs(100 - pt[0] - float(k["so"][:-1].replace(",", "."))) < 0.15
