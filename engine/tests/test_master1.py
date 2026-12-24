# -*- coding: utf-8 -*-
"""MASTER-1 — ba lỗi tìm ra khi chạy thử năm mảng như người xem (2026-12-24):
1. Tarot: lá Ẩn Phụ NGƯỢC nhận "việc nhỏ" + câu tự hỏi của chiều xuôi.
2. Huyền Không: bàn THẾ QUÁI có hai sao đương vận không về toạ lẫn hướng vẫn bị gọi "Song tinh đáo toạ".
3. Kinh Dịch: khung Lục Hào thực chiến nêu vế "… vượng tướng …" khi hào dụng thần của quẻ không mạnh."""
from __future__ import annotations

from app.calc import huyen_khong as hk
from app.kb import nap
from app.luangiai import kinhdich_doi_song as kd, kinhdich_luc_hao_dong as lhd
from app.main import app
from fastapi.testclient import TestClient


def _hop_vi_tri(bc: dict) -> list[dict]:
    return next(c for c in bc["chuong"] if c["ma"] == "tung_la")["hop"]


def _doc(la: list[dict]) -> dict:
    r = TestClient(app).post("/v1/tarot/doc-bai", json={"trai_bai": "ba_la_loi_khuyen", "la": la, "ngay_xem": "2026-12-24"})
    assert r.status_code == 200, r.text
    return r.json()


def test_tarot_la_an_phu_nguoc_dung_viec_cua_chieu_nguoc():
    kb_n = nap.doc("tarot_an_phu_nguoc_kb.json")["la_an_phu"]
    ma = "coc_12" if "coc_12" in kb_n else next(iter(kb_n))
    khac = [k for k in kb_n if k != ma][:2]
    bc = _doc([{"id": ma, "nguoc": True}, {"id": khac[0], "nguoc": False}, {"id": khac[1], "nguoc": False}])
    h = _hop_vi_tri(bc)
    assert h[0]["huong_xu_ly"] == kb_n[ma]["viec_nho_go_nut"]
    assert h[0].get("cau_tu_soi") == kb_n[ma]["cau_hoi_tu_soi"]
    # lá xuôi giữ việc của kho chính
    la = nap.doc("tarot_kb.json")["la"]
    assert h[1]["huong_xu_ly"] == la[khac[0]]["viec"]


def test_tarot_an_chinh_nguoc_giu_nguyen():
    la = nap.doc("tarot_kb.json")["la"]
    ac = [k for k, v in la.items() if v.get("loai") == "an_chinh"][:3]
    bc = _doc([{"id": ac[0], "nguoc": True}, {"id": ac[1], "nguoc": False}, {"id": ac[2], "nguoc": False}])
    assert _hop_vi_tri(bc)[0]["huong_xu_ly"] == la[ac[0]]["viec"]


def test_huyen_khong_the_quai_khong_goi_nham_dao_toa():
    b = hk.trach_ban(2010, "Nhâm", the_quai=True)          # vận 8, toạ Nhâm: thế tinh 6 / 1 → hai sao 8 nằm ở Chấn
    cung = {c["cung"]: c for c in b["cung"]}
    assert (cung["Chấn"]["son"], cung["Chấn"]["huong"]) == (8, 8)
    assert b["cuc"] == "ngoai_bon_cuc"
    ha = hk.trach_ban(2010, "Nhâm")                         # hạ quái cùng nhà: vẫn Song tinh đáo toạ
    assert ha["cuc"] == "song_tinh_dao_toa"


def test_ha_quai_luon_thuoc_bon_cuc():
    ds = [s for q in hk.QUAI.values() for s, _ in q[2]]
    assert len(ds) == 24
    for nam in (1870, 1890, 1910, 1930, 1950, 1970, 1990, 2010, 2030):
        for s in ds:
            assert hk.trach_ban(nam, s)["cuc"] != "ngoai_bon_cuc", (nam, s)


def test_kb_co_loi_cho_cuc_moi_ca_hai_ngon_ngu():
    import json
    import pathlib
    goc = pathlib.Path(nap.__file__).parent / "data"
    for tep in ("phongthuy_huyen_khong.json", "en/phongthuy_huyen_khong.json"):
        m = json.loads((goc / tep).read_text(encoding="utf-8"))["cuc"]["ngoai_bon_cuc"]
        assert m["y"] and m["goi_y"]
    assert hk.CUC_TEN["ngoai_bon_cuc"]


def test_luc_hao_thuc_chien_khong_noi_vuong_khi_dung_than_yeu():
    yeu = {"ten": "Thê Tài", "vi_tri": [{"nguyet_lenh": "tử", "tong": "bình"}]}
    manh = {"ten": "Thê Tài", "vi_tri": [{"nguyet_lenh": "tướng", "tong": "bình"}]}
    for d, co in ((yeu, False), (manh, True)):
        ra: dict = {"muc": "thuan"}
        lhd.bo_sung_thuc_chien({"dung_than": d, "hao": [], "thoi_gian": {}}, ra, que=None, chu_de="kinh_doanh")
        assert ("mat_tich_cuc" in ra["thuc_chien_luu_y"]["dung_than"]) is co
        assert ra["thuc_chien_luu_y"]["dung_than"].get("nghia_doi_thuong")


def test_bai_doc_que_co_duong_trang_que():
    assert kd._trang_que({"quai_ban": {"so_king_wen": 60}}) == {"so": 60, "duong": "/kinh-dich/que/que-60-tiet"}
    assert kd._trang_que({"quai_ban": {}}) is None


def test_nha_cua_ban_cung_ban_voi_khoi_huyen_khong():
    """Nhà hướng 170° (toạ lệch chính Nhâm 5°) xây 2010: bài "Nhà của bạn" và route Huyền Không phải đọc CÙNG một bàn."""
    from app.luangiai import phongthuy_doi_song as ds
    b = ds._trach_ban({"nam_xay": 2010}, 170.0, "Nam")
    r = TestClient(app).post("/v1/phongthuy/huyen-khong", json={"huong_do": 170, "nam_xay": 2010}).json()
    assert b["phep"] == r["phep"] == "the_quai"
    assert {c["cung"]: (c["son"], c["huong"]) for c in b["cung"]} == {c["cung"]: (c["son"], c["huong"]) for c in r["cung"]}
    assert ds._trach_ban({"nam_xay": 2010}, 172.5, "Nam")["phep"] == "ha_quai"       # lệch ≤ 3°: hạ quái như cũ
