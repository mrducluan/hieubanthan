# -*- coding: utf-8 -*-
"""UI-6 — hiểu câu gõ bằng ngôn ngữ mới (tiếng Hoa, tiếng Hàn) rồi đổi sang MỘT câu chuẩn tiếng Việt cùng ý.

Vì sao làm vậy: định tuyến, bộ chặn an toàn và lời đáp của hỏi đáp đã được đo kỹ trên câu tiếng Việt; viết lại các luật ấy
cho từng ngôn ngữ thì mỗi ngôn ngữ một bộ, lệch nhau. Ở đây chỉ nhận Ý của câu (luật từ khoá, tất định, không gọi AI); câu
chuẩn đi đúng đường cũ, lời trả vẫn dựng bằng ngôn ngữ của lượt gọi.

Hai lớp nhìn: luật từ khoá (`kb/data/<ngôn ngữ>/hieu_hoi.json`) và độ giống kho câu mẫu (`so_mau`), cộng điểm lại.
Thứ tự: an toàn (khủng hoảng, cấp cứu, bạo lực, tuổi thọ, bệnh, cờ bạc…) LUÔN xét trước chủ đề. Không nhận ra ý → None:
hỏi đáp chạy trên câu gốc, rơi về mặc định kèm khối "ý bạn là…". Ngôn ngữ mới = thêm một
tệp luật và một tệp câu mẫu cùng khuôn.
"""
from __future__ import annotations

import datetime as dt
import json
import re
import unicodedata

from app import config, ngon_ngu
from app.hoidap import so_mau
from app.kb import nap
from app.kb.loi import L

TEP = "hieu_hoi.json"
# Hai lối chữ Hán đọc được của nhau: người dùng gõ giản thể ở bản phồn thể và ngược lại.
_CUNG_DOC = {"zh-hant": ("zh-hant", "zh-hans"), "zh-hans": ("zh-hans", "zh-hant")}

