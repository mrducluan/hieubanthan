# -*- coding: utf-8 -*-
"""Tầng LUẬN GIẢI — khối "Các cách đọc" của báo cáo Tử vi đời sống (phương án C, chủ dự án chốt 2026-11-30).

Gốc của bài vẫn là phép chấm cổ điển (độ sáng Nam phái, tứ hoá, cát sát, tam phương) — MỘT mức mỗi chương, dùng chung
mọi nơi. Khối này đặt CẠNH các hộp luận, mỗi thẻ là một trường phái đọc cùng cung đó, ghi rõ nguồn:

  · `sach_xua`  — Tử Vi Đẩu Số Toàn Thư (nguyên văn công cộng): câu của đúng sao × cung × độ sáng CHƯA gắn vào hộp nào
                  (`sach_hop` đã gắn câu vào hộp trước; khối này không lặp câu);
  · `to_hop`    — Trung Châu phái (Vương Đình Chi, tóm ý của ban biên tập): tinh hệ của cung. Hiện kho chỉ có 60 tinh hệ
                  cung Mệnh (`tuvi_trung_chau_60_tinh_he.json`) và kho theo cung (`tuvi_trung_chau_cung.json`, đang chờ nạp);
  · `duong_bay` — Phi tinh (Lương Nhược Du, tóm ý): Hoá Lộc / Hoá Kỵ bay ĐI từ cung của chương (can cung), bỏ đường đã có
                  ở chương "Mảng đời nào kéo mảng đời nào".

Luật:
  1. Không đổi mức / hộp / `ma_mau` / cốt lõi. Mỗi thẻ có `ma_mau` riêng `ds.<chương>.cd.<sx|tc|pt>.…` (regex 0017).
  2. Thẻ mang `huong` của KB; `so_voi_muc` cho biết thẻ cùng chiều / dặn kỹ hơn / nhẹ hơn mức chung của chương — khác
     nhau thì NÓI RÕ, không giấu, không đổi mức (đây là chỗ duy nhất cho phép một trường phái nghiêng khác mức chương).
  3. `gap_nhau`: chỉ ghép NHÃN hướng của các thẻ (≥ 2 thẻ có hướng) — không tự suy ý mới.
  4. HỌC: ≥ 100 phiếu & < 40 % đúng → `xem_lai` (web gập); phiếu "chưa đúng" của chính người xem → xếp cuối.
  5. Nhóm C của Toàn Thư không tới người chưa đủ tuổi / chưa rõ tuổi (`sach_ghi_mon._loc`). Chỉ bản Việt (KB chưa dịch).
"""
from __future__ import annotations

import functools
import re

from app import config, ngon_ngu
from app.calc import tuvi_phi_hoa as phi_calc
from app.kb import ban_quyen, tuvi_phai_kb
from app.luangiai import doi_song_khuon as kh
from app.luangiai.doi_song_chung import slug
from app.luangiai import sach_ghi_mon as sm
from app.luangiai import sach_hop

