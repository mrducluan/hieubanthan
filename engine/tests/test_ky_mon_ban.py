# -*- coding: utf-8 -*-
"""KM-1 — phép lập bàn Kỳ Môn theo giờ (`calc/ky_mon.py`). Viết TRƯỚC hàm.

Golden lấy từ CHÍNH sách: bảng 18 cục × 60 giờ và hai ví dụ lập bàn năm Vạn Lịch Kỷ Sửu (1589) của
《欽定古今圖書集成》 (kho nguồn `ky_mon_co_kim_do_thu.json`), rút bằng `scripts/_generate_ky_mon_golden.py`."""
import datetime as dt
import functools
import json
from pathlib import Path

import pytest

from app.calc import ky_mon as km

GOLDEN = json.loads((Path(__file__).parent.parent / "fixtures" / "golden" / "ky_mon_18_cuc.json").read_text("utf-8"))


def test_bang_cuc_theo_tiet_khop_72_de_muc_cua_sach():
    """Đầu mỗi cục sách kê bốn «tiết + nguyên» dùng cục ấy → đủ 24 tiết × 3 nguyên."""
    thay = {}
    for c in GOLDEN["cuc"]:
        for x in c["tiet"]:
            thay[(x["tiet"], x["nguyen"])] = (c["duong"], c["cuc"])
    assert len(thay) == 72
    for (tiet, nguyen), (duong, cuc) in thay.items():
        assert km.CUC_TIET[tiet][nguyen] == cuc, (tiet, nguyen)
        assert km.la_duong_don(tiet) is duong, tiet


def test_dia_ban_la_hoan_vi_chin_can():
    for duong in (True, False):
        for cuc in range(1, 10):
            db = km.dia_ban(cuc, duong)
            assert sorted(db) == list(range(1, 10)) and sorted(db.values()) == sorted(km.NGHI_KY)
            assert db[cuc] == "Mậu"


LECH = json.loads((Path(__file__).parent.parent / "fixtures" / "golden" / "ky_mon_18_cuc_lech.json").read_text("utf-8"))["lech"]


def test_18_cuc_60_gio_khop_bang_sach():
    """1.066 dòng giờ đọc được của bảng: sao trực phù + cung tới, cửa trực sử + cung tới, bốn thần, ba cặp cửa – cung.
    Ô lệch (dưới 2,5 % mỗi loại) là chữ chép lệch một ô — ghim ở `ky_mon_18_cuc_lech.json` để bắt ô lệch mới."""
    dem, lech = 0, {"sao": [], "cua": [], "sao_cung": [], "cua_cung": [], "than": [], "cua_vi": []}
    for c in GOLDEN["cuc"]:
        for h in c["hang"]:
            b = km.ban_gio(c["cuc"], c["duong"], h["gio"])
            khoa = [c["duong"], c["cuc"], h["gio"]]
            dem += 1
            if b["truc_phu"]["sao_so"] != h["sao"]:
                lech["sao"].append(khoa)
            if b["truc_su"]["cua_so"] != h["cua"]:
                lech["cua"].append(khoa)
            if b["truc_phu"]["cung_goc"] != h["sao_cung"]:
                lech["sao_cung"].append(khoa)
            if b["truc_su"]["cung_goc"] != h["cua_cung"]:
                lech["cua_cung"].append(khoa)
            vi_than = {v["than_ma"]: k for k, v in b["cung"].items() if v.get("than_ma")}
            sai = [m for m in ("thien", "dia", "am", "hop") if vi_than[m] != h["than"][m]]
            if sai:
                assert len(sai) <= 2, (khoa, sai)       # sai quy tắc thì lệch cả bốn vị trí
                lech["than"].append(khoa)
            vi_cua = {v["cua_so"]: k for k, v in b["cung"].items() if v.get("cua_so")}
            if any(vi_cua[cua] != cung for cua, cung in h["cua_vi"]):
                lech["cua_vi"].append(khoa)
    assert dem == 1066  # tổng đúng số dòng giờ trong ky_mon_18_cuc.json (18 cục × 60 giờ − 14 dòng khuyết bản in)
    assert lech["sao"] == [] and lech["cua"] == []      # tên sao trực phù, cửa trực sử: khớp mọi dòng
    for truong in ("sao_cung", "cua_cung", "than", "cua_vi"):
        assert lech[truong] == LECH[truong], truong
        assert len(lech[truong]) <= dem * 0.025, (truong, len(lech[truong]))


