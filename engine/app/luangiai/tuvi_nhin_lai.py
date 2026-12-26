# -*- coding: utf-8 -*-
"""NLTV — RULES "Nhìn lại những năm đã qua" ở Tử vi (`POST /v1/tuvi/nhin-lai`), vi + en.

Người xem kể hết các năm đã qua "khá suôn sẻ / bình thường / khá vất vả" TRƯỚC, lá số mới mở một lượt (câu trả lời khoá lại,
không sửa cho khớp được); web so mã rồi nói thật nhịp năm của lá số bắt đúng tới đâu. Khác Bát tự (BT-DC so hai cách lấy dụng thần): Tử vi chỉ có một cách chấm năm, nên điều kiểm được
là chính nhịp năm ấy, và khi lệch nhiều thì điều đáng xem lại trước tiên là giờ sinh.

Luật công khai:
- Mức từng năm = ĐÚNG hàm của chương "Mười năm tới" (`tuvi_doi_song.dong_muoi_nam`) chạy cho năm đã qua — một nguồn.
- Năm hỏi: đã qua hẳn (năm âm lịch < năm âm đang đi), trong `SO_NAM_NHIN_LAI` năm, đủ 16 tuổi tròn trong năm ấy (TUOI-16).
- Tối đa `MOI_MUC` năm mỗi mức (điểm rõ nhất trước, gần đây trước) → không trả lời một kiểu cho mọi năm mà trúng nhiều được.
- Dưới `LUAT.toi_thieu` năm, hoặc các năm chỉ một mức → không hỏi.
- Kết luận (web so mã): kể một mức cho mọi năm → `mot_kieu`; khớp ≥ 2/3 → `khop`; khớp ≤ 1/3: ngược hẳn từ `LUAT.nguoc` năm
  → `lech` (mới nhắc tới giờ sinh, sau khi nói cách đọc này có thể không hợp), không thì `it_khop`; còn lại `nua_nua`.
  Người kể bừa: khoảng 1/10 bị gọi là `khop` (test giữ mức ấy), nói ra ở `cach_tinh`.
Không LLM, không lưu; câu trả lời chỉ ở máy người dùng. Không có nội dung năm tới (SAO-2)."""
from __future__ import annotations

import datetime as dt

from app import config
from app.calc import lunar, tuvi_an_sao as az
from app.hoidap.tuvi import tom_tat
from app.kb.loi import L
from app.luangiai import hoan_canh, tuvi_ban_do as bd, tuvi_doi_song as tvds

SO_NAM_NHIN_LAI = 15
MOI_MUC = 2
LUAT = {"toi_thieu": 4, "nguoc": 3}
MUC = ("thuan", "can_bang", "can_chu_dong")


# Tên mảng riêng của khối này: đứng được trong cả ba mẫu câu ở cả hai ngôn ngữ, hợp mọi tuổi từ 16 (bản Anh: `tuvi.nhin_lai.mang.*`).
_MANG = {"menh": "những việc của riêng bạn", "phu_mau": "cha mẹ, giấy tờ", "phuc_duc": "đời sống tinh thần", "dien_trach": "nhà cửa, chỗ ở",
         "quan_loc": "công việc, học hành", "no_boc": "bạn bè, người làm cùng", "thien_di": "chuyện đi lại, môi trường mới",
         "tat_ach": "sức khoẻ, nhịp nghỉ ngơi", "tai_bach": "tiền bạc", "tu_nu": "con cái, việc sáng tạo", "phu_the": "chuyện tình cảm",
         "huynh_de": "anh chị em, bạn thân"}


def _mang(cung: str) -> str:
    ma = bd.MA_CUNG[cung]
    return L(f"tuvi.nhin_lai.mang.{ma}", _MANG[ma])


def _loi_nam(g: dict) -> str:
    """Lá số đọc năm ấy ra sao — nói về năm đã qua (không phải lời khuyên), gọi tên mảng, không thuật ngữ; thẻ đã có số năm và mức nên câu không nhắc lại."""
    if g["muc"] == "thuan":
        return (L("tuvi.nhin_lai.thuan", "Một năm thuận, rõ nhất ở {mang}.", mang=_mang(g["_tot"])) if g["_tot"]
                else L("tuvi.nhin_lai.thuan_chung", "Một năm thuận."))
    if g["muc"] == "can_chu_dong":
        return L("tuvi.nhin_lai.cham", "Một năm dễ vất vả, vướng nhất ở {mang}.", mang=_mang(g["_tac"][1]))
    return L("tuvi.nhin_lai.deu", "Một năm khá đều, hay xoay quanh {mang}.", mang=_mang(g["_cln"]))


def nam_da_qua(ls: dict, cc: dict, nam0: int, nam_am_sinh: int, gioi_tinh: str | None, tuoi_nay: int) -> list[dict]:
    """Dòng năm (khuôn `dong_muoi_nam`) của những năm âm lịch đã qua, năm ấy đủ 16 tuổi tròn; mới nhất trước."""
    ra: dict[int, dict] = {}
    for dau in range(nam0 - SO_NAM_NHIN_LAI, nam0, 10):
        for g in tvds.dong_muoi_nam(ls, cc, dau, nam_am_sinh, gioi_tinh, tuoi_nay=tuoi_nay - (nam0 - dau)):
            if g["nam"] < nam0 and tuoi_nay - (nam0 - g["nam"]) >= config.TUOI_NGUOI_LON:
                ra[g["nam"]] = g
    return [ra[n] for n in sorted(ra, reverse=True)]


