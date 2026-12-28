# -*- coding: utf-8 -*-
"""RIÊNG-1 — MỘT cửa cho bài luận của người từ 60 tuổi tròn (`config.TUOI_CAO`, chủ dự án 2026-12-23).

Từ tuổi này bài không còn lời về công việc, học hành; trọng tâm là sức khoẻ, gia đình, con cháu, nghỉ ngơi, hưởng thụ:
- lời của giai đoạn mười năm, của năm, của tháng lấy ô riêng cho tuổi cao (`dai_han`, `van`, `thang`, `van_han_*`) — áp theo tuổi
  CỦA GIAI ĐOẠN / NĂM ấy, nên người 50 tuổi đọc tới năm mình 63 cũng không gặp chuyện thăng tiến;
- bài Luận giải toàn bộ bỏ chương Công việc, Cách học; thêm chương "Nghỉ ngơi & hưởng thụ" (`an_nhan_tuvi` / `an_nhan_battu`);
- câu còn sót chuyện việc làm, học hành thì nói lại (`thay`), không nói lại được thì bỏ câu / hộp ấy (`bo`).
Không đổi mức nào. KB `tuoi_cao_kb.json` (+ bản phủ `en/`); bản Anh theo quyết định bỏ hộp của bản Việt."""
from __future__ import annotations

import re

from app import config
from app.kb import nap
from app.kb import ten as _ten
from app.kb.loi import L, danh_sach

CHUONG_BO = frozenset({"su_nghiep", "hoc_tap"})
MANG_BO = frozenset({"cong_viec"})
NGUOI_BO = frozenset({"sep"})
DAN_GIAN_BO = frozenset({"truoc_cuoi", "cuoi_muon", "hai_le", "cau_duyen", "ban_khoan", "cha_me_nuoi"})
CHUONG_UU_TIEN = ("tong_quan", "gia_dinh", "an_nhan", "tinh_cam")      # "Điều quan trọng nhất"



@nap.nho
def _kb() -> dict:
    return nap.doc("tuoi_cao_kb.json")


def cao(tuoi: int | None) -> bool:
    return tuoi is not None and tuoi >= config.TUOI_CAO


# ------------------------------------------------------------------ lời theo giai đoạn / năm / tháng
def dai_han(cung: str) -> dict:
    return _kb()["dai_han"].get(cung) or {}


def van_han_tv(loai: str, cung: str) -> dict:
    return _kb()["van_han_tv"]["loc" if loai in ("loc_nhap", "song_loc") else "ky"].get(cung) or {}


def van(tt: str) -> dict:
    return _kb()["thap_than"].get(tt) or {}


def thang(tt: str) -> str | None:
    return van(tt).get("thang")


def van_han_bt(tt: str, loai: str) -> dict:
    o = van(tt)
    return {"mang": o["mang"], **(o.get(loai) or {})} if o else {}


def nam_ca_nhan(so: int) -> dict:
    return _kb()["nam_ca_nhan"].get(str(so)) or {}


def thang_ca_nhan(so: int) -> dict:
    return _kb()["thang_ca_nhan"].get(str(so)) or {}


def ten_chuong(ma: str) -> tuple[str, str]:
    t = _kb()["chuong"][ma]
    return t["tieu_de"], t["cau_hoi"]


def ngay_dep() -> dict:
    return _kb()["ngay_dep"]


# ------------------------------------------------------------------ cửa cuối: nói lại, bỏ câu
def _q(khoa: tuple, gia_tri):
    from app.luangiai import doi_song_khuon as kh  # noqa: PLC0415
    return kh.quyet(("loi_cao_tuoi",) + khoa, gia_tri)


def _rx() -> re.Pattern | None:
    b = _kb().get("bo")
    return re.compile(b, re.I) if b else None


def con_viec(s) -> bool:
    rx = _rx()
    return isinstance(s, str) and rx is not None and bool(rx.search(s))


@nap.nho
def _cap() -> list:
    k = _kb()
    return list(k.get("thay") or []) + [tuple(d.split(" => ", 1)) for d in (k.get("thay_chu") or "").split("\n") if " => " in d]


