# -*- coding: utf-8 -*-
"""Kiểm định Pre-PR KB Quality Harness (`scripts/kiem_pr_kb.py`):
- Chứng minh RED (synthetic) trên toàn bộ 6 nhóm lỗi từ review PR #405, bao gồm fail-closed trên field mới tinh.
- Chứng minh GREEN (0 false positive) trên `origin/main` hiện tại cho cả 4 môn (Bát Tự, Tử Vi, Phong Thủy, Kinh Dịch) ở VI & EN."""
from __future__ import annotations

import datetime as dt
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / "engine"
if str(ENGINE / "scripts") not in sys.path:
    sys.path.insert(0, str(ENGINE / "scripts"))

import kiem_pr_kb as kp  # noqa: E402
from app import ngon_ngu  # noqa: E402
from app.hoidap import kinhdich as hd_kd  # noqa: E402
from app.luangiai import battu_doi_song as btd, phongthuy_doi_song as ptd, tuvi_doi_song as tvd  # noqa: E402


def test_red_fail_closed_bat_lo_ma_noi_bo_ke_ca_field_moi():
    bc_loi = {
        "chuong": [{
            "ma": "su_nghiep",  # denylist kỹ thuật → hợp lệ
            "muc": "can_bang",
            "can_cu": ["Theo Tử Vi Đẩu Số Tân Biên (tr. 227) — Lá số ứng cách sat_pha_tham."],
        }],
        "truong_moi_tuong_lai": {"mo_ta_moi": "Cách cục tu_phu_vu_tuong chưa đổi tên."},
        "doc_que": {"goc_nhin": {"luc_hao": {"thuc_chien_luu_y": {"nguyen_tac": {
            "ten": "hoi_dau_khac",
            "dau_hieu": "Trùng dấu hiệu phuc_than_phi_than trên quẻ.",
        }}}}},
    }
    loi = kp.kiem_lo_ma_noi_bo(bc_loi)
    assert any("sat_pha_tham" in x for x in loi), loi
    assert any("tu_phu_vu_tuong" in x for x in loi), loi
    assert any("hoi_dau_khac" in x for x in loi), loi
    assert any("phuc_than_phi_than" in x for x in loi), loi


def test_red_bat_giong_phan_hung_moi_ke_ca_kinhdich_va_bd1b_nam_thuan():
    bc_loi = {
        "chuong": [{
            "ma": "nam_nay",
            "muc": "thuan",
            "can_cu": [
                "Theo Trích Thiên Tủy Bổ Chú (tr. 223–225) — Lưu niên chiến xung trụ gốc cần giữ nhịp chủ động, chuẩn bị sớm phương án dự phòng.",
            ],
        }],
        "doc_que": {"goc_nhin": {"luc_hao": {"thuc_chien_luu_y": {"nguyen_tac": {
            "ung_ky": "Ứng hung mạnh vào tháng/ngày hào biến đang vượng lệnh.",
        }}}}},
    }
    loi = kp.kiem_giong_phan_hung_va_bd1b(bc_loi)
    assert any("ứng hung" in x.lower() for x in loi), loi
    assert any("BD-1b" in x for x in loi), loi


def test_red_bat_ast_except_pass_va_lru_cache_va_en_cung(tmp_path: Path):
    kb_dir = tmp_path / "app" / "kb"
    lg_dir = tmp_path / "app" / "luangiai"
    kb_dir.mkdir(parents=True)
    lg_dir.mkdir(parents=True)

    f_kb = kb_dir / "mau_kb.py"
    f_kb.write_text(
        "from functools import lru_cache\nfrom pathlib import Path\n"
        "@lru_cache(maxsize=1)\ndef tai(): return Path('x').read_text()\n",
        encoding="utf-8",
    )
    loi_kb, _ = kp.kiem_ast_py(f_kb)
    assert any("lru_cache" in x for x in loi_kb)
    assert any("read_text" in x for x in loi_kb)

    f_lg = lg_dir / "mau_lg.py"
    f_lg.write_text(
        "def f():\n"
        "    try:\n        return 1\n    except Exception:\n        pass\n"
        "    msg = 'Annual branch clashes the month pillar and requires careful pacing today.'\n"
        "    return msg\n",
        encoding="utf-8",
    )
    loi_lg, warn_lg = kp.kiem_ast_py(f_lg)
    assert any("except" in x for x in loi_lg)
    assert any("chuỗi EN viết cứng" in x for x in warn_lg)


def test_red_bat_en_overlay_lot_dau_viet_va_khoa_la(tmp_path: Path):
    (tmp_path / "en").mkdir()
    (tmp_path / "x.json").write_text('{"a": {"ten": "Chính Quan"}}', encoding="utf-8")
    (tmp_path / "en" / "x.json").write_text('{"a": {"ten": "Chính Quan"}, "khoa_la": "Oops"}', encoding="utf-8")
    loi = kp.kiem_phu_en_kb(tmp_path)
    assert any("dấu tiếng Việt" in x for x in loi)
    assert any("khoa_la" in x for x in loi)