def chon_nam(dong: list[dict]) -> list[dict]:
    chon = []
    for m in MUC:
        ung = sorted((g for g in dong if g["muc"] == m), key=lambda g: ((-abs(g["_diem"])) if m != "can_bang" else abs(g["_diem"]), -g["nam"]))
        chon += ung[:MOI_MUC]
    if len(chon) < LUAT["toi_thieu"] or len({g["muc"] for g in chon}) < 2:
        return []
    return sorted(chon, key=lambda g: -g["nam"])


def lap(sinh: dict, ngay_duong_sinh: dt.date, ngay_xem: dt.date | None = None) -> dict:
    """`sinh` từ `tuvi_v2_api._sinh`; cùng cách dựng lá số với Bản đồ 12 cung."""
    ngay_xem = ngay_xem or config.hom_nay_vn()
    s = az.chuan_sinh(sinh)
    kw = {"tz_lich": s.get("tz_lich", config.CALENDAR_MERIDIAN_TZ), "thang_nhuan": s.get("thang_nhuan", "thang_sau"), "lich": s.get("lich", "viet")}
    az.nap_truoc_sinh(s, ngay_xem)
    ls = tom_tat(az.an_sao_tho(s["ngay"], s["ti"], s["gioi_tinh"], "vi-VN", hoa_linh=s.get("hoa_linh", "viet"), **kw))
    tz = az.TZ_TRUNG if kw["lich"] == "trung" else config.CALENDAR_MERIDIAN_TZ
    nam0 = lunar.solar_to_lunar(ngay_xem.day, ngay_xem.month, ngay_xem.year, tz)[2]
    nam_am_sinh = nam0 - int(az.van_han(s["ngay"], s["ti"], s["gioi_tinh"], ngay_xem, **kw)["tuoi_mu"]) + 1
    dong = nam_da_qua(ls, tvds.cham_cung(ls), nam0, nam_am_sinh, s.get("gioi_tinh"), hoan_canh.tuoi_tron(ngay_duong_sinh, ngay_xem))
    chon = chon_nam(dong)
    cau = [{"nam": g["nam"], "hoi": L("tuvi.nhin_lai.hoi", "Năm {nam}, lúc bạn khoảng {tuoi} tuổi: nhìn chung là một năm thế nào?", nam=g["nam"], tuoi=g["nam"] - ngay_duong_sinh.year),
            "muc": g["muc"], "loi": _loi_nam(g), "can_cu": g["can_cu"][:2]} for g in chon]
    return {
        "co_cau_hoi": bool(cau), "loi_ly_do": None if cau else (
            L("tuvi.nhin_lai.it_nam", "Bạn còn ít năm đã qua từ khi đủ 16 tuổi, nên chưa có gì để đối chiếu.") if len(dong) < 6
            else L("tuvi.nhin_lai.cung_nhip", "Những năm gần đây lá số đọc gần như cùng một nhịp, nên chưa có gì để đối chiếu.")),
        "cau": cau, "luat": dict(LUAT),
        "lua_chon": [{"ma": "thuan", "nhan": L("tuvi.nhin_lai.lc_thuan", "Khá suôn sẻ")}, {"ma": "can_bang", "nhan": L("tuvi.nhin_lai.lc_deu", "Bình thường")},
                     {"ma": "can_chu_dong", "nhan": L("tuvi.nhin_lai.lc_cham", "Khá vất vả")}, {"ma": "khong_nho", "nhan": L("tuvi.nhin_lai.lc_bo", "Không nhớ / bỏ qua")}],
        "ket_luan": {
            "khop": L("tuvi.nhin_lai.kl_khop", "Nhịp năm của lá số bắt khá sát những năm bạn kể. Khi đọc mười năm tới, bạn có thể dựa vào phần này nhiều hơn một chút, dù đây vẫn không phải dự báo."),
            "nua_nua": L("tuvi.nhin_lai.kl_nua_nua", "Có năm khớp, có năm không. Đọc mười năm tới như gợi ý để chuẩn bị, đừng lấy làm căn cứ quyết việc lớn."),
            "it_khop": L("tuvi.nhin_lai.kl_it_khop", "Phần lớn các năm không khớp. Với bạn, nhịp năm của lá số chưa đáng tin; đừng dựa vào nó để quyết việc gì."),
            "lech": L("tuvi.nhin_lai.kl_lech", "Nhịp năm của lá số đi ngược nhiều năm bạn kể. Có thể cách đọc này không hợp với bạn; cũng có thể giờ sinh ghi lệch, vì lệch một canh giờ là cả mười hai cung đổi chỗ. Bạn chắc giờ sinh thì cứ tin điều mình đã sống."),
            "mot_kieu": L("tuvi.nhin_lai.kl_mot_kieu", "Năm nào bạn cũng kể giống nhau nên không so được: một lá số luôn có năm nhẹ, năm nặng.")},
        "cach_tinh": L("tuvi.nhin_lai.cach_tinh", "Lá số chấm từng năm đã qua bằng đúng cách của chương Mười năm tới, rồi so với điều bạn kể. Đoán bừa thường trúng khoảng một phần ba số năm, nên phải khớp từ hai phần ba trở lên mới gọi là sát; kể bừa thì cỡ mười người mới có một người đạt. Đổi giờ sinh rồi thấy khớp hơn cũng chưa chứng tỏ giờ ấy đúng. Năm tính theo âm lịch, từ Tết tới Tết."),
        "ngay_xem": ngay_xem.isoformat(), **bd.meta()}
