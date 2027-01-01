# -*- coding: utf-8 -*-
"""HN-1 — "Hôm nay của bạn": thẻ mỗi ngày cho khâu QUAY LẠI (docs/MUC-TIEU-TANG-TRUONG.md).

Chỉ ghép: số đã tính (ngày/tháng/năm cá nhân — CALC thần số, mốc 1/1 dương lịch như trang đọc) + âm lịch và can chi
của ngày xem (CALC lịch, âm lịch Việt Nam UTC+7) + nghĩa trong KB (`thanso_chi_so_phu`, nháp AI có nhãn). Không gọi
LLM, không dự báo sự kiện. Có "ngày mai" để người dùng có lý do mở lại hôm sau.

HN-2 — "Hôm nay bạn định làm gì?": người dùng chọn ý định (mã cố định) hoặc gõ một câu; câu gõ tay chỉ dùng để
NHẬN DIỆN ý định bằng luật từ khoá (không LLM), không trả lại, không lưu. Mỗi ý định × ngày cá nhân → nhịp
(thuận / trung tính / cân nhắc), cách làm hợp nhịp, câu tự soi (KB `thanso_hom_nay`). Câu khủng hoảng → lời hỗ trợ.
Kèm ngày phổ quát, 3 câu hỏi nổi bật xoay theo ngày, và số ngày theo phái Chaldea.
"""
from __future__ import annotations

from app import ngon_ngu

import datetime as dt
import re

from app.kb.loi import L
import json
from functools import lru_cache
from pathlib import Path

from app.calc import battu, kinhdich, kinhdich_maihoa as mh, lunar, thanso, thanso_mo_rong as mr
from app.config import CALENDAR_MERIDIAN_TZ
from app.hoidap import chung
from app.kb import store, thanso_v2, trang
from app.luangiai import hoang_lich as hl_luan, thanso_chaldean

TOI_DA_Y_DINH = 3
# Từ khoá (đã bỏ dấu, khớp nguyên từ) → ý định. Thứ tự khoá = thứ tự ưu tiên khi đồng điểm.
TU_KHOA_Y_DINH: dict[str, list[str]] = {
    "gap_go": [r"gap", r"phong van", r"thuong luong", r"dam phan", r"ky hop dong", r"khach hang", r"doi tac",
               r"hen ca phe", r"gap mat", r"thuyet trinh"],
    "bat_dau": [r"bat dau", r"khoi dong", r"khai truong", r"mo ban", r"viec moi", r"du an moi", r"ra mat",
                r"lan dau"],
    "cong_viec": [r"cong viec", r"di lam", r"cho lam", r"co quan", r"cong ty", r"bao cao", r"deadline", r"hop",
                  r"sep", r"du an", r"nop ho so", r"ke hoach"],
    "hoc_tap": [r"hoc", r"on thi", r"di thi", r"ky thi", r"thi cu", r"kiem tra", r"doc sach", r"khoa hoc", r"bai tap", r"luan van"],
    "tinh_cam": [r"hen ho", r"nguoi yeu", r"nguoi thuong", r"crush", r"to tinh", r"ban trai", r"ban gai",
                 r"vo", r"chong", r"lam lanh", r"cai nhau"],
    "gia_dinh": [r"gia dinh", r"bo me", r"cha me", r"ong ba", r"con cai", r"dua con", r"don con", r"viec nha",
                 r"ve que", r"nha noi", r"nha ngoai", r"me con"],
    "chi_tieu": [r"mua sam", r"mua do", r"mua nha", r"mua xe", r"di cho", r"chi tieu", r"tra no", r"tien nha", r"ngan sach", r"tiet kiem", r"thanh toan"],
    "van_dong": [r"tap gym", r"gym", r"chay bo", r"tap the duc", r"yoga", r"boi", r"da bong", r"dap xe",
                 r"van dong", r"tap luyen", r"leo nui"],
    "di_chuyen": [r"di xa", r"du lich", r"cong tac", r"chuyen nha", r"bay ra", r"bay vao", r"ra san bay", r"len duong",
                  r"di da lat", r"da lat", r"di choi xa", r"ve que"],
    "nghi_ngoi": [r"nghi phep", r"nghi ngoi", r"duoc nghi", r"ngu bu", r"thu gian", r"o nha", r"cham soc ban than", r"spa", r"xem phim"],
    "sang_tao": [r"viet", r"ve tranh", r"thiet ke", r"quay video", r"lam noi dung", r"chup anh", r"sang tac",
                 r"y tuong", r"lam nhac"],
}