def thay(s: str) -> str:
    for a, b in _cap():
        for x, y in ((a, b), (a[:1].upper() + a[1:], b[:1].upper() + b[1:])):
            if x in s:
                s = s.replace(x, y)
    return re.sub(r"\blương( hưu){2,}", "lương hưu", s)      # chạy hai lượt (trước cốt lõi, cuối bài) không nối thêm


def cau(s: str) -> str:
    """Nói lại rồi bỏ câu (theo dấu chấm) còn chuyện việc làm / học hành."""
    s = thay(s)
    if not con_viec(s):
        return s
    return " ".join(c for c in re.split(r"(?<=[.!?])\s+|(?<=[。！？])\s*", s) if not con_viec(c))


def _giu(khoa: tuple, s: str) -> str:
    """`cau` cho đoạn được phép biến mất: giữ hay bỏ quyết theo bản Việt (bản Anh cùng số đoạn, chỉ khác chữ)."""
    v = cau(s)
    return "" if _q(khoa, not v) else v or thay(s)


_TRUONG = ("noi_dung", "huong_xu_ly", "loi_khuyen")


def _hop(h: dict, khoa: tuple) -> dict | None:
    """Hộp đã nói lại; None khi tiêu đề nói chuyện việc làm hoặc bỏ câu xong thì không còn ý."""
    td = thay(h.get("tieu_de") or "")
    if isinstance(h.get("lop"), list):            # hộp tháng của Thời gian tới: hàng cách xem
        h = {**h, "lop": [x for x in ({**x, **{k: cau(x[k]) for k in ("loi", "tieu") if isinstance(x.get(k), str)}} for x in h["lop"])
                          if x.get("loi") or x.get("tieu")]}
        for x in h["lop"]:                        # hàng lá số có mức mà lời việc làm vừa bị bỏ: thay bằng lời nhịp sống theo mức
            if x.get("muc") and not x.get("loi"):
                x["loi"] = _kb()["thang_chung"].get(x["muc"], "")
    ra = {**h, "tieu_de": td, **{k: cau(h[k]) for k in _TRUONG if isinstance(h.get(k), str)}}
    if isinstance(h.get("cau_tu_soi"), str) and con_viec(thay(h["cau_tu_soi"])):
        ra["cau_tu_soi"] = _kb()["tu_soi_chung"]
    y = h.get("y_bo_sung")                        # TV-YBS: ý đọc thêm gắn trong hộp
    if isinstance(y, (dict, list)):
        ds = [y] if isinstance(y, dict) else y
        ds = [{**x, **{k: _giu(khoa + ("yb", i, k), x[k]) for k in ("noi_dung", "viec") if isinstance(x.get(k), str)}} for i, x in enumerate(ds)]
        ds = [x for x in ds if x.get("noi_dung")]
        ra["y_bo_sung"] = (ds[0] if ds else None) if isinstance(y, dict) else ds
        if not ra["y_bo_sung"]:
            ra.pop("y_bo_sung")
    dau = re.split(r"(?<=[.!?])\s+|(?<=[。！？])\s*", thay(h.get("noi_dung") or ""))[0]      # câu mở đã nói chuyện việc làm → phần sau mất chỗ dựa
    mat = con_viec(dau) and not (h.get("loai") in ("diem_manh", "cot_loi") and ra.get("noi_dung") is not None and td and not con_viec(td) and len(td) > 40)
    if h.get("loai") == "luu_y" and h.get("noi_dung") and not ra.get("huong_xu_ly"):   # việc nên làm bị bỏ: còn từ hai câu
        con = [x for x in re.split(r"(?<=[.!?])\s+|(?<=[。！？])\s*", ra.get("noi_dung") or "") if x and x.rstrip(". ") != td.rstrip(". ")]
        if len(con) >= 2:                                                              # thì câu cuối là lời dặn, không thì bỏ hộp
            ra["huong_xu_ly"] = con[-1]
        else:
            mat = True
    if h.get("loai") == "thoi_diem" and ".nam_nay.thang" in (h.get("ma_mau") or "") and mat and not con_viec(td):
        # tháng vẫn phải có mặt đủ ba tháng: lời việc làm của tháng thay bằng lời nhịp sống theo mức tháng
        ra["noi_dung"], mat = _kb()["thang_chung"].get(h.get("muc") or "can_bang", ""), False
    return None if _q(khoa, con_viec(td) or mat) else ra


