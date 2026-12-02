# -*- coding: utf-8 -*-
"""RS-4 — giữ lời câu sách và lời theo tuổi đúng khi tới người đọc (rà soát lối ra UI, 2026-12-01).

Sáu lỗi đã sửa, mỗi lỗi một test để không quay lại:
1. Bản đồ Bát tự: năm / giai đoạn dưới 16 tuổi không nói chuyện vợ chồng, con cái, làm ăn (TUOI-16).
2. "Sách xưa nói gì" Tử vi: câu Cốt Tuỷ Phú có vế phán nặng không gắn vào lá số riêng (SX-1).
3. Cửa – Chủ – Bếp: khối "Ba điều sách nhắc" chỉ lấy câu của sách công cụ, không lặp lại trong khối gập.
4. Câu kết "lời trích nguyên văn" chỉ cho khối mà mọi mục đều nói sát nguyên văn.
5. Kỳ Môn: câu nói sát nguyên văn có phiên âm, không lặp "Sách ghi:", có câu kết trích dẫn một lần.
6. Lục Hào thực chiến: lời Lục Xung / Lục Hợp đúng loại của chính quẻ."""
from __future__ import annotations

import re

import pytest
from fastapi.testclient import TestClient

from app.kb import sach_ghi as sg
from app.main import app

c = TestClient(app)
XEM = "2026-11-10"
TRE = ({"birth_date": "2012-04-21", "birth_time": "14:25", "gender": "nam", "noi_sinh": "ha-noi"},
       {"birth_date": "2015-09-02", "birth_time": "06:10", "gender": "nu", "noi_sinh": "tp-ho-chi-minh"})
NGUOI_LON = re.compile(r"vợ|chồng|người yêu|bạn đời|hôn nhân|cưới|con cái|làm ăn|thăng tiến|chức danh|góp vốn|ký kết|"
                       r"sản phẩm|cấp trên|đối tác|nguồn thu|mua tài sản|ngân sách|spouse|marriage|wife|husband|children|"
                       r"business|promotion|boss|partner|invest|income|budget|product launch", re.I)
NGUYEN_VAN = re.compile(r"nguyên văn «([^»]+)»(.?)")


