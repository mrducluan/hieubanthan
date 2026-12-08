# -*- coding: utf-8 -*-
"""KC-1 — Khuôn "bài đọc đời sống" dùng chung mọi mảng (`phien_ban = "doi_song_1"`, docs/LUAN-GIAI-DOI-SONG.md 2.3).

Một báo cáo = {phien_ban, cot_loi: [hộp], chuong: [{ma, tieu_de, muc|None, nhan_muc, tom_tat, hop, doan, can_cu, cau_tu_soi}],
ket}. Hộp = {loai ∈ cot_loi·diem_manh·luu_y·loi_khuyen·thoi_diem, tieu_de, noi_dung, huong_xu_ly?, can_cu?, ma_mau?, muc?}.
Thuật ngữ chỉ ở `can_cu` ("Vì sao nói vậy"); lớp đời thường (tiêu đề, tóm tắt, hộp, câu tự soi) phải sạch cụm giọng AI /
từ doạ — `kiem_giong_van` dùng chung cho test mọi mảng. `ma_mau` tất định dạng `ds.<mảng>.<chương>.<khoá>` để gắn kiểm
chứng "x% thấy đúng" (migration 0017 chấp nhận mọi mã `ds.*`).
"""
from __future__ import annotations

import re

from app.kb.loi import L

PHIEN_BAN = "doi_song_1"
NHAN_MUC = {"thuan": "Thuận lợi", "can_bang": "Cân bằng", "can_chu_dong": "Cần lưu ý"}


def nhan_muc(muc: str | None) -> str | None:
    """Nhãn mức theo ngôn ngữ của lượt gọi (QTE-2)."""
    return L(f"muc.{muc}", NHAN_MUC[muc]) if muc in NHAN_MUC else None
LOAI_HOP = ("cot_loi", "diem_manh", "luu_y", "loi_khuyen", "thoi_diem")
_MA = re.compile(r"[^a-z0-9_+-]")


def ma_mau(*phan: str) -> str:
    """`ds.<mảng>.<chương>.<khoá…>` — chữ thường không dấu, ≤ 60 ký tự, tất định."""
    from app.luangiai.hoi import chuan_hoa  # noqa: PLC0415
    sach = [_MA.sub("", chuan_hoa(str(p)).replace(" ", "_")) for p in phan if p is not None and str(p) != ""]
    ma = "ds." + ".".join(s for s in sach if s)
    return ma[:60].rstrip(".+-")


def hop(loai: str, tieu_de: str, noi_dung: str, *, huong_xu_ly: str | None = None, can_cu: list[str] | None = None,
        ma: str | None = None, muc: str | None = None, **them) -> dict:
    assert loai in LOAI_HOP, loai
    h = {"loai": loai, "tieu_de": tieu_de.strip(), "noi_dung": " ".join(noi_dung.split())}
    if loai == "luu_y":
        h["huong_xu_ly"] = (huong_xu_ly or L("hop.huong_mac_dinh", "Chậm lại một nhịp, hỏi thêm một người có kinh nghiệm trước khi quyết.")).strip()
    elif huong_xu_ly:
        h["huong_xu_ly"] = huong_xu_ly.strip()
    if can_cu:
        h["can_cu"] = [c for c in can_cu if c]
    if ma:
        h["ma_mau"] = ma
    if muc:
        h["muc"] = muc
    h.update({k: v for k, v in them.items() if v is not None})
    return h


def chuong(ma: str, tieu_de: str, doan: list[str], *, hop: list[dict] | None = None, muc: str | None = None,
           tom_tat: str | None = None, can_cu: list[str] | None = None, cau_tu_soi: str | None = None, **them) -> dict:
    c = {"ma": ma, "tieu_de": tieu_de, "hop": hop or [], "doan": doan, "can_cu": can_cu or []}
    # Khoá trống không ghi (báo cáo cũ của thần số kiểm "None" không lọt ra lời văn); web coi thiếu = None.
    for k, v in (("muc", muc), ("nhan_muc", nhan_muc(muc) if muc else None), ("tom_tat", tom_tat), ("cau_tu_soi", cau_tu_soi)):
        if v is not None:
            c[k] = v
    c.update(them)
    return c


def gan_ma_mau(c: dict, mo_dun: str, *tien_to: str) -> dict:
    """HỌC-ĐS: gắn `ma_mau` tất định cho mọi hộp của một chương / một gói đọc chưa có mã —
    `ds.<mảng>.<chương|tiền tố>.<loại hộp>.<tiêu đề rút gọn>`; trùng trong cùng nhóm thì thêm `+2`, `+3`…"""
    da: dict[str, int] = {}
    goc = tien_to or (c.get("ma"),)
    for i, h in enumerate(c.get("hop", [])):
        if not h.get("ma_mau"):
            # mã dựng từ TIÊU ĐỀ → bản dịch lấy đúng mã bản Việt (mã kiểm chứng không đổi theo ngôn ngữ)
            h["ma_mau"] = quyet(("ma_mau", mo_dun, *map(str, goc), i), ma_mau(mo_dun, *goc, h["loai"], h["tieu_de"]))
        n = da.get(h["ma_mau"], 0) + 1
        da[h["ma_mau"]] = n
        if n > 1:
            h["ma_mau"] = (h["ma_mau"][:57] + f"+{n}")[:60]
    return c


NGUONG_PHIEU, NGUONG_XEM_LAI, TI_LE_XEM_LAI = 30, 100, 0.40


def danh_gia_phieu(p: dict | None) -> tuple[float, int, bool] | None:
    """EN-4: MỘT luật HỌC cho mọi nơi — (tỉ lệ đúng, số phiếu, đang xem lại?) khi ≥ NGUONG_PHIEU phiếu, không thì None.
    "Đang xem lại" = ≥ NGUONG_XEM_LAI phiếu và tỉ lệ đúng < TI_LE_XEM_LAI."""
    if not p:
        return None
    dung, chua = int(p.get("dung", 0)), int(p.get("chua_dung", 0))
    tong = dung + chua
    if tong < NGUONG_PHIEU:
        return None
    return round(dung / tong, 2), tong, tong >= NGUONG_XEM_LAI and dung / tong < TI_LE_XEM_LAI


