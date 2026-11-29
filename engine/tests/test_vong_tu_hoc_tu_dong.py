# -*- coding: utf-8 -*-
"""Kiểm thử Chặng 5 — Tự động hoá Vòng tự học `DB → KB` (`scripts/tong_hop_vong_tu_hoc.py` & workflow)."""
from __future__ import annotations

import importlib.util
import json
from pathlib import Path
import sys

import httpx
import yaml

ROOT = Path(__file__).resolve().parents[2]
SCRIPT_PATH = ROOT / "engine" / "scripts" / "tong_hop_vong_tu_hoc.py"
WORKFLOW_PATH = ROOT / "docs" / "mau-workflow" / "vong-tu-hoc-hang-tuan.yml"


def _nap_script():
    spec = importlib.util.spec_from_file_location("tong_hop_vong_tu_hoc", SCRIPT_PATH)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    sys.modules["tong_hop_vong_tu_hoc"] = mod
    spec.loader.exec_module(mod)
    return mod


def test_suy_mo_dun_tu_ma_chinh_xac():
    mod = _nap_script()
    assert mod.suy_mo_dun_tu_ma("mau.quan_loc.ky.menh", "phi_hoa") == "tuvi"
    assert mod.suy_mo_dun_tu_ma("ds.battu.tai_chinh.thuan") == "battu"
    assert mod.suy_mo_dun_tu_ma("ds.phong_thuy.cua_chinh") == "phongthuy"
    assert mod.suy_mo_dun_tu_ma("ds.giao_thoa.cong_viec.mon") == "tam_tai"
    assert mod.suy_mo_dun_tu_ma("ds.chiem_tinh.tho_tinh") == "chiem_tinh"


def test_tai_du_lieu_supabase_khong_doc_pii_va_phan_loai_5_nhom(tmp_path: Path):
    mod = _nap_script()
    yeu_cau_ghi_nhan: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        yeu_cau_ghi_nhan.append(request)
        p = request.url.path
        if p.endswith("/rpc/ty_le_kiem_chung_ngon_ngu"):
            return httpx.Response(200, json=[
                {"mau": "ds.battu.cong_viec.ap_luc", "ngon_ngu": "vi", "dung": 8, "chua_dung": 26},
                {"mau": "ds.battu.cong_viec.ap_luc", "ngon_ngu": "en", "dung": 2, "chua_dung": 14},
                {"mau": "ds.tuvi.tai_bach.loc", "ngon_ngu": "vi", "dung": 32, "chua_dung": 6},
                {"mau": "ds.tuvi.tai_bach.loc", "ngon_ngu": "en", "dung": 8, "chua_dung": 12},
            ])
        if p.endswith("/rpc/ty_le_kiem_chung_sau"):
            return httpx.Response(200, json=[
                {"loai": "doi_song", "mau": "ds.phongthuy.bep_cua", "so_phieu": 20, "da_lam": 12, "tot_hon": 5, "nhu_cu": 13},
            ])
        if p.endswith("/thanso_hoi_nhat_ky"):
            sel = request.url.params.get("select", "")
            for cot_cam in ("cau_hoi", "cau_tra_loi", "user_id", "khoa"):
                assert cot_cam not in sel
            return httpx.Response(200, json=[
                {"linh_vuc": "su_nghiep", "y_dinh": "doi_nghe", "do_phu": "khong_phu", "can_them": ["nghe_2027"], "huu_ich": False}
                for _ in range(5)
            ])
        if p.endswith("/huyenhoc_hoi_nhat_ky"):
            sel = request.url.params.get("select", "")
            for cot_cam in ("cau_hoi", "cau_tra_loi", "user_id", "khoa"):
                assert cot_cam not in sel
            return httpx.Response(200, json=[
                {"mo_dun": "tuvi", "loai": "hop_doi_gia_dao", "do_phu": "khong_phu", "can_them": [], "huu_ich": False}
                for _ in range(6)
            ])
        assert not p.endswith("/nhat_ky_hoi"), "Không được gọi bảng nhat_ky_hoi không tồn tại trong schema Supabase"
        return httpx.Response(404, json={})

    client = httpx.Client(transport=httpx.MockTransport(handler))
    du_lieu = mod.tai_du_lieu_supabase("https://example.supabase.co", "test-service-key", client=client)
    kq = mod.tong_hop_ung_vien(du_lieu)
    md = mod.xuat_markdown(kq)

    assert len(yeu_cau_ghi_nhan) == 4
    assert len(kq["can_viet_lai"]) == 1
    assert kq["can_viet_lai"][0]["tep_kb_goi_y"] == "battu_doi_song_kb.json"
    assert kq["can_viet_lai"][0]["duong_quan_tri"] == "/quan-tri/tri-thuc/battu_doi_song_kb"
    assert len(kq["can_doi_hanh_dong_30_ngay"]) == 1
    assert kq["can_doi_hanh_dong_30_ngay"][0]["tep_kb_goi_y"] == "phongthuy_doi_song.json"
    assert len(kq["lech_song_ngu"]) == 1
    assert kq["lech_song_ngu"][0]["tep_en_can_ra"] == "en/tuvi_doi_song_kb.json"
    assert len(kq["cum_to_mo_moi"]) == 2
    assert {c["mo_dun"] for c in kq["cum_to_mo_moi"]} == {"thanso", "tuvi"}
    assert len(kq["thuc_chung_cao"]) == 0  # tổng 40/58 = 69.0% (< 75%)
    assert kq["tong_can_xu_ly"] == 5
    assert "## 1. Ưu tiên biên tập lại trong tuần" in md
    assert "## 3. Độ vênh bản phủ Song ngữ VI ↔ EN" in md
    assert "## 4. Cụm chủ đề người dùng hỏi nhiều nhưng KB chưa phủ sâu" in md


