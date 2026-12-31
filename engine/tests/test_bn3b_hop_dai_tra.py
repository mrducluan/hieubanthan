# -*- coding: utf-8 -*-
"""BN-3b — sổ nợ của bộ não đo NGOẠI TUYẾN (không cần phiếu), chỉ được giảm:
`hop`: hộp Bát tự / Tử vi nói điều cụ thể mà phát cho > 25 % lá số; `chuong_thieu`: chương "cần lưu ý" không còn hộp lưu ý."""
import functools
import json

import pytest

from scripts import bo_nao_tuan as bt


MANG = sorted(bt.MANG_KIEM_KE)


@functools.lru_cache(maxsize=None)
def _nay(mang: str = "battu"):
    return bt.kiem_ke(mang=mang)


@pytest.mark.parametrize("mang", MANG)
def test_so_no_hop_chi_duoc_giam(mang):
    nay, no = _nay(mang)["hop"], bt.doc_so_no(mang)["hop"]
    assert no, f"sổ nợ {mang} trống — chạy kiem-ke --mang {mang} --ghi"
    moi = sorted(set(nay) - set(no))
    assert not moi, f"hộp mới phát cho > 25 % lá số (siết điều kiện, đừng thêm vào sổ nợ): {moi}"
    xong = sorted(set(no) - set(nay))
    assert not xong, f"hộp đã xuống dưới ngưỡng — gỡ khỏi sổ nợ (kiem-ke --ghi): {xong}"


@pytest.mark.parametrize("mang", MANG)
def test_so_no_chuong_thieu_hop_luu_y_chi_duoc_giam(mang):
    """Bài học soát #613 + #614: chương ra "cần lưu ý" phải còn hộp lưu ý. Nợ cũ ghi tên theo chương, không được tăng."""
    nay, no = _nay(mang)["chuong_thieu"], bt.doc_so_no(mang)["chuong_thieu"]
    tang = {c: (no.get(c, 0), n) for c, n in nay.items() if n > no.get(c, 0)}
    assert not tang, f"thêm lá có chương cần lưu ý mà không còn hộp lưu ý (sổ, nay): {tang}"
    giam = {c: (n, nay.get(c, 0)) for c, n in no.items() if nay.get(c, 0) < n}
    assert not giam, f"nợ đã giảm — ghi lại sổ (kiem-ke --ghi): {giam}"
    if mang == "battu":
        assert nay.get("tinh_cam", 0) == 0      # chương đã sửa ở #613 không được tái phát


def test_kiem_ke_tat_dinh_va_bo_chuong_theo_nam_xem():
    a = bt.kiem_ke(so_la=40)
    assert a == bt.kiem_ke(so_la=40)
    assert all(r > bt.NGUONG_DAI_TRA for r in a["hop"].values())
    for mang in MANG:
        for ma in _nay(mang)["hop"]:
            assert not ma.startswith(bt.MANG_KIEM_KE[mang]["bo"]) and ".hoan_canh." not in ma and ".chu_y." not in ma, ma
    assert not set(_nay("battu")["hop"]) & set(_nay("tuvi")["hop"])           # mã hai mảng không trùng nhau


def test_hang_doi_lap_cho_trong_bang_hop_dai_tra(tmp_path):
    no = bt.doc_so_no()["hop"]
    assert len(no) > 5
    cuoi = list(no)[-1]                                   # hộp tần suất thấp nhất trong sổ
    cha = ".".join(cuoi.split(".")[:3])                   # nhóm cha cấp chương — thứ DB thật sự trả về khi phiếu ít
    tep = tmp_path / "so.json"
    tep.write_text(json.dumps({"nhom": [{"loai": "doi_song", "nhom": cha, "nguoi": 4, "nguoi_khong_dong": 2}], "hoi": []}), encoding="utf-8")
    hd = bt.hang_doi(tep)["hang_doi"]
    assert len(hd) == 5 and all(m["loai"] == "hop_dai_tra" for m in hd)
    assert len({m["khoa"] for m in hd}) == 5
    assert hd[0]["khoa"].startswith(cha + ".") and hd[0]["khong_dong"] == 2      # chương có người bấm "chưa đúng" lên trước
    khong = [m["khong_dong"] for m in hd]
    assert khong == sorted(khong, reverse=True)


def test_hang_doi_uu_tien_theo_chuong_tu_vi_hai_doan(tmp_path):
    """Tử vi: chương là nhóm 2 đoạn (ds.tinh_cam) — phiếu ở cấp chương phải kéo hộp Tử vi của chương đó lên đầu."""
    no = bt.doc_so_no("tuvi")["hop"]
    ma = next(m for m in no if m.startswith("ds.tinh_cam."))
    tep = tmp_path / "so.json"
    tep.write_text(json.dumps({"nhom": [{"loai": "doi_song", "nhom": "ds.tinh_cam", "nguoi": 4, "nguoi_khong_dong": 3},
                                         {"loai": "doi_song", "nhom": "ds.bt", "nguoi": 4, "nguoi_khong_dong": 4}], "hoi": []}), encoding="utf-8")
    hd = bt.hang_doi(tep)["hang_doi"]
    assert hd[0]["khoa"].startswith("ds.tinh_cam.") and hd[0]["khong_dong"] == 3
    assert ma in no and all(m["khong_dong"] in (0, 3) for m in hd)            # nhóm cả mảng (ds.bt) không được dùng làm tín hiệu


def test_so_tu_vi_dem_theo_hop_khong_theo_ma():
    """Soát #616: mã đường bay / Tuần Triệt của Tử vi gộp nhiều hộp khác lời — không hộp nào vượt ngưỡng thì không vào sổ."""
    no = bt.doc_so_no("tuvi")["hop"]
    assert not any(m.startswith("ds.duong_bay.") or ".tuan_triet" in m for m in no), sorted(no)
    assert any(".cat" in m for m in no) and any(".sat" in m for m in no)          # hộp "có sao tốt / sao khó" cùng một lời: đại trà thật
    assert bt.tep_kb("doi_song", "ds.duong_bay.ky_xung_menh.ky.vap") == "tuvi_phi_hoa_kb.json"
