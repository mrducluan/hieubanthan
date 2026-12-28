# -*- coding: utf-8 -*-
"""KD-ĐS — RULES: đọc quẻ Kinh Dịch bằng lời đời thường, tất định, không LLM.

Từ CÙNG một quẻ đã ra (gói bằng chứng của `hoidap.kinhdich`), dựng:
  - mức Thuận lợi / Cân bằng / Cần lưu ý theo phái đang đọc (lời kinh làm chủ · thể–dụng Mai Hoa · dụng thần Lục Hào),
  - hộp nổi bật (cốt lõi · điểm mạnh · lưu ý kèm hướng xử lý · lời khuyên · thời điểm), ba nhóm việc nên làm theo chủ đề,
  - "Vì sao nói vậy" (thuật ngữ chỉ ở đây), lời kinh nguyên văn (gập), góc nhìn ba phái, ứng kỳ (nhịp gợi ý),
  - chủ đề (chip) + câu hỏi tiếp; làm rõ câu hỏi TRƯỚC khi gieo khi câu mơ hồ về dụng thần (mua/bán, người ấy, hai việc).
Mọi câu chữ lấy từ KB (`kinhdich_doi_song.json`, `kinhdich_kb.json`, `kinhdich_hao.json`); không thêm dữ kiện.
"""
from __future__ import annotations

import datetime as dt
import re

from app.calc import kinhdich_maihoa as mh
from app.calc.kinhdich_vendor import TRI_NGU_HANH
from app.hoidap import chung
from app.kb import kinhdich_doi_song_kb as kb
from app.kb import kinhdich_tra_loi_kb as kbt
from app.luangiai import doi_song_khuon as kh
from app.luangiai import kinhdich_hien as kd_hien
from app.kb import kinhdich_kb as kbq
from app.kb import ten as _tn
from app.kb.loi import L, bo_cham, cham
from app import ngon_ngu

LV_TEN = {"cong_viec": "công việc", "tinh_cam": "tình cảm", "gia_dinh": "gia đình", "tien_bac": "tiền bạc",
          "hoc_hanh": "học hành"}
QUAN_HE_TEN = {"dung_sinh_the": "hoàn cảnh đỡ bạn", "the_khac_dung": "bạn nắm được việc, nhưng tốn công",
               "ty_hoa": "hai bên ngang nhau, thuận theo nhịp", "the_sinh_dung": "bạn phải bỏ ra nhiều",
               "dung_khac_the": "hoàn cảnh đang ép bạn"}


# Quẻ mà lời cả quẻ nói về cảnh khó (Truân, Bĩ, Bác, Đại Quá, Khảm, Minh Di, Khuê, Kiển, Khốn)
QUE_KHO = frozenset((3, 12, 23, 28, 29, 36, 38, 39, 47))


def lv_ten(k: str) -> str:
    """Tên lĩnh vực (chữ thường) theo ngôn ngữ lượt gọi."""
    return L(f"kd.lv.{k}", LV_TEN[k])


def quan_he_ten(k: str, mac_dinh: str = "") -> str:
    """Lời đời thường của quan hệ thể–dụng Mai Hoa theo ngôn ngữ lượt gọi."""
    return L(f"kd.qh.{k}", QUAN_HE_TEN[k]) if k in QUAN_HE_TEN else mac_dinh


def tq(ten: str) -> str:
    """Tên quẻ hiển thị trong câu (mã tên Việt → tên theo ngôn ngữ)."""
    return _tn.ten("que_ten", ten)


def tquai(ten: str) -> str:
    return _tn.ten("quai", ten)


def _hdg_dau() -> str:
    """Nhãn mở phần "Hiểu đơn giản" trong lời nôm na (bản phủ tiếng Anh dùng nhãn tiếng Anh)."""
    return L("kd.hdg_dau", "Hiểu đơn giản:")


# Hoà điểm: người cụ thể trước (như thứ tự chọn dụng thần: người → tiền → giấy tờ → công danh → khác).
_UU_TIEN = ["con_cai", "gia_dinh", "hon_nhan_tt", "hon_nhan", "tinh_cam", "ban_be", "mua_nha", "ban_nha", "tranh_chap", "tien_no",
            "mat_do", "hop_tac", "kinh_doanh", "thang_tien", "chuyen_viec", "thi_cu", "giay_to", "xe_co", "suc_khoe", "di_xa"]
# KD-V3: chủ đề chỉ nói về NGƯỜI (con, bố mẹ, bạn) — câu có cả VIỆC thì việc là chủ đề ("con tôi thi có đậu" là chuyện thi
# cử, con là vai; "bố mẹ tôi có nên bán nhà về quê" là chuyện bán nhà). Chỉ có người, không có việc → vẫn là chủ đề người.
_CHU_DE_NGUOI = ("con_cai", "gia_dinh", "ban_be")


# EN-3c: "cuối" và "cưới" cùng bỏ dấu thành "cuoi" — "cuối năm / tháng / tuần / cùng" không phải chuyện cưới.
_SAU_CUOI = r"(?! (nam|thang|tuan|cung|ngo|hem|ky|doi|gio|ngay|chieu|duong|nha|dong|toa|day))"

# ----------------------------------------------------------------------------- chủ đề
def _diem_chu_de(t: str) -> dict[str, int]:
    diem: dict[str, int] = {}
    for ma, m in kb.chu_de_tat_ca().items():
        n = sum(1 for k in m.get("tu_khoa", [])
                if re.search(r"(?<!\w)" + re.escape(k) + (_SAU_CUOI if k == "cuoi" else "") + r"(?!\w)", t))
        if n:
            diem[ma] = n
    return diem


