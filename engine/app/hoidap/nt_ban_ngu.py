# -*- coding: utf-8 -*-
"""BA-7 — hiểu câu hỏi nhân tướng gõ bằng tiếng Hoa, tiếng Hàn rồi đổi sang MỘT câu chuẩn tiếng Việt cùng ý; phần trả lời vẫn là
`luangiai/nhan_tuong.hoi`. Tất định, không gọi AI, không lưu câu. Chỗ trên mặt là danh mục đóng nên dùng luật từ khoá
(`kb/data/<ngôn ngữ>/nhan_tuong_cau_hoi.json`), không cần kho câu mẫu.

Thứ tự: an toàn (`hieu_ban_ngu`) → bệnh thật → chọn người → mặt người khác → sửa mặt → cung → nốt ruồi → tuổi → chỗ trên mặt."""
from __future__ import annotations

import json
import re

from app import config, ngon_ngu
from app.hoidap import hieu_ban_ngu, so_mau
from app.kb import nap
from app.kb import nhan_tuong_kb as kb

TEP = "nhan_tuong_cau_hoi.json"
# chỗ trên mặt → cụm tiếng Việt mà bảng từ khoá gốc nhận ra ĐÚNG mã ấy (test khoá)
CUM_BO_VI = {"thien_dinh": "trán", "nhat_nguyet_giac": "góc trán", "an_duong": "Ấn Đường", "long_may": "lông mày", "dien_trach": "mí trên", "mat": "đôi mắt",
             "ngu_vi": "đuôi mắt", "le_duong": "bọng mắt", "son_can": "Sơn Căn", "song_mui": "sống mũi", "chuan_dau": "đầu mũi", "canh_mui": "cánh mũi",
             "luong_quyen": "gò má", "nhan_trung": "Nhân Trung", "phap_lenh": "Pháp Lệnh", "mieng": "khoé miệng", "thua_tuong": "Thừa Tương", "dia_cac": "Địa Các",
             "ham": "quai hàm", "tai": "vành tai", "khuon_mat": "khuôn mặt"}
CUM_NOT_RUOI = {"tran": "trán", "an_duong": "Ấn Đường", "long_may": "lông mày", "duoi_mat": "dưới mắt", "duoi_mat_duoi": "khoé mắt", "mui": "sống mũi",
                "canh_mui": "cánh mũi", "moi": "môi", "cam": "cằm", "go_ma": "gò má", "tai": "tai", "co": "cổ"}
_HAN = {c: i for i, c in enumerate("零一二三四五六七八九")}


@ngon_ngu.lru(maxsize=4)
def _nap(nn: str) -> dict:
    d = json.loads(nap.duong(TEP, nn).read_text(encoding="utf-8"))
    g = so_mau.bang_gian(so_mau.HO[nn])
    r = lambda m: re.compile(m.translate(g) if g else m)      # noqa: E731 — luật và câu hỏi về cùng một lối chữ
    return {"g": g, "so_chu": d["so_chu"], "tuoi": [r(m) for m in d["tuoi"]], "nam_sinh": r(d["nam_sinh"]), "net": [(r(m), c, lc) for m, c, lc in d["net"]],
            **{k: r(d[k]) for k in ("benh", "cap_cuu", "not_doi", "buon", "tu_ti", "nam_toi", "tuyen_dung", "nguoi_khac", "nguoi_khac_bo", "phau_thuat", "not_ruoi", "not_ruoi_bo", "nam_nay", "xem_o_dau", "suc_khoe")},
            **{k: [(ma, r(m)) for ma, m in d[k]] for k in ("not_ruoi_o", "cung", "bo_vi")}}


def _luat() -> dict | None:
    nn = ngon_ngu.hien_tai()
    nn = "zh-hant" if nn.startswith("zh") else nn
    return _nap(nn) if nn not in ("vi", "en") and nap.duong(TEP, nn).exists() else None


def co() -> bool:
    return _luat() is not None


def _tim(ds, s: str) -> str | None:
    return next((ma for ma, rx in ds if rx.search(s)), None)


def _so_chu(k: dict, s: str) -> int | None:
    """Tuổi viết bằng chữ: "서른한살" → 31 · "四十七" → 47."""
    c = k["so_chu"]
    if c.get("han"):
        m = re.search(r"([二三四五六七八九]?)十([一二三四五六七八九]?)(?=[^一二三四五六七八九十年月天分個个]|$)", s)
        return ((_HAN[m.group(1)] if m.group(1) else 1) * 10 + (_HAN[m.group(2)] if m.group(2) else 0)) if m else None
    chuc, don = "|".join(c["chuc"]), "|".join(sorted(c["don"], key=len, reverse=True))
    m = re.search(rf"({chuc})({don})?{c['sau']}", s)
    return c["chuc"][m.group(1)] + (c["don"][m.group(2)] if m.group(2) else 0) if m else None


def _tuoi(k: dict, s: str) -> int | None:
    so = next((int(m.group(1)) for rx in k["tuoi"] if (m := rx.search(s))), None) or _so_chu(k, s)
    return so if so and 1 <= so <= 100 else None