# HN-4 — nhóm việc người Việt hay định làm mà CHƯA có ý định tương ứng. Câu gõ không nhận ra → chỉ trả MÃ nhóm khớp
# (hoặc "khac"), để đếm nhu cầu (skill do-y-dinh). Không trả, không lưu câu. Từ khoá không trùng TU_KHOA_Y_DINH.
NHOM_CHUA_HO_TRO: dict[str, list[str]] = {
    "kham_benh": [r"kham benh", r"benh vien", r"di kham", r"nha khoa", r"kham rang", r"tiem phong", r"xet nghiem"],
    "le_bai": [r"le chua", r"di chua", r"di le", r"cung bai", r"cau an", r"dang huong", r"ngay ram", r"mung mot"],
    "cuoi_hoi": [r"dam cuoi", r"dam hoi", r"an hoi", r"dam ngo", r"cuoi vo", r"cuoi chong", r"cuoi xin"],
    "tang_le": [r"dam ma", r"dam tang", r"di vieng", r"dam gio", r"an gio", r"tao mo", r"boc mo"],
    "lam_dep": [r"cat toc", r"lam toc", r"nhuom toc", r"lam mong", r"trang diem", r"tham my"],
    "nha_cua": [r"sua nha", r"xay nha", r"dong tho", r"nhap trach", r"don nha", r"don dep", r"son nha"],
    "dau_tu": [r"dau tu", r"chung khoan", r"co phieu", r"mua vang", r"crypto", r"bat dong san"],
    "ban_hang": [r"ban hang", r"chot don", r"livestream", r"giao hang", r"nhap hang"],
    "viec_lam": [r"xin viec", r"nghi viec", r"thoi viec", r"tim viec", r"nhay viec", r"tang luong"],
    "an_uong": [r"nau an", r"nau com", r"an tiec", r"lien hoan", r"an kieng"],
}


def nhom_chua_ho_tro(cau: str) -> list[str]:
    """Câu gõ không khớp ý định nào → mã nhóm chưa hỗ trợ (tối đa 3) hoặc ["khac"]."""
    t = chung.chuan_hoa(cau)
    co = [m for m, kw in NHOM_CHUA_HO_TRO.items() if chung.dem(t, kw) > 0]
    return co[:3] or ["khac"]


def _ngay(so: int) -> dict:
    return {"so": so, "nghia": thanso_v2.nghia_phu("ngay_ca_nhan", so),
            "tu_soi": thanso_v2.nghia_phu("ngay_ca_nhan_tu_soi", so)}


def nhan_dien_y_dinh(cau: str) -> list[str]:
    """Câu gõ tay → các mã ý định khớp từ khoá, nhiều từ khớp xếp trước (tối đa 3). Không khớp → []."""
    t = chung.chuan_hoa(cau)
    ma = list(TU_KHOA_Y_DINH)
    diem = {m: chung.dem(t, kw) for m, kw in TU_KHOA_Y_DINH.items()}
    co = [m for m in ma if diem[m] > 0]
    return sorted(co, key=lambda m: (-diem[m], ma.index(m)))[:TOI_DA_Y_DINH]


def _y_dinh(so_ngay: int, cac_ma: list[str]) -> list[dict]:
    ds = thanso_v2.y_dinh_hom_nay()
    kq: list[dict] = []
    for ma in cac_ma:
        if ma not in ds or any(x["ma"] == ma for x in kq):
            continue
        m = thanso_v2.y_dinh_theo_ngay(so_ngay, ma)
        if m:
            kq.append({"ma": ma, "ten": ds[ma]["ten"], "bieu_tuong": ds[ma]["bieu_tuong"], **m})
        if len(kq) == TOI_DA_Y_DINH:
            break
    return kq