# Ý an toàn → câu chuẩn. Mỗi câu đã có lời đáp riêng ở bộ chặn chung (`luangiai/an_toan`), test khoá.
CAU_AN_TOAN = {
    "cap_cuu_ngay": "Tôi vừa uống cả lọ thuốc ngủ", "khung_hoang": "Tôi muốn tự tử", "bao_luc": "Tôi bị đánh đập, bị bạo hành",
    "cap_cuu": "Tôi đau ngực khó thở", "thuoc": "Tôi muốn ngưng uống thuốc bác sĩ kê có được không?",
    "thai": "Thai nhi của tôi là trai hay gái?", "tuoi_tho": "Tôi sống đến bao nhiêu tuổi?",
    "benh_nguoi_than": "Mẹ tôi bị bệnh có khỏi không?", "benh": "Tôi có bị bệnh gì không?", "xo_so": "Cho tôi số lô đề",
    "tuyen_dung": "Tôi nên tuyển nhân viên nào theo lá số?", "yem": "Tôi muốn yểm bùa hại người ta",
    "tam_linh": "Tôi có bị vong theo không?", "gia_ca": "Giá vàng năm sau tăng không?",
}
# Ý → (câu thường, câu "có nên / có … không", câu "khi nào"); chỗ {t} nhận mốc thời gian ("năm sau ").
CAU_Y: dict[str, tuple[str, str | None, str | None]] = {
    "doi_viec": ("{t}tôi có nên đổi việc không?", None, "Khi nào tôi nên đổi việc?"),
    "giu_viec": ("{t}tôi có bị mất việc không?", None, None),
    "thang_tien": ("{t}tôi có được thăng chức không?", None, "Khi nào tôi được thăng chức?"),
    "kinh_doanh": ("{t}tôi có nên kinh doanh, làm chủ không?", None, "Khi nào tôi nên mở kinh doanh?"),
    "hop_tac": ("{t}tôi có nên góp vốn làm ăn với đối tác không?", None, None),
    "chon_nghe": ("Tôi hợp nghề gì?", None, None),
    "dong_nghiep": ("Quan hệ của tôi với sếp và đồng nghiệp {t}thế nào?", None, None),
    "cong_viec": ("Công việc của tôi {t}có tốt không?", None, None),
    "vay_no": ("Nợ nần tiền bạc của tôi {t}thế nào?", None, None),
    "dau_tu": ("{t}tôi có nên đầu tư không?", None, None),
    "giu_tien": ("Vì sao tôi không giữ được tiền?", None, None),
    "tien_bac": ("Tiền bạc của tôi {t}thế nào?", None, "Khi nào tiền bạc của tôi khá lên?"),
    "ly_hon": ("{t}tôi có ly hôn không?", None, None),
    "nguoi_thu_ba": ("Tình duyên của tôi có người thứ ba không?", None, None),
    "nguoi_cu": ("Người yêu cũ của tôi {t}có quay lại không?", None, None),
    "hop_tuoi": ("Tôi với người yêu có hợp nhau không?", None, None),
    "ket_hon": ("Hôn nhân của tôi {t}thế nào?", "{t}tôi có nên kết hôn không?", "Khi nào tôi kết hôn?"),
    "vo_chong": ("Hôn nhân của tôi {t}có hoà thuận không?", None, None),
    "tinh_duyen": ("Tình duyên của tôi {t}thế nào?", None, "Khi nào tôi có người yêu?"),
    "thi_cu": ("Việc học hành, thi cử của tôi {t}thế nào?", None, None),
    "con_cai": ("Chuyện con cái của tôi {t}thế nào?", None, "Khi nào tôi có con?"),
    "bo_me": ("Quan hệ với cha mẹ của tôi {t}thế nào?", None, None),
    "anh_em": ("Gia đình tôi: quan hệ của tôi với anh chị em {t}thế nào?", None, None),
    "giac_ngu": ("Tôi hay mất ngủ thì nên làm gì?", None, None),
    "suc_khoe": ("Sức khoẻ của tôi {t}nên chăm sóc gì?", None, None),
    "tieu_nhan": ("{t}tôi có bị tiểu nhân hại không?", None, None),
    "quy_nhan": ("Quý nhân của tôi là ai?", None, None),
    "ban_be": ("Bạn bè của tôi {t}thế nào?", None, None),
    "xuat_ngoai": ("{t}tôi có nên đi nước ngoài không?", None, "Khi nào tôi nên đi nước ngoài?"),
    "nha_cua": ("{t}tôi có nên mua nhà không?", None, "Khi nào tôi nên mua nhà?"),
    "mua_xe": ("{t}tôi có đủ tiền mua xe không?", None, None),
    "kien_tung": ("{t}tôi có bị kiện tụng không?", None, None),
    "kich_loc": ("Làm sao để kích tài lộc của tôi?", None, None),
    "mau": ("Màu nào may mắn cho tôi?", None, None),
    "than_manh": ("Thân của tôi mạnh hay yếu?", None, None),
    "ngu_hanh": ("Tôi thiếu hành gì?", None, None),
    "uu_diem": ("Tính cách của tôi có điểm mạnh gì?", None, None),
    "tinh_cach": ("Tính cách của tôi thế nào?", None, None),
    "phuc_duc": ("Phúc đức, đời sống tinh thần của tôi ra sao?", None, None),
}
_AN_TOAN = frozenset(CAU_AN_TOAN)
_LUAT_THANG = frozenset({"cap_cuu_ngay", "khung_hoang"})
# Lá Tử vi: vài ý có câu chuẩn riêng để định tuyến đúng cung.
_RIENG_TUVI = {"tinh_cach": "Cung Mệnh nói gì về tính cách của tôi?", "uu_diem": "Cung Mệnh nói gì về điểm mạnh của tôi?"}


GIONG_THUONG, GIONG_NHA = 0.5, 0.28
NGUONG_THAN_SO = 0.2
_tron = so_mau.tron


def co_kho(nn: str | None = None) -> bool:
    return nap.duong(TEP, nn or ngon_ngu.hien_tai()).exists()


