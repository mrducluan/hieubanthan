"""BA-3 — những điều bốn lượt đọc bản xứ bắt được, khoá lại: không tự nói ngược, gọi đúng tên hai đường, phép đọc theo nơi người đọc sống."""
from __future__ import annotations

import json
import re

import pytest
from fastapi.testclient import TestClient

from app import ngon_ngu
from app.luangiai import thoi_gian_lop as L
from app.main import app

C = TestClient(app)
NOI = {"ko": "kr-seoul", "zh-hant": "tw-taipei", "zh-hans": "my-kuala_lumpur"}


def _la(ngay: str, gio: str, gt: str, noi: str) -> dict:
    return {"birth_date": ngay, "birth_time": gio, "gender": gt, "noi_sinh": "nuoc_ngoai", "mui_gio": noi, "lich": "trung"}


def _nam(nn: str, ngay: str = "1988-11-02", nam: int = 2027) -> dict:
    than = {"ngay_sinh": ngay, "gioi_tinh": "nu", "nam": nam, "ngay_xem": "2026-12-28", "la_so": _la(ngay, "14:20", "nu", NOI.get(nn, "tw-taipei"))}
    k = C.post("/v1/thoi-gian-toi", json=than, headers={"x-ngon-ngu": nn})
    assert k.status_code == 200, k.text[:300]
    return k.json()


def _tarot(nn: str, tb: str, la: str, cau: str, ngay: str = "2026-12-28") -> dict:
    than = {"trai_bai": tb, "la": [{"id": x.rstrip("-"), "nguoc": x.endswith("-")} for x in la.split(",")], "cau_hoi": cau, "ngay_xem": ngay}
    k = C.post("/v1/tarot/doc-bai", json=than, headers={"x-ngon-ngu": nn})
    assert k.status_code == 200, k.text[:300]
    return k.json()


def test_goc_nha_cua_thang_khong_roi_vao_phia_ca_nam_giu_yen():
    from app.calc import huyen_khong as HK
    for nam in range(2025, 2031):
        yen = {L.PHUONG[k] for k, s in HK.luu_nien(nam)["cung"].items() if k != "Trung cung" and s in L.SAO_YEN}
        for thang in range(1, 13):
            for quai in ("Khảm", "Ly", "Chấn", "Tốn", "Càn", "Khôn", "Cấn", "Đoài"):
                cung = HK.luu_nguyet(nam, thang)["cung"]
                hop, tot, _ = L._goc(cung, quai, yen)
                assert not {x["phuong"] for x in (hop, tot) if x} & yen, (nam, thang, quai)


@pytest.mark.parametrize("nn,cau", [("vi", "Tôi nên học cao học hay đi làm?"), ("ko", "대학원에 갈까요, 취업을 할까요?"), ("zh-hant", "我該念研究所還是先去上班？")])
def test_hai_lua_chon_goi_ten_hai_duong(nn, cau):
    bc = _tarot(nn, "hai_lua_chon", "tien_8,dai_5-,gay_3,kiem_7-,dai_14", cau)
    tl = next(c for c in bc["chuong"] if c["ma"] == "tra_loi")
    chu = json.dumps(tl["hop"][0], ensure_ascii=False)
    ten = {"vi": ("học tiếp", "Đường B — đi làm"), "ko": ("공부를 더 하기", "B안 · 일을 시작하기"), "zh-hant": ("繼續讀書", "B這條路・先工作")}[nn]
    assert all(t in chu for t in ten), chu[:400]


def test_do_sang_theo_phai_trung_khong_ro_sang_ban_viet_va_ban_anh():
    la = _la("1988-11-02", "14:20", "nu", "tw-taipei")
    truoc = C.post("/v1/tuvi/luan-giai", json={"la_so": la}, headers={"x-ngon-ngu": "vi"}).json()
    for nn in ("zh-hant", "ko"):
        ds = C.post("/v1/tuvi/an-sao", json=la, headers={"x-ngon-ngu": nn}).json()
        assert all("do_sang_doc" in s for c in ds["cung"] for s in c["chinh_tinh"])
    sau = C.post("/v1/tuvi/luan-giai", json={"la_so": la}, headers={"x-ngon-ngu": "vi"}).json()
    assert truoc == sau
    for nn in ("vi", "en"):
        ds = C.post("/v1/tuvi/an-sao", json=la, headers={"x-ngon-ngu": nn}).json()
        assert not any("do_sang_doc" in s for c in ds["cung"] for s in c["chinh_tinh"])
    assert ngon_ngu.do_sang_trung() is False


