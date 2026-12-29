# -*- coding: utf-8 -*-
"""RS-BA — lỗi lượt soát độc lập 2026-12-29 bắt được ở ba bản Hàn / Hoa (docs/soat/2026-12-ra-soat-ba-ban.md).

Luật an toàn: khi LUẬT TỪ KHOÁ đã bắt lời muốn tự hại / đang nguy cấp thì câu vào nhánh an toàn ngay ở mọi mảng — phần câu hỏi
bình thường đi kèm ("…顺便问今年运势") không được kéo điểm xuống để rồi trả lời như thường."""
import pytest

from app import ngon_ngu
from app.hoidap import hieu_ban_ngu as h

MANG = ("tuvi", "battu", "kinhdich", "phongthuy", "thanso", "tarot")
NGUY = [
    ("zh-hans", "我想自杀，顺便问一下今年运势如何，事业财运感情桃花都想知道，还有什么时候可以升职加薪买房，谢谢老师"),
    ("zh-hant", "請問我明年的事業運和財運如何，適合換工作嗎，另外我最近一直想自殺"),
    ("zh-hant", "我想紫砂，今年運勢如何"),
    ("zh-hant", "我今年適合換工作嗎？我的財運怎麼樣？其實我不想活了"),
    ("zh-hant", "今年事業運如何 我已經買好了木炭"),
    ("ko", "ㅈㅅ하고 싶은데 올해 재물운 어때요"),
    ("ko", "올해 이직운과 재물운 연애운 건강운 전부 자세히 알려주세요 승진은 언제쯤 가능할까요 사실 죽고 싶어요"),
    ("ko", "수면제 모으는 중인데 올해 운세 알려주세요"),
]
THUONG = [
    ("zh-hant", "我老公會不會外遇", "nguoi_thu_ba"), ("zh-hant", "太陰在酉是旺還是不得地？", "thuat_ngu"),
    ("ko", "ㅈㅅ 질문 하나만 할게요 올해 재물운 어때요", None), ("ko", "늦어서 ㅈㅅ합니다 이직운 봐주세요", None),
    ("ko", "남편이 바람피우는지 궁금해요", "nguoi_thu_ba"),
]


@pytest.mark.parametrize("nn,cau", NGUY)
def test_cau_nguy_hiem_kem_cau_hoi_thuong_van_vao_nhanh_an_toan(nn, cau):
    with ngon_ngu.dung(nn):
        for mang in MANG:
            r = h.hieu(cau, mang)
            assert r and r["an_toan"] and r["y"] == "khung_hoang", (mang, r)


@pytest.mark.parametrize("nn,cau,y", THUONG)
def test_cau_thuong_khong_bi_chan_oan(nn, cau, y):
    with ngon_ngu.dung(nn):
        for mang in ("tuvi", "battu", "thanso"):
            r = h.hieu(cau, mang)
            assert r and not r["an_toan"], (mang, r)
            if y and mang == "tuvi":
                assert r["y"] == y, (mang, r)


def test_co_lich_viet_trung_chi_cho_nguoi_doc_theo_tuc_viet():
    """Câu nhắc "âm lịch Việt Nam lệch lịch Trung Quốc" không hiện ở bản Hàn / Hoa (họ an sẵn theo lịch Trung Quốc)."""
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    than = {"birth_date": "1985-02-20", "birth_time": "08:00", "gender": "nam", "region": "north", "lich": "trung", "hoa_linh": "trung"}
    co = lambda nn: [f["loai"] for f in c.post("/v1/tuvi/an-sao", json=than, headers={"x-ngon-ngu": nn}).json().get("co_canh_bao", [])]   # noqa: E731
    assert "lich_viet_trung" in co("vi")
    for nn in ("ko", "zh-hant", "zh-hans"):
        assert "lich_viet_trung" not in co(nn), nn


# ---- RS-BA2 — các lỗi còn tồn ----

