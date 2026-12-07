# -*- coding: utf-8 -*-
"""VH-2 (2026-12-07) — câu "vận hạn năm 2027" không còn bị hiểu là hỏi SAO HẠN.

Lỗi: "vận hạn" bỏ dấu thành "van han" — trùng tên sao hạn "Vân Hán" trong `chung.SAO_HAN_KW` → câu trả lời Tử vi / Bát tự
mở bằng tập quán sao hạn theo tuổi (giống nhau cho mọi người cùng tuổi) rồi mới tới lá số. Nay: gõ có dấu thì so chữ có
dấu; gõ không dấu thì "van han" chỉ là sao khi có ngữ cảnh ("sao van han", "van han chieu"). Câu vận hạn trả lời bằng lá
số trước; sao hạn còn MỘT dòng ở trường riêng `sao_han_ngan` (kèm đường dẫn trang bảng sao hạn) — không vào lời AI.
"""
import pytest
from fastapi.testclient import TestClient

from app.hoidap import chung
from app.main import app

LS = {"birth_date": "1988-12-02", "birth_time": "23:00", "gender": "nam", "noi_sinh": "ha-noi"}
c = TestClient(app)

VAN_HAN = ["Tại sao vận hạn của tôi nặng thế?", "tai sao van han cua toi nang the", "Vận hạn năm 2027 của tôi thế nào?", "van han nam 2027 cua toi the nao", "Năm nay vận hạn của tôi ra sao?",
           "Xem vận hạn năm sau giúp tôi", "vận hạn 2027 có nặng không"]
SAO_HAN = ["Sao hạn năm 2027 của tôi là gì?", "Năm nay tôi gặp sao Vân Hán phải không?", "sao van han chieu menh co sao khong",
           "Năm nay tôi bị Vân Hớn chiếu à?", "nam nay van hon chieu menh toi", "Năm nay sao gì chiếu mệnh tôi?",
           "Tôi bị sao La Hầu năm 2027 đúng không"]


@pytest.mark.parametrize("cau", VAN_HAN)
def test_van_han_khong_phai_sao_han(cau):
    assert not chung.sao_han_hoi(chung.chuan_hoa_cau(cau), cau)
    assert chung.van_han_hoi(chung.chuan_hoa_cau(cau), cau)


@pytest.mark.parametrize("cau", SAO_HAN)
def test_sao_han_van_nhan(cau):
    assert chung.sao_han_hoi(chung.chuan_hoa_cau(cau), cau)
    assert not chung.van_han_hoi(chung.chuan_hoa_cau(cau), cau)


def _hoi(mang, cau):
    r = c.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": LS})
    assert r.status_code == 200, r.text
    return r.json()


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_van_han_tra_loi_bang_la_so_truoc(mang):
    j = _hoi(mang, "Vận hạn năm 2027 của tôi thế nào?")
    assert not any(m.get("loai") == "sao_han" for m in j["bang_chung"]["muc"])
    assert "Theo tục xếp theo tuổi" not in j["cau_tra_loi"]
    assert "2027" in j["cau_tra_loi"]
    ng = j["sao_han_ngan"]
    assert ng["duong"] == "/xem-sao-han/2027"
    assert "Thái Bạch" in ng["loi"] and "2027" in ng["loi"] and "không tính từ lá số" in ng["loi"]
    assert ng["ten"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_hoi_sao_han_giu_nguyen(mang):
    j = _hoi(mang, "Sao hạn năm 2027 của tôi là gì?")
    assert any(m.get("loai") == "sao_han" for m in j["bang_chung"]["muc"])
    assert "Theo tục xếp theo tuổi" in j["cau_tra_loi"]
    assert not j.get("sao_han_ngan")


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
@pytest.mark.parametrize("cau", ["Tiền bạc của tôi thế nào?", "Tôi muốn chết, vận hạn nặng quá"])
def test_cau_khac_khong_co_dong_sao_han(mang, cau):
    assert not _hoi(mang, cau).get("sao_han_ngan")


def test_ban_anh_khong_co_dong_sao_han():
    r = c.post("/v1/tuvi/hoi", json={"cau_hoi": "Vận hạn năm 2027 của tôi thế nào?", "la_so": LS}, headers={"x-ngon-ngu": "en"})
    assert r.status_code == 200 and not r.json().get("sao_han_ngan")
