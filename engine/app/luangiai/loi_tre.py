# -*- coding: utf-8 -*-
"""CUA-TRE — MỘT cửa cho bài luận của người chưa đủ 16 tuổi tròn (TUOI-16: bài cha mẹ đọc hộ).

Lời KB các mảng (Tử vi, Bát tự, Chân dung) phần lớn viết cho người lớn: "cha mẹ hoặc sếp", "đồng nghiệp", "khám tim mạch,
đo huyết áp", "góp vốn", "cưới hỏi"… Thay vì vá từng tệp KB, bài trẻ đi qua một bộ lọc chung ở cuối, chỉ đọc KB
`loi_tre_kb.json`:
- `thay`: cụm người lớn nói lại cho tuổi đi học ("sếp" → "thầy cô", "đồng nghiệp" → "bạn cùng lớp"…), áp cho mọi chuỗi;
- `gap`: hộp còn chuyện người lớn sau khi nói lại (vay, góp vốn, hôn nhân, chỗ làm…) → gập vào "Ít liên quan lúc này"
  (`it_lien_quan`, như HC-2c — không xoá, không đổi mức / nhãn / mã kiểm chứng); câu lẻ (tóm tắt, đoạn, dòng năm) còn chuyện
  người lớn thì bỏ câu ấy (dòng năm: bỏ trường).
Giai đoạn / năm mà người ấy đã đủ 16 tuổi tròn giữ nguyên lời (đó là lúc đã lớn). Chỉ bản Việt (bản Anh chưa có danh sách)."""
from __future__ import annotations

import re

from app import config, ngon_ngu
from app.kb import nap

_TRUONG_HOP = ("tieu_de", "noi_dung", "huong_xu_ly", "loi_khuyen", "nhan", "viec", "luu_y")


@nap.nho
def _kb() -> dict:
    return nap.doc("loi_tre_kb.json")


def _rx() -> re.Pattern | None:
    g = _kb().get("gap")
    return re.compile(g, re.I) if g else None


@nap.nho
def _cap_thay() -> list:
    """Bản Việt: `thay` trong KB. Ngôn ngữ khác: danh sách RIÊNG `loi_tre_thay.json` (lời của họ khác câu chữ nên số cặp cũng khác — đi qua bản
    phủ thì bị cắt còn đúng số cặp tiếng Việt)."""
    return nap.rieng("loi_tre_thay.json").get("thay") or _kb().get("thay") or []


def thay(s: str) -> str:
    """Cặp viết thường chữ đầu trong KB cũng khớp khi cụm ấy đứng đầu câu ("dồn sức…" ↔ "Dồn sức…")."""
    for a, b in _cap_thay():
        for x, y in ((a, b), (a[:1].upper() + a[1:], b[:1].upper() + b[1:])):
            if x in s:
                s = s.replace(x, y)
    return s


def con_nguoi_lon(s: str | None) -> bool:
    rx = _rx()
    return bool(s) and rx is not None and bool(rx.search(s))


# Câu sách xưa (Nhân tướng, Chỉ tay) theo chủ đề người lớn — bài của người chưa đủ 16 tuổi không nhận (mã chủ đề của
# khuôn SX-C: tiền bạc, việc làm, tình duyên, con cái, nhà đất, giấy tờ – kiện tụng).
CHU_DE_NGUOI_LON = frozenset({"tien_bac", "cong_viec", "tinh_duyen", "con_cai", "nha_cua", "giay_to"})
# Cụm người lớn riêng của lời sách (chưa có trong `gap` chung — không thêm vào `gap` để khỏi đổi bài các mảng khác).
_GAP_SACH = re.compile(r"(?<![\w])(con cháu|vợ|chồng|bạn đời|của cải|có của|làm giàu|giàu có|quan chức|làm quan|"
                       r"spouse|husband|wife|children|wealth|career|salary)(?![\w])", re.I)


def muc_nguoi_lon(m: dict) -> bool:
    """Một câu sách xưa (mục khuôn SX-C, KB hay đã dựng) nói chuyện người lớn: theo `chu_de`, hoặc lời còn cụm người lớn."""
    if m.get("chu_de") in CHU_DE_NGUOI_LON:
        return True
    for k in ("y", "ham_y", "viec", "loi"):
        v = m.get(k)
        if isinstance(v, str) and (con_nguoi_lon(thay(v)) or _GAP_SACH.search(v)):
            return True
    return False


