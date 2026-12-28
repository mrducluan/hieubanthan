# -*- coding: utf-8 -*-
"""MT-ĐS B2 — hỏi đáp mượn chương báo cáo đời sống (`luangiai.tuvi_doi_song` / `battu_doi_song`, RULES tất định).

Một câu hỏi về một mảng đời → mục `doi_song`: mức của mảng (Thuận lợi / Cân bằng / Cần lưu ý), tóm tắt chương và
≤ 2 hộp (điểm sáng + nên để ý, mỗi hộp kèm việc nên làm). Kiểu "có bị … không" (`lo_so`) mở bằng mức của MẢNG SỐNG
HẰNG NGÀY, không bao giờ là mức của nỗi sợ (MT-ĐS mục 2.2); hộp "nên để ý" đứng trước. Không điểm số, không câu mới —
mọi chữ lấy từ chương đã dựng (cùng KB, cùng mã kiểm chứng `ma_mau`).
"""
from __future__ import annotations

import re

from app.kb.loi import tach_cau as _tach
from app.kb.loi import L

NHAN_MUC = {"thuan": "thuận lợi", "can_bang": "cân bằng", "can_chu_dong": "cần lưu ý"}
TEN_MANG = {"tong_quan": "con người bạn", "su_nghiep": "công việc", "tien_bac": "tiền bạc", "tinh_cam": "tình cảm",
            "gia_dinh": "gia đình", "suc_khoe": "sức khoẻ và năng lượng", "quan_he": "quan hệ bên ngoài",
            "nha_cua": "nhà cửa", "hoc_tap": "học và nghĩ", "ngu_hanh": "năng lượng", "cuoc_doi": "các giai đoạn cuộc đời",
            "nam_nay": "năm nay", "duong_bay": "liên hệ giữa các mảng"}
# Tử vi: cung hỏi → chương; Bát tự: chủ đề → chương.
CUNG_CHUONG = {"Mệnh": "tong_quan", "Phúc Đức": "tong_quan", "Quan Lộc": "su_nghiep", "Tài Bạch": "tien_bac",
               "Điền Trạch": "nha_cua", "Phu Thê": "tinh_cam", "Tử Nữ": "gia_dinh", "Phụ Mẫu": "gia_dinh",
               "Huynh Đệ": "gia_dinh", "Tật Ách": "suc_khoe", "Nô Bộc": "quan_he", "Thiên Di": "quan_he"}
CHU_DE_CHUONG = {"tinh_cach": "tong_quan", "ngu_hanh": "ngu_hanh", "nghe_tien": "su_nghiep", "hon_nhan": "tinh_cam",
                 "gia_dinh": "gia_dinh", "con_cai": "gia_dinh", "loi_song": "suc_khoe", "hoc_hanh": "hoc_tap",
                 "quan_he": "quan_he", "phap_ly": "quan_he", "an_toan": "quan_he", "di_xa": "quan_he",
                 "hau_van": "cuoc_doi", "than_sat": None, "xung_hop": None, "cach_cuc": None, "tru": "gia_dinh",
                 "thap_than": None}
_TOI_DA_HOP = 2


def ten_mang(chuong: str) -> str:
    """Tên mảng đời theo ngôn ngữ lượt gọi (bản Việt = `TEN_MANG`)."""
    return {
        "tong_quan": L("hoi.mang.tong_quan", "con người bạn"), "su_nghiep": L("hoi.mang.su_nghiep", "công việc"),
        "tien_bac": L("hoi.mang.tien_bac", "tiền bạc"), "tinh_cam": L("hoi.mang.tinh_cam", "tình cảm"),
        "gia_dinh": L("hoi.mang.gia_dinh", "gia đình"), "suc_khoe": L("hoi.mang.suc_khoe", "sức khoẻ và năng lượng"),
        "quan_he": L("hoi.mang.quan_he", "quan hệ bên ngoài"), "nha_cua": L("hoi.mang.nha_cua", "nhà cửa"),
        "hoc_tap": L("hoi.mang.hoc_tap", "học và nghĩ"), "ngu_hanh": L("hoi.mang.ngu_hanh", "năng lượng"),
        "cuoc_doi": L("hoi.mang.cuoc_doi", "các giai đoạn cuộc đời"), "nam_nay": L("hoi.mang.nam_nay", "năm nay"),
        "duong_bay": L("hoi.mang.duong_bay", "liên hệ giữa các mảng"),
    }.get(chuong, chuong)


def nhan_muc(muc: str | None) -> str:
    """Nhãn mức (chữ thường) theo ngôn ngữ lượt gọi (bản Việt = `NHAN_MUC`)."""
    return {"thuan": L("hoi.muc.thuan", "thuận lợi"), "can_bang": L("hoi.muc.can_bang", "cân bằng"),
            "can_chu_dong": L("hoi.muc.can_chu_dong", "cần lưu ý")}.get(muc or "", "")


