# -*- coding: utf-8 -*-
"""BA-9 — hiểu câu hỏi thần số gõ bằng tiếng Hoa, tiếng Hàn: an toàn trước (`hieu_ban_ngu`), rồi nhận con số / chỉ số được hỏi bằng luật từ khoá
(`kb/data/<ngôn ngữ>/thanso_cau_hoi.json`), không có thì theo ý chung (việc, tiền, tình cảm, năm nay…). Ra MỘT câu chuẩn tiếng Việt hoặc một mục kiến
thức; phần trả lời vẫn là `luangiai/hoi_en.tra_loi`. Tất định, không gọi AI, không lưu câu."""
from __future__ import annotations

import datetime as dt
import json
import re

from app import ngon_ngu
from app.hoidap import hieu_ban_ngu, so_mau
from app.kb import nap

TEP = "thanso_cau_hoi.json"
# chỉ số được hỏi → câu chuẩn; {t} = mốc thời gian
CAU = {"duong_doi": "Số chủ đạo của tôi nói gì về tôi?", "linh_hon": "Số linh hồn của tôi nói gì?", "su_menh": "Số sứ mệnh của tôi nói gì?",
       "nhan_cach": "Số nhân cách của tôi nói gì?", "ngay_sinh": "Số ngày sinh của tôi nói gì?", "thai_do": "Số thái độ của tôi nói gì?",
       "truong_thanh": "Số trưởng thành của tôi nói gì?", "dam_me_an": "Đam mê ẩn của tôi là gì?", "can_bang": "Số cân bằng của tôi là gì?",
       "tu_duy": "Số tư duy lý trí của tôi là gì?", "tiem_thuc": "Số tiềm thức của tôi là gì?", "cau_noi": "Số cầu nối của tôi là gì?",
       "bai_hoc": "Tên tôi thiếu số nào, bài học nghiệp là gì?", "no_nghiep": "Tôi có nợ nghiệp không?", "bieu_do": "Biểu đồ ngày sinh của tôi nói gì?",
       "thu_thach": "Thử thách của tôi là gì?", "dinh_cao": "Tôi đang ở giai đoạn đỉnh cao nào?", "ngay_nay": "Hôm nay của tôi thế nào?",
       "thang": "{t} của tôi thế nào?", "nam": "Năm cá nhân của tôi {t} nói về điều gì?", "doi_ten": "Tôi có nên đổi tên không?",
       "quan_trong": "Số nào quan trọng nhất?", "may_man": "Số may mắn của tôi là số nào?"}
KIEN_THUC = {"kt_do_tin": "do_tin", "kt_nguon_goc": "nguon_goc", "kt_so_cai": "so_cai", "kt_hai_cach": "hai_cach", "kt_cach_tinh": "cach_tinh"}
# hỏi "… là gì" về một chỉ số → mục kiến thức tương ứng của `hoi_en._KT_MUC`
LA_GI = {"duong_doi": "duong_doi", "linh_hon": "linh_hon", "su_menh": "su_menh", "nhan_cach": "nhan_cach", "no_nghiep": "no_nghiep", "nam": "nam_ca_nhan",
         "dinh_cao": "dinh_cao", "thu_thach": "dinh_cao", "bieu_do": "bieu_do"}
W_LUAT = 0.8
# ý mà câu chuẩn chung nói bằng chữ của lá số (quý nhân, phúc đức…) → câu cùng chuyện mà kho Thần số trả lời được
_THAY = {"thang_tien": "Công việc của tôi thế nào?", "xuat_ngoai": "Công việc của tôi thế nào?", "tieu_nhan": "Bạn bè và các mối quan hệ của tôi thế nào?",
         "quy_nhan": "Bạn bè và các mối quan hệ của tôi thế nào?", "hop_tuoi": "Trong tình yêu tôi thường thế nào?", "phuc_duc": CAU["duong_doi"],
         "mau": CAU["duong_doi"], "than_manh": CAU["duong_doi"], "ngu_hanh": CAU["duong_doi"]}
_CHU_SO = {"ko": "숫자", "zh": "數字"}
_CHUNG = frozenset({None, "van_nam", "tinh_cach", "thuat_ngu", "khong_ro", "dai_van"})      # ý chung chung: con số được gọi tên quyết định
_LO_THUONG = frozenset({"bt_tri_hoan", "bt_tu_ti", "bt_hieu_lam"})      # lời than thường ngày mà kho mẫu hay nhầm là nguy hiểm: trả lời, vẫn kèm đoạn hỗ trợ.
# Có chữ nói tới sự sống, sức chịu đựng hay sự vắng mặt của mình (`song_con`) thì KHÔNG gỡ: thà nhắc thừa.
_SU_VIEC = frozenset({"tinh_duyen", "vo_chong", "ket_hon", "tien_bac", "nha_cua", "con_cai", "cong_viec", "doi_viec", "kinh_doanh", "thang_tien", "dau_tu"})      # "khi nào sẽ …": nói rõ con số không cho thời điểm
HOI_SO = frozenset({"duong_doi", "linh_hon", "su_menh", "nhan_cach", "ngay_sinh", "thai_do", "truong_thanh", "dam_me_an", "can_bang", "tu_duy", "tiem_thuc",
                    "cau_noi", "bai_hoc", "bieu_do"})