def test_cli_cho_phep_thieu_env_va_workflow_hop_le(tmp_path: Path, monkeypatch):
    mod = _nap_script()
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    out_json = tmp_path / "out.json"
    rc = mod.main(["--tu-supabase", "--cho-phep-thieu-env", "--out-json", str(out_json)])
    assert rc == 0
    assert not out_json.exists()

    wf = yaml.safe_load(WORKFLOW_PATH.read_text(encoding="utf-8"))
    assert wf["permissions"] == {"contents": "write", "pull-requests": "write"}
    steps = wf["jobs"]["tong-hop-tu-hoc"]["steps"]
    assert steps[0]["with"]["persist-credentials"] is False


def test_cot_va_rpc_khop_chinh_xac_migration_supabase_that():
    """Khoá cứng schema: mọi cột chọn & RPC trong script phải tồn tại nguyên văn trong migration SQL thật."""
    import re

    mod = _nap_script()
    mig_dir = ROOT / "supabase" / "migrations"

    def cot_cua_bang(sql_file: str, ten_bang: str) -> set[str]:
        noi_dung = (mig_dir / sql_file).read_text(encoding="utf-8")
        m = re.search(rf"create\s+table\s+if\s+not\s+exists\s+{ten_bang}\s*\((.*?)\n\);", noi_dung, re.S | re.I)
        assert m, f"Không thấy CREATE TABLE {ten_bang} trong {sql_file}"
        cols: set[str] = set()
        for line in m.group(1).splitlines():
            s = line.strip()
            if not s or s.startswith("--"):
                continue
            cols.add(s.split()[0].strip('"'))
        return cols

    cot_ts = cot_cua_bang("0004_thanso_hoi_nhat_ky.sql", "thanso_hoi_nhat_ky")
    for c in mod.COT_NHAT_KY_THANSO_AN_TOAN.split(","):
        assert c in cot_ts, f"Cột {c} không tồn tại trong 0004_thanso_hoi_nhat_ky.sql"
        assert c not in mod._COT_CAM_PII

    cot_hh = cot_cua_bang("0005_huyenhoc_hoi_nhat_ky.sql", "huyenhoc_hoi_nhat_ky")
    for c in mod.COT_NHAT_KY_HUYENHOC_AN_TOAN.split(","):
        assert c in cot_hh, f"Cột {c} không tồn tại trong 0005_huyenhoc_hoi_nhat_ky.sql"
        assert c not in mod._COT_CAM_PII

    sql_0034 = (mig_dir / "0034_kiem_chung_ngon_ngu.sql").read_text(encoding="utf-8")
    assert "function ty_le_kiem_chung_ngon_ngu(p_toi_thieu integer" in sql_0034
    assert "to service_role" in sql_0034

    sql_0022 = (mig_dir / "0022_kiem_chung_sau_de_xuat_luat.sql").read_text(encoding="utf-8")
    assert "function ty_le_kiem_chung_sau(p_toi_thieu integer" in sql_0022
    assert "to service_role" in sql_0022