def truoc(ds_chuong: list[dict], tuoi: int | None, ns: str) -> None:
    """Trước khi chọn "Điều quan trọng nhất": hộp chuyện việc làm bỏ khỏi chương (cốt lõi không chép lại hộp ấy)."""
    if not cao(tuoi):
        return
    for c in ds_chuong:
        if isinstance(c.get("hop"), list):
            c["hop"] = [x for i, h in enumerate(c["hop"]) if (x := _hop(h, (ns, "truoc", c["ma"], i))) is not None]


def _luan_hoi(lh: dict, khoa: tuple) -> None:
    giu = []
    for i, t in enumerate(lh.get("tra_loi") or []):
        d = _kb()["doi_cau"].get(t["ma"]) or {}      # câu hỏi hợp tuổi hơn (vd cha mẹ: nhìn lại), theo đúng nhãn đã chấm
        t = {**t, **({"cau": d["cau"], "tra_loi": d[t["nhan"]][0], "giai_thich": d[t["nhan"]][1]} if t.get("nhan") in d else {})}
        x = {**t, "cau": thay(t["cau"]), "tra_loi": cau(t["tra_loi"]), "giai_thich": cau(t.get("giai_thich") or "")}
        if not _q(khoa + ("tl", i), t["ma"] in _kb()["hoi_bo"] or con_viec(x["cau"]) or not x["tra_loi"]):
            giu.append(x)
    if "tra_loi" in lh:
        lh["tra_loi"] = giu
        lh["tra_loi"].sort(key=lambda t: t["ma"] == "cha_me")        # con cháu, anh em trước; cha mẹ sau
    for x in lh.get("dong_mang") or []:
        if isinstance(x.get("y"), str):
            x["y"] = thay(x["y"])
    if "nguoi" in lh:
        lh["nguoi"] = [n for n in lh["nguoi"] if n.get("ma") not in NGUOI_BO]
        for n in lh["nguoi"]:
            _nguoi(n)
    g = lh.get("hoa_giai") or {}
    if isinstance(g.get("dan_gian"), list):          # tập quán chuyện cưới xin, nuôi con nhỏ không còn hợp tuổi này
        from app.luangiai.hoan_canh import _ma_dan_gian  # noqa: PLC0415
        g["dan_gian"] = [x for x in g["dan_gian"] if _ma_dan_gian().get(x.get("loi", "")) not in DAN_GIAN_BO]
    for k, ds in g.items():
        if isinstance(ds, list):
            g[k] = [y for i, x in enumerate(ds) if (y := _muc(x)) and not _q(khoa + ("hg", k, i), False)]


def _muc(x):
    """Dòng hoá giải (chuỗi) hoặc mục tập quán ({loi, …}); None khi cả dòng nói chuyện việc làm."""
    if isinstance(x, str):
        return cau(x) or None
    if isinstance(x, dict) and isinstance(x.get("loi"), str):
        v = cau(x["loi"])
        return {**x, "loi": v} if v else None
    return x


def _nguoi(n: dict) -> None:
    if isinstance(n.get("ten"), str):
        n["ten"] = thay(n["ten"])
    if n.get("ma") == "cha_me":                 # lời dặn cách ở với cha mẹ hôm nay không còn hợp phần đông người đọc tuổi này
        n["song_chung"], n["ban_voi_ho"], n["ho_voi_ban"] = "", [], []
    for k in ("chan_dung", "song_chung"):
        if isinstance(n.get(k), str):
            n[k] = cau(n[k])
    for k in ("ban_voi_ho", "ho_voi_ban"):
        if isinstance(n.get(k), list):
            n[k] = [v for v in (cau(x) for x in n[k]) if v]


def _sao_luu(o: dict, km: tuple) -> None:
    """Khối "Năm … nhìn theo sao lưu" (EN-5.2): bỏ mục nói chuyện việc làm."""
    for k in ("muc", "ket_hop"):
        if isinstance(o.get(k), list):
            ds = [{**x, **{f: _giu(km + ("sl", k, i, f), x[f]) for f in ("loi", "nen_lam") if isinstance(x.get(f), str)}}
                  for i, x in enumerate(o[k])]
            o[k] = [x for x in ds if x.get("loi")]
    for k in ("loi_chu_y", "kep_loc"):
        if isinstance(o.get(k), str):
            o[k] = _giu(km + ("sl", k), o[k]) or None


