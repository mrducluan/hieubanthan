# -*- coding: utf-8 -*-
"""Hai chế độ nguyên văn sách hiện đại (chủ dự án duyệt 2026-11-30).

Chế độ 1: KB công khai không một chữ nguyên văn (đã có test `test_do_tin_kb`), bộ đo độ trùng `do_trung` bắt lời
"sửa vài chữ" / chép liền. Chế độ 2: nguyên văn chỉ ra khi có hồ sơ giấy phép HỢP LỆ trong kho riêng `KB_RIENG_DIR`;
thiếu / hỏng / hết hạn / sai đơn vị → engine tự về chế độ 1, không lỗi."""
from __future__ import annotations

import datetime as dt
import json
from pathlib import Path

import pytest

from app.kb import ban_quyen
from app.luangiai import tuvi_doi_song as tv

HS = {"van_ban": "HĐ-01/2026", "ngay_ky": "2026-11-01", "het_han": "2027-11-01", "cho_dang_truc_tuyen": True,
      "cho_thuong_mai": True, "pham_vi": ["ban_dich"], "ban_hien": "ban_dich", "don_vi_duoc_cap": "Hieu Ban Co Ltd"}
NGAY = dt.date(2026, 11, 30)


def _kho(tmp: Path, hs: dict | None = None, nv: dict | None = None) -> Path:
    (tmp / "nguyen_van").mkdir(parents=True, exist_ok=True)
    (tmp / "giay_phep.json").write_text(json.dumps({"tuvi_phi_hoa_luong_672": hs or HS}, ensure_ascii=False), "utf-8")
    (tmp / "nguyen_van" / "tuvi_phi_hoa_luong_672.json").write_text(json.dumps(nv or {}, ensure_ascii=False), "utf-8")
    return tmp


@pytest.mark.parametrize("sua, dat", [
    ({}, True),
    ({"cho_thuong_mai": False}, False),
    ({"cho_dang_truc_tuyen": None}, False),
    ({"het_han": "2026-11-29"}, False),
    ({"het_han": None}, True),                       # không ghi hạn = không thời hạn
    ({"ngay_ky": "2026-12-01"}, False),
    ({"pham_vi": ["ban_goc"]}, False),               # giấy phép bản gốc, site hiện bản dịch
    ({"don_vi_duoc_cap": "Nguyễn Văn A"}, False),    # cấp cho cá nhân khác
    ({"van_ban": ""}, False),
    ({"ngay_ky": "không phải ngày"}, False),
])
def test_ho_so_giay_phep(sua, dat):
    assert ban_quyen.hop_le({**HS, **sua}, NGAY) is dat


def test_khong_co_kho_rieng_thi_che_do_1(monkeypatch):
    monkeypatch.delenv("KB_RIENG_DIR", raising=False)
    assert ban_quyen.nguyen_van("tuvi_phi_hoa_luong_672", "Mệnh|Lộc|Quan Lộc") is None


def test_co_giay_phep_thi_tra_nguyen_van(tmp_path, monkeypatch):
    monkeypatch.setattr(ban_quyen.config, "hom_nay_vn", lambda: NGAY)
    _kho(tmp_path, nv={"Mệnh|Lộc|Quan Lộc": {"van_ban": "Đoạn thử.", "trang": "tr. 18"}})
    monkeypatch.setenv("KB_RIENG_DIR", str(tmp_path))
    r = ban_quyen.nguyen_van("tuvi_phi_hoa_luong_672", "Mệnh|Lộc|Quan Lộc")
    assert r == {"van_ban": "Đoạn thử.", "trang": "tr. 18", "giay_phep": "Trích theo giấy phép HĐ-01/2026"}
    assert ban_quyen.nguyen_van("tuvi_phi_hoa_luong_672", "Mệnh|Kỵ|Quan Lộc") is None     # mục chưa nạp
    assert ban_quyen.nguyen_van("sach_la", "x") is None                                     # sách engine không biết


