# -*- coding: utf-8 -*-
"""Lỗi GHÉP LỜI của bài đọc Kinh Dịch (vòng soát KD-A/B/C, 2026-12): lời chủ theo đúng loại (hào / quái từ / Dụng),
"Nhịp thời gian" theo hào làm chủ thật, lục thân thực chiến chỉ vế hợp chủ đề, hoá tiết có lời riêng, không lặp tên
người kia, bảng xu hướng 6 hào trang quẻ khớp `hao_xu_huong`, không lặp cùng một câu ở nhiều chỗ, ghi chú "lời hào" chỉ
khi lời chủ là lời hào. Không đổi phép gieo, mức, mã kiểm chứng."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app import ngon_ngu
from app.hoidap.kinhdich import chon_loi_doc
from app.kb import kinhdich_doi_song_kb as kb_ds, kinhdich_tra_loi_kb as kb
from app.luangiai import kinhdich_luc_hao_dong as lhd
from app.main import app

client = TestClient(app)
THOI = "2026-11-10T09:30:00"
GOC = Path(__file__).resolve().parents[1]


def hoi(cau: str, hao: list[int], che_do: str = "nghia_ly", en: bool = False) -> dict:
    r = client.post("/v1/kinhdich/hoi", headers={"x-ngon-ngu": "en"} if en else {},
                    json={"cau_hoi": cau, "che_do": che_do, "cach_ra_que": "gieo_tay", "gia_tri_hao": hao, "thoi_diem": THOI})
    assert r.status_code == 200, r.text
    return r.json()


def _chuoi(dq: dict) -> list[str]:
    ra = [dq.get("ket_luan") or "", (dq.get("tra_loi") or {}).get("ly_do") or ""]
    ra += [h.get("noi_dung") or "" for h in dq.get("hop") or []]
    ra += list(dq.get("doan") or [])
    return ra


# số hào động 0..6 (quẻ bản không phải Càn / Khôn khi 6 động) — mỗi cấu hình một lời chủ theo Chu Hy
CAU_HINH = {
    0: [7, 8, 7, 8, 7, 8],
    1: [7, 7, 9, 8, 8, 7],
    2: [8, 8, 8, 6, 6, 8],
    3: [9, 8, 9, 7, 9, 8],
    4: [9, 9, 8, 9, 6, 8],
    5: [9, 9, 6, 9, 6, 8],
    6: [9, 6, 9, 6, 9, 6],
}


def _chu(hao: list[int]) -> dict:
    r = hoi("Tôi có nên chuyển việc không?", hao)
    q = r["que"]
    ban = q["quai_ban"]["so_king_wen"]
    bien = (q.get("quai_bien") or {}).get("so_king_wen")
    return next(x for x in chon_loi_doc(ban, bien, q["hao_dong"]) if x["chu"])


# ----------------------------------------------------------------------------- 1. lời chủ đúng loại
@pytest.mark.parametrize("n", sorted(CAU_HINH))
@pytest.mark.parametrize("en", [False, True])
def test_loi_chu_dung_loai_khong_dai_tuong(n, en):
    hao = CAU_HINH[n]
    r = hoi("Is it a good idea to change jobs?" if en else "Tôi có nên chuyển việc không?", hao, en=en)
    dq = r["doc_que"]
    chu = _chu(hao)
    for s in _chuoi(dq):
        assert "Đại tượng:" not in s and "đại tượng:" not in s, s
        assert "Great Image:" not in s and "great image:" not in s, s
    ly = dq["tra_loi"]["ly_do"]
    if chu["loai"] == "que_tu":
        assert "lời hào" not in ly and "leading line" not in ly, ly
    else:
        assert "lời quẻ" not in ly and "main text" not in ly, ly


# ----------------------------------------------------------------------------- 2. nhịp thời gian theo hào làm chủ
def _thoi_diem(dq: dict) -> str:
    return next(h["noi_dung"] for h in dq["hop"] if h["loai"] == "thoi_diem")


@pytest.mark.parametrize("n", sorted(CAU_HINH))
def test_nhip_thoi_gian_theo_hao_lam_chu(n):
    hao = CAU_HINH[n]
    dq = hoi("Tôi có nên chuyển việc không?", hao)["doc_que"]
    td = _thoi_diem(dq)
    chu = _chu(hao)
    if chu["loai"] == "hao":
        assert kb_ds.vi_tri_hao(chu["vi_tri"]).split(" — ")[0] in td, td
        cac_khac = [kb_ds.vi_tri_hao(i).split(" — ")[0] for i in range(1, 7) if i != chu["vi_tri"]]
        assert not any(f"ở {x} —" in td or f"là {x} " in td for x in cac_khac), td
    else:
        assert "Hào động ở" not in td, td
        assert not any(kb_ds.vi_tri_hao(i) in td for i in range(1, 7)), td


def test_nhip_thoi_gian_4_hao_dong_khong_noi_hao_nam():
    dq = hoi("Có nên chuyển việc trong năm nay?", [9, 9, 8, 9, 6, 8])["doc_que"]
    td = _thoi_diem(dq)
    assert "hào năm" not in td and "hào ba" in td, td


# ----------------------------------------------------------------------------- 3. lục thân thực chiến theo chủ đề
def _pt(ten: str) -> dict:
    return {"dung_than": {"ten": ten}, "hao": [], "thoi_gian": {}}


@pytest.mark.parametrize("en", [False, True])
def test_thuc_chien_quan_quy_khong_ve_suc_khoe_khi_hoi_viec(en):
    with ngon_ngu.dung("en" if en else "vi"):
        ra: dict = {"muc": "can_bang"}
        lhd.bo_sung_thuc_chien(_pt("Quan Quỷ"), ra, chu_de="chuyen_viec")
        dt = ra["thuc_chien_luu_y"]["dung_than"]
        assert dt.get("mat_tich_cuc"), dt
        assert not dt.get("mat_tieu_cuc_can_chu_y"), dt
        ra2: dict = {"muc": "can_bang"}
        lhd.bo_sung_thuc_chien(_pt("Quan Quỷ"), ra2, chu_de="suc_khoe")
        dt2 = ra2["thuc_chien_luu_y"]["dung_than"]
        assert dt2.get("mat_tieu_cuc_can_chu_y") and not dt2.get("mat_tich_cuc"), dt2
        assert ("bác sĩ" in dt2["mat_tieu_cuc_can_chu_y"]) or ("doctor" in dt2["mat_tieu_cuc_can_chu_y"]), dt2


def test_thuc_chien_khong_chu_de_giu_nguyen():
    ra: dict = {"muc": "can_bang"}
    lhd.bo_sung_thuc_chien(_pt("Quan Quỷ"), ra)
    dt = ra["thuc_chien_luu_y"]["dung_than"]
    assert dt.get("mat_tich_cuc") and dt.get("mat_tieu_cuc_can_chu_y")


def test_thuc_chien_qua_api_hoi_chuyen_viec():
    dq = hoi("Có nên chuyển việc trong năm nay?", [9, 9, 8, 9, 6, 8], "day_du")["doc_que"]
    tc = (dq["goc_nhin"].get("luc_hao") or {}).get("thuc_chien_luu_y") or {}
    s = json.dumps(tc.get("dung_than") or {}, ensure_ascii=False)
    assert "sức khoẻ" not in s and "bệnh" not in s, s


# ----------------------------------------------------------------------------- 4. hoá tiết có lời riêng
def test_can_go_hoa_tiet_loi_rieng():
    dq = hoi("Tôi có nên chuyển việc không?", [8, 6, 9, 6, 7, 8], "day_du")["doc_que"]
    go = [g for g in dq["tra_loi"]["can_go"] if g["ma"] == "hoa_xau"]
    assert go, dq["tra_loi"]["can_go"]
    assert "hoá tiết" in go[0]["loi"] and "đường lui" not in go[0]["loi"], go
    assert "hao" in go[0]["loi"] or "rút" in go[0]["loi"], go
    en = hoi("Is it a good idea to change jobs?", [8, 6, 9, 6, 7, 8], "day_du", en=True)["doc_que"]
    go_en = [g for g in en["tra_loi"]["can_go"] if g["ma"] == "hoa_xau"]
    assert go_en and "way out" not in go_en[0]["loi"], go_en


# ----------------------------------------------------------------------------- 5. không lặp tên người kia
@pytest.mark.parametrize("en", [False, True])
def test_phia_nguoi_kia_khong_lap_ten(en):
    cau = "Should I reach out to my old friend again?" if en else "Tôi có nên chủ động nói chuyện lại với bạn cũ?"
    dq = hoi(cau, [8, 8, 8, 6, 6, 8], "day_du", en=en)["doc_que"]
    nk = dq["tra_loi"].get("nguoi_kia")
    assert nk, dq["tra_loi"]
    ten = nk["nguoi"]
    assert nk["loi"].lower().count(ten.lower()) <= 1, nk["loi"]


# ----------------------------------------------------------------------------- 6. bảng trang quẻ khớp hao_xu_huong
def _bang_khop(du_lieu: dict, lang: str) -> list:
    """Bảng "xu hướng 6 hào" (cột 2: xu hướng, cột 3: nghiêng) + câu hỏi đáp thứ hai (hào nào nghiêng có / chưa) của
    trang quẻ phải khớp đúng `kinhdich_tra_loi.hao_xu_huong` — một nguồn với lời đọc quẻ."""
    sai = []
    with ngon_ngu.dung(lang):
        for khoa, t in (du_lieu.get("trang") or {}).items():
            so = int(khoa.split("-")[1])
            dong = (t.get("bang") or {}).get("dong") or []
            assert len(dong) == 6, khoa
            ng = []
            for vt, d in enumerate(dong, 1):
                x = kb.xu_huong(kb.xu_huong_hao(so, vt))
                ng.append(x["nghieng"])
                if d[1].lower() != (x.get("nhan") or "").lower() or d[2].lower() != kb.nghieng(x["nghieng"])["nhan"].lower():
                    sai.append((khoa, vt, d[1:3], x.get("nhan"), kb.nghieng(x["nghieng"])["nhan"]))
            dap = t["hoi_dap"][1]["dap"].lower()
            ten = [d[0].lower() for d in dong]
            for i in range(6):
                co_mat = ten[i] in dap
                if ng[i] in ("co", "chua") and not co_mat:
                    sai.append((khoa, "hoi_dap thiếu", ten[i]))
                if ng[i] not in ("co", "chua") and co_mat:
                    sai.append((khoa, "hoi_dap thừa", ten[i]))
    return sai


@pytest.mark.parametrize("tep,lang", [("bo_sung_que.json", "vi"), ("en/bo_sung_que.json", "en")])
def test_bang_xu_huong_trang_que_khop_kb(tep, lang):
    d = json.loads((GOC / "app/kb/data" / tep).read_text(encoding="utf-8"))
    sai = _bang_khop(d, lang)
    assert not sai, sai[:10]