def ap_hoc(bc: dict, trong_so: dict | None, ca_nhan: dict | None) -> dict:
    """Tầng HỌC dùng chung (ranh giới LG-ĐS): `trong_so` = bảng tỉ lệ công khai theo mã (≥ 30 phiếu → gắn `ty_le_dung`,
    `so_phieu`; ≥ 100 phiếu và < 40% đúng → hộp rời lớp đời thường, ghi một dòng "Đang xem lại" vào `can_cu`);
    `ca_nhan` = phiếu của chính người xem ("chua_dung" → xếp cuối). Không sinh câu mới, không sửa KB. Nhận cả báo cáo
    nhiều chương (`chuong[]`) lẫn một gói đọc (`hop` + `can_cu`). Trả về chính `bc` (đã sửa tại chỗ)."""
    trong_so, ca_nhan = trong_so or {}, ca_nhan or {}
    if not trong_so and not ca_nhan:
        return bc
    xem_lai: set[str] = set()

    def _nhom(g: dict):
        giu, cuoi = [], []
        for h in g.get("hop", []):
            m = h.get("ma_mau")
            dg = danh_gia_phieu(trong_so.get(m) if m else None)
            if dg:
                h["ty_le_dung"], h["so_phieu"] = dg[0], dg[1]
                if dg[2]:
                    xem_lai.add(m)
                    dong = L("hop.dang_xem_lai_dong", f"Đang xem lại: {h['tieu_de']}", tieu_de=h["tieu_de"])
                    cc = g.setdefault("can_cu", [])
                    cc.append({"tieu_de": L("hop.dang_xem_lai", "Đang xem lại"), "noi_dung": h["noi_dung"]} if (cc and isinstance(cc[0], dict)) else dong)
                    continue
            (cuoi if m and ca_nhan.get(m) == "chua_dung" else giu).append(h)
        g["hop"] = giu + cuoi

    if "chuong" in bc:
        for c in bc["chuong"]:
            _nhom(c)
        if bc.get("cot_loi"):
            bc["cot_loi"] = [h for h in bc["cot_loi"] if h.get("ma_mau") not in xem_lai]
    else:
        _nhom(bc)
    return bc


def chon_cot_loi(ds_chuong: list[dict], toi_da: int = 3, uu_tien: tuple[str, ...] = ("cot_loi", "luu_y", "thoi_diem")) -> list[dict]:
    """Mỗi chương góp tối đa một hộp (ưu tiên cốt lõi → lưu ý → thời điểm), gắn `tu_chuong` để SAO-2 cắt theo chương khoá."""
    ra: list[dict] = []
    for c in ds_chuong:
        for loai in uu_tien:
            h = next((x for x in c.get("hop", []) if x["loai"] == loai), None)
            if h:
                ra.append({**h, "tu_chuong": c["ma"], "loai_goc": h["loai"], "loai": "cot_loi"})
                break
        if len(ra) >= toi_da:
            break
    return ra


# ------------------------------------------------------------------ Trục 1 "Bài đọc dài dễ đi" (2026-10-26): gọn báo cáo
# Chỉ CẮT / SẮP LẠI câu đã có (KB), không sinh câu mới. Mã kiểm chứng giữ nguyên (ràng buộc SQL 0017/0021).
_TU_NOI = ("trong khi", "nhất là", "hoặc", "nhưng", "hay", "và", "nên", "vì", "khi", "mà", "để", "rồi")
_TU_NOI_RE = re.compile(r"^(?:\S+\s+){0,2}?(?=(?:%s)\s)" % "|".join(_TU_NOI), re.IGNORECASE)
_RANH_GIOI = re.compile(r"^\s*[,;:.!?…—–(]")
# Từ nối mở đầu thân sau khi bỏ tiêu đề: "và" bỏ hẳn; "nên" (= vì thế) dễ đọc thành lời khuyên → "Vì vậy".
_DOI_TU_NOI = {"và": "", "nên": "Vì vậy "}
# EN-ALL GĐ 2: chữ bản Anh cũng là câu KB (đã phủ) — cắt / sắp theo từ nối TIẾNG ANH. Bản Việt dùng đúng hằng cũ.
_TU_NOI_EN = ("especially", "while", "because", "though", "unless", "since", "which", "where", "when", "then", "but", "and",
              "or", "so", "as", "to")
_TU_NOI_RE_EN = re.compile(r"^(?:\S+\s+){0,2}?(?=(?:%s)\s)" % "|".join(_TU_NOI_EN), re.IGNORECASE)
_DOI_TU_NOI_EN = {"and": "", "so": "So "}


def _tu_noi() -> tuple[tuple[str, ...], re.Pattern, dict[str, str]]:
    from app import ngon_ngu  # noqa: PLC0415
    return (_TU_NOI, _TU_NOI_RE, _DOI_TU_NOI) if ngon_ngu.la_viet() else (_TU_NOI_EN, _TU_NOI_RE_EN, _DOI_TU_NOI_EN)


