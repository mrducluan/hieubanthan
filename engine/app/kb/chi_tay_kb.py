# -*- coding: utf-8 -*-
"""Tầng KB — Chỉ tay theo Thần Tướng Toàn Biên quyển 10 (bảy mươi hai hình vân tay khắc gỗ) + đồ hình tám cung bàn tay.

Chỉ TRA `chi_tay_kb.json` (git là nguồn) và GHÉP lời theo khuôn SX-C (`sach_ghi.loi`): A nói nguyên ý, B "nên chú ý" + việc,
C "Sách xưa có nhắc… Hàm ý theo ghi chép xưa…" (không phiên âm). Không sinh nghĩa, không đoán gì từ ảnh: người dùng tự soi bàn
tay của mình rồi chọn hình vân giống tay mình. Ảnh do web tự phục vụ (`/anh/chi-tay/van/<ma>.webp`, `/anh/do-hinh/<tep>`).
CT-2: ghép kết quả đo bàn tay (CALC `calc/chi_tay_do.py`, chỉ toạ độ điểm mốc) với nhãn + câu sách theo số đo (`sach_do_tay`)
và tám cung (`cung_tay`: vai cung + lựa chọn tự soi → câu «根基所屬»). Không trả ngưỡng, trọng số.
"""
from __future__ import annotations

from app import ngon_ngu
from app.kb import nap
from app.kb import sach_ghi
from app.kb.loi import L
from app.luangiai import doi_song_khuon as _kh

TEP = "chi_tay_kb.json"
NGUON_HIEN_THI_VI = "Thần Tướng Toàn Biên, quyển 10, bản khắc đời Minh"   # BM-1: kiểu sách, không nơi lấy ảnh


def nguon_hien_thi() -> str:
    return L("chi_tay.nguon", NGUON_HIEN_THI_VI)


def _co_am() -> bool:
    """Phiên âm Hán Việt (`am`, `am_ten`) chỉ hiện ở bản Việt — bản Anh không in phiên âm (khuôn SX-C tiếng Anh)."""
    return ngon_ngu.la_viet()
TUOI_NHOM_C = __import__("app.config", fromlist=["x"]).TUOI_NGUOI_LON   # TUOI-16
_KHOA_VAN = ("ma", "ten", "ten_han", "am_ten", "anh", "rong", "cao", "han", "y", "nhom", "chu_de")


@nap.nho
def _d() -> dict:
    try:
        d = nap.doc(TEP)
    except (OSError, ValueError):
        return {}
    return d if isinstance(d, dict) else {}


def meta() -> dict:
    d = _d()
    return {"trang_thai": d.get("trang_thai", "nhap_ban_bien_tap"), "source_id": d.get("source_id", "than_tuong_toan_bien"),
            "school_id": d.get("school_id", "ma_y"), "can_doi_chieu": bool(d.get("can_doi_chieu", True))}


def ds_van() -> list[dict]:
    return _d().get("van") or []


def lay(ma: str) -> dict | None:
    return next((x for x in ds_van() if x["ma"] == ma), None)


def chu_de() -> list[dict]:
    co = {x["chu_de"] for x in ds_van()}
    return [c for c in _d().get("chu_de") or [] if c["ma"] in co]


def _ngat_tho(han: str) -> str:
    """Bài thơ của vân tay viết liền: người đọc chữ Hán / Hàn thấy từng câu (7 chữ, 5 chữ hoặc bốn câu đều nhau), như thư viện trên trang."""
    n = len(han) // 4 if len(han) % 4 == 0 and len(han) >= 16 else 5 if len(han) % 7 else 7
    return "，".join(han[i:i + n] for i in range(0, len(han), n))