_SO = frozenset({*range(1, 10), 11, 22, 33})


@ngon_ngu.lru(maxsize=4)
def _nap(nn: str) -> dict:
    d = json.loads(nap.duong(TEP, nn).read_text(encoding="utf-8"))
    g = so_mau.bang_gian(so_mau.HO[nn])
    r = lambda m: re.compile(m.translate(g) if g else m)      # noqa: E731 — luật và câu hỏi về cùng một lối chữ
    return {"g": g, **{k: r(d[k]) for k in ("toi", "la_gi", "nguoi_khac", "nguoi_khac_bo", "hop_doi", "nghia_so", "ten_chi_so", "ngay_sinh_ai", "cua_toi", "tien", "nha")},
            "khi_nao": r(d["khi_nao"]), "song_con": r(d["song_con"]), "noi_dau": [(r(m), ma) for m, ma in d["noi_dau"]],
            "cau_san": {so_mau.tron(c): v for c, v in d["cau_san"].items()}, "chi_so": [(ma, r(m)) for ma, m in d["chi_so"]], "kien_thuc": [(ma, r(m)) for ma, m in d["kien_thuc"]]}


def _luat() -> dict | None:
    nn = ngon_ngu.hien_tai()
    nn = "zh-hant" if nn.startswith("zh") else nn
    return _nap(nn) if nn not in ("vi", "en") and nap.duong(TEP, nn).exists() else None


@ngon_ngu.lru(maxsize=4)
def _hoi_tiep() -> dict[str, str]:
    from app.kb.loi import L  # noqa: PLC0415
    from app.luangiai.hoi_en import _HT  # noqa: PLC0415
    return {so_mau.tron(L(ma, vi)): vi for ma, vi in _HT.values()}


def co() -> bool:
    return _luat() is not None


