# -*- coding: utf-8 -*-
"""Nhật ký hỏi đáp: không được lọt ngày sinh, SĐT, email, họ tên."""
from __future__ import annotations

import datetime as dt

import pytest

from app import nhat_ky
from app.narrative import hoi_van


@pytest.mark.parametrize("vao,khong_con", [
    ("Anh ấy sinh 8/7/1993, tính cách thế nào?", "1993"),
    ("Số của tôi 0912345678 có hợp không?", "0912345678"),
    ("Mail tôi a.b@gmail.com, xem giúp", "gmail"),
    ("Tên con tôi là Nguyễn Minh An có tốt không?", "Minh An"),
])
def test_loc_thong_tin_ca_nhan(vao, khong_con):
    assert khong_con not in nhat_ky.loc_cau_hoi(vao)


def test_ban_ghi_khong_co_ho_ten_ngay_sinh():
    nguoi = {"ho_ten": ["Nguyễn Đức Luân"], "ngay": 24, "thang": 10, "nam": 1988}
    kq = hoi_van.tra_loi("Tôi hợp với nghề gì?", nguoi, None, dt.date(2026, 9, 30), dung_llm=False)
    bg = nhat_ky.ban_ghi("Tôi hợp với nghề gì?", kq)
    s = str(bg)
    assert "Luân" not in s and "1988" not in s and "user_id" not in s


def test_tat_mac_dinh(monkeypatch):
    monkeypatch.delenv("NHAT_KY_HOI", raising=False)
    assert nhat_ky.bat() is False


# ----------------------------------------------------------------- Huyền học (migration 0005)
def test_huyenhoc_loc_nam_gio():
    s = nhat_ky.loc_cau_hoi_huyenhoc("Tôi sinh năm 1988 lúc 9 giờ 30, nam, hợp hướng gì?")
    assert "1988" not in s and "9 giờ" not in s


def test_huyenhoc_khong_luu_tra_loi_khi_co_du_lieu_sinh():
    from app.hoidap import battu as bh, kinhdich as kd, phongthuy as ph  # noqa: PLC0415
    kq = bh.tra_loi("Tôi thân vượng hay thân nhược?", {"lich": dt.datetime(1990, 5, 17, 12, 30), "gioi_tinh": "nam"},
                    dt.date(2026, 9, 30))
    bg = nhat_ky.ban_ghi_huyenhoc("battu", "Tôi thân vượng hay thân nhược?", kq, True)
    assert bg["cau_tra_loi"] is None and "Nhâm Ngọ" not in str(bg) and "1990" not in str(bg)
    # năm sinh nêu ngay trong câu → vẫn coi là dữ liệu sinh
    kq = ph.tra_loi("Tôi sinh năm 1988, nam, hợp hướng gì?", None, dt.date(2026, 9, 30))
    bg = nhat_ky.ban_ghi_huyenhoc("phongthuy", "Tôi sinh năm 1988, nam, hợp hướng gì?", kq, False)
    assert bg["cau_tra_loi"] is None and bg["co_du_lieu_sinh"] is True and "1988" not in str(bg)
    # Kinh Dịch không dùng ngày sinh → lưu câu trả lời
    kq = kd.tra_loi("Tôi có nên nghỉ việc không?", "tu_dong", gia_tri_hao=[7, 7, 8, 7, 7, 9])
    bg = nhat_ky.ban_ghi_huyenhoc("kinhdich", "Tôi có nên nghỉ việc không?", kq, False)
    assert bg["cau_tra_loi"] and bg["mo_dun"] == "kinhdich" and "user_id" not in bg


# ----------------------------------------------------------------- QC LG-ĐS: tên một chữ, liên kết, tên sao
@pytest.mark.parametrize("vao,khong_con", [
    ("tôi tên Lan, năm nay đổi việc được không?", "Lan"),
    ("Mình là Hùng, 34 tuổi, có nên cưới?", "Hùng"),
    ("xin chào, tôi là Mai nha", "Mai"),
    ("Mình là Khoa, hỏi chút", "Khoa"),                    # "Khoa" trùng tên Hoá Khoa — một chữ sau "là" vẫn lọc
    ("Chồng tôi tên Minh Anh có hợp không", "Minh"),
    ("xem fb.com/lan.99 giúp", "fb.com"),
    ("https://www.facebook.com/lan.nguyen nhé", "facebook"),
    ("zalo.me/0912 nhé", "zalo"),
    ("nick @lan_99 đó", "lan_99"),
])
def test_loc_ten_mot_chu_va_lien_ket(vao, khong_con):
    assert khong_con not in nhat_ky.loc_cau_hoi(vao)
    assert khong_con not in nhat_ky.loc_cau_hoi_huyenhoc(vao)


