# -*- coding: utf-8 -*-
"""Đợt 3A — câu sách của Trực Phù và 2/11 việc trong `ky_mon_kb.json` (khuôn SX-C) + nhãn kho nguồn Phù Ứng / Thống Tông.

- Mỗi câu `sach.han` phải là chuỗi con của ĐÚNG kho nguồn ghi ở `sach.nguon`.
- Câu đã có trong Cổ Kim Đồ Thư (kho đã nạp, có ghi bản) thì lấy ở đó; chỉ câu không có mới lấy kho Phù Ứng / Thống Tông.
- Câu của việc hiện CÙNG khối "Sách xưa nói gì về việc này?" với câu khái niệm cùng cửa (kho chuyển nghĩa) → chỉ giữ khi là
  câu KHÁC hẳn (dùng chung ≤ 50 % chữ). Gặp gỡ, Hoà giải, Thu hồi, Giấy tờ trùng 6–7 chữ trên 7–10 với câu khái niệm;
  Đi xa trùng câu cửa Khai → không mang câu riêng.
- Bốn việc quản trị hiện đại và ba thần chưa có câu định nghĩa riêng giữ lời biên tập, không ép gán câu sách."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import sach_ghi

ROOT = Path(__file__).resolve().parents[1]
KM_KB = ROOT / "app" / "kb" / "data" / "ky_mon_kb.json"
PU_NGUON = ROOT / "fixtures" / "nguon" / "ky_mon_phu_ung_tong_tong.json"

VIEC_CO_SACH = {"ky_ket": "ky_mon_phu_ung_tong_tong", "tinh_tam": "ky_mon_phu_ung_tong_tong"}
VIEC_KHONG_SACH = {"di_xa", "giay_to", "gap_go", "hoa_giai", "thu_no", "mo_thi_truong", "ra_mat", "canh_tranh", "chinh_doi_ngu"}
THAN_KHONG_SACH = {"xa", "tran", "tuoc"}


def _kb() -> dict:
    return json.loads(KM_KB.read_text(encoding="utf-8"))


def test_toan_tep_qua_bo_kiem_sx_c():
    n, loi = sach_ghi.kiem_tep(KM_KB)
    assert n >= 55
    assert not loi, loi


def test_cau_sach_nam_dung_kho_nguon_da_ghi():
    d = _kb()
    assert set(VIEC_CO_SACH) | VIEC_KHONG_SACH == set(d["viec"])
    for ma, nguon in VIEC_CO_SACH.items():
        s = d["viec"][ma].get("sach")
        assert s and s["nguon"] == nguon, ma
        assert sach_ghi.chuan(s["han"]) in sach_ghi.van_nguon(nguon), ma
        assert sach_ghi.loi(s), ma
    for ma in VIEC_KHONG_SACH:
        assert "sach" not in d["viec"][ma], ma
    phu = d["than"]["phu"]["sach"]
    assert sach_ghi.chuan(phu["han"]) in sach_ghi.van_nguon(phu["nguon"])
    for ma in THAN_KHONG_SACH:
        assert "sach" not in d["than"][ma], ma


def test_cau_trich_co_ten_cua_de_nguoi_doc_hieu():
    """Câu trích của việc phải nêu tên cửa (không cắt giữa câu liệt kê, vd «索債收財» trơ trọi)."""
    d = _kb()
    cua_han = {m["han"][0] for m in d["cua"].values()}
    for ma in VIEC_CO_SACH:
        han = d["viec"][ma]["sach"]["han"]
        assert any(c in han for c in cua_han), (ma, han)


def test_kho_nguon_phu_ung_du_nhan_va_khong_lo_noi_bo():
    raw = PU_NGUON.read_text(encoding="utf-8")
    meta = json.loads(raw)
    assert meta.get("school_id") == "ky_mon"
    assert meta.get("ban") and meta.get("can_doi_chieu") is True
    for cam in ("qimen-fuying-kb", "qimen-tongzong-kb", "qimen_fuying_kb", "qimen_tongzong_kb", "kho công cộng & kho công cộng"):
        assert cam not in raw, cam


def test_cau_cua_viec_khac_han_cau_khai_niem_cung_khoi():
    """Hai câu hiện trong cùng khối gập: câu của việc dùng chung ≤ 50 % số chữ với mọi câu khái niệm của việc ấy."""
    from app.kb import chuyen_nghia as cn

    d = _kb()
    for ma, v in d["viec"].items():
        if not v.get("sach"):
            continue
        han = sach_ghi.chuan(v["sach"]["han"])
        for k in v["khai_niem"]:
            kn = sach_ghi.chuan(cn.khai_niem()[k]["sach"]["han"])
            chung = sum(1 for c in han if c in kn)
            assert chung <= len(han) / 2, (ma, k, chung, len(han))


def test_dau_ra_viec_sach_co_cau_truc():
    import datetime as dt

    from app.calc import ky_mon as km
    from app.luangiai import ky_mon as lg

    b = km.lap_ban(dt.datetime(2026, 11, 10, 9, 30))
    s = lg.doc_gio(b, "tinh_tam")["viec"]["sach"]
    assert s["han"] == "杜門無事好逃藏" and s["y"] and s["nhom"] == "A"
    assert "sach" not in lg.doc_gio(b, "thu_no")["viec"]