def _gio(ten):
    can, chi = ten.split(" ")
    return (6 * km.CAN.index(can) - 5 * km.CHI.index(chi)) % 60


def test_vi_du_1_cua_sach_sieu_than_1589():
    """«萬曆己丑年正月初二庚戌日辛巳時 … 符頭係己酉 … 雨水節上局乃超神»: Vũ thuỷ thượng nguyên → dương độn cục 9.
    (Phép tính tiết khí của engine chỉ hợp lệ từ 1860 nên bàn năm 1589 thử qua `ban_gio` với cục sách nêu.)"""
    assert km.CUC_TIET[4][0] == 9 and km.la_duong_don(4)
    b = km.ban_gio(9, True, _gio("Tân Tỵ"))
    # 戊在離己在坎庚在坤辛在震壬在巽癸在中宮 · 乙在艮丙在兌丁在乾
    assert [b["cung"][k]["dia_ban"] for k in (9, 1, 2, 3, 4, 5, 8, 7, 6)] == ["Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý", "Ất", "Bính", "Đinh"]
    assert b["tuan_thu"] == "Giáp Tuất" and b["truc_phu"]["sao"] == "Thiên Bồng" and b["truc_su"]["cua"] == "Hưu"
    # 天蓬直符加在地盤震宮順數任在巽 衝在離 輔在坤 英在兌 芮在乾 柱在坎 心在艮
    assert {k: b["cung"][k]["sao"] for k in (3, 4, 9, 2, 7, 6, 1, 8)} == {
        3: "Thiên Bồng", 4: "Thiên Nhậm", 9: "Thiên Xung", 2: "Thiên Phụ", 7: "Thiên Anh", 6: "Thiên Nhuế", 1: "Thiên Trụ", 8: "Thiên Tâm"}
    # 任帶艮之乙奇到巽 · 柱帶兌之丙奇到坎 · 心帶乾之丁奇到艮
    assert (b["cung"][4]["thien_ban"], b["cung"][1]["thien_ban"], b["cung"][8]["thien_ban"]) == ("Ất", "Bính", "Đinh")
    # 休門加地盤之艮順數生在震傷在巽杜在離景在坤死在兌驚在乾開在坎
    assert {k: b["cung"][k]["cua"] for k in (8, 3, 4, 9, 2, 7, 6, 1)} == {
        8: "Hưu", 3: "Sinh", 4: "Thương", 9: "Đỗ", 2: "Cảnh", 7: "Tử", 6: "Kinh", 1: "Khai"}
    # 直符在震宮順數螣蛇在巽太陰在離六合在坤勾陳在兌朱雀在乾九地在坎九天在艮
    assert {k: b["cung"][k]["than"] for k in (3, 4, 9, 2, 7, 6, 1, 8)} == {
        3: "Trực Phù", 4: "Đằng Xà", 9: "Thái Âm", 2: "Lục Hợp", 7: "Câu Trần", 6: "Chu Tước", 1: "Cửu Địa", 8: "Cửu Thiên"}


