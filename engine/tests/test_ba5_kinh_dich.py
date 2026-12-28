# -*- coding: utf-8 -*-
"""BA-5 — lỗi người trong nghề (Hàn, Đài Loan) chỉ ra khi đọc bài thật; sửa ở mã dùng chung cho cả năm bản."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

import pytest

from app import ngon_ngu
from app.calc import kinhdich as kd, luc_hao as lh, vuong_suy as vs
from app.kb import kinhdich_doi_song_kb as kb
from app.luangiai import kinhdich_doi_song as ds, kinhdich_luc_hao_dong as dong

SACH = json.dumps(json.loads((Path(__file__).parents[1] / "fixtures/nguon/tang_san_boc_dich.json").read_text(encoding="utf-8")), ensure_ascii=False)
LT = {"兄弟": "Huynh Đệ", "子孫": "Tử Tôn", "妻財": "Thê Tài", "官鬼": "Quan Quỷ", "父母": "Phụ Mẫu"}


def test_luc_than_que_bien_theo_cung_que_ban():
    """Bảng quẻ «得巽之姤卦» của sách: quẻ biến 姤 vẫn an lục thân theo cung Tốn (戌土 妻財, 申金 官鬼…)."""
    assert "兄弟卯木⚊世 妻財戌土⚊\\n子孫巳火⚊  官鬼申金⚊\\n妻財未土ㄨ  子孫午火⚊\\n官鬼酉金⚊應 官鬼酉金⚊\\n父母亥水⚊  父母亥水⚊" in SACH
    q = kd.khoi_que([8, 7, 7, 6, 7, 7])
    assert (q["quai_ban"]["so_king_wen"], q["quai_bien"]["so_king_wen"]) == (57, 44)
    assert [h["luc_than"] for h in q["quai_bien"]["hao"]][::-1] == [LT[x] for x in ("妻財", "官鬼", "子孫", "官鬼", "父母", "妻財")]


def _pt(vals, dung_than, ngay=dt.datetime(2026, 12, 28, 10, 20)):
    q = kd.khoi_que(vals)
    return q, lh.phan_tich(q, vs.thoi_gian(ngay), dung_than, ngay)


def test_hai_hao_dung_than_doc_hao_dong():
    """«用神兩現…捨其靜爻而用動爻»: căn cứ và ứng kỳ phải nói về cùng một hào — hào đang động."""
    assert "捨其靜爻而用動爻" in SACH
    da_gap = 0
    for i in range(64):
        for d in range(6):
            vals = [(7 if i >> k & 1 else 8) for k in range(6)]
            vals[d] = 9 if vals[d] == 7 else 6
            q, pt = _pt(vals, "Phụ Mẫu")
            vt = pt["dung_than"]["vi_tri"]
            if len(vt) < 2 or not any(h["dong"] for h in vt) or vt[0]["dong"]:
                continue
            da_gap += 1
            h = next(x for x in vt if x["dong"])
            gn = ds._goc_nhin_luc_hao(pt, que=q, chu_de="thi_cu")
            assert any(c.startswith(f"Dụng thần Phụ Mẫu ở hào {h['vi_tri']} ") for c in gn["can_cu"])
            assert {u["hao"] for u in pt["ung_ky"]} == {h["vi_tri"]}
    assert da_gap > 20


@pytest.mark.parametrize("nn", ["vi", "en", "ko", "zh-hant", "zh-hans"])
def test_hao_the_doc_dung_luc_than_va_dung_viec(nn):
    """Khung thực chiến: hào Thế mang Tử Tôn thì không giảng Quan Quỷ (và ngược lại); vế thuận chỉ khi hợp việc đang hỏi."""
    the = lambda lt: {"vi_tri": 1, "the_ung": "Thế", "luc_than": lt, "nguyet_lenh": "vượng", "tong": "vượng"}      # noqa: E731
    with ngon_ngu.dung(nn):
        def doc(lt, cd):
            ra = {"muc": "can_bang"}
            q = kd.khoi_que([7, 7, 7, 7, 7, 8])      # quẻ không lục xung / lục hợp
            dong.bo_sung_thuc_chien({"hao": [the(lt)], "dung_than": {"ten": "Huynh Đệ", "vi_tri": []}}, ra, que=q, chu_de=cd)
            return ra["thuc_chien_luu_y"]["nguyen_tac"]
        a, b = doc("Tử Tôn", "di_xa"), doc("Quan Quỷ", "thang_tien")
        assert a["ten"] != b["ten"] and a["mat_tich_cuc"] != b["mat_tich_cuc"]
        assert "mat_tich_cuc" not in doc("Tử Tôn", "chuyen_viec") and "mat_tich_cuc" not in doc("Quan Quỷ", "suc_khoe")
        assert "theo_loai" not in a


def test_hoi_viec_khong_lan_ve_nguoi_ay():
    lt = {"mat_tich_cuc": "việc", "mat_tich_cuc_nguoi": "người"}
    assert dong._loc_ve(lt, "Quan Quỷ", "thang_tien") == {"mat_tich_cuc": "việc"}
    assert dong._loc_ve(lt, "Quan Quỷ", "tinh_cam_nam") == {"mat_tich_cuc": "người"}
    assert dong._loc_ve(lt, "Quan Quỷ", None) == {"mat_tich_cuc": "việc"}


def test_suc_khoe_va_mat_do_khong_muon_loi_linh_vuc_khac():
    """Hỏi sức khoẻ từng nhận lời gia đình ("bớt cãi nhau"), hỏi đồ rơi nhận lời tiền bạc ("thắt lưng buộc bụng")."""
    assert kb.chu_de("suc_khoe")["linh_vuc"] is None and kb.chu_de("mat_do")["linh_vuc"] is None