def than_khong_lap_tieu_de(tieu_de: str, noi_dung: str) -> str:
    """Thân hộp bỏ phần đã nói ở tiêu đề (tiêu đề dựng từ vế đầu của chính câu thân — `doi_song_chung._tieu_de`).
    Chỉ cắt khi tiêu đề là ĐẦU thân và dừng ở ranh giới từ; tiêu đề dừng giữa vế (đã bỏ từ treo) → thân bắt đầu từ từ
    nối kế tiếp; không cắt gọn được → giữ nguyên. Thân trùng hẳn tiêu đề → "" (hộp chỉ còn tiêu đề)."""
    t = (tieu_de or "").strip().rstrip(".!?…:; ")
    n = " ".join((noi_dung or "").split())
    if len(t) < 4 or not n.lower().startswith(t.lower()):
        return n
    tu_noi, tu_noi_re, doi_tu_noi = _tu_noi()
    con = n[len(t):]
    if con and con[0].isalnum():                       # tiêu đề dừng giữa một từ ("Bạn lo" ↔ "Bạn lo lắng")
        return n
    het_cau = bool(re.match(r"^\s*[.!?…]", con))
    if _RANH_GIOI.match(con):
        con = con.lstrip(" ,;:.!?…—–(")
    elif con.strip():
        # Tiêu đề dừng giữa vế: bỏ tối đa 4 từ còn treo rồi bắt đầu ở từ nối kế tiếp hoặc sau dấu ngắt vế gần nhất.
        tu = con.split()
        for k in range(min(4, len(tu) - 1) + 1):
            sau = " ".join(tu[k:])
            if k and tu[k - 1][-1] in ",;:":
                con = sau
                break
            if tu_noi_re.match(sau) and tu_noi_re.match(sau).end() == 0:
                con = sau
                break
        else:
            return n
    con = con.strip()
    for w in () if het_cau else tu_noi:            # câu mới (sau dấu chấm) giữ nguyên chữ đầu, vd "Nên khen…"
        if con.lower().startswith(w + " "):
            if w in doi_tu_noi:
                con = doi_tu_noi[w] + con[len(w) + 1:]
            break
    con = con.strip()
    return con[:1].upper() + con[1:]


TIEU_DE_TOI_DA = 90
TIEU_DE_TOI_DA_DAI = 130      # chỉ khi không còn cách cắt gọn nào khác


def tach_tieu_de(tieu_de: str, noi_dung: str) -> tuple[str, str]:
    """EN-2 (ND-3): tiêu đề là vế đầu của câu thân → nếu cắt giữa câu, thân mở bằng mẩu ("Giáo dục, y tế…", "Hoặc người
    làm phiền…"). Câu đầu của thân ≤ 90 ký tự → tiêu đề = TRỌN câu đầu, thân = các câu sau. Câu đầu dài → luật cũ
    (`than_khong_lap_tieu_de`) nhưng mảnh còn lại mở bằng từ nối thì giữ cả câu trong thân. Chỉ sắp lại câu đã có."""
    t = (tieu_de or "").strip().rstrip(".!?…:; ")
    n = " ".join((noi_dung or "").split())
    if len(t) < 4 or not n.lower().startswith(t.lower()):
        return tieu_de, n
    m = re.match(r"(.+?[.!?…])(?:\s+|$)(.*)", n)
    dau, sau = (m.group(1).rstrip(".!?… "), m.group(2).strip()) if m else (n.rstrip(".!?… "), "")
    if dau.lower() == t.lower():
        return t, sau
    if len(dau) <= TIEU_DE_TOI_DA:
        return dau, sau
    # Review EN-2: chỉ cắt ngay sau tiêu đề khi đó là ranh giới vế thật (";" ":" "—") và vế sau không mở bằng từ nối;
    # sau dấu phẩy (liệt kê, vế phụ) thì phần còn lại là mẩu câu → không cắt ở đó.
    sau_td = dau[len(t):].lstrip()
    if len(t.split()) >= 3 and sau_td[:1] in (";", ":", "—", "–"):
        con = than_khong_lap_tieu_de(t, n)
        tu_noi_re = _tu_noi()[1]
        if not tu_noi_re.match(con.lower()) or tu_noi_re.match(con.lower()).end() != 0:
            return t, con
    # Mẩu còn lại mở bằng từ nối (cắt sẽ ra mẩu câu): thử vế đầu tới dấu ";" / ":" làm tiêu đề; không được thì tiêu
    # đề = trọn câu (≤ 130); quá dài thì giữ trọn câu trong thân (lặp vài chữ tiêu đề còn hơn mẩu câu).
    ve = re.match(r"(.+?)\s*[;:]\s+(.+)", dau)
    if ve and len(ve.group(1)) <= TIEU_DE_TOI_DA and ve.group(1).lower().startswith(t.lower()):
        con = ve.group(2)
        return ve.group(1), " ".join(x for x in (con[:1].upper() + con[1:] + ".", sau) if x)
    return (dau, sau) if len(dau) <= TIEU_DE_TOI_DA_DAI else (t, n)


def _cau_cua(s: str) -> list[str]:
    return [c.strip() for c in re.split(r"(?<=[.!?])\s+", s or "") if c.strip()]


def _thuong_khong_dau_cau(s: str) -> str:
    return " ".join((s or "").lower().split()).rstrip(".!?…:; ")


_DIEM_DUOI_EN = re.compile(r"(?<!UTC)(?<!offset)\s+[+−-][1-9]\d*(?=(?:\s*[;→—–]|$))")
_TREO_CAT_EN = frozenset({"the", "a", "an", "of", "with", "for", "and", "or", "to", "in", "on", "at", "by", "your", "from"})


def cat_tieu_de(s: str, toi_da_vi: int = 60, toi_da_en: int = 140) -> str:
    """Cắt tiêu đề hộp: bản Việt giữ nguyên `[:toi_da_vi]`; bản Anh cắt theo ranh giới từ (≤ `toi_da_en`), không cắt giữa từ."""
    from app import ngon_ngu  # noqa: PLC0415
    if ngon_ngu.la_viet():
        return s[:toi_da_vi]
    t = " ".join((s or "").split())
    if len(t) <= toi_da_en:
        return t
    cat = t[:toi_da_en + 1].rsplit(" ", 1)[0].rstrip(" ,;:—–-")
    w = cat.split()
    while len(w) > 3 and w[-1].lower() in _TREO_CAT_EN:
        w.pop()
    return " ".join(w) if w else t[:toi_da_en].rstrip()


def gon_can_cu_en(s: str) -> str:
    """Bản Anh: bỏ đuôi điểm thô (+1 / −1 / −2 / 0) trong dòng `can_cu` để căn cứ đọc tự nhiên, giữ nguyên bản Việt."""
    from app import ngon_ngu  # noqa: PLC0415
    if ngon_ngu.la_viet() or not isinstance(s, str):
        return s
    return _DIEM_DUOI_EN.sub("", s).strip()


