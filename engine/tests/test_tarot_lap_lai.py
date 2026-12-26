# -*- coding: utf-8 -*-
"""LAP — lá quay lại qua các lần rút: đếm đúng, xác suất đúng (đối chiếu xáo bài thật), nói thật, không lộ, có bản Anh."""
import datetime as dt
import random
import re

import pytest
from fastapi.testclient import TestClient

from app.calc import tarot as calc, tarot_lap_lai as ll
from app.kb import tarot_kb as kb
from app.luangiai import tarot_lap_lai as tll
from app.main import app

_VIET = re.compile(r"[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]", re.I)


def _la(*ma):
    return [{"id": m.rstrip("-"), "nguoc": m.endswith("-")} for m in ma]


def _lan(tb, la, cd=None):
    return {"trai_bai": tb, "la": la, "chu_de": cd}


def _goi(lan, nn="vi", **k):
    return TestClient(app).post("/v1/tarot/lap-lai", json={"lan": lan, **k}, headers={"x-ngon-ngu": nn})


DOI = [_lan("ba_la_loi_khuyen", _la("dai_16", "coc_5-", "gay_3"), "cong_viec"), _lan("ba_la_loi_khuyen", _la("dai_16-", "kiem_2", "coc_5-"), "tinh_cam"),
       _lan("mot_la", _la("dai_16-"))]


def test_xac_suat_khop_rut_that():
    """Hai công thức xác suất so với rút bài ngẫu nhiên có hạt giống (20.000 người, 8 lần × 5 lá)."""
    rng, co, n = random.Random(7), [5] * 8, 20000
    lap3 = coc12 = lap2 = 0
    for _ in range(n):
        lan = [rng.sample(calc.BO_BAI, k) for k in co]
        dem = ll.dem([[{"id": x} for x in q] for q in lan])
        lap3 += max(map(len, dem.values())) >= 3
        coc12 += sum(x.startswith("coc_") for q in lan for x in q) >= 12
        lap2 += max(map(len, ll.dem([[{"id": x} for x in q] for q in lan[:3]]).values())) >= 2
    assert abs(lap2 / n - ll.co_la_quay_lai(co[:3], 2)) < 0.015      # hai lần: công thức đúng tuyệt đối
    assert abs(lap3 / n - ll.co_la_quay_lai(co, 3)) < 0.05           # ba lần trở lên: xấp xỉ
    assert abs(coc12 / n - ll.duoi_nhom(co, 14, 12)) < 0.01


def test_nhom_troi_hiem_khi_neu_oan():
    """Người rút hoàn toàn ngẫu nhiên: ≤ 10 % nhận câu về bộ, ≤ 10 % về con số — không biến ngẫu nhiên thành phát hiện."""
    rng, n, dem = random.Random(3), 600, {"bo": 0, "so": 0}
    for _ in range(n):
        lan = [{"la": _la(*rng.sample(calc.BO_BAI, 5))} for _ in range(6)]
        for x in tll._nhom_troi(lan, [5] * 6):
            dem[x["loai"]] += 1
    assert dem["bo"] / n <= 0.12 and dem["so"] / n <= 0.12


def test_la_quay_lai():
    kq = tll.doc(DOI)
    a, b = kq["la"]
    assert (a["la"]["id"], a["so_lan"], a["la"]["nguoc"]) == ("dai_16", 3, False)
    assert [g["lan"] for g in a["gap"]] == [0, 1, 2]
    assert any("Lần trước lá ra ngược, lần gần nhất ra xuôi" in x for x in a["nhan_xet"])
    assert any("công việc" in x and "tình cảm" in x for x in a["nhan_xet"])
    assert a["loi"] == kb.mot_la("dai_16")["linh_vuc"]["cong_viec"] and a["hai_chieu"]
    assert b["la"]["id"] == "coc_5" and "hai_chieu" not in b and any("Cả hai lần lá đều ra ngược" in x for x in b["nhan_xet"])
    assert b["loi"] == kb.mot_la("coc_5")["linh_vuc_nguoc"]["cong_viec"]


def test_cung_vi_tri_cung_chuyen():
    lan = [_lan("ba_la_loi_khuyen", _la("gay_3", "coc_5", "dai_1"), "tien_bac"), _lan("ba_la_loi_khuyen", _la("gay_4", "coc_5", "dai_2"), "tien_bac")]
    nx = " ".join(tll.doc(lan)["la"][0]["nhan_xet"])
    assert "Điều cản" in nx and "tiền bạc" in nx
    # trải Một lá chỉ có một vị trí → không coi là "cùng vị trí"
    assert "vị trí" not in " ".join(tll.doc([_lan("mot_la", _la("coc_5"))] * 2)["la"][0]["nhan_xet"])


def test_do_hiem_noi_that():
    assert tll._do_hiem([10] * 5, 2)["muc"] == "thuong"
    x = tll._do_hiem([1, 1, 1], 3)
    assert x["muc"] == "hiem" and "không phải điềm báo" in x["loi"]


def test_khong_lap_va_bo_troi():
    kq = tll.doc([_lan("mot_la", _la("dai_1")), _lan("mot_la", _la("dai_2"))])
    assert kq["la"] == [] and kq["do_hiem"] is None and kq["nhom"] == []
    coc = tll.doc([_lan("nam_la", _la("coc_1", "coc_2", "coc_3", "coc_4", "dai_4")), _lan("nam_la", _la("coc_9", "coc_5", "coc_6", "coc_10", "tien_10"))])
    assert [x["ma"] for x in coc["nhom"]] == ["coc"] and "8 trên 10" in coc["nhom"][0]["dem"]


def test_tre_duoi_16():
    kq = tll.doc(DOI, dt.date(2015, 5, 1), dt.date(2026, 12, 26))
    assert kq["la"][0]["loi"] == kb.mot_la("dai_16")["y_xuoi"]
    assert not any("tình cảm" in x or "công việc" in x for l in kq["la"] for x in l["nhan_xet"])


@pytest.mark.parametrize("lan", [DOI[:1], [_lan("celtic", _la("dai_1"))] * 2, [_lan("mot_la", _la("dai_99"))] * 2, [{**DOI[0], "cau": "x"}, DOI[1]]])
def test_dau_vao_sai(lan):
    assert _goi(lan).status_code == 422


def test_ban_anh_sach():
    for lan in (DOI, [_lan("mot_la", _la("coc_5"))] * 2, [_lan("nam_la", _la("coc_1", "coc_2", "coc_3", "coc_4", "dai_4"))] * 2):
        r = _goi(lan, "en")
        assert r.status_code == 200
        assert not _VIET.search(r.text), _VIET.findall(r.text)[:5]