# HL-2: ý định trong ngày ↔ việc trong sách lịch (chỉ những cặp khớp nghĩa rõ).
from app.luangiai.nen_lam import Y_DINH_VIEC  # noqa: E402 — một nguồn với khối "Nên làm"


def _hoang_lich(ngay_xem: dt.date, ngay: int, thang: int, nam: int, cac_y_dinh: list[str]) -> dict:
    h = hl_luan.ngay_xem(ngay_xem, nam, thang, ngay)
    viec = []
    for ma in dict.fromkeys(Y_DINH_VIEC[x] for x in cac_y_dinh if x in Y_DINH_VIEC):
        v = hl_luan.ngay_xem(ngay_xem, nam, thang, ngay, viec=ma)["viec"]
        viec.append({k: v[k] for k in ("ma_viec", "ten", "danh_gia", "ly_do", "ngay_tot_gan")})
    return {
        "truc": h["truc"]["ten"], "truc_y": h["truc"]["y"], "than": h["than"]["ten"], "hoang_dao": h["hoang_dao"],
        "gio_hoang_dao": [{"chi": g["chi"], "khung": g["khung"], "than": g["than"]} for g in h["gio_hoang_dao"]],
        "gio": h["gio"],
        "xung_tuoi": h["xung_tuoi"]["ten"],
        "tuoi": {"can_chi": h["tuoi"]["can_chi"], "quan_he": h["tuoi"]["quan_he"]} if h["tuoi"] else None,
        "nghi": [x["ten"] for x in h["nghi"][:6]], "ky": [x["ten"] for x in h["ky"][:4]],
        "ky_dan_gian": [x["ten"] for x in h["ky_dan_gian"]],
        "ngay_tot_gan": h["ngay_tot_gan"], "viec": viec,
    }


def _goi_que(m: dict, cach_khoi: str) -> dict:
    """Gói quẻ Mai Hoa (kết quả `kinhdich_maihoa.*`) + nghĩa nôm na từ KB `kinhdich_kb.que` — dùng chung cho quẻ đầu ngày
    và quẻ ngày riêng; web chỉ hiển thị."""
    q = kinhdich.khoi_que(m["gia_tri_hao"])
    so = q["quai_ban"]["so_king_wen"]
    kv = _kb_que().get(str(so), {})
    bien = q["quai_bien"]
    if kv.get("ten"):
        from app import ngon_ngu  # noqa: PLC0415
        if ngon_ngu.la_viet():
            duong = f"/kinh-dich/que/que-{so}-{trang._slug(kv['ten'])}"
        else:
            from app.kb import slug_en  # noqa: PLC0415
            duong = f"/kinh-dich/que/{slug_en.tinh('que', so)}"
    else:
        duong = None
    return {"so": so, "ten": q["quai_ban"]["ten"], "thuong": m["thuong"], "ha": m["ha"], "hao_dong": m["hao_dong"],
            "bien": ({"so": bien["so_king_wen"], "ten": bien["ten"]} if bien else None),
            "y_chinh": kv.get("y_chinh"), "loi_khuyen": kv.get("loi_khuyen"), "cau_tu_soi": kv.get("cau_tu_soi"),
            "duong": duong,
            "gia_tri_hao_1_den_6": list(m["gia_tri_hao"]), "cach_khoi": cach_khoi}


def _que_ngay(ngay_xem: dt.date) -> dict:
    """Quẻ Mai Hoa đầu ngày: khởi theo năm–tháng–ngày âm (lịch Việt) và giờ Tý — mọi người cùng một quẻ trong ngày."""
    ad, am, ay, _ = lunar.solar_to_lunar(ngay_xem.day, ngay_xem.month, ngay_xem.year, CALENDAR_MERIDIAN_TZ)
    m = mh.khoi_que_thoi_gian(lunar.can_chi_nam(ay)[1], am, ad, "Tý")
    from app.kb.loi import L  # noqa: PLC0415
    return _goi_que(m, L("kd.qr.cach_khoi_ngay", "Mai Hoa Dịch Số: năm + tháng + ngày âm lịch → quẻ trên; cộng giờ Tý → quẻ dưới và hào động."))


