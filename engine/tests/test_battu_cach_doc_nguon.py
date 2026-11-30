# -*- coding: utf-8 -*-
"""Kiểm định Việc C — câu nguyên văn & nghĩa Việt cho 3 thẻ "Các cách đọc" Bát tự (docs/YEU-CAU-NAP-SACH-CACH-DOC.md mục 5).

  - C1: `battu_kb.json` → `cach_cuc_tbct.cach.<mã>.trich` khớp thiên tương ứng trong `tu_binh_chan_thuyen.json`;
  - C2: `battu_kb.json` → `co_van_phu_uc.<manh|yeu|can_bang>` khớp `trich_thien_tuy.json` («衰旺», «中和»);
  - C3: `battu_dieu_hau.json` → `y.<can>.<chi>` đủ 120 ô, bám đúng thứ tự can điều hậu từng ô, không chữ Hán, sạch giọng văn.
"""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

from app.kb import battu_doi_song_kb, battu_kb, sach_ghi as sg
from app.kb.sach_ghi import chuan as _c
from app.luangiai import battu_doi_song as bt

GOC = Path(__file__).resolve().parents[1]
doc = lambda p: json.loads((GOC / p).read_text("utf-8"))
HAN = re.compile(r"[㐀-鿿豈-﫿]")

# C1: mã cách → từ khoá tên thiên đúng trong Tử Bình Chân Thuyên
_THIEN_TBCT = {
    "chinh_quan": "正官",
    "that_sat": "偏官",
    "chinh_tai": "财",
    "thien_tai": "财",
    "chinh_an": "印绶",
    "thien_an": "印绶",
    "thuc_than": "食神",
    "thuong_quan": "伤官",
    "kien_loc": "建禄月劫",
    "nguyet_kiep": "建禄月劫",
    "duong_nhan": "阳刃",
}


def _kiem_nghia_viet(y: str) -> list[str]:
    cum_cam = [c.lower() for c in battu_doi_song_kb.cum_cam()]
    loi = list(sg.kiem_loi(y))
    if HAN.search(y):
        loi.append("chữ Hán")
    yl = y.lower()
    loi += [f"cum_cam:{c}" for c in cum_cam if c in yl]
    return loi


def test_cach_cuc_tbct_trich_khop_kho_nguon():
    kb = doc("app/kb/data/battu_kb.json")["cach_cuc_tbct"]["cach"]
    thien = doc("fixtures/nguon/tu_binh_chan_thuyen.json")["thien"]
    assert set(kb) == set(_THIEN_TBCT)
    cau_da_dung = set()
    for ma, m in kb.items():
        ds = m.get("trich") or []
        assert ds and all(x.get("han") and x.get("y") for x in ds), ma
        tu_khoa = _THIEN_TBCT[ma]
        van_thien = "".join(_c(t["van"]) for t in thien if tu_khoa in t["ten"])
        assert van_thien, (ma, tu_khoa)
        for x in ds:
            ch = _c(x["han"])
            assert len(ch) >= 8 and ch in van_thien, (ma, x["han"])
            assert ch not in cau_da_dung, f"trùng câu giữa hai cách: {ma}"
            cau_da_dung.add(ch)
            assert not _kiem_nghia_viet(x["y"]), (ma, _kiem_nghia_viet(x["y"]))


def test_co_van_phu_uc_khop_trich_thien_tuy():
    pu = doc("app/kb/data/battu_kb.json")["co_van_phu_uc"]
    ttt = doc("fixtures/nguon/trich_thien_tuy.json")
    # Tìm văn bản thiên Suy Vượng & Trung Hoà trong kho nguồn Trích Thiên Tủy
    van = _c(json.dumps(ttt, ensure_ascii=False))
    assert set(pu) == {"manh", "yeu", "can_bang"}
    for muc, m in pu.items():
        ch = _c(m["han"])
        assert len(ch) >= 5 and ch in van, (muc, m["han"])
        assert not _kiem_nghia_viet(m["y"]), (muc, _kiem_nghia_viet(m["y"]))


def test_dieu_hau_du_120_o_nghia_viet():
    dh = doc("app/kb/data/battu_dieu_hau.json")
    bang, nghia = dh["bang"], dh["y"]
    assert set(nghia) == set(bang)
    dem = 0
    for can, hang in bang.items():
        assert set(nghia[can]) == set(hang), can
        for chi, ds_can in hang.items():
            y = nghia[can][chi]
            dem += 1
            assert 45 <= len(y) <= 340, (can, chi, len(y))
            assert not _kiem_nghia_viet(y), (can, chi, _kiem_nghia_viet(y))
            vt = [y.find(f"{c} (") for c in ds_can]
            assert all(v >= 0 for v in vt) and vt == sorted(vt), (can, chi, ds_can, y)
            tra = battu_kb.dieu_hau(can, chi)
            assert tra and tra["y"] == y
    assert dem == 120


def test_ba_the_battu_deu_hien_trich_va_nghia_viet():
    bc = bt.lap({"lich": dt.datetime(1990, 3, 15, 9, 30), "gioi_tinh": "nu"}, dt.date(2026, 11, 30))
    the = {t["phai"]: t for t in next(c for c in bc["chuong"] if c["ma"] == "ngu_hanh")["cach_doc"]["the"]}
    assert the["can_suc"]["trich"]["sach"] == "Trích Thiên Tủy" and the["can_suc"]["trich"]["y"]
    assert the["thang_sinh"]["trich"]["sach"] == "Tử Bình Chân Thuyên" and the["thang_sinh"]["trich"]["y"]
    assert the["theo_mua"]["trich"]["sach"] == "Cùng Thông Bảo Giám" and the["theo_mua"]["trich"]["y"]