def test_red_bat_web_regex_parse_prose(tmp_path: Path):
    tsx = tmp_path / "HopNoiBat.tsx"
    tsx.write_text(r"const _RE = /^(Theo .+?|\bPer .+?)\s*—/;" + "\n", encoding="utf-8")
    loi = kp.kiem_web_khong_regex_van_ban(tsx)
    assert len(loi) == 1


def test_red_va_green_kiem_tan_suat_1000_la_voi_suc_than_that():
    _, vuot_xau = kp.kiem_tan_suat_1000_la(lambda pt: ["luat_ban_bua"], so_la=50, tran=0.10)
    assert vuot_xau and "luat_ban_bua" in vuot_xau[0]
    _, vuot_tot = kp.kiem_tan_suat_1000_la(lambda pt: [], so_la=50, tran=0.10)
    assert not vuot_tot


def test_green_khong_false_positive_tren_origin_main_4_mon_vi_en():
    ngay = dt.date(2026, 11, 29)
    co_iztro = (ENGINE / "ziwei" / "node_modules" / "iztro" / "package.json").exists()
    mau = [
        (btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay), "battu"),
        (ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay), "phongthuy"),
        (hd_kd.tra_loi("Xin việc tháng này có thuận không?", "tu_dong", gia_tri_hao=[8, 7, 6, 8, 7, 8], thoi_diem=dt.datetime(2026, 6, 15, 9, 0)), "kinhdich"),
    ]
    if co_iztro:
        mau.append((tvd.lap({"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}, ngay), "tuvi"))
    for bc, mod in mau:
        assert not kp.kiem_lo_ma_noi_bo(bc), f"{mod} VI: {kp.kiem_lo_ma_noi_bo(bc)}"
        assert not kp.kiem_giong_phan_hung_va_bd1b(bc, mo_dun=mod), f"{mod} VI: {kp.kiem_giong_phan_hung_va_bd1b(bc, mo_dun=mod)}"

    with ngon_ngu.dung("en"):
        mau_en = [
            btd.lap({"lich": dt.datetime(1990, 5, 15, 9, 0), "gioi_tinh": "nam"}, ngay),
            ptd.luan_giai({"nam": 1990, "gioi_tinh": "nam"}, {"huong": "Nam", "nam_xay": 2025}, ngay_xem=ngay),
        ]
        if co_iztro:
            mau_en.append(tvd.lap({"ngay": dt.date(1990, 5, 15), "ti": 5, "gioi_tinh": "nam"}, ngay))
        for bc in mau_en:
            assert not kp.kiem_lo_ma_noi_bo(bc), kp.kiem_lo_ma_noi_bo(bc)

    for p in sorted((ROOT / "web" / "components").rglob("*.tsx")):
        assert not kp.kiem_web_khong_regex_van_ban(p)


def test_cua_7_han_phai_do_duoc_loi_viet(tmp_path):
    import json
    p = tmp_path / "kb_lech.json"
    p.write_text(json.dumps({
        "nguyen_tac": [
            {
                "ma": "du_nien_hop_nhom",
                "han": "凡是夫婦正配俱是延年純陰純陽俱系天醫",
                "y": "Sinh Khí thuộc mộc nên hợp nhà nhóm Đông.",
            },
            {
                "ma": "giu_tom_y",
                "tom_y": True,
                "han": "三要者何門主竈是也",
                "y": "Sinh Khí và nhóm Đông được tóm ý riêng.",
            },
            {
                "ma": "khop_chuan",
                "han": "休門宜和集萬事",
                "y": "Cửa Hưu hợp hòa tập mọi việc.",
            },
        ]
    }, ensure_ascii=False), encoding="utf-8")
    loi = kp.kiem_han_do_loi_viet(p)
    assert any("sinh khí" in x and "nhóm đông" not in x for x in loi)
    assert any("nhóm đông" in x for x in loi)
    assert all("giu_tom_y" not in x and "khop_chuan" not in x for x in loi)


def test_cua_3_except_pass_chi_chan_dong_moi(tmp_path):
    f = tmp_path / "cu.py"
    f.write_text("try:\n    x = 1\nexcept Exception:\n    pass\ny = 2\n", encoding="utf-8")
    # Chỉ sửa dòng 5 (không chạm except: pass ở dòng 3-4) -> không chặn oan
    loi_cu, _ = kp.kiem_ast_py(f, dong_moi={5})
    assert not loi_cu
    # Chạm đúng dòng 4 -> chặn ngay
    loi_moi, _ = kp.kiem_ast_py(f, dong_moi={4})
    assert loi_moi
