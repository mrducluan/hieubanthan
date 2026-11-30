# -*- coding: utf-8 -*-
"""Đợt 3A — câu sách của Trực Phù và 5/11 việc trong `ky_mon_kb.json` (khuôn SX-C) + nhãn kho nguồn Phù Ứng / Thống Tông.

- Mỗi câu `sach.han` phải là chuỗi con của ĐÚNG kho nguồn ghi ở `sach.nguon`.
- Câu đã có trong Cổ Kim Đồ Thư (kho đã nạp, có ghi bản) thì lấy ở đó; chỉ câu không có mới lấy kho Phù Ứng / Thống Tông.
- Câu của việc phải nói thêm điều câu khái niệm (khối "Sách xưa nói gì về việc này?", cùng cửa) chưa có: "Đi xa" trùng câu
  cửa Khai, "Giấy tờ" nằm trọn trong câu khái niệm cửa Cảnh → không mang câu riêng.
- Bốn việc quản trị hiện đại và ba thần chưa có câu định nghĩa riêng giữ lời biên tập, không ép gán câu sách."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import sach_ghi

ROOT = Path(__file__).resolve().parents[1]
KM_KB = ROOT / "app" / "kb" / "data" / "ky_mon_kb.json"
PU_NGUON = ROOT / "fixtures" / "nguon" / "ky_mon_phu_ung_tong_tong.json"

VIEC_CO_SACH = {"gap_go": "ky_mon_co_kim_do_thu", "hoa_giai": "ky_mon_co_kim_do_thu",
                "ky_ket": "ky_mon_phu_ung_tong_tong", "tinh_tam": "ky_mon_phu_ung_tong_tong",
                "thu_no": "ky_mon_phu_ung_tong_tong"}
VIEC_KHONG_SACH = {"di_xa", "giay_to", "mo_thi_truong", "ra_mat", "canh_tranh", "chinh_doi_ngu"}
THAN_KHONG_SACH = {"xa", "tran", "tuoc"}


def _kb() -> dict:
    return json.loads(KM_KB.read_text(encoding="utf-8"))


def test_toan_tep_qua_bo_kiem_sx_c():
    n, loi = sach_ghi.kiem_tep(KM_KB)
    assert n >= 58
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


def test_chu_da_soat_theo_co_kim_do_thu():
    """«休門宜和築萬事» của bản số hoá Phù Ứng là chữ đọc sai: Cổ Kim Đồ Thư chép «和集萬事» ở hai chỗ."""
    d = _kb()
    assert d["viec"]["hoa_giai"]["sach"]["han"] == "休門宜和集萬事"
    assert "築" not in json.dumps(d["viec"], ensure_ascii=False)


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


def test_cau_cua_viec_noi_them_dieu_cau_khai_niem_chua_noi():
    """Hai câu cùng cửa hiện trong cùng khối gập: câu của việc phải có ít nhất một cặp chữ liền không có trong câu
    khái niệm, và không nằm trọn trong câu khái niệm."""
    from app.kb import chuyen_nghia as cn

    d = _kb()
    for ma in VIEC_CO_SACH:
        v = d["viec"][ma]
        han = sach_ghi.chuan(v["sach"]["han"])
        kn = "".join(sach_ghi.chuan(cn.khai_niem()[k]["sach"]["han"]) for k in v["khai_niem"])
        assert han not in kn, ma
        assert any(han[i:i + 2] not in kn for i in range(len(han) - 1)), ma