def test_het_han_hoac_tep_hong_thi_ve_che_do_1(tmp_path, monkeypatch):
    monkeypatch.setattr(ban_quyen.config, "hom_nay_vn", lambda: NGAY)
    _kho(tmp_path, hs={**HS, "het_han": "2026-11-29"}, nv={"Mệnh|Lộc|Quan Lộc": {"van_ban": "Đoạn."}})
    monkeypatch.setenv("KB_RIENG_DIR", str(tmp_path))
    assert ban_quyen.nguyen_van("tuvi_phi_hoa_luong_672", "Mệnh|Lộc|Quan Lộc") is None
    (tmp_path / "giay_phep.json").write_text("{hỏng", "utf-8")
    assert ban_quyen.nguyen_van("tuvi_phi_hoa_luong_672", "Mệnh|Lộc|Quan Lộc") is None


def test_the_duong_bay_mang_nguyen_van_khi_co_giay_phep(tmp_path, monkeypatch):
    monkeypatch.setattr(ban_quyen.config, "hom_nay_vn", lambda: NGAY)
    luong = ban_quyen.SACH and __import__("app.kb.tuvi_phai_kb", fromlist=["_luong"])._luong()["tuong"]
    _kho(tmp_path, nv={k: {"van_ban": f"NV {k}", "trang": v.get("trang")} for k, v in luong.items()})
    sinh = {"ngay": dt.date(1990, 3, 15), "ti": 5, "gioi_tinh": "nu"}
    khong = tv.lap(sinh, NGAY)
    monkeypatch.setenv("KB_RIENG_DIR", str(tmp_path))
    co = tv.lap(sinh, NGAY)
    the = [t for c in co["chuong"] for t in (c.get("cach_doc") or {}).get("the", []) if t["phai"] == "duong_bay"]
    assert the and all(t["nguyen_van"]["van_ban"].startswith("NV ") for t in the)
    # ngoài trường nguyen_van, báo cáo y hệt chế độ 1
    bo = lambda bc: json.dumps(bc, ensure_ascii=False, sort_keys=True)  # noqa: E731
    for c in co["chuong"]:
        for t in (c.get("cach_doc") or {}).get("the", []):
            t.pop("nguyen_van", None)
    assert bo(co) == bo(khong)


def test_do_trung_bat_chep_va_sua_vai_chu():
    goc = ("Người có hoá lộc từ mệnh vào quan lộc thường dễ gặp công việc hợp sở thích, đi làm thấy vui, "
           "có nhiều ý tưởng nhưng sức bền kém, việc không thích thì dễ chán.")
    chep = goc
    sua_vai_chu = goc.replace("thường dễ gặp", "hay gặp").replace("đi làm thấy vui", "đi làm vui vẻ")
    viet_lai = "Bạn dễ tìm được việc mình thích và làm hăng; điểm cần giữ là đừng bỏ ngang khi việc bắt đầu nhàm."
    assert not ban_quyen.do_trung(chep, goc)["dat"]
    assert not ban_quyen.do_trung(sua_vai_chu, goc)["dat"]
    assert ban_quyen.do_trung(viet_lai, goc)["dat"]
    han = "化祿入官祿主工作順心多創意但耐力不足"
    assert not ban_quyen.do_trung("書云化祿入官祿主工作順心", han)["dat"]


def test_khong_doc_nguyen_van_tu_repo():
    src = (Path(ban_quyen.__file__)).read_text("utf-8")
    assert "kb/data" not in src.split('"""', 2)[2] and "fixtures" not in src.split('"""', 2)[2]


def test_repo_khong_chua_kho_rieng():
    """Không tệp giấy phép / nguyên văn sách hiện đại nào nằm trong repo công khai."""
    goc = Path(__file__).resolve().parents[2]
    lo = [p for p in goc.rglob("giay_phep.json") if "node_modules" not in p.parts]
    lo += [p for p in goc.rglob("nguyen_van") if p.is_dir() and "node_modules" not in p.parts and ".git" not in p.parts]
    assert not lo, lo