@pytest.mark.parametrize("cau", [
    "Chính tinh của tôi là Thiên Cơ thì sao?",
    "Cung Mệnh của tôi có Thiên Cơ ở đó",
    "Tôi là Thiên Cơ ở Mệnh à?",
    "Lá số có Tả Phù Hữu Bật ở Mệnh",
    "Mệnh có Hoá Kỵ và Kình Dương thì sao",
    "Quan Lộc có Thất Sát, Tài Bạch có Vũ Khúc",
    "năm nay ở đâu ổn, ấy là điều tôi lo",               # chữ thường có dấu không phải chữ hoa
])
def test_khong_loc_nham_ten_sao_cung(cau):
    assert nhat_ky.loc_cau_hoi_huyenhoc(cau) == cau


def test_nhung_dung_chung_bo_loc():
    from app import nhung  # noqa: PLC0415
    s = "Tôi tên Lan, xem fb.com/abc"
    assert nhung.loc_them(s) == nhat_ky.loc_ten_lien_ket(s) == "Tôi tên [tên], xem [liên kết]"


# 0031: nhật ký chỉ ghi qua hàm ghi_nhat_ky_hoi bằng khoá riêng NHAT_KY_KHOA — thiếu khoá thì tắt hẳn, không ghi thẳng bảng.
def test_can_khoa_rieng_moi_bat(monkeypatch):
    monkeypatch.setenv("NHAT_KY_HOI", "1")
    monkeypatch.setenv("SUPABASE_URL", "https://x.supabase.co")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon")
    monkeypatch.delenv("NHAT_KY_KHOA", raising=False)
    assert nhat_ky.bat() is False
    monkeypatch.setenv("NHAT_KY_KHOA", "ngan")
    assert nhat_ky.bat() is False                      # khoá < 32 ký tự: DB cũng từ chối → khỏi gọi
    monkeypatch.setenv("NHAT_KY_KHOA", "k" * 40)
    assert nhat_ky.bat() is True


def test_gui_qua_ham_rpc_kem_khoa(monkeypatch):
    goi = {}

    def gia_post(url, **kw):
        goi["url"], goi["json"], goi["headers"] = url, kw["json"], kw["headers"]

    monkeypatch.setenv("SUPABASE_URL", "https://x.supabase.co/")
    monkeypatch.setenv("SUPABASE_ANON_KEY", "anon")
    monkeypatch.setenv("NHAT_KY_KHOA", "k" * 40)
    monkeypatch.setattr(nhat_ky.httpx, "post", gia_post)
    nhat_ky._gui("thanso_hoi_nhat_ky", {"cau_hoi_da_loc": "x"})
    assert goi["url"] == "https://x.supabase.co/rest/v1/rpc/ghi_nhat_ky_hoi"
    assert goi["json"] == {"p_bang": "thanso_hoi_nhat_ky", "p_du_lieu": {"cau_hoi_da_loc": "x"}, "p_khoa": "k" * 40}
    assert goi["headers"]["apikey"] == "anon"


@pytest.mark.parametrize("nn,cau,ghi", [("vi", "Tôi có nên đổi việc?", True), ("en", "Should I change jobs?", True), ("ko", "이직해도 될까요?", False),
                                        ("zh-hant", "該換工作嗎？", False), ("zh-hans", "该换工作吗？", False), ("ko", "tarot", False), ("vi", "이직해도 될까요?", False)])
def test_ba_ban_khong_ghi_cau_hoi(monkeypatch, nn, cau, ghi):
    """BA-5: trang riêng tư /ko, /zh-hant, /zh-hans hứa không lưu câu hỏi."""
    from app import ngon_ngu
    monkeypatch.setattr(nhat_ky, "bat", lambda: True)
    with ngon_ngu.dung(nn):
        assert nhat_ky._duoc_ghi(cau) is ghi