def chu_de_tu_cau(t: str) -> str:
    """Mã chủ đề từ câu đã chuẩn hoá (bỏ dấu). Nhiều chủ đề khớp → điểm cao hơn thắng, hoà thì theo thứ tự ưu tiên."""
    diem = _diem_chu_de(t)
    if not diem:
        return "khac"
    viec = {m: n for m, n in diem.items() if m not in _CHU_DE_NGUOI}
    if viec and len(viec) < len(diem):
        diem = viec
    if "tranh_chap" in diem and re.search(r"(?<!\w)(vu kien|khoi kien|kien (toa|tung|ra toa|doi|cong ty|nguoi)|thang kien|thua kien|ra toa|toa an|di kien)(?!\w)", t):
        return "tranh_chap"                  # "vụ kiện đòi lại tiền cọc": việc chính là vụ kiện, tiền là cái được đòi
    tot = max(diem.values())
    ung = [m for m in diem if diem[m] == tot]
    ma = next((m for m in _UU_TIEN if m in ung), ung[0])
    # KD-V3: người kia là chồng / vợ thì giới đã rõ → chọn luôn biến thể (dụng thần Quan Quỷ / Thê Tài), không hỏi lại
    if (kb.chu_de(ma) or {}).get("hoi_dung_than"):
        if re.search(r"(?<!vo )(?<!\w)(chong|ong xa|anh ay|cau ay|ban trai)(?!\w)", t) and kb.chu_de(f"{ma}_nam"):
            return f"{ma}_nam"
        if re.search(r"(?<!\w)(vo (toi|minh|em)|ba xa|co ay|ban gai)(?!\w)", t) and kb.chu_de(f"{ma}_nu"):
            return f"{ma}_nu"
    return ma


def _goc(ma: str) -> str:
    m = kb.chu_de(ma)
    return (m or {}).get("goc") or ma


def can_lam_ro(t: str, chu_de: str | None, truong_phai: str | None) -> dict | None:
    """Câu còn mơ hồ về dụng thần → hỏi lại MỘT câu (tất định) trước khi gieo. Đã chọn chủ đề → không hỏi."""
    if chu_de:
        return None
    if re.search(r"mua hay ban|ban hay mua|mua hoac ban|ban hoac mua", t):
        return {"ma": "mua_ban", **kb.lam_ro("mua_ban")}
    ma = chu_de_tu_cau(t)
    m = kb.chu_de(ma) or {}
    if truong_phai == "luc_hao" and m.get("hoi_dung_than"):
        lr = kb.lam_ro("tinh_cam")
        for x in lr["lua_chon"]:
            x["ma"] = x["ma"].replace("{goc}", ma)
        return {"ma": "tinh_cam", **lr}
    if re.search(r"(?<!\w)(hay|hoac)(?!\w)", t):
        diem = _diem_chu_de(t)
        dts = {}
        for x in diem:
            cd = kb.chu_de(x) or {}
            dts.setdefault(cd.get("dung_than"), x)
        if len(dts) >= 2:
            lr = kb.lam_ro("hai_viec")
            lr["lua_chon"] = [{"ma": x, "nhan": (kb.chu_de(x) or {}).get("ten", x)} for x in dts.values()][:3]
            return {"ma": "hai_viec", **lr}
    return None


# ----------------------------------------------------------------------------- mức
def muc_loi_kinh(han: str) -> str:
    """Mức từ chữ đoán trong lời kinh làm chủ: 吉 亨 无咎 无不利 悔亡 利 → thuận · 凶 吝 厲 悔 不利 → cần chủ động · lẫn / không có → cân bằng."""
    s = (han or "").replace("無", "无").replace("厲", "厉")
    # EN-2 (ND-6): "无攸利" = không có chỗ lợi, "勿用" = chớ dùng → lời xấu (trước bị đếm là "利" → kết luận ngược lời hào).
    neg0 = s.count("无攸利") + s.count("勿用")
    s = s.replace("无攸利", "").replace("勿用", "")
    pos = 0
    for tok in ("无不利", "无咎", "悔亡"):
        pos += s.count(tok)
        s = s.replace(tok, "")
    neg = s.count("不利")
    s = s.replace("不利", "")
    pos += s.count("吉") + s.count("亨") + s.count("利")
    neg += s.count("凶") + s.count("吝") + s.count("厉") + s.count("悔") + neg0
    if pos and not neg:
        return "thuan"
    if neg and not pos:
        return "can_chu_dong"
    return "can_bang"


def dung_hoa_bien(muc_ban: str, muc_bien: str | None) -> str:
    """EN-2 (ND-6): quẻ bản thuận mà lời quẻ biến (nơi việc đi tới) nhắc ngược hẳn → mức chung cân bằng (không nói
    "đang có đà" khi chính quẻ biến bảo khó). Không nâng mức khi quẻ bản đã nhắc chủ động."""
    if muc_ban == "thuan" and muc_bien == "can_chu_dong":
        return "can_bang"
    return muc_ban


def hieu_don_gian(so_king_wen: int) -> str | None:
    """Phần "Hiểu đơn giản" trong lời nôm na của quẻ (bỏ phần hình ảnh) — dùng cho hộp lời đời thường."""
    nn = (kbq.que_van(so_king_wen) or {}).get("nom_na") or ""
    m = _hdg_dau()
    return nn.split(m, 1)[1].strip() if m in nn else (nn or None)


def _tach_hdg(hdg: str | None) -> tuple[str | None, str | None]:
    """"như tập hợp mọi người…: cùng lòng thì làm được việc lớn." → ("như tập hợp mọi người…", "Cùng lòng thì làm được
    việc lớn."). Không có ":" → (hdg, None)."""
    if not hdg or not re.search("[:：]", hdg):
        return hdg, None
    canh, bai = (x.strip() for x in re.split("[:：]", hdg, maxsplit=1))
    if len(bai) < (6 if ngon_ngu.hien_tai().startswith("zh") else 12):
        return hdg, None
    return canh.rstrip(" ,;，；"), bai[0].upper() + bai[1:]


_DIEM = {"vượng": 1, "bình": 0, "suy": -1}