# Chương có cung riêng (thứ tự cung = ưu tiên, lấy từ CHUONG). Chương không có cung riêng (giai đoạn, đường bay, năm, vận hạn, lời khuyên) không
# có khối này.
_CO_CUNG = ("tong_quan", "su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "suc_khoe", "quan_he", "nha_cua")


@functools.cache
def cung_chuong() -> dict[str, tuple[str, ...]]:
    """Chương → cung, lấy thẳng từ `tuvi_doi_song.CHUONG` (một nguồn, cùng thứ tự)."""
    from app.luangiai.tuvi_doi_song import CHUONG  # noqa: PLC0415 — tuvi_doi_song gọi mô-đun này lúc chạy
    return {ma: tuple(cung) for ma, _, _, cung in CHUONG if ma in _CO_CUNG}


# Chương → lĩnh vực KB (`linh_vuc` của tượng Lương / tinh hệ Trung Châu) được nhận: thẻ nói chuyện khác chương thì bỏ
# (vd tượng Mệnh → Phụ Mẫu nói về cha mẹ, không đặt ở "Con người bạn").
LINH_VUC_CHUONG: dict[str, frozenset[str]] = {
    "tong_quan": frozenset({"tinh_net"}),
    "su_nghiep": frozenset({"cong_viec", "hoc_hanh"}),
    "tien_bac": frozenset({"tien_bac"}),
    "tinh_cam": frozenset({"tinh_cam"}),
    "gia_dinh": frozenset({"gia_dao", "con_cai"}),
    "suc_khoe": frozenset({"suc_khoe"}),
    "quan_he": frozenset({"ban_be", "di_lai", "cong_viec"}),
    "nha_cua": frozenset({"nha_cua", "gia_dao"}),
}
PHAI = ("sach_xua", "to_hop", "duong_bay")
NHAN = {"sach_xua": "Sách xưa", "to_hop": "Tổ hợp sao", "duong_bay": "Đường bay"}
# mã phái ghi trong phiếu kiểm chứng (`kiem_chung_phieu.phai`, regex ^[a-z0-9_]{2,32}$)
PHAI_PHIEU = {"sach_xua": "toan_thu", "to_hop": "trung_chau", "duong_bay": "phi_tinh_luong"}
_VIET_TAT = {"sach_xua": "sx", "to_hop": "tc", "duong_bay": "pt"}
_HOA_MA = {"Lộc": "loc", "Quyền": "quyen", "Khoa": "khoa", "Kỵ": "ky"}
TOI_DA_PT = 1           # tối đa thẻ đường bay một chương (chương "Cần lưu ý" ưu tiên Kỵ, chương khác ưu tiên Lộc)
TOI_DA_PT_BAI = 5       # tối đa thẻ đường bay cả bài (ngân sách dung lượng + đọc không ngợp)
TOI_DA_TC_BAI = 5       # tối đa thẻ Tổ hợp sao cả bài (ưu tiên mảng chính & thẻ khác mức chương; giữ ngân sách < 210 KB)
_CHI_12 = ("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi")
_DOI_CHI = {c: _CHI_12[(i + 6) % 12] for i, c in enumerate(_CHI_12)}
_CHUONG_UU_TIEN_TC = frozenset({"su_nghiep", "tien_bac", "tinh_cam"})
# `huong` của KB → so với mức chương
_HUONG_MUC = {"thuan": "thuan", "can_chu_y": "can_chu_dong"}
_LOI_HUONG = {"thuan": "thấy thuận", "can_chu_y": "dặn chú ý", "trung_tinh": "nói trung tính"}


def _ma(chuong: str, phai: str, *phan: str) -> str:
    """`ds.<chương>.cd.<sx|tc|pt>.<…>` — ≤ 60 ký tự (regex phiếu 0017)."""
    ma = ".".join(["ds", chuong, "cd", _VIET_TAT[phai], *(slug(p) or "x" for p in phan)])
    return ma[:60].rstrip("._")


def so_voi_muc(huong: str | None, muc: str | None) -> str | None:
    """Thẻ so với mức chung của chương: cung_chieu / dan_ky_hon / nhe_hon; mức cân bằng hoặc thẻ trung tính → None."""
    h = _HUONG_MUC.get(huong or "")
    if not h or muc not in ("thuan", "can_chu_dong"):
        return None
    if h == muc:
        return "cung_chieu"
    return "dan_ky_hon" if h == "can_chu_dong" else "nhe_hon"


# ───────────────────────── từng phái ─────────────────────────

def _ve_cua_ban(han: str, sao: str, do_sang: str | None) -> str | None:
    """Câu sách nói CẢ hai vế (chỗ sáng … chỗ hãm …) → nói rõ lá số người đọc ứng với vế nào (hoặc không vế nào)."""
    if not (sm._MIEU_HAN.search(han) and "陷" in han) or not do_sang:
        return None
    if do_sang in sm._MIEU:
        return f"Ở lá số của bạn, {sao} đang ở chỗ sáng ({do_sang}) — ứng với vế nói về chỗ sáng."
    if do_sang == "Hãm":
        return f"Ở lá số của bạn, {sao} ở chỗ hãm — ứng với vế nói về chỗ hãm."
    return f"Ở lá số của bạn, {sao} ở mức {do_sang} — chưa thuộc hẳn vế nào, sách chỉ nói riêng chỗ rất sáng và chỗ hãm."


def the_sach_xua(chuong: str, ls: dict, tuoi: int | None, da_dung: set[str]) -> dict | None:
    """Một câu Toàn Thư của chính tinh ở cung của chương, chưa gắn vào hộp nào (bộ chọn chung `chon_tuvi_sao`)."""
    kb = sm._kb("tuvi_sach_ghi.json")["muc"]
    theo_cung = {c["ten"]: c for c in ls["cung"]}
    for cung in cung_chuong()[chuong]:
        c = theo_cung.get(cung)
        if not c:
            continue
        ten_sao = {s["ten"] for s in c["chinh_tinh"]} | set(c.get("phu_tinh") or [])
        hoa = {x["hoa"] for x in ls.get("tu_hoa") or [] if x["cung"] == cung}
        for s in c["chinh_tinh"]:
            do_sang = s.get("do_sang_doc") or s.get("do_sang_nam_phai") or s.get("do_sang")
            for m, ve in sm._loc(sm.chon_tuvi_sao(s["ten"], cung, do_sang, ten_sao, hoa, c.get("chi"), kb), tuoi):
                if m["han"] in da_dung:
                    continue
                da_dung.add(m["han"])
                muc = sach_hop.muc_hop(m, ve)
                # A = sách khen / mô tả → thuận; B = sách chê tiền, việc, tính nết → chú ý. C chỉ cho biết CHỦ ĐỀ (thọ,
                # bệnh, người thân…) — câu có thể tốt ("không khắc cha mẹ") → không gán hướng.
                huong = {"A": "thuan", "B": "can_chu_y"}.get(m["nhom"])
                i = (kb.get(s["ten"]) or {}).get(cung, []).index(m)
                ve_ban = _ve_cua_ban(m["han"], s["ten"], do_sang)
                return {"phai": "sach_xua", "cung": cung, "tieu_de": ve, "loi": muc["loi"], "huong": huong,
                        "nguon": muc["sach"], "trang": None,
                        # chỉ phần giao diện vẽ — `ve`, `sach`, `loi` đã có ở tieu_de / nguon / loi (ngân sách dung lượng)
                        "sach": {**{k: muc[k] for k in ("han", "am", "nhom", "viec", "cau_ket") if muc.get(k)},
                                 **({"cua_ban": ve_ban} if ve_ban else {})},
                        "ma_mau": _ma(chuong, "sach_xua", s["ten"], cung, str(i))}
    return None


def the_to_hop(chuong: str, ls: dict) -> dict | None:
    """Tinh hệ Trung Châu của cung chương: cung Mệnh (60 tinh hệ) cho chương "Con người bạn"; cung khác qua kho theo cung.
    Cung không có chính tinh (Vô Chính Diệu): mượn sao cung đối diện theo phép 借星安宮 của Trung Châu phái và ghi rõ là mượn."""
    theo_cung = {c["ten"]: c for c in ls["cung"]}
    theo_chi = {c.get("chi"): c for c in ls["cung"] if c.get("chi")}
    for cung in cung_chuong()[chuong]:
        c = theo_cung.get(cung)
        if not c:
            continue
        muon = False
        if c.get("chinh_tinh"):
            sao, chi_tra = [s["ten"] for s in c["chinh_tinh"]], c.get("chi")
        else:
            doi = theo_chi.get(_DOI_CHI.get(c.get("chi") or "", ""))
            if not doi or not doi.get("chinh_tinh"):
                continue
            sao, chi_tra, muon = [s["ten"] for s in doi["chinh_tinh"]], doi.get("chi"), True
        th = (tuvi_phai_kb.tra_tinh_he_trung_chau(sao, chi_tra) if cung == "Mệnh"
              else tuvi_phai_kb.tra_trung_chau_cung(cung, sao, chi_tra))
        if th and set(th.get("linh_vuc") or []) & LINH_VUC_CHUONG[chuong]:
            nv = ban_quyen.nguyen_van("tuvi_trung_chau_60_tinh_he" if cung == "Mệnh" else "tuvi_trung_chau_cung", th["ma"])
            tieu_de = f"{th['ten']} (mượn sao cung đối diện)" if muon else th["ten"]
            ma_mau = _ma(chuong, "to_hop", th["ma"], "muon") if muon else _ma(chuong, "to_hop", th["ma"])
            return {"phai": "to_hop", "cung": cung, "tieu_de": tieu_de, "loi": th["y_chinh"], "huong": th.get("huong"),
                    "nguon": th["nhan"], "trang": th.get("trang"),
                    **({"muon_sao": True} if muon else {}),
                    **({"nguyen_van": nv} if nv else {}),          # chế độ 2: chỉ khi sách có giấy phép hợp lệ
                    "ma_mau": ma_mau}
    return None


def the_duong_bay(chuong: str, ls: dict, da_co: set[tuple[str, str, str]], muc: str | None = None) -> list[dict]:
    """Hoá Lộc / Hoá Kỵ bay đi từ cung của chương (theo can cung) có trong kho Lương; bỏ đường đã có ở chương đường bay.
    Chương mức "Cần lưu ý" xét Kỵ trước, chương khác xét Lộc trước; giữ `TOI_DA_PT` thẻ."""
    ra: list[dict] = []
    theo_cung = {c["ten"]: c for c in ls["cung"]}
    for hoa in (("Kỵ", "Lộc") if muc == "can_chu_dong" else ("Lộc", "Kỵ")):
        if len(ra) >= TOI_DA_PT:
            break
        for cung in cung_chuong()[chuong]:
            c = theo_cung.get(cung)
            if not c or not c.get("can"):
                continue
            x = next((d for d in phi_calc.phi_tu_can(c["can"], ls["cung"]) if d["hoa"] == hoa), None)
            if not x or not x["den_cung"] or (cung, hoa, x["den_cung"]) in da_co:
                continue
            lp = tuvi_phai_kb.tra_phi_hoa_luong(cung, hoa, x["den_cung"])
            if not lp or not set(lp.get("linh_vuc") or []) & LINH_VUC_CHUONG[chuong]:
                continue
            tieu = (f"Cung {cung} tự hoá {hoa} ({x['sao']})" if x["den_cung"] == cung else
                    f"Hoá {hoa} ({x['sao']}) từ cung {cung} bay vào cung {x['den_cung']}")
            da_co.add((cung, hoa, x["den_cung"]))      # một đường một lần trong cả bài (chỉ đường đã thành thẻ)
            nv = ban_quyen.nguyen_van("tuvi_phi_hoa_luong_672", f"{cung}|{hoa}|{x['den_cung']}")
            ra.append({"phai": "duong_bay", "cung": cung, "tieu_de": tieu, "loi": lp["y_chinh"], "huong": lp.get("huong"),
                       "nguon": lp["nhan"], "trang": lp.get("trang"), **({"nguyen_van": nv} if nv else {}),
                       "ma_mau": _ma(chuong, "duong_bay", cung, _HOA_MA[hoa], x["den_cung"])})
            break                                    # mỗi loại hoá một thẻ
    return ra[:TOI_DA_PT]


# ───────────────────────── ghép ─────────────────────────

_GIU_MUC = " Mức của chương vẫn theo phép chấm chung."


def gap_nhau(the: list[dict], muc: str | None = None) -> str | None:
    """Câu ghép NHÃN hướng (không suy ý mới). < 2 thẻ có hướng thuận / chú ý → None. Hướng chung khác mức của chương
    → nói rõ mức chương giữ nguyên (BD-1b: không để câu ghép đứng một mình nói ngược mức)."""
    co = [(t["phai"], t["huong"]) for t in the if t.get("huong") in ("thuan", "can_chu_y")]
    phai_co = list(dict.fromkeys(p for p, _ in co))
    if len(phai_co) < 2:
        return None
    huong_phai = {p: {h for q, h in co if q == p} for p in phai_co}
    if all(v == {"thuan"} for v in huong_phai.values()):
        return "Các cách đọc ở đây cùng thấy thuận." + (_GIU_MUC if muc in ("can_chu_dong", "can_bang") else "")
    if all(v == {"can_chu_y"} for v in huong_phai.values()):
        return "Các cách đọc ở đây cùng dặn chú ý." + (_GIU_MUC if muc in ("thuan", "can_bang") else "")
    phan = [f"{NHAN[p]} {' và '.join(_LOI_HUONG[h] for h in ('thuan', 'can_chu_y') if h in huong_phai[p])}"
            for p in phai_co]
    return "Các cách đọc nghiêng khác nhau: " + "; ".join(phan) + "." + _GIU_MUC + " Hai mặt này cùng đáng để ý."


def _hoc(the: list[dict], trong_so: dict | None, ca_nhan: dict | None) -> list[dict]:
    trong_so, ca_nhan = trong_so or {}, ca_nhan or {}
    giu, cuoi = [], []
    for t in the:
        dg = kh.danh_gia_phieu(trong_so.get(t["ma_mau"]))
        if dg:
            t["ty_le_dung"], t["so_phieu"] = dg[0], dg[1]
            if dg[2]:
                t["xem_lai"] = True
        if ca_nhan.get(t["ma_mau"]) == "chua_dung":
            t["chua_dung"] = True              # web không đưa thẻ người xem đã bấm "chưa đúng" lên đầu khi chọn "Đọc trước"
        (cuoi if t.get("chua_dung") or t.get("xem_lai") else giu).append(t)
    return giu + cuoi


def duong_da_co(ds: list[dict]) -> set[tuple[str, str, str]]:
    """Đường bay đã là hộp ở chương "Mảng đời nào kéo mảng đời nào" (đọc từ căn cứ của hộp — mã phi hoá có cung + hoá)."""
    ra: set[tuple[str, str, str]] = set()
    for c in ds:
        if c.get("ma") != "duong_bay":
            continue
        for h in c.get("hop") or []:
            d = h.get("_duong")
            if d:
                ra.add((d["tu_cung"], d["hoa"], d["den_cung"]))
    return ra


# Người chưa đủ 16 tuổi (bài viết cho cha mẹ đọc hộ — TUOI-16): bỏ chương tình cảm và thẻ nói chuyện của người lớn.
_NGUOI_LON = re.compile(
    r"cờ bạc|đầu cơ|bạn đời|vợ chồng|người khác giới|hôn nhân|kết hôn|ngoại tình|cưới|đa tình|mẹ chồng nàng dâu|tình dục|phòng the|ly hôn"
    # DUYET-5: chuyện tiền, việc của người lớn (TUOI-16) — trước để lọt "đầu tư", "vay", "thông gia" vào bài của trẻ.
    r"|đầu tư|cấp trên|sếp|kinh doanh|làm ăn|hùn|bảo lãnh|thông gia|con dâu|con rể|\bvay\b",
    re.I,
)


def _la_the_nguoi_lon(t: dict) -> bool:
    return bool(_NGUOI_LON.search(f"{t.get('tieu_de', '')} {t.get('loi', '')}"))


def ap(ds: list[dict], ls: dict, tuoi: int | None, trong_so: dict | None = None, ca_nhan: dict | None = None) -> int:
    """Gắn `cach_doc` vào các chương có cung riêng. Chạy SAU `sach_hop.gan_tuvi` (để không lặp câu Toàn Thư).
    → số chương có khối."""
    if not ngon_ngu.la_viet():
        return 0
    da_dung = {s["han"] for c in ds for h in c.get("hop") or [] for s in (h.get("sach") or []) if s.get("han")}
    da_co = duong_da_co(ds)
    n = 0
    con_pt = TOI_DA_PT_BAI
    tre = tuoi is None or tuoi < config.TUOI_NGUOI_LON
    # Chọn trước tối đa TOI_DA_TC_BAI thẻ Tổ hợp sao cho cả bài: ưu tiên 3 mảng chính (Công việc / Tiền bạc / Tình cảm),
    # kế đến thẻ nói khác mức chương (dặn kỹ hơn / nhẹ hơn), cuối cùng các chương còn lại.
    ung_tc: list[tuple[int, int, str, dict]] = []
    for idx, c in enumerate(ds):
        ma = c.get("ma")
        if ma not in cung_chuong() or (tre and ma == "tinh_cam"):
            continue
        tc = the_to_hop(ma, ls)
        if not tc or (tre and _la_the_nguoi_lon(tc)):
            continue
        sv = so_voi_muc(tc.get("huong"), c.get("muc"))
        uu = (0 if ma in _CHUONG_UU_TIEN_TC else 1 if sv == "dan_ky_hon" else 2 if sv == "nhe_hon" else 3)
        ung_tc.append((uu, idx, ma, tc))
    tc_chon = {ma: tc for _, _, ma, tc in sorted(ung_tc, key=lambda x: (x[0], x[1]))[:TOI_DA_TC_BAI]}
    for c in ds:
        if c.get("ma") not in cung_chuong() or (tre and c["ma"] == "tinh_cam"):
            continue
        the = [t for t in (the_sach_xua(c["ma"], ls, tuoi, da_dung), tc_chon.get(c["ma"])) if t]
        if con_pt > 0:
            pt = the_duong_bay(c["ma"], ls, da_co, c.get("muc"))
            con_pt -= len(pt)
            the += pt
        if tre:
            the = [t for t in the if not _la_the_nguoi_lon(t)]
        if not the:
            continue
        muc = c.get("muc")
        for t in the:
            t["nhan"] = NHAN[t["phai"]]
            t["phai_phieu"] = PHAI_PHIEU[t["phai"]]
            t["so_voi_muc"] = so_voi_muc(t.get("huong"), muc)
        c["cach_doc"] = {"the": _hoc(the, trong_so, ca_nhan), "gap_nhau": gap_nhau(the, muc)}
        n += 1
    return n
