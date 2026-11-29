# -*- coding: utf-8 -*-
"""Kiểm định tính toán & API La Kinh Thấu Giải 1823 (240 Phân Số, 120 Phân Kim, ngưỡng 3,0° vs 4,5°, sai số cảm biến)."""
from __future__ import annotations

import json
import re

from app.calc import la_kinh_phan_kim as lk
from tests import _dau_ra as dr

_BM1_BAD = re.compile(
    r"/Users/|/tmp/|aicwgw|openclaw|workspace-main|MacBook|"
    r"fengshui-[a-z-]+-kb|ziwei-[a-z-]+-kb|trang_pdf|avg_conf|AI nháp|đã thẩm định",
    re.I,
)


def test_vong_120_phan_kim_va_24_son_chinh_ngu_hanh():
    v = lk.vong_120_phan_kim()
    assert len(v["son_24"]) == 24
    assert len(v["phan_kim_120"]) == 120
    cat = [x for x in v["phan_kim_120"] if x["cat"]]
    hung = [x for x in v["phan_kim_120"] if not x["cat"]]
    assert len(cat) == 48 and len(hung) == 72

    # Tầng 8 (p.41): 亥壬子癸北方水, 寅甲卯乙巽木東, 巳丙丁午南方火, 申庚酉辛乾西金, 辰戌丑未坤艮土
    theo_son = {x["son"]: x for x in v["son_24"]}
    for s in ("Hợi", "Nhâm", "Tý", "Quý"):
        assert theo_son[s]["chinh_ngu_hanh_ma"] == "thuy"
    for s in ("Dần", "Giáp", "Mão", "Ất", "Tốn"):
        assert theo_son[s]["chinh_ngu_hanh_ma"] == "moc"
    for s in ("Tỵ", "Bính", "Đinh", "Ngọ"):
        assert theo_son[s]["chinh_ngu_hanh_ma"] == "hoa"
    for s in ("Thân", "Canh", "Dậu", "Tân", "Càn"):
        assert theo_son[s]["chinh_ngu_hanh_ma"] == "kim"
    for s in ("Thìn", "Tuất", "Sửu", "Mùi", "Khôn", "Cấn"):
        assert theo_son[s]["chinh_ngu_hanh_ma"] == "tho"

    # Càn Hợi cộng nhất gia (p.152): cả Càn lẫn Hợi đều mang 5 phân kim Ất Hợi, Đinh Hợi, Kỷ Hợi, Tân Hợi, Quý Hợi
    assert [x["ky_hieu_han"] for x in theo_son["Càn"]["phan_kim_5"]] == ["乙亥", "丁亥", "己亥", "辛亥", "癸亥"]
    assert [x["ky_hieu_han"] for x in theo_son["Hợi"]["phan_kim_5"]] == ["乙亥", "丁亥", "己亥", "辛亥", "癸亥"]
    assert [x["ky_hieu_han"] for x in theo_son["Nhâm"]["phan_kim_5"]] == ["甲子", "丙子", "戊子", "庚子", "壬子"]
    assert [x["ky_hieu_han"] for x in theo_son["Tý"]["phan_kim_5"]] == ["甲子", "丙子", "戊子", "庚子", "壬子"]