def _them_loi(bc: dict, ns: str) -> None:
    """Điều người tuổi này mong đọc mà bài gốc không có: khám gì mỗi năm, để lại cho con, với các cháu, lời yên lòng ở chương mười
    năm tới. Mức của hai câu hỏi về con cháu đọc từ thẻ "Con cái" đã chấm (không chấm thêm gì)."""
    if ns not in ("tv", "bt"):
        return
    from app.luangiai import doi_song_khuon as kh  # noqa: PLC0415
    ch = {c["ma"]: c for c in bc.get("chuong") or []}
    con = next((n for n in bc.get("nguoi_quanh") or [] if n.get("ma") == "con"), None)
    tien, them = ("ds.bt" if ns == "bt" else "ds"), _kb()["them"]
    if con and con.get("muc") in ("thuan", "can_bang", "can_chu_dong"):
        for ma, chuong in (("cac_chau", "gia_dinh"), ("de_lai", "tien_bac")):
            lh, o = (ch.get(chuong) or {}).get("luan_hoi"), them[ma]
            if lh and not any(t["ma"] == ma for t in lh["tra_loi"]):
                x = _hoi(ma, con["muc"], o["cau"], *o[con["muc"]], list(con.get("can_cu") or [])[:2], tien, con["muc"])
                lh["tra_loi"].append({**x, "ma_mau": f"{tien}.{chuong}.hoi.{ma}.{con['muc']}"})
    sk = ch.get("suc_khoe")
    if sk and isinstance(sk.get("hop"), list):
        sk["hop"].append(kh.hop("loi_khuyen", *them["kham"], can_cu=[L("cao.kham_cu", "Lời nhắc chung cho người từ 60 tuổi, không lấy từ lá số")],
                                ma=f"{tien}.suc_khoe.kham_tuoi_cao.khuyen"))
    vh = ch.get("van_han")
    if vh and isinstance(vh.get("tom_tat"), str) and any(g.get("muc") == "can_chu_dong" for g in vh.get("dong_nam") or []):
        cu, vh["tom_tat"] = vh["tom_tat"], f"{vh['tom_tat']} {them['yen_long']}"
        if (vh.get("doan") or [None])[0] == cu:              # thân bài luôn mở bằng đúng câu tóm tắt (lời mời SAO-2 cắt từ đây)
            vh["doan"] = [vh["tom_tat"], *vh["doan"][1:]]
    tc = ch.get("tinh_cam")
    if tc and not tc.get("khung_khai"):
        tc["khung_khai"] = them["mot_minh"]


_MOT_MINH = frozenset({"goa", "ly_hon", "tung_ket_hon", "doc_than"})
_HOI_CON = frozenset({"o_voi_con", "cac_chau", "de_lai", "con_cai"})


def _theo_khai(bc: dict, khai: dict | None, ten: dict) -> dict:
    """Điều người đọc TỰ KHAI (HC-2): chưa có con thì không hỏi chuyện con cháu; đang một mình thì chương tình cảm mang tên khác.
    → bảng tên chương để dùng. Không đổi mức, không mang giá trị khai ra đầu ra."""
    if (khai or {}).get("con_cai") == "chua_co":
        for c in bc.get("chuong") or []:
            lh = c.get("luan_hoi")
            if isinstance(lh, dict) and lh.get("tra_loi"):
                lh["tra_loi"] = [t for t in lh["tra_loi"] if t["ma"] not in _HOI_CON]
            if isinstance(lh, dict) and lh.get("nguoi"):
                lh["nguoi"] = [n for n in lh["nguoi"] if n.get("ma") != "con"]
            if c.get("ma") == "gia_dinh":
                c["khung_khai"] = _kb()["them"]["khong_con"]
        if isinstance(bc.get("nguoi_quanh"), list):
            bc["nguoi_quanh"] = [n for n in bc["nguoi_quanh"] if n.get("ma") != "con"]
        ten = {**ten, "gia_dinh": ten["gia_dinh_khong_con"]}
    return {**ten, "tinh_cam": ten["tinh_cam_mot_minh"]} if (khai or {}).get("tinh_trang") in _MOT_MINH else ten


