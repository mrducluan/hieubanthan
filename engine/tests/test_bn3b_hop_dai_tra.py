# -*- coding: utf-8 -*-
"""BN-3b — sổ nợ của bộ não đo NGOẠI TUYẾN (không cần phiếu), chỉ được giảm:
`hop`: hộp Bát tự nói điều cụ thể mà phát cho > 25 % lá số; `chuong_thieu`: chương "cần lưu ý" không còn hộp lưu ý."""
import functools
import json

from scripts import bo_nao_tuan as bt


@functools.lru_cache(maxsize=1)
def _nay():
    return bt.kiem_ke()


def test_so_no_hop_chi_duoc_giam():
    nay, no = _nay()["hop"], bt.doc_so_no()["hop"]
    moi = sorted(set(nay) - set(no))
    assert not moi, f"hộp mới phát cho > 25 % lá số (siết điều kiện, đừng thêm vào sổ nợ): {moi}"
    xong = sorted(set(no) - set(nay))
    assert not xong, f"hộp đã xuống dưới ngưỡng — gỡ khỏi sổ nợ (kiem-ke --ghi): {xong}"


def test_so_no_chuong_thieu_hop_luu_y_chi_duoc_giam():
    """Bài học soát #613 + #614: chương ra "cần lưu ý" phải còn hộp lưu ý. Nợ cũ ghi tên theo chương, không được tăng."""
    nay, no = _nay()["chuong_thieu"], bt.doc_so_no()["chuong_thieu"]
    tang = {c: (no.get(c, 0), n) for c, n in nay.items() if n > no.get(c, 0)}
    assert not tang, f"thêm lá có chương cần lưu ý mà không còn hộp lưu ý (sổ, nay): {tang}"
    giam = {c: (n, nay.get(c, 0)) for c, n in no.items() if nay.get(c, 0) < n}
    assert not giam, f"nợ đã giảm — ghi lại sổ (kiem-ke --ghi): {giam}"
    assert nay.get("tinh_cam", 0) == 0          # chương đã sửa ở #613 không được tái phát


def test_kiem_ke_tat_dinh_va_khong_xet_hop_theo_nam():
    a = bt.kiem_ke(so_la=40)
    assert a == bt.kiem_ke(so_la=40)
    assert all(r > bt.NGUONG_DAI_TRA for r in a["hop"].values())
    for ma in list(a["hop"]) + list(_nay()["hop"]):
        assert not ma.startswith(bt.CHUONG_BO) and ".hoan_canh." not in ma and ".chu_y." not in ma, ma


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
