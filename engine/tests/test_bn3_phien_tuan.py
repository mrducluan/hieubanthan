# -*- coding: utf-8 -*-
"""BN-3 — công cụ của phiên agent hằng tuần (scripts/bo_nao_tuan.py). Viết trước hàm.
Phiên tuần đọc CON SỐ TỔNG (qua kết nối DB của người vận hành), xếp hàng đợi bằng đúng luật của engine, rồi cần thấy LỜI mà
người đọc đã thấy dưới một nhóm mã để đọc lại — lời lấy từ báo cáo dựng trên đầu vào CỐ ĐỊNH (không dữ liệu người dùng)."""
from __future__ import annotations

import json

from scripts import bo_nao_tuan as bt


def test_hang_doi_tu_tep_json_dung_luat_engine(tmp_path):
    tep = tmp_path / "so.json"
    tep.write_text(json.dumps({
        "nhom": [{"loai": "doi_song", "nhom": "ds.bt.van_han", "nguoi": 14, "nguoi_khong_dong": 7}],
        "hoi": [{"mo_dun": "phongthuy", "loai": "bo_tri", "so": 9}]}), encoding="utf-8")
    kq = bt.hang_doi(tep)
    tu_phieu = [m["khoa"] for m in kq["hang_doi"] if m["loai"] != "hop_dai_tra"]
    assert tu_phieu == ["ds.bt.van_han", "phongthuy/bo_tri"]
    assert [m["khoa"] for m in kq["hang_doi"]][:2] == tu_phieu and len(kq["hang_doi"]) <= 5      # phiếu trước, hộp đại trà lấp sau


def test_hang_doi_tu_choi_tep_co_khoa_la(tmp_path):
    # Tệp số chỉ được có hai khoá `nhom`, `hoi` — không nhận bừa một bản xuất bảng phiếu (có khoá người dùng).
    tep = tmp_path / "so.json"
    tep.write_text(json.dumps({"nhom": [], "hoi": [], "phieu": [{"khoa": "a" * 32}]}), encoding="utf-8")
    try:
        bt.hang_doi(tep)
    except ValueError as e:
        assert "phieu" in str(e)
    else:
        raise AssertionError("phải từ chối tệp có khoá lạ")


def test_loi_cua_nhom_tra_hop_dung_tien_to_va_co_chu():
    ds = bt.loi_cua_nhom("ds.bt.van_han", toi_da=8)
    assert 1 <= len(ds) <= 8
    for h in ds:
        assert h["ma_mau"] == "ds.bt.van_han" or h["ma_mau"].startswith("ds.bt.van_han.")
        assert h["tieu_de"] or h["noi_dung"]
    assert len({h["ma_mau"] for h in ds}) == len(ds)          # mỗi mã một lần
    # Tiền tố là ĐOẠN mã, không phải chuỗi con: "ds.bt.van" không khớp "ds.bt.van_han".
    assert bt.loi_cua_nhom("ds.bt.van", toi_da=3) == []


def test_tep_kb_goi_y_theo_mang():
    assert bt.tep_kb("doi_song", "ds.bt.van_han") == "battu_doi_song_kb.json"
    assert bt.tep_kb("doi_song", "ds.su_nghiep.hoi") == "tuvi_doi_song_kb.json"
    assert bt.tep_kb("doi_song", "ds.thanso.tong_quan") == "thanso_ban_do.json"
    assert bt.tep_kb("phi_hoa", "mau.ky_xung") == "tuvi_phi_hoa_kb.json"
    assert bt.tep_kb("la", "x.y") is None
    # Mọi tệp gợi ý đều có thật trong kho.
    from pathlib import Path
    kho = Path(__file__).resolve().parents[1] / "app" / "kb" / "data"
    for t in set(bt.KB_THEO_MANG.values()) | set(bt.KB_THEO_LOAI.values()):
        assert (kho / t).exists(), t


def test_tan_suat_tat_dinh_va_dem_dung():
    a = bt.tan_suat("ds.bt.su_nghiep.tai_sinh_quan.manh", so_la=40)
    assert a == bt.tan_suat("ds.bt.su_nghiep.tai_sinh_quan.manh", so_la=40)          # hạt giống cố định
    assert a["so_la"] == 40 and 0 <= a["co"] <= 40 and a["ti_le"] == round(a["co"] / 40, 4)
    assert sum(v[1] for v in a["theo_than"].values()) == 40 and sum(v[0] for v in a["theo_than"].values()) == a["co"]
    assert bt.tan_suat("ds.bt.khong_co_ma_nay", so_la=10)["co"] == 0
    try:
        bt.tan_suat("ds.su_nghiep.x")
    except ValueError:
        pass
    else:
        raise AssertionError("mảng chưa hỗ trợ phải báo rõ, không trả số 0 giả")