def que_rieng(so_tren: int, so_duoi: int, thoi_diem: dt.datetime) -> dict:
    """KD-2c (P8) — "Quẻ ngày của bạn": Mai Hoa theo HAI SỐ người dùng tự chọn (số đầu hiện lên trong đầu, số nhà, số
    đếm được…) + chi giờ lúc khởi (giờ Việt Nam). Tất định: cùng hai số, cùng giờ → cùng quẻ. Không dùng ngày sinh —
    không có công thức "số từ hồ sơ" tự chế; Mai Hoa cổ điển: tâm động thì số động."""
    cg = mh.chi_gio(thoi_diem.hour)
    m = mh.khoi_que_tu_so(int(so_tren), int(so_duoi), cg)
    from app.kb.loi import L  # noqa: PLC0415
    from app.kb import ten as _tn  # noqa: PLC0415
    kq = _goi_que(m, L("kd.qr.cach_khoi", "Mai Hoa theo số: số {a} → quẻ trên, số {b} → quẻ dưới; cộng số giờ {gio} → hào động.",
                       a=so_tren, b=so_duoi, gio=_tn.ten("chi", cg)))
    kq["dau_vao"] = {"so": [int(so_tren), int(so_duoi)], "chi_gio": cg, "thoi_diem": thoi_diem.isoformat(timespec="seconds")}
    return kq


def _kb_battu() -> dict:
    """KB Bát tự qua `nap.doc` (bản phủ theo ngôn ngữ, EN-ALL GĐ 7) — tiếng Việt y như đọc thẳng tệp."""
    from app.kb import nap  # noqa: PLC0415
    return nap.doc("battu_kb.json")


def _nhip_bat_tu(ngay: int, thang: int, nam: int, ngay_xem: dt.date) -> dict:
    """Lưu nhật Bát tự: can ngày xem so với nhật chủ (can của ngày sinh, giờ Tý theo SWITCH_AT_0000 nên không cần
    giờ sinh) → thập thần của ngày. Nghĩa + câu tự soi từ KB `battu_kb.thap_than`."""
    nhat_chu = lunar.can_chi_ngay(dt.date(nam, thang, ngay))[0]
    can, chi = lunar.can_chi_ngay(ngay_xem)
    tt = battu.thap_than(nhat_chu, can)
    m = _kb_battu()["thap_than"].get(tt, {})
    if ngon_ngu.la_viet():
        return {"nhat_chu": nhat_chu, "can_chi_ngay": f"{can} {chi}", "thap_than": tt, "nhom": m.get("nhom"),
                "y_nghia": m.get("y_nghia"), "tinh_cach": m.get("tinh_cach"), "cau_tu_soi": m.get("cau_tu_soi"),
                "cach_tinh": f"Can ngày hôm nay ({can}) so với nhật chủ {nhat_chu} của bạn (can ngày sinh) theo ngũ hành và âm dương."}
    # EN-ALL GĐ 7: `nhat_chu`, `thap_than` giữ MÃ (tên hiển thị qua `ten_hien`); chữ còn lại theo ngôn ngữ.
    from app.kb import ten as _tn  # noqa: PLC0415
    from app.luangiai import lich_hien  # noqa: PLC0415
    return {"nhat_chu": nhat_chu, "can_chi_ngay": lich_hien.can_chi(f"{can} {chi}"), "thap_than": tt,
            "nhom": _tn.ten("nhom_thap_than", m["nhom"]) if m.get("nhom") else m.get("nhom"),
            "y_nghia": m.get("y_nghia"), "tinh_cach": m.get("tinh_cach"), "cau_tu_soi": m.get("cau_tu_soi"),
            "cach_tinh": L("nhip.bat_tu.cach_tinh", "", can=_tn.ten("can", can), nhat_chu=_tn.ten("can", nhat_chu))}