def test_vi_du_2_cua_sach_tri_nhuan_tiep_khi_1589():
    """«十月二十九癸卯日已交大雪 … 從十月二十日甲午為大雪超神上局 … 符已超節九日正當置閏 … 自初五日己酉至初九日癸丑
    為大雪閏奇上局 … 直到二十日甲子方作冬至上局»: đếm ngày theo chính lời sách (tháng Mười đủ 30 ngày)."""
    phu_dau, dai_tuyet = 20, 29                                   # ngày 20 và 29 tháng Mười
    assert km.co_dat_nhuan(dai_tuyet, phu_dau) and not km.co_dat_nhuan(dai_tuyet, phu_dau + 1)
    mung = lambda d: 30 + d - phu_dau                             # ngày mùng d tháng Mười một cách phù đầu bao nhiêu ngày
    assert km.xep_tri_nhuan(25 - phu_dau, 23, True) == (23, 1, False)      # 二十五日己亥大雪中局
    assert km.xep_tri_nhuan(mung(6), 23, True) == (23, 0, True)            # mùng 6 Canh Tuất: Đại tuyết nhuận, thượng
    assert km.xep_tri_nhuan(mung(10), 23, True) == (23, 1, True)           # 初十日甲寅 … 閏奇中局
    assert km.xep_tri_nhuan(mung(15), 23, True) == (23, 2, True)           # 十五日己未 … 閏奇下局
    assert km.xep_tri_nhuan(mung(20), 23, True) == (0, 0, False)           # 二十日甲子方作冬至上局
    assert km.CUC_TIET[23][0] == 4 and not km.la_duong_don(23)
    b = km.ban_gio(4, False, _gio("Mậu Dần"))
    # 戊在巽己在震庚在坤辛在坎壬在離癸在艮乙奇在中宮寄坤丙奇在乾丁奇在兌
    assert [b["cung"][k]["dia_ban"] for k in (4, 3, 2, 1, 9, 8, 5, 6, 7)] == ["Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý", "Ất", "Bính", "Đinh"]
    assert b["truc_phu"]["sao"] == "Thiên Xung" and b["truc_su"]["cua"] == "Thương"
    # 天衝直符加巽輔在離英在坤芮在兌柱在乾心在坎蓬在艮任在震
    assert {k: b["cung"][k]["sao"] for k in (4, 9, 2, 7, 6, 1, 8, 3)} == {
        4: "Thiên Xung", 9: "Thiên Phụ", 2: "Thiên Anh", 7: "Thiên Nhuế", 6: "Thiên Trụ", 1: "Thiên Tâm", 8: "Thiên Bồng", 3: "Thiên Nhậm"}
    # 芮帶中宮之乙奇到兌 · 柱帶兌之丁奇到乾 · 心帶乾之丙奇到坎
    assert b["cung"][7]["thien_ban_ky"] == "Ất" and b["cung"][6]["thien_ban"] == "Đinh" and b["cung"][1]["thien_ban"] == "Bính"
    # 傷門加艮杜在震景在巽死在離驚在坤開在兌休在乾生在坎
    assert {k: b["cung"][k]["cua"] for k in (8, 3, 4, 9, 2, 7, 6, 1)} == {
        8: "Thương", 3: "Đỗ", 4: "Cảnh", 9: "Tử", 2: "Kinh", 7: "Khai", 6: "Hưu", 1: "Sinh"}
    # 直符在巽逆行螣蛇在震太陰在艮六合在坎勾陳在乾朱雀在兌九地在坤九天在離
    assert {k: b["cung"][k]["than"] for k in (4, 3, 8, 1, 6, 7, 2, 9)} == {
        4: "Trực Phù", 3: "Đằng Xà", 8: "Thái Âm", 1: "Lục Hợp", 6: "Câu Trần", 7: "Chu Tước", 2: "Cửu Địa", 9: "Cửu Thiên"}


def test_tri_nhuan_do_vuot_luon_trong_khoang_hop_le():
    """Phù đầu đi trước tiết mốc nhiều nhất 14 ngày, đi sau nhiều nhất 7 ngày suốt 1890–2140 (dãy mốc đã hội tụ);
    nửa năm hè dài hơn nửa năm đông nên độ vượt có thể nhảy từ 8 lên 13 trước khi đặt nhuận."""
    _dau, moc = km._moc_tri_nhuan(7.0)
    thay_nhuan = 0
    for p, i, nhuan, j in moc:
        if 1890 <= dt.date.fromordinal(j).year <= 2139:
            assert -7 <= j - p <= 14, (dt.date.fromordinal(j), i, j - p)
            assert nhuan == (j - p >= 9)
            thay_nhuan += nhuan
    assert 80 <= thay_nhuan <= 100          # ~ một lần đặt nhuận mỗi 2,8 năm


