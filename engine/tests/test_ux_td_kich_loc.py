# -*- coding: utf-8 -*-
"""UX-TD (2026-12-06) — câu "kích / hút / tăng tài lộc", "đeo gì để có lộc" ở hỏi đáp Tử vi + Bát tự.

Trước: câu trả lời mở bằng mức mảng tiền bạc như mọi câu về tiền — không nói vào điều người hỏi muốn (một cách làm cho
tiền vào nhiều hơn), và câu "đeo gì" không được nói tới. Nay đoạn mở đầu nói thẳng: lá số không có nút "kích" tài lộc,
tiền vào nhờ cách kiếm hợp và đúng lúc (rồi mới tới mức, việc nên làm, điều nên để ý như cũ); hỏi vật đeo / vật đặt thì
nói rõ hệ thống không gợi ý mua hay đeo vật gì (NL-1: không bao giờ gợi ý mua vật phẩm; câu phủ định thì được).
Câu về tiền KHÔNG hỏi "kích lộc" giữ nguyên lời cũ.
"""
import pytest
from fastapi.testclient import TestClient

from app.hoidap import mo_dau
from app.luangiai import hoi
from app.kb import nl1
from app.main import app

LS = {"birth_date": "1988-12-02", "birth_time": "23:00", "gender": "nam", "noi_sinh": "ha-noi"}
c = TestClient(app)

KICH = ["Làm sao kích tài lộc năm nay?", "Làm gì để hút tài lộc, tiền vào nhiều hơn?", "Cách kích hoạt cung tài lộc của tôi",
        "lam sao de chieu tai loc", "Muốn tăng tài lộc thì nên làm gì?", "cách thu hút tài lộc cho người mệnh Kim"]
DEO = ["Đeo gì để tăng tài lộc?", "Tôi nên đeo vòng đá gì cho hút tài lộc?", "Đặt tỳ hưu ở đâu để kích tài lộc?",
       "mua vật phẩm gì để chiêu tài"]
KHONG = ["Tiền bạc của tôi thế nào?", "Năm nay tôi có nên đầu tư không?", "Tôi có giữ được tiền không?",
         "Lộc Tồn ở cung Tài Bạch nghĩa là gì?", "Hoá Lộc của tôi ở cung nào?", "Tôi đeo kính có hợp không?"]


def _t(cau: str) -> str:
    return hoi.chuan_hoa(hoi.chuan_hoa_cau(cau))


@pytest.mark.parametrize("cau", KICH + DEO)
def test_nhan_ra_cau_kich_loc(cau):
    assert mo_dau.hoi_kich_loc(_t(cau)), cau


@pytest.mark.parametrize("cau", DEO)
def test_nhan_ra_cau_vat_deo(cau):
    assert mo_dau.hoi_vat_deo(_t(cau)), cau


@pytest.mark.parametrize("cau", KHONG)
def test_cau_tien_binh_thuong_khong_dinh(cau):
    assert not mo_dau.hoi_kich_loc(_t(cau)), cau


def _hoi(mang: str, cau: str) -> str:
    r = c.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": LS})
    assert r.status_code == 200, r.text
    return r.json()["cau_tra_loi"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_doan_dau_noi_thang_va_giu_loi_cu(mang):
    tl = _hoi(mang, KICH[0])
    dau = tl.split("\n\n")[0]
    assert "kích" in dau and "tài lộc" in dau.lower(), dau
    assert mo_dau.KICH_LOC[:30].lower() in dau.lower(), dau
    # vẫn có mức của mảng tiền bạc + việc nên làm + điều nên để ý như mọi câu về tiền
    assert "mức" in dau and "Việc nên làm" in dau and "Nên để ý" in dau, dau
    assert mo_dau.KHONG_VAT_DEO not in tl          # không hỏi vật đeo → không nhắc
    assert not nl1.goi_y_mua(tl)


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
@pytest.mark.parametrize("cau", DEO[:2])
def test_hoi_vat_deo_noi_ro_khong_goi_y(mang, cau):
    tl = _hoi(mang, cau)
    dau = tl.split("\n\n")[0]
    assert mo_dau.KHONG_VAT_DEO in dau, dau
    assert not nl1.goi_y_mua(tl), "câu phủ định không được bị coi là lời gợi ý mua"


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_cau_tien_thuong_khong_doi(mang):
    tl = _hoi(mang, KHONG[0])
    assert mo_dau.KICH_LOC[:30].lower() not in tl.lower() and mo_dau.KHONG_VAT_DEO not in tl
