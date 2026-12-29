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