def _mo_rong_tieu_de(tieu_de: str, noi_dung: str, toi_da: int | None = None) -> str | None:
    """Tiêu đề trùng hộp khác trong chương → lấy thêm vế kế tiếp của CHÍNH câu thân (vd "Bạn điềm tĩnh" →
    "Bạn điềm tĩnh, biết tổ chức và giữ của"). Không có vế kế / quá dài → None."""
    from app import ngon_ngu  # noqa: PLC0415
    if toi_da is None:
        toi_da = 60 if ngon_ngu.la_viet() else 105
    t = (tieu_de or "").strip().rstrip(".!?…:; ")
    cau = re.split(r"(?<=[.!?…])\s", " ".join((noi_dung or "").split()), maxsplit=1)[0].rstrip(".!?… ")
    if len(t) < 4 or not cau.lower().startswith(t.lower()):
        return None
    m = re.match(r"\s*[,;:—–]\s*[^,;:—–(]+", cau[len(t):])
    if not m:
        return None
    moi = cau[:len(t) + m.end()].rstrip(" ,;:—–")
    return moi if len(moi) <= toi_da else None


def tieu_de_khong_trung(hop: list[dict]) -> dict[tuple[str, str], str]:
    """UX v3 (2026-10-26): trong một chương không có hai hộp cùng tiêu đề — hộp sau lấy thêm vế kế của câu thân
    (`_mo_rong_tieu_de`). Gọi TRƯỚC khi bỏ phần thân lặp tiêu đề. Sửa tại chỗ; trả {(mã, tiêu đề cũ): tiêu đề mới}."""
    da: set[str] = set()
    doi: dict[tuple[str, str], str] = {}
    for h in hop:
        t = _thuong_khong_dau_cau(h.get("tieu_de", ""))
        if t in da:
            moi = _mo_rong_tieu_de(h.get("tieu_de", ""), h.get("noi_dung", ""))
            if moi:
                doi[(h.get("ma_mau") or "", h["tieu_de"])] = moi
                h["tieu_de"] = moi
                t = _thuong_khong_dau_cau(moi)
        da.add(t)
    return doi


# ------------------------------------------------------------------ EN-ALL: "bản Việt quyết, bản dịch theo"
# Vài bước RULES quyết định CẤU TRÚC dựa trên CHỮ (bỏ đoạn chép lại hộp, chọn hộp theo từ khoá tiếng Việt). Ở ngôn ngữ
# khác, chữ khác thì quyết định khác → khung dữ kiện lệch bản Việt. Cách làm: hàm dựng báo cáo (`lap`) bọc bằng
# `vi_quyet_dinh` — ở bản Anh chạy bản Việt trước, GHI các quyết định đó (theo khoá ổn định: mã chương, chỉ số đoạn,
# mã kiểm chứng), rồi lượt bản Anh LÀM THEO. Bản Việt không đổi (không qua nhánh này).
import contextvars as _cv
import copy as _copy
from functools import wraps as _wraps

_QUYET: _cv.ContextVar[tuple[str, dict] | None] = _cv.ContextVar("doi_song_quyet", default=None)
_BO_NHO: _cv.ContextVar[dict | None] = _cv.ContextVar("doi_song_bo_nho", default=None)


def nho_luot(khoa: tuple, fn, *, ban_sao: bool = False):
    """Tái dùng kết quả tính toán thuần số học (không phụ thuộc ngôn ngữ) giữa lượt 1 (ghi VI) và lượt 2 (theo EN)
    trong cùng một lời gọi `vi_quyet_dinh`. Ngoài `vi_quyet_dinh` (kể cả toàn bộ bản Việt) chỉ gọi `fn()` trực tiếp."""
    mem = _BO_NHO.get()
    if mem is None:
        return fn()
    if khoa in mem:
        v = mem[khoa]
        return _copy.deepcopy(v) if ban_sao else v
    v = fn()
    mem[khoa] = _copy.deepcopy(v) if ban_sao else v
    return v


def quyet(khoa: tuple, mac_dinh):
    """Trong lượt ghi: lưu `mac_dinh` (quyết định bản Việt) rồi trả nó. Trong lượt theo: trả quyết định đã ghi (thiếu →
    `mac_dinh`). Ngoài hai lượt: trả `mac_dinh`."""
    q = _QUYET.get()
    if not q:
        return mac_dinh
    che_do, d = q
    if che_do == "ghi":
        d[khoa] = mac_dinh
        return mac_dinh
    return d.get(khoa, mac_dinh)


def dang_theo() -> bool:
    q = _QUYET.get()
    return bool(q) and q[0] == "theo"


def vi_quyet_dinh(fn):
    """Bọc hàm dựng báo cáo: bản ngôn ngữ khác chạy bản Việt (ghi quyết định) rồi chạy lại theo đúng quyết định đó.
    Tạo bộ nhớ tạm `_BO_NHO` theo từng lượt gọi để lượt 2 tái dùng các phép tính thuần số học đã chạy ở lượt 1."""
    @_wraps(fn)
    def boc(*a, **kw):
        from app import ngon_ngu  # noqa: PLC0415
        if ngon_ngu.la_viet() or _QUYET.get() is not None:
            return fn(*a, **kw)
        d: dict = {}
        tok_mem = _BO_NHO.set({})
        try:
            tok = _QUYET.set(("ghi", d))
            try:
                with ngon_ngu.dung(ngon_ngu.MAC_DINH):
                    fn(*a, **kw)
            finally:
                _QUYET.reset(tok)
            tok = _QUYET.set(("theo", d))
            try:
                return fn(*a, **kw)
            finally:
                _QUYET.reset(tok)
        finally:
            _BO_NHO.reset(tok_mem)
    return boc