def ap(bc: dict, tuoi: int | None, ns: str, khai: dict | None = None) -> dict:
    """Bước cuối của bài Luận giải toàn bộ: tên chương, thứ tự chương, mọi câu còn sót."""
    if not cao(tuoi):
        return bc
    nam_vui(bc, "ds.bt" if ns == "bt" else "ds")
    _them_loi(bc, ns)
    ten = _theo_khai(bc, khai, _kb()["chuong"])
    for c in bc.get("chuong") or []:
        km = (ns, c.get("ma"))
        t = (ten.get(c["ma"]) or {}) if ns in ("tv", "bt") else {}
        for k in ("tieu_de", "cau_hoi"):
            if t.get(k):
                c[k] = t[k]
        if t.get("moi"):                       # câu hỏi mở của lời mời chương khoá (`toan_bo` lấy ra)
            c["_cau_hoi_moi"] = t["moi"]
        for k in ("tom_tat", "cau_tu_soi", "khung_khai"):
            if isinstance(c.get(k), str):
                c[k] = cau(c[k]) if k != "cau_tu_soi" else thay(c[k])
        if con_viec(c.get("cau_tu_soi")):
            c["cau_tu_soi"] = _kb()["tu_soi_chung"]
        if isinstance(c.get("doan"), list):
            c["doan"] = [v for v in (_giu(km + ("doan", i), d) if isinstance(d, str) else d for i, d in enumerate(c["doan"])) if v]
        if "tom_tat" in c and not c["tom_tat"]:
            hop0 = next((x for i, h in enumerate(c.get("hop") or []) if (x := _hop(h, km + ("tom", i))) is not None), None)
            c["tom_tat"] = f"{hop0['tieu_de'].rstrip('.')}." if hop0 else _kb()["tom_chung"].get(c.get("muc") or "can_bang", "")
        if isinstance(c.get("doan"), list) and not c["doan"] and c.get("tom_tat"):
            c["doan"] = [c["tom_tat"]]
        if isinstance(c.get("hop"), list):
            c["hop"] = [x for i, h in enumerate(c["hop"]) if (x := _hop(h, km + ("hop", i))) is not None]
        if isinstance(c.get("luan_hoi"), dict):
            _luan_hoi(c["luan_hoi"], km)
        for k in ("cau_mau",):
            if isinstance(c.get(k), dict):
                c[k] = {**c[k], "tra_loi": cau(c[k]["tra_loi"]), "giai_thich": cau(c[k].get("giai_thich") or ""),
                        "ten_chuong": (ten.get(c[k].get("tu_chuong")) or {}).get("tieu_de") or c[k].get("ten_chuong")}
        for k in ("loi_hoan_canh", "hoan_canh_mau"):
            if isinstance(c.get(k), dict) and isinstance(c[k].get("noi_dung"), str):
                c[k] = {**c[k], "noi_dung": cau(c[k]["noi_dung"])}
        for n, g in enumerate(c.get("dong_nam") or []):
            for k in ("y", "nen_tranh", "nen_lam", "mang"):
                if isinstance(g.get(k), str):
                    g[k] = _giu(km + ("dn", n, k), g[k]) or None
            for m, co in enumerate(g.get("co") or []):
                for k in ("y", "tranh", "lam"):
                    if isinstance(co.get(k), str) and not (v := _giu(km + ("dn", n, "co", m, k), co[k])):
                        co.pop(k)
                    elif isinstance(co.get(k), str):
                        co[k] = v
        if isinstance(c.get("sao_luu"), dict):
            _sao_luu(c["sao_luu"], km)
        for v in (c.get("tuong_phan") or {}).values():
            if isinstance(v, dict) and isinstance(v.get("ten"), str):
                v["ten"] = (ten.get(v.get("ma") or v.get("chuong") or "") or {}).get("tieu_de") or thay(v["ten"])
        for x in ((c.get("bieu_do") or {}).get("hanh") or []) if isinstance(c.get("bieu_do"), dict) else []:
            if isinstance(x.get("nhom"), str):
                x["nhom"] = thay(x["nhom"])
        for k in ("goc_nhin_khac", "cach_doc"):        # thẻ phụ: bỏ thẻ nói chuyện việc làm
            o, ds_k = c.get(k), "y" if k == "goc_nhin_khac" else "the"
            if isinstance(o, dict) and isinstance(o.get(ds_k), list):
                giu = [{**t, **{x: thay(t[x]) for x in ("tieu_de", "loi", "viec", "noi_dung") if isinstance(t.get(x), str)}} if k == "goc_nhin_khac" else t
                       for i, t in enumerate(o[ds_k])
                       if not _q(km + (k, i), any(con_viec(t.get(x)) for x in ("tieu_de", "loi", "viec", "y", "noi_dung")))]
                o[ds_k] = giu
                if not giu:
                    c.pop(k)
    if bc.get("chuong") and ns in ("tv", "bt"):
        tt = {m: i for i, m in enumerate(_kb()["thu_tu"])}
        bc["chuong"].sort(key=lambda c: tt.get(c["ma"], 99))
    bc["chuong"] = [c for c in bc.get("chuong") or [] if c.get("hop") or c["ma"] != "duong_bay"]
    for g in bc.get("thoi_gian_bieu") or []:
        if con_viec(thay(g.get("chu_de") or "")):         # chặng đã qua: gọi chung, không nói chuyện việc làm, học hành
            g["chu_de"] = _kb()["chang_da_qua"]["tre" if g["tu_tuoi"] < 25 else "lon"]
        g["chu_de"] = thay(g.get("chu_de") or "")
        for k in ("mot_cau", "de_vap"):
            if isinstance(g.get(k), str):
                g[k] = cau(g[k])
    if isinstance(bc.get("luu_y_mang"), list):
        bc["luu_y_mang"] = [{**m, **{k: cau(m[k]) or thay(m[k]) for k in ("luu_y", "viec", "ranh_gioi") if isinstance(m.get(k), str)}}
                            for m in bc["luu_y_mang"] if m.get("ma") not in MANG_BO]
    if isinstance(bc.get("cot_loi"), list):
        bc["cot_loi"] = [x for i, h in enumerate(bc["cot_loi"]) if (x := _hop(h, (ns, "cot_loi", i))) is not None]
    if isinstance(bc.get("nguoi_quanh"), list):
        bc["nguoi_quanh"] = [n for n in bc["nguoi_quanh"] if n.get("ma") not in NGUOI_BO]
        for n in bc["nguoi_quanh"]:
            _nguoi(n)
    return bc


