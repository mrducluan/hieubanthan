# -*- coding: utf-8 -*-
"""TS-TEN — sáu chỉ số theo tên còn thiếu: phép tính khớp đáp án tính tay; KB đủ mục, đúng giọng; luận giải chỉ ghép KB."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.calc import thanso, thanso_chi_so_ten as cst, thanso_mo_rong as mr
from app.luangiai import thanso as lt

GOC = Path(__file__).parents[1]
G = json.loads((GOC / "fixtures" / "golden" / "thanso_chi_so_ten.json").read_text(encoding="utf-8"))["cac_ca"]
KB = json.loads((GOC / "app" / "kb" / "data" / "thanso_chi_so_ten.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("c", G, ids=[c["ten_ca"] for c in G])
def test_khop_dap_an_tinh_tay(c):
    r = cst.chi_so_ten(c["ho_ten"], c["ngay"], c["thang"], c["nam"], c["quy_uoc"])
    assert {str(k): v for k, v in r["bang_cuong_do"].items()} == c["dem"]
    for k in ("dam_me_an", "can_bang", "tu_duy", "tiem_thuc", "cau_noi_dd_sm", "cau_noi_lh_nc"):
        assert r[k] == c[k], (c["ten_ca"], k, r[k])


@pytest.mark.parametrize("c", G, ids=[c["ten_ca"] for c in G])
def test_mot_bo_tinh_voi_bai_hoc_nghiep_va_cot_loi(c):
    """Bảng cường độ và bài học nghiệp là hai mặt của cùng một phép đếm; bốn số cốt lõi lấy đúng chi_so_xac_dinh."""
    r = cst.chi_so_ten(c["ho_ten"], c["ngay"], c["thang"], c["nam"], c["quy_uoc"])
    vang = [s for s in range(1, 10) if s not in r["bang_cuong_do"]]
    assert vang == mr.bai_hoc_nghiep(c["ho_ten"])
    assert r["cot_loi"] == thanso.chi_so_xac_dinh(c["ho_ten"], c["ngay"], c["thang"], c["nam"], c["quy_uoc"])


def test_tat_dinh():
    a = cst.chi_so_ten("Lê Thị Hồng Nhung", 7, 8, 1993)
    assert a == cst.chi_so_ten("Lê Thị Hồng Nhung", 7, 8, 1993)


CAM = [r"bạn sẽ", r"chắc chắn", r"định mệnh", r"số phận", r"không thể tránh", r"bẩm sinh", r"vốn dĩ", r"lời nguyền",
       r"xui", r"tai hoạ", r"chết", r"phá sản", r"hành trình", r"chìa khoá", r"tâm hồn", r"không chỉ", r"vũ trụ", r"kiến tạo",
       r"lan toả", r"toả sáng", r"đánh thức"]


def _chuoi(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from _chuoi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _chuoi(v)


def test_kb_co_nguon_va_trang_thai_da_duyet():
    assert KB["source_id"] and KB["school_id"] and KB["source"]["id"] == KB["source_id"]
    assert KB["trang_thai"] == "da_duyet" and KB["_trang_thai"] == "bien_tap"


def test_kb_du_moi_gia_tri_tinh_ra():
    so19 = {str(i) for i in range(1, 10)}
    for k in ("dam_me_an", "can_bang", "tiem_thuc"):
        assert set(KB[k]) == so19, k
    assert set(KB["tu_duy"]) == so19 | {"11", "22"}
    assert set(KB["cau_noi"]) == {str(i) for i in range(0, 9)}
    for k in ("dam_me_an", "can_bang", "tu_duy", "tiem_thuc"):
        for so, m in KB[k].items():
            for f in ("xu_huong", "mat_toi", "goi_y"):
                assert len(m[f].strip()) >= 15, (k, so, f)
    for so, m in KB["cau_noi"].items():
        assert len(m["y_nghia"]) >= 15 and len(m["goi_y"]) >= 15, so


def test_kb_giong_tham_khao_va_khong_cum_cam():
    vi = [(c, s[:60]) for s in _chuoi(KB) for c in CAM if re.search(c, s.lower())]
    assert not vi, vi
    for k in ("dam_me_an", "tu_duy"):
        for so, m in KB[k].items():
            assert re.search(r"thường|được mô tả", m["xu_huong"]), (k, so)


def test_kb_khong_so_la():
    """Lời không mang con số ngoài số nhỏ chỉ thời lượng/số bước (chặn số liệu bịa)."""
    for s in _chuoi({k: KB[k] for k in ("dam_me_an", "can_bang", "tu_duy", "tiem_thuc", "cau_noi")}):
        for n in re.findall(r"\d+", s):
            assert int(n) in {1, 2, 3, 4, 10, 15, 20, 30}, (n, s)


@pytest.mark.parametrize("c", G, ids=[c["ten_ca"] for c in G])
def test_luan_giai_ghep_dung_kb(c):
    r = lt.luan_giai([c["ho_ten"]], c["ngay"], c["thang"], c["nam"], c["quy_uoc"])
    t = r["chi_so_ten"]
    assert t["can_bang"]["so"] == c["can_bang"] and t["can_bang"]["nghia"] == KB["can_bang"][str(c["can_bang"])]
    assert t["tu_duy"]["nghia"] == KB["tu_duy"][str(c["tu_duy"])]
    assert t["tiem_thuc"]["nghia"] == KB["tiem_thuc"][str(c["tiem_thuc"])]
    assert [x["so"] for x in t["cau_noi"]] == [c["cau_noi_dd_sm"], c["cau_noi_lh_nc"]]
    assert sum(x["lan"] for x in t["bang_cuong_do"]) == len([ch for ch in thanso.bo_dau(c["ho_ten"]) if ch.isalpha()])
    if len(c["dam_me_an"]) > 2:
        assert t["dam_me_an"]["nghia"] == [] and "rải đều" in t["dam_me_an"]["ghi_chu"]
    else:
        assert [x["so"] for x in t["dam_me_an"]["nghia"]] == c["dam_me_an"]


def test_dam_me_trung_goc_cot_loi_co_cau_ghep():
    # Nguyễn Văn An: đam mê ẩn 5; không số cốt lõi nào gốc 5 → không câu ghép. Hoàng Yến: 5 = Nhân cách 5.
    a = lt.luan_chi_so_ten("Nguyễn Văn An", 24, 10, 1988, "tung_phan")
    assert a["dam_me_an"]["ghi_chu"] == ""
    b = lt.luan_chi_so_ten("Hoàng Yến", 22, 2, 2002, "tung_phan")
    assert "Nhân cách" in b["dam_me_an"]["ghi_chu"]


def test_ban_anh_cung_khung_va_khong_chu_viet():
    """Bản Anh: cùng con số như bản Việt, lời từ bản phủ en/ — không lọt chữ có dấu tiếng Việt."""
    with ngon_ngu.dung("en"):
        en = lt.luan_chi_so_ten("Nguyen Van An", 24, 10, 1988, "tung_phan")
    vi = lt.luan_chi_so_ten("Nguyen Van An", 24, 10, 1988, "tung_phan")
    for k in ("can_bang", "tu_duy", "tiem_thuc"):
        assert en[k]["so"] == vi[k]["so"]
    chu = " ".join(_chuoi({k: v for k, v in en.items() if k != "ten_goi"}))
    assert not re.search(r"[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]", chu.lower()), chu[:300]


# ------------------------------------------------------------------ hỏi đáp
def _hoi(cau):
    import datetime as dt
    from app.luangiai import hoi
    nguoi = {"ho_ten": ["Hoàng Yến"], "ngay": 22, "thang": 2, "nam": 2002, "quy_uoc": "tung_phan"}
    pl = hoi.phan_loai(cau)
    return pl, hoi.goi_bang_chung(pl, nguoi, None, dt.date(2026, 12, 4))


@pytest.mark.parametrize("cau,khoi,so", [
    ("Đam mê ẩn của tôi là số mấy?", "dam_me_an", 5),
    ("Tư duy lý trí của tôi thế nào?", "tu_duy", 3),
    ("Chỉ số tiềm thức của tôi nói gì?", "tiem_thuc", 5),
    ("Số cân bằng của tôi là gì?", "can_bang", 6),
    ("Số cầu nối của tôi là gì?", "cau_noi", 7),
])
def test_hoi_so_cua_chinh_minh_dung_dau(cau, khoi, so):
    _, g = _hoi(cau)
    m = g["muc"][0]
    assert m["loai"] == "chi_so_ten" and m["khoi"] == khoi and m["so"] == so
    assert so in g["so_trong_goi"]


def test_hoi_kien_thuc_tra_giai_thich():
    pl, g = _hoi("Số cân bằng tính thế nào?")
    assert pl["linh_vuc"] == "ky_thuat" and [m.get("ma") for m in g["muc"]] == ["chi_so_ten_them"]


def test_cau_doi_thuong_khong_bi_bat():
    """"cân bằng" / "câu nói" đời thường không kéo mục chỉ số phụ vào."""
    for cau in ("Làm sao cân bằng giữa công việc và gia đình?", "Câu nói nào hợp với số của tôi?"):
        _, g = _hoi(cau)
        assert not any(m.get("loai") == "chi_so_ten" for m in g["muc"]), cau


def test_tu_duy_dung_ten_thuong_goi_khi_khai():
    """Tên thường gọi người dùng khai thắng tiếng cuối (tên kép "Ngọc Ánh"); không khai → tiếng cuối."""
    from app.calc import thanso, thanso_chi_so_ten as cst
    assert cst.ten_goi("Nguyễn Ngọc Ánh") == "Ánh"
    assert cst.ten_goi("Nguyễn Ngọc Ánh", "Ngọc Ánh") == "Ngọc Ánh"
    assert cst.ten_goi("Nguyễn Ngọc Ánh", "  ") == "Ánh"
    tg = thanso.gia_tri_xac_dinh("Ngọc Ánh", "su_menh", giu_master=False)
    assert cst.tu_duy_ly_tri("Nguyễn Ngọc Ánh", 5, "Ngọc Ánh") == thanso.rut_gon(tg + 5, giu_master=True)
    cs = cst.chi_so_ten("Nguyễn Ngọc Ánh", 5, 6, 1990, ten_khai="Ngọc Ánh")
    assert cs["ten_goi"] == "Ngọc Ánh" and cs["ten_goi_khai"] is True


def test_luan_giai_lay_bien_the_thu_hai_lam_ten_goi():
    from app.luangiai import thanso as lg
    bc = lg.luan_giai(["Nguyễn Ngọc Ánh", "Ngọc Ánh"], 5, 6, 1990)
    td = bc["chi_so_ten"]["tu_duy"]
    assert td["theo_ten_khai"] is True and "bạn khai" in td["ghi_chu"]
    assert td["so"] == lg.cst.tu_duy_ly_tri("Nguyễn Ngọc Ánh", 5, "Ngọc Ánh")
    td1 = lg.luan_giai(["Nguyễn Ngọc Ánh"], 5, 6, 1990)["chi_so_ten"]["tu_duy"]
    assert td1["theo_ten_khai"] is False and "tiếng cuối" in td1["ghi_chu"]
    assert td1["so"] == lg.cst.tu_duy_ly_tri("Nguyễn Ngọc Ánh", 5)


def test_ten_goi_khong_doi_theo_ngon_ngu():
    from app import ngon_ngu as nn
    from app.luangiai import thanso as lg
    assert lg._ten_goi_khai(["Nguyen Ngoc Anh"]) is None
    assert lg._ten_goi_khai(["John Smith", "Johnny"]) == "Johnny"
    vi = lg.luan_giai(["John Smith"], 5, 6, 1990)["chi_so_ten"]["tu_duy"]["so"]
    with nn.dung("en"):
        assert lg.luan_giai(["John Smith"], 5, 6, 1990)["chi_so_ten"]["tu_duy"]["so"] == vi


def test_hoi_dap_tinh_tu_duy_theo_ten_thuong_goi_nhu_bai_doc():
    """Hỏi đáp và bài đọc phải ra cùng một số Tư duy lý trí khi hồ sơ có tên thường gọi."""
    import datetime as _dt
    from app.luangiai import hoi
    from app.luangiai.thanso import luan_chi_so_ten
    nguoi = {"ho_ten": ["Nguyễn Văn An", "Bin"], "ngay": 24, "thang": 10, "nam": 1988}
    cs = hoi._chi_so_nguoi(nguoi, _dt.date(2026, 12, 5))
    bd = luan_chi_so_ten("Nguyễn Văn An", 24, 10, 1988, "tong_het", "Bin")
    assert cs["chi_so_ten"]["tu_duy"] == bd["tu_duy"]["so"]
    assert cs["chi_so_ten"]["ten_goi_khai"] is True
