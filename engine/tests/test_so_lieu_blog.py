"""CMS-13 — kho số liệu chèn vào bài viết phải khớp phép tính engine hiện tại (đổi phép tính mà quên chạy lại → đỏ)."""
import datetime
import json
import re

import pytest

from app.calc import phongthuy, tuoi_dan_gian
from scripts import so_lieu_blog as s

KHO = {m["ma"]: m for m in s.kho()["muc"]}


def test_kho_khop_engine():
    assert s.TEP.read_text(encoding="utf-8") == s.dung(), \
        "kho số liệu lệch engine — chạy: python -m scripts.hop_du_kien_blog && python -m scripts.so_lieu_blog"


def test_du_kien_nam_khop_engine():
    assert s.TEP_NAM.read_text(encoding="utf-8") == s.dung_nam(), "nam.json lệch engine — chạy: python -m scripts.so_lieu_blog"
    n = {x["nam"]: x for x in json.loads(s.TEP_NAM.read_text(encoding="utf-8"))["nam"]}
    assert (n[2027]["can"], n[2027]["chi"], n[2027]["con"], n[2027]["tet"]) == ("Đinh", "Mùi", "Dê", "2027-02-06")
    assert n[2028]["nhuan"] == 5 and len(n[2028]["thang"]) == 13
    # đối chiếu độc lập: ngày đầu tháng âm = ngày (giờ Việt Nam) của trăng non tính bằng bộ thiên văn chiêm tinh, không dùng lịch âm
    from app.calc import chiem_tinh_du_bao as cd
    non = {r["ngay"] for r in cd.tuan_trang(datetime.date(2026, 1, 1), 24) if r["loai"] == "trang_moi"}
    assert {t["tu"] for y in (2026, 2027) for t in n[y]["thang"] if t["tu"] < "2027-12-31"} <= non
    for x in n.values():
        assert all(a["den"] < b["tu"] for a, b in zip(x["thang"], x["thang"][1:]))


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