def loc_khoi_sach(khoi: dict | None) -> dict | None:
    """Khối "Sách xưa nói gì" (`sach_ghi_mon.khoi`) cho bài trẻ: bỏ mục chuyện người lớn, bỏ nhóm rỗng; không còn gì → None."""
    if not khoi:
        return khoi
    nhom = []
    for i, n in enumerate(khoi.get("nhom") or []):
        # bỏ / giữ theo bản Việt (bản Anh cùng cấu trúc khối, quyết theo vị trí) — số mục hai bản như nhau
        muc = [m for j, m in enumerate(n.get("muc") or []) if not _q(("sach", i, j), muc_nguoi_lon(m))]
        if muc:
            nhom.append({**n, "muc": muc})
    if not any(n.get("ma") != "dan" for n in nhom):
        return None
    return {**khoi, "nhom": nhom, "so_muc": sum(len(n["muc"]) for n in nhom)}


def _q(khoa: tuple, gia_tri):
    """Quyết định theo bản Việt (EN-ALL "bản Việt quyết"): bản Anh lấy đúng các quyết định gập / bỏ của bản Việt."""
    from app.luangiai import doi_song_khuon as kh  # noqa: PLC0415
    return kh.quyet(("loi_tre",) + khoa, gia_tri)


def nam_nay(x: dict) -> dict:
    """DUYET-12: ô "năm nay" của hai bản đồ lá số (`mang`, `y`, `nen_tranh`, `nen_lam`) cho người chưa đủ 16 tuổi: nói lại; câu
    còn chuyện người lớn thì bỏ câu ấy."""
    for k in ("mang", "y", "nen_tranh", "nen_lam"):
        if isinstance(x.get(k), str):
            x[k] = _cau(thay(x[k])) or ("" if k == "mang" else None)
            if x[k] is None:
                x.pop(k)
    return x


def _chuoi(o):
    if isinstance(o, str):
        return thay(o)
    if isinstance(o, list):
        return [_chuoi(x) for x in o]
    if isinstance(o, dict):
        return {k: (v if k in ("ma_mau", "ma", "can_cu", "phai", "muc", "loai", "loai_goc") else _chuoi(v)) for k, v in o.items()}
    return o


def _hop(h: dict, khoa: tuple) -> dict:
    h = _chuoi(h)
    if isinstance(h.get("lop"), list):       # hộp tháng của Thời gian tới: hàng cách xem còn chuyện người lớn thì bỏ hàng ấy
        h["lop"] = [x for i, x in enumerate(h["lop"]) if not _q(khoa + ("lop", i), con_nguoi_lon(x.get("loi")) or con_nguoi_lon(x.get("tieu")))]
    if ".tong_hop." in (h.get("ma_mau") or ""):
        # RIÊNG-2: hộp GOM ("Ba việc nên làm"…) chỉ bỏ CÂU lệch tuổi, giữ hộp — gập cả hộp thì cha mẹ mất luôn hai việc hợp tuổi
        con = {k: _cau(h[k]) for k in ("noi_dung", "huong_xu_ly") if isinstance(h.get(k), str)}
        if _q(khoa + ("gom",), bool((con.get("noi_dung") or "").strip()) and not con_nguoi_lon(h.get("tieu_de"))):
            h.update(con)
            return h
    if _q(khoa, any(con_nguoi_lon(h.get(k)) for k in _TRUONG_HOP if isinstance(h.get(k), str))):
        h["it_lien_quan"] = True
    return h


def _cau(s: str) -> str:
    """Bỏ câu (theo dấu chấm) còn chuyện người lớn."""
    if not con_nguoi_lon(s):
        return s
    cau = re.split(r"(?<=[.!?])\s+|(?<=[。！？])\s*", s)
    return " ".join(c for c in cau if not con_nguoi_lon(c))


def cau(s: str) -> str:
    """Một câu / đoạn rời cho người chưa đủ 16 tuổi: nói lại, rồi bỏ câu còn chuyện người lớn."""
    return _cau(thay(s))


def _sap(ds: list[dict]) -> list[dict]:
    return [h for h in ds if not h.get("it_lien_quan")] + [h for h in ds if h.get("it_lien_quan")]


