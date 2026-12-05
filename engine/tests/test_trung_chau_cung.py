# -*- coding: utf-8 -*-
"""Kiểm định kho Trung Châu theo cung (`tuvi_trung_chau_cung.json` — phương án C, docs/YEU-CAU-NAP-SACH-CACH-DOC.md mục 3).

Bất biến:
  - Mọi mục đủ trường bắt buộc; `trang` khớp `tr. N` hoặc `tr. N–M`;
  - Không chữ Hán trong tệp (sách hiện đại còn bản quyền: chỉ tóm ý bằng lời ban biên tập);
  - Không trùng `(cung, bộ sao, chi)` và không trùng `ma`;
  - `linh_vuc` thuộc từ vựng chuẩn và giao với `LINH_VUC_CHUONG` của chương đọc cung ấy;
  - Lời `y_chinh` qua bộ kiểm giọng văn (`sach_ghi.kiem_loi`, `cum_cam`, `cum_chung_chung`), không thuật ngữ Tử Vi,
    mục sức khoẻ kèm ý đi khám;
  - Khi đủ 11 cung ngoài Mệnh: độ phủ thẻ "Tổ hợp sao" ở Công việc / Tiền bạc / Tình cảm trên 200 lá mẫu ≥ 80 %.
"""
from __future__ import annotations

import datetime as dt
import json
import random
import re
from pathlib import Path

import pytest

from app.kb import sach_ghi as sg, tuvi_doi_song_kb as kds, tuvi_phai_kb
from app.luangiai import tuvi_cach_doc as tcd
from app.luangiai import tuvi_doi_song as tv

DATA = Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
KHO = json.loads((DATA / "tuvi_trung_chau_cung.json").read_text("utf-8"))
MUC = KHO.get("tinh_he_cung") or []

HAN = re.compile(r"[㐀-鿿豈-﫿]")
TRANG_RE = re.compile(r"^tr\.\s*\d+(?:–\d+)?$")
CUNG_NGOAI_MENH = {
    "Huynh Đệ", "Phu Thê", "Tử Nữ", "Tài Bạch", "Tật Ách",
    "Thiên Di", "Nô Bộc", "Quan Lộc", "Điền Trạch", "Phúc Đức", "Phụ Mẫu",
}
LINH_VUC = {
    "cong_viec", "tien_bac", "tinh_cam", "gia_dao", "suc_khoe", "tinh_net",
    "ban_be", "nha_cua", "con_cai", "di_lai", "hoc_hanh", "giay_to",
}
HUONG = {"thuan", "trung_tinh", "can_chu_y"}
CUNG_CHUONG_NGUOC = {
    "Quan Lộc": ("su_nghiep",),
    "Tài Bạch": ("tien_bac",),
    "Phu Thê": ("tinh_cam",),
    "Tật Ách": ("suc_khoe",),
    "Thiên Di": ("quan_he",),
    "Điền Trạch": ("nha_cua",),
    "Nô Bộc": ("quan_he",),
    "Tử Nữ": ("gia_dinh",),
    "Phụ Mẫu": ("gia_dinh",),
    "Huynh Đệ": ("gia_dinh",),
    "Phúc Đức": ("tong_quan",),
}
CAM, CUM = kds.cum_cam(), kds.cum_chung_chung()


def _kiem_loi(y: str) -> list[str]:
    loi = sg.kiem_nl1(y) + kds.tim_cum_cam(y, CAM) + kds.tim_cum_cam(y, CUM)
    for c in ("bạn sẽ", "sẽ bị", "sẽ mắc", "sẽ ly hôn", "sẽ phá sản"):
        if c in y.lower():
            loi.append(c)
    if re.search(r"\d+\s*tuổi", y):
        loi.append("số tuổi")
    return loi


def test_cap_tep_khong_chu_han_va_ghi_ro_tom_y():
    raw = (DATA / "tuvi_trung_chau_cung.json").read_text("utf-8")
    assert not HAN.search(raw), HAN.findall(raw)[:5]
    assert KHO["tom_y"] is True and KHO["can_doi_chieu"] is True
    assert KHO["source_id"] == "tuvi_trung_chau_cung" and KHO["school_id"] == "trung_chau"
    assert KHO["sach_goc"]["tac_gia"] == "Vương Đình Chi"