_KHOA_MA = frozenset({"ma", "ma_mau", "cung", "ten_cung", "thap_than", "can", "chi", "han", "trich", "can_cu", "nguon", "phai", "id", "loai"})


def ban_do(bd: dict, tuoi: int | None) -> dict:
    """Bản đồ 12 cung / Bản đồ lá số: chỉ NÓI LẠI chữ việc làm, học hành cho hợp tuổi — không bỏ ô nào (bản đồ mô tả cấu trúc
    lá số, ô nào cũng phải có lời)."""
    if not cao(tuoi):
        return bd
    cap = _kb().get("ban_do_thay") or []

    def di(o, k=None):
        if isinstance(o, dict):
            return {kk: v if kk in _KHOA_MA else di(v, kk) for kk, v in o.items()}
        if isinstance(o, list):
            return [di(x, k) for x in o]
        if isinstance(o, str):
            for a, b in cap:
                o = o.replace(a, b).replace(a[:1].upper() + a[1:], b[:1].upper() + b[1:])
            return thay(o)
        return o

    return di(bd)


# ------------------------------------------------------------------ chương "Nghỉ ngơi & hưởng thụ"
def _hoi(ma: str, nhan: str, cau_hoi: str, tl: str, gt: str, can_cu: list[str], tien: str, sac: str = "thuan") -> dict:
    return {"ma": ma, "cau": cau_hoi, "tra_loi": tl, "giai_thich": gt, "nhan": nhan, "sac": sac, "can_cu": can_cu,
            "ma_mau": f"{tien}.an_nhan.hoi.{ma}.{nhan}"}