def _chuoi(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for v in x.values():
            yield from _chuoi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _chuoi(v)


def _kiem_nguyen_van(bc) -> list[str]:
    """Mọi câu "nguyên văn «…»" phải có phiên âm ngay sau; có câu như vậy thì phản hồi phải có câu kết trích dẫn."""
    loi, co = [], False
    toan = list(_chuoi(bc))
    for s in toan:
        for m in NGUYEN_VAN.finditer(s):
            co = True
            if m.group(2) != " " or not s[m.end():].startswith("("):
                loi.append(f"thiếu phiên âm: {s[:90]}")
        if "nghĩa là: Sách ghi" in s:
            loi.append(f"lặp 'Sách ghi': {s[:90]}")
    if co and not any(sg.CAU_KET_TRICH in s or sg.CAU_KET_TRICH_PHAN in s for s in toan):
        loi.append("có câu nguyên văn mà không có câu kết trích dẫn")
    return loi


# ── 1. Bản đồ Bát tự với trẻ em ─────────────────────────────────────────────
@pytest.mark.parametrize("ls", TRE)
@pytest.mark.parametrize("nn", ["vi", "en"])
def test_ban_do_bat_tu_nam_nho_khong_noi_chuyen_nguoi_lon(ls, nn):
    tg = c.post("/v1/battu/ban-do", json={"la_so": ls, "ngay_xem": XEM}, headers={"x-ngon-ngu": nn}).json()["thoi_gian"]
    nho = [n for n in tg["nam"] if n["tuoi"] < 16]
    assert nho
    for n in nho:
        assert not NGUOI_LON.search(n["cau"]), n["cau"]
    for v in tg["dai_van"]:
        if v["tu_tuoi"] < 16:
            assert not NGUOI_LON.search(v["cau"]), v["cau"]


@pytest.mark.parametrize("ls", TRE)
@pytest.mark.parametrize("nn", ["vi", "en"])
def test_luan_giai_bat_tu_giai_doan_nho_khong_noi_chuyen_nguoi_lon(ls, nn):
    bc = c.post("/v1/battu/luan-giai", json={"la_so": ls, "ngay_xem": XEM}, headers={"x-ngon-ngu": nn}).json()
    for g in bc["thoi_gian_bieu"]:
        if g["tu_tuoi"] < 16:
            assert not NGUOI_LON.search(f'{g["chu_de"]} {g["mot_cau"]} {g["de_vap"]}'), g


def test_kb_ban_tre_du_bon_truong_va_sach_loi_nguoi_lon():
    """Bản tuổi nhỏ thay đủ cả bốn trường của mọi thập thần (review: chỉ thay `chu_de` thì "nên tránh góp vốn",
    "hợp thăng tiến" vẫn tới trẻ 0–15 tuổi), ở cả hai ngôn ngữ; lời tháng cũng vậy."""
    from app import ngon_ngu
    from app.kb import battu_doi_song_kb as kb
    from app.luangiai.battu_doi_song import TT_NHOM
    for nn in ("vi", "en"):
        with ngon_ngu.dung(nn):
            for tt in TT_NHOM:
                v = kb.van(tt, True)
                assert v and all(v[k] for k in ("chu_de", "nen_thuan", "de_vap", "nen_chu_dong")), (nn, tt)
                assert not NGUOI_LON.search(" ".join(v.values())), (nn, tt, v)
                assert not NGUOI_LON.search(kb.thang(tt, True) or ""), (nn, tt)


@pytest.mark.parametrize("nn", ["vi", "en"])
def test_thoi_gian_toi_thang_bat_tu_cua_tre(nn):
    ls = TRE[0]
    bc = c.post("/v1/thoi-gian-toi", json={"ngay_sinh": ls["birth_date"], "gioi_tinh": ls["gender"], "nam": 2027,
                                           "ngay_xem": XEM, "la_so": ls}, headers={"x-ngon-ngu": nn})
    assert bc.status_code == 200, bc.text[:200]
    from app import ngon_ngu
    from app.kb import battu_doi_song_kb as kb
    from app.luangiai.battu_doi_song import TT_NHOM
    with ngon_ngu.dung(nn):
        lon = {kb.thang(tt).lower() for tt in TT_NHOM} - {(kb.thang(tt, True) or "").lower() for tt in TT_NHOM}
    van = bc.text.lower()
    assert lon and not [x for x in lon if x in van]              # lời tháng người lớn không tới trẻ


def test_ban_do_bat_tu_nguoi_lon_giu_loi_cu():
    """Người lớn: lời chủ đề năm như trước (bản trẻ chỉ thay khi dưới 16)."""
    from app.kb import battu_doi_song_kb as kb
    assert kb.van("Chính Tài")["chu_de"] != kb.van("Chính Tài", True)["chu_de"]


def test_tuoi16_bien_15_vs_16_battu_ban_do_va_doi_song():
    """Biên TUOI-16 (PR 1): trẻ tròn 15 tuổi sinh cuối năm dương (2010-12-20 xem 2026-06-01) không được lọt lời người
    lớn ("con cái", "làm ra sản phẩm") ở bản đồ lẫn dòng 10 năm, và ẩn chương + dòng lưu ý `tinh_cam`; người vừa đủ 16
    tuổi (2010-05-01 xem 2026-06-01) giữ đủ chương `tinh_cam`."""
    import datetime as dt
    from app.luangiai import battu_ban_do, battu_doi_song

    nx = dt.date(2026, 6, 1)
    sinh_15 = {"lich": dt.datetime(2010, 12, 20, 10, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"}
    bd15 = battu_ban_do.lap(sinh_15, ngay_xem=nx)
    assert bd15["tuoi"] == 15 and bd15["nguoi_lon"] is False
    nam26 = next(x for x in bd15["thoi_gian"]["nam"] if x["nam"] == 2026)
    assert not NGUOI_LON.search(nam26["cau"]), nam26["cau"]
    assert "con cái" not in nam26["cau"].lower(), nam26["cau"]
    assert all("vợ chồng" not in s.lower() and "con cái" not in s.lower() for s in nam26["chi_tiet"]), nam26["chi_tiet"]

    bc15 = battu_doi_song.lap(sinh_15, ngay_xem=nx)
    assert bc15["vai_doc"] == "cha_me"
    assert "tinh_cam" not in [ch["ma"] for ch in bc15["chuong"]]
    assert not ({"tinh_cam", "con_cai"} & {r["ma"] for r in bc15["luu_y_mang"]})
    vh15 = next(ch for ch in bc15["chuong"] if ch["ma"] == "van_han")
    assert "làm ra sản phẩm" not in vh15["dong_nam"][0]["y"].lower(), vh15["dong_nam"][0]["y"]

    sinh_16 = {"lich": dt.datetime(2010, 5, 1, 10, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"}
    bc16 = battu_doi_song.lap(sinh_16, ngay_xem=nx)
    assert bc16["vai_doc"] == "ban_than"
    assert "tinh_cam" in [ch["ma"] for ch in bc16["chuong"]]
    assert {"tinh_cam", "con_cai"} <= {r["ma"] for r in bc16["luu_y_mang"]}


@pytest.mark.parametrize("nn", ["vi", "en"])
def test_tuoi16_quet_toan_bo_payload_battu_tre_khong_ro_phoi_ngau_con_cai(nn):
    """Quét toàn bộ payload `/v1/battu/luan-giai` (VI + EN) cho trẻ 15 tuổi sinh cuối năm (2010-12-20 xem 2026-06-01):
    chặn rò lời phối ngẫu / con cái ở phần hiện tại (`luu_y_mang`, `cot_loi`, `nam_nay`, `dong_nam[0]`, `chuong` hiện tại).
    Allowlist có lý do: tên chương tĩnh `gia_dinh`, đại vận / năm tương lai >= 16 tuổi, và mục từ điển `thuat_ngu_bai`."""
    import json
    cam = ("vợ chồng", "bạn đời", "con cái", "hôn nhân", "phối ngẫu") if nn == "vi" else (
        "spouse", "marriage", "husband", "wife", "having kids", "your children")
    r = c.post("/v1/battu/luan-giai",
               json={"la_so": {"birth_date": "2010-12-20", "birth_time": "10:00", "gender": "nam"}, "ngay_xem": "2026-06-01"},
               headers={"x-ngon-ngu": nn})
    assert r.status_code == 200
    d = r.json()
    assert not ({"tinh_cam", "con_cai"} & {x["ma"] for x in d["luu_y_mang"]})
    # Quét mọi phần nói về hiện tại của trẻ (bỏ từ điển tĩnh `thuat_ngu_bai`, đại vận tương lai >=16t, năm tương lai >2026
    # và tiêu đề tĩnh của chương `gia_dinh`).
    phan_hien_tai = {
        "cot_loi": d.get("cot_loi"),
        "luu_y_mang": d.get("luu_y_mang"),
        "nam_hien_tai": next(ch for ch in d["chuong"] if ch["ma"] == "van_han")["dong_nam"][0],
        "nam_nay": next(ch for ch in d["chuong"] if ch["ma"] == "nam_nay"),
        "chuong_khac": [
            {k: v for k, v in ch.items() if not (ch["ma"] == "gia_dinh" and k == "tieu_de")}
            for ch in d["chuong"] if ch["ma"] not in ("van_han", "nam_nay")
        ],
    }
    van = json.dumps(phan_hien_tai, ensure_ascii=False).lower()
    trung = [w for w in cam if w in van]
    assert not trung, (nn, trung)


def test_tuoi16_truoc_lap_xuan_tuoi_khong_am():
    """Sinh trước Lập Xuân (2011-01-15 → nam_bat_tu = 2010): năm đầu không được trả `tuoi: -1`."""
    import datetime as dt
    from app.luangiai import battu_ban_do

    bd = battu_ban_do.lap({"lich": dt.datetime(2011, 1, 15, 10, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"},
                          ngay_xem=dt.date(2026, 6, 1))
    assert bd["thoi_gian"]["nam"][0]["nam"] == 2010
    assert bd["thoi_gian"]["nam"][0]["tuoi"] == 0
    assert all(x["tuoi"] >= 0 for x in bd["thoi_gian"]["nam"])


def test_thoi_gian_toi_tinh_tuoi_theo_tung_thang_qua_sinh_nhat_16():
    """Thời gian tới phải tính tuổi tròn theo từng tháng tiết: sinh 2010-08-15 xem từ 2026-06-01 thì các tháng trước
    15/08 dùng lời trẻ, tháng 2026-09-07 (đã đủ 16) chuyển sang lời người lớn."""
    import datetime as dt
    from app.kb import battu_doi_song_kb as kb
    from app.luangiai import battu_doi_song as bt, thoi_gian_toi

    sinh = {"lich": dt.datetime(2010, 8, 15, 10, 0), "gioi_tinh": "nam", "gio_ty": "da_ty"}
    ds = thoi_gian_toi._bt_thang(sinh, dt.date(2026, 6, 1), so=5)
    tre_set = {(kb.thang(tt, True) or "").lower() for tt in bt.TT_NHOM}
    lon_set = {(kb.thang(tt, False) or "").lower() for tt in bt.TT_NHOM} - tre_set
    truoc = [t for t in ds if t["tu"] < "2026-08-15"]
    sau = [t for t in ds if t["tu"] >= "2026-08-15"]
    assert truoc and sau
    assert all(t["loi"].lower() in tre_set for t in truoc), truoc
    assert all(t["loi"].lower() in lon_set for t in sau), sau


def test_tuoi16_ngay_xem_truoc_lap_xuan():
    """Ngày xem trước Lập Xuân (nam0 = 2025, ngay_xem = 2026-01-20): người sinh 2010-01-10 đã tròn 16 và dãy tuổi giọng
    phải tăng đều 16 → 17 → 18 (không nhảy cóc)."""
    import datetime as dt
    from app.luangiai import doi_song_chung as dsc

    d0 = dt.datetime(2010, 1, 10, 9, 0)
    nx = dt.date(2026, 1, 20)
    assert [dsc.tuoi_giong_nam(d0, n, 2025, nx) for n in (2025, 2026, 2027)] == [16, 17, 18]
    # Trẻ sinh cuối năm (2010-12-20) xem 2026-06-01: 15 → 16 → 17 đơn điệu, không nhảy 15 → 17.
    assert [dsc.tuoi_giong_nam(dt.datetime(2010, 12, 20), n, 2026, dt.date(2026, 6, 1)) for n in (2026, 2027, 2028)] == [15, 16, 17]


# ── 2. Cốt Tuỷ Phú có vế nặng ───────────────────────────────────────────────
def test_sach_xua_tu_vi_khong_gan_cau_doi_co_ve_nang():
    from app.luangiai import sach_xua
    nang = {sach_ghi_chuan(x["nguyen_van"]) for x in sach_xua._cau_phu() if not sach_xua.cau_nhe(x)}
    cac = {m for x in sach_xua._cau_phu() for m in x["cach_cuc"]}
    gan = 0
    for ma in cac:
        for muc in sach_xua.tuvi([{"ma": ma, "nhom": "cát", "ten": ma}], []):
            gan += 1
            assert sach_ghi_chuan(str(muc)) and not any(n in sach_ghi_chuan(str(muc)) for n in nang), (ma, muc)
    assert gan                                                   # có câu được gắn (test không rỗng)
    ten_nang = [x["id"] for x in sach_xua._cau_phu() if not sach_xua.cau_nhe(x)]
    assert "ctp_54" in ten_nang and "ctp_52" in ten_nang         # 粉骨碎屍, 縊死
    assert "ctp_19" not in ten_nang and "ctp_14" not in ten_nang  # 七殺 là tên sao; 先貧後富 SX-C3 cho nói thẳng


def sach_ghi_chuan(t: str) -> str:
    return sg.chuan(t)


# ── 3 + 4. Cửa – Chủ – Bếp ──────────────────────────────────────────────────
@pytest.mark.parametrize("q", [{"cua": "Ly"}, {"cua": "Ly", "chu": "Khảm", "bep": "Chấn"},
                               {"cua": "Ly", "chu": "Càn", "bep": "Khôn"}, {"cua": "Càn", "chu": "Khôn", "bep": "Cấn"}])
def test_tam_yeu_noi_bat_dung_sach_va_khong_lap(q):
    j = c.get("/v1/phongthuy/tam-yeu/so-do", params=q).json()
    ten = sg.TEN_SACH_TOM_Y["duong_trach_tam_yeu"]
    assert all(m["sach"] == ten for m in j["sach_noi_bat"]), j["sach_noi_bat"]
    con = [m["loi"] for g in (j["sach_ghi"] or {}).get("nhom", []) for m in g["muc"]]
    assert not {m["loi"] for m in j["sach_noi_bat"]} & set(con)
    assert all("Sách chỉ ba bếp" not in x for x in con)        # thẻ "bếp theo điều cần" đã nói
    if j["sach_ghi"]:
        assert j["sach_ghi"]["so_muc"] == len(con)


def test_nha_cua_ban_van_giu_dieu_ba_bep():
    """Chỉ công cụ Cửa – Chủ – Bếp (có thẻ "bếp theo điều cần") mới bỏ điều này; nơi khác vẫn giữ."""
    from app.luangiai import phongthuy_tam_yeu as ty
    ma = lambda nhom: {m["ma"] for _, _, cac in nhom for m, _ in cac}   # noqa: E731
    assert "bep_theo_dieu_can" in ma(ty.nhom_sach("Ly", "Khảm", "Chấn"))
    assert "bep_theo_dieu_can" not in ma(ty.nhom_sach("Ly", "Khảm", "Chấn", bo_dieu_can=True))


def test_cau_ket_chi_noi_nguyen_van_cho_dung_cau():
    sat = {"nhom": "B", "sat": True, "chu_de": "nha_cua", "han": "門"}
    tom = {"nhom": "A", "tom_y": True, "chu_de": "nha_cua"}
    a_han = {"nhom": "A", "chu_de": "nha_cua", "han": "門"}
    assert sg.cau_ket([sat]) == sg.CAU_KET_TRICH
    assert sg.cau_ket([sat, a_han]) == sg.CAU_KET_TRICH          # câu A có chữ Hán cũng là lời trích đúng chữ
    assert sg.cau_ket([sat, tom]).startswith(sg.CAU_KET_TRICH_PHAN)
    assert sg.CAU_KET_TRICH not in sg.cau_ket([sat, tom])
    assert "không chịu trách nhiệm pháp lý" in sg.CAU_KET_TRICH_PHAN


# ── 5. Kỳ Môn ───────────────────────────────────────────────────────────────
@pytest.mark.parametrize("gio", ["2026-12-01T00:30:00", "2026-12-01T10:30:00", "2026-12-01T16:10:00", "2026-06-10T13:00:00"])
def test_ky_mon_ban_cau_nguyen_van_dung_khuon(gio):
    j = c.post("/v1/ky-mon/ban", json={"thoi_diem": gio, "viec": "gap_go"}).json()["doc"]
    assert not _kiem_nguyen_van(j), _kiem_nguyen_van(j)


def test_ky_mon_danh_muc_cau_nguyen_van_dung_khuon():
    j = c.get("/v1/ky-mon/danh-muc").json()
    assert not _kiem_nguyen_van(j), _kiem_nguyen_van(j)


def test_ky_mon_khong_nhac_trung_ban_va_cua():
    from app.calc import ky_mon as km
    from app.luangiai import ky_mon as lg
    for cuc in range(1, 10):
        for duong in (True, False):
            for gio in range(60):
                d = lg.doc_gio(km.ban_gio(cuc, duong, gio))
                ten = [x.split("«")[1].split("»")[0] for x in d["luu_y_gio"] if "«" in x]
                assert not ({"Bàn đứng yên", "Cửa đứng yên"} <= set(ten) or {"Bàn lật ngược", "Cửa lật ngược"} <= set(ten)), ten


def test_ky_mon_cua_dung_yen_co_dong_nhac_ma_khong_ha_muc():
    """Cửa đứng yên / lật ngược (cả giờ đều có) trước chỉ nằm trong `cach_gio` web không vẽ → nay có dòng nhắc,
    không hạ mức giờ. Quét đủ 18 cục × 60 giờ."""
    from app.calc import ky_mon as km
    from app.luangiai import ky_mon as lg
    gap = 0
    for cuc in range(1, 10):
        for duong in (True, False):
            for gio in range(60):
                d = lg.doc_gio(km.ban_gio(cuc, duong, gio))
                ma = {x["ma"] for x in d["cach_gio"]}
                if ma & set(lg.GIO_NHAC):
                    assert d["luu_y_gio"], (cuc, duong, gio)
                    if not ma & set(lg.GIO_CHAM):
                        gap += 1
                        assert d["gio"]["muc"] != "cham", (cuc, duong, gio)
    assert gap


# ── 6. Lục Xung / Lục Hợp ───────────────────────────────────────────────────
def _que(chi: list[str]) -> dict:
    return {"quai_ban": {"hao": [{"dia_chi": x} for x in chi]}}


@pytest.mark.parametrize("loai,chi", [("luc_xung", ["Tý", "Sửu", "Dần", "Ngọ", "Mùi", "Thân"]),
                                      ("luc_hop", ["Tý", "Dần", "Mão", "Sửu", "Hợi", "Tuất"])])
@pytest.mark.parametrize("nn", ["vi", "en"])
def test_luc_hao_thuc_chien_dung_loai_que(loai, chi, nn):
    from app import ngon_ngu
    from app.calc import luc_hao as lh
    from app.luangiai import kinhdich_luc_hao_dong as kd
    que = _que(chi)
    assert lh.tinh_chat_que(que)["loai"] == loai
    ra: dict = {"muc": "can_bang"}
    with ngon_ngu.dung(nn):
        kd.bo_sung_thuc_chien({"dung_than": {}}, ra, que=que)
    nt = ra["thuc_chien_luu_y"]["nguyen_tac"]
    assert nt["ma"] == "luc_xung_luc_hop" and "theo_loai" not in nt
    dung, sai = (("Lục Xung", "Lục Hợp") if loai == "luc_xung" else ("Lục Hợp", "Lục Xung")) if nn == "vi" else \
        (("Six-Clash", "Six-Harmony") if loai == "luc_xung" else ("Six-Harmony", "Six-Clash"))
    assert dung in nt["ten"] and sai not in nt["ten"]
    assert nt["mat_tich_cuc"].split(":")[0].count(dung) == 1 and sai not in nt["mat_tich_cuc"].split(".")[0]
    assert sai not in nt["mat_tich_cuc"] + nt["mat_tieu_cuc_can_chu_y"]      # quẻ không biến → không câu "biến sang"


def test_luc_hao_khong_nhac_lai_y_bien_que():
    """RS-5: ý "biến sang loại kia" đã ở dòng Thế chung của quẻ + căn cứ → khung thực chiến không nhắc lần thứ ba."""
    from app.luangiai import kinhdich_luc_hao_dong as kd
    xung, hop = ["Tý", "Sửu", "Dần", "Ngọ", "Mùi", "Thân"], ["Tý", "Dần", "Mão", "Sửu", "Hợi", "Tuất"]
    ra: dict = {"muc": "can_bang"}
    kd.bo_sung_thuc_chien({"dung_than": {}}, ra, que={"quai_ban": _que(xung)["quai_ban"], "quai_bien": _que(hop)["quai_ban"]})
    nt = ra["thuc_chien_luu_y"]["nguyen_tac"]
    assert "Lục Hợp" not in nt["mat_tich_cuc"] + nt["mat_tieu_cuc_can_chu_y"] and "bien" not in nt


# ------------------------------------------------------------------ RS-5 PR 2: phiên âm câu sách Phong thuỷ + Kinh Dịch
def test_sach_xua_phong_thuy_kinh_dich_co_phien_am_chi_ban_viet():
    """Khối "Sách xưa nói gì" Phong thuỷ / Kinh Dịch có phiên âm Hán Việt như Tử vi; bản Anh không mang chữ Việt."""
    from app import ngon_ngu
    from app.kb import kinhdich_tra_loi_kb as kbt
    from app.luangiai import sach_xua
    ds = sach_xua.phongthuy("Khảm", [{"vai": "vo", "nhom": "Tây tứ mệnh"}])
    assert len(ds) == 3 and all(c.get("phien_am") for c in ds)
    for quai in ("Càn", "Khảm", "Cấn", "Chấn", "Tốn", "Ly", "Khôn", "Đoài"):
        am = sach_xua.phongthuy(quai)[1]["phien_am"]
        assert am.startswith(f"{quai} cung vi chính phúc đức cung") and am.endswith(".")
    for ma, m in (kbt._lay("sach_xua_viec", "nhom") or {}).items():
        kd = sach_xua.kinhdich(m["viec"][0])
        assert kd and kd[0]["phien_am"] == m["am"], ma
    with ngon_ngu.dung("en"):
        assert not any("phien_am" in c for c in sach_xua.phongthuy("Khảm") + sach_xua.kinhdich("tien_no"))


def test_phien_am_khop_so_chu_han():
    """Mỗi chữ Hán (bỏ dấu câu) ứng với đúng một âm tiết trong phiên âm — bắt phiên âm thiếu / thừa chữ."""
    import re
    from app.kb import kinhdich_tra_loi_kb as kbt, phongthuy_kb
    kb = phongthuy_kb._d()["sach_xua_nha"]
    cap = [kb["nhom"][n] for n in kb["nhom"]] + list(kb["quai"].values()) + \
        [kb["vo_chong"][n] for n in ("Đông tứ mệnh", "Tây tứ mệnh")] + [kb["nha_nhieu_nguoi"]] + \
        list((kbt._lay("sach_xua_viec", "nhom") or {}).values())
    for m in cap:
        han = re.sub(r"[^㐀-鿿]", "", m["han"])
        am = re.findall(r"[^\s,.;:?!]+", m["am"])
        assert len(han) == len(am), (m["han"], m["am"], len(han), len(am))


@pytest.mark.parametrize("nn", ["vi", "en"])
def test_tuoi16_tu_vi_cung_luat_bat_tu(nn):
    """TUOI-16 hai môn một luật: bài Tử vi của trẻ 15 tuổi (2010-12-20, xem 2026-06-01) không có chương "Tình yêu &
    hôn nhân", không có dòng lưu ý tình cảm / con cái, chương gia đình không đọc cung Tử Nữ, chương đường bay không
    lấy đường bay chạm Phu Thê / Tử Nữ, và lời (không tính "Vì sao nói vậy", thuật ngữ, dòng các giai đoạn sau 16 tuổi)
    không nhắc vợ chồng / con cái. Người vừa đủ 16 tuổi giữ đủ."""
    import json
    cam = ("vợ chồng", "bạn đời", "con cái", "hôn nhân", "phối ngẫu", "người ấy") if nn == "vi" else (
        "spouse", "marriage", "husband", "wife", "your children", "your partner")

    def bai(ngay):
        r = c.post("/v1/tuvi/luan-giai", json={"la_so": {"birth_date": ngay, "birth_time": "08:00", "gender": "nu"},
                                               "ngay_xem": "2026-06-01"}, headers={"x-ngon-ngu": nn})
        assert r.status_code == 200
        return r.json()

    d = bai("2010-12-20")
    assert d["vai_doc"] == "cha_me"
    assert "tinh_cam" not in [ch["ma"] for ch in d["chuong"]]
    assert not ({"tinh_cam", "con_cai"} & {x["ma"] for x in d["luu_y_mang"]})

    def boc(x):
        if isinstance(x, dict):
            return {k: boc(v) for k, v in x.items() if k not in ("can_cu", "thuat_ngu", "tieu_de_chuong")}
        return [boc(v) for v in x] if isinstance(x, list) else x

    for ch in d["chuong"]:
        if ch["ma"] in ("cuoc_doi", "van_han"):      # dòng thời gian các giai đoạn / năm sau 16 tuổi: cho cha mẹ xem trước
            continue
        x = boc({k: v for k, v in ch.items() if not (ch["ma"] == "gia_dinh" and k == "tieu_de")})
        van = json.dumps(x, ensure_ascii=False).lower()
        assert not [w for w in cam if w in van], (nn, ch["ma"], [w for w in cam if w in van])
    van = json.dumps(boc([d.get("cot_loi"), d.get("luu_y_mang")]), ensure_ascii=False).lower()
    assert not [w for w in cam if w in van], (nn, [w for w in cam if w in van])

    d16 = bai("2010-05-01")
    assert d16["vai_doc"] == "ban_than"
    assert "tinh_cam" in [ch["ma"] for ch in d16["chuong"]]
    assert {"tinh_cam", "con_cai"} <= {x["ma"] for x in d16["luu_y_mang"]}


def test_tuoi16_ba_thang_khong_goi_ten_con_cai():
    """TUOI-16b: câu tóm "Ba tháng tới" của trẻ không gọi tên mảng con cái khi tháng nhẹ nhất có Lộc ở cung Tử Nữ
    (2011-01-03, nam, 01:00, xem 2026-06-01 — trước đây ra "…nhất là chuyện con cái, điều mình tạo ra")."""
    r = c.post("/v1/tuvi/luan-giai", json={"la_so": {"birth_date": "2011-01-03", "birth_time": "01:00", "gender": "nam"},
                                           "ngay_xem": "2026-06-01"})
    nn = next(ch for ch in r.json()["chuong"] if ch["ma"] == "nam_nay")
    van = " ".join(nn["doan"]).lower()
    assert "ba tháng tới" in van and "con cái" not in van and "vợ chồng" not in van
