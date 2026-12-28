# -*- coding: utf-8 -*-
"""BA-7 — Nhân tướng cho ba bản /ko, /zh-hant, /zh-hans: mọi route của mảng không lẫn chữ Việt / chữ Anh, và cùng mức với bản Việt
(ngôn ngữ chỉ đổi chữ). Quét rộng hơn: BA_BAN_SO_LA=60 pytest tests/test_ba7_nhan_tuong.py."""
import random
import re

import pytest

from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, NOI, SO_LA, _anh, _muc


MA = re.compile(r"\.hop\[\]\.he: |\.cot_loi\[\]\.he: ")      # `he` là mã hành, web không in ra (bản Anh cũng nhận nguyên mã)


def _bo_viet(x):
    """Phần chỉ bản Việt có: câu sách xưa theo nét (mức nhóm A / B / C)."""
    if isinstance(x, dict):
        return {k: _bo_viet(v) for k, v in x.items() if k not in ("sach_ghi", "sach_xua", "sach")}
    return [_bo_viet(v) for v in x] if isinstance(x, list) else x


def _luot(r):
    ks = C.get("/v1/nhan-tuong/khao-sat").json()["cau_hoi"]
    ra = [("/v1/nhan-tuong/khao-sat", None), ("/v1/nhan-tuong/cau-hinh", None)]
    for i in range(SO_LA * 8):
        ns, gt = f"{r.randint(1945, 2005)}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}", r.choice(["nam", "nu"])
        if i % 9 == 8:
            ns = "2014" + ns[4:]
        xem = f"2026-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}"
        tl = {q["ma"]: r.choice(q["lua_chon"])["ma"] for q in ks if i % 4 or r.random() < 0.2}
        th = {"tra_loi": tl, "ngay_xem": xem, **({"ngay_sinh": ns, "gioi_tinh": gt} if i % 5 else {})}
        if i % 3 == 0 and i % 5:
            th["la_so"] = {"birth_date": ns, "birth_time": f"{r.randint(0, 23):02d}:15", "gender": gt, "noi_sinh": "nuoc_ngoai", "utc_noi_sinh": 9}
        ra += [("/v1/nhan-tuong/luan-giai", th), ("/v1/nhan-tuong/doi-chieu-menh", {"ngay_sinh": ns, "gioi_tinh": gt, "ngay_xem": xem})]
    return ra


@pytest.mark.parametrize("nn", list(NOI))
def test_moi_route_sach_chu_va_cung_muc(nn):
    loi, hong = {}, {}
    for duong, than in _luot(random.Random(71)):
        goi = lambda n: C.post(duong, json=than, headers={"x-ngon-ngu": n}) if than else C.get(duong, headers={"x-ngon-ngu": n})
        k, v = goi(nn), goi("vi")
        if k.status_code != v.status_code or k.status_code not in (200, 422):
            hong.setdefault(duong, (k.status_code, v.status_code, k.text[:200]))
            continue
        for e in loi_en(k.json(), than or {}, 40) + _anh(k.json())[:20]:
            if not MA.search(e := re.sub(r"\[\d+\]", "[]", e)):
                loi.setdefault(e, duong)
        if _muc(_bo_viet(k.json())) != _muc(_bo_viet(v.json())):
            loi.setdefault("KHÁC MỨC với bản Việt", duong)
    assert not hong, hong
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:80])
