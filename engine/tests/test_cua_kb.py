# -*- coding: utf-8 -*-
"""DUYET-2 — năm cửa máy của kho tri thức (`scripts/cua_kb.py`). Nợ cũ ghi tên ở `fixtures/golden/cua_kb_no.json`;
sổ CHỈ GIẢM: thêm nợ → đỏ; bớt nợ mà chưa hạ sổ → đỏ (chạy `python scripts/cua_kb.py --ghi-so` rồi nêu ở mô tả PR)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "scripts"))

import cua_kb  # noqa: E402
import do_phoi_kb as dp  # noqa: E402

NO = json.loads(cua_kb.SO_NO.read_text("utf-8"))
NHAC = "chạy `python scripts/cua_kb.py --ghi-so` và nêu lý do ở mô tả PR"


def test_cua_1_bai_nguoi_lon_khong_mat_hop_vi_tu_tang_2():
    """Một câu KB dùng từ Tầng 2 theo nghĩa thường (vd "người thứ ba" = người ngoài) làm bộ lọc NL-1 bỏ CẢ HỘP ở bài người
    lớn — người đọc mất lời khuyên mà không ai biết. Lượt đo 1.000 bài phải ra 0."""
    t2 = cua_kb.tang_2()
    assert t2, "chưa có fixtures/do_phoi/tang_2_bo.json — chạy scripts/do_phoi_kb.py"
    for bo, v in t2.items():
        assert not v["lon"], f"{bo}: hộp bị bỏ ở bài người lớn {v['lon']} — sửa câu KB (đổi cụm trùng từ Tầng 2)"
        assert sum(v["tre"].values()) <= NO["tang_2"][bo]["tre"], f"{bo}: bài cho trẻ mất thêm hộp — {NHAC}"


def test_cua_2_trung_loi_chi_giam():
    nay = cua_kb.trung_loi_ca_kho()
    for tep in sorted(set(nay) | set(NO["trung_loi"])):
        a, b = nay.get(tep, 0), NO["trung_loi"].get(tep, 0)
        assert a <= b, f"{tep}: thêm {a - b} nhóm câu trùng nguyên văn ở hai chỗ khác nhau: {cua_kb.trung_loi(tep)[:3]}"
        assert a == b, f"{tep}: nợ trùng lời đã giảm ({b} → {a}) — {NHAC}"


def test_cua_3_cau_khong_hien_khop_luot_do_va_khong_tang():
    kh = cua_kb.khong_hien()
    assert kh, "chưa có kết quả đo độ phơi"
    for tep, ds in kh.items():
        assert len(ds) == NO["khong_hien"][tep], f"{tep}: số câu không hiện đổi ({NO['khong_hien'][tep]} → {len(ds)}) — {NHAC}"


def test_cua_3_do_phoi_phu_moi_cau_cua_kb():
    """Thêm câu mới vào tệp đã đo mà chưa đo lại → không biết nó thuộc tầng nào. Sửa chữ câu cũ thì không cần đo lại."""
    for p in dp.RA.glob("*__*.json"):
        tep = p.name.split("__", 1)[1]
        da_do = set(json.loads(p.read_text("utf-8"))["cau"])
        can = {d for d, s in dp.chuoi_kb(json.loads((dp.DATA / tep).read_text("utf-8"))) if len(dp.am_tiet(s)) >= dp.NGAN}
        thieu = sorted(can - da_do)
        assert len(thieu) <= 25, f"{tep}: {len(thieu)} câu mới chưa đo độ phơi (vd {thieu[:3]}) — chạy scripts/do_phoi_kb.py"


def test_cua_3_sao_khong_bao_gio_ham_la_cau_chet():
    """Tử Vi và Thiên Phủ không có địa chi nào Hãm theo bảng mặc định → ô `ham` của hai sao này không cần soát (ghi rõ)."""
    assert cua_kb.sao_khong_bao_gio_ham() == ["Thiên Phủ", "Tử Vi"]


def test_cua_4_loi_khong_nguoc_cau_sach():
    sn = cua_kb.sach_nguoc()
    assert not sn["loi"], sn["loi"]
    moi = sorted(set(sn["nghi"]) - set(NO["sach_nguoc"]["nghi"]))
    assert not moi, (f"ô 'điểm mạnh' khen đúng điều câu sách cùng ô chê (chưa ghi doi_chieu): {moi} — sửa lời, hoặc ghi "
                     f"`doi_chieu` ở tuvi_sach_ghi.json, hoặc {NHAC}")
    assert set(sn["nghi"]) == set(NO["sach_nguoc"]["nghi"]), f"nợ đã giảm — {NHAC}"
    # ô đã ghi "sách nói khác": lời ô ấy đổi thì ghi chú `doi_chieu.khac` phải được đọc lại
    for khoa, bam in sn["da_ghi"].items():
        assert NO["sach_nguoc"]["da_ghi"].get(khoa) == bam, (
            f"{khoa}: lời ô này vừa đổi (hoặc mới ghi doi_chieu) — đọc lại `doi_chieu.khac` ở tuvi_sach_ghi.json rồi {NHAC}")
    assert set(sn["da_ghi"]) == set(NO["sach_nguoc"]["da_ghi"]), f"đã gỡ doi_chieu — {NHAC}"


@pytest.mark.parametrize("bo", list(dp.BO_LUAN))
def test_cua_5_bai_cho_tre_khong_them_chuyen_nguoi_lon(bo):
    """TUOI-16: bài cho trẻ chưa đủ 16 tuổi. Nợ cũ lớn (phần lớn ô KB chưa có lời cho trẻ) — ghi tên từng cụm, chỉ giảm."""
    nay = cua_kb.tre()[bo]
    cu = NO["tre"][bo]
    moi = {w: n for w, n in nay.items() if n > cu.get(w, 0)}
    assert not moi, f"{bo}: bài cho trẻ thêm chuyện người lớn {moi} (sổ: {cu}) — viết ô cho trẻ hoặc lọc theo mã"
    assert nay == cu, f"{bo}: nợ đã giảm — {NHAC}"
