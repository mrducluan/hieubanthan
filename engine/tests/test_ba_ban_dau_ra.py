# -*- coding: utf-8 -*-
"""UI-6 — ba bản /zh-hant, /zh-hans, /ko dùng engine thật: mọi phản hồi của mảng đã mở không còn chữ Việt, chữ Anh, slot hay
rác ghép chuỗi. Chạy nhiều lá hơn: BA_BAN_SO_LA=200 pytest tests/test_ba_ban_dau_ra.py."""
import os
import random
import re

import pytest
from fastapi.testclient import TestClient

from tests._dau_ra import loi_en
from app.main import app

C = TestClient(app)
SO_LA = int(os.environ.get("BA_BAN_SO_LA", "4"))
NOI = {"ko": "kr-seoul", "zh-hant": "tw-taipei", "zh-hans": "my-kuala_lumpur"}
KY_THUAT = {"ma", "ma_mau", "slug", "duong", "id", "url", "phai", "engine_version", "ten_hien", "kieu", "loai", "khoa", "source_id", "school_id",
            "lich", "thang_nhuan", "hoa_linh", "do_sang", "ngay", "tu_ngay", "den_ngay", "muc", "mon", "chuong", "timezone", "key"}
ANH = re.compile(r"\b[A-Za-z]{3,}\b")
CHO_PHEP = re.compile(r"hieuban|\bcom\b|QR|UTC|GMT|PDF|Nguyen|Phat|Loc|Viet|Viem|Thai|Thu|Lang|iztro", re.I)


def _la(r, i):
    nam = 2014 if i % 4 == 3 else r.randint(1945, 2005)
    return {"birth_date": f"{nam}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}", "birth_time": f"{r.randint(0, 23):02d}:{r.randint(0, 59):02d}",
            "gender": r.choice(["nam", "nu"]), "noi_sinh": "nuoc_ngoai"}


def _anh(x, khoa="", d="$"):
    """Chữ Latin ba ký tự trở lên trong lời hiển thị."""
    if isinstance(x, dict):
        return [e for k, v in x.items() if k not in KY_THUAT for e in _anh(v, k, f"{d}.{k}")]
    if isinstance(x, list):
        return [e for i, v in enumerate(x) for e in _anh(v, khoa, f"{d}[{i}]")]
    if isinstance(x, str) and re.search(r"[\u3400-\u9fff\uac00-\ud7a3]", x) and (m := ANH.search(CHO_PHEP.sub("", x))):
        return [f"{d}: «{x[max(0, m.start() - 20):m.end() + 20]}»"]
    return []


@pytest.mark.parametrize("nn", list(NOI))
def test_moi_phan_hoi_sach_chu(nn):
    r, h, loi = random.Random(7), {"x-ngon-ngu": nn}, {}
    for i in range(SO_LA):
        la = {**_la(r, i), "mui_gio": NOI[nn], "lich": "trung"}
        for duong, than in ((f"/v1/{m}/{d}", {"la_so": la}) for m, ds in (("battu", ("la-so", "luan-giai", "ban-do")),
                            ("tuvi", ("an-sao", "luan-giai", "ban-do", "phi-hoa", "luu-nguyet", "nhip-3-thang"))) for d in ds):
            k = C.post(duong, json=than, headers=h)
            if k.status_code == 422 and "la_so" in than:
                k = C.post(duong, json=la, headers=h)
            assert k.status_code == 200, (duong, k.text[:300])
            for e in loi_en(k.json(), than) + _anh(k.json())[:5]:
                loi.setdefault(re.sub(r"\[\d+\]", "[]", e), (duong, la["birth_date"]))
    assert not loi, "\n".join(f"{v} {k}" for k, v in list(loi.items())[:40])