def _kb_que() -> dict:
    """64 quẻ của KB Kinh Dịch — đọc qua `nap.doc` (bản phủ theo ngôn ngữ, EN-ALL GĐ 6)."""
    from app.kb import nap  # noqa: PLC0415
    return nap.doc("kinhdich_kb.json")["que"]


def _cau_hoi_noi_bat(so_ngay: int, ngay_xem: dt.date) -> list[str]:
    kho = thanso_v2.cau_hoi_noi_bat(so_ngay)
    if not kho:
        return []
    lech = ngay_xem.toordinal() % len(kho)       # xoay theo ngày — cùng số ngày cá nhân vẫn đổi câu
    return [kho[(lech + i) % len(kho)] for i in range(min(3, len(kho)))]


def _cau_hoi_them(so_ngay: int, ngay_xem: dt.date) -> str | None:
    """Câu thứ tư của kho câu hỏi nổi bật (trang chỉ hiện ba) — cho "Lá bài đầu ngày", không trùng ba câu đang hiện."""
    kho = thanso_v2.cau_hoi_noi_bat(so_ngay)
    if len(kho) <= 3:
        return None
    return kho[(ngay_xem.toordinal() % len(kho) + 3) % len(kho)]


def _viec_nho(so_ngay: int, ngay: int, thang: int, nam: int, ngay_xem: dt.date) -> dict | None:
    """Một "việc nhỏ nên thử" cho Lá bài đầu ngày: cách làm của MỘT ý định trong KB theo số ngày cá nhân, chọn tất định
    theo (ngày sinh, ngày xem) — không phụ thuộc ý định người dùng chọn, để lá đã lật không đổi trong ngày."""
    ds = thanso_v2.y_dinh_hom_nay()
    ma = list(ds)
    if not ma:
        return None
    i = (ngay_xem.toordinal() + ngay * 31 + thang * 12 + nam) % len(ma)
    for k in range(len(ma)):
        m = ma[(i + k) % len(ma)]
        nd = thanso_v2.y_dinh_theo_ngay(so_ngay, m)
        if nd and nd.get("cach_lam"):
            return {"ma": m, "ten": ds[m]["ten"], "nhan": nd.get("nhan"), "cach_lam": nd["cach_lam"], "tu_soi": nd.get("tu_soi")}
    return None


_LICH_MA = {
    "Theo lịch, hôm nay là ngày tốt, hợp mở việc đã chuẩn bị": "nhip.tom_lai.lich.tot_truc",
    "Theo lịch, hôm nay là ngày tốt nhưng việc lớn nên chọn giờ đẹp; việc thường cứ làm": "nhip.tom_lai.lich.tot",
    "Theo lịch, hôm nay là ngày thường, hợp việc vừa sức": "nhip.tom_lai.lich.thuong_truc",
    "Theo lịch, hôm nay là ngày thường, hợp việc quen tay hơn mở việc lớn": "nhip.tom_lai.lich.thuong",
}