def _mot(m: dict) -> dict:
    """Một vân cho thư viện: thêm câu hiển thị theo khuôn SX-C. Phiên âm chỉ ở nhóm A (âm câu nặng đọc lên vẫn nặng)."""
    ra = {k: m[k] for k in _KHOA_VAN
          if k in m and not (k == "am_ten" and (not _co_am() or (m["nhom"] == "C" and not m.get("sat"))))}
    if _co_am() and (m["nhom"] == "A" or m.get("sat")):   # SX-C3: câu nói sát nguyên văn kèm âm Hán Việt
        ra["am"] = m["am"]
    doc = ngon_ngu.NGUOI_DOC.get()   # BA-8: người đọc chữ Hán thấy tên hai lần, và tên nhóm C (vd 剋父紋) đọc lên là nặng dù lời đã nói giảm
    if doc.startswith("zh") or (doc == "ko" and m["nhom"] == "C"):
        ra["ten_han"] = ""
    for k in ("ham_y", "viec"):
        if m.get(k):
            ra[k] = m[k]
    ra["loi"] = sach_ghi.loi({**m, "han": _ngat_tho(m["han"])} if doc.startswith("zh") or doc == "ko" else m, co_am=False)
    return ra


def thu_vien() -> dict:
    """Toàn bộ thư viện vân tay — trang kiến thức công khai (như đồ hình nhân tướng): nhóm C đã nói giảm, web gập lại dưới nhãn
    "Ghi chép xưa"; câu kết đủ cả câu "nghe bác sĩ" khi thư viện có mục sức khoẻ (SK-1)."""
    van = [_mot(m) for m in ds_van()]
    return {"nguon_hien_thi": nguon_hien_thi(), "trang_thai": meta()["trang_thai"], "chu_de": chu_de(), "van": van,
            "cau_ket": sach_ghi.cau_ket(ds_van()), "do_hinh": do_hinh(), "duong_chi": duong_chi()}


def do_hinh() -> dict | None:
    d = _d().get("do_hinh")
    if not d:
        return None
    bo = {"sach_ghi"} | (set() if _co_am() else {"am"})
    diem = [{k: v for k, v in p.items() if k not in bo} | (
        {"sach_ghi": {k: v for k, v in p["sach_ghi"].items() if k != "han_kho"}} if p.get("sach_ghi") else {}) for p in d["diem"]]
    return {**{k: v for k, v in d.items() if k not in ("diem", "am") or (k == "am" and _co_am())}, "diem": diem,
            "duong": "/chi-tay", "khac": []}


def _loc_c(chon: list[dict], tuoi: int | None) -> tuple[list[dict], int]:
    """Không biết tuổi / chưa đủ 16 → bỏ nhóm C; biết là chưa đủ 16 tuổi (TUOI-16, CUA-TRE) → bỏ cả câu nhóm A / B nói
    chuyện người lớn (con cháu, vợ chồng, tiền bạc, việc làm — `loi_tre.muc_nguoi_lon`). Số trả về chỉ đếm câu nhóm C bị
    bỏ (`bo_nhom_c` — web báo "lời sách dành cho người từ 16 tuổi"); câu A / B bỏ vì chuyện người lớn bỏ lặng lẽ.
    Sắp A → B → C (giữ thứ tự gốc trong cùng nhóm)."""
    co_c = tuoi is not None and tuoi >= TUOI_NHOM_C
    giu = [m for m in chon if m["nhom"] != "C" or co_c]
    bo_c = len(chon) - len(giu)
    if tuoi is not None and tuoi < TUOI_NHOM_C:
        from app.luangiai import loi_tre  # noqa: PLC0415
        # bản Việt quyết (EN-ALL): lời tiếng Anh khác chữ nên bản Anh lấy đúng quyết định bỏ / giữ của bản Việt theo mã câu
        giu = [m for m in giu if not _kh.quyet(("chi_tay.nguoi_lon", m.get("ma")), loi_tre.muc_nguoi_lon(m))]
    giu.sort(key=lambda m: "ABC".index(m["nhom"]))
    return giu, bo_c


