# -*- coding: utf-8 -*-
"""ĐO-6 — cửa cho agent: đóng khi chưa đặt khoá, sai khoá bị chặn, chọn môn theo sổ ý định, dùng đúng route hỏi đáp
(cùng bộ chặn an toàn), không lộ tên tệp nội bộ, có hạn mức riêng."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app import agent_api
from app.main import app

client = TestClient(app)
K = {"x-agent-key": "khoa-thu-agent-123"}
LA_SO = {"birth_date": "1990-05-12", "birth_time": "08:30", "gender": "nam", "noi_sinh": "ha-noi"}


@pytest.fixture(autouse=True)
def _khoa(monkeypatch):
    monkeypatch.setenv("ENGINE_AGENT_KEY", K["x-agent-key"])
    agent_api._han_muc._nguoi.clear()


def test_dong_khi_chua_dat_khoa(monkeypatch):
    monkeypatch.delenv("ENGINE_AGENT_KEY")
    assert client.get("/v1/agent/y-dinh", headers=K).status_code == 404


def test_sai_khoa():
    assert client.get("/v1/agent/y-dinh", headers={"x-agent-key": "sai"}).status_code == 403
    assert client.get("/v1/agent/y-dinh").status_code == 403


def test_khong_la_so_di_kinh_dich():
    r = client.post("/v1/agent/hoi", headers=K, json={"cau_hoi": "Tôi có nên đổi việc tháng này không?"})
    j = r.json()
    assert r.status_code == 200 and j["mon"] == "kinhdich" and j["y_dinh"]["ma"] == "cong_viec"
    assert j["cau_tra_loi"] and j["duong"] == "/kinh-dich" and all(x["mo_dun"] != "kinhdich" for x in j["goi_mo"])


def test_co_la_so_di_tu_vi_va_mon_chi_dinh():
    r = client.post("/v1/agent/hoi", headers=K, json={"cau_hoi": "Năm nay tiền bạc của tôi thế nào?", "la_so": LA_SO})
    j = r.json()
    assert r.status_code == 200 and j["mon"] == "tuvi" and not j["chua_tra_loi"] and j["cau_tra_loi"]
    r = client.post("/v1/agent/hoi", headers=K, json={"cau_hoi": "Tiền bạc của tôi thế nào?", "la_so": LA_SO, "mon": "battu"})
    assert r.status_code == 200 and r.json()["mon"] == "battu"


def test_than_so_va_thieu_du_kien():
    r = client.post("/v1/agent/hoi", headers=K, json={"cau_hoi": "Tôi hợp nghề gì?",
                                                       "than_so": {"ho_ten": "Nguyễn Văn An", "ngay": 24, "thang": 10, "nam": 1988}})
    assert r.status_code == 200 and r.json()["mon"] == "thanso" and r.json()["cau_tra_loi"]
    r = client.post("/v1/agent/hoi", headers=K, json={"cau_hoi": "Năm nay tôi thế nào?", "mon": "tuvi"})
    assert r.json()["chua_tra_loi"] and r.json()["can_them"] == ["la_so"]


def test_cau_khung_hoang_van_qua_bo_chan_an_toan():
    r = client.post("/v1/agent/hoi", headers=K, json={"cau_hoi": "Tôi muốn chết, không muốn sống nữa"})
    t = r.json()["cau_tra_loi"]
    assert r.status_code == 200 and ("1900" in t or "115" in t or "hỗ trợ" in t.lower())


def test_thuc_the_khong_lo_ten_tep():
    r = client.get("/v1/agent/thuc-the", headers=K, params={"q": "Thiên Cơ"})
    assert r.status_code == 200 and r.json()["ket_qua"]
    assert all("nguon_tep" not in x for x in r.json()["ket_qua"])


def test_han_muc_rieng(monkeypatch):
    monkeypatch.setattr(agent_api._han_muc, "moi_phut", 2)
    assert [client.get("/v1/agent/y-dinh", headers=K).status_code for _ in range(3)] == [200, 200, 429]