def gon_bao_cao(bc: dict, gon_doan: bool = True) -> dict:
    """Gọn một báo cáo đời sống (sửa tại chỗ, trả về `bc`):
    0. Trong một chương không có hai hộp cùng tiêu đề (`tieu_de_khong_trung`, UX v3); hộp "Điều quan trọng nhất" cùng mã
       nhận tiêu đề mới.
    1. Thân hộp không lặp tiêu đề (`than_khong_lap_tieu_de`); thân rỗng thì lấy câu "nên làm" KB của chính hộp
       (`loi_khuyen`) nếu câu ấy chưa có trong hộp khác của chương, không thì để trống.
       Hộp "Điều quan trọng nhất" lấy đúng thân của hộp gốc cùng mã.
    2. Mỗi `ma_mau` chỉ một hộp đầy đủ: trùng với "Điều quan trọng nhất" → `tham_chieu = "cot_loi"`; trùng một chương
       đứng trước → `tham_chieu = <mã chương ấy>`. Hộp vẫn mang mã (tầng HỌC đếm cùng một phiếu), web hiện một dòng.
    3. `gon_doan`: đoạn thân (sau câu tóm tắt `doan[0]`) bỏ câu chứa tiêu đề hay câu của hộp trong chương (câu nối liệt
       kê lại tiêu đề hộp, câu "xem trong hộp") — đoạn rỗng thì bỏ."""
    chuong_ds = bc.get("chuong") or []
    da_gon: dict[str, dict] = {}
    doi_tieu_de: dict[tuple[str, str], str] = {}
    for c in chuong_ds:
        hop = c.get("hop") or []
        doi_tieu_de.update(tieu_de_khong_trung(hop))
        for h in hop:
            goc = h.get("noi_dung") or ""
            td_cu = h.get("tieu_de", "")
            td_moi, moi = tach_tieu_de(td_cu, goc)
            if moi != goc and not moi:
                lk = (h.get("loi_khuyen") or "").strip()
                khac = " ".join(x.get("noi_dung", "") for x in hop if x is not h)
                moi = lk if lk and lk not in khac and lk not in goc else ""
            # Hộp một câu không có "nên làm" riêng: tiêu đề = trọn câu, thân trống (web chỉ hiện tiêu đề) — không lặp
            # tiêu đề, không để mẩu câu.
            if td_moi != td_cu:
                ma = h.get("ma_mau") or ""
                for k, v in list(doi_tieu_de.items()):        # tiêu đề đã đổi ở bước 0 → nối tiếp sang tiêu đề mới
                    if k[0] == ma and v == td_cu:
                        doi_tieu_de[k] = td_moi
                doi_tieu_de[(ma, td_cu)] = td_moi
                h["tieu_de"] = td_moi
            h["noi_dung"] = moi
            if h.get("ma_mau") and h["ma_mau"] not in da_gon:
                da_gon[h["ma_mau"]] = h
    for h in bc.get("cot_loi") or []:
        g = da_gon.get(h.get("ma_mau") or "")
        h["tieu_de"] = doi_tieu_de.get((h.get("ma_mau") or "", h.get("tieu_de", "")), h.get("tieu_de", ""))
        h["noi_dung"] = g["noi_dung"] if g else than_khong_lap_tieu_de(h.get("tieu_de", ""), h.get("noi_dung", "")) \
            or h.get("noi_dung", "")
        if h.get("can_cu"):
            h["can_cu"] = [gon_can_cu_en(x) for x in h["can_cu"]]
    from app import ngon_ngu as _nn  # noqa: PLC0415
    if not _nn.la_viet():
        def _gon_cu_de_quy(x) -> None:
            if isinstance(x, dict):
                if isinstance(x.get("can_cu"), list):
                    x["can_cu"] = [gon_can_cu_en(s) if isinstance(s, str) else s for s in x["can_cu"]]
                for v in x.values():
                    _gon_cu_de_quy(v)
            elif isinstance(x, list):
                for v in x:
                    _gon_cu_de_quy(v)
        _gon_cu_de_quy(bc)
    da: dict[str, str] = {h["ma_mau"]: "cot_loi" for h in bc.get("cot_loi") or [] if h.get("ma_mau")}
    for c in chuong_ds:
        for h in c.get("hop") or []:
            m = h.get("ma_mau")
            if not m:
                continue
            if m in da:
                h["tham_chieu"] = da[m]
            else:
                h.pop("tham_chieu", None)
                da[m] = c["ma"]
    if gon_doan:
        for c in chuong_ds:
            hop = c.get("hop") or []
            doan = c.get("doan") or []
            if len(doan) < 2 or not hop:
                continue
            tieu_de = [_thuong_khong_dau_cau(h["tieu_de"]) for h in hop if len(h.get("tieu_de", "")) >= 12]
            cau_hop = [_thuong_khong_dau_cau(x) for h in hop for x in _cau_cua(h.get("noi_dung", "")) if len(x) >= 25]
            moi = [doan[0]]
            for i, d in enumerate(doan[1:]):
                giu = [x for x in _cau_cua(d) if not any(k in _thuong_khong_dau_cau(x) for k in (*tieu_de, *cau_hop))]
                if quyet(("doan", c.get("ma"), i), bool(giu)):       # EN-ALL: đoạn giữ / bỏ theo bản Việt
                    moi.append(" ".join(giu) if giu else d)
            c["doan"] = moi
    return bc