def _chuong(muc: str | None, nhan_muc: str | None, hop: list[dict], hoi: list[dict], can_cu: list[str]) -> dict:
    t = _kb()["chuong"]["an_nhan"]
    tom = " ".join(x for x in (hop[0]["tieu_de"] + ".", L("cao.an.tom", "Phần dưới gợi ý thú vui, cách nghỉ và những dịp nên đi, theo "
                                                                      "chính lá số của bạn.")) if x)
    return {"ma": "an_nhan", "tieu_de": t["tieu_de"], "cau_hoi": t["cau_hoi"], "muc": muc, "nhan_muc": nhan_muc, "tom_tat": tom,
            "hop": hop, "doan": [tom], "can_cu": can_cu, "cau_tu_soi": t["tu_soi"],
            "luan_hoi": {"tra_loi": hoi, "nguoi": [], "hoa_giai": {k: [] for k in ("phat_huy", "can_sua", "canh_bao", "dan_gian")},
                         "dong_mang": []}}


def nam_vui(bc: dict, tien: str) -> None:
    """Câu "năm nào hợp sum họp, đi chơi xa": đọc ĐÚNG năm thuận của chương Gia đình và chương Bạn bè, ra ngoài (một nguồn —
    hai chương không nói hai năm khác nhau). Chèn vào chương Nghỉ ngơi & hưởng thụ."""
    ch = {c["ma"]: c for c in bc.get("chuong") or []}
    c = ch.get("an_nhan")
    if not c:
        return

    def nam(ma: str) -> list[int]:
        het = int(str(bc.get("ngay_xem") or "2000-01-01")[5:7]) >= 10      # năm sắp hết thì không hẹn nữa
        return [x["nam"] for x in ((ch.get(ma) or {}).get("luan_hoi") or {}).get("dong_mang") or [] if x["muc"] == "thuan"
                and not (het and str(x["nam"]) == str(bc.get("ngay_xem"))[:4])][:3]

    o, nha, xa = _kb()["an_nhan"]["hoi"]["nam_vui"], nam("gia_dinh"), nam("quan_he")
    # hộp ngay trên đã nói "vui ở nhà hơn đi xa" thì năm hợp là năm gặp bạn, đi gần
    k_xa = "xa_gan" if any((h.get("ma_mau") or "").endswith(".an_nhan.di.can_chu_dong") for h in c.get("hop") or []) else "xa"
    tl = " ".join(o[k].format(ds=danh_sach([str(n) for n in ds])) for k, ds in (("nha", nha), (k_xa, xa)) if ds)
    cu = [L("cao.an.cu_nam", "Năm thuận của chương Gia đình và chương Bạn bè, ra ngoài")]
    x = _hoi("nam_vui", "co", o["cau"], tl, o["gt"], cu, tien) if tl else _hoi("nam_vui", "khong", o["cau"], *o["khong"], cu, tien, "can_bang")
    c["luan_hoi"]["tra_loi"].append(x)


def an_nhan_tuvi(ls: dict, cc: dict, ap_hoc, hop_fn, slug) -> dict:
    """Cung Phúc Đức (thú vui, sự thanh thản) + Thiên Di (đi đây đi đó) + Tử Nữ (ở với con cháu). Chỉ đọc mức đã chấm."""
    from app.kb import tuvi_doi_song_kb as kb_ds  # noqa: PLC0415
    a = _kb()["an_nhan"]
    cung = {c["ten"]: c for c in ls["cung"]}
    pd, di, tn = cc["Phúc Đức"]["muc"], cc["Thiên Di"]["muc"], cc["Tử Nữ"]["muc"]
    chinh = [s["ten"] for s in cung["Phúc Đức"]["chinh_tinh"]]
    muon = not chinh
    if muon:                                    # vô chính diệu: mượn sao cung xung chiếu (Tài Bạch)
        chinh = [s["ten"] for s in cung["Tài Bạch"]["chinh_tinh"]]
    t_pd, t_di = _ten.ten("cung", "Phúc Đức"), _ten.ten("cung", "Thiên Di")
    cu_sao = L("cao.an.cu_sao", "Cung {cung}: {ds}", cung=t_pd, ds=", ".join(_ten.ten("sao", s) for s in chinh)) + \
        (L("cao.an.muon", " (mượn sao cung đối diện)") if muon else "")
    hop = []
    for i, s in enumerate(chinh[:2]):
        td, y = a["thu_vui"][s]
        hop.append(hop_fn("diem_manh", td, y, [cu_sao], f"ds.an_nhan.thu_vui.{slug(s)}", 3.0 - 0.1 * i))
    cu_pd = L("cao.an.cu_muc", "Cung {cung}: {muc}", cung=t_pd, muc=kb_ds.nhan_muc(pd))
    cu_di = L("cao.an.cu_muc", "Cung {cung}: {muc}", cung=t_di, muc=kb_ds.nhan_muc(di))
    hop.append(hop_fn("diem_manh" if pd == "thuan" else "loi_khuyen", *a["nghi"][pd], [cu_pd], f"ds.an_nhan.nghi.{pd}", 2.5))
    hop.append(hop_fn("diem_manh" if di == "thuan" else "loi_khuyen", *a["di"][di], [cu_di], f"ds.an_nhan.di.{di}", 2.0))
    o = a["hoi"]["o_voi_con"]
    s0 = a["thu_vui"][chinh[0]] if chinh else a["nghi"][pd]
    hoi = [_hoi("thu_vui", slug(chinh[0]) if chinh else pd, a["hoi"]["thu_vui"], s0[1], a["nghi"][pd][0] + ".", [cu_sao], "ds"),
           _hoi("o_voi_con", tn, o["cau"], *o[tn], [L("cao.an.cu_muc", "Cung {cung}: {muc}", cung=_ten.ten("cung", "Tử Nữ"), muc=kb_ds.nhan_muc(tn))],
                "ds", tn)]
    hop, xem_lai = ap_hoc(hop)
    return _chuong(pd, kb_ds.nhan_muc(pd), hop, hoi, [cu_sao, cu_pd, cu_di, *xem_lai])