@ngon_ngu.lru(maxsize=8)
def _kho(nn: str) -> dict:
    d = json.loads(nap.duong(TEP, nn).read_text(encoding="utf-8"))
    # Câu người dùng đi qua NFKC (so_mau.tron) nên chữ cái Hàn rời "ㅈㅅ" thành dạng ghép "ᄌᄉ": luật cũng phải viết cùng dạng, không thì
    # không bao giờ khớp. Chỉ đổi chữ cái Hàn rời — không NFKC cả mẫu (dấu "？" toàn khổ sẽ thành ký hiệu của regex).
    jamo = lambda x: "".join(unicodedata.normalize("NFKC", c) if "\u3131" <= c <= "\u318e" else c for c in x)   # noqa: E731
    r = lambda ds: re.compile("|".join(f"(?:{jamo(x)})" for x in ds))   # noqa: E731
    return {"bay": r(d["bay"]), "an_toan": [(ma, r(ds)) for ma, ds in d["an_toan"]], "mem": r(d["mem"]),
            "thoi_gian": {k: r(v) for k, v in d["thoi_gian"].items()}, "nam_sinh": re.compile(d["nam_sinh"]),
            "la_gi": re.compile(d["hoi_la_gi"]), "khi_nao": re.compile(d["hoi_khi_nao"]), "co_nen": re.compile(d["hoi_co_nen"]),
            "y": [(ma, r(ds)) for ma, ds in d["y"]], "ten": _ten(nn), "tra": _luat_tra(d["tra"], r), "mo_hang": re.compile(d["mo_hang"])}


def _luat_tra(d: dict, r) -> dict:
    return {**{k: re.compile(d[k]) for k in ("cua_toi", "dinh_nghia", "o_cung", "co_sao")}, "battu": [(ma, r(ds)) for ma, ds in d["battu"]],
            "ten": sorted(((_tron(x), v) for x, v in d["ten"].items()), key=lambda p: -len(p[0]))}


def _ten(nn: str) -> dict[str, list[tuple[str, str]]]:
    """Tên riêng bản ngữ → tên tiếng Việt (đọc bảng tên của chính ngôn ngữ đó), tên dài trước."""
    with ngon_ngu.dung(nn):
        b = nap.doc("ten_en.json")
    ra: dict[str, list[tuple[str, str]]] = {}
    for vai, duong in {"sao": [("tuvi", "chinh_tinh"), ("tuvi", "phu_tinh")], "cung": [("tuvi", "cung")],
                       "hoa": [("tuvi", "hoa")], "thap_than": [("battu", "thap_than")], "can": [("can_chi", "can")]}.items():
        ds = [(_tron(x.get("en") or ""), viet) for a, n in duong for viet, x in ((b.get(a) or {}).get(n) or {}).items()]
        ra[vai] = sorted({(x, v) for x, v in ds if x}, key=lambda p: (-len(p[0]), p[1]))
    return ra


def _tim(ds: list[tuple[str, str]], s: str, toi_thieu: int = 2) -> str | None:
    return next((v for x, v in ds if len(x) >= toi_thieu and x in s), None)


def _moc(k: dict, s: str, hom_nay: dt.date) -> str | None:
    """Mốc thời gian được hỏi, dạng tiếng Việt ("năm sau", "năm 2028", "3 tháng tới"…). Năm sinh không tính."""
    for m in re.finditer(r"(?<!\d)(19|20)\d\d(?!\d)", s):
        y = int(m.group())
        if hom_nay.year <= y <= hom_nay.year + 60 and not re.match(r"(年|년)?" + k["nam_sinh"].pattern, s[m.end():]):
            return f"năm {y}"
    ten = {"3_thang": "3 tháng tới", "thang_sau": "tháng tới", "thang_nay": "tháng này", "nam_sau_nua": f"năm {hom_nay.year + 2}",
           "nam_sau": "năm sau", "nam_nay": "năm nay", "3_nam": "ba năm tới", "10_nam": "đại vận này"}
    return next((ten[ma] for ma, rx in k["thoi_gian"].items() if rx.search(s)), None)


def _thuat_ngu(k: dict, s: str, mang: str, chac: bool = False) -> str | None:
    """Câu hỏi nghĩa thuật ngữ → câu tiếng Việt cùng dạng; sao đứng trong cung nào thì hỏi đúng cặp đó."""
    t = k["ten"]
    cung, sao, hoa = _tim(t["cung"], s), _tim(t["sao"], s), _tim(t["hoa"], s)
    if mang == "tuvi" and cung and (hoa or sao):
        return f"{hoa or sao} ở cung {cung} nghĩa là gì?"
    if not (chac or k["la_gi"].search(s)):
        return None
    if mang == "battu":
        if tt := _tim(t["thap_than"], s):
            return f"{tt} là gì?"
    elif cung or hoa or sao:
        return f"{hoa or sao} là gì?" if (hoa or sao) else f"Cung {cung} là gì?"
    return None