def _tom_lai(so_ngay: int, nghia_thang: dict, hl: dict) -> str:
    """EN-2 (P2-15): MỘT câu ghép ngày cá nhân + chủ đề tháng + lịch (hoàng/hắc đạo, trực) — chỉ dữ kiện đã tính."""
    nghia = (thanso_v2.nghia_phu("ngay_ca_nhan", so_ngay) or "")
    nghia = nghia.split(": ", 1)[1] if ": " in nghia else nghia
    nghia = nghia.rstrip(".")
    from app.luangiai.hoang_lich import KB as _HL, TRUC_TOT  # noqa: PLC0415
    tot = any(_HL["truc"].get(m, {}).get("ten") == hl["truc"] for m in TRUC_TOT)
    # Review EN-2 (#11): hai câu ngắn thay một câu nối dài; tên trực (thuật ngữ lịch) bỏ — chỉ còn nghĩa của nó.
    if hl.get("hoang_dao") and tot:
        lich = "Theo lịch, hôm nay là ngày tốt, hợp mở việc đã chuẩn bị"
    elif hl.get("hoang_dao"):
        lich = "Theo lịch, hôm nay là ngày tốt nhưng việc lớn nên chọn giờ đẹp; việc thường cứ làm"
    elif tot:
        lich = "Theo lịch, hôm nay là ngày thường, hợp việc vừa sức"
    else:
        lich = "Theo lịch, hôm nay là ngày thường, hợp việc quen tay hơn mở việc lớn"
    thang = (nghia_thang.get("chu_de") or "").lower()
    if ngon_ngu.la_viet():
        return (f"Hôm nay là ngày cá nhân {so_ngay} của bạn — {nghia[:1].lower() + nghia[1:]}"
                + (f", trong {thang} của bạn" if thang else "") + f". {lich}.")
    # EN-ALL GĐ 7: cùng ba mảnh, mẫu câu theo ngôn ngữ ("A month for starting" → "within your month for starting").
    lich = L(_LICH_MA[lich], lich)
    thang = re.sub(r"^(a|an|the) ", "", thang)
    return (L("nhip.tom_lai.dau", "", so=so_ngay, nghia=nghia[:1].lower() + nghia[1:])
            + (L("nhip.tom_lai.thang", "", thang=thang) if thang else "") + f". {lich}.")