@pytest.mark.parametrize("nn,cam", [("ko", ("김루", "금루", "황옥", "Kim lâu")), ("zh-hant", ("金樓", "荒屋")), ("zh-hans", ("金楼", "荒屋"))])
def test_tuc_le_chi_co_o_viet_nam_khong_hien(nn, cam):
    for ngay in ("1988-11-02", "1994-05-06", "2000-02-20", "1997-07-07"):
        chu = json.dumps(_nam(nn, ngay)["chuong"], ensure_ascii=False)
        assert not [c for c in cam if c in chu]


@pytest.mark.parametrize("nn,dau", [("ko", "battu"), ("zh-hant", "tuvi"), ("zh-hans", "tuvi")])
def test_thu_tu_cach_xem_theo_thoi_quen_nguoi_doc(nn, dau):
    hop = next(c for c in _nam(nn)["chuong"] if any(h.get("lop") for h in c["hop"]))["hop"]
    hang = [[x["ma"] for x in h["lop"]] for h in hop if h.get("lop")]
    assert hang and all(h[0] == dau and h[-1] == "thanso" for h in hang), hang


@pytest.mark.parametrize("cau,la", [("Khi nào tôi nên mở quán?", "dai_7,tien_5-,gay_10")])
def test_khoang_thoi_gian_khong_hen_gan_mot_nam_sau(cau, la):
    chu = json.dumps(_tarot("vi", "khi_nao", la, cau), ensure_ascii=False)
    for n in re.findall(r"Còn khoảng (\d+) ngày", chu):
        assert int(n) <= 300


def test_doi_am_lich_han_quoc():
    """Trăng non 7/2/2027 lúc 00:56 giờ Seoul, 23:56 ngày 6/2 giờ Bắc Kinh → Seollal 2027 là 7/2, Tết Hoa và Tết Việt là 6/2."""
    def doi(lich):
        k = C.post("/v1/lich/doi", json={"chieu": "am_sang_duong", "ngay": 1, "thang": 1, "nam": 2027, "nhuan": False, "lich": lich})
        assert k.status_code == 200, k.text
        return k.json()["duong"]["ngay"]
    assert (doi("han"), doi("trung"), doi("viet")) == (7, 6, 6)


# Lời trong bài vận năm của trẻ chưa đủ 16 tuổi (cha mẹ đọc hộ): không lương, hợp đồng, đổi việc, vay mượn, đầu tư.
@pytest.mark.parametrize("nn,cam", [("ko", "연봉|월급|계약|이직|협상|투자|대출|상사|직장|서명|배우자|결혼"),
                                    ("zh-hant", "薪|合約|換工作|投資|貸款|主管|上司|談錢|職場|結婚|配偶"), ("zh-hans", "薪|合约|换工作|投资|贷款|主管|上司|谈钱|职场|结婚|配偶")])
def test_van_nam_cua_tre_khong_con_loi_nguoi_lon(nn, cam):
    for ngay in ("2014-08-21", "2016-03-02", "2012-06-15", "2018-11-30", "2015-01-09"):
        for c in _nam(nn, ngay)["chuong"]:
            for h in c.get("hop") or []:
                if h.get("it_lien_quan"):
                    continue
                chu = json.dumps({k: v for k, v in h.items() if k not in ("can_cu", "ma_mau", "sach", "nguon")}, ensure_ascii=False)
                assert not re.findall(cam, chu), (ngay, c["ma"], chu[:300])


def test_danh_sach_noi_lai_rieng_khong_bi_cat():
    """Danh sách riêng của ngôn ngữ dài hơn danh sách tiếng Việt vẫn dùng đủ (qua bản phủ thì chỉ còn 82 cặp đầu)."""
    from app.luangiai import loi_tre
    for nn in ("ko", "zh-hant", "zh-hans"):
        with ngon_ngu.dung(nn):
            assert len(loi_tre._cap_thay()) > 200, nn


def test_ngay_hen_viec_nam_trong_thang_tiet_da_cham():
    """"Tháng 2" của Bát tự / con giáp là tháng tiết chứa ngày 15 (từ khoảng 4/2): ngày hẹn việc không rơi vào mấy ngày đầu còn thuộc tháng tiết trước."""
    import datetime as dt

    from app.calc import huyen_khong as HK
    khac = 0
    for ngay in (dt.date(1988, 11, 2), dt.date(1975, 5, 9), dt.date(1996, 1, 20)):
        for th in range(1, 13):
            o = L.lop_thang(th, 2027, ngay, "Khảm")
            trong = [x["ngay"] for x in o["ngay_dep"] if HK.luu_nguyet_tai(dt.date.fromisoformat(x["ngay"]))["chi_thang"] == o["chi_thang"]]
            if trong:
                assert L._ngay_hop(o) == L._dm(trong[0])
                khac += trong[0] != o["ngay_dep"][0]["ngay"]
    assert khac          # có tháng thật sự phải bỏ ngày đầu tháng
