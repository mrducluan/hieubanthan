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


def test_van_han_dong_nam_phai_ba_kich_ban_va_song_ngu():
    """Kiểm định lớp Vận Hạn động Nam Phái (tr. 249–250): Đại hạn cứu Tiểu hạn, Tiểu hạn sáng trên Đại hạn chậm, cùng chậm."""
    ls_gia = {"cung": [{"ten": "Phúc Đức", "chi": "Thìn", "chinh_tinh": [], "phu_tinh": ["Thiên Khôi"]}]
              + [{"ten": f"C{i}", "chi": "Tý", "chinh_tinh": [], "phu_tinh": []} for i in range(11)]}
    for muc_dh, muc_nam, tu_khoa in (
        ("thuan", "can_chu_dong", "cứu giải"),
        ("can_chu_dong", "thuan", "vừa sức"),
        ("can_chu_dong", "can_chu_dong", "nhịp chậm"),
    ):
        tgb = [{"hien_tai": True, "muc": muc_dh}]
        dong = [{"nam": 2026, "muc": muc_nam}]
        res = tvtb.tuvi_dong(ls_gia, gioi_han=1, tgb=tgb, dong=dong)
        assert "van_han" in res and tu_khoa in res["van_han"][0] and "tr. 249–250" in res["van_han"][0]
        assert not tim_cum_cam(res["van_han"][0], kh.cum_cam_chung())
        with ngon_ngu.dung("en"):
            res_en = tvtb.tuvi_dong(ls_gia, gioi_han=1, tgb=tgb, dong=dong)
            assert "van_han" in res_en and res_en["van_han"][0].startswith(tb_kb.NHAN_TAN_BIEN_EN)
            assert not VIET.search(res_en["van_han"][0])


def test_doi_chieu_dong_thuan_tuvi_battu_bon_trang_thai_va_thoi_gian_toi():
    """Kiểm định tầng Đối Chiếu Đồng Thuận Tử Vi ↔ Bát Tự (Cross-System Confidence) 4 trạng thái & tích hợp thoi_gian_toi."""
    from app.luangiai import dong_thuan_tuvi_battu as dt_tb
    from app.luangiai import thoi_gian_toi as tgt

    def _bc(muc: str) -> dict:
        return {"chuong": [{"ma": "van_han", "dong_nam": [{"nam": 2026, "muc": muc}], "can_cu": []}]}

    for m_tv, m_bt, tt in (
        ("thuan", "thuan", "cung_thuan"),
        ("can_chu_dong", "can_chu_dong", "cung_than_trong"),
        ("thuan", "can_chu_dong", "lech_nhip"),
        ("can_bang", "thuan", "can_bang"),
    ):
        kq = dt_tb.doi_chieu_nam(_bc(m_tv), _bc(m_bt), 2026)
        assert kq and kq["trang_thai"] == tt
        assert kq["dong"].startswith(dt_tb.NHAN_VI)
        assert not tim_cum_cam(kq["dong"], kh.cum_cam_chung())
        with ngon_ngu.dung("en"):
            kq_en = dt_tb.doi_chieu_nam(_bc(m_tv), _bc(m_bt), 2026)
            assert kq_en and kq_en["trang_thai"] == tt
            assert kq_en["dong"].startswith(dt_tb.NHAN_EN) and not VIET.search(kq_en["dong"])

    assert dt_tb.doi_chieu_nam(_bc("thuan"), None, 2026) is None

    # Tích hợp thật qua thoi_gian_toi.lap (có giờ sinh → phải xuất hiện dòng đối chiếu trong chương 3 "nam")
    tv_s = {"ngay": dt.date(1990, 5, 15), "ti": 4, "gioi_tinh": "nam"}
    bt_s = {"lich": dt.datetime(1990, 5, 15, 8, 0), "gioi_tinh": "nam"}
    bc_tgt = tgt.lap(dt.date(1990, 5, 15), NGAY_XEM, nam=2026, gioi_tinh="nam", tv_sinh=tv_s, bt_sinh=bt_s)
    c3 = next(c for c in bc_tgt["chuong"] if c["ma"] == "nam")
    assert any(x.startswith(dt_tb.NHAN_VI) for x in c3["can_cu"])
    with ngon_ngu.dung("en"):
        bc_en = tgt.lap(dt.date(1990, 5, 15), NGAY_XEM, nam=2026, gioi_tinh="nam", tv_sinh=tv_s, bt_sinh=bt_s)
        c3_en = next(c for c in bc_en["chuong"] if c["ma"] == "nam")
        dong_en = [x for x in c3_en["can_cu"] if x.startswith(dt_tb.NHAN_EN)]
        assert len(dong_en) == 1 and not VIET.search(dong_en[0])

