# -*- coding: utf-8 -*-
"""BA-6 — Phong thuỷ cho ba bản /ko, /zh-hant, /zh-hans: mọi route của mảng không lẫn chữ Việt / chữ Anh, và cùng mức với bản Việt
(ngôn ngữ chỉ đổi chữ). Quét rộng hơn: BA_BAN_SO_LA=60 pytest tests/test_ba6_phong_thuy.py."""
import random
import re

import pytest

from app import ngon_ngu

from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, NOI, SO_LA, _anh, _muc

QUAI = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"]
VAT = ["cua_chinh", "phong_ngu_chinh", "bep", "ve_sinh", "ban_tho", "cau_thang", "ban_cong"]
HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"]


# Trường MÃ web tự đổi ra tên (`huongTen`, `quaiTen`): bản Anh cũng nhận nguyên mã.
MA = re.compile(r"\.(huong\.(cua|chu|bep)|cap\[\]\.(tu|den)|sat_ranh_8|luu_nguyet\[\]\.cung): ")


def _bo_sach(x):
    """Phần chỉ bản Việt có: câu sách xưa (mức nhóm A / B / C) và hộp Tuổi làm nhà (tục Việt Nam, `ngon_ngu.co_tuc`)."""
    if isinstance(x, dict):
        return {k: _bo_sach(v) for k, v in x.items() if k not in ("sach_ghi", "sach_xua", "sach", "tam_yeu", "tuoi_lam_nha")}
    return [_bo_sach(v) for v in x if not (isinstance(v, dict) and str(v.get("tieu_de", "")).startswith("Tuổi làm nhà"))] if isinstance(x, list) else x


def _luot(r):
    """Mọi route phongthuy với dữ liệu ngẫu nhiên (có hạt giống)."""
    dm = C.get("/v1/phongthuy/bo-cuc/danh-muc").json()
    ma_dh = [d["ma"] for d in dm["dau_hieu"]]
    ra = [(d, None) for d in ("/v1/phongthuy/bo-cuc/danh-muc", "/v1/phongthuy/cung-phi", "/v1/phongthuy/hoi-gi", "/v1/phongthuy/tam-yeu/la-ban-24-son")]
    ra += [(f"/v1/phongthuy/do-thi/{y['ma']}", None) for y in C.get("/v1/y-dinh").json()["y_dinh"]]
    ra += [("/v1/phongthuy/huong-ban-do", {"tam": [37.5665, 126.9780], "truoc": [37.5660, 126.9785]})]
    for i in range(SO_LA * 4):
        sinh = {"birth_date": f"{r.randint(1945, 2005)}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}", "gender": r.choice(["nam", "nu"])}
        if i % 9 == 8:
            sinh["birth_date"] = "2014" + sinh["birth_date"][4:]
        do, xay, xem = round(r.uniform(0, 359.9), 1), r.randint(1966, 2026), f"2026-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}"
        bc = {"phien_ban": "0.2", "loai_nha": r.choice(["nha_pho", "can_ho"]), "huong_nha_do": do,
              "vi_tri": {p: r.choice(HUONG) for p in dm["phong"] if r.random() < 0.8},
              "dau_hieu": {m: {"co": True} for m in r.sample(ma_dh, 5)}}
        nha = {"huong_do": do, "nam_xay": xay, "bo_cuc": bc}
        ra += [("/v1/phongthuy/menh-quai", {**sinh, "moc_nam": r.choice(["lap_xuan", "tet_trung"])}),
               ("/v1/phongthuy/do-huong", {"do_huong": do, "sinh": sinh}),
               ("/v1/phongthuy/do-huong", {"mau": [(do + r.uniform(-5, 5)) % 360 for _ in range(20)], "sinh": sinh}),
               ("/v1/phongthuy/bo-cuc", {"bo_cuc": bc, "sinh": sinh, "goc_nhin": r.choice(["sach_xua", "doi_song"])}),
               ("/v1/phongthuy/luan-giai", {"sinh": sinh, "nha": nha, "ngay_xem": xem, "goc_nhin": r.choice(["sach_xua", "doi_song"]),
                                            "thanh_vien": [{"birth_year": r.randint(1950, 2015), "gender": r.choice(["nam", "nu"]), "vai": r.choice(["vo", "chong", "con", "cha_me"])}],
                                            **({"y_dinh": r.choice(["suc_khoe", "kinh_doanh_tien", "tinh_cam"])} if i % 2 else {})}),
               ("/v1/phongthuy/huyen-khong", {"nam_xay": xay, "do": do, "nam_xem": r.choice([2026, 2027])}),
               ("/v1/phongthuy/thang-nay", {"huong_do": do, "nam_xay": xay, "ngay_xem": xem}),
               ("/v1/phongthuy/viec-tuan", {"dau_hieu": r.sample(ma_dh, 3), "loai_nha": bc["loai_nha"], "ngay_xem": xem, "bo_cuc": bc}),
               ("/v1/phongthuy/hai-cung", {"a": {"nam": r.randint(1950, 2005), "gioi_tinh": "nam"}, "b": {"nam": r.randint(1950, 2005), "gioi_tinh": "nu"}}),
               (f"/v1/phongthuy/la-kinh-phan-kim?do_huong={do}&sai_so_do={r.choice([0.5, 1, 3])}", None),
               (f"/v1/phongthuy/tam-yeu/so-do?cua={r.choice(QUAI)}&chu={r.choice(QUAI)}&bep={r.choice(QUAI)}&nam_sinh={sinh['birth_date'][:4]}"
                f"&gioi_tinh={sinh['gender']}&so_lop={r.randint(1, 12)}&lop_chu=1", None),
               ("/v1/phongthuy/vi-tri-vat", {"huong_nha_do": do, "khung": {"rong": 5, "sau": 15}, "nam_xay": xay, "sinh": sinh,
                                             "tang": [{"so": 1, "vat": [{"loai": v, "diem": [round(r.random(), 2), round(r.random(), 2)]} for v in VAT]},
                                                      {"so": 2, "vat": [{"loai": v, "diem": [round(r.random(), 2), round(r.random(), 2)]} for v in VAT[:3]]}]})]
        ra += [("/v1/phongthuy/hoi-gi", {"ma": m, "nha": nha, "sinh": sinh, "nguoi_2": {"nam": 1990, "gioi_tinh": "nu"}, "ngay_xem": xem})
               for m in ("cua_chinh", "bo_cuc", "gia_dinh", "han_nam", "so_sanh", "mo_quan")]
    return ra