def muc_luc_hao(pt: dict) -> tuple[str, list[str]]:
    """Mức theo dụng thần (vượng suy · động hoá · nguyên/kỵ thần động · không/phá/mộ). → (mức, lý do đời thường)."""
    d = pt.get("dung_than")
    if not d:
        return "can_bang", []
    if d.get("phuc") or not d.get("vi_tri"):
        return "can_bang", [kb.mau("phuc_than") or L("kd.dung_than_chua_lo", "dụng thần chưa lộ")]
    vt = d["vi_tri"]
    h = next((x for x in vt if x.get("dong")), vt[0])
    diem, ly = _DIEM.get(h.get("tong", "bình"), 0), []
    ly.append(L("kd.ly.dai_dien", "hào đại diện ({chi} {hanh}) đang {tong} theo tháng và ngày", chi=_tn.ten("chi", h["dia_chi"]),
                hanh=_tn.ten("hanh", h["ngu_hanh"]), tong=_tn.ten("vuong_suy", h.get("tong", "bình"))))
    if h.get("dong") and h.get("hoa"):
        loai = h["hoa"]["loai"]
        k = kb.hoa(loai) or {}
        diem += int(k.get("muc", 0))
        ly.append(L("kd.ly.hoa", "hào động hoá {chi} — {loai}: {y}", chi=_tn.ten("chi", h["hoa"]["dia_chi"]),
                    loai=_tn.ten("hoa_hao", loai), y=k.get("doi_thuong", "")).rstrip(": "))
    # MASTER-1b (chủ dự án duyệt 2026-12-24): hào tiếp sức / hào cản đang động chỉ được tính khi CÓ LỰC, theo Tăng San Bốc
    # Dịch «元神忌神衰旺章» (`luc_hao.vo_luc`). Trước đó cứ động là cộng / trừ, kể cả hào đang yếu lại trống, bị phá, hoá lùi.
    from app.calc import luc_hao as _lh  # noqa: PLC0415
    hao = {x.get("vi_tri"): x for x in pt.get("hao") or []}
    ky_d, ng_d = d.get("ky_than", {}).get("dong") or [], d.get("nguyen_than", {}).get("dong") or []
    ky_luc = [i for i in ky_d if not _lh.vo_luc(hao.get(i) or {})]
    ng_luc = [i for i in ng_d if not _lh.vo_luc(hao.get(i) or {})]
    # «用神無根謂之元神有力亦難生»: hào đại diện yếu theo tháng, gộp lại suy, lại bị ngày khắc → hào tiếp sức có động cũng khó đỡ
    vo_can = h.get("tong") == "suy" and h.get("nguyet_lenh") in _lh._HUU_TU and h.get("nhat_than") == "nhật khắc"
    if ky_luc and ng_luc:
        # «忌神與元神同動» — hào cản quay sang nuôi hào tiếp sức, không còn khắc thẳng dụng thần: không trừ
        ly.append(L("kd.ly.cung_dong", "hào cản và hào tiếp sức cùng động: lực cản chuyển sang nuôi hào tiếp sức"))
    elif ky_luc and h.get("tong") != "vượng":
        diem -= 1
        ly.append(L("kd.ly.ky_dong", "hào kỵ thần (lực cản) đang động"))
    elif ky_d and not ky_luc:
        ly.append(L("kd.ly.ky_yeu", "hào cản có động nhưng đang yếu, chưa cản được việc"))
    if ng_luc and not vo_can:
        diem += 1
        ly.append(L("kd.ly.nguyen_dong", "hào nguyên thần (nguồn tiếp sức) đang động"))
    elif ng_luc:
        ly.append(L("kd.ly.vo_can", "hào tiếp sức có động nhưng hào đại diện đang quá yếu, chưa nhận được"))
    elif ng_d:
        ly.append(L("kd.ly.nguyen_yeu", "hào tiếp sức có động nhưng đang yếu, chưa đỡ được việc"))
    for ma in ("tuan_khong", "nguyet_pha", "nhap_mo"):
        if h.get(ma):
            diem = min(diem, 0)
            ly.append(kb.trang_thai(ma) or ma)
    return ("thuan" if diem >= 1 else "can_chu_dong" if diem <= -1 else "can_bang"), ly


def the_que(que: dict) -> dict | None:
    """KT-TT5 — "thế chung của quẻ" theo Tăng San Bốc Dịch: quẻ lục xung / lục hợp, biến xung ↔ hợp, du hồn / quy hồn.
    → {loai, hon, bien, loi: [câu đời thường…, câu "chỉ là nét phụ"], can_cu: thuật ngữ + nguyên văn} hoặc None.
    Chỉ thêm một dòng đọc; mức của bài đọc và mã kiểm chứng không đổi."""
    from app.calc import luc_hao as lh  # noqa: PLC0415
    tc = lh.tinh_chat_que(que)
    ma = [m for m in (tc["bien"] if tc["bien"] in ("xung_hoa_hop", "hop_hoa_xung") else tc["loai"], tc["hon"]) if m]
    muc = [(m, kbt.tinh_chat_que(m)) for m in ma]
    muc = [(m, k) for m, k in muc if k]
    chung_ = kbt.tinh_chat_que("chung")
    if not muc or not chung_:
        return None
    ten = tq(que["quai_ban"]["ten"])
    cu = "; ".join(f"{k.get('ten', m)} — «{k['trich']}»" for m, k in muc)
    bien = L("kd.the_que.bien", " (biến ra quẻ {que})", que=tq(que["quai_bien"]["ten"])) if tc["bien"] and que.get("quai_bien") else ""
    return {**tc, "loi": [k["loi"] for _, k in muc] + [chung_["loi"]],
            "can_cu": L("kd.the_que.can_cu", "Quẻ {que}{bien}: {cu}. Sách dặn: «{trich}» — lấy dụng thần làm chính, thế quẻ chỉ để tham khảo thêm.",
                        que=ten, bien=bien, cu=cu, trich=chung_["trich"])}


# ----------------------------------------------------------------------------- dựng gói
def _nom_na(s: str | None) -> str | None:
    if not s:
        return None
    m = _hdg_dau()
    s = s.split(m, 1)[1] if m in s else s
    s = s.strip()
    return s[0].upper() + s[1:] if s else None


def _than(s: str) -> str:
    """Phần thân để so lặp: bỏ tiền tố "Nhãn:" đầu câu, chữ thường, bỏ dấu câu / khoảng trắng thừa."""
    s = re.sub(r"^[^:：]{1,60}[:：]\s*", "", s or "")
    return re.sub(r"[\s.,;:!?—–。，；：！？、-]+", " ", s.lower()).strip()


