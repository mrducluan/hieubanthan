# -*- coding: utf-8 -*-
"""CN-BV — Cẩm nang 5 trụ (`/v1/doanh-chu/cam-nang-kinh-doanh`) sau audit 2026-12-03: sơ đồ 9 ô cho web vẽ, Thành Môn theo
vận HIỆN TẠI, lời "cục của vận cũ", Tử vi đọc đúng cung Thiên Di / Nô Bộc / Điền Trạch, bảng so sánh không điểm số,
ngày khai trương tính một lần."""
from __future__ import annotations

import datetime as dt
import re

from app import ngon_ngu
from app.calc import huyen_khong as hk
from app.calc import tuvi_an_sao as az
from app.hoidap.tuvi import tom_tat
from app.luangiai import doanh_chu_cam_nang as cn
from app.luangiai import tuvi_doi_song as tvd

D0 = dt.date(2026, 12, 3)
NS = dt.date(1988, 12, 2)
MB_A = {"ten_diem": "A", "loai_hinh": "cua_hang", "do_huong": 135, "nam_xay": 2016}
MB_B = {"ten_diem": "B", "loai_hinh": "cua_hang", "do_huong": 270}


def _kq(ds=(MB_A, MB_B), gio="23:00"):
    return cn.lap_cam_nang(ngay_sinh=NS, gioi_tinh="nam", gio_sinh=gio, mat_bang_ung_vien=list(ds), ngay_xem=D0)