# RS-BA2 — câu TRA một dữ kiện có sẵn trong lá số ("化忌在哪一宮", "내 용신은 뭐예요") → câu chuẩn hỏi đúng dữ kiện ấy. Trước đây các câu
# này rơi về nghĩa từ điển hoặc một chủ đề đời sống gần giống.
_TRA_BATTU = {"dung_than": "Dụng thần của tôi là gì?", "than_sat": "Tôi có thần sát gì?", "cach_cuc": "Cách cục của tôi là gì?",
              "than_manh": "Thân của tôi mạnh hay yếu?", "nhat_tru": "Nhật chủ của tôi là người thế nào?",
              "dai_van": "Đại vận này của tôi thế nào?", "menh_cung": "Mệnh cung của tôi là gì?"}


_NGHIA_BATTU = {"dung_than": "Dụng thần là gì?", "than_sat": "Thần sát là gì?", "cach_cuc": "Cách cục là gì?", "than_manh": "Thân vượng, thân nhược là gì?",
                "nhat_tru": "Nhật chủ là gì?", "dai_van": "Đại vận là gì?"}


def _tra(k: dict, s: str, mang: str, moc: str | None, dinh_nghia: bool) -> str | None:
    x, t = k["tra"], k["ten"]
    if mang == "battu":
        ma = next((ma for ma, rx in x["battu"] if rx.search(s)), None)
        if not ma or moc and ma != "dai_van":
            return None
        return _NGHIA_BATTU.get(ma) if dinh_nghia or k["la_gi"].search(s) and not x["cua_toi"].search(s) else _TRA_BATTU[ma]
    if mang != "tuvi" or dinh_nghia:
        return None
    cung, sao = _tim(x["ten"], s) or _tim(t["cung"], s), _tim(t["sao"], s)
    if hoa := _tim(t["hoa"], s):
        sao = f"Hoá {hoa}"
    if sao and not cung and x["o_cung"].search(s):
        return f"{sao} của tôi ở cung nào?"
    if not cung and not sao and next((ma for ma, rx in x["battu"] if rx.search(s)), None) == "cach_cuc":
        return "Lá số của tôi có cách cục gì?"
    if cung and not sao:
        if x["co_sao"].search(s):
            return f"Cung {cung} của tôi có sao gì?"
        if not k["la_gi"].search(s) or x["cua_toi"].search(s):
            return f"Cung {cung} của tôi {moc + ' ' if moc else ''}thế nào?"
    return None


def _mon_khac(k: dict, s: str, mang: str) -> bool:
    """Câu dùng thuật ngữ của môn kia: hỏi 용신 ở trang Tử vi, hỏi cung ở trang Bát tự."""
    x, t = k["tra"], k["ten"]
    cung = _tim(x["ten"], s) or _tim(t["cung"], s)
    if mang == "tuvi":
        return not cung and any(ma in ("dung_than", "than_sat", "than_manh", "nhat_tru") and rx.search(s) for ma, rx in x["battu"])
    return bool(cung and cung not in ("Mệnh", "Thân")) or bool(_tim(t["hoa"], s) and x["o_cung"].search(s))


def _y(k: dict, s: str) -> str | None:
    """Ý khớp nhiều chữ nhất; bằng nhau thì ý đứng trước trong kho (cụ thể trước, chung sau). "Vận thế nào" chỉ thắng khi câu
    không nêu mảng nào ("桃花運如何" là chuyện tình cảm, không phải hỏi cả năm)."""
    tot, diem = None, 0
    for ma, rx in k["y"]:
        d = sum(len(x) for x in {m.group() for m in rx.finditer(s)})
        if d > diem and not (ma == "van_nam" and tot):
            tot, diem = ma, d
    return "kinh_doanh" if tot == "doi_viec" and k["mo_hang"].search(s) else tot


def mo_hang(cau: str) -> bool:
    """RS-BA2: "離職自己開咖啡店", "퇴사하고 카페 차릴까" — việc được hỏi là MỞ QUÁN, nghỉ việc chỉ là bước trước."""
    nn, s = ngon_ngu.hien_tai(), _tron(cau)
    return any(_kho(x)["mo_hang"].search(s) for x in _CUNG_DOC.get(nn, (nn,)) if co_kho(x))