def hieu(cau: str, hom_nay: dt.date) -> dict:
    """{"nhan": mã, "cau": câu chuẩn tiếng Việt | None, "kt": mục kiến thức | None, "dan": mã câu dẫn | None, "an_toan", "mem"}."""
    from app.luangiai import noi_dau  # noqa: PLC0415
    k = _luat()
    s = so_mau.tron(cau)
    # Câu bấm sẵn (bảng "Bạn đang vướng ở đâu?", gợi ý trên trang, "hỏi tiếp"): đã có câu chuẩn, không phải đoán
    if chuan := noi_dau.cau_chuan_vi().get(s) or k["cau_san"].get(s) or _hoi_tiep().get(s):
        return {"nhan": "cau_chuan", "cau": chuan, "kt": None, "dan": None, "an_toan": False, "mem": False}
    s = s.translate(k["g"]) if k["g"] else s
    # Tên chỉ số ("영혼수", "業力數") trùng chữ với luật an toàn (hồn, nghiệp): đổi thành "con số" trước khi xét an toàn; chữ nguy hiểm khác trong câu vẫn còn.
    h = hieu_ban_ngu.hieu(k["ten_chi_so"].sub(_CHU_SO[ngon_ngu.hien_tai()[:2]], s), "thanso", hom_nay) or {}
    y = h.get("y")
    ra = {"nhan": y, "cau": h.get("cau") if y else cau, "kt": None, "dan": None, "an_toan": bool(h.get("an_toan")), "mem": bool(h.get("mem"))}
    tim = lambda ds: next((ma for ma, rx in ds if rx.search(s)), None)      # noqa: E731
    cs, kt = tim(k["chi_so"]), tim(k["kien_thuc"])
    nd = next((ma for rx, ma in k["noi_dau"] if rx.search(s)), None) if cs in (None, "duong_doi") and not kt else None
    # Kho câu mẫu chung (không phải luật từ khoá) hay nhầm câu hỏi về con số với câu nguy hiểm: gọi đúng tên một chỉ số thì vẫn trả lời, kèm đoạn hỗ trợ.
    if ra["an_toan"]:
        if h.get("luat") or not (cs or kt or (nd in _LO_THUONG and not k["song_con"].search(s))):
            return ra
        y, ra = None, {**ra, "nhan": None, "cau": cau, "an_toan": False, "mem": y == "khung_hoang"}
    if nd:
        return {**ra, "nhan": nd, "cau": noi_dau.cau_hoi(nd)}      # điều băn khoăn hay gặp (trì hoãn, tự ti, bị hiểu lầm…) có lời riêng trong kho
    if y in (None, "van_nam") and k["tien"].search(s):
        y, ra = "tien_bac", {**ra, "nhan": "tien_bac", "cau": "Tiền bạc của tôi thế nào?"}
    elif y in ("bo_me", "anh_em") or (y in _CHUNG | {"vo_chong"} and k["nha"].search(s) and not k["ngay_sinh_ai"].search(s) and cs != "duong_doi"):
        y, ra = "bo_me", {**ra, "nhan": "gia_dinh", "cau": "Gia đình của tôi thế nào?"}
    ai = k["nguoi_khac"].search(k["nguoi_khac_bo"].sub("\u3000", s))
    toi = bool(k["toi"].search(k["cua_toi"].sub("", s)))      # "我媽", "제 친구": chữ "tôi" chỉ là sở hữu, câu vẫn hỏi về người kia
    m = k["nghia_so"].search(s)
    so = int(next(g for g in m.groups() if g)) if m else int(m[1]) if (m := re.search(r"([1-9])\1{2,}", s)) else None      # "1111" = số 1 lặp
    viec = y not in _CHUNG       # câu hỏi một chuyện cụ thể (tình cảm, việc, tiền…) có nhắc "con số của tôi" → trả lời đúng chuyện ấy
    # Luật từ khoá đoán trước, rồi cộng với độ giống kho câu mẫu: câu gọi đúng tên thì luật thắng, câu nói vòng thì kho mẫu thắng.
    if kt in ("kt_hai_cach", "kt_so_cai") and cs != "no_nghiep":
        nhan = kt
    elif cs != "may_man" and k["hop_doi"].search(s):
        nhan = "hop_doi"
    elif ai and (k["ngay_sinh_ai"].search(s) or (not toi and (not viec or cs == "duong_doi"))):
        nhan = "nguoi_khac"
    elif so in _SO and not toi and cs in (None, "duong_doi", "ngay_sinh") and (not viec or cs) and kt in (None, "kt_do_tin"):
        nhan = "nghia_so"
    elif kt and not (toi and cs) and not (viec and toi):
        nhan = kt
    elif viec and cs in (None, "duong_doi", "nam", "thang", "ngay_nay", "dinh_cao"):
        nhan = "khac"
    else:
        nhan = cs or ("nam" if y == "van_nam" else None)
    nhan, _ = so_mau.chon(so_mau._kho("thanso_nhan_" + so_mau.HO[ngon_ngu.hien_tai()], None, 1), cau, nhan, W_LUAT)      # noqa: SLF001
    so_vang = next((int(x) for x in re.findall(r"(?<![0-9])[1-9](?![0-9])", cau)), None) if nhan in ("bai_hoc", "bieu_do") else None
    if nhan == "nghia_so" and so not in _SO:
        ds = [int(x) for x in re.findall(r"(?<![0-9])(?:11|22|33|[1-9])(?![0-9])", cau)]
        so, nhan = (ds[0], nhan) if ds else (None, "duong_doi")
    if nhan == "khac":
        return {**ra, "cau": _THAY.get(y, ra["cau"]), "dan": "thoi_diem" if y in _SU_VIEC and k["khi_nao"].search(s) else None}
    ra["nhan"] = nhan
    if nhan in KIEN_THUC:
        return {**ra, "kt": {"ma": KIEN_THUC[nhan]}}
    if nhan == "nghia_so":
        return {**ra, "kt": {"ma": "nghia_so", "so": so}}
    if nhan in ("hop_doi", "nguoi_khac"):
        return {**ra, "cau": "Trong tình yêu tôi thường thế nào?" if nhan == "hop_doi" else CAU["duong_doi"], "dan": nhan}
    if nhan in LA_GI and not toi and k["la_gi"].search(s):
        return {**ra, "kt": {"ma": LA_GI[nhan]}}
    if nhan in HOI_SO and (toi or (nhan == "bai_hoc" and so_vang)):
        ra.update(hoi_so=nhan, so=so_vang)
        # "我的平衡數是多少": câu hỏi con số ngắn gọn, không có chữ nào về sức chịu đựng → không kèm đoạn hỗ trợ (kho mẫu chung nghi oan)
        ra["mem"] = ra["mem"] and (bool(h.get("mem_luat")) or len(s) > 16 or bool(k["song_con"].search(s)))
    moc = hieu_ban_ngu._moc(hieu_ban_ngu._kho(ngon_ngu.hien_tai()), so_mau.tron(cau), hom_nay)      # noqa: SLF001
    t = (moc if moc and "háng" in moc else "Tháng này") if nhan == "thang" else (moc if moc and "ăm" in moc else "năm nay")
    return {**ra, "cau": CAU[nhan].format(t=t[0].upper() + t[1:] if nhan == "thang" else t)}