def test_so_do_9_o_dung_ban_sao_va_khu():
    a = _kq()["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    so_do = a["so_do"]
    assert len(so_do) == 9 and sum(o["cua"] for o in so_do) == 1
    tb = hk.trach_ban(2016, "Càn")
    ln = hk.luu_nien(2026)["cung"]
    theo = {o["phuong_ma"]: o for o in so_do}
    for c in tb["cung"]:
        o = theo[c["phuong"]]
        assert (o["sao_son"], o["sao_huong"], o["sao_nam"]) == (c["son"], c["huong"], ln[c["cung"]])
    # mọi khu engine đặt đều nằm trên đúng ô
    for kv in a["danh_sach_khu_vuc"]:
        for p in kv["phuong_ma"].split(", "):
            assert kv["ma"] in theo[p]["khu"]
    # sao năm 5 / 2 → ô giữ yên
    assert all(o["muc"] == "can_chu_y" for o in so_do if o["sao_nam"] in (5, 2))


def test_thanh_mon_theo_van_hien_tai_va_ghi_chu_van_xay():
    a = _kq()["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    tm = a["thanh_mon_quyet"]
    assert tm["van"] == 9 and tm["phuong_ma"] == "Đông"            # Vận 9: sao 9 bay tới Phó Thành Môn phía Đông
    assert "Vận 8" in tm["luan_giai"] and "Nam" in tm["luan_giai"]  # kết quả theo vận xây vẫn nêu, không lẫn
    assert [o["phuong_ma"] for o in a["so_do"] if o["thanh_mon"]] == ["Đông"]


def test_cuc_cua_van_cu_noi_ro_sao_o_cua():
    a = _kq()["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    assert a["van_doi"] and "Vận 8" in a["van_doi"] and "đã lui" in a["van_doi"] and "Đông" in a["van_doi"]
    # nhà xây ở vận hiện tại → không có lời đổi vận
    moi = _kq(({**MB_A, "nam_xay": 2025},))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    assert moi["van_doi"] is None


def test_khong_ro_nam_xay_khong_lap_ban():
    b = _kq()["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][1]
    assert b["thanh_mon_quyet"] is None and b["van_doi"] is None
    assert all(o["sao_son"] is None and o["sao_huong"] is None for o in b["so_do"])
    assert len(b["so_do"]) == 9


def test_bang_so_sanh_chi_khi_hai_diem_va_khong_diem_so():
    kq = _kq()
    bang = kq["chon_dia_diem_cua_hang"]["bang_so_sanh"]
    assert bang and len(bang["mat_bang"]) == 2 and len(bang["o"]) == len(bang["tieu_chi"]) == 5
    assert not re.search(r"\d+\s*/\s*\d+|điểm số:|tổng", str(bang["o"]))
    assert _kq((MB_A,))["chon_dia_diem_cua_hang"]["bang_so_sanh"] is None


def test_tu_vi_doc_dung_ba_cung():
    kq = _kq()
    sinh = az.chuan_sinh({"ngay": NS, "ti": az.time_index(23, 0), "gioi_tinh": "nam", "tz_lich": 7.0})
    cc = tvd.cham_cung(tom_tat(az.an_sao_tho(sinh["ngay"], sinh["ti"], "nam", "vi-VN", **tvd._sinh_kw(sinh))))
    assert kq["mo_rong_thi_truong"]["muc_thien_di"] == cc["Thiên Di"]["muc"]
    assert kq["phoi_hop_nhan_su"]["muc_no_boc"] == cc["Nô Bộc"]["muc"]
    assert kq["bo_tri_cua_hang_buon_ban"]["muc_dien_trach"] == cc["Điền Trạch"]["muc"]
    khong_gio = _kq(gio=None)
    assert khong_gio["mo_rong_thi_truong"]["muc_thien_di"] is None


def test_ngay_khai_truong_mot_lan_va_huong_tot_theo_thu_hang():
    kq = _kq()
    assert 1 <= len(kq["ngay_khai_truong"]) <= 5
    assert all("ngay_khai_truong" not in m for m in kq["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"])
    # Chấn: Sinh Khí Nam, Thiên Y Bắc, Diên Niên Đông Nam, Phục Vị Đông
    assert kq["chon_dia_diem_cua_hang"]["huong_hop_menh_chu"] == ["Nam", "Bắc", "Đông Nam", "Đông"]


def test_ten_mui_nhon_khong_thuat_ngu_va_ban_anh_sach():
    m = _kq()["mo_rong_thi_truong"]
    assert "(" not in m["ten_mui_nhon"] and m["thuat_ngu_mui_nhon"]
    assert [x["diem"] for x in m["ngu_hanh"]] == sorted((x["diem"] for x in m["ngu_hanh"]), reverse=True)
    viet = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]", re.I)
    with ngon_ngu.dung("en"):
        kq = _kq()
    bang = kq["chon_dia_diem_cua_hang"]["bang_so_sanh"]
    assert not viet.search(str([bang["tieu_chi"], bang["o"], bang["ghi_chu"]]))
    assert not viet.search(str([x["cau"] + x["vi_sao"] for x in kq["chon_dia_diem_cua_hang"]["loan_dau"]]))
    a = kq["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    assert not viet.search(a["van_doi"] + a["thanh_mon_quyet"]["luan_giai"])


# ---- Đề xuất 1 + 2: khung mét thật · nhà góc hai mặt tiền --------------------------------------------------------------
def test_o_luoi_xoay_theo_cua_va_giu_chieu_kim_dong_ho():
    from app.luangiai.doanh_chu_mat_bang import o_luoi
    assert o_luoi("Đông Nam", "Đông Nam") == (2, 1)              # cửa giữa cạnh dưới
    assert o_luoi("Tây Bắc", "Đông Nam") == (0, 1)               # đối diện cửa ở cạnh trên
    # nhìn từ cửa Đông Nam vào (mặt về Tây Bắc): tay trái là Tây Nam, tay phải là Đông Bắc
    assert o_luoi("Tây Nam", "Đông Nam") == (1, 0) and o_luoi("Đông Bắc", "Đông Nam") == (1, 2)


def test_khung_met_va_vi_tri_khu():
    a = _kq(({**MB_A, "rong": 4, "sau": 18},))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    assert a["khung"] == {"rong": 4, "sau": 18}
    for o in a["so_do"]:
        assert o["y"] == [round((2 - o["hang"]) * 6, 1), round((3 - o["hang"]) * 6, 1)]
    thu_ngan = next(k for k in a["danh_sach_khu_vuc"] if k["ma"] == "thu_ngan")
    assert thu_ngan["vi_tri_m"] == "cách cửa 0–6 m, sát tường bên phải"
    khong = _kq((MB_A,))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    assert khong["khung"] is None and all("y" not in o for o in khong["so_do"])


def test_nha_goc_mat_phu_thanh_mon_va_huong():
    a = _kq(({**MB_A, "rong": 4, "sau": 18, "mat_phu": "phai", "mat_phu_cua": True},))
    mp = a["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]["mat_phu"]
    assert mp["phuong_mat_phu"] == "Đông Bắc"                    # 135° − 90°
    assert [d["phuong_ma"] for d in mp["doan"]] == ["Đông", "Đông Bắc", "Bắc"]   # từ góc phố vào trong
    assert mp["doan"][0]["thanh_mon"] and mp["doan_goi_y"] == 0 and "Thành Môn" in mp["loi"]
    trai = _kq(({**MB_A, "mat_phu": "trai"},))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]["mat_phu"]
    assert trai["phuong_mat_phu"] == "Tây Nam" and not any(d["thanh_mon"] for d in trai["doan"])
    assert any("chưa có lối" in g for g in trai["ghi_chu"])          # chưa khai có cửa → nhắc Thành Môn cần lối thật
    assert _kq((MB_A,))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]["mat_phu"] is None


def test_mat_phu_khong_goi_y_lo_vao_cho_ngoi_cua_chu():
    b = {"ten_diem": "B", "loai_hinh": "cua_hang", "do_huong": 270, "rong": 8, "sau": 10, "mat_phu": "phai", "mat_phu_cua": True}
    mp = _kq((b,))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]["mat_phu"]
    # đoạn hợp mệnh duy nhất là chỗ ngồi của chủ; đoạn còn lại chỉ cân bằng, chưa hợp → không gợi ý mở lối
    assert mp["doan_goi_y"] is None and "không cần mở thêm lối" in mp["loi"]
    a = _kq(({**MB_A, "mat_phu": "phai", "mat_phu_cua": True},))["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]["mat_phu"]
    assert "quầy lùi vào trong" in a["loi"]                       # Thành Môn trùng ô quầy thu ngân → dặn cách đặt


# ---- Ba ý tưởng sau CN-BV: nhắc Lập xuân khu giữ yên đổi chỗ ---------------------------------------------------------
def test_doi_khu_giu_yen_lap_xuan():
    from app.calc import tietkhi
    from app.luangiai.doanh_chu_mat_bang import doi_khu_giu_yen
    r = doi_khu_giu_yen(dt.date(2026, 12, 3), phuong_cua="Đông Nam")
    lx = tietkhi.thoi_diem(2027, 315) + dt.timedelta(hours=7)
    assert r["nam_nay"] == 2026 and r["nam_toi"] == 2027 and r["lap_xuan"] == lx.date().isoformat()
    for nam, k in ((2026, "giu_yen_nay"), (2027, "giu_yen_toi")):
        cung = hk.luu_nien(nam)["cung"]
        ky_vong = {hk.QUAI[c][1] for c, s in cung.items() if s in (5, 2) and c != "Trung cung"}
        assert {x["phuong_ma"] for x in r[k]} == ky_vong
    assert r["cua_trong_khu_toi"] == ("Đông Nam" in {x["phuong_ma"] for x in r["giu_yen_toi"]})
    assert "Lập xuân" in r["loi"] and str(lx.day) in r["loi"]
    # trước Lập xuân: năm sao vẫn là năm trước
    r2 = doi_khu_giu_yen(dt.date(2027, 1, 20))
    assert r2["nam_nay"] == 2026 and r2["nam_toi"] == 2027 and r2["con_ngay"] > 0
    with ngon_ngu.dung("en"):
        e = doi_khu_giu_yen(dt.date(2026, 12, 3), phuong_cua="Đông Nam")
    viet = re.compile(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]", re.I)
    assert not viet.search(e["loi"] + " ".join(x["phuong"] for x in e["giu_yen_toi"]))


def test_cam_nang_moi_mat_bang_co_doi_nam():
    a = _kq()["chon_dia_diem_cua_hang"]["so_sanh_mat_bang"][0]
    assert a["nam_xem"] == 2026 and a["doi_nam"]["nam_toi"] == 2027
