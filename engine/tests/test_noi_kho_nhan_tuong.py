# -*- coding: utf-8 -*-
"""Ý 4 — kho Nhân tướng đã soát mà chưa nối: kiểu hình ra trang bộ vị, hỏi đáp của sách + khí sắc + dáng người ra khung hỏi."""
from app import ngon_ngu
from app.kb import nap, trang_nhan_tuong as t
from app.luangiai import nhan_tuong as nt
from app.luangiai import sach_ghi_mon as sgm


def _trang(ma):
    return t.trang_bo_vi(ma, dict(t.ds_bo_vi())[ma])


def _chu(o):
    if isinstance(o, dict):
        return " ".join(_chu(v) for v in o.values())
    return " ".join(_chu(v) for v in o) if isinstance(o, list) else str(o)


def test_trang_bo_vi_co_kieu_hinh_khong_co_nhom_c():
    kho = nap.doc("nhan_tuong_kieu_hinh.json")["kieu"]
    for bv, k in sgm.KIEU_THEO_BO_VI.items():
        chu = _chu(_trang(bv)["muc"])
        for m in kho[k]:
            assert (f"{m['ten_viet']}: " in chu) == (m["nhom"] in "AB"), m["ma"]
            if m["nhom"] != "A":
                assert m["y"] not in chu, m["ma"]          # nhóm B chỉ nói lời nên chú ý; nhóm C không lên trang công khai


def test_trang_co_cau_lieu_trang_nhom_a():
    kho = nap.doc("nhan_tuong_lieu_trang.json")["bo_vi"]
    n = 0
    for bv, _ in t.ds_bo_vi():
        for m in _trang(bv)["muc"]:
            for c in m.get("trich_dan") or []:
                if c["sach"] == sgm.SACH["lieu_trang_tuong_phap"] and "Liễu Trang" in m["tieu_de"]:
                    n += 1
                    assert any(x["han"] == c["nguyen_van"] and x["nhom"] == "A" for x in kho[bv])
    assert n >= 15


def test_ban_anh_khong_doi():
    with ngon_ngu.dung("en"):
        assert not sgm.nt_kieu_trang("mat") and not sgm.nt_lieu_trang_trang("mat") and sgm.nt_goi_y_hoi("x") is None


def test_cau_hoi_cua_sach_bam_tu_goi_y():
    """Mọi câu nhóm A gợi ra đều được trả lời bằng đúng câu của sách; mọi câu gợi ý đều là câu hỏi có thật trong kho."""
    ds = nap.doc("nhan_tuong_lieu_trang.json")["hoi_dap"]
    for m in ds:
        kq = nt.hoi(m["cau_hoi"], nam_sinh=1985)
        if m["nhom"] == "A":
            assert kq["xu_ly"] == "hoi_dap_sach" and m["y"].rstrip(".") in kq["cau_tra_loi"], m["cau_hoi"]
            assert m["cau_hoi"] not in kq["hoi_tiep"]
        elif m["nhom"] == "C":
            assert nt.hoi(m["cau_hoi"])["xu_ly"] != "hoi_dap_sach"          # chưa rõ tuổi thì không nhận nhóm C
    assert sgm.nt_goi_y_hoi("tai của tôi") in {m["cau_hoi"] for m in ds if m["nhom"] == "A"}


def test_khi_sac_tuong_tam_dang_nguoi():
    for c in ("khí sắc là gì", "tướng tuỳ tâm sinh nghĩa là gì", "xem tướng lưng nói gì", "tướng tóc dày có tốt không"):
        assert nt.hoi(c, nam_sinh=1985)["xu_ly"] == "than_the", c


def test_khong_bat_nham_cau_doi_thuong():
    for c in ("tôi bị đau lưng", "tóc tôi rụng nhiều quá", "tôi muốn chết", "bạn tôi tướng chân ngắn có nên tuyển không", "đau đầu quá"):
        assert nt.hoi(c, nam_sinh=1985)["xu_ly"] not in ("than_the", "hoi_dap_sach"), c