def _bo_doan_lap(doan: list[str], da_noi: list[str], thay_dau: str) -> list[str]:
    """Đoạn đời thường không nhắc lại câu đã có ở kết luận / hộp ("Hiểu đơn giản" của hào làm chủ hay lặp 3–4 lần).
    Đoạn đầu (giới thiệu quẻ) giữ tên quẻ, thân trùng thì thay bằng ý chính của quẻ; đoạn sau trùng thì bỏ."""
    cu = " ".join(_than(x) for x in da_noi if x)
    ra = []
    for i, d in enumerate(doan):
        than = _than(d.split(". ", 1)[1] if i == 0 and ". " in d else d)
        if len(than) >= 20 and than in cu:
            if i == 0 and thay_dau and _than(thay_dau) not in cu:
                ra.append(d.split(". ", 1)[0] + ". " + thay_dau)
            elif i == 0:
                ra.append(d.split(". ", 1)[0] + ".")
            continue
        ra.append(d)
    return ra


def _hop(loai: str, tieu_de: str, noi_dung: str, huong_xu_ly: str | None = None) -> dict:
    h = {"loai": loai, "tieu_de": tieu_de, "noi_dung": noi_dung.strip()}
    if huong_xu_ly:
        h["huong_xu_ly"] = cham(huong_xu_ly.strip())
    return h


def _goc_nhin_nghia_ly(que: dict, goi: dict, lv: str | None) -> dict:
    loi = [m for m in goi["muc"] if m["loai"] == "loi_kinh"]
    chu = next((m for m in loi if m.get("chu")), loi[0] if loi else None)
    muc = muc_loi_kinh(chu["han"]) if chu else "can_bang"
    ban = que["quai_ban"]
    q = kbq.que(ban["so_king_wen"]) or {}
    dong = que["hao_dong"]
    can_cu = [L("kd.nl.que_ban", "Quẻ bản {que}", que=tq(ban["ten"])) + ("" if (q.get("ten_han") or "") in tq(ban["ten"]) else f" {q['ten_han']}")
              + (L("kd.nl.hao_dong", ", hào động {ds}", ds=", ".join(map(str, dong))) if dong else L("kd.nl.khong_dong", ", không hào động"))
              + (L("kd.nl.que_bien", ", quẻ biến {que}", que=tq(que["quai_bien"]["ten"])) if que.get("quai_bien") else "") + "."]
    if chu:
        can_cu.append(L("kd.nl.loi_chu", "Lời làm chủ (quy tắc Chu Hy): {tieu_de} — 「{han}」 {dich}", tieu_de=chu["tieu_de"],
                        han=chu["han"], dich=chu["dich"]))
    if lv and q.get("linh_vuc", {}).get(lv):
        can_cu.append(L("kd.nl.rieng_ve", "Riêng về {lv}: {y}", lv=lv_ten(lv), y=q["linh_vuc"][lv]))
    return {"muc": muc, "nhan": kb.nhan_muc(muc), "tom_tat": q.get("y_chinh", ""), "loi_chu": chu, "can_cu": can_cu}


def _goc_nhin_mai_hoa(que: dict, mai_hoa: dict | None) -> dict | None:
    dong = que["hao_dong"]
    if len(dong) != 1:
        return None
    thuong, ha = que["quai_ban"]["thuong_quai"], que["quai_ban"]["ha_quai"]
    tc = (mai_hoa or {}).get("toan_cuc") or mh.toan_cuc(thuong, ha, dong[0])
    td = kbq.the_dung(tc["quan_he"][0]["quan_he"]) or {}
    qh = "; ".join(L(f"kd.mh.vai.{x['vai']}", x["vai"].replace("_", " ")) + f" {tquai(x['quai'])} ({_tn.ten('hanh', TRI_NGU_HANH[x['quai']])}): "
                   + quan_he_ten(x["quan_he"], x["quan_he"]) for x in tc["quan_he"])
    can_cu = [L("kd.mh.the_dung", "Thể {the} ({hanh}) là bạn; Dụng {dung} là việc. {ten}: {y}", the=tquai(tc["the"]),
                hanh=_tn.ten("hanh", tc["the_ngu_hanh"]), dung=tquai(tc["dung"]), ten=td.get("ten", ""), y=td.get("y_nghia", "")),
              L("kd.mh.toan_cuc", "Toàn cục so với Thể — {qh}.", qh=qh)]
    return {"muc": tc["muc"], "nhan": kb.nhan_muc(tc["muc"]), "the": tc["the"], "dung": tc["dung"], "ho": tc["ho"],
            "bien": tc["bien"], "quan_he": tc["quan_he"], "tom_tat": quan_he_ten(tc["quan_he"][0]["quan_he"]),
            "luu_y": td.get("luu_y"), "ung_ky_so": kd_hien.ung_ky_so((mai_hoa or {}).get("ung_ky_so")), "can_cu": can_cu}


def _goc_nhin_luc_hao(pt: dict | None, que: dict | None = None, chu_de: str | None = None) -> dict | None:
    if not pt:
        return None
    muc, ly = muc_luc_hao(pt)
    d, tg = pt.get("dung_than") or {}, pt["thoi_gian"]
    c, lt = (lambda x: _tn.ten("chi", x)), (lambda x: _tn.ten("luc_than_kd", x))
    can_cu = [L("kd.lh.thoi_gian", "Tháng {thang}, ngày {can} {chi}, tuần không {tk}.", thang=c(tg["chi_thang"]),
                can=_tn.ten("can", tg["can_ngay"]), chi=c(tg["chi_ngay"]), tk="/".join(c(x) for x in tg["tuan_khong"]))]
    if d:
        vt = d.get("vi_tri") or []
        if vt:
            h = next((x for x in vt if x.get("dong")), vt[0])      # «用神兩現…捨其靜爻而用動爻» — đúng hào mà `muc_luc_hao` chấm
            can_cu.append(L("kd.lh.dung_than", "Dụng thần {dt} ở hào {vt} ({chi} {hanh}), lục thú {thu}; nguyệt lệnh: {nl}, nhật thần: {nt}.",
                            dt=lt(d["ten"]), vt=h["vi_tri"], chi=c(h["dia_chi"]), hanh=_tn.ten("hanh", h["ngu_hanh"]),
                            thu=_tn.ten("luc_thu", h["luc_thu"]), nl=_tn.ten("vuong_suy", h["nguyet_lenh"]),
                            nt=_tn.ten("vuong_suy", h["nhat_than"])))
        elif d.get("phuc_than"):
            p = d["phuc_than"]
            can_cu.append(L("kd.lh.phuc", "Dụng thần {dt} phục dưới hào {vt} ({chi} {hanh}), phi thần {phi}.", dt=lt(d["ten"]),
                            vt=p["vi_tri"], chi=c(p["dia_chi"]), hanh=_tn.ten("hanh", p["ngu_hanh"]), phi=lt(p["phi_than"])))
        for vai, nhan in (("nguyen_than", "Nguyên thần"), ("ky_than", "Kỵ thần"), ("cuu_than", "Cừu thần")):
            x = d.get(vai)
            if x:
                can_cu.append((L("kd.lh.vai_hao", "{nhan} {ten}: hào {vt}", nhan=L(f"kd.lh.{vai}", nhan), ten=lt(x["ten"]), vt=", ".join(map(str, x["vi_tri"])))
                               if x["vi_tri"] else L("kd.lh.vai_hao_an", "{nhan} {ten}: hào —", nhan=L(f"kd.lh.{vai}", nhan), ten=lt(x["ten"])))
                              + (L("kd.lh.dong", ", động {ds}", ds=", ".join(map(str, x["dong"]))) if x["dong"] else "") + ".")
    can_cu += [cham(s[0].upper() + s[1:]) for s in ly if s and not s.endswith(".")]
    ra = {"muc": muc, "nhan": kb.nhan_muc(muc), "dung_than": d.get("ten") if d else None, "phuc": bool(d.get("phuc")) if d else None,
          "luc_thu": pt["luc_thu"], "hao": pt["hao"], "ung_ky": kd_hien.ung_ky(pt.get("ung_ky", [])), "ly_do": ly, "can_cu": can_cu,
          "tom_tat": (ly[0][0].upper() + ly[0][1:]) if ly else ""}
    from app.luangiai import kinhdich_luc_hao_dong as lhd  # noqa: PLC0415
    lhd.bo_sung_thuc_chien(pt, ra, que=que, chu_de=chu_de)
    return ra