@pytest.mark.parametrize("phep", ["sach_bo", "tri_nhuan"])
def test_ban_du_bo_va_tat_dinh(phep):
    t = dt.datetime(2026, 11, 18, 10, 30)
    a, b = km.lap_ban(t, phep=phep), km.lap_ban(t, phep=phep)
    assert a == b
    assert len([1 for v in a["cung"].values() if v.get("cua")]) == 8
    assert len([1 for v in a["cung"].values() if v.get("than")]) == 8
    assert sorted(v["sao_so"] for k, v in a["cung"].items() if k != 5) == [1, 2, 3, 4, 6, 7, 8, 9]
    assert a["cung"][5].get("cua") is None and a["cung"][5]["dia_ban"]


def test_sach_bo_theo_phu_dau_cua_ngay():
    # 18/11/2026 ngày Bính Thân, sau Lập đông: phù đầu Giáp Ngọ → thượng nguyên → âm độn cục 6
    b = km.lap_ban(dt.datetime(2026, 11, 18, 10, 30), phep="sach_bo")
    assert (b["can_chi"]["ngay"], b["phu_dau"], b["am_duong"], b["cuc"], b["nguyen"], b["tiet"]["ma"]) == (
        "Bính Thân", "Giáp Ngọ", "am", 6, "thuong", "lap_dong")


def test_gio_ty_muon_theo_hai_quy_uoc():
    t = dt.datetime(2026, 11, 18, 23, 30)
    a = km.lap_ban(t, gio_ty="da_ty")
    b = km.lap_ban(t, gio_ty="sang_ngay")
    assert a["can_chi"]["gio"] == b["can_chi"]["gio"] and a["can_chi"]["gio"].endswith("Tý")
    assert a["can_chi"]["ngay"] == "Bính Thân" and b["can_chi"]["ngay"] == "Đinh Dậu"
    assert a["ty_muon"] is True


def test_dau_vao_sai():
    with pytest.raises(ValueError):
        km.lap_ban(dt.datetime(2026, 1, 1, 10), phep="khac")
    with pytest.raises(ValueError):
        km.ban_gio(10, True, 0)
    with pytest.raises(ValueError):
        km.lap_ban(dt.datetime(1500, 1, 1, 10), phep="tri_nhuan")


# ---- Chứng minh các ô ghim là chữ chép lệch bằng CHÍNH bảng sách (không dựa vào engine), hai chiều.
CAN_HAN, CHI_HAN = "甲乙丙丁戊己庚辛壬癸", "子丑寅卯辰巳午未申酉戌亥"


def _can_chi(gio: int) -> str:
    return CAN_HAN[gio % 10] + CHI_HAN[gio % 12]


def _ke(cung: int, duong: bool, buoc: int = 1) -> int:
    """Cung kế tiếp trên vòng 1..9 (dương tiến, âm lùi)."""
    return (cung - 1 + (buoc if duong else -buoc)) % 9 + 1


