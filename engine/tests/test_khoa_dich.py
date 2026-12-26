# -*- coding: utf-8 -*-
"""NN-1 — khoá dịch: câu Việt đổi thì câu dịch phải được đọc lại; danh sách Việt chèn / xoá mục thì bản dịch đi theo NỘI DUNG."""
import random

import pytest

from app.chuyen_ngu import khoa as K
from app.kb import nap
from scripts import khoa_dich as S

VI = {"muc": [{"ma": "a", "ten": "một", "y": "câu một"}, {"ma": "b", "ten": "hai", "y": "câu hai"}, {"ma": "c", "ten": "ba", "y": "câu ba"}],
      "chu": ["sáng", "trưa", "tối"], "so": 3}
EN = {"_trang_thai": "bien_tap", "muc": [{"ten": "one", "y": "line one"}, {"ten": "two", "y": "line two"}, {"ten": "three", "y": "line three"}],
      "chu": ["morning", "noon", "night"]}


def _chep(**doi):
    import copy
    d = copy.deepcopy(VI)
    d.update(doi)
    return d


def _hien(vi, phu):
    return nap.gop(vi, phu)


# ------------------------------------------------------------------ cửa trên kho thật
@pytest.mark.parametrize("nn", sorted(p.name for p in S.KHOA.iterdir() if p.is_dir()))
def test_kho_that_khong_co_cau_dich_cu(nn):
    hong = {}
    for ten in S.cac_tep(nn):
        r = {k: [S.chuoi(d[0] if k == "lech" else d) for d in v][:5] for k, v in S.soat_tep(ten, nn).items() if v}
        if r:
            hong[ten] = r
    assert not hong, (f"Bản dịch {nn} chưa theo kịp bản Việt: {hong}\nSửa câu dịch rồi `PYTHONPATH=. python scripts/khoa_dich.py --dong-bo`; "
                      "câu dịch vẫn đúng ý thì đọc xong mới `--xac-nhan tệp:đường`.")


def test_moi_ngon_ngu_co_ban_phu_deu_co_khoa():
    co = {p.parent.name for p in nap.DATA.glob("*/*.json") if (nap.DATA / p.name).exists()}
    assert co <= {p.name for p in S.KHOA.iterdir()}


# ------------------------------------------------------------------ dấu vân tay
def test_van_tay_bo_qua_khac_biet_khong_doi_nghia():
    assert K.van_tay("Hoá Lộc,  thuỷ") == K.van_tay("Hóa Lộc, thủy")
    assert K.van_tay("ma") != K.van_tay("má") and K.van_tay("dan") != K.van_tay("dân") and K.van_tay("nên làm") != K.van_tay("nên tránh")


# ------------------------------------------------------------------ phân biệt câu cũ / đã dịch lại
def test_cau_viet_doi_ma_cau_dich_dung_yen_la_cu():
    kh = K.dung(VI, EN)
    assert not any(K.soat(VI, EN, kh).values())
    vi = _chep(chu=["sáng", "giữa trưa nắng", "tối"])
    assert K.soat(vi, EN, kh)["cu"] == [("chu", 1)]
    en = {**EN, "chu": ["morning", "high noon", "night"]}                       # dịch lại → hết cũ, chỉ còn phải ghi khoá
    r = K.soat(vi, en, kh)
    assert not r["cu"] and r["chua_ghi"] == [("chu", 1)]


def test_dong_bo_khong_tu_nhan_cau_cu_la_dung():
    kh = K.dung(VI, EN)
    vi = _chep(chu=["sáng", "giữa trưa nắng", "tối"])
    kh2 = K.dung(vi, EN, kh, set(K.soat(vi, EN, kh)["cu"]))
    assert K.soat(vi, EN, kh2)["cu"] == [("chu", 1)]


# ------------------------------------------------------------------ dời theo nội dung
def test_chen_giua_danh_sach_truoc_kia_lech_nay_theo_noi_dung():
    vi = _chep(muc=[VI["muc"][0], {"ma": "moi", "ten": "mới", "y": "câu mới"}, *VI["muc"][1:]], chu=["rạng đông", *VI["chu"]])
    assert _hien(vi, EN)["muc"][1]["ten"] == "two"                               # lỗi cũ: mục mới mang câu dịch của "hai"
    en, kh = K.doi_cho(vi, EN, K.dung(VI, EN))
    ra = _hien(vi, en)
    assert [m["ten"] for m in ra["muc"]] == ["one", "mới", "two", "three"] and ra["chu"] == ["rạng đông", "morning", "noon", "night"]
    assert not K.soat(vi, en, kh)["cu"]


def test_xoa_doi_cho_va_sua_cung_luc():
    m = VI["muc"]
    vi = _chep(muc=[m[2], {**m[0], "y": "câu một đã viết lại"}])                  # xoá "hai", đưa "ba" lên đầu, sửa "một"
    en, kh = K.doi_cho(vi, EN, K.dung(VI, EN))
    assert [x["ten"] for x in _hien(vi, en)["muc"]] == ["three", "one"]
    assert K.soat(vi, en, kh)["cu"] == [("muc", 1, "y")]                          # câu sửa vẫn được báo ở chỗ MỚI


def test_sua_tai_cho_khong_bi_doi():
    nk: list = []
    vi = _chep(chu=["sáng", "đổi hẳn nội dung", "tối"])
    en, kh = K.doi_cho(vi, EN, K.dung(VI, EN), nhat_ky=nk)
    assert en == EN and not nk and K.soat(vi, en, kh)["cu"] == [("chu", 1)]


def test_danh_sach_tu_khoa_rieng_cua_ngon_ngu_kia_khong_bi_dung_toi():
    vi, en = {"nhan": ["tiền", "lương"]}, {"nhan": ["money", "salary", "pay", "income"]}
    assert not K.dung(vi, en) and not list(K.cap(vi, en))


def test_xao_ngau_nhien_khong_bao_gio_gan_nham_ma_im_lang():
    """Tính chất: chèn / xoá / đổi chỗ bất kỳ → mỗi câu dịch hoặc đứng đúng câu Việt của nó, hoặc bị báo là CŨ. (Xoá một mục rồi
    thêm mục khác đúng chỗ ấy không phân biệt được với sửa tại chỗ — phải báo để người đọc, không được lặng lẽ nhận.)"""
    r = random.Random(7)
    for _ in range(300):
        n = r.randint(1, 9)
        goc = [{"ten": f"tên {i}", "con": [f"ý {i}.{j}" for j in range(r.randint(0, 3))]} for i in range(n)]
        phu = [{"ten": f"T{i}", "con": [f"P{i}.{j}" for j in range(len(m["con"]))]} for i, m in enumerate(goc)]
        dich = {m["ten"]: p["ten"] for m, p in zip(goc, phu)} | {a: b for m, p in zip(goc, phu) for a, b in zip(m["con"], p["con"])}
        moi = [m for m in goc if r.random() > 0.25]
        r.shuffle(moi)
        for k in range(r.randint(0, 3)):
            moi.insert(r.randint(0, len(moi)), {"ten": f"thêm {k}", "con": [f"ý thêm {k}"]})
        en, kh = K.doi_cho({"m": moi}, {"m": phu}, K.dung({"m": goc}, {"m": phu}))
        bao = set(K.soat({"m": moi}, en, kh)["cu"])
        for d, v, p in K.cap({"m": moi}, en):
            assert (dich.get(v) == p) != (d in bao), (d, v, p)