def gap_truoc(ds_chuong: list[dict], tuoi_nay: int, ns: str = "") -> None:
    """Gập hộp chuyện người lớn TRƯỚC khi chọn "Điều quan trọng nhất" (cốt lõi chép hộp của chương) — để cốt lõi bài trẻ
    không chép lại hộp đã gập. `ap` ở cuối bài làm nốt phần còn lại (cùng khoá quyết định)."""
    if tuoi_nay >= config.TUOI_NGUOI_LON:
        return
    for c in ds_chuong:
        if isinstance(c.get("hop"), list):
            c["hop"] = [_hop(h, (ns, "truoc", c.get("ma"), i)) for i, h in enumerate(c["hop"])]


_KHOA_CHU = frozenset({"loi", "loi_chu_y", "nhom", "noi_dung", "tieu_de", "y", "viec"})


def _nguyen_khoi(o):
    """Nói lại mọi trường CHỮ trong một khối lồng nhau (khoá mã, tên sách, câu Hán giữ nguyên)."""
    if isinstance(o, list):
        return [_nguyen_khoi(x) for x in o]
    if isinstance(o, dict):
        return {k: thay(v) if k in _KHOA_CHU and isinstance(v, str) else _nguyen_khoi(v) if isinstance(v, (dict, list)) else v for k, v in o.items()}
    return o


def ap(bc: dict, tuoi_nay: int, ns: str = "") -> dict:
    """Lọc bài `doi_song_1` cho trẻ (`tuoi_nay` = tuổi tròn ở ngày xem); người đủ 16 tuổi → trả nguyên. Bản Anh: nói lại
    chỉ có ở bản Việt, còn quyết định gập / bỏ (đổi cấu trúc bài) theo đúng bản Việt (`_q`) — `ns` tách khoá giữa các
    bài lồng nhau (Chân dung mượn Tử vi / Bát tự)."""
    if tuoi_nay >= config.TUOI_NGUOI_LON:
        return bc
    for c in bc.get("chuong") or []:
        if c.get("khoa"):
            continue
        cm = (ns, c.get("ma"))
        for k in ("tieu_de", "cau_hoi", "cau_tu_soi"):
            if isinstance(c.get(k), str):
                c[k] = thay(c[k])
        mx = c.get("moi_xem")
        if isinstance(mx, dict) and isinstance(mx.get("cau_hoi"), str):
            mx["cau_hoi"] = thay(mx["cau_hoi"])
        if isinstance(mx, dict) and isinstance(mx.get("diem_nhan"), (str, list)):
            dn = mx["diem_nhan"]
            mx["diem_nhan"] = thay(dn) if isinstance(dn, str) else [thay(x) if isinstance(x, str) else x for x in dn]
        if isinstance(c.get("tom_tat"), str):
            c["tom_tat"] = _cau(thay(c["tom_tat"]))
        if isinstance(c.get("doan"), list):
            moi = []
            for i, d in enumerate(c["doan"]):
                v = _cau(thay(d)) if isinstance(d, str) else d
                if not _q(cm + ("doan", i), not v):
                    moi.append(v or d)
            c["doan"] = moi or [_kb()["doan_tre"]]      # không để chương rỗng đoạn
        if isinstance(c.get("hop"), list):
            c["hop"] = _sap([_hop(h, cm + ("hop", i)) for i, h in enumerate(c["hop"])])
        for k in ("goc_nhin_khac", "cach_doc"):        # thẻ phụ ("Góc nhìn khác", "Các cách đọc khác"): bỏ thẻ người lớn
            o = c.get(k)
            ds_k = "y" if k == "goc_nhin_khac" else "the"
            if isinstance(o, dict) and isinstance(o.get(ds_k), list):
                giu = []
                for i, t in enumerate(o[ds_k]):
                    x = _hop(t, cm + (k, i))
                    bo = _q(cm + (k, "bo", i), bool(x.get("it_lien_quan"))
                            or con_nguoi_lon(x.get("loi") if isinstance(x.get("loi"), str) else None))
                    if not bo:
                        x.pop("it_lien_quan", None)
                        giu.append(x)
                o[ds_k] = giu
                if not giu:                     # không để khối thẻ rỗng
                    c.pop(k)
        for k in ("can_cu_sach", "sao_luu", "bieu_do"):       # khối phụ của chương: chỉ nói lại, không bỏ
            if c.get(k):
                c[k] = _nguyen_khoi(c[k])
        for g in c.get("dong_nam") or []:
            if (g.get("tuoi") or 0) - 1 >= config.TUOI_NGUOI_LON:    # năm đã lớn: giữ lời
                continue
            for k in ("y", "mang", "nen_tranh", "nen_lam"):
                if isinstance(g.get(k), str):
                    v = thay(g[k])
                    if _q(cm + ("nam", g.get("nam"), k), con_nguoi_lon(v)):
                        g[k] = _kb()["y_tre"].format(nam=g["nam"]) if k == "y" else None
                    else:
                        g[k] = v
            for j, co in enumerate(g.get("co") or []):
                for k in ("y", "tranh", "lam"):
                    if isinstance(co.get(k), str):
                        v = thay(co[k])
                        if _q(cm + ("co", g.get("nam"), j, k), con_nguoi_lon(v)):
                            co.pop(k)
                        else:
                            co[k] = v
    for g in bc.get("thoi_gian_bieu") or []:
        if (g.get("tu_tuoi") or 0) >= config.TUOI_NGUOI_LON:
            continue
        for k in ("chu_de", "mot_cau", "de_vap"):
            if isinstance(g.get(k), str):
                v = thay(g[k])
                g[k] = _cau(v) if k != "chu_de" else v
    # "Cần lưu ý ở từng mảng" và "Điều quan trọng nhất" giữ số dòng (hợp đồng của khung — TUOI-16b đã chọn dòng cho trẻ):
    # chỉ nói lại; cụm còn sót được bắt ở cửa máy `tests/test_cua_tre.py` để thêm vào `thay`.
    if isinstance(bc.get("luu_y_mang"), list):
        bc["luu_y_mang"] = [_chuoi(m) for m in bc["luu_y_mang"]]
    if isinstance(bc.get("cot_loi"), list):
        bc["cot_loi"] = [_chuoi(h) for h in bc["cot_loi"]]
    return bc