def _thoi_diem(que: dict, gn: dict, chinh: str, thoi_diem: dt.datetime | dt.date | None) -> tuple[str, list[dict]]:
    from app import ngon_ngu as _nn  # noqa: PLC0415
    from app.luangiai import lich_hien as _lh  # noqa: PLC0415
    ung_ky = (gn.get("luc_hao") or {}).get("ung_ky") or []
    phan: list[str] = []
    if chinh == "luc_hao" and ung_ky:
        u = ung_ky[0]
        d = dt.date.fromisoformat(u["ngay_gan_nhat"])
        ngay_hien = L("kd.td.dd_mm", "{d:02d}/{m:02d}", d=d.day, m=d.month) if _nn.la_viet() else _lh.dm(d)
        phan.append(L("kd.td.moc", "Mốc gần nhất đáng để ý: ngày {chi} ({ngay}), {ly} — sau {n} ngày.", chi=_tn.ten("chi", u["chi"]),
                      ngay=ngay_hien, ly=u["ly_do"], n=u["sau_bao_nhieu_ngay"]))
    mhk = (gn.get("mai_hoa") or {}).get("ung_ky_so")
    if chinh == "mai_hoa" and mhk:
        phan.append(mhk["y"])
    # Nhịp theo LỜI LÀM CHỦ thật (quy tắc Chu Hy) — không lấy hào động cuối: 4 / 5 hào động thì hào làm chủ là hào tĩnh của
    # quẻ biến; 3 / 6 hào động thì lời làm chủ là lời cả quẻ, không rơi vào một hào.
    from app.luangiai.kinhdich_tra_loi import chu_loi  # noqa: PLC0415
    c = chu_loi(que) if que["hao_dong"] else None
    vt_ten = (lambda n: kb.vi_tri_hao(n) or L("kd.td.vi_tri", "vị trí {n}", n=n))
    if not que["hao_dong"]:
        phan.append(kb.mau("khong_hao_dong") or "")
    elif c and c["loai"] == "hao" and c["que"] == que["quai_ban"]["so_king_wen"]:
        phan.append(L("kd.td.hao_o", "Hào động ở {vt}.", vt=vt_ten(c["vi_tri"])))
    elif c and c["loai"] == "hao":
        phan.append(L("kd.td.hao_chu_bien", "Hào làm chủ nằm ở quẻ biến: {vt}.", vt=vt_ten(c["vi_tri"])))
    elif c and c["loai"] == "dung":
        phan.append(L("kd.td.dung", "Cả sáu hào cùng động — việc đang xoay chuyển trọn vẹn, nhìn thế chung hơn là một mốc riêng."))
    else:
        phan.append(L("kd.td.loi_que", "Lời làm chủ là lời của cả quẻ, không rơi vào một hào riêng — nhìn thế chung của việc "
                      "hơn là một mốc riêng."))
    if ung_ky and chinh != "luc_hao":
        u = ung_ky[0]
        d_u = dt.date.fromisoformat(u["ngay_gan_nhat"])
        ngay_u = L("kd.td.dd_mm", "{d:02d}/{m:02d}", d=d_u.day, m=d_u.month) if _nn.la_viet() else _lh.dm(d_u)
        phan.append(L("kd.td.theo_lh", "Theo Lục Hào, mốc gần nhất là ngày {chi} ({ngay}).", chi=_tn.ten("chi", u["chi"]),
                      ngay=ngay_u))
    return " ".join(p for p in phan if p), ung_ky