def lop_doi_thuong(bc: dict) -> list[str]:
    """Mọi chuỗi thuộc lớp đời thường của một báo cáo (hoặc một `doc_que`): tiêu đề, tóm tắt, hộp, câu tự soi, việc nên làm."""
    ra: list[str] = []

    def _hop(h: dict):
        ra.extend([h.get("tieu_de", ""), h.get("noi_dung", ""), h.get("huong_xu_ly") or ""])
        yb = h.get("y_bo_sung") or {}                 # TV-YBS: ý bổ sung gộp vào hộp đang có
        ra.extend([yb.get("noi_dung") or "", yb.get("viec") or ""])

    for h in bc.get("cot_loi") or []:
        _hop(h)
    for k in ("ket_luan", "tom_tat", "cau_tu_soi", "ket"):
        if isinstance(bc.get(k), str):
            ra.append(bc[k])
    for h in bc.get("hop") or []:
        _hop(h)
    for n in bc.get("hanh_dong") or []:
        ra.extend(n.get("viec", []) if isinstance(n, dict) else [])
    for r in bc.get("luu_y_mang") or []:          # MT-ĐS B6: khung "Cần lưu ý ở từng mảng" cũng là lớp đời thường
        ra.extend([r.get("ten", ""), r.get("luu_y") or "", r.get("viec") or "", r.get("ranh_gioi") or ""])
    for c in bc.get("chuong") or []:
        ra.extend([c.get("tieu_de", ""), c.get("tom_tat") or "", c.get("cau_tu_soi") or ""])
        for m in ((c.get("tuong_phan") or {}).get(k) for k in ("manh", "can_tam")):     # NL-1 ý 2
            ra.append((m or {}).get("diem") or "")
        for h in c.get("hop", []):
            _hop(h)
        for h in (c.get("goc_nhin_khac") or {}).get("y") or []:     # TV-YBS: khung "Góc nhìn khác"
            _hop(h)
        for n in c.get("hanh_dong") or []:
            ra.extend(n.get("viec", []) if isinstance(n, dict) else [])
    return [s for s in ra if s]


def cum_cam_chung() -> list[str]:
    """NL-1: Tầng 3 (giọng AI) + Tầng 1 (khoá cứng) của mọi KB đời sống (Tử vi, Kinh Dịch, Phong thuỷ) — chặn ở MỌI chỗ.
    Tầng 2 không nằm ở đây: nó được nói có điều kiện, máy kiểm VỊ TRÍ (`kiem_tang_2`)."""
    from app.kb import kinhdich_doi_song_kb, phongthuy_doi_song_kb, tuvi_doi_song_kb  # noqa: PLC0415
    return list(dict.fromkeys([*tuvi_doi_song_kb.cum_giong_ai(), *tuvi_doi_song_kb.cam_an_toan(),
                               *kinhdich_doi_song_kb.cum_cam_cung(), *phongthuy_doi_song_kb.cum_cam_cung()]))


# Tên chỉ số / thuật ngữ trùng chữ với cụm giọng AI nhưng là tên riêng của mảng (không phải giọng văn) — được phép.
NGOAI_LE = {"thanso": ("sứ mệnh",)}


def _hop_du_dieu_kien(h: dict) -> bool:
    """NL-1 Tầng 2: thân hộp nói được từ nặng khi hộp có căn cứ (thế lá số / sách) VÀ việc nên làm."""
    return bool([c for c in h.get("can_cu") or [] if c]) and bool((h.get("huong_xu_ly") or "").strip())


def _cho_tang_2(bc: dict):
    """(vị trí, chuỗi, được phép) cho mọi chuỗi lớp đời thường — một nguồn cho bộ kiểm (`kiem_tang_2`) và bộ lọc lúc chạy."""
    tre = bc.get("vai_doc") == "cha_me"           # TUOI-16: bài cho cha mẹ đọc hộ — Tầng 2 không ở đâu cả

    def hop(h: dict, noi: str):
        yield f"{noi}.tieu_de", h.get("tieu_de", ""), False
        duoc = not tre and _hop_du_dieu_kien(h)
        yield f"{noi}.noi_dung", h.get("noi_dung", ""), duoc
        yield f"{noi}.huong_xu_ly", h.get("huong_xu_ly") or "", duoc
        yb = h.get("y_bo_sung") or {}       # TV-YBS: ý bổ sung mang việc nên làm riêng (`viec`) + căn cứ của hộp chứa nó
        duoc_yb = not tre and bool([c for c in h.get("can_cu") or [] if c]) and bool((yb.get("viec") or "").strip())
        yield f"{noi}.y_bo_sung", f"{yb.get('noi_dung') or ''} {yb.get('viec') or ''}", duoc_yb

    for k in ("ket_luan", "tom_tat", "cau_tu_soi", "ket"):
        if isinstance(bc.get(k), str):
            yield k, bc[k], False
    for h in bc.get("cot_loi") or []:
        yield from hop(h, "cot_loi")
    for h in bc.get("hop") or []:
        yield from hop(h, "hop")
    for r in bc.get("luu_y_mang") or []:
        yield "luu_y_mang.ten", r.get("ten", ""), False
        yield "luu_y_mang", f"{r.get('luu_y') or ''} {r.get('viec') or ''}", not tre and bool(r.get("viec"))
    for c in bc.get("chuong") or []:
        for k in ("tieu_de", "tom_tat", "cau_tu_soi"):
            yield f"chuong.{k}", c.get(k) or "", False
        for m in ((c.get("tuong_phan") or {}).get(k) for k in ("manh", "can_tam")):
            yield "chuong.tuong_phan", (m or {}).get("diem") or "", False
        for d in c.get("doan") or []:
            yield "chuong.doan", d, False
        yield "chuong.moi_xem", ((c.get("moi_xem") or {}).get("diem_nhan") or ""), False
        for h in c.get("hop") or []:
            yield from hop(h, "hop")
        for h in (c.get("goc_nhin_khac") or {}).get("y") or []:
            yield from hop(h, "goc_nhin_khac")
        for n in c.get("hanh_dong") or []:
            for v in (n.get("viec", []) if isinstance(n, dict) else []):
                yield "hanh_dong", v, not tre


def kiem_tang_2(bc: dict) -> list[tuple[str, str, str]]:
    """NL-1 — [(từ Tầng 2, vị trí, chuỗi)] nằm SAI chỗ: tiêu đề, tóm tắt, thân bài, lời mời chương khoá, hộp thiếu căn cứ
    hoặc thiếu việc nên làm, mọi chỗ trong bài cho trẻ chưa đủ 16 tuổi. Rỗng = đạt."""
    from app.kb import nl1  # noqa: PLC0415
    return [(w, vi, s[:120]) for vi, s, duoc in _cho_tang_2(bc) if s and not duoc for w in nl1.co_tang_2(s)]


