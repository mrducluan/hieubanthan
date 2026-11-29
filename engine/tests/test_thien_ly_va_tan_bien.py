# -*- coding: utf-8 -*-
"""QC — Nâng hạng *Thiên Lý Mệnh Cảo* (10 quy tắc có số trang thật, mức `luat_tom_y`) & *Tử Vi Đẩu Số Tân Biên*
(Thái Thứ Lang 1956, 8 quy tắc Nam Phái mức `luat_tom_y`, bất biến mức/hộp/ma_mau, song ngữ VI ↔ EN sạch)."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from app import ngon_ngu
from app.kb import do_tin
from app.kb import tuvi_tan_bien_kb as tb_kb
from app.kb.tuvi_doi_song_kb import tim_cum_cam
from app.luangiai import doi_song_khuon as kh
from app.luangiai import tu_van_thien_ly as tvtl
from app.luangiai import tuvi_doi_song as tvd
from app.luangiai import tuvi_tan_bien as tvtb

NGAY_XEM = dt.date(2026, 11, 29)
HAN = re.compile(r"[㐀-鿿]")
VIET = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]", re.I)
TRANG = re.compile(r"\btr\.\s*\d")
DATA = Path(__file__).parent.parent / "app" / "kb" / "data"


def _bo_can_cu(bc: dict) -> dict:
    return {**bc, "chuong": [{k: v for k, v in c.items() if k != "can_cu"} for c in bc["chuong"]]}


def _ma_mau(bc: dict) -> list[str]:
    return [h.get("ma_mau") for c in bc["chuong"] for h in c["hop"]] + [h.get("ma_mau") for h in bc["cot_loi"]]


def test_thien_ly_menh_cao_nang_luat_tom_y_du_10_quy_tac():
    assert do_tin.muc("battu_thien_ly_menh_cao.json") == "luat_tom_y"
    data = json.loads((DATA / "battu_thien_ly_menh_cao.json").read_text("utf-8"))
    rules = data["quy_tac_thap_than_va_cach_cuc"]
    assert len(rules) == 10
    cum_cam = kh.cum_cam_chung()
    for ma, r in rules.items():
        sg = r["sach_ghi"]
        assert TRANG.search(sg.get("trang", "")) and TRANG.search(sg.get("nguon", "")), ma
        for f in ("mat_tich_cuc", "mat_tieu_cuc_can_chu_y", "nghia_doi_thuong"):
            assert not tim_cum_cam(r[f], cum_cam), (ma, f)
    # Kiểm 4 cách cục mới mở rộng hoạt động tốt
    for ma_c, ten_c, ch in (
        ("chinh_quan", "Chính Quan cách", "su_nghiep"),
        ("thuong_quan", "Thương Quan cách", "su_nghiep"),
        ("chinh_tai", "Chính Tài cách", "tien_bac"),
        ("kien_loc", "Kiến Lộc cách", "tong_quan"),
    ):
        d = tvtl.battu_dong({"cach_2": {"ma": ma_c, "ten": ten_c}, "than": "manh", "ngoai_cach": None})
        assert ch in d and d[ch][0].startswith(tvtl.NHAN_THIEN_LY)
        with ngon_ngu.dung("en"):
            d_en = tvtl.battu_dong({"cach_2": {"ma": ma_c, "ten": ten_c}, "than": "manh", "ngoai_cach": None})
            assert ch in d_en and d_en[ch][0].startswith(tvtl.NHAN_THIEN_LY_EN) and not VIET.search(d_en[ch][0])


def test_tuvi_tan_bien_nam_phai_cau_truc_luat_tom_y():
    assert do_tin.muc("tuvi_tan_bien_nam_phai.json") == "luat_tom_y"
    raw = (DATA / "tuvi_tan_bien_nam_phai.json").read_text("utf-8")
    assert not HAN.search(raw)
    data = json.loads(raw)
    rules = data["quy_tac_nam_phai"]
    assert len(rules) == 8
    cum_cam = kh.cum_cam_chung()
    for ma, r in rules.items():
        assert not VIET.search(r["ten_en"]) and not HAN.search(r["ten_en"]), ma
        sg = r["sach_ghi"]
        assert TRANG.search(sg.get("trang", "")) and TRANG.search(sg.get("nguon", "")), ma
        for f in ("mat_tich_cuc", "mat_tieu_cuc_can_chu_y", "nghia_doi_thuong"):
            assert not tim_cum_cam(r[f], cum_cam), (ma, f)
    assert tb_kb.meta()["so_quy_tac"] == 8


def test_tuvi_tan_bien_tich_hop_khong_doi_ma_mau_va_song_ngu():
    sinh_list = [
        {"ngay": dt.date(1990, 5, 15), "ti": 3, "gioi_tinh": "nam"},
        {"ngay": dt.date(1984, 2, 9), "ti": 0, "gioi_tinh": "nam"},
        {"ngay": dt.date(1975, 11, 30), "ti": 9, "gioi_tinh": "nu"},
        {"ngay": dt.date(2001, 8, 3), "ti": 6, "gioi_tinh": "nam"},
        {"ngay": dt.date(1988, 10, 24), "ti": 5, "gioi_tinh": "nu"},
    ]
    co_dong = 0
    for s in sinh_list:
        co = tvd.lap(s, NGAY_XEM, tan_bien=True)
        khong = tvd.lap(s, NGAY_XEM, tan_bien=False)
        assert _bo_can_cu(co) == _bo_can_cu(khong)
        assert _ma_mau(co) == _ma_mau(khong)
        diff = [x for a, b in zip(co["chuong"], khong["chuong"]) for x in a["can_cu"] if x not in b["can_cu"]]
        assert len(diff) <= 1
        for d in diff:
            assert d.startswith(tb_kb.NHAN_TAN_BIEN) and not HAN.search(d)
        co_dong += bool(diff)
        assert not kh.kiem_giong_van(co, mo_dun="tuvi")
        with ngon_ngu.dung("en"):
            en = tvd.lap(s, NGAY_XEM, tan_bien=True)
            en0 = tvd.lap(s, NGAY_XEM, tan_bien=False)
            for a, b, b0 in zip(co["chuong"], en["chuong"], en0["chuong"]):
                assert len(a["can_cu"]) == len(b["can_cu"])
                for x in [u for u in b["can_cu"] if u not in b0["can_cu"]]:
                    assert x.startswith(tb_kb.NHAN_TAN_BIEN_EN) and not VIET.search(x)
    assert co_dong >= 3