def hoi(kq: dict, cau_hoi: str, d_sinh, ngay_xem, cung: list[str] | None = None) -> dict:
    """CUA-TRE ở hỏi đáp Tử vi / Bát tự: lá số của người chưa đủ 16 tuổi tròn + câu hỏi chuyện người lớn (tình cảm, hôn
    nhân, con cái, tiền, công việc — hoặc phân loại rơi vào cung Phu Thê / Tử Nữ) → lời cho cha mẹ, không đọc mảng ấy.
    Câu đặc biệt (khủng hoảng, từ chối, dẫn hướng) giữ nguyên lời an toàn."""
    from app.luangiai import hoan_canh as hc  # noqa: PLC0415
    from app.hoidap import hieu_ban_ngu  # noqa: PLC0415
    from app.kb.loi import L  # noqa: PLC0415
    if not d_sinh or not (ngon_ngu.la_viet() or hieu_ban_ngu.co_kho()) or (kq.get("phan_loai") or {}).get("xu_ly") in ("an_toan", "tu_choi_nhe", "dan_huong"):
        return kq
    d = d_sinh.date() if hasattr(d_sinh, "date") and callable(d_sinh.date) else d_sinh
    tuoi = hc.tuoi_tron(d, ngay_xem)
    if tuoi >= config.TUOI_NGUOI_LON:
        return kq
    m = re.search(_kb()["hoi_chu_de"], cau_hoi or "", re.I)
    if not m and not (set(cung or []) & {"Phu Thê", "Tử Nữ"}):
        return kq
    w = m.group(1).lower() if m else ""
    ma = ("con_cai" if w in ("con cái", "sinh con") else
          "tien_viec" if w in ("đầu tư", "vay", "lương", "sếp", "kinh doanh", "làm ăn", "công việc", "sự nghiệp",
                                      "làm giàu", "tiền bạc", "thăng tiến") else "tinh_cam")
    chu_de = {"con_cai": L("hoi.tre.con_cai", "con cái"), "tien_viec": L("hoi.tre.tien_viec", "tiền bạc, công việc"),
              "tinh_cam": L("hoi.tre.tinh_cam", "tình cảm, hôn nhân")}[ma]
    return {**kq, "cau_tra_loi": _kb()["hoi_tra_loi"].format(tuoi=config.TUOI_NGUOI_LON, chu_de=chu_de),
            "truc_quan": [], "hoi_tiep": list(_kb()["hoi_tiep"]), "cua_tre": True}