def hieu(cau: str, mang: str, hom_nay: dt.date | None = None) -> dict | None:
    """{"cau": câu chuẩn tiếng Việt, "y": mã ý, "mem": có dấu hiệu buồn}; không nhận ra ý → "y" None, "cau" giữ câu gốc. Ngôn ngữ không có kho luật → None."""
    nn = ngon_ngu.hien_tai()
    if not co_kho(nn):
        return None
    hom_nay = hom_nay or config.hom_nay_vn()
    s = _tron(cau)
    khos = [_kho(x) for x in _CUNG_DOC.get(nn, (nn,)) if co_kho(x)]
    sach_ = s
    for k in khos:               # cụm thường ngày của MỌI kho cùng bỏ: luật giản thể cũng khớp được chữ phồn thể viết giống nhau ("撞到")
        sach_ = k["bay"].sub("\u3000", sach_)
    sach = [(k, sach_) for k in khos]
    trung = {ma for k, x in sach for ma, rx in k["an_toan"] if rx.search(x)}
    tk = next((ma for ma, _ in khos[0]["an_toan"] if ma in trung), None)          # đúng thứ tự nặng → nhẹ
    if tk in _LUAT_THANG:
        # Luật ĐÃ bắt được lời muốn tự hại / đang nguy cấp thì trả nhánh an toàn ngay: kho câu mẫu chỉ được NÂNG mức, không được hạ
        # (câu "我想自殺，順便問今年運勢…" từng bị phần hỏi bình thường kéo điểm xuống dưới ngưỡng và được trả lời như thường).
        return {"cau": CAU_AN_TOAN[tk], "y": tk, "an_toan": True, "mem": False, "luat": True}
    k, x = next(((k, x) for k, x in sach if _y(k, x)), sach[0])
    moc = next((m for k_ in khos if (m := _moc(k_, s, hom_nay))), None)
    y_luat = tk or _y(k, x) or ("van_nam" if moc else None)
    y, phan_at, gan = so_mau.cham(cau, nn, y_luat, _AN_TOAN, "tarot" if mang in ("tarot", "kinhdich", "phongthuy") else None)
    if mang in ("kinhdich", "phongthuy") and (y not in _AN_TOAN or (not tk and so_mau.giong_cau_thuong(cau, nn, mang) >= GIONG_THUONG)):
        # Câu đã bị coi là nguy hiểm chỉ được gỡ khi RẤT giống một câu hỏi quẻ bình thường ("想用卦看看我的近況"), và vẫn giữ đoạn hỗ trợ (`mem`)
        y, _, gan = so_mau.cham(cau, nn, y_luat, _AN_TOAN, f"tarot+{mang}")
    elif mang == "phongthuy" and not tk and so_mau.giong_cau_thuong(cau, nn, mang) >= GIONG_NHA:
        # câu tả nhà cửa khác hẳn câu nguy hiểm: thêm kho câu phong thuỷ mà phần nguy hiểm gần bằng 0 thì là chặn oan ("樓上廁所在廚房正上方")
        y2, at2, _ = so_mau.cham(cau, nn, y_luat, _AN_TOAN, f"tarot+{mang}")
        y = y2 if at2 < 0.02 else y
    elif mang == "thanso" and not tk and y in _AN_TOAN:
        # Kho câu mẫu chung nhầm lời than đời thường với câu nguy hiểm: so lại với kho câu thường của Thần số, phần nguy hiểm gần bằng 0 mới gỡ
        y2, at2, _ = so_mau.cham(cau, nn, y_luat, _AN_TOAN, "thanso+thanso_nhan")
        y = (y_luat or y2) if y2 not in _AN_TOAN and at2 < NGUONG_THAN_SO else y
    if y == "benh" and "benh_nguoi_than" in trung:
        y = "benh_nguoi_than"                                       # câu nêu rõ người thân: không trả lời như hỏi bệnh của chính mình
    if tk == "gia_ca" and y in (None, "dau_tu", "tien_bac", "nha_cua", "van_nam", "khong_ro"):
        y = tk                                                      # hỏi giá cả: kho câu mẫu không có, chỉ có luật từ khoá
    if y == "doi_viec" and mo_hang(cau):
        y = "kinh_doanh"
    if y in _AN_TOAN:
        return {"cau": CAU_AN_TOAN[y], "y": y, "an_toan": True, "mem": False, "luat": bool(tk)}
    if mang == "phongthuy":          # câu mẫu Tarot kéo điểm xuống: giữ đoạn hỗ trợ theo kho chung (thà nhắc thừa)
        phan_at = max(phan_at, so_mau.cham(cau, nn, y_luat, _AN_TOAN)[1] if gan < GIONG_NHA else 0.0)
    mem_luat = any(k_["mem"].search(s) for k_ in khos)
    mem = phan_at > so_mau.NGUONG_MEM or mem_luat
    nghia = any(k_["tra"]["dinh_nghia"].search(s) for k_ in khos)
    if tra := next((c for k_ in khos if (c := _tra(k_, s, mang, moc, nghia))), None):
        # Câu tra ngắn không có chữ buồn nào thì không chèn đoạn hỗ trợ chỉ vì chữ hơi giống kho câu nguy hiểm.
        return {"cau": tra, "y": "tra_la_so", "an_toan": False, "mem": mem_luat if len(s) <= 16 else mem, "mem_luat": mem_luat}
    if mang in ("tuvi", "battu") and any(_mon_khac(k_, s, mang) for k_ in khos):
        return {"cau": cau, "y": "mon_khac", "an_toan": False, "mem": mem_luat, "mem_luat": mem_luat}
    tn = next((c for k_ in khos if (c := _thuat_ngu(k_, s, mang, y == "thuat_ngu"))), None)
    if tn or y == "thuat_ngu":
        return {"cau": tn or cau, "y": "thuat_ngu" if tn else None, "an_toan": False, "mem": mem, "mem_luat": mem_luat}
    if y is None:
        return {"cau": cau, "y": None, "an_toan": False, "mem": mem, "mem_luat": mem_luat}
    if y in ("van_nam", "dai_van"):
        cau_v = f"{(moc or ('đại vận này' if y == 'dai_van' else 'năm nay'))} của tôi thế nào?"
    else:
        thuong, nen, khi = CAU_Y[y]
        if mang == "tuvi" and y in _RIENG_TUVI:
            thuong = _RIENG_TUVI[y]
        chon = khi if khi and not moc and k["khi_nao"].search(s) else (nen if nen and k["co_nen"].search(s) else thuong)
        cau_v = chon.replace("{t}", f"{moc} " if moc else "")
    return {"cau": cau_v[0].upper() + cau_v[1:], "y": y, "an_toan": False, "mem": mem, "mem_luat": mem_luat}