def chan_tang_2(bc: dict) -> int:
    """Bộ lọc LÚC CHẠY (máy kiểm thật, không chỉ test): bỏ hộp / đoạn thân bài mang từ Tầng 2 ở chỗ không được phép.
    Quyết theo bản Việt (`quyet`) — bản dịch bỏ đúng cùng hộp. Câu tóm tắt dựng từ tiêu đề hộp nên tự sạch. → số mục bỏ."""
    from app.kb import nl1  # noqa: PLC0415
    tre = bc.get("vai_doc") == "cha_me"

    def sai(h: dict) -> bool:
        if nl1.co_tang_2(h.get("tieu_de", "")):
            return True
        than = f"{h.get('noi_dung', '')} {h.get('huong_xu_ly') or ''}"
        return bool(nl1.co_tang_2(than)) and (tre or not _hop_du_dieu_kien(h))

    bo = 0
    for noi in [bc, *(bc.get("chuong") or [])]:
        for k in ("cot_loi", "hop"):
            if not isinstance(noi.get(k), list):
                continue
            giu = []
            for i, h in enumerate(noi[k]):
                if quyet(("nl1.hop", noi.get("ma"), k, h.get("ma_mau") or i), sai(h)):
                    bo += 1
                else:
                    giu.append(h)
            noi[k] = giu
        if isinstance(noi.get("doan"), list) and noi is not bc:
            giu = []
            for i, d in enumerate(noi["doan"]):
                if quyet(("nl1.doan", noi.get("ma"), i), bool(nl1.co_tang_2(d))):
                    bo += 1
                else:
                    giu.append(d)
            noi["doan"] = giu
    return bo


def kiem_giong_van(bc: dict, ds: list[str] | None = None, mo_dun: str | None = None) -> list[tuple[str, str]]:
    """→ [(cụm cấm, chuỗi chứa nó)] trên lớp đời thường. Rỗng = đạt. `mo_dun` để miễn tên chỉ số riêng (NGOAI_LE).
    NL-1: Tầng 1 + Tầng 3 chặn mọi chỗ; Tầng 2 sai vị trí ("tầng 2 @<vị trí>: <từ>"); gợi ý mua vật phẩm."""
    from app.kb import nl1  # noqa: PLC0415
    from app.kb.tuvi_doi_song_kb import tim_cum_cam  # noqa: PLC0415
    ds = ds if ds is not None else cum_cam_chung()
    mo_dun = mo_dun or bc.get("mo_dun")
    ds = [c for c in ds if c not in NGOAI_LE.get(mo_dun or "", ())]
    loi = []
    for s in lop_doi_thuong(bc):
        for c in tim_cum_cam(s, ds):
            loi.append((c, s[:120]))
        for c in nl1.goi_y_mua(s):
            loi.append((f"gợi ý mua: {c}", s[:120]))
    loi += [(f"tầng 2 @{vi}: {w}", s) for w, vi, s in kiem_tang_2(bc)]
    return loi


# ------------------------------------------------------------------ NL-1 ý 1 + ý 2: sắc bằng chính lá số
# Hộp dùng được cho câu tóm tắt / khối tương phản: hộp riêng của người đọc (không hộp mức chung `.muc.`, không ý bổ sung,
# không "năm nên chú ý", không lời hoàn cảnh), chưa bị hạ / gập.
_MA_CHUNG = (".muc.", ".yb.", ".chu_y.", ".hoan_canh.", ".hoi.", ".cd.")
_HANH = ("Kim", "Mộc", "Thủy", "Thuỷ", "Hỏa", "Hoả", "Thổ")
_TEN_RIENG_EN = frozenset({
    "Metal", "Wood", "Water", "Fire", "Earth",
    "Zi", "BaZi", "Bazi", "I", "I'm", "I've", "I'll", "I'd",
    "Tai", "Hua", "Lu", "Quan", "Ke", "Ji", "Tian", "Di", "Feng", "Qi", "Yin", "Yang",
    "Jia", "Yi", "Bing", "Ding", "Wu", "Geng", "Xin", "Ren", "Gui",
    "Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig",
    "Pythagorean", "Tarot", "Numerology", "Ching",
    "North", "South", "East", "West",
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
})


def _hop_rieng(c: dict, loai: str) -> list[dict]:
    ds = [h for h in c.get("hop") or [] if h.get("loai") == loai and not h.get("tham_chieu") and not h.get("dang_xem_lai")
          and not h.get("it_lien_quan") and not h.get("_chua_dung") and len((h.get("tieu_de") or "").strip()) >= 12
          and not any(m in str(h.get("ma_mau") or "") for m in _MA_CHUNG)]
    return sorted(ds, key=lambda h: -float(h.get("_w") or 0))


def _chon_hop(c: dict, loai: str) -> dict | None:
    """Hộp nặng nhất của loại ấy — chọn theo bản Việt (`quyet` theo mã kiểm chứng) để bản dịch dùng đúng cùng hộp."""
    tot = next(iter(_hop_rieng(c, loai)), None)
    ma = quyet(("nl1.chon", c.get("ma"), loai), (tot or {}).get("ma_mau"))
    return next((h for h in c.get("hop") or [] if h.get("ma_mau") == ma), None) if ma else None


def _cum(tieu_de: str) -> str:
    """Tiêu đề hộp thành một vế câu: bỏ dấu chấm cuối, hạ chữ đầu (trừ tên hành; bản Anh giữ viết hoa tên riêng / danh từ riêng)."""
    from app import ngon_ngu  # noqa: PLC0415
    t = " ".join(tieu_de.split()).rstrip(".… ")
    if not t:
        return t
    tu = t.split(" ")
    if ngon_ngu.la_viet():
        return t if tu[0].rstrip(":,") in _HANH else t[:1].lower() + t[1:]
    dau = tu[0].rstrip(":,;-")
    # Bản Anh: giữ nguyên viết hoa với tên riêng (Metal, Zi Wei, BaZi, I Ching, Tai Sui, Hua Lu, Hua Ji, I ...),
    # từ viết tắt / CamelCase (BaZi, AI), hoặc cụm danh từ riêng viết hoa liên tiếp (hai từ đầu đều viết hoa).
    if (
        dau in _TEN_RIENG_EN
        or (len(dau) >= 2 and any(ch.isupper() for ch in dau[1:]))
        or (len(tu) >= 2 and tu[1][:1].isupper() and tu[1].rstrip(":,;-") not in ("I",))
    ):
        return t
    return t[:1].lower() + t[1:]