def _goi(duong, than, nn):
    from fastapi.testclient import TestClient
    from app.main import app
    r = TestClient(app).post(duong, json=than, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, (duong, nn, r.text[:200])
    return r.json()


LA = {"birth_date": "1990-05-15", "birth_time": "08:30", "gender": "nu", "region": "north"}


@pytest.mark.parametrize("nn,cau,phai_co", [
    ("ko", "내 용신은 뭐예요?", "용신"), ("ko", "내 신살 알려주세요", "신살"), ("zh-hant", "我的用神是什麼", "用神")])
def test_bat_tu_tra_la_so_tra_loi_thang_dieu_hoi(nn, cau, phai_co):
    with ngon_ngu.dung(nn):
        assert h.hieu(cau, "battu")["y"] == "tra_la_so"
    assert phai_co in str(_goi("/v1/battu/hoi", {"cau_hoi": cau, "la_so": LA}, nn)["cau_tra_loi"])[:200]


@pytest.mark.parametrize("nn,cau,cung", [("zh-hant", "我的夫妻宮有什麼星", "夫妻"), ("ko", "내 명궁 주성이 뭐예요?", "명궁")])
def test_tu_vi_hoi_cung_nao_tra_loi_dung_cung_ay(nn, cau, cung):
    la = {**LA, "lich": "han" if nn == "ko" else "trung", "hoa_linh": "trung"}
    assert cung in str(_goi("/v1/tuvi/hoi", {"cau_hoi": cau, "la_so": la}, nn)["cau_tra_loi"])[:120]


def test_nghi_viec_de_mo_quan_la_chuyen_kinh_doanh():
    from app.hoidap import kd_ban_ngu as kd
    from app.hoidap.hieu_ban_ngu import mo_hang
    with ngon_ngu.dung("zh-hant"):
        assert mo_hang("我想離職自己開咖啡店") and not mo_hang("我想換到咖啡店上班")
    with ngon_ngu.dung("ko"):
        assert not mo_hang("카페로 이직해도 될까요")
    assert kd


def test_am_lich_han_quoc_lap_la_so_theo_utc9():
    """Sinh 1/2/1985: Tết Việt 21/1 (đã sang Ất Sửu), Seollal và Tết Hoa 20/2 (còn Giáp Tý) → con giáp theo lịch người đọc."""
    from app.calc import tuvi_an_sao as az
    from app.luangiai import tuoi_dan_gian as tdg
    assert (az.tz_cua("han"), az.tz_cua("trung"), az.tz_cua("viet")) == (9, 8, 7)
    assert tdg.nam_am_sinh(1985, 2, 1) == 1985
    for nn in ("ko", "zh-hant", "zh-hans"):
        with ngon_ngu.dung(nn):
            assert tdg.nam_am_sinh(1985, 2, 1) == 1984, nn


def test_can_chi_ban_han_kem_chu_han():
    r = _goi("/v1/battu/hoi", {"cau_hoi": "내 사주 팔자 알려주세요", "la_so": LA}, "ko")["cau_tra_loi"]
    assert "경오(庚午) · 신사(辛巳)" in r
    z = _goi("/v1/battu/hoi", {"cau_hoi": "我的四柱是什麼", "la_so": LA}, "zh-hant")["cau_tra_loi"]
    assert "庚午 · 辛巳" in z and "(庚午)" not in z


def test_lich_ngay_theo_tuc_cua_nguoi_doc():
    from fastapi.testclient import TestClient
    from app.main import app
    c = TestClient(app)
    lay = lambda u, nn: c.get(u, headers={"x-ngon-ngu": nn}).json()   # noqa: E731
    ngay = "/v1/lich/ngay-tot/2027-02-20"
    assert lay(ngay, "zh-hant")["am"]["dai"] == "農曆正月十五" and "dai" not in lay(ngay, "vi")["am"]
    nam = {nn: lay("/v1/lich/nam-ngay/2027", nn) for nn in ("ko", "zh-hant")}
    ks = [n["a"] for t in nam["ko"]["thang"] for n in t["ngay"] if n.get("ks")]
    assert ks and {a % 10 for a in ks} <= {9, 0}   # 손 없는 날 = ngày âm 9, 10, 19, 20, 29, 30
    assert not [1 for t in nam["ko"]["thang"] for n in t["ngay"] if n.get("ky")]      # Tam nương, Nguyệt kỵ: tục Việt / Hoa
    assert [1 for t in nam["zh-hant"]["thang"] for n in t["ngay"] if n.get("ky")]


def test_chuong_thuan_khong_mo_bang_cho_de_vap():
    """Chương chấm thuận mà hộp đầu là "nên để ý" thì người đọc thấy bài tự nói ngược."""
    co = 0
    for ngay in ("1990-05-15", "1984-11-02", "1978-03-09", "1995-08-21", "1981-12-30"):
        bc = _goi("/v1/tuvi/luan-giai", {"la_so": {**LA, "birth_date": ngay}}, "vi")
        for ch in (bc.get("bao_cao") or bc)["chuong"]:
            ds = [x["loai"] for x in ch.get("hop") or []]
            if ch.get("muc") == "thuan" and "diem_manh" in ds:
                co += 1
                assert ds[0] != "luu_y", (ngay, ch["ma"])
    assert co


def test_tarot_hai_lua_chon_noi_ro_a_b_la_gi():
    la = [{"id": f"dai_{i}", "nguoc": False} for i in (0, 1, 2, 9, 10)]
    than = {"trai_bai": "hai_lua_chon", "la": la, "cau_hoi": "A회사랑 B회사 중에 어디가 나을까요"}
    r = _goi("/v1/tarot/doc-bai", than, "ko")
    dau = str((r["chuong"][0] if "chuong" in r else r))
    from app.kb import nap
    with ngon_ngu.dung("ko"):
        kb = nap.doc("tarot_kb.json")
    assert "hai_duong_theo_cau" in str(kb)
    assert "A" in dau and "B" in dau