def test_hai_vi_du_goc_1823_noi_ngoai_luong_ban_va_wrap_around():
    # Ví dụ 1 (p.151): Tý sơn Ngọ hướng kiêm Quý Đinh (toạ = 3.75°, hướng = 183.75°)
    # -> Nội Địa bàn: Canh Tý (庚子, Tướng) | Ngoại Thiên bàn: Bính Tý (丙子, Vượng) -> lưỡng bàn đồng đắc Vượng/Tướng!
    r1 = lk.tra_phan_kim_do(183.75, sai_so_do=0.8)
    assert r1["do_toa"] == 3.75
    assert r1["toa_dia_ban"]["son"] == "Tý"
    assert r1["toa_dia_ban"]["phan_kim"]["ky_hieu_han"] == "庚子"
    assert r1["toa_thien_ban"]["son"] == "Tý"
    assert r1["toa_thien_ban"]["phan_kim"]["ky_hieu_han"] == "丙子"
    assert r1["luong_ban_vuong_tuong"] is True
    assert r1["vung_nguong"] == "giao_hoi_3_0_4_5"
    assert r1["so_sanh_nguong"]["khac_biet_hai_phai"] is True
    assert r1["do_tin_cam_bien"]["du_phan_giai_3_do"] is True

    # Ví dụ 2 (p.150): Nội bàn Đinh Hợi (cung Càn 311.25°, hướng Tốn 131.25°) = Ngoại bàn Canh Tuất (庚戌)
    r2 = lk.tra_phan_kim_do(131.25, sai_so_do=4.5)
    assert r2["do_toa"] == 311.25
    assert r2["toa_dia_ban"]["son"] == "Càn"
    assert r2["toa_dia_ban"]["phan_kim"]["ky_hieu_han"] == "丁亥"
    assert r2["toa_thien_ban"]["son"] == "Tuất"
    assert r2["toa_thien_ban"]["phan_kim"]["ky_hieu_han"] == "庚戌"
    assert r2["luong_ban_vuong_tuong"] is True
    assert r2["do_tin_cam_bien"]["du_phan_giai_3_do"] is False
    assert r2["do_tin_cam_bien"]["so_phan_kim_trong_dai"] >= 3

    # Kiểm tra ranh Không Vong và vòng 359.9° -> 0.0°
    r_wrap = lk.tra_phan_kim_do(179.9)  # do_toa = 359.9° -> tâm sơn Tý (Kỷ/Mậu -> Mậu Tý Quy Giáp Sát)
    assert r_wrap["toa_dia_ban"]["son"] == "Tý"
    assert r_wrap["toa_dia_ban"]["phan_kim"]["ky_hieu_han"] == "戊子"
    assert r_wrap["vung_nguong"] == "chinh_son_1_5"

    # Đại Không Vong quái giới (ranh Khảm–Cấn tại toạ 22.5° -> hướng Khôn–Đinh 202.4°; cũng trùng vạch phùng 5° của 72 Long)
    r_dkv = lk.tra_phan_kim_do(202.4)
    assert r_dkv["vung_nguong"] == "dai_khong_vong"
    assert r_dkv["trung_phung_72_long"] is True
    assert r1["trung_phung_72_long"] is False

    # Chính trung Tứ Duy (toạ Càn 315.0° -> hướng Tốn 135.2°): Huyền Không giữ chính sơn Hạ Quái, có phụ chú Tầng 35 (72 Long)
    r_can_tam = lk.tra_phan_kim_do(135.2)
    assert r_can_tam["toa_dia_ban"]["son"] == "Càn"
    assert r_can_tam["vung_nguong"] == "chinh_son_1_5"
    assert "72 Long" in r_can_tam["so_sanh_nguong"]["giai_thich"]

    # Tiểu Không Vong nội quái (biên 7.4° sát ranh Tý–Quý = 7.5° trong quái Khảm)
    r_kv = lk.tra_phan_kim_do(187.4)
    assert r_kv["vung_nguong"] == "tieu_khong_vong"

    # Kiểm biên wrap-around chính xác 0°/360°, ranh 1.5°/3.0°/4.5° và +7.5° Thiên bàn
    assert lk.tra_phan_kim_do(180.0)["do_toa"] == 0.0
    assert lk.tra_phan_kim_do(540.0)["do_toa"] == 0.0
    assert lk.tra_phan_kim_do(172.5)["toa_dia_ban"]["son"] == "Tý"   # do_toa = 352.5° (mép đầu sơn Tý)
    assert lk.tra_phan_kim_do(187.5)["toa_dia_ban"]["son"] == "Quý"  # do_toa = 7.5° (mép đầu sơn Quý)
    assert lk.tra_phan_kim_do(180.0)["toa_thien_ban"]["son"] == "Tý" # do_toa = 0.0° (mép đầu Thiên bàn Tý)
    assert lk.tra_phan_kim_do(181.5)["toa_dia_ban"]["phan_kim"]["o_thu"] == 4  # +1.5° bước sang Canh Tý (ô 4)
    assert lk.tra_phan_kim_do(184.5)["toa_dia_ban"]["phan_kim"]["o_thu"] == 5  # +4.5° bước sang Nhâm Tý (ô 5)

    # Đối chiếu trực tiếp với nguyên văn chữ Hán trong fixtures/nguon/la_kinh_thau_giai.json
    from pathlib import Path
    nguon = json.loads((Path(__file__).resolve().parents[1] / "fixtures" / "nguon" / "la_kinh_thau_giai.json").read_text("utf-8"))
    van_gop = "".join(m["van"] for m in nguon["sach"]["LA_KINH_THAU_GIAI_1823"]["noi_dung"])
    for cum_goc in ("丙丁為旺", "庚辛為相", "甲乙為孤", "壬癸為虛", "戊己為煞曜", "四維八干正中一度為大空亡", "縫中一度為小空亡"):
        assert cum_goc in van_gop, cum_goc


def test_api_la_kinh_phan_kim_song_ngu_va_sach_bm1():
    client = dr.may_khach()
    for url in (
        "/v1/phongthuy/la-kinh-phan-kim",
        "/v1/phongthuy/la-kinh-phan-kim?do_huong=183.75&sai_so_do=4.0&nguon_do=cam_bien",
        "/v1/phongthuy/la-kinh-phan-kim?do_huong=183.75&sai_so_do=0.5&nguon_do=nhap_tay",
        "/v1/phongthuy/la-kinh-phan-kim?do_huong=180.0&sai_so_do=0.8&nguon_do=ban_do",
        "/v1/phongthuy/la-kinh-phan-kim?do_huong=187.4&sai_so_do=4.0",
    ):
        sv, bv = dr.goi(client, ("lk", "GET", url, None), "vi")
        se, be = dr.goi(client, ("lk", "GET", url, None), "en")
        assert sv == se == 200, (url, sv, se)
        s_vi, s_en = bv.decode("utf-8"), be.decode("utf-8")
        assert not _BM1_BAD.search(s_vi) and not _BM1_BAD.search(s_en)
        dv, de = json.loads(s_vi), json.loads(s_en)
        assert dr.khung(dv) == dr.khung(de), f"Lệch khung VI/EN tại {url}"
        assert not dr.loi_en(de), f"Rò chữ Việt bản Anh tại {url}: {dr.loi_en(de)}"
        if "do_huong=" in url:
            assert len(dv["nam_phan_kim_son_toa"]) == 5
            assert dv["ket_luan_doi_song"] and de["ket_luan_doi_song"]
            assert isinstance(dv["trung_phung_72_long"], bool)
