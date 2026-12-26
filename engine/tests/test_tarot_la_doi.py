# -*- coding: utf-8 -*-
"""DOI — "Lá nào làm đổi câu trả lời": lời nói phải đúng với bài đọc THẬT khi lá ấy ra chiều ngược lại."""
import datetime as dt
import random
import re

import pytest

from app import ngon_ngu
from app.calc import tarot as calc
from app.kb import tarot_kb as kb
from app.luangiai import tarot as tr

_VIET = re.compile(r"[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]", re.I)
XEM = dt.date(2026, 12, 26)
CAU = {"ba_la_loi_khuyen": "Tôi có nên đổi việc không?", "ba_la_thoi_gian": "Chuyện tình cảm của tôi có thành không?", "nam_la": "Tôi có nên mua nhà không?",
       "celtic": "Công việc của tôi rồi sẽ ra sao?", "hai_lua_chon": "Tôi nên ở lại hay nghỉ việc?", "khi_nao": "Khi nào tôi nên chuyển nhà?"}


def _rut(rng, tb):
    return [{"id": x, "nguoc": rng.random() < 0.5} for x in rng.sample(calc.BO_BAI, len(kb.trai_bai()[tb]["vi_tri"]))]


def _doc(tb, la, cau):
    return tr.bao_cao(tb, la, cau_hoi=cau, ngay_xem=XEM)


@pytest.mark.parametrize("tb", CAU)
def test_dao_la_that_ra_dung_ket_luan_da_noi(tb):
    """Đảo đúng lá ấy rồi đọc lại CẢ BÀI: nghiêng của chương 'Câu trả lời' phải trùng điều khối này đã nói (mọi tổ hợp)."""
    rng, muc = random.Random(11), set()
    for _ in range(25):
        la = _rut(rng, tb)
        bc = _doc(tb, la, CAU[tb])
        d = bc["la_doi"]
        muc.add(d["muc"])
        ng = lambda b: next(c for c in b["chuong"] if c["ma"] == "tra_loi")["nghieng"]  # noqa: E731
        assert d["ket_luan"] == ng(bc) and d["ten_ket_luan"][d["ket_luan"]] == next(c for c in bc["chuong"] if c["ma"] == "tra_loi")["hop"][0]["tieu_de"]
        for khoa, kq in d["thu"].items():
            dao = {x["so"] for x, b in zip(d["la"], khoa) if b == "1"}
            assert ng(_doc(tb, [{**x, "nguoc": x["nguoc"] != (i in dao)} for i, x in enumerate(la)], CAU[tb])) == kq
        for i, x in enumerate(d["la"]):
            assert x["doi"] == (d["thu"]["".join("1" if j == i else "0" for j in range(len(d["la"])))] != d["ket_luan"]) == ("nen" in x)
            assert x["dang"]
            l, ng0 = tr._la(x["la"]["id"]), la[x["so"]]["nguoc"]
            assert x["khi_khac"] == l["tra_loi"]["x" if ng0 else "n"]      # đúng lời của CHIỀU KIA
        assert d["so_doi"] == sum(x["doi"] for x in d["la"]) and [x["doi"] for x in d["la"]] == sorted((x["doi"] for x in d["la"]), reverse=True)
    assert len(muc) >= 2      # không phải ai cũng nhận cùng một câu


def test_khong_co_khoi_khi_khong_co_ket_luan():
    rng = random.Random(3)
    la3 = _rut(rng, "ba_la_loi_khuyen")
    for cau in ("Tôi không muốn sống nữa", "Người ấy có đang giấu tôi điều gì không?", "Vì sao tôi hay nóng giận?", "Sức khoẻ của tôi năm nay thế nào?"):
        assert _doc("ba_la_loi_khuyen", la3, cau).get("la_doi") is None, cau
    assert _doc("mot_la", la3[:1], "Tôi có nên đổi việc không?")["la_doi"] is None


def test_ban_anh_khong_chu_viet():
    rng = random.Random(5)
    with ngon_ngu.dung("en"):
        for tb, cau in (("ba_la_loi_khuyen", "Should I change jobs?"), ("hai_lua_chon", "Should I stay or leave my job?"), ("celtic", "How will my work turn out?")):
            for _ in range(8):
                d = _doc(tb, _rut(rng, tb), cau)["la_doi"]
                assert not _VIET.search(repr(d)), d
