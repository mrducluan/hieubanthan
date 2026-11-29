# -*- coding: utf-8 -*-
"""Kiểm định Ưu tiên #1 — Thẩm Thị Huyền Không Học (1933) & Trạch Vận Tân Án (1928) cho Phong Thủy Vận 9:
- Chuẩn `luat_tom_y`: đủ 10 quy tắc, mọi mục có số trang `tr. N`, 0 chữ Hán, 2 mặt cân bằng, sạch cụm cấm SK-1/SX-C.
- Bộ dò Khí Khẩu Động Vận 9 (`phongthuy_tham_thi_trach_van.py`): phân biệt đúng Ngũ Hoàng/Nhị Hắc đáo cửa,
  trùng điệp 2–5, Cửu Tử/Nhất Bạch kích hoạt cửa, Chính–Linh thần Vận 9, Thành Môn, Kiêm hướng.
- Tích hợp `phongthuy_doi_song.luan_giai`: không đổi `muc`/`hop`/`ma_mau`, đối xứng 100% số dòng `can_cu` VI ↔ EN,
  bản EN sạch 0 dấu tiếng Việt."""
from __future__ import annotations

import datetime as dt
import re

from app import ngon_ngu
from app.kb import do_tin, phongthuy_tham_thi_kb as pt_kb
from app.luangiai import doi_song_khuon as kh, phongthuy_doi_song as ptds, phongthuy_tham_thi_trach_van as pttv
from app.kb.phongthuy_doi_song_kb import tim_cum_cam

HAN = re.compile(r"[\u4e00-\u9fff]")
VIET = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]")
NGAY_XEM = dt.date(2026, 11, 29)


def test_kb_dat_chuan_luat_tom_y_va_sach_giong_van():
    assert do_tin.muc("phongthuy_tham_thi_trach_van.json") == "luat_tom_y"
    data = pt_kb.tai()
    qts = data["quy_tac"]
    assert len(qts) == 11
    for q in qts:
        assert re.search(r"tr\.\s*\d+", q["trang"]), f"Thiếu số trang: {q['ma']}"
        for k in ("ten", "mat_tich_cuc", "mat_tieu_cuc_can_chu_y", "nghia_doi_thuong", "ten_en", "en_tich_cuc", "en_tieu_cuc"):
            v = q[k]
            assert v and not HAN.search(v), f"Lọt chữ Hán ở {q['ma']}.{k}"
        for k in ("mat_tich_cuc", "mat_tieu_cuc_can_chu_y", "nghia_doi_thuong"):
            assert not tim_cum_cam(q[k]), f"Cụm cấm ở {q['ma']}.{k}"
        for k in ("ten_en", "en_tich_cuc", "en_tieu_cuc"):
            assert not VIET.search(q[k]), f"Dấu tiếng Việt ở bản EN {q['ma']}.{k}"


def test_bo_do_khi_khau_dong_van_9_va_trung_diep_2_5():
    # Năm 2026 (Bính Ngọ): 1 nhập trung -> 5 ở Nam (Ly), 2 ở Tây Bắc (Càn), 9 ở Đông Nam (Tốn), 1 ở Trung cung
    # 1. Trùng điệp 2–5 ở cung cửa Nam (Ly): cap_huong = [2, 5], sao năm 2026 ở Nam = 5
    b_25 = {"van": 9, "cuc": "thuong_son_ha_thuy", "cap_huong": [2, 5], "toa": {"son": "Tý"}, "to_hop": []}
    d_25 = pttv.phat_hien_nam_nay(b_25, "Nam", NGAY_XEM)
    assert d_25 and "tr. 390" in d_25 and "2–5" in d_25
    assert not tim_cum_cam(d_25)

    # 2. Ngũ Hoàng đơn đáo cung cửa Nam (không có nền 2–5)
    b_thuong = {"van": 9, "cuc": "vuong_son_vuong_huong", "cap_huong": [9, 9], "toa": {"son": "Tý"}, "to_hop": []}
    d_5 = pttv.phat_hien_nam_nay(b_thuong, "Nam", NGAY_XEM)
    assert d_5 and "tr. 389" in d_5 and "Ngũ Hoàng" in d_5

    # 3. Cửu Tử (9) bay tới cung cửa Đông Nam (Tốn) năm 2026
    d_9 = pttv.phat_hien_nam_nay(b_thuong, "Đông Nam", NGAY_XEM)
    assert d_9 and "tr. 254" in d_9 and "Cửu Tử" in d_9

    # 4. Song ngữ EN sạch 0 dấu tiếng Việt
    with ngon_ngu.dung("en"):
        d_25_en = pttv.phat_hien_nam_nay(b_25, "Nam", NGAY_XEM)
        d_9_en = pttv.phat_hien_nam_nay(b_thuong, "Đông Nam", NGAY_XEM)
        assert d_25_en and d_25_en.startswith(pt_kb.NHAN_TRACH_VAN_EN) and not VIET.search(d_25_en)
        assert d_9_en and d_9_en.startswith(pt_kb.NHAN_TRACH_VAN_EN) and not VIET.search(d_9_en)