def _du_kien_sao_cung(c: dict) -> dict[int, int]:
    """Cung trực phù = chỗ của can giờ trên địa bàn, cố định trong cả cục; giờ Giáp ẩn dưới nghi của tuần
    (Mậu, Kỷ, Canh, Tân, Nhâm, Quý = can 4..9). → cung đa số của mọi giờ cùng "can hiện" trong bảng sách."""
    nhom: dict[int, list[int]] = {}
    for h in c["hang"]:
        can = h["gio"] % 10 or 4 + h["gio"] // 10
        nhom.setdefault(can, []).append(h["sao_cung"])
    da_so = {k: max(set(v), key=v.count) for k, v in nhom.items()}
    return {h["gio"]: da_so[h["gio"] % 10 or 4 + h["gio"] // 10] for h in c["hang"]}


def _cung_bang(a: int, b: int) -> bool:
    return a == b or {a, b} == {2, 5}          # Thiên Cầm ở cung giữa gửi Khôn


def test_o_lech_sao_cung_trai_cac_gio_cung_can_cua_chinh_bang_sach():
    """Ô ghim sao_cung ⇔ ô ghi cung khác với mọi giờ cùng can của cục (hai chiều: không ô nào khác lệch)."""
    pin = {tuple(k) for k in LECH["sao_cung"]}
    lech = set()
    for c in GOLDEN["cuc"]:
        dk = _du_kien_sao_cung(c)
        for h in c["hang"]:
            if not _cung_bang(h["sao_cung"], dk[h["gio"]]):
                lech.add((c["duong"], c["cuc"], h["gio"]))
    assert lech == pin


def _pha_chuoi_cua_cung(c: dict) -> set[tuple[int, int]]:
    """Cặp giờ liền nhau trong cùng tuần mà cung trực sử không đi đúng một bước (dương +1, âm −1)."""
    bang = {h["gio"]: h["cua_cung"] for h in c["hang"]}
    return {(g, g + 1) for g in bang if g % 10 < 9 and g + 1 in bang and _ke(bang[g], c["duong"]) != bang[g + 1]}


def test_o_lech_cua_cung_la_dung_cac_cho_pha_chuoi_cua_chinh_bang_sach():
    """Cung trực sử đi đúng một bước mỗi giờ trong một tuần. Hai chiều: mỗi ô ghim làm gãy chuỗi, và mỗi chỗ gãy chuỗi
    đều chạm một ô ghim (không có chỗ gãy nào chưa giải thích)."""
    pin = {tuple(k) for k in LECH["cua_cung"]}
    for c in GOLDEN["cuc"]:
        gay = _pha_chuoi_cua_cung(c)
        ghim = {g for d, cu, g in pin if (d, cu) == (c["duong"], c["cuc"])}
        for g in ghim:
            assert any(g in cap for cap in gay), (c["duong"], c["cuc"], g)
        for cap in gay:
            assert ghim & set(cap), (c["duong"], c["cuc"], cap)


def _du_kien_cua_cung(c: dict, gio: int) -> int:
    bang = {h["gio"]: h["cua_cung"] for h in c["hang"]}
    pin = {g for d, cu, g in LECH["cua_cung"] if (d, cu) == (c["duong"], c["cuc"])}
    if gio % 10 and gio - 1 in bang and gio - 1 not in pin:
        return _ke(bang[gio - 1], c["duong"])
    # suy ngược từ giờ sau — chỉ khi giờ sau còn cùng tuần, có trong bảng và không bị ghim
    assert gio % 10 < 9 and gio + 1 in bang and gio + 1 not in pin, ("không suy được ô ghim", c["duong"], c["cuc"], gio)
    return _ke(bang[gio + 1], c["duong"], -1)


# Vòng tám cung theo chiều kim đồng hồ (Khảm Cấn Chấn Tốn Ly Khôn Đoài Càn); cung giữa gửi Khôn.
VONG8 = (1, 8, 3, 4, 9, 2, 7, 6)


def _vi(cung: int) -> int:
    return VONG8.index(2 if cung == 5 else cung)


def _khoa_o(d: bool, cu: int, g: int) -> str:
    return f"{'duong' if d else 'am'}.{cu}.{g}"


def _cung_sua(c: dict, h: dict, truong: str) -> int:
    """Cung trực phù / trực sử của dòng, đã thay bằng chữ đúng nếu ô ấy là ô ghim (tính từ chính bảng sách)."""
    o = _ly_do_tinh_cung()[truong].get(_khoa_o(c["duong"], c["cuc"], h["gio"]))
    return o["dung"] if o else h[truong]


def _lech_than() -> dict:
    """Thần đi cố định quanh vòng tám cung theo trực phù: khoảng cách (thần − trực phù) trên vòng là HẰNG SỐ của dương / âm
    độn. Hằng số lấy theo đa số của chính bảng sách; dòng nào có thần lệch khoảng ấy → {thần: (sách, đúng)}."""
    dem: dict = {}
    for c in GOLDEN["cuc"]:
        for h in c["hang"]:
            for t, v in h["than"].items():
                kc = (_vi(v) - _vi(_cung_sua(c, h, "sao_cung"))) % 8
                dem.setdefault((c["duong"], t), []).append(kc)
    hs = {k: max(set(v), key=v.count) for k, v in dem.items()}
    ra: dict = {}
    for c in GOLDEN["cuc"]:
        for h in c["hang"]:
            goc = _vi(_cung_sua(c, h, "sao_cung"))
            sai = {t: (v, VONG8[(goc + hs[(c["duong"], t)]) % 8]) for t, v in h["than"].items()
                   if (_vi(v) - goc) % 8 != hs[(c["duong"], t)]}
            if sai:
                ra[(c["duong"], c["cuc"], h["gio"])] = sai
    return ra


def _lech_cua_vi() -> dict:
    """Tám cửa xoay cứng theo trực sử: cửa cách cửa trực sử k bước trên vòng thì cung của nó cũng cách cung trực sử k
    bước. Dòng có cặp «cửa – cung» lệch → {số cửa: (cung sách, cung đúng)}."""
    ra: dict = {}
    for c in GOLDEN["cuc"]:
        for h in c["hang"]:
            goc_cua, goc_cung = _vi(h["cua"]), _vi(_cung_sua(c, h, "cua_cung"))
            sai = {}
            for cua, cung in h["cua_vi"]:
                dung = VONG8[(goc_cung + (_vi(cua) - goc_cua)) % 8]
                if _vi(cung) != _vi(dung):
                    sai[cua] = (cung, dung)
            if sai:
                ra[(c["duong"], c["cuc"], h["gio"])] = sai
    return ra


def test_o_lech_than_la_dung_cac_dong_than_lech_vong_cua_chinh_bang_sach():
    """Hai chiều: 23 ô ghim ⇔ dòng có vị trí thần lệch khoảng cách cố định; mỗi dòng lệch tối đa hai thần (chép lệch chữ số,
    không phải sai quy tắc — sai quy tắc thì lệch cả bốn)."""
    lech = _lech_than()
    assert set(lech) == {tuple(k) for k in LECH["than"]}
    assert all(len(v) <= 2 for v in lech.values())


def test_o_lech_cua_vi_la_dung_cac_cap_cua_cung_lech_vong_cua_chinh_bang_sach():
    lech = _lech_cua_vi()
    assert set(lech) == {tuple(k) for k in LECH["cua_vi"]}
    assert all(len(v) == 1 for v in lech.values())


TEN_THAN = {"thien": "Cửu Thiên", "dia": "Cửu Địa", "am": "Thái Âm", "hop": "Lục Hợp"}
TEN_CUA = {1: "Hưu", 2: "Tử", 3: "Thương", 4: "Đỗ", 6: "Khai", 7: "Kinh", 8: "Sinh", 9: "Cảnh"}


@functools.lru_cache(maxsize=1)
def _ly_do_tinh_cung() -> dict:
    theo = {(c["duong"], c["cuc"]): c for c in GOLDEN["cuc"]}
    ra: dict = {"sao_cung": {}, "cua_cung": {}}
    for d, cu, g in LECH["sao_cung"]:
        c = theo[(d, cu)]
        sach = next(h["sao_cung"] for h in c["hang"] if h["gio"] == g)
        ra["sao_cung"][f"{'duong' if d else 'am'}.{cu}.{g}"] = {
            "gio": _can_chi(g), "sach": sach, "dung": _du_kien_sao_cung(c)[g],
            "ly_do": "khác cung của mọi giờ cùng can trong cục"}
    for d, cu, g in LECH["cua_cung"]:
        c = theo[(d, cu)]
        sach = next(h["cua_cung"] for h in c["hang"] if h["gio"] == g)
        ra["cua_cung"][f"{'duong' if d else 'am'}.{cu}.{g}"] = {
            "gio": _can_chi(g), "sach": sach, "dung": _du_kien_cua_cung(c, g),
            "ly_do": "gãy chuỗi một bước mỗi giờ của cung trực sử trong tuần"
            + ("; ghi theo lệ cung 5 gửi Khôn (2) — không sai nghĩa, các dòng khác của bảng ghi 五"
               if {sach, _du_kien_cua_cung(c, g)} == {2, 5} else "")}
    return ra


def _ly_do_tinh() -> dict:
    ra = dict(_ly_do_tinh_cung())          # bản sao: không ghi vào kết quả đã lưu đệm
    ra["than"] = {_khoa_o(*k): {"gio": _can_chi(k[2]),
                                "sach": {TEN_THAN[t]: sd[0] for t, sd in v.items()},
                                "dung": {TEN_THAN[t]: sd[1] for t, sd in v.items()},
                                "ly_do": "thần lệch khoảng cách cố định so với trực phù trên vòng tám cung"}
                  for k, v in sorted(_lech_than().items())}
    ra["cua_vi"] = {_khoa_o(*k): {"gio": _can_chi(k[2]),
                                  "sach": {TEN_CUA[cua]: sd[0] for cua, sd in v.items()},
                                  "dung": {TEN_CUA[cua]: sd[1] for cua, sd in v.items()},
                                  "ly_do": "cửa không xoay cùng bước với cửa trực sử trên vòng tám cung"}
                    for k, v in sorted(_lech_cua_vi().items())}
    return ra


def test_ly_do_tung_o_ghim_khop_tinh_lai():
    """`_ly_do` trong tệp ghim (đọc cho người) phải trùng phép tính trên chính bảng sách — không để lời ghi trôi."""
    ly_do = json.loads((Path(__file__).parent.parent / "fixtures" / "golden" / "ky_mon_18_cuc_lech.json")
                       .read_text("utf-8"))["_ly_do"]
    assert ly_do == _ly_do_tinh()
    for loai in ly_do.values():
        for o in loai.values():
            assert o["sach"] != o["dung"]



def test_engine_lap_ban_ra_dung_chu_bang_sach_tu_suy_o_moi_o_ghim():
    """Khép vòng: ở cả 45 ô ghim, phép lập bàn của engine ra đúng chữ "đúng" mà bảng sách tự suy từ chính nó — tức engine
    theo quy tắc của sách, còn ô ghim là chữ chép lệch."""
    ld = _ly_do_tinh()
    ten_than = {v: k for k, v in TEN_THAN.items()}
    ten_cua = {v: k for k, v in TEN_CUA.items()}
    dem = 0
    for loai, cac in ld.items():
        for khoa, o in cac.items():
            duong, cuc, gio = khoa.split(".")
            b = km.ban_gio(int(cuc), duong == "duong", int(gio))
            if loai == "sao_cung":
                assert _vi(b["truc_phu"]["cung_goc"]) == _vi(o["dung"]), khoa
            elif loai == "cua_cung":
                assert _vi(b["truc_su"]["cung_goc"]) == _vi(o["dung"]), khoa
            elif loai == "than":
                vi_than = {v["than_ma"]: k for k, v in b["cung"].items() if v.get("than_ma")}
                for ten, cung in o["dung"].items():
                    assert _vi(vi_than[ten_than[ten]]) == _vi(cung), (khoa, ten)
            else:
                vi_cua = {v["cua_so"]: k for k, v in b["cung"].items() if v.get("cua_so")}
                for ten, cung in o["dung"].items():
                    assert _vi(vi_cua[ten_cua[ten]]) == _vi(cung), (khoa, ten)
            dem += 1
    assert dem == 45