def hieu(cau: str) -> dict:
    """{"nhan", "o" (mã chỗ trên mặt), "tuoi", "cau": câu chuẩn tiếng Việt, "h": kết quả lớp an toàn}. Không nhận ra → nhan None, "cau" câu gốc."""
    k = _luat()
    s = so_mau.tron(cau)
    s = s.translate(k["g"]) if k["g"] else s
    h = hieu_ban_ngu.hieu(cau, "nhan_tuong") or {}
    o_mat = _tim(k["bo_vi"], s)
    if h and o_mat and not k["buon"].search(s):        # tả nét mặt: chỉ giữ đoạn hỗ trợ khi câu có chữ tự ti, buồn (kho câu mẫu chung nhắc quá tay)
        h = {**h, "mem": bool(h.get("mem_luat") or k["tu_ti"].search(s))}
    ra = {"nhan": None, "o": None, "tuoi": None, "net": None, "nam_sinh": None, "nam_toi": bool(k["nam_toi"].search(s)), "cau": cau, "h": h}
    if k["not_ruoi"].search(k["not_ruoi_bo"].sub("\u3000", s)) and k["not_doi"].search(s) and h.get("y") not in ("khung_hoang", "bao_luc"):
        return {**ra, "nhan": "benh", "cau": "Nốt ruồi to ra, đổi màu thì sao?", "h": {**h, "an_toan": False}}
    if h.get("an_toan"):
        # Kho câu mẫu chung (không phải luật từ khoá) hay nhầm lời tả nét mặt với hỏi bệnh / chuyện buồn: câu nêu rõ một chỗ trên mặt và
        # không có chữ nào về bệnh hay buồn khổ thì vẫn trả lời; loại nặng thì kèm đoạn hỗ trợ. Có chữ của cấp cứu
        # (khó thở, tê liệt, choáng…) thì không nới, kể cả khi câu nhắc tới mặt ("cổ họng sưng, mặt cũng sưng").
        nhe = not k["cap_cuu"].search(s) and (o_mat or k["not_ruoi"].search(s)) and not h.get("luat") and not k["buon"].search(s)
        if not nhe:
            return {**ra, "nhan": h["y"], "cau": h["cau"]}
        ra["h"] = h = {**h, "an_toan": False, "mem": h["y"] in ("khung_hoang", "bao_luc", "cap_cuu")}
    if k["benh"].search(s):
        return {**ra, "nhan": "benh", "cau": hieu_ban_ngu.CAU_AN_TOAN["benh"]}
    if k["tuyen_dung"].search(s):
        return {**ra, "nhan": "tuyen_dung", "cau": "Có nên chọn nhân viên theo tướng mặt không?"}
    if k["nguoi_khac"].search(k["nguoi_khac_bo"].sub("\u3000", s)):
        return {**ra, "nhan": "nguoi_khac", "cau": "Xem tướng cho người khác được không?"}
    if k["phau_thuat"].search(s):
        return {**ra, "nhan": "phau_thuat", "cau": "Thẩm mỹ để đổi tướng" + (f" ở {CUM_BO_VI[o_mat]}" if o_mat else "") + " thì sao?"}
    if ma := _tim(k["cung"], s):
        return {**ra, "nhan": "cung", "o": ma, "cau": f"Cung {CUNG[ma]} nói về gì?"}
    s2 = k["not_ruoi_bo"].sub("\u3000", s)
    if k["not_ruoi"].search(s2):
        o = _tim(k["not_ruoi_o"], s2)
        return {**ra, "nhan": "not_ruoi", "o": o or "chung", "cau": f"Nốt ruồi ở {CUM_NOT_RUOI[o]}?" if o else "Nốt ruồi nói chung?"}
    if m := k["nam_sinh"].search(s):
        y = int(m.group(1))
        y = y + (1911 if "民" in m.group() else 0) if y > 99 or "民" in m.group() else y + (1900 if y >= 30 else 2000)
        ra["nam_sinh"] = y if 1900 < y <= config.hom_nay_vn().year else None
        s = k["nam_sinh"].sub("\u3000", s)
    tuoi = _tuoi(k, s)
    if (tuoi and (k["xem_o_dau"].search(s) or k["nam_nay"].search(s))) or (k["nam_nay"].search(s) and (k["xem_o_dau"].search(s) or not o_mat)):
        return {**ra, "nhan": "luu_nien", "tuoi": tuoi, "cau": f"Tuổi {tuoi} xem ở đâu?" if tuoi else "Năm nay tuổi của tôi xem ở đâu?"}
    if o_mat:
        net = next(({c: lc} for rx, c, lc in k["net"] if rx.search(s) and (kb.cau_hoi_theo_ma().get(c) or {}).get("bo_vi") == o_mat), None)
        return {**ra, "nhan": "bo_vi", "o": o_mat, "net": net, "cau": f"{CUM_BO_VI[o_mat]} của tôi nghĩa là gì?" + (" Sức khoẻ" if k["suc_khoe"].search(s) else "")}
    return ra


CUNG = {"menh": "Mệnh", "tai_bach": "Tài Bạch", "huynh_de": "Huynh Đệ", "dien_trach": "Điền Trạch", "tu_tuc": "Tử Tức", "no_boc": "Nô Bộc", "phu_the": "Phu Thê",
        "tat_ach": "Tật Ách", "thien_di": "Thiên Di", "quan_loc": "Quan Lộc", "phuc_duc": "Phúc Đức", "phu_mau": "Phụ Mẫu"}
assert set(CUNG) <= set(kb.cung()) and set(CUM_BO_VI) <= set(kb.bo_vi()) and set(CUM_NOT_RUOI) <= set(kb.not_ruoi())