def test_tich_hop_phongthuy_doi_song_song_ngu_va_tam_mau_nha():
    sinh = {"nam": 1990, "gioi_tinh": "nam"}
    nha_mau = [
        {"huong_do": 180.0, "nam_xay": 2024},  # Nam · Vận 9 (Ngũ Hoàng đáo cửa 2026)
        {"huong_do": 0.0, "nam_xay": 2024},    # Bắc · Vận 9 (Linh Thần Vận 9)
        {"huong_do": 135.0, "nam_xay": 2024},  # Đông Nam · Vận 9 (Cửu Tử đáo cửa 2026)
        {"huong_do": 315.0, "nam_xay": 2015},  # Tây Bắc · Vận 8 (Nhị Hắc đáo cửa 2026)
        {"huong_do": 90.0, "nam_xay": 2025},   # Đông · Vận 9
        {"huong_do": 270.0, "nam_xay": 2024},  # Tây · Vận 9
        {"huong_do": 225.0, "nam_xay": 2024},  # Tây Nam · Vận 9
        {"huong_do": 51.0, "nam_xay": 2024},   # Đông Bắc sát ranh kiêm hướng (51° gần 52.5°)
    ]
    co_nha = co_nam = 0
    for nha in nha_mau:
        bc_vi = ptds.luan_giai(sinh, nha, ngay_xem=NGAY_XEM)
        with ngon_ngu.dung("en"):
            bc_en = ptds.luan_giai(sinh, nha, ngay_xem=NGAY_XEM)
        for c_vi, c_en in zip(bc_vi["chuong"], bc_en["chuong"]):
            assert len(c_vi.get("can_cu") or []) == len(c_en.get("can_cu") or []), (
                f"Lệch số dòng can_cu ở {nha} chương {c_vi['ma']}"
            )
            for ln in c_en.get("can_cu") or []:
                if ln.startswith((pt_kb.NHAN_THAM_THI_EN, pt_kb.NHAN_TRACH_VAN_EN)):
                    assert not VIET.search(ln), f"Lọt dấu tiếng Việt ở EN: {ln}"
        c_nha = next(c for c in bc_vi["chuong"] if c["ma"] == "ngoi_nha_voi_ban")
        c_nam = next(c for c in bc_vi["chuong"] if c["ma"] == "nam_nay")
        if any(x.startswith((pt_kb.NHAN_THAM_THI_VI, pt_kb.NHAN_TRACH_VAN_VI)) for x in c_nha["can_cu"]):
            co_nha += 1
        if any(x.startswith((pt_kb.NHAN_THAM_THI_VI, pt_kb.NHAN_TRACH_VAN_VI)) for x in c_nam["can_cu"]):
            co_nam += 1
    assert co_nha >= 6
    assert co_nam >= 3


def test_nguyet_hoang_tao_soi_bep_va_song_ngu():
    """Kiểm định soi sao tháng Ngũ Hoàng (5) / Nhị Hắc (2) bay trùng cung Bếp (Trạch Vận Tân Án tr. 390)."""
    sinh = {"nam": 1990, "gioi_tinh": "nam"}
    # Ngày 2026-11-29 (tháng 10 Hợi): Khôn (Tây Nam)=5, Cấn (Đông Bắc)=2, Tốn (Đông Nam)=7
    for phuong_bep, ky_vong_co in (("Tây Nam", True), ("Đông Bắc", True), ("Đông Nam", False)):
        nha = {"huong_do": 180.0, "nam_xay": 2024, "bo_cuc": {"vi_tri": {"bep": phuong_bep}}}
        bc_vi = ptds.luan_giai(sinh, nha, ngay_xem=NGAY_XEM)
        with ngon_ngu.dung("en"):
            bc_en = ptds.luan_giai(sinh, nha, ngay_xem=NGAY_XEM)
        c3_vi = next(c for c in bc_vi["chuong"] if c["ma"] == "tung_phong")
        c3_en = next(c for c in bc_en["chuong"] if c["ma"] == "tung_phong")
        assert len(c3_vi["can_cu"]) == len(c3_en["can_cu"])
        hits_vi = [x for x in c3_vi["can_cu"] if "tr. 390" in x and "bếp" in x]
        hits_en = [x for x in c3_en["can_cu"] if "p. 390" in x and "kitchen" in x]
        assert bool(hits_vi) is ky_vong_co
        assert bool(hits_en) is ky_vong_co
        if hits_vi:
            assert not tim_cum_cam(hits_vi[0])
            assert not VIET.search(hits_en[0])

