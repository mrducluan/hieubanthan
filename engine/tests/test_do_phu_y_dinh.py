# -*- coding: utf-8 -*-
"""ĐO-1 / ĐO-2 — hai script đo "tri thức chưa dùng" và "bảng độ phủ theo ý định".

Test không chạy trọn hai script (chậm, và số đổi theo KB). Test giữ cho BẢNG ÁNH XẠ trong script luôn phủ đủ nhãn thật:
thêm chủ đề câu sách / nhãn câu hỏi mới mà quên bảng → đỏ, để bảng độ phủ không âm thầm bỏ sót."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ENGINE / "scripts"))

import bang_do_phu as bdp  # noqa: E402
import tri_thuc_chua_dung as tt  # noqa: E402


def test_bang_anh_xa_tro_ve_y_dinh_co_that():
    yd = set(bdp.y_dinh())
    for bang in (bdp.LINH_VUC_Y, bdp.VIEC_TAROT_Y, bdp.CHU_DE_Y, bdp.KD_NHOM_Y):
        assert {v for v in bang.values() if v} <= yd


def test_moi_nhan_cau_hoi_deu_co_trong_bang():
    lv = set()
    for ten in ("huyenhoc_cau_hoi.jsonl", "thanso_cau_hoi.jsonl", "tarot_y_dinh_dev.jsonl", "tarot_y_dinh_holdout.jsonl"):
        lv |= {r["linh_vuc"] for r in bdp._doc_jsonl(bdp.CAU_HOI / ten) if r.get("linh_vuc")}
    assert lv <= set(bdp.LINH_VUC_Y), sorted(lv - set(bdp.LINH_VUC_Y))
    viec = {r["viec"] for ten in ("tarot_y_dinh_dev.jsonl", "tarot_y_dinh_holdout.jsonl")
            for r in bdp._doc_jsonl(bdp.CAU_HOI / ten) if r.get("viec")}
    assert viec <= set(bdp.VIEC_TAROT_Y), sorted(viec - set(bdp.VIEC_TAROT_Y))


def test_moi_chu_de_cau_sach_deu_co_trong_bang():
    dem, la = bdp.cau_sach()
    assert not la, dict(la)
    assert dem[("kinhdich", "kinh_doanh_tien")] >= 1   # khối Tăng San theo việc được đọc


def test_route_hoi_dap_nhan_dung():
    mt = bdp.mon_tong()
    assert all(mt[m]["calc"] for m in bdp.MON)
    assert mt["tuvi"]["hoi_dap"] and mt["thanso"]["hoi_dap"]
    assert not mt["chiemtinh"]["hoi_dap"] and not mt["kymon"]["hoi_dap"]


def test_anh_xa_bat_ma_khong_co_that():
    yd = {"thu": {"ten": "thử", "rieng": {"kinhdich": ["ma_khong_ton_tai_xyz"], "tuvi": [], "tuvi_cung": "Quan Lộc"}}}
    ax = bdp.anh_xa(yd)
    assert ax[("kinhdich", "thu")]["trang_thai"] == "ma_la"
    assert ax[("tuvi", "thu")]["trang_thai"] == "co"          # chỉ có cung, cung có thật
    assert ax[("tarot", "thu")]["trang_thai"] == "ngoai_so"


def test_viec_sinh_tu_o_trong():
    yd = {"a": {"ten": "A"}, "b": {"ten": "B"}}
    mt = {m: {"calc": True, "hoi_dap": m != "kymon"} for m in bdp.MON}
    o = {f"{m}|{y}": {"anh_xa": {"trang_thai": "co" if m == "tuvi" else "ngoai_so", "ma": [], "la": []},
                      "kiem_thu": 5 if (m, y) == ("tuvi", "a") else 0, "sach": 0} for m in bdp.MON for y in yd}
    v = bdp.viec(yd, mt, o, {}, [{"tep": "x.json", "mang": "tuvi"}])
    tuvi = {x["viec"]: x for x in v if x["mon"] == "tuvi"}
    assert tuvi["Không có câu kiểm thử nào cho ý định"]["y_dinh"] == ["b"]
    assert "x.json" in tuvi["Chưa có câu sách nào gắn theo việc"]["ghi_chu"]
    assert any(x["mon"] == "kymon" and "route" in x["viec"] for x in v)
    assert [x["uu_tien"] for x in v] == sorted(x["uu_tien"] for x in v)


def test_moi_sach_nguon_co_mang():
    sach = tt.doc_sach()
    assert len(sach) >= 60
    assert not [s["tep"] for s in sach if s["mang"] == "khac"]
    assert all(len(s["ten_sach"]) <= 81 for s in sach)


def test_dem_trich_khop_han_va_anh():
    sach = [s for s in tt.doc_sach() if s["ma"] in ("cung_thong_bao_giam", "thanso_cheiro_book_of_numbers_1926")]
    han_doan = sach[0]["han"][100:112] if sach[0]["han"] else ""
    en_doan = sach[1]["tu"][500:512]
    assert len(han_doan) == 12 and len(en_doan) == 12
    dem = tt.dem_trich(sach, {han_doan, "龍龍龍龍龍龍龍龍"}, [en_doan, ["x"] * 12])
    assert dem == {"cung_thong_bao_giam": 1, "thanso_cheiro_book_of_numbers_1926": 1}


def test_meta_tep_nguon_khong_tinh_la_chu_sach():
    d = {"_nguon": "黃金策黃金策黃金策", "source_id": "x", "thien": [{"van": "甲乙丙丁戊己庚辛"}]}
    assert "".join(tt._han(s) for s in tt._chuoi(d, True)) == "甲乙丙丁戊己庚辛"
    assert json.loads(json.dumps(d))   # không đổi dữ liệu vào