def an_nhan_battu(pt: dict, dam: str, suc: str, hanh: str | None, muc_con: str, ap_hoc, hop_fn, nhan_muc) -> dict:
    """Thực Thần – Thương Quan (ăn ngon, vui chơi, khéo tay) + sức tự thân + hành nên thêm; ở với con cháu theo thẻ "Con cái"."""
    a = _kb()["an_nhan"]
    dam = {"vang": "mong"}.get(dam, dam)          # trong tứ trụ không có Thực Thương: cùng lời với phần mỏng
    cu_tt = L("cao.an.cu_tt", "Thực Thần – Thương Quan trong tứ trụ: {x}", x=L(f"cao.an.muc_tt.{dam}", {"dam": "đậm", "vua": "vừa", "mong": "mỏng"}[dam]))
    cu_suc = L("cao.an.cu_suc", "Sức tự thân (nhật chủ): {x}", x=L(f"cao.an.suc.{suc}", {"manh": "mạnh", "can_bang": "vừa phải", "yeu": "yếu"}[suc]))
    hop = [hop_fn("diem_manh" if dam != "mong" else "loi_khuyen", *a["thuc_thuong"][dam], [cu_tt], f"ds.bt.an_nhan.thuc_thuong.{dam}", 3.0)]
    if hanh:
        from app.luangiai.battu_doi_song import slug  # noqa: PLC0415
        hop.append(hop_fn("loi_khuyen", *a["hanh"][hanh], [L("cao.an.cu_hanh", "Hành nên thêm: {h}", h=_ten.ten("hanh", hanh))],
                          f"ds.bt.an_nhan.hanh.{slug(hanh)}", 2.5))
    hop.append(hop_fn("loi_khuyen", *a["suc"][suc], [cu_suc], f"ds.bt.an_nhan.suc.{suc}", 2.0))
    o = a["hoi"]["o_voi_con"]
    tv = a["hanh"][hanh] if hanh else a["thuc_thuong"][dam]
    hoi = [_hoi("thu_vui", slug_hanh(hanh) if hanh else dam, a["hoi"]["thu_vui"], tv[1], a["suc"][suc][1], [cu_tt, cu_suc], "ds.bt"),
           _hoi("o_voi_con", muc_con, o["cau"], *o[muc_con], [L("cao.an.cu_con", "Mối với con cái trong tứ trụ: {m}", m=nhan_muc(muc_con))], "ds.bt",
                muc_con)]
    hop, xem_lai = ap_hoc(hop)
    return _chuong(None, None, hop, hoi, [cu_tt, cu_suc, *xem_lai])


def slug_hanh(h: str) -> str:
    from app.luangiai.battu_doi_song import slug  # noqa: PLC0415
    return slug(h)