def _chon_hop(hop: list[dict], lo_so: bool, lech=None) -> list[dict]:
    """Một hộp "nên để ý" (luu_y) + một hộp điểm sáng (diem_manh / cot_loi); `lo_so` → lưu ý đứng trước. Ưu tiên hộp
    được đánh dấu cốt lõi (`tham_chieu`). HC-2d: `lech(hộp)` đúng (hộp nói về hoàn cảnh khác điều người dùng tự khai) →
    không chọn hộp ấy."""
    if lech is not None:
        hop = [h for h in hop if not lech(h)]

    def _uu_tien(ds):
        return sorted(ds, key=lambda h: 0 if h.get("tham_chieu") == "cot_loi" else 1)
    luu_y = _uu_tien([h for h in hop if h.get("loai") in ("luu_y", "thoi_diem") and h.get("noi_dung")])[:1]
    manh = _uu_tien([h for h in hop if h.get("loai") in ("diem_manh", "cot_loi", "loi_khuyen") and h.get("noi_dung")])[:1]
    ra = luu_y + manh if lo_so else manh + luu_y
    return ra[:_TOI_DA_HOP]


def muc_doi_song(bc: dict | None, chuong: str | None, lo_so: bool = False, khai: dict | None = None,
                 tuoi: int | None = None) -> dict | None:
    """→ mục `doi_song` từ báo cáo `bc` (kết quả `lap()` của mô-đun đời sống) cho chương `chuong`; None khi không có.
    HC-2d: `khai` (điều người dùng tự khai) chỉ dùng để BỎ hộp nói về hoàn cảnh khác — không thêm chữ theo điều khai
    (gói bằng chứng là nguồn gửi AI; lời theo hoàn cảnh chèn sau bước AI)."""
    if not bc or not chuong:
        return None
    c = next((x for x in bc.get("chuong", []) if x.get("ma") == chuong), None)
    if not c or not (c.get("tom_tat") or c.get("hop")):
        return None
    lech = None
    if khai:
        from app.luangiai import hoan_canh as hc  # noqa: PLC0415
        lech = (lambda h: hc.lech_hop(h, chuong, khai, tuoi))  # noqa: E731
    hop = _chon_hop(c.get("hop") or [], lo_so, lech)
    if chuong == "suc_khoe":
        # SK-1 (2026-11-04): câu hỏi sức khoẻ luôn nhận thêm hộp "Năm nên chú ý sức khoẻ hơn" của chương (cùng hàm báo
        # cáo dùng — một bộ tính), để lời đáp nêu được năm nên đi khám.
        from app.luangiai.suc_khoe_nam import tieu_de_hop  # noqa: PLC0415
        nam = next((h for h in c.get("hop") or [] if h.get("tieu_de") == tieu_de_hop()), None)
        if nam and nam not in hop:
            hop = [*hop, nam]
    gon = [{k: h[k] for k in ("loai", "tieu_de", "noi_dung", "huong_xu_ly", "loi_khuyen", "ma_mau", "can_cu") if h.get(k)}
           for h in hop]
    return {"loai": "doi_song", "chuong": chuong, "ten_mang": ten_mang(chuong), "muc": c.get("muc"),
            "nhan_muc": nhan_muc(c.get("muc")), "tom_tat": c.get("tom_tat") or "", "hop": gon,
            "lo_so": lo_so, "can_cu_ds": [x for h in gon for x in h.get("can_cu", [])],
            "source_id": bc.get("source_id"), "school_id": bc.get("school_id")}


def _chuan(c: str) -> str:
    return " ".join(re.sub(r"[^\wÀ-ỹ ]", " ", c).lower().split())


def _cau(van: str) -> list[str]:
    return [c.strip() for c in _tach(van or "") if c.strip()]