def test_moi_muc_du_truong_dung_khuon_va_giong_van():
    ma_da_co = set()
    to_hop_da_co = set()
    for m in MUC:
        assert m["ma"] and m["ma"] not in ma_da_co, m.get("ma")
        ma_da_co.add(m["ma"])
        assert m["cung"] in CUNG_NGOAI_MENH, m
        assert 1 <= len(m["chinh_tinh"]) <= 2 and set(m["chinh_tinh"]) <= set(tuvi_phai_kb._SAO_VI_HAN), m["ma"]
        assert 1 <= len(m["cung_chi"]) <= 2, m["ma"]
        for chi in m["cung_chi"]:
            khoa = (m["cung"], tuple(sorted(m["chinh_tinh"])), chi)
            assert khoa not in to_hop_da_co, f"trùng {khoa}"
            to_hop_da_co.add(khoa)
            tra = tuvi_phai_kb.tra_trung_chau_cung(m["cung"], m["chinh_tinh"], chi)
            assert tra and tra["ma"] == m["ma"]
        assert m["ten"] and TRANG_RE.match(m["trang"] or ""), (m["ma"], m.get("trang"))
        assert m["huong"] in HUONG, m["ma"]
        lv = set(m["linh_vuc"] or [])
        assert lv and lv <= LINH_VUC, (m["ma"], lv)
        for ch in CUNG_CHUONG_NGUOC[m["cung"]]:
            assert lv & tcd.LINH_VUC_CHUONG[ch], f"{m['ma']}: {lv} không khớp {ch}"
        y = m["y_chinh"]
        assert 40 <= len(y) <= 340 and not HAN.search(y), m["ma"]
        assert not _kiem_loi(y), (m["ma"], _kiem_loi(y))
        if m["huong"] == "can_chu_y":
            assert re.search(r"(?<![\wÀ-ỹ])[Nn]ên(?![\wÀ-ỹ])", y), m["ma"]
        if m["cung"] == "Tật Ách" or "suc_khoe" in lv:
            assert re.search(r"khám", y, re.I), m["ma"]


def test_do_phu_200_la_mau_khi_du_11_cung():
    cung_da_nap = {m["cung"] for m in MUC}
    if cung_da_nap < CUNG_NGOAI_MENH:
        pytest.skip(f"đang nạp từng cung ({len(cung_da_nap)}/11 cung)")
    r = random.Random(20261130)
    ngay_xem = dt.date(2026, 11, 30)
    mau = [{"ngay": dt.date(1950, 1, 1) + dt.timedelta(days=r.randrange(22000)),
            "ti": r.randrange(12), "gioi_tinh": r.choice(["nam", "nu"])} for _ in range(200)]
    dem = {"su_nghiep": 0, "tien_bac": 0, "tinh_cam": 0}
    for sinh in mau:
        bc = tv.lap(sinh, ngay_xem)
        for ch in dem:
            c = next(x for x in bc["chuong"] if x["ma"] == ch)
            if any(t["phai"] == "to_hop" for t in (c.get("cach_doc") or {}).get("the", [])):
                dem[ch] += 1
    for ch, so in dem.items():
        assert so >= 160, f"chương {ch} chỉ đạt {so}/200 (< 80%)"


def test_cung_vo_chinh_dieu_muon_sao_doi_dien():
    """Trung Châu phái (借星安宮): cung trống chính tinh mượn sao cung đối diện, ghi rõ '(mượn sao cung đối diện)'."""
    ls_gia = {"cung": [
        {"ten": "Điền Trạch", "chi": "Tý", "chinh_tinh": []},
        {"ten": "Tử Nữ", "chi": "Ngọ", "chinh_tinh": [{"ten": "Tử Vi"}]},
    ]}
    th = tcd.the_to_hop("nha_cua", ls_gia)
    assert th is not None
    assert th["muon_sao"] is True
    assert "(mượn sao cung đối diện)" in th["tieu_de"]
    assert th["ma_mau"].endswith(".muon")