@pytest.mark.parametrize("nn", list(NOI))
def test_moi_route_sach_chu_va_cung_muc(nn):
    loi, hong = {}, {}
    for duong, than in _luot(random.Random(61)):
        goi = lambda n: C.post(duong, json=than, headers={"x-ngon-ngu": n}) if than else C.get(duong, headers={"x-ngon-ngu": n})
        k, v = goi(nn), goi("vi")
        ten = duong.split("?")[0]
        if k.status_code != 200 or v.status_code != 200:
            hong.setdefault(ten, (k.status_code, v.status_code, k.text[:200]))
            continue
        for e in loi_en(k.json(), than or {}, 40) + _anh(k.json())[:20]:
            if not MA.search(e := re.sub(r"\[\d+\]", "[]", e)):
                loi.setdefault(e, ten)
        if _muc(_bo_sach(k.json())) != _muc(_bo_sach(v.json())):
            loi.setdefault("KHÁC MỨC với bản Việt", ten)
    assert not hong, hong
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:80])


def test_can_chi_viet_lien_va_tet_theo_lich_nguoi_doc():
    """Chữ Hán / Hàn viết can chi liền nhau ("丁未", "정미"); mốc năm nêu Tết theo âm lịch của người đọc (Seollal 7/2/2027)."""
    from app.luangiai import phongthuy_hien, tuoi_dan_gian
    goc = tuoi_dan_gian.han_nam_luan(2027)
    for nn, cc, tet in (("ko", "정미", "2027년 2월 7일"), ("zh-hant", "丁未", "2027年2月6日")):
        with ngon_ngu.dung(nn):
            moc = phongthuy_hien.han_nam(goc)["moc"]
        assert cc in moc and tet in moc, moc
