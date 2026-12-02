# -*- coding: utf-8 -*-
"""EN-1 hạ tầng — ngày sinh ngoài 1900–2100 → 422 (trước: 500/503), thân gửi chunked bị đếm byte thật, mục lục KB
nhanh và không đổi kết quả, ngày mặc định theo giờ VN, giới hạn số Node chạy cùng lúc."""
import datetime as dt
import time

import pytest
from fastapi.testclient import TestClient

from app import config
from app.calc import tuvi_an_sao
from app.kb import trang
from app.main import app

client = TestClient(app, raise_server_exceptions=False)


@pytest.mark.parametrize("path,body", [
    ("/v1/battu/la-so", {"birth_date": "0001-01-01", "birth_time": "08:00", "gender": "nam", "noi_sinh": "ha-noi"}),
    ("/v1/tuvi/an-sao", {"birth_date": "2400-01-01", "birth_time": "08:00", "gender": "nam", "noi_sinh": "ha-noi"}),
    ("/v1/thoi-gian-toi", {"ngay_sinh": "1890-01-01", "ngay_xem": "2026-10-30"}),
])
def test_ngay_sinh_ngoai_khoang_422(path, body):
    assert client.post(path, json=body).status_code == 422


def test_than_chunked_qua_lon_413():
    def khuc():
        for _ in range(30):
            yield b"x" * 100_000                       # 3 MB > trần 2 MB, không có content-length
    r = client.post("/v1/hoi/dac-biet", content=khuc(), headers={"content-type": "application/json"})
    assert r.status_code == 413


def test_than_chunked_nho_van_qua():
    def khuc():
        yield b'{"cau_hoi": "'
        yield "năm nay thế nào".encode()
        yield b'"}'
    r = client.post("/v1/hoi/dac-biet", content=khuc(), headers={"content-type": "application/json"})
    assert r.status_code == 200 and r.json() == {"loai": None}


def test_muc_luc_kb_nhanh_va_on_dinh():
    a = trang.danh_sach()
    t = time.perf_counter()
    b = trang.danh_sach()
    assert a == b and len(a) >= 500
    assert time.perf_counter() - t < 0.5


def test_hom_nay_vn():
    vn = dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).date()
    assert config.hom_nay_vn() == vn


def test_khong_dung_date_today_tran_trong_engine_app():
    """EN-1: máy chủ chạy UTC → `date.today()` lệch 1 ngày từ 00:00–07:00 giờ VN. Mọi ngày mặc định trong `app/`
    phải đi qua `config.hom_nay_vn()` (hoặc `datetime.now(tz=UTC+7)`)."""
    import ast
    from pathlib import Path

    app_dir = Path(__file__).resolve().parents[1] / "app"
    vi_pham: list[str] = []
    for p in sorted(app_dir.rglob("*.py")):
        tree = ast.parse(p.read_text(encoding="utf-8"), filename=str(p))
        for node in ast.walk(tree):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "today":
                if isinstance(node.func.value, ast.Name) and node.func.value.id in ("date", "datetime"):
                    vi_pham.append(f"{p.relative_to(app_dir)}:{node.lineno}")
                elif isinstance(node.func.value, ast.Attribute) and node.func.value.attr in ("date", "datetime"):
                    vi_pham.append(f"{p.relative_to(app_dir)}:{node.lineno}")
    assert not vi_pham, f"Cấm gọi date.today()/datetime.today() trần (giờ UTC) trong engine/app: {vi_pham}"


def test_hom_nay_vn_va_thanso_khop_nam_khi_giao_thua_utc_vn(monkeypatch):
    """Tái hiện cửa sổ 17:00–24:00 UTC ngày 31/12 (= 00:00–07:00 ngày 01/01 giờ VN):
    `config.hom_nay_vn().year` phải là 2027 và `thanso` phải trả 2027 (không phụ thuộc UTC `date.today()`)."""
    from tests import test_thanso_chan_dung as tts

    class _FakeDT(dt.datetime):
        @classmethod
        def now(cls, tz=None):
            moc = dt.datetime(2026, 12, 31, 18, 0, 0, tzinfo=dt.timezone.utc)
            return moc.astimezone(tz) if tz else moc.replace(tzinfo=None)

    class _FakeDate(dt.date):
        @classmethod
        def today(cls):
            return cls(2026, 12, 31)

    monkeypatch.setattr(config, "_datetime", _FakeDT)
    monkeypatch.setattr(tts.datetime, "date", _FakeDate)
    assert config.hom_nay_vn() == dt.date(2027, 1, 1)
    # Gọi trực tiếp test của Thần số dưới đồng hồ UTC 31/12 18:00 — phải qua (không so với UTC date.today())
    tts.test_dong_doi_co_nghia_va_nhan_moc()


def test_gioi_han_node():
    assert tuvi_an_sao._NODE_TOI_DA._initial_value >= 1