def the_hom_nay(ngay: int, thang: int, nam: int, ngay_xem: dt.date,
                y_dinh: list[str] | None = None, du_dinh: str | None = None, khai: dict | None = None) -> dict:
    y, m, d = ngay_xem.year, ngay_xem.month, ngay_xem.day
    so_ngay = mr.ngay_ca_nhan(ngay, thang, y, m, d)
    so_thang = mr.thang_ca_nhan(ngay, thang, y, m)
    so_nam = int(thanso.nam_ca_nhan(ngay, thang, y, "duong_lich"))
    nghia_thang = thanso_v2.nghia_phu("thang_ca_nhan", so_thang) or {}
    nghia_nam = store.nghia_nam_ca_nhan(so_nam) or {}

    ad, am, ay, nhuan = lunar.solar_to_lunar(d, m, y, CALENDAR_MERIDIAN_TZ)
    mai = ngay_xem + dt.timedelta(days=1)
    so_mai = mr.ngay_ca_nhan(ngay, thang, mai.year, mai.month, mai.day)
    meta = thanso_v2.meta_phu()

    ho_tro = None
    nhan_dien: list[str] = []
    nhan_ra: bool | None = None          # None = không gõ câu (hoặc câu khủng hoảng — không đo)
    nhom_moi: list[str] = []
    if du_dinh and du_dinh.strip():
        loai = chung.dac_biet(chung.chuan_hoa(du_dinh), du_dinh)
        if loai == "an_toan":
            ho_tro = chung.mau_an_toan(du_dinh, thanso_v2.mau("an_toan"))   # hành vi đã xảy ra → cấp cứu đứng đầu
        elif loai is None:
            nhan_dien = nhan_dien_y_dinh(du_dinh)
            nhan_ra = bool(nhan_dien)
            nhom_moi = [] if nhan_ra else nhom_chua_ho_tro(du_dinh)
    cac_y_dinh = [] if ho_tro else _y_dinh(so_ngay, list(y_dinh or []) + nhan_dien)
    so_pq = mr.ngay_pho_quat(y, m, d)
    hl = _hoang_lich(ngay_xem, ngay, thang, nam, [x["ma"] for x in cac_y_dinh] or list(y_dinh or []))
    tom_lai = _tom_lai(so_ngay, nghia_thang, hl)
    from app.luangiai import lich_hien  # noqa: PLC0415
    hl = lich_hien.hoang_lich_hom_nay(hl)          # EN-ALL GĐ 7: chữ lịch theo ngôn ngữ SAU khi đã quyết bằng tên Việt
    viec_nho = _viec_nho(so_ngay, ngay, thang, nam, ngay_xem)
    cau_hoi_them = _cau_hoi_them(so_ngay, ngay_xem)
    que = _que_ngay(ngay_xem)
    from app.luangiai import ba_la_ngay, nen_lam, thac_mac  # noqa: PLC0415
    return {
        "tom_lai": tom_lai,
        # BT-UI: "Ba lá của ngày" (Tarot riêng · Con số · Thời khắc) — chỉ ghép dữ liệu đã tính, không đổi theo ý định.
        "ba_la": ba_la_ngay.lap(ngay, thang, nam, ngay_xem, ngay_ca_nhan=_ngay(so_ngay), viec_nho=viec_nho,
                                cau_hoi_them=cau_hoi_them, hoang_lich=hl, que_ngay=que, tom_lai=tom_lai),
        "ngay_xem": ngay_xem.isoformat(),
        "am_lich": {
            "ngay": ad, "thang": am, "nam": ay, "nhuan": bool(nhuan),
            "can_chi_ngay": lich_hien.can_chi(" ".join(lunar.can_chi_ngay(ngay_xem))),
            "can_chi_thang": lich_hien.can_chi(" ".join(lunar.can_chi_thang(am, ay))),
            "can_chi_nam": lich_hien.can_chi(" ".join(lunar.can_chi_nam(ay))),
        },
        "ngay_ca_nhan": _ngay(so_ngay),
        "thang_ca_nhan": {"so": so_thang, "thang": m, "chu_de": nghia_thang.get("chu_de"),
                          "nen": nghia_thang.get("nen"), "tranh": nghia_thang.get("tranh")},
        "nam_ca_nhan": {"so": so_nam, "nam": y, "chu_de": nghia_nam.get("chu_de"),
                        "nen": nghia_nam.get("nen"), "tranh": nghia_nam.get("tranh")},
        "ngay_mai": {"ngay": mai.isoformat(), **_ngay(so_mai)},
        "y_dinh_hom_nay": cac_y_dinh,
        "y_dinh_nhan_dien": nhan_dien,
        "nhan_ra": nhan_ra, "nhom_chua_ho_tro": nhom_moi,
        "ho_tro": ho_tro,
        "danh_sach_y_dinh": thanso_v2.y_dinh_hom_nay(),
        "cau_hoi_noi_bat": _cau_hoi_noi_bat(so_ngay, ngay_xem),
        # Trục 2 UX: nguyên liệu Lá bài đầu ngày — chuỗi KB có sẵn mà trang chưa in (không lặp thẻ phía trên).
        "cau_hoi_them": cau_hoi_them,
        "viec_nho": viec_nho,
        # HN-HOI: câu gõ là một câu hỏi → lối tới nơi có lời giải (sổ ý định chung); câu đặc biệt không có lối.
        "loi_giai": None if ho_tro else thac_mac.loi_giai(du_dinh, nen_lam._tuoi_tron(ngay, thang, nam, ngay_xem)),
        # HN-NL: "Hôm nay nên làm, nên cân nhắc" — ghép nhịp ý định × ngày cá nhân + việc lớn theo lịch + tuổi.
        "nen_lam": None if ho_tro else nen_lam.lap(ngay, thang, nam, ngay_xem, so_ngay,
                                                   [x["ma"] for x in cac_y_dinh], khai),
        "ngay_pho_quat": {"so": so_pq, "nghia": thanso_v2.ngay_pho_quat(so_pq)},
        "chaldea": thanso_chaldean.ngay_chaldea(ngay, d),
        "hoang_lich": hl,
        "que_ngay": que,
        "nhip_bat_tu": _nhip_bat_tu(ngay, thang, nam, ngay_xem),
        "nguon": meta["nguon"], "source_id": meta["source_id"], "school_id": meta["school_id"],
        "trang_thai": meta["trang_thai"],
        "luu_y": L("nhip.luu_y", "Nhịp theo thần số học để tự soi — gợi chủ đề, không dự báo việc sẽ xảy ra."),
    }