def _lien_nhau(muc: list[dict], khoa: str) -> list[dict]:
    """Câu của CÙNG một câu hỏi / cung đứng liền nhau (hai thiên sách nói ngược nhau thì người đọc thấy cạnh nhau); giữ thứ tự nhóm A → B → C."""
    thu_tu = {k: i for i, k in enumerate(dict.fromkeys(m[khoa] for m in muc))}
    return sorted(muc, key=lambda m: thu_tu[m[khoa]])


def _sach(m: dict) -> dict:
    """Một câu sách (theo số đo / theo cung) cho người dùng: không `han_kho`, phiên âm chỉ ở nhóm A (như `_mot`)."""
    ra = {k: m[k] for k in ("ma", "han", "nhom", "chu_de", "y")}
    if _co_am() and (m["nhom"] == "A" or m.get("sat")):   # SX-C3: câu nói sát nguyên văn kèm âm Hán Việt
        ra["am"] = m["am"]
    for k in ("ham_y", "viec"):
        if m.get(k):
            ra[k] = m[k]
    ra["loi"] = sach_ghi.loi(m, co_am=False)
    return ra


# ---- CT-2: đo bàn tay trên ảnh + tám cung -------------------------------------------------------------------------
def do_tay_cfg() -> dict:
    return _d().get("do_tay") or {}


def cung_tay() -> dict[str, dict]:
    """Tám cung + Minh Đường (thứ tự trong KB), bỏ khoá ghi chú."""
    return {k: v for k, v in (_d().get("cung_tay") or {}).items() if not k.startswith("_")}


def sach_theo_nhan(ma_nhan: str) -> list[dict]:
    return (_d().get("sach_do_tay") or {}).get(ma_nhan) or []


@_kh.vi_quyet_dinh
def ket_qua_do_tay(kq: dict, tay: str, tuoi: int | None) -> dict:
    """Ghép kết quả CALC `chi_tay_do.do_tay` với chữ KB: nhãn, câu sách theo số đo (SX-C), tám cung kèm lựa chọn tự soi.
    Ảnh không dùng được → `loi_nhac` (lời nhắc chụp lại). Không trả ngưỡng / trọng số / `han_kho`."""
    cfg = do_tay_cfg()
    if not kq["hop_le"]:
        ten = (cfg.get("ten_tay") or {}).get(tay, "")
        return {"hop_le": False, "loi": kq["loi"], "loi_nhac": cfg["loi"][kq["loi"]].format(tay=ten), "so_do": None,
                "nhan": [], "sach_ghi": [], "cung": [], "bo_nhom_c": 0, "cau_ket": ""}
    nhan = [{"ma": n["ma"], "truc": n["truc"], "vua": n["vua"], "ten": cfg["nhan"][n["ma"]]["ten"],
             "y": cfg["nhan"][n["ma"]]["y"]} for n in kq["nhan"]]
    giu, bo_c = _loc_c([m for n in kq["nhan"] for m in sach_theo_nhan(n["ma"])], tuoi)
    ct = cung_tay()
    cung = [{"ma": c["ma"], "han": ct[c["ma"]]["han"], **({"am": ct[c["ma"]]["am"]} if _co_am() else {}),
             "ten": ct[c["ma"]]["ten"], "vt": c["vt"],
             "y": ct[c["ma"]]["y"], "vai": {k: v for k, v in _sach(ct[c["ma"]]["vai"]).items() if k in ("han", "am", "loi")},
             "lua_chon": [{"ma": x["ma"], "ten": x["ten"]} for x in ct[c["ma"]]["lua_chon"]]}
            for c in kq["cung"]]
    return {"hop_le": True, "loi": None, "loi_nhac": None, "so_do": kq["so_do"], "nhan": nhan,
            "sach_ghi": [_sach(m) for m in giu], "cung": cung, "bo_nhom_c": bo_c,
            # BA-11: sách vừa khen vừa dặn cùng một bàn tay ("掌長厚者貴" cạnh "掌長指短暗惹人嫌") → một câu nói rõ mỗi câu nhìn một nét.
            **({"hai_loi": cfg["hai_loi"]} if any(m["nhom"] == "A" for m in giu) and any(m["nhom"] != "A" for m in giu) else {}),
            "cau_ket": sach_ghi.cau_ket(giu) if giu else ""}


