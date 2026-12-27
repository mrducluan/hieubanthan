# -*- coding: utf-8 -*-
"""ZH-3 — bản giản thể sinh từ bản phồn thể: khớp nguồn, đúng lối viết, hai bản cùng một bài."""
import json
import random
import re

import pytest
from fastapi.testclient import TestClient

from app.kb import ban_gon as kho
from app.main import app
from scripts import sinh_gian_the as S

C = TestClient(app)
HANT, HANS = "/v1/ban-gon/zh-hant", "/v1/ban-gon/zh-hans"


def test_tep_sinh_khop_nguon():
    x = S.lech()
    assert not x, f"Sửa bản phồn thể rồi thì chạy `PYTHONPATH=. python scripts/sinh_gian_the.py`: {x}"


def test_khong_con_chu_phon_the_hay_tu_dai_loan():
    kiem, loi = kho.doc("zh-hans", "_kiem"), []
    for tep in kho.TEP:
        for k, v in kho.muc("zh-hans", tep).items():
            if tep not in ("chung", "ten"):
                loi += [f"{tep}/{k}{d}: {e}" for d, s in kho.chuoi(v) for e in kho.kiem_chu(s, kiem, d.endswith("/han"))]
            else:
                loi += [f"{tep}/{k}: {c}" for _, s in kho.chuoi(v) for c in set(s) & set(kiem["gian"])]
    for p, s in S.sinh().items():
        if "web/" in p.as_posix():
            loi += [f"{p.name}: {c}" for c in sorted(set(s) & set(kiem["gian"])) + [w for w in kiem["luc_dia"] if w in s]]
    assert not loi, loi[:20]


def test_bo_kiem_bat_duoc_loi():
    k = kho.doc("zh-hans", "_kiem")
    for s in ("這是紫微", "必定发财", "看影片学命理", "天机star"):
        assert kho.kiem_chu(s, k), s
    assert not kho.kiem_chu("天机星在命宫，反应快。", k)


@pytest.mark.parametrize("tu,ra", [("計畫與漫畫", "计划与漫画"), ("名著、沉著、著名", "名著、沉着、著名"), ("「付帳」", "“付账”"), ("那裡有資訊", "那里有信息")])
def test_chuyen_theo_cum(tu, ra):
    assert S.doi(tu) == ra


def _chu(x, k=""):
    if isinstance(x, dict):
        for a, b in x.items():
            yield from _chu(b, a)
    elif isinstance(x, list):
        for b in x:
            yield from _chu(b, k)
    elif isinstance(x, str):
        yield k, x


def test_hai_ban_cung_mot_bai():
    """Cùng người, hai lối chữ: cùng cấu trúc, cùng số liệu, mỗi câu là bản chuyển của câu kia (kể cả bài trẻ và bài từ 60 tuổi)."""
    rnd = random.Random(3)
    for _ in range(60):
        v = {"ngay_sinh": f"{rnd.randrange(1935, 2022)}-{rnd.randrange(1, 13):02d}-{rnd.randrange(1, 29):02d}",
             "gio_sinh": f"{rnd.randrange(24):02d}:{rnd.randrange(60):02d}", "gioi_tinh": rnd.choice(["nam", "nu"]), "noi_sinh": "my-kuala_lumpur"}
        for mon in ("tu-vi", "bat-tu"):
            a, b = (C.post(f"{g}/{mon}", json=v).json() for g in (HANT, HANS))
            assert S._json(a) == b, (v, mon)
            assert not [s for k, s in _chu(b) if set(s) & set(S.BANG["cam_phon"])]


def test_trang_va_noi_sinh():
    a, b = C.get(HANT).json(), C.get(HANS).json()
    assert [n["ma"] for n in b["noi_sinh"]][:2] == ["my-kuala_lumpur", "sg-singapore"]
    assert {n["ma"] for n in a["noi_sinh"]} == {n["ma"] for n in b["noi_sinh"]}
    for cum, ds in b["cum"].items():
        assert [m["slug"] for m in ds] == [m["slug"] for m in a["cum"][cum]]
        for m in ds:
            t = C.get(f"{HANS}/trang/{cum}/{m['slug']}").json()
            assert len(t["muc"]) >= 5 and not re.search(r"[A-Za-zÀ-ỹ]", json.dumps(t["muc"] + t["hoi_dap"], ensure_ascii=False).replace('"h2"', "").replace('"doan"', "").replace('"hoi"', "").replace('"dap"', ""))
