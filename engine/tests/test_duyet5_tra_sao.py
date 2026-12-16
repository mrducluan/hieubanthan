# -*- coding: utf-8 -*-
"""DUYET-5 — soát kho tri thức hiện trong chương trả Sao (Luận theo câu hỏi Tử vi + Bát tự, ý bổ sung, phái Lương,
Trung Châu, Tử Vân, Trích Thiên Tủy, Thiên Lý). Khoá các lỗi đã đo trước khi sửa (300 lá mẫu):
thẻ chuyện người lớn trong bài trẻ < 16 (90 → 0), câu "không có chỗ vướng lớn" ở chương Cần lưu ý (12 → 0),
câu khẳng định thể trạng (67 → 0), nhãn nặng thiếu "không phải việc đã định" (83 → 0)."""
from __future__ import annotations

import json
import re
import sys
from functools import lru_cache
from pathlib import Path

import pytest

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "scripts"))
import do_phoi_kb as dp  # noqa: E402

DATA = GOC / "app" / "kb" / "data"
NGUOI_LON = re.compile(r"đầu tư|cấp trên|sếp|kinh doanh|làm ăn|hùn|bảo lãnh|thông gia|con dâu|con rể|\bvay\b|"
                       r"vợ chồng|cưới|hôn nhân", re.I)
KHOE = re.compile(r"người khoẻ|ít bệnh|sức khoẻ tốt|khoẻ mạnh|thể trạng tốt", re.I)
NHAN_NANG = {"muon_moi_ben", "hai_lan_do", "lan_dan", "phia_ban", "phia_nguoi_ay", "ca_hai"}


@lru_cache(maxsize=1)
def _bai() -> list[tuple[bool, dict]]:
    from app.luangiai import tuvi_doi_song as tvd
    return [(dp.tuoi(d) < 16, tvd.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, dp.NGAY_XEM, gon_tre=True))
            for d, ti, gt in dp.la_mau(160)]


def test_the_cach_doc_khong_noi_chuyen_nguoi_lon_voi_tre():
    lo = [(c["ma"], t.get("tieu_de")) for tre, bc in _bai() if tre for c in bc.get("chuong") or []
          for t in ((c.get("cach_doc") or {}).get("the") or []) if NGUOI_LON.search(f"{t.get('tieu_de', '')} {t.get('loi', '')}")]
    assert not lo, lo[:5]


def test_chuong_can_luu_y_khong_bao_khong_co_cho_vuong():
    lo = [c["ma"] for _t, bc in _bai() for c in bc.get("chuong") or [] if c.get("muc") == "can_chu_dong"
          and any("Không có chỗ vướng lớn" in x for x in ((c.get("luan_hoi") or {}).get("hoa_giai") or {}).get("can_sua", []))]
    assert not lo, lo[:5]


def test_nhan_nang_luon_kem_khong_phai_viec_da_dinh():
    lo = [(c["ma"], x["ma"], x["nhan"]) for _t, bc in _bai() for c in bc.get("chuong") or []
          for x in (c.get("luan_hoi") or {}).get("tra_loi") or []
          if x.get("nhan") in NHAN_NANG and "đã định" not in x.get("giai_thich", "")]
    assert not lo, lo[:5]


@pytest.mark.parametrize("tep", ["tuvi_phi_hoa_luong_672.json", "tuvi_trung_chau_60_tinh_he.json",
                                 "tuvi_y_bo_sung.json", "tuvi_luan_hoi_kb.json", "battu_luan_hoi_kb.json"])
def test_khong_khang_dinh_the_trang(tep):
    lo = [p for p, s in dp.chuoi_kb(json.loads((DATA / tep).read_text("utf-8"))) if KHOE.search(s)]
    assert not lo, lo[:5]


def test_moi_tinh_he_trung_chau_toi_duoc_chuong_con_nguoi_ban():
    ds = json.loads((DATA / "tuvi_trung_chau_60_tinh_he.json").read_text("utf-8"))["tinh_he"]
    assert all("tinh_net" in t["linh_vuc"] for t in ds), [t["ten"] for t in ds if "tinh_net" not in t["linh_vuc"]]


def test_an_ty_kiep_dam_than_yeu_la_cho_do_khong_phai_qua_suc(monkeypatch):
    from app.luangiai import battu_luan_hoi as bl
    pt = {"muc_do": {"Ấn": "dam", "Tỷ Kiếp": "dam", "Tài": "dam"}, "than": "yeu"}
    monkeypatch.setattr(bl, "muc_nhom", lambda pt, g: "can_bang")   # tách khỏi hai cách dụng thần
    assert bl._the(pt, "Ấn") != "nang" and bl._the(pt, "Tỷ Kiếp") != "nang" and bl._the(pt, "Tài") == "nang"
