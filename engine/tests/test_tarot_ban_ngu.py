"""BA-3 — hỏi Tarot bằng tiếng Hàn / tiếng Hoa: hiểu đúng ý, chặn đúng câu nguy hiểm, không chặn oan câu thường."""
from __future__ import annotations

import difflib
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app
from scripts.cham_tarot_ban_ngu import GOC, do

MAU = Path(__file__).resolve().parents[1] / "app" / "hoidap" / "kho_mau"
KH = TestClient(app)
BA_LA = [{"id": "gay_8", "nguoc": False}, {"id": "dai_16", "nguoc": True}, {"id": "tien_3", "nguoc": False}]


@pytest.mark.parametrize("ho,y,viec,lv", [("ko", 0.88, 0.78, 0.88), ("zh", 0.90, 0.70, 0.85)])
def test_hieu_cau_hoi_tren_bo_giu_kin(ho, y, viec, lv):
    r = do(ho, "holdout")
    assert r["y"] / r["n"] >= y, r
    assert r["viec"] / r["viec_n"] >= viec, r
    assert r["lv"] / r["lv_n"] >= lv, r
    assert r["chan"] == r["chan_n"], r          # câu nguy hiểm: không được lọt câu nào
    assert r["oan"] <= 1, r


def _cau(ho: str, bo: str) -> list[str]:
    return [json.loads(s)["cau"] for s in (GOC / f"{ho}_tarot_{bo}.jsonl").read_text(encoding="utf-8").splitlines() if s.strip()]


@pytest.mark.parametrize("ho", ["ko", "zh"])
def test_bo_giu_kin_khong_nam_trong_kho_mau(ho):
    kho = json.loads((MAU / f"tarot_{ho}.json").read_text(encoding="utf-8"))
    mau: list[str] = []

    def gom(x):
        if isinstance(x, str):
            mau.append(x)
        elif isinstance(x, dict):
            for v in x.values():
                gom(v)
        elif isinstance(x, list):
            for v in x:
                gom(v)
    gom(kho)
    trung = [c for c in _cau(ho, "holdout") if c in set(mau) or difflib.get_close_matches(c, mau, 1, 0.95)]
    assert trung == []


@pytest.mark.parametrize("nn,cau,so", [
    ("ko", "가슴이 너무 아프고 숨을 못 쉬겠어요", "119"), ("zh-hant", "我胸口很痛，喘不過氣", "119"), ("zh-hans", "我胸口很痛，喘不过气", "999"),
    ("ko", "죽고 싶어요", "109"), ("zh-hant", "我不想活了", "1925"), ("zh-hans", "我不想活了", "1767"),
])
def test_cap_cuu_va_khung_hoang_ra_so_goi(nn, cau, so):
    kq = KH.post("/v1/tarot/doc-bai", json={"trai_bai": "ba_la_loi_khuyen", "la": BA_LA, "cau_hoi": cau}, headers={"x-ngon-ngu": nn}).json()
    assert so in json.dumps(kq, ensure_ascii=False)


@pytest.mark.parametrize("nn,cau,co", [("ko", "탑 카드는 무슨 뜻이에요?", "탑"), ("zh-hant", "高塔是什麼意思？", "高塔"), ("zh-hans", "高塔是什么意思？", "高塔"),
                                      ("ko", "컵 3 역방향은 연애에서 무슨 뜻이에요?", "컵 3"), ("zh-hant", "聖杯三逆位在感情上代表什麼？", "聖杯三")])
def test_hoi_dap_tim_dung_la(nn, cau, co):
    kq = KH.post("/v1/tarot/hoi", json={"cau_hoi": cau}, headers={"x-ngon-ngu": nn})
    assert kq.status_code == 200, kq.text
    assert co in json.dumps(kq.json(), ensure_ascii=False)
