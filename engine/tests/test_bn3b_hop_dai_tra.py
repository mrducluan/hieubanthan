# -*- coding: utf-8 -*-
"""BN-3b — sổ nợ "hộp đại trà": hộp Bát tự nói điều cụ thể mà phát cho > 25 % lá số. Chỉ được giảm."""
import json

from scripts import bo_nao_tuan as bt


def test_so_no_chi_duoc_giam():
    nay = bt.kiem_ke()["hop"]
    no = bt.doc_so_no()["hop"]
    moi = sorted(set(nay) - set(no))
    assert not moi, f"hộp mới phát cho > 25 % lá số (siết điều kiện, đừng thêm vào sổ nợ): {moi}"
    xong = sorted(set(no) - set(nay))
    assert not xong, f"hộp đã xuống dưới ngưỡng — gỡ khỏi sổ nợ (kiem-ke --ghi): {xong}"


def test_kiem_ke_chi_xet_hop_cu_the_va_tat_dinh():
    a = bt.kiem_ke(so_la=40)
    assert a == bt.kiem_ke(so_la=40)
    assert all(r > bt.NGUONG_DAI_TRA for r in a["hop"].values())
    assert not any(".hoan_canh." in m or ".chu_y." in m for m in a["hop"])      # lời khuyên / thời điểm theo mức: không xét


def test_hang_doi_lap_cho_trong_bang_hop_dai_tra(tmp_path):
    no = bt.doc_so_no()["hop"]
    assert no
    dau = next(iter(no))
    cuoi = list(no)[-1]
    tep = tmp_path / "so.json"
    tep.write_text(json.dumps({"nhom": [{"loai": "doi_song", "nhom": cuoi, "nguoi": 4, "nguoi_khong_dong": 2}], "hoi": []}), encoding="utf-8")
    hd = bt.hang_doi(tep)["hang_doi"]
    assert len(hd) == min(5, len(no)) and all(m["loai"] == "hop_dai_tra" for m in hd)
    assert hd[0]["khoa"] == cuoi and hd[0]["khong_dong"] == 2                 # có người bấm "chưa đúng" → lên đầu
    assert dau in {m["khoa"] for m in hd} or len(no) > 5
    assert len({m["khoa"] for m in hd}) == len(hd)


# Chương mảng đời ra "cần lưu ý" thì phải còn ít nhất một hộp lưu ý (bài học soát #613: ẩn hộp mà giữ điểm).
# Ba chương cuoc_doi / nam_nay / hoc_tap dựng hộp theo lối khác (thời điểm, giai đoạn) — ghi ở LOI-LOT, chưa khoá.
CHUONG_KHOA = ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "quan_he", "ngu_hanh", "suc_khoe")


def test_chuong_can_luu_y_phai_con_hop_luu_y():
    import datetime as dt
    import random
    from app.luangiai import toan_bo
    rd = random.Random(7)
    thieu = []
    for i in range(300):
        lich = dt.datetime(rd.randint(1965, 2005), rd.randint(1, 12), rd.randint(1, 28), rd.randint(0, 23), 30)
        bc = toan_bo.battu({"lich": lich, "gioi_tinh": "nam" if i % 2 else "nu", "gio_ty": "da_ty", "tinh_trang": None},
                           ngay_xem=dt.date(2026, 12, 31))
        for ch in bc["chuong"]:
            if ch.get("ma") in CHUONG_KHOA and ch.get("muc") == "can_chu_dong" and not any(
                    h.get("loai") == "luu_y" or (h.get("loai") == "cot_loi" and h.get("huong_xu_ly")) for h in ch.get("hop", [])):
                thieu.append((i, ch["ma"]))
    assert not thieu, thieu[:10]
