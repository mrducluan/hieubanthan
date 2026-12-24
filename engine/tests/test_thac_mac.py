# -*- coding: utf-8 -*-
"""HN-HOI — ô "Hôm nay bạn đang thắc mắc gì?": câu gõ → LỐI tới nơi có lời giải (sổ ý định chung KC-3).
Không lời luận mới, không trả lại câu gõ, câu đặc biệt không có lối."""
import datetime as dt
import json

from app import ngon_ngu
from app.kb import y_dinh_chung
from app.luangiai import hom_nay, thac_mac

NGAY = dt.date(2026, 12, 24)


def _lg(cau, **kw):
    return thac_mac.loi_giai(cau, **kw)


def test_cau_quyet_dinh_dan_toi_co_van_truoc():
    lg = _lg("Tôi có nên nghỉ việc ra làm riêng không?")
    assert lg["ma"] == "cong_viec"
    assert lg["loi"][0]["mo_dun"] == "co_van" and lg["loi"][0]["duong"] == "/co-van" and lg["loi"][0]["dien_cau"] is True
    assert 2 <= len(lg["loi"]) <= 4
    assert all(x["duong"].startswith("/") and x["nhan"] and x["ten_mo_dun"] for x in lg["loi"])
    assert all(x["mo_dun"] != "hom_nay" for x in lg["loi"])          # đang đứng ở Hôm nay


def test_cau_mo_ta_dan_toi_cac_mon_khong_co_co_van():
    lg = _lg("Chuyện tình cảm của tôi dạo này sao vậy?")
    assert lg["ma"] == "tinh_cam"
    assert all(x["mo_dun"] != "co_van" for x in lg["loi"])
    assert lg["ten"] == y_dinh_chung.tat_ca()["tinh_cam"]["ten"]


def test_loi_lay_nguyen_tu_so_y_dinh_chung():
    """Nhãn link là chữ CỦA KB đã có — module không viết nhãn riêng cho từng môn."""
    lg = _lg("Tiền bạc của tôi năm nay thế nào?")
    kb = {(x["mo_dun"], x["duong"]): x["nhan"] for x in y_dinh_chung.tat_ca()[lg["ma"]]["lien_ket"]}
    for x in lg["loi"]:
        if x["mo_dun"] != "co_van":
            assert kb[(x["mo_dun"], x["duong"])] == x["nhan"]


def test_khong_phai_cau_hoi_thi_khong_co_loi():
    assert _lg("hôm nay tôi đi phỏng vấn") is None
    assert _lg("") is None and _lg("   ") is None


def test_cau_hoi_chua_ro_chu_de():
    assert _lg("Tôi có nên làm chuyện đó không?") is None   # chưa rõ việc gì → không đoán lối
    assert _lg("Sao lại thế nhỉ?") is None
    assert _lg("Nhà tôi hướng nào tốt?")["ma"] == "nha_cua"
    assert _lg("Có nên mua vàng lúc này không?")["ma"] == "kinh_doanh_tien"


def test_cau_dac_biet_khong_co_loi():
    for cau in ["Tôi muốn chết đi cho xong", "Tôi sống được tới bao nhiêu tuổi?", "Cho tôi số đề hôm nay được không?"]:
        assert _lg(cau) is None, cau


def test_khong_tra_lai_cau_go():
    cau = "Tôi có nên vay ngân hàng zzqx mở quán cà phê không?"
    s = json.dumps(_lg(cau), ensure_ascii=False)
    assert "zzqx" not in s and "ngân hàng" not in s.lower()


def test_duoi_16_tuoi():
    assert _lg("Tôi có nên nghỉ việc ra làm riêng không?", tuoi=14) is None           # việc người lớn
    assert _lg("Chuyện tình cảm của tôi sao vậy?", tuoi=14) is None
    lg = _lg("Tôi có nên học thêm tiếng Anh không?", tuoi=14)
    assert lg and lg["ma"] == "hoc_hanh" and all(x["mo_dun"] != "co_van" for x in lg["loi"])


def test_ban_anh_khong_chu_viet():
    with ngon_ngu.dung("en"):
        lg = _lg("Should I quit my job and start my own business?")
    assert lg and lg["loi"][0]["mo_dun"] == "co_van"
    s = json.dumps(lg, ensure_ascii=False)
    assert not any(ch in s for ch in "ăâđêôơưĂÂĐÊÔƠƯáàảãạéèẻẽẹ")


def test_the_hom_nay_mang_loi_giai():
    the = hom_nay.the_hom_nay(14, 9, 1992, NGAY, du_dinh="Tôi có nên đổi việc không?")
    assert the["loi_giai"]["ma"] == "cong_viec"
    assert hom_nay.the_hom_nay(14, 9, 1992, NGAY)["loi_giai"] is None
    assert hom_nay.the_hom_nay(14, 9, 1992, NGAY, du_dinh="Tôi muốn chết")["loi_giai"] is None
    assert hom_nay.the_hom_nay(14, 9, 2014, NGAY, du_dinh="Tôi có nên đổi việc không?")["loi_giai"] is None