def tom_tu_hop(c: dict) -> str | None:
    """NL-1 ý 1 — câu tóm tắt chương dựng từ CHÍNH hộp của người đọc: điểm mạnh nặng nhất + chỗ cần để ý nặng nhất, theo
    mức chương (thuận nói dứt khoát; cần lưu ý nói thẳng + điểm tựa). Câu "Nên …" của hộp KHÔNG chép vào đây (thân bài
    đoạn đầu = câu tóm tắt, và thân bài không chép hộp) — việc nên làm nằm ngay trong hộp. Không thêm dữ kiện ngoài tiêu
    đề hộp. Thiếu hộp riêng → None (dùng câu KB)."""
    from app.kb.loi import L  # noqa: PLC0415
    muc = c.get("muc")
    dm, ly = _chon_hop(c, "diem_manh"), _chon_hop(c, "luu_y")
    if muc not in ("thuan", "can_bang", "can_chu_dong") or not (dm or ly):
        return None
    d = _cum(dm["tieu_de"]) if dm else ""
    v = _cum(ly["tieu_de"]) if ly else ""
    if muc == "thuan":
        return (L("khuon.tom.thuan_hai", f"Đây là mảng thuận của bạn: {d}. Chỉ cần giữ một điều: {v}.", d=d, v=v) if d and v
                else L("khuon.tom.thuan", f"Đây là mảng thuận của bạn: {d}.", d=d) if d
                else L("khuon.tom.thuan_vap", f"Mảng này thuận, chỉ cần giữ một điều: {v}.", v=v))
    if muc == "can_bang":
        return (L("khuon.tom.bang_hai", f"Hai mặt rõ: {d}; còn chỗ dễ vấp là {v}.", d=d, v=v) if d and v
                else L("khuon.tom.bang_manh", f"Điểm tựa rõ nhất ở mảng này: {d}.", d=d) if d
                else L("khuon.tom.bang_vap", f"Chỗ dễ vấp nhất ở mảng này: {v}.", v=v))
    if not v:
        return L("khuon.tom.dong_manh", f"Mảng này cần bạn chủ động, nhưng có điểm tựa: {d}.", d=d)
    cau = L("khuon.tom.dong", f"Mảng này cần bạn chủ động: {v}.", v=v)
    if d:
        cau += " " + L("khuon.tom.dong_tua", f"Điểm tựa: {d}.", d=d)
    return cau


# Sức khoẻ (tiêu đề hộp là nhãn cố định "Phần cơ thể nên chăm sóc"; SK-1 không đưa lên đầu bài) và Năng lượng ngũ hành
# (tiêu đề dạng "Thổ nhiều: …") giữ câu KB.
CHUONG_TUONG_PHAN = ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "hoc_tap", "quan_he")


def tuong_phan(ds_chuong: list[dict]) -> dict | None:
    """NL-1 ý 2 — "mảng mạnh nhất · mảng cần để tâm nhất" đầu bài: chương Thuận lợi có điểm mạnh nặng nhất và chương Cần
    lưu ý có chỗ vấp nặng nhất (chỉ ĐỌC mức đã chấm + tiêu đề hộp). Không có chương Thuận lợi thì không bịa "mạnh nhất".
    Chỉ tên chương + mức + một tiêu đề hộp (như lời mời chương khoá — SAO-2 không lộ thân chương)."""
    from app.kb.loi import L  # noqa: PLC0415

    def chon(muc: str, loai: str):
        tot = None
        for c in ds_chuong:
            if c.get("ma") not in CHUONG_TUONG_PHAN or c.get("muc") != muc:
                continue
            h = _chon_hop(c, loai)
            if h and (tot is None or float(h.get("_w") or 0) > float(tot[1].get("_w") or 0)):
                tot = (c, h)
        if not tot:
            return None
        c, h = tot
        return {"ma": c["ma"], "ten": c.get("tieu_de", ""), "muc": muc, "nhan_muc": c.get("nhan_muc"),
                "diem": h["tieu_de"].strip().rstrip(".") + "."}

    manh, tam = chon("thuan", "diem_manh"), chon("can_chu_dong", "luu_y")
    if not manh and not tam:
        return None
    return {"manh": manh, "can_tam": tam,
            "nhan_manh": L("khuon.tp.manh", "Mảng mạnh nhất"), "nhan_tam": L("khuon.tp.tam", "Mảng cần để tâm nhất")}


def ap_tom_tu_hop(ds_chuong: list[dict], tien_to: str, phai: str, kieu: str = "hop") -> None:
    """Đặt câu tóm tắt chương (ý 1) + mã kiểm chứng của câu ấy (ý 4: `<tiền tố>.<chương>.tom.<hop|kb>.<mức>` — đo
    "Đúng với mình" của câu dựng từ hộp so với câu KB cũ). `kieu="kb"` giữ câu KB (công tắc quản trị để có mốc so)."""
    for c in ds_chuong:
        if c.get("ma") not in CHUONG_TUONG_PHAN or c.get("muc") not in ("thuan", "can_bang", "can_chu_dong"):
            continue
        moi = tom_tu_hop(c) if kieu == "hop" else None
        cu = c.get("tom_tat")
        dung = quyet(("nl1.tom", c["ma"]), bool(moi)) and bool(moi)
        if dung:
            c["tom_tat"] = moi
            if c.get("doan") and c["doan"][0] == cu:      # đoạn đầu = câu tóm tắt (lời mời SAO-2 / diễn đạt AI)
                c["doan"][0] = moi
        nguon = "hop" if dung else "kb"
        c["tom_kc"] = {"ma_mau": f"{tien_to}.{c['ma']}.tom.{nguon}.{c['muc']}", "phai": phai}
