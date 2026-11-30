# -*- coding: utf-8 -*-
"""Đợt 3B — câu sách gốc của 7/20 nguyên tắc (6 `cau_sach` + 1 `cau_sach_xem` trỏ câu AC-1 đã dịch) trong `phongthuy_tam_yeu.json`, khớp kho nguồn
`fixtures/nguon/duong_trach_tam_yeu.json` (chữ máy đọc, `can_doi_chieu=true`, mức `tom_y_co_thu`).

- Lời tóm ý `y` + `tom_y: true` của cả 20 nguyên tắc giữ nguyên: câu Hán là trường PHỤ có nghĩa sát riêng, không ghép vào
  lời tóm ý (lời tóm ý nói rộng hơn câu Hán).
- Tên trường `cau_sach` (KHÔNG phải `cau_goc`: tên đó đã là câu mở đầu sách ở công cụ Cửa – Chủ – Bếp, AC-1).
- `nguon_thien` = đoạn của kho nguồn chứa câu; `ban_khac` có khi và chỉ khi đoạn ấy nằm trong danh sách đoạn đã soát
  bản khắc (`doi_chieu_ban_khac.doan_da_soat`) — để khi đưa ra giao diện, câu chưa soát tự mang nhãn đúng.
- Trường này chưa hiện cho người dùng (chờ soát bản khắc); test bảo đảm không route nào trả nó ra."""
from __future__ import annotations

import json
from pathlib import Path

from app.kb import sach_ghi

ROOT = Path(__file__).resolve().parents[1]
TY_KB = ROOT / "app" / "kb" / "data" / "phongthuy_tam_yeu.json"
NGUON = json.loads((ROOT / "fixtures" / "nguon" / "duong_trach_tam_yeu.json").read_text(encoding="utf-8"))

CO_CAU_SACH = {"chu_o_dau", "bep_nuoi_nguoi", "bon_loai_nha", "hai_nhom_dong_tay", "bon_du_nien_tot", "sao_tot_dung_cho"}
# Câu gốc đã có bản dịch CÂU (`y`) ở mục `nguyen_van_doi_chieu` (AC-1) → chỉ trỏ tới, không dịch lần hai.
# ("Bốn loại nhà" giữ `cau_sach` riêng: mục AC-1 tương ứng chỉ có tóm ý cả hệ thống, không có bản dịch câu.)
CAU_SACH_XEM = {"tam_yeu": "tam_yeu_mon_chu_tao"}


def _theo_ma() -> dict:
    d = json.loads(TY_KB.read_text(encoding="utf-8"))
    return {x["ma"]: x for x in d["nguyen_tac"]}


def test_toan_tep_qua_bo_kiem_sx_c():
    n, loi = sach_ghi.kiem_tep(TY_KB)
    assert n == 217
    assert not loi, loi


def test_cau_sach_khop_dung_doan_kho_nguon_va_nhan_ban_khac():
    theo_ma = _theo_ma()
    assert len(theo_ma) == 20
    doan = {t["so"]: sach_ghi.chuan(t["van"]) for t in NGUON["thien"]}
    da_soat = set(NGUON["doi_chieu_ban_khac"]["doan_da_soat"])
    for ma, m in theo_ma.items():
        assert m.get("tom_y") is True, ma
        assert "cau_goc" not in m, ma
        assert m.get("cau_sach_xem") == CAU_SACH_XEM.get(ma), ma
        if ma not in CO_CAU_SACH:
            assert "cau_sach" not in m, ma
            continue
        cs = m["cau_sach"]
        assert cs["han"] and cs["am"] and cs["y"] and cs["nguon"] == "duong_trach_tam_yeu", ma
        assert sach_ghi.chuan(cs["han"]) in doan[cs["nguon_thien"]], ma
        assert ("ban_khac" in cs) == (cs["nguon_thien"] in da_soat), ma
        assert not cs["han"].startswith(("而", "故", "再")), ma        # không bắt đầu giữa câu


def test_cau_sach_chua_ra_api():
    from fastapi.testclient import TestClient

    from app.main import app

    c = TestClient(app)
    r = c.get("/v1/phongthuy/tam-yeu/so-do", params={"cua": "Ly", "chu": "Khảm", "bep": "Tốn"})
    assert r.status_code == 200
    assert all(k not in r.text for k in ('"cau_sach"', '"cau_sach_xem"', '"nguon_thien"'))


def test_mot_cau_mot_ban_dich():
    """Câu Hán nào đã có BẢN DỊCH CÂU (`y`) ở `nguyen_van_doi_chieu` thì nguyên tắc chỉ trỏ tới (`cau_sach_xem`), không
    mang bản dịch thứ hai; trỏ tới mục không có `y` (chỉ tóm ý) là trỏ vào chỗ không có bản dịch → cấm."""
    d = json.loads(TY_KB.read_text(encoding="utf-8"))
    nv = {x["ma"]: x for x in d["nguyen_van_doi_chieu"]}
    da_dich = {ma: sach_ghi.chuan(x["han"]) for ma, x in nv.items() if x.get("y")}
    for m in d["nguyen_tac"]:
        if m.get("cau_sach_xem"):
            assert nv.get(m["cau_sach_xem"], {}).get("y"), m["ma"]
        if m.get("cau_sach"):
            h = sach_ghi.chuan(m["cau_sach"]["han"])
            assert not any(h in x or x in h for x in da_dich.values()), m["ma"]