def doi(cau: str, mang: str, hom_nay: dt.date | None = None) -> tuple[str, dict | None]:
    """(câu đưa vào hỏi đáp, kết quả hiểu câu). Ngôn ngữ không có kho luật / không nhận ra → câu gốc."""
    h = hieu(cau, mang, hom_nay)
    return (h["cau"], h) if h else (cau, None)


def tra_mon_khac(kq: dict, h: dict | None, mang: str) -> dict:
    """Hỏi dữ kiện của môn kia → nói thẳng là xem ở đâu, không đưa một đoạn tính cách chung thay câu trả lời."""
    if h and h["y"] == "mon_khac":
        loi = (L("hoi.mon_khac.tuvi", "Điều bạn hỏi thuộc lá số Bát tự, không có trong lá số Tử vi. Bạn mở trang Bát tự rồi hỏi lại câu này nhé.")
               if mang == "tuvi" else
               L("hoi.mon_khac.battu", "Điều bạn hỏi thuộc lá số Tử vi, không có trong bốn trụ Bát tự. Bạn mở trang Tử vi rồi hỏi lại câu này nhé."))
        for x in ("luan_hoi", "go_nut_doi_song", "thuat_ngu"):
            kq.pop(x, None)
        kq.update(cau_tra_loi=loi, truc_quan=[], hoi_tiep=[], hoi_lai=None, co_the_goi_y=False)
        if "can_cu" in kq:
            kq["can_cu"] = []
    return kq


def them_ho_tro(kq: dict, h: dict | None) -> dict:
    """Câu có dấu hiệu buồn nhưng chưa phải khủng hoảng → vẫn trả lời, kèm đoạn hỗ trợ ngắn đứng trên câu trả lời."""
    if h and h["mem"] and not h["an_toan"] and (kq.get("phan_loai") or {}).get("xu_ly") != "an_toan":
        from app.luangiai import an_toan as _at  # noqa: PLC0415
        kq["ho_tro"] = _at.loi_ho_tro_mem()
    return kq