def duong_chi() -> dict:
    """Câu hỏi tự soi ba đường chỉ lớn + dáng vân (không mang câu sách — câu sách chỉ trả khi người dùng chọn)."""
    d = _d().get("duong_chi") or {}
    return {"gioi_thieu": d.get("gioi_thieu", ""),
            "cau": [{"ma": k, "ten": v["ten"], "lua_chon": v["lua_chon"]} for k, v in (d.get("cau") or {}).items()]}


def duong_hop_le(duong: dict[str, str]) -> list[str]:
    cau = (_d().get("duong_chi") or {}).get("cau") or {}
    return [f"không có câu {k!r} / lựa chọn {v!r}" for k, v in duong.items()
            if k not in cau or v not in {x["ma"] for x in cau[k]["lua_chon"]}]


def lua_chon_hop_le(cung: dict[str, str]) -> list[str]:
    """Danh sách lỗi (rỗng = đạt) của các lựa chọn cung người dùng gửi."""
    ct = cung_tay()
    loi = []
    for ma, lc in cung.items():
        if ma not in ct:
            loi.append(f"không có cung {ma!r}")
        elif lc not in {x["ma"] for x in ct[ma]["lua_chon"]}:
            loi.append(f"cung {ma!r} không có lựa chọn {lc!r}")
    return loi


@_kh.vi_quyet_dinh
def doc(ds_ma: list[str], tuoi: int | None, cung: dict[str, str] | None = None, duong: dict[str, str] | None = None) -> dict:
    """Lời sách xưa cho các vân và lựa chọn từng cung NGƯỜI DÙNG TỰ CHỌN (thứ tự: A → B → C). Không biết tuổi / chưa đủ 16
    → bỏ nhóm C; chưa đủ 16 → bỏ cả câu chuyện người lớn. `muc` = vân (thư viện), `muc_cung` = câu theo cung (thêm `cung`, `lua_chon` để web gắn vào cung)."""
    chon = [m for ma in dict.fromkeys(ds_ma) if (m := lay(ma))]
    giu, bo_c = _loc_c(chon, tuoi)
    ct = cung_tay()
    theo_cung = [(ma, lc, m) for ma in ct if (lc := (cung or {}).get(ma)) for m in (ct[ma].get("sach") or {}).get(lc) or []]
    giu_cung, bo_c2 = _loc_c([m for _, _, m in theo_cung], tuoi)
    cua = {id(m): (ma, lc) for ma, lc, m in theo_cung}
    muc_cung = [{**_sach(m), "cung": cua[id(m)][0], "lua_chon": cua[id(m)][1]} for m in giu_cung]
    cau = (_d().get("duong_chi") or {}).get("cau") or {}
    theo_duong = [(k, lc, m) for k in cau if (lc := (duong or {}).get(k)) for m in cau[k]["sach"].get(lc) or []]
    giu_duong, bo_c3 = _loc_c([m for _, _, m in theo_duong], tuoi)
    cua_d = {id(m): (k, lc) for k, lc, m in theo_duong}
    muc_duong = [{**_sach(m), "cau": cua_d[id(m)][0], "lua_chon": cua_d[id(m)][1]} for m in giu_duong]
    muc_cung, muc_duong = _lien_nhau(muc_cung, "cung"), _lien_nhau(muc_duong, "cau")
    tat_ca = giu + giu_cung + giu_duong
    return {"muc": [_mot(m) for m in giu], "muc_cung": muc_cung, "muc_duong": muc_duong, "bo_nhom_c": bo_c + bo_c2 + bo_c3,
            "cau_ket": sach_ghi.cau_ket(tat_ca) if tat_ca else "", "khong_ro": [ma for ma in ds_ma if not lay(ma)]}