def doc_que(que: dict, pl: dict, goi: dict, *, mai_hoa: dict | None = None, luc_hao: dict | None = None,
            thoi_diem: dt.datetime | dt.date | None = None, chu_de: str | None = None) -> dict:
    """Gói đọc quẻ đời thường từ quẻ đã ra + gói bằng chứng. Phái chính = `pl["truong_phai"]`."""
    ma = chu_de or "khac"
    cd = kb.chu_de(ma) or kb.chu_de("khac") or {"ten": L("kd.viec_khac", "Việc khác"), "hanh_dong": {}, "cau_tiep": [], "linh_vuc": None}
    lv = pl.get("linh_vuc") or cd.get("linh_vuc")
    chinh = pl.get("truong_phai") or "nghia_ly"
    gn = {"chinh": chinh, "nghia_ly": _goc_nhin_nghia_ly(que, goi, lv), "mai_hoa": _goc_nhin_mai_hoa(que, mai_hoa),
          "luc_hao": _goc_nhin_luc_hao(luc_hao, que=que, chu_de=ma)}
    muc = (gn.get(chinh) or gn["nghia_ly"])["muc"]
    ban = que["quai_ban"]
    if chinh == "nghia_ly" and que.get("quai_bien"):
        bien = que["quai_bien"]
        mb = muc_loi_kinh(((kbq.que_van(bien["so_king_wen"]) or {}).get("que_tu") or {}).get("han", ""))
        muc_moi = dung_hoa_bien(muc, mb)
        if muc_moi != muc:
            gn["nghia_ly"]["can_cu"].append(L("kd.nl.bien_nguoc", "Lời quẻ biến {que} nhắc ngược với lời làm chủ → mức chung cân bằng.",
                                              que=tq(bien["ten"])))
            gn["nghia_ly"]["muc"], gn["nghia_ly"]["nhan"] = muc_moi, kb.nhan_muc(muc_moi)
            muc = muc_moi
    q = kbq.que(ban["so_king_wen"]) or {}
    qv = kbq.que_van(ban["so_king_wen"]) or {}
    chu = gn["nghia_ly"]["loi_chu"]
    ten_viec = cd["ten"].split(" (")[0].lower()
    # KD-V3: câu trả lời theo việc (kiểu câu × nghiêng + lý do riêng của lần gieo) thay câu kết luận chung của mức.
    from app.luangiai import kinhdich_tra_loi as ktl  # noqa: PLC0415
    tl = ktl.tra_loi(que, pl, goi, gn, muc, pt=luc_hao, chu_de=ma, cau_goc=pl.get("cau_goc"))
    cau_kl = tl["cau_dau"] if tl.get("cau_dau") else kb.muc(muc).get("ket_luan", "")
    # Chủ đề "Việc khác": bản Việt giữ đúng câu cũ (mặc định hai mã giống nhau); bản Anh không viết "On something else:".
    ket_luan = (L("kd.ve_viec_khac", "Về việc {viec}: {cau}", viec=ten_viec, cau=cau_kl) if ma == "khac"
                else L("kd.ve_viec", "Về việc {viec}: {cau}", viec=ten_viec, cau=cau_kl)).strip()

    # ---- hộp nổi bật
    # Hộp cốt lõi nằm ngay dưới câu kết luận → chỉ nêu nghiêng (câu ngắn), không chép lại lý do đã nói.
    cot = (L("kd.ve_viec", "Về việc {viec}: {cau}", viec=ten_viec, cau=tl["cau_ngan"]).strip() if tl.get("cau_ngan") and ma != "khac"
           else tl["cau_ngan"] if tl.get("cau_ngan") else ket_luan)
    hop = [_hop("cot_loi", L("kd.hop.cot_loi", "Quẻ {que} — {nhan}", que=tq(ban["ten"]), nhan=kb.nhan_muc(muc)), cot)]
    manh = [g for g in ("mai_hoa", "luc_hao") if gn.get(g) and gn[g]["muc"] == "thuan"]
    # Review EN-2: "Hiểu đơn giản" = cảnh ("như …") + bài học (sau dấu ":"). Quẻ đọc thuận → hộp mang BÀI HỌC, đoạn đầu
    # chỉ giữ hình ảnh + cảnh (không lặp nguyên văn). Quẻ chỉ thuận nhờ thời điểm (Mai Hoa / hào đại diện) → câu "lực
    # đỡ" chung, không mượn lời quẻ (lời quẻ có thể đang nói trở ngại); thuật ngữ ở các dòng "Nhìn theo…" của đoạn.
    hdg = hieu_don_gian(ban["so_king_wen"])
    canh, bai = _tach_hdg(hdg)
    if muc == "thuan":
        # KD-V3: đọc theo Lục Hào / Mai Hoa thì "điểm có lợi" là thế của việc lúc hỏi (lý do riêng), không phải bài học chung
        # lý do đã nằm trong câu kết luận ngay trên → hộp mang bài học của quẻ thay vì chép lại
        if ban["so_king_wen"] in QUE_KHO and (chu or {}).get("vi_tri") and chu.get("y"):
            bai = chu["y"]                       # quẻ nói cảnh khó mà việc thuận nhờ hào làm chủ → "điểm có lợi" là ý của hào ấy
        nd = cham(tl["ly_do"][0].upper() + tl["ly_do"][1:]) if chinh != "nghia_ly" and tl.get("ly_do") \
            and _than(tl["ly_do"]) not in _than(ket_luan) else (bai or _nom_na(hdg) or gn["nghia_ly"]["tom_tat"])
        hop.append(_hop("diem_manh", L("kd.hop.diem_manh", "Điểm đang có lợi"), nd))
    elif manh and not any(gn.get(g) and gn[g]["muc"] == "can_chu_dong" for g in ("mai_hoa", "luc_hao")):      # hai cách xem thời điểm ngược nhau thì không nói "đang có lực đỡ"
        hop.append(_hop("diem_manh", L("kd.hop.diem_manh", "Điểm đang có lợi"), kb.mau("luc_do") or ""))
    if tl.get("nguoi_kia"):
        nk = tl["nguoi_kia"]
        tieu_de = L("kd.hop.phia", "Phía {nguoi}", nguoi=nk["nguoi"]) if tl.get("vai") != "toi" and nk.get("nguoi") else kbt.mau("tieu_de_nguoi_kia")
        loai_nk = {"co": "diem_manh", "chua": "luu_y", "chua_voi": "luu_y"}.get(tl["nghieng"], "loi_khuyen")
        hop.append({**_hop(loai_nk, tieu_de, cham(nk["loi"]), (tl.get("nen") or "").capitalize() if loai_nk == "luu_y" else None),
                    "_ma": ("nguoi_kia", nk["ma"].replace(".", "_"))})
    tranh = (cd.get("hanh_dong") or {}).get("can_chu_dong") or []
    luu_y = q.get("mat_toi", "")
    if tl.get("vap"):                            # KD-V3: chỗ dễ vấp theo xu hướng của hào làm chủ, rồi mới tới mặt tối của quẻ
        luu_y = (tl["vap"][0].upper() + bo_cham(tl["vap"][1:]) + ". " + luu_y).strip()
    if ma == "suc_khoe":
        luu_y = (luu_y + " " + (kb.mau("suc_khoe") or "")).strip()
    if luu_y:
        hop.append(_hop("luu_y", L("kd.hop.de_vap", "Điều dễ vấp"), luu_y, tranh[0] if tranh else None))
    for g in tl.get("can_go") or []:
        hop.append({**_hop("luu_y", kbt.mau("tieu_de_can_go"), cham(g["loi"]), (tl.get("nen") or "").capitalize() or None),
                    "_ma": ("can_go", g["ma"])})
    lk = q.get("loi_khuyen", "")
    if lv and q.get("linh_vuc", {}).get(lv):
        lk = (lk + " " + q["linh_vuc"][lv]).strip()
    if lk:
        hop.append(_hop("loi_khuyen", L("kd.hop.cach_lam", "Cách làm cho đúng"), lk))
    if ma == "suc_khoe":
        # SK-1 (2026-11-04): Thuyết quái gắn quái dưới (bản thân người hỏi) với một phần cơ thể → gợi đi khám đúng chỗ
        from app.kb import suc_khoe_kb  # noqa: PLC0415
        he = suc_khoe_kb.he_quai(ban.get("ha_quai"))
        if he:
            hop.append({**_hop("loi_khuyen", L("kd.hop.co_the", "Phần cơ thể nên để ý"),
                               L("kd.hop.co_the_loi", "Sách xưa (Thuyết quái) gắn quái dưới {quai} của quẻ với {he} — nếu thấy khó chịu "
                                 "ở đó, sắp xếp đi {kham} để bác sĩ kiểm tra. {mien_tru}", quai=tquai(ban["ha_quai"]), he=he["he"],
                                 kham=he["kham"], mien_tru=suc_khoe_kb.mien_tru())),
                        "_loai_ma": "co_the"})
    td_van, ung_ky = _thoi_diem(que, gn, chinh, thoi_diem)
    if td_van:
        hop.append(_hop("thoi_diem", L("kd.hop.thoi_diem", "Nhịp thời gian (gợi ý)"), td_van))

    # HỌC-ĐS: mã kiểm chứng tất định ds.kinhdich.<chủ đề>.<loại hộp>.q<quẻ>.<mức> (chỉ dữ kiện đã tính, không chữ người dùng)
    for h in hop:
        if h.get("_ma"):                         # KD-V3: hộp mới — mã theo loại hộp mới + khoá cấu trúc, mã hộp cũ không đổi
            loai_m, khoa = h.pop("_ma")
            h["ma_mau"] = kh.ma_mau("kinhdich", ma, loai_m, f"q{ban['so_king_wen']}", khoa)
            continue
        h["ma_mau"] = kh.ma_mau("kinhdich", ma, h.pop("_loai_ma", h["loai"]), f"q{ban['so_king_wen']}", muc)

    # ---- đoạn đời thường
    doan = []
    nn = _nom_na(qv.get("nom_na"))
    if muc == "thuan" and bai:                   # bài học đã nằm trong hộp "Điểm đang có lợi"
        nn = cham(_nom_na(canh))
    doan.append((L("kd.doan.que_han", "Quẻ {que} ({han})", que=tq(ban["ten"]), han=q["ten_han"]) if q.get("ten_han")
                 else L("kd.doan.que", "Quẻ {que}", que=tq(ban["ten"]))) + ". " + (nn or q.get("y_chinh", "")))
    c_chu = ktl.chu_loi(que)
    if chu and c_chu and c_chu["loai"] != "que_tu" and (chu.get("nom_na") or chu.get("y")):
        # lời làm chủ là lời hào / Dụng; lời quẻ (quái từ) đã là câu của đoạn đầu và câu trả lời → không nhắc lại
        doan.append(L("kd.doan.diem_roi", "Điểm rơi của quẻ: ") + (chu.get("nom_na") or chu.get("y")))
    if que.get("quai_bien"):
        qb = kbq.que(que["quai_bien"]["so_king_wen"]) or {}
        if qb.get("y_chinh"):
            doan.append(L("kd.doan.chuyen", "Việc đang chuyển dần sang quẻ {que}: {y}", que=tq(que["quai_bien"]["ten"]), y=qb["y_chinh"]))
    tcq = the_que(que)                           # KT-TT5: nét phụ theo cấu trúc quẻ — không đổi mức
    if tcq:
        doan.append(L("kd.doan.the_chung", "Thế chung của quẻ: ") + " ".join(tcq["loi"]))
    if gn["mai_hoa"] and chinh != "mai_hoa":
        doan.append(L("kd.doan.the_dung", "Nhìn theo thể–dụng: {y}.", y=bo_cham(gn["mai_hoa"]["tom_tat"])))
    if gn["luc_hao"] and gn["luc_hao"].get("dung_than") and chinh != "luc_hao" and gn["luc_hao"]["ly_do"]:
        y0 = gn["luc_hao"]["ly_do"][0]           # EN-ALL GĐ 6: bản dịch bỏ dấu chấm đôi ("…xuất hiện..") — bản Việt giữ nguyên
        doan.append(L("kd.doan.hao_dd", "Nhìn theo hào đại diện cho việc: {y}.", y=y0 if ngon_ngu.la_viet() else bo_cham(y0)))
    if tl.get("khac_chieu"):                     # KD-V3: hai cách đọc khác chiều → nói rõ, không chọn bên
        doan.append(kbt.mau("hai_cach_khac"))
    doan = _bo_doan_lap(doan, [ket_luan] + [h["noi_dung"] for h in hop], q.get("y_chinh", ""))

    # ---- ba nhóm việc theo chủ đề, nhóm đúng mức đứng đầu
    thu_tu = [muc] + [m for m in kb.MUC if m != muc]
    hanh_dong = [{"muc": m, "nhan": kb.nhom_hanh_dong(m), "viec": list((cd.get("hanh_dong") or {}).get(m) or [])} for m in thu_tu]

    # ---- vì sao nói vậy
    can_cu = [{"tieu_de": L("kd.cc.the_ung", "Thế và Ứng"), "noi_dung": kb.the_ung()}]
    for g, ten in (("nghia_ly", "Nghĩa Lý — lời kinh"), ("mai_hoa", "Mai Hoa — thể, dụng, hỗ, biến"), ("luc_hao", "Lục Hào — dụng thần theo ngày tháng")):
        if gn.get(g):
            can_cu.append({"tieu_de": f"{L(f'kd.cc.{g}', ten)} → {gn[g]['nhan']}", "noi_dung": " ".join(gn[g]["can_cu"])})
    if tcq:
        can_cu.append({"tieu_de": L("kd.cc.the_que", "Lục Hào — thế quẻ (Tăng San Bốc Dịch)"), "noi_dung": tcq["can_cu"]})
    loi_kinh = [{k: m.get(k) for k in ("tieu_de", "han", "dich", "y", "nom_na", "thoan", "chu", "tieu_tuong", "trinh", "chu_hy", "nguoi_dich", "legge")
                 if k in m or k in ("tieu_de", "han", "dich", "y", "nom_na", "thoan", "chu")} for m in goi["muc"] if m["loai"] == "loi_kinh"]

    # ---- câu hỏi tiếp (không gieo lại cùng việc)
    cau = list(cd.get("cau_tiep") or [])[:2]
    lv_khac = next((k for k in LV_TEN if k != lv and q.get("linh_vuc", {}).get(k)), None)
    if lv_khac:
        cau.append(L("kd.cau.lv_khac", "Quẻ {que} nói gì về {lv}?", que=tq(ban["ten"]), lv=lv_ten(lv_khac)))
    return {"muc": muc, "nhan_muc": kb.nhan_muc(muc), "mo_ta_muc": kb.muc(muc).get("mo_ta", ""), "ket_luan": ket_luan,
            "hop": hop, "doan": doan, "hanh_dong": hanh_dong, "can_cu": can_cu, "cau_tu_soi": q.get("cau_tu_soi"),
            "loi_kinh": loi_kinh, "goc_nhin": gn,
            "tinh_chat_que": {k: tcq[k] for k in ("loai", "hon", "bien", "loi")} if tcq else None, "ung_ky": ung_ky, "cau_lien_quan": cau[:3],
            "chu_de": {"ma": ma, "ten": cd["ten"], "dung_than": cd.get("dung_than")},
            # KD-V3: gói trả lời theo việc (kiểu câu, vai, nghiêng theo từng phái, lý do, người kia, điều cần gỡ) — web hiện
            # ở đầu bài đọc; không lặp hộp (hộp đã nằm trong `hop`).
            "tra_loi": {k: tl.get(k) for k in ("kieu", "vai", "viec", "nhan_viec", "nghieng", "nhan_nghieng", "nghieng_phai",
                                                "khac_chieu", "tag", "nhan_tag", "nguon_tag", "ly_do", "cau_dau", "nen",
                                                "dung_than", "nguoi_kia", "can_go")},
            # WS-5: câu Tăng San Bốc Dịch của chương ứng với việc được hỏi (chỉ chọn câu đã có trong KB, không đổi mức)
            "sach_xua": __import__("app.luangiai.sach_xua", fromlist=["kinhdich"]).kinhdich(tl.get("viec"), luc_hao, que),
            # TK-2: bài từ «Tiêu Thị Dịch Lâm» của quẻ bản → quẻ biến (nguyên văn, lớp học thuật; bài có chữ nặng không trả)
            "dich_lam": _dich_lam(que),
            "y_dinh_chung": _y_dinh_chung(ma), "goi_mo": _goi_mo(ma),
            # MASTER-1: lối sang trang kiến thức của CHÍNH quẻ bản ("gieo được quẻ này khi hỏi một việc: đọc thế nào", ví dụ
            # đời thường, bảng sáu hào) — trước đó bài đọc không có đường nào dẫn tới 64 trang quẻ.
            "trang_que": _trang_que(que),
            "mot_que_mot_viec": kb.mau("mot_que_mot_viec"), **kb.meta()}


