# -*- coding: utf-8 -*-
"""Đính chính chữ chép lệch của kho nguồn Cổ Kim Đồ Thư (`scripts/nap_co_kim_do_thu.py::DINH_CHINH`).

Quy ước kho nguồn: sửa chữ ở SCRIPT NẠP (bảng có căn cứ), không sửa tay tệp JSON — chạy lại script không mất chữ đã sửa.
Test khoá: tệp kho ghi đúng bảng của script, mỗi chỗ đã thay (chữ bản gõ không còn trong thiên),
và căn cứ "câu song song cùng sách" là có thật ngoài chính chỗ đã sửa."""
from __future__ import annotations

import json
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "scripts"))

import nap_co_kim_do_thu as nap  # noqa: E402


def _kho(ma: str) -> dict:
    return json.loads((GOC / "fixtures" / "nguon" / f"{ma}.json").read_text(encoding="utf-8"))


def test_kho_ghi_dung_bang_dinh_chinh_cua_script():
    theo_sach: dict[str, list] = {}
    for sach, so, cu, moi, can_cu in nap.DINH_CHINH:
        theo_sach.setdefault(sach, []).append({"thien": so, "ban_go": cu, "dung": moi, "can_cu": can_cu})
    for sach, ds in theo_sach.items():
        kho = _kho(sach)
        assert kho["dinh_chinh"] == ds
        assert kho["can_doi_chieu"] is True                 # căn cứ nội tại, chưa so bản chụp
        for dc in ds:
            van = next(t["van"] for t in kho["thien"] if t["so"] == dc["thien"])
            assert dc["ban_go"] not in van and dc["dung"] in van, dc


def test_can_cu_song_song_co_that_ngoai_cho_da_sua():
    kho = _kho("duong_trach_thap_thu")
    van = {t["so"]: t["van"].replace("\n", "") for t in kho["thien"]}
    assert van[33].count("東南巽方巳字辰字") >= 1                       # cửa cung Khảm, cùng thiên
    assert van[34].count("門宜走西北乾方亥字戌字") == 4                  # 3 chỗ gốc + 1 chỗ đã sửa