def doan_doi_song(m: dict, da_noi: str = "", khoa: tuple | None = None) -> str:
    """Lời đời thường của mục: mức mảng (khi có) → tóm tắt → hộp.

    `da_noi` = phần câu trả lời đã có phía trên (lời KB của cung/sao/thập thần). Hộp mượn từ chương đời sống cùng nguồn
    KB nên hay lặp nguyên câu (HD-CS rà lại 2026-10-29): câu nào đã nói thì bỏ; tiêu đề hộp đã nói thì chỉ giữ việc nên làm.

    EN-ALL: `khoa` (lượt "bản Việt quyết") — có câu mức không, hộp nào bỏ, hộp nào chỉ giữ phần chưa nói: theo bản Việt;
    câu trùng trong từng hộp so trên chữ của chính ngôn ngữ."""
    if khoa is not None:
        from app.luangiai.doi_song_khuon import quyet as q  # noqa: PLC0415
    else:
        def q(_k, v):
            return v
    phan = []
    truoc = _chuan(da_noi)
    da = {_chuan(c) for c in _cau(da_noi)}

    def moi(c: str) -> bool:
        k = _chuan(c)
        return not k or (k not in da and (len(k.split()) < 8 or k not in truoc))

    # Chương gộp nhiều cung (Tiền bạc = Tài Bạch + Điền Trạch) đã nêu mức từng phần trong tóm tắt → không thêm câu mức chung
    # (tránh "đang ở mức thuận lợi" rồi "tiền bạc ở mức cân bằng").
    if q((khoa, "muc"), bool(m.get("nhan_muc") and "ở mức" not in (m.get("tom_tat") or ""))):
        phan.append(L("hoi.ds.muc", "Mảng {mang} của bạn đang ở mức {muc}.", mang=m["ten_mang"], muc=m["nhan_muc"]))
    if m.get("tom_tat"):
        phan.append(m["tom_tat"])
    for i, h in enumerate(m.get("hop", [])):
        nhan = (L("hoi.ds.nen_de_y", "Nên để ý") if h["loai"] in ("luu_y", "thoi_diem")
                else L("hoi.ds.diem_sang", "Điểm sáng"))
        viec = h.get("huong_xu_ly") or h.get("loi_khuyen")
        if viec and viec in h["noi_dung"]:
            viec = None
        viec = " ".join(c for c in _cau(viec or "") if moi(c)) or None
        than = " ".join(c for c in _cau(h["noi_dung"]) if moi(c))
        if q((khoa, "bo", i), not than and not viec):
            continue
        td = _chuan(h["tieu_de"])
        if q((khoa, "da_noi", i), len(td.split()) >= 5 and td in truoc):   # ý chính đã nói phía trên → chỉ giữ phần chưa nói
            if not than and not viec:
                viec = h.get("huong_xu_ly") or h.get("loi_khuyen") or None
                if not viec:
                    continue
            s = (L("hoi.ds.than", "{nhan}: {than}", nhan=nhan, than=than) if than
                 else L("hoi.ds.chi_viec", "{nhan} — việc nên làm: {viec}", nhan=nhan, viec=viec))
            if than and viec:
                s += L("hoi.ds.viec", " Việc nên làm: {viec}", viec=viec)
            phan.append(s)
            continue
        s = L("hoi.ds.hop", "{nhan} — {td}", nhan=nhan, td=h["tieu_de"]) + (f": {than}" if than else ".")
        if viec:
            s += L("hoi.ds.viec", " Việc nên làm: {viec}", viec=viec)
        phan.append(s)
    return " ".join(phan)


def chen_hoan_canh(van: str, goi: dict, chan: tuple[str, ...], sinh: dict | None, ngay_sinh, ngay_xem, dac_biet: bool,
                   truoc=None) -> str:
    """HC-2d: chèn câu hướng dẫn đọc của mảng (`khung`, sau đoạn trả lời đầu) và MỘT câu "Với bạn lúc này" (lời theo điều người dùng tự khai, KB `hoan_canh_kb`) cho mảng của mục
    `doi_song` — SAU bước AI (không vào gói bằng chứng), ngay sau phần trả lời chính: trước đoạn sách xưa, "Một cách đọc
    thêm" (`truoc(đoạn)`) và phần chân. Không khai / câu đặc biệt / không có mục đời sống → câu trả lời như cũ."""
    if dac_biet or not van or not sinh or not sinh.get("_khai"):
        return van
    from app.hoidap import sach_ghi_hoi as sgh  # noqa: PLC0415
    from app.luangiai import hoan_canh as hc  # noqa: PLC0415
    k = hc.khai(sinh["_khai"], hc.tuoi_tron(ngay_sinh, ngay_xem))
    m = next((x for x in goi.get("muc", []) if x.get("loai") == "doi_song"), None)
    if not m:
        return van
    cau = hc.dong_hoi(m.get("chuong"), m.get("muc"), ngay_sinh, ngay_xem, k)
    khung = hc.khung_hoi(m.get("chuong"), k)
    p = van.split("\n\n")
    if cau:
        i = next((j for j, x in enumerate(p) if j > 0 and (x == sgh.TIEU_DE or any(re.match(c, x) for c in chan)
                                                            or (truoc and truoc(x)))), len(p))
        p = p[:i] + [cau] + p[i:]
    if khung and khung not in van:                     # câu hướng dẫn đọc ngay sau đoạn trả lời đầu
        p = p[:1] + [khung] + p[1:]
    return "\n\n".join(p)