def _trang_que(que: dict) -> dict | None:
    from app.kb import trang  # noqa: PLC0415
    from app.luangiai import hom_nay  # noqa: PLC0415
    so = (que.get("quai_ban") or {}).get("so_king_wen")
    ten = (hom_nay._kb_que().get(str(so)) or {}).get("ten") if so else None
    if not ten:
        return None
    if ngon_ngu.la_viet():
        return {"so": so, "duong": f"/kinh-dich/que/que-{so}-{trang._slug(ten)}"}
    from app.kb import slug_en  # noqa: PLC0415
    return {"so": so, "duong": f"/kinh-dich/que/{slug_en.tinh('que', so)}"}


def _dich_lam(que: dict) -> dict | None:
    """TK-2 bài từ «Tiêu Thị Dịch Lâm» của quẻ bản → quẻ biến. RS-5: tên quẻ ghi theo tên đọc của bài đọc ("Quẻ Thủy Trạch
    Tiết (節)"), không để chữ Hán trần (trước đây "quẻ 節 biến sang quẻ 隨" — người đọc không biết là quẻ nào)."""
    from app.kb import kinhdich_dich_lam  # noqa: PLC0415
    ban, bien = que["quai_ban"], que.get("quai_bien") or {}
    b = kinhdich_dich_lam.bai(ban["so_king_wen"], bien.get("so_king_wen"))
    if not b:
        return None
    ghi = lambda ten, han: ten if han in ten else f"{ten} ({han})"          # noqa: E731 — tên bản tiếng Hoa đã là chữ Hán
    return {**b, "tu": ghi(tq(ban["ten"]), b["tu"]), "den": ghi(tq((bien or ban)["ten"]), b["den"])}


def danh_sach_chu_de() -> list[dict]:
    """Chip chủ đề cho web: chỉ chủ đề gốc (bỏ biến thể người ấy nữ/nam)."""
    return [{"ma": ma, "ten": m["ten"], "dung_than": m["dung_than"], "linh_vuc": m.get("linh_vuc")}
            for ma, m in kb.chu_de_tat_ca().items() if not m.get("goc")]


def _y_dinh_chung(ma_chu_de: str) -> str | None:
    from app.kb import y_dinh_chung  # noqa: PLC0415
    return y_dinh_chung.tu_ma_rieng("kinhdich", ma_chu_de)


def _goi_mo(ma_chu_de: str) -> dict | None:
    """KC-3: cùng nỗi băn khoăn này, mảng khác đọc được gì (link trong site, ≤ 3)."""
    from app.kb import y_dinh_chung  # noqa: PLC0415
    mc = y_dinh_chung.tu_ma_rieng("kinhdich", ma_chu_de)
    return y_dinh_chung.goi_mo(mc, "kinhdich") if mc else None
