"""Câu hỏi Kinh Dịch bản Anh nhận đúng VIỆC được hỏi (chủ đề quyết dụng thần). Hai bộ nhãn viết trước khi xem luật
(soát bản Anh 2026-12-26): dev 80 câu, dev2 60 câu — dev2 lúc còn là holdout chấm được 38/60, nay là bộ phát triển."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from tests import _dau_ra as dr

THU_MUC = Path(__file__).resolve().parents[1] / "fixtures/cau_hoi/en"


def _hoi(c, cau: str) -> dict:
    return c.post("/v1/kinhdich/hieu-cau", json={"cau_hoi": cau}, headers={"x-ngon-ngu": "en"}).json()


@pytest.mark.parametrize("tep,san", [("kinhdich_chu_de_dev.jsonl", 0.93), ("kinhdich_chu_de_dev2.jsonl", 0.95)])
def test_chu_de(tep, san):
    c, dung, sai = dr.may_khach(), 0, []
    ds = [json.loads(x) for x in (THU_MUC / tep).read_text(encoding="utf-8").splitlines() if x.strip()]
    for x in ds:
        r = _hoi(c, x["cau"]).get("chu_de")
        ma = (r or {}).get("ma") if isinstance(r, dict) else r
        goc = (ma or "").removesuffix("_nam").removesuffix("_nu")
        if goc == (x["chu_de"] or "") or (ma == "khac" and x["chu_de"] is None):
            dung += 1
        else:
            sai.append((x["chu_de"], ma, x["cau"]))
    assert dung / len(ds) >= san, sai


@pytest.mark.parametrize("cau", ["Is there something off about this contract?", "Is this used truck a lemon?", "Are there any red flags with this landlord?"])
def test_hoi_co_gi_khong_on(cau):
    """Hỏi "có gì sai không" không được trả lời theo khuôn "nghiêng về có / thế đang thuận"."""
    assert _hoi(dr.may_khach(), cau).get("kieu") == "kiem_tra"
