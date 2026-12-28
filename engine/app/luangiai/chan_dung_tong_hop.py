# -*- coding: utf-8 -*-
"""CD-1 — RULES "Chân dung tổng hợp": ba cách nhìn (Tử vi · Bát tự · Nhân tướng) cùng một con người, theo MẢNG ĐỜI.

Phương án chọn (docs/CHAN-DUNG-TONG-HOP.md — so với "đồ thị nét người liên môn" và "trục ngũ hành"): chỉ ĐỌC mức mà ba
báo cáo đời sống đã chấm (`tuvi_doi_song.lap`, `battu_doi_song.lap`, `nhan_tuong.bao_cao` — một bộ tính), xếp thành
ma trận mảng × môn, ghép hộp "cùng thấy / nhìn khác nhau" (khuôn `nhat_quan` mở rộng từ năm sang mảng) và MƯỢN nguyên
hộp của từng môn — giữ mã kiểm chứng gốc để phiếu "Đúng với mình" về đúng môn đã nói câu ấy. Không tính lại, không điểm
số, không đổi mức môn nào, không phán môn nào đúng. Lời ở KB `chan_dung_kb.json` (nháp ban biên tập).
Chương 1 (ma trận + điều các cách cùng thấy) miễn phí; các chương sau mở bằng Sao ở tầng web (mô-đun `chan_dung`).
Ý2 (2026-11-09): chương "Điều bạn đã xác nhận" (`da_xac_nhan`) dựng từ phiếu `ca_nhan` của CHÍNH người xem (mã hộp đã bấm
"Đúng / Chưa đúng", đọc qua RLS) bằng lớp giao thoa `luangiai/giao_thoa` — báo cáo trả Sao cá nhân hơn theo thời gian dùng.
Ý4: hộp "nhìn khác nhau" nói thật hơn khi thống kê lá số mẫu (`dong_thuan_thong_ke`) cho thấy mảng ấy hai lá số hiếm khi trùng.
"""
from __future__ import annotations

import datetime as dt
import re
from pathlib import Path

from app import config, ngon_ngu
from app.calc import lunar
from app.luangiai import doi_song_khuon as kh
from app.kb import nap
from app.kb import ten as _tn
from app.kb.loi import L
from app.luangiai import doi_song_chung as dsc
from app.luangiai import dong_thuan_thong_ke as dtk
from app.luangiai import giao_thoa as gt
from app.luangiai import hoan_canh as hc

MO_DUN = "chan_dung"
PHAI_BA_MON = "tuvi_battu_nhantuong"
PHAI = {"tuvi": "nam_phai_viet", "battu": "tu_binh", "nhantuong": "nhan_tuong_tong_hop", "ba_mon": PHAI_BA_MON,
        "hai_la_so": "tuvi_battu", "giao_thoa": gt.PHAI}
MON = ("tuvi", "battu", "nhantuong")
THU_TU_CHUONG = ["tong_quan", "con_nguoi", "cong_viec_tien", "tinh_cam_gia_dinh", "suc_khoe", "nang_luong", "nam_nay", "da_xac_nhan", "loi_khuyen"]
TOI_THIEU_XAC_NHAN = 2      # Ý2: cần ≥ 2 hộp "Đúng với mình" mới dệt được điểm giao thoa (như giao_thoa.lap)
MANG_CO_MUC = ["cong_viec", "tien_bac", "tinh_cam", "gia_dinh", "suc_khoe", "nam_nay"]
# mảng → chương của từng môn mà mức được ĐỌC từ đó (Nhân tướng gộp việc + tiền, tình cảm + gia đình trong một chương)
CHUONG_MON: dict[str, dict[str, str]] = {
    "cong_viec": {"tuvi": "su_nghiep", "battu": "su_nghiep", "nhantuong": "cong_viec_tien"},
    "tien_bac": {"tuvi": "tien_bac", "battu": "tien_bac", "nhantuong": "cong_viec_tien"},
    "tinh_cam": {"tuvi": "tinh_cam", "battu": "tinh_cam", "nhantuong": "tinh_cam_gia_dinh"},
    "gia_dinh": {"tuvi": "gia_dinh", "battu": "gia_dinh", "nhantuong": "tinh_cam_gia_dinh"},
    "suc_khoe": {"tuvi": "suc_khoe", "battu": "suc_khoe", "nhantuong": "suc_khoe"},
    "nam_nay": {"tuvi": "nam_nay", "battu": "nam_nay", "nhantuong": "nam_nay"},
}
_MANG_CHUNG = {"cong_viec_tien": "việc và tiền", "tinh_cam_gia_dinh": "tình cảm và gia đình"}      # chương Nhân tướng gộp hai mảng
MANG_BO_TRE = ("cong_viec", "tien_bac", "tinh_cam")   # CUA-TRE: bài cho cha mẹ đọc hộ không đọc các mảng này
MANG_CUA_CHUONG = {"cong_viec_tien": ["cong_viec", "tien_bac"], "tinh_cam_gia_dinh": ["tinh_cam", "gia_dinh"], "suc_khoe": ["suc_khoe"]}
TOI_DA_LOI_KHUYEN = 5
TOI_DA_COT_LOI = 3
_THU_TU_MUC = ("can_chu_dong", "can_bang", "thuan")
_LOAI = {"thuan": "diem_manh", "can_bang": "loi_khuyen", "can_chu_dong": "luu_y"}
_MA_NGAN = {"thuan": "t", "can_bang": "b", "can_chu_dong": "c", None: "x"}
_KB = Path(__file__).parents[1] / "kb" / "data" / "chan_dung_kb.json"
_TZ = config.TZ_LICH_AM["viet"]


@nap.nho
def kb() -> dict:
    return nap.doc(_KB.name)


def _ten(mon: str) -> str:
    return kb()["mon"][mon]["ten"]


def _noi(mons: list[str]) -> str:
    ten = [_ten(m) for m in mons]
    from app.kb.loi import danh_sach  # noqa: PLC0415 — EN-ALL GĐ 8: nối theo ngôn ngữ (" và " / " and ")
    return danh_sach(ten)


def _gan(h: dict, nguon: str, **them) -> dict:
    """Hộp mượn / tổng hợp mang `nguon` + `phai` của môn; bỏ trường nội bộ và tham chiếu của bài gốc."""
    h = {k: v for k, v in h.items() if not k.startswith("_") and k not in ("tham_chieu", "tu_chuong", "loai_goc")}
    h.update({"nguon": nguon, "phai": h.get("phai") or PHAI[nguon], **them})
    return h


# ------------------------------------------------------------------ luật đồng thuận (thuần)
def _de_dat(muc: dict[str, str | None]) -> str | None:
    """Mức dè dặt nhất trong các môn có mức."""
    return min((v for v in muc.values() if v in kh.NHAN_MUC), key=_THU_TU_MUC.index, default=None)


def _viec(mang: str, muc: str, *, buoc_dau: bool = False) -> str:
    """Việc nên làm theo mảng × mức (KB `viec`): `lam` ở hộp của mảng, `buoc_dau` (21 ngày) ở chương Việc nên làm — hai chỗ
    hai câu khác nhau. Mảng "năm nay" lấy việc của hộp `nhat_quan.nam` nên KB chỉ có `buoc_dau`."""
    o = kb()["viec"][mang][muc]
    return o["buoc_dau"] if buoc_dau or "lam" not in o else o["lam"]


def _can_cu_mon(mon: str, mang: str, muc: str) -> str:
    """Nhân tướng gộp hai mảng trong một chương (việc + tiền, tình cảm + gia đình) → căn cứ nói rõ là một mức chung."""
    nhan = kh.nhan_muc(muc).lower()
    chung = CHUONG_MON[mang][mon]
    if mon == "nhantuong" and chung in _MANG_CHUNG:
        return L("cd.can_cu_chung", "{mon}: mức chung cho {mang} — {muc}", mon=_ten(mon),
                 mang=L(f"cd.chung.{chung}", _MANG_CHUNG[chung]), muc=nhan)
    return L("cd.can_cu_mon", "{mon}: {mang} {muc}", mon=_ten(mon), mang=kb()["mang"][mang]["ten"].lower(), muc=nhan)


def _thong_ke_khac(mang: str, muc: dict[str, str | None]) -> dict | None:
    """Ý4: thống kê lá số mẫu của mảng — chỉ khi Tử vi và Bát tự cùng có mức và khác nhau."""
    a, b = muc.get("tuvi"), muc.get("battu")
    return dtk.cua_mang(mang) if a and b and a != b else None


def dong_thuan(mang: str, muc: dict[str, str | None], *, noi_hiem: bool = True) -> dict | None:
    """`muc` = {môn: mức chương của môn đó} — cần ≥ 2 môn có mức. Cùng mức → hộp "N cách xem cùng thấy" (mang mức);
    khác mức → hộp "nhìn khác nhau" (không gán mức chung, việc nên làm theo mức dè dặt nhất). Tất định theo thứ tự MON.
    `noi_hiem=False`: không nhắc lại câu "ngang với trùng ngẫu nhiên" ở thân hộp (đã nói ở hộp trước), chỉ giữ ở căn cứ."""
    co = {m: muc.get(m) for m in MON if muc.get(m) in kh.NHAN_MUC}
    if len(co) < 2:
        return None
    k = kb()
    ten_mang, ngan = k["mang"][mang]["ten"], k["mang"][mang]["ngan"]
    noi = _noi(list(co))
    can_cu = [_can_cu_mon(m, mang, v) for m, v in co.items()]
    if len(set(co.values())) == 1:
        m = next(iter(co.values()))
        o = k["cung"][m]
        h = kh.hop(_LOAI[m], o["tieu_de"].format(mang=ten_mang, so=len(co)), o["noi_dung"].format(noi=noi, ngan=ngan),
                   huong_xu_ly=_viec(mang, m), can_cu=can_cu, muc=m,
                   ma=kh.ma_mau(MO_DUN, mang, "cung", m, str(len(co))))
        return _gan(h, "ba_mon")
    mat = "; ".join(L("cd.mat", "{mon} ({mat}) thấy {muc}", mon=_ten(m), mat=k['mon'][m]['mat'], muc=kh.nhan_muc(v).lower()) for m, v in co.items())
    o = k["khac"]
    noi_dung = o["noi_dung"].format(mat=mat)
    if len(co) == 3:
        dem = {v: [m for m, x in co.items() if x == v] for v in set(co.values())}
        da_so = next(((v, ms) for v, ms in dem.items() if len(ms) == 2), None)
        if da_so:
            v_ds, _ = da_so
            m_le, v_le = next((m, x) for m, x in co.items() if x != v_ds)
            noi_dung = o["da_so"].format(muc_da_so=kh.nhan_muc(v_ds).lower(), mon_le=_ten(m_le), muc_le=kh.nhan_muc(v_le).lower(),
                                         mat_le=k["mon"][m_le]["mat"]) + " " + noi_dung
    ma = "".join(_MA_NGAN[co.get(m)] for m in MON)
    # Ý4: hai lá số khác mức ở mảng mà trên lá số mẫu chúng hiếm khi trùng (kappa < 0,1) → nói thật là hai góc nhìn độc lập.
    # Chỉ thêm LỜI + căn cứ; mức, mã hộp, việc nên làm không đổi.
    tk = _thong_ke_khac(mang, co)
    if noi_hiem and tk and tk["kappa"] < dtk.KAPPA_THAP:
        noi_dung += " " + o["hiem_trung"].format(ngan=ngan, ti_le=round(tk["ti_le_cung"] * 100))
    if tk:
        kappa_s = f"{0.0 if abs(tk['kappa']) < 0.005 else tk['kappa']:.2f}"      # không in "-0.00"
        if ngon_ngu.la_viet():
            kappa_s = kappa_s.replace(".", ",")
        can_cu.append(o["can_cu_thong_ke"].format(n=tk["n"], ti_le=round(tk["ti_le_cung"] * 100), ngau_nhien=round(tk["ngau_nhien"] * 100),
                                                  kappa=kappa_s))
    h = kh.hop("loi_khuyen", o["tieu_de"].format(mang=ten_mang), noi_dung, huong_xu_ly=_viec(mang, _de_dat(co)),
               can_cu=can_cu, ma=kh.ma_mau(MO_DUN, mang, "khac", ma))
    return _gan(h, "ba_mon")


# ------------------------------------------------------------------ đọc báo cáo từng môn
def _chuong(bc: dict | None, ma: str) -> dict | None:
    return next((c for c in bc["chuong"] if c["ma"] == ma), None) if bc else None


# KT-2: mức "Năm nay" của Tử vi / Bát tự = mức của HỘP NĂM (lưu niên) — một nguồn với Thời gian tới và Cố vấn. Mức của cả
# chương "Năm nay" trộn giai đoạn mười năm với năm, nên cùng một người hai trang từng nói hai mức khác nhau.
HOP_NAM = {"tuvi": "ds.nam_nay.luu_nien.", "battu": "ds.bt.nam_nay.nam."}
TUONG_TOI_THIEU = 6          # dưới số nét này, cột Nhân tướng thường còn trống nhiều ô — web nhắc chọn thêm (không bỏ cách nhìn)


def _hop_nam(c: dict | None, mon: str) -> dict | None:
    dau = HOP_NAM.get(mon)
    if not (c and dau):
        return None
    return next((h for h in c.get("hop", []) if h.get("ma_mau", "").startswith(dau) and h.get("muc") in kh.NHAN_MUC), None)


def do_lech(muc: dict[str, str | None]) -> str | None:
    """So mức giữa các cách (phép so sánh, không gộp mức): "cung" · "gan" (lệch một bậc) · "nguoc" (có cách thấy thuận, có cách
    nhắc cần lưu ý). Dưới hai cách có mức → None."""
    co = [_BAC[v] for v in muc.values() if v in _BAC]
    if len(co) < 2:
        return None
    return "cung" if max(co) == min(co) else "gan" if max(co) - min(co) == 1 else "nguoc"


_BAC = {"can_chu_dong": 0, "can_bang": 1, "thuan": 2}


def _muc_mon(bc: dict | None, mon: str, mang: str) -> str | None:
    c = _chuong(bc, CHUONG_MON[mang][mon])
    if not c:
        return None
    if mang == "nam_nay" and (h := _hop_nam(c, mon)):
        return h["muc"]
    if c.get("muc") in kh.NHAN_MUC:
        return c["muc"]
    if mang == "nam_nay":           # chương Năm nay của Nhân tướng không mang mức chương — đọc hộp thời điểm của vùng lưu niên
        return next((h.get("muc") for h in c.get("hop", []) if h.get("loai") == "thoi_diem" and h.get("muc") in kh.NHAN_MUC), None)
    return None


def _muon(bc: dict | None, ma_chuong: str, mon: str, uu_tien: str | None, da_dung: set[str], toi_da: int = 1,
          loc=None) -> list[dict]:
    """Mượn ≤ `toi_da` hộp của chương `ma_chuong` môn `mon` (ưu tiên loại `uu_tien`), mỗi mã chỉ dùng một lần trong cả bài."""
    c = _chuong(bc, ma_chuong)
    if not c:
        return []
    hop = [h for h in c.get("hop", []) if h.get("ma_mau") and h["ma_mau"] not in da_dung and not h.get("dang_xem_lai")
           and not h.get("it_lien_quan")      # HC-2e: hộp đã gập vì nói về hoàn cảnh khác điều tự khai thì không mượn
           and (h.get("tieu_de") or "").strip() and (loc is None or loc(h))]
    hop.sort(key=lambda h: (0 if uu_tien and h["loai"] == uu_tien else 1, 0 if h["loai"] != "thoi_diem" else 1))
    ra = []
    for h in hop[:toi_da]:
        da_dung.add(h["ma_mau"])
        ra.append(_gan(h, mon, nhan=str(kb()["mau"]["muon_hop"]).format(mon=_ten(mon))))
    return ra


# MASTER-2b — "Một câu hỏi, hai lá số trả lời": đặt CẠNH NHAU câu trả lời thẳng (LH-1 / LH-2) của Tử vi và Bát tự cho cùng
# một câu hỏi. Chỉ CHÉP câu đã dựng của hai bài gốc (cùng lời, cùng `ma_mau`, phiếu về đúng môn) — không lời mới, không gộp
# mức, không chọn bên (CD-1). Câu mang nhãn nặng (LH-1: bền / người thứ ba) KHÔNG đưa vào đây: nhãn ấy phải đi cùng điều
# kiện + việc nên làm của chương gốc. Bài của trẻ dưới 16 và người từ 60 tuổi không có lớp này (bài gốc không có chương).
_CAU_HAI_LA = {"cong_viec_tien": (("tien_bac", ("kinh_doanh",)), ("su_nghiep", ("chu_hay_cong", "trai_nghe")), ("tien_bac", ("giu_tien", "kiem_bang_gi"))),
               "tinh_cam_gia_dinh": (("tinh_cam", ("hanh_phuc", "som_muon")), ("gia_dinh", ("cha_me", "con_cai", "anh_em")))}
# Chương "Công việc & tiền" nằm trong ba chương đọc miễn phí (MP-3) mà câu trả lời gốc thuộc chương trả Sao của bài Tử vi /
# Bát tự → chỉ hai câu; chương sau (trả Sao) bốn câu.
HAI_LA_TOI_DA = {"cong_viec_tien": 2, "tinh_cam_gia_dinh": 4}


def _hai_tra_loi(tv: dict | None, bt: dict | None, ma: str) -> list[dict]:
    kq: list[dict] = []
    for ma_goc, ds_cau in _CAU_HAI_LA.get(ma, ()):
        ct, cb = _chuong(tv, ma_goc), _chuong(bt, ma_goc)
        if not ct or not cb:
            continue
        lt = {x.get("ma"): x for x in ((ct.get("luan_hoi") or {}).get("tra_loi") or ()) if not x.get("it_lien_quan")}
        lb = {x.get("ma"): x for x in ((cb.get("luan_hoi") or {}).get("tra_loi") or ()) if not x.get("it_lien_quan")}
        for mc in ds_cau:
            a, b = lt.get(mc), lb.get(mc)
            if not a or not b or not a.get("tra_loi") or not b.get("tra_loi"):
                continue
            kq.append({"ma": mc, "cau": a.get("cau") or b.get("cau"), "tu_chuong": ma_goc,
                       "lech": do_lech({"tuvi": a.get("sac"), "battu": b.get("sac")}),      # phép so sắc thái hai câu, không gộp
                       **{mon: {"tra_loi": x["tra_loi"], "sac": x.get("sac"), "ma_mau": x.get("ma_mau"), "phai": (bc or {}).get("phai") or PHAI[mon]}
                          for mon, x, bc in (("tuvi", a, tv), ("battu", b, bt))}})
    # câu hai lá số nhìn KHÁC nhau đứng trước (đáng đọc hơn), giữ thứ tự gốc trong từng nhóm
    kq.sort(key=lambda r: {"nguoc": 0, "gan": 1}.get(r["lech"] or "", 2))
    return kq[:HAI_LA_TOI_DA.get(ma, 2)]


def _dong_muc(mang: str, muc: dict[str, str | None]) -> str:
    ten = kb()["mang"][mang]["ten"]
    phan = [f"{_ten(m)}: {kh.nhan_muc(v) if v else L('cd.chua_co', 'chưa có')}" for m, v in muc.items()]
    return f"{ten} — " + " · ".join(phan) + "."


def _moi_xem(c: dict) -> dict:
    from app.luangiai.toan_bo import diem_nhan, so_chu_chuong  # noqa: PLC0415
    return {"diem_nhan": diem_nhan(c["doan"]), "cau_hoi": kb()["chuong"][c["ma"]]["cau_hoi"], "so_doan": len(c["doan"]),
            "phut_doc": max(1, round(so_chu_chuong(c) / 200))}


# ------------------------------------------------------------------ Ý2: chương từ phiếu của chính người xem
def _chuong_da_xac_nhan(ca_nhan: dict | None, da_dung: set[str]) -> dict:
    """Phiếu `ca_nhan` ({mã: dung|chua_dung}, do web đọc RLS của người đang xem) → `giao_thoa.lap` (ba luật A/B/C trên MÃ) → một
    chương khuôn `doi_song_1`. < 2 phiếu Đúng (hoặc khách) → chương chỉ có lời mời, không hộp. Hộp giữ `ma_mau` ds.giao_thoa.* +
    phái giao_thoa_1 để phiếu về đúng hộp; mã trùng hộp đã dùng trong bài thì bỏ (không lặp)."""
    k = kb()
    ck = k["chuong"]["da_xac_nhan"]
    phieu = {m: v for m, v in (ca_nhan or {}).items() if v in ("dung", "chua_dung") and isinstance(m, str)}
    kq = gt.lap([], ca_nhan=phieu) if phieu else {"du": False, "so_dung": 0, "so_chua_dung": 0, "hop": [], "tom_tat": ""}
    doan = [str(k["mau"]["da_xac_nhan_mo"])]
    hop: list[dict] = []
    if kq["du"] and kq["so_dung"] >= TOI_THIEU_XAC_NHAN:
        doan.append(kq["tom_tat"])
        if kq["so_chua_dung"]:
            doan.append(str(k["mau"]["da_xac_nhan_co_chua_dung"]).format(so=kq["so_chua_dung"]))
        for h in kq["hop"]:
            if h.get("ma_mau") and h["ma_mau"] not in da_dung:
                da_dung.add(h["ma_mau"])
                hop.append(_gan(h, "giao_thoa"))
        tom_tat = kq["tom_tat"]
    else:
        doan.append(str(k["mau"]["da_xac_nhan_khong_du"]))
        tom_tat = str(k["mau"]["da_xac_nhan_khong_du"])
    return kh.chuong("da_xac_nhan", ck["tieu_de"], doan, hop=hop, tom_tat=tom_tat, cau_hoi=ck["cau_hoi"],
                     cau_tu_soi=k["cau_tu_soi"]["da_xac_nhan"], so_xac_nhan=kq["so_dung"], so_chua_dung=kq["so_chua_dung"])


# ------------------------------------------------------------------ báo cáo
# HC-2e: chương của Chân dung → chương Tử vi / Bát tự mà dòng "Với bạn lúc này" (theo điều tự khai) được chép sang
_CHUONG_HC = {"cong_viec_tien": (("cong_viec", "su_nghiep"), ("cong_viec", "tien_bac")),
              "tinh_cam_gia_dinh": (("tinh_trang", "tinh_cam"), ("con_cai", "gia_dinh"), ("tinh_trang", "gia_dinh"))}


def _hoan_canh(c: dict, bao: dict, k: dict) -> None:
    """HC-2e (sửa tại chỗ): chương theo mảng của Chân dung nhận (1) câu hướng dẫn đọc của mảng (`hc.khung_hoi`, cùng câu bài
    Tử vi / Bát tự dùng) cuối đoạn mở, (2) MỘT dòng "Với bạn lúc này" CHÉP từ bài Tử vi (không có thì Bát tự) — chỉ dòng đã
    chọn theo điều tự khai (không mang mã kiểm chứng). Chỉ chép, không dựng lời mới; không đổi mức, hộp, mã."""
    for khoa, ma_goc in _CHUONG_HC.get(c["ma"], ()):
        if not k.get(khoa):
            continue
        khung = hc.khung_hoi(ma_goc, k)
        if khung and khung not in c["doan"]:
            c["doan"].append(khung)
        for mon in ("tuvi", "battu"):
            goc = _chuong(bao.get(mon), ma_goc)
            lhc = (goc or {}).get("loi_hoan_canh")
            if lhc and not lhc.get("ma_mau") and "loi_hoan_canh" not in c:
                c["loi_hoan_canh"] = dict(lhc)
        if "loi_hoan_canh" in c:
            return


@kh.vi_quyet_dinh       # CUA-TRE: bản Anh theo quyết định gập / bỏ của bản Việt (loi_tre)
def lap(tv_sinh: dict, bt_sinh: dict, tra_loi: dict | None, ngay_xem: dt.date | None = None, *,
        trong_so: dict | None = None, ca_nhan: dict | None = None) -> dict:
    """`tv_sinh` như `tuvi_doi_song.lap`, `bt_sinh` như `battu_doi_song.lap`, `tra_loi` = khảo sát Nhân tướng (rỗng = chưa
    có). → báo cáo khuôn `doi_song_1` + `ma_tran` (mảng × môn, chỉ mức) — web vẽ, không tính.
    HC-2e: điều người dùng tự khai (tình trạng · con cái · công việc) đi trong `tv_sinh` / `bt_sinh` như Luận giải toàn bộ —
    hai bài gốc đã đổi câu / gập hộp lệch hoàn cảnh; Chân dung không mượn hộp đã gập, gập hộp lệch của Nhân tướng và hộp
    ghép (`hc.gap_hop`), chép dòng "Với bạn lúc này". Không đổi mức, ma trận, mã kiểm chứng; không ra đầu ra."""
    from app.calc import nhan_tuong as calc_nt  # noqa: PLC0415
    from app.luangiai import battu_doi_song as bds  # noqa: PLC0415
    from app.luangiai import nhan_tuong as nt  # noqa: PLC0415
    from app.luangiai import nhat_quan  # noqa: PLC0415
    from app.luangiai import tuvi_doi_song as tds  # noqa: PLC0415

    ngay_xem = ngay_xem or config.hom_nay_vn()
    k = kb()
    # CUA-TRE (TUOI-16): người được xem chưa đủ 16 tuổi tròn → bài cho cha mẹ đọc hộ; như Luận giải toàn bộ (`gon_tre`):
    # không mảng công việc, tiền bạc, tình cảm; hai bài gốc mượn chương cũng ở chế độ gọn cho trẻ.
    tuoi = hc.tuoi_tron(bt_sinh["lich"].date(), ngay_xem)
    tre = tuoi < config.TUOI_NGUOI_LON
    cao = tuoi >= config.TUOI_CAO             # RIÊNG-1: từ 60 tuổi — không mảng công việc; bài gốc ở chế độ gọn
    tv = tds.lap(tv_sinh, ngay_xem, gon_tre=tre or cao)
    ls_bt = bds._la_so(bt_sinh)
    pt = bds.phan_tich(ls_bt)
    bt = bds.lap(bt_sinh, ngay_xem, ls=ls_bt, gon_tre=tre or cao)
    tl = calc_nt.tra_loi_sach(tra_loi)
    n = None
    so_net = len(tl or {})
    if tl:      # khảo sát dù ít nét vẫn là một cách nhìn (DUYET-13); ít hơn TUONG_TOI_THIEU nét thì ma trận báo `tuong_it` để web nhắc
        n = nt.bao_cao(tl, nam_sinh=bt_sinh["lich"].date(), gioi_tinh=bt_sinh.get("gioi_tinh"), ngay_xem=ngay_xem,
                       battu={"cach_1": {"hanh": pt["cach_1"]["hanh"]}, "cach_2": {"hanh": pt["cach_2"]["hanh"]}})
    bao = {"tuvi": tv, "battu": bt, "nhantuong": n}
    thieu = [] if n else ["nhan_tuong"]

    # ---- ma trận mảng × môn + hộp tổng hợp từng mảng
    nam_am = lunar.solar_to_lunar(ngay_xem.day, ngay_xem.month, ngay_xem.year, _TZ)[2]
    dong, hop_mang = [], {}
    muc_viec: dict[str, str] = {}          # mảng → mức để chọn việc nên làm
    da_noi_hiem = False                    # câu "ngang với trùng ngẫu nhiên" chỉ nói ở hộp khác nhau đầu tiên của bài
    for mang in MANG_CO_MUC:
        if (tre and mang in MANG_BO_TRE) or (cao and mang == "cong_viec"):
            continue
        muc = {m: _muc_mon(bao[m], m, mang) for m in MON}
        h = dong_thuan(mang, muc, noi_hiem=not da_noi_hiem)
        tk = _thong_ke_khac(mang, muc)
        da_noi_hiem = da_noi_hiem or bool(tk and tk["kappa"] < dtk.KAPPA_THAP)
        hop_mang[mang] = h
        muc_viec[mang] = _de_dat(muc)
        co = [v for v in muc.values() if v]
        tt = "thieu" if h is None else "cung" if h.get("muc") else "khac"
        dong.append({"ma": mang, "ten": k["mang"][mang]["ten"], "muc": muc, "dong_thuan": tt,
                     "muc_chung": h.get("muc") if h else None, "so_mon": len(co), "do_lech": do_lech(muc)})
        if mang == "nam_nay" and h:
            # Năm có lời riêng của lớp nhất quán (EN-2): dùng thẳng hộp ấy, không nói "mảng năm nay" rồi chương Năm nay in lại.
            hai = {"tuvi": muc["tuvi"], "battu": muc["battu"]}
            h_nq = nhat_quan.nam(nam_am, hai)
            if h_nq:
                hop_mang[mang] = _gan(h_nq, "hai_la_so")
                muc_viec[mang] = _de_dat(hai)
    so_cung = sum(1 for d in dong if d["dong_thuan"] == "cung")
    so_khac = sum(1 for d in dong if d["dong_thuan"] == "khac")
    da_dung: set[str] = set()
    chuong: list[dict] = []
    ck = k["chuong"]
    cts = k["cau_tu_soi"]

    # 1. Tổng quan (miễn phí): ma trận + các mảng cùng thấy; không có mảng cùng → mảng khác nhau đầu tiên
    mo = (k["tong_quan"]["mo_dau"] if n else k["tong_quan"]["mo_dau_hai_mon"]).format(so_cung=so_cung, so_khac=so_khac)
    # KT-2: "khác nhau" có hai loại — lệch một bậc (gần nhau) và ngược hẳn (cách thấy thuận, cách nhắc cần lưu ý). Chỉ là phép
    # so mức đã chấm, không gộp mức, không chọn bên; mảng ngược hẳn là mảng đáng đọc kỹ nhất.
    so_gan = sum(1 for d in dong if d.get("do_lech") == "gan")
    ds_nguoc = [d["ten"].lower() for d in dong if d.get("do_lech") == "nguoc"]
    if so_khac and ds_nguoc:
        mo += " " + L("cd.lech.nguoc", "Trong {so_khac} mảng khác nhau, {so_gan} mảng chỉ lệch một bậc; mảng các cách nhìn ngược hẳn nhau là {ds} — nên đọc kỹ chương ấy trước.",
                      so_khac=so_khac, so_gan=so_gan, ds=", ".join(ds_nguoc))
    elif so_khac:
        mo += " " + L("cd.lech.gan", "Cả {so_khac} mảng khác nhau đều chỉ lệch một bậc, không mảng nào các cách nhìn ngược hẳn nhau.", so_khac=so_khac)
    hop1 = [hop_mang[d["ma"]] for d in dong if d["dong_thuan"] == "cung"]
    if not hop1:
        # KT-2: không mảng nào cùng mức → nêu mảng các cách NGƯỢC hẳn nhau trước (đáng đọc nhất), rồi mới tới mảng lệch một bậc
        khac = sorted((d for d in dong if d["dong_thuan"] == "khac"), key=lambda d: 0 if d.get("do_lech") == "nguoc" else 1)
        hop1 = [hop_mang[d["ma"]] for d in khac][:1]
    for h in hop1:
        da_dung.add(h["ma_mau"])
    chuong.append(kh.chuong("tong_quan", ck["tong_quan"]["tieu_de"], [mo, k["tong_quan"]["cach_doc"]], hop=hop1,
                            cau_hoi=ck["tong_quan"]["cau_hoi"], cau_tu_soi=cts["tong_quan"]))

    # 2. Con người bạn: nét nổi nhất của từng cách (hộp gốc, giữ mã)
    hop2 = (_muon(tv, "tong_quan", "tuvi", "diem_manh", da_dung, 2)
            + _muon(bt, "tong_quan", "battu", "diem_manh", da_dung, 2)
            + _muon(n, "tong_quan", "nhantuong", "cot_loi", da_dung, 1)
            + _muon(n, "con_nguoi", "nhantuong", "diem_manh", da_dung, 2))
    chuong.append(kh.chuong("con_nguoi", ck["con_nguoi"]["tieu_de"], [str(k["mau"]["con_nguoi_mo"])] + ([] if n else [str(k["mau"]["thieu_nhan_tuong"])]),
                            hop=hop2, cau_hoi=ck["con_nguoi"]["cau_hoi"], cau_tu_soi=cts["con_nguoi"], thieu=None if n else L("cd.thieu.khao_sat", "Chưa có khảo sát gương mặt.")))

    # 3–5. Chương theo mảng: dòng mức từng cách + hộp "khác nhau" (hộp "cùng" đã ở chương 1) + hộp mượn mỗi môn
    def _chuong_mang(ma: str, mo_dau: str | None, **them) -> dict:
        doan = [mo_dau] if mo_dau else []
        hop = []
        for mang in MANG_CUA_CHUONG[ma]:
            d = next((x for x in dong if x["ma"] == mang), None)
            if d is None:                                       # mảng đã bỏ cho trẻ
                continue
            doan.append(_dong_muc(mang, d["muc"]))
            h = hop_mang[mang]
            if h and d["dong_thuan"] == "khac" and h["ma_mau"] not in da_dung:   # hộp đã ở chương 1 thì không lặp
                hop.append(h); da_dung.add(h["ma_mau"])
            uu = _LOAI.get(d["muc_chung"]) if d["muc_chung"] else None
            for m in MON:
                hop += _muon(bao[m], CHUONG_MON[mang][m], m, uu, da_dung, 1)
        co_mang = [x for x in MANG_CUA_CHUONG[ma] if x in hop_mang]
        muc_chung = [hop_mang[x]["muc"] for x in co_mang if hop_mang[x] and hop_mang[x].get("muc")]
        muc = muc_chung[0] if len(set(muc_chung)) == 1 and len(muc_chung) == len(co_mang) else None
        c = kh.chuong(ma, ck[ma]["tieu_de"], doan, hop=hop, muc=muc, cau_hoi=ck[ma]["cau_hoi"], cau_tu_soi=cts[ma], **them)
        # RIÊNG-1: người từ 60 tuổi không nhận câu công việc / kinh doanh
        if (htl := [] if cao and ma == "cong_viec_tien" else _hai_tra_loi(tv, bt, ma)):
            c["hai_tra_loi"] = htl
        return c

    if not tre:
        chuong.append(_chuong_mang("cong_viec_tien", str(k["mau"]["mang_mo"])))
    chuong.append(_chuong_mang("tinh_cam_gia_dinh", str(k["mau"]["mang_mo"]) if tre else None))     # lời dẫn chỉ ở chương mảng đầu tiên
    chuong.append(_chuong_mang("suc_khoe", str(k["mau"]["suc_khoe_mo"]), mien_tru=str(k["mau"]["suc_khoe_mien_tru"])))

    # 6. Năng lượng: hành lá số cần (hai cách Bát tự) × dáng mặt — chương "Tướng và lá số" của Nhân tướng đã ghép, mượn nguyên
    hop6 = _muon(n, "tuong_va_la_so", "nhantuong", "cot_loi", da_dung, 3) if n else []
    doan6 = [str(k["mau"]["nang_luong_mo"])]
    if not hop6:                   # chưa có khảo sát, hoặc dáng mặt là hình pha (đa số người): vẫn nói đủ hành lá số cần
        c1, c2 = (", ".join(_tn.ten("hanh", h) for h in pt[x]["hanh"]) for x in ("cach_1", "cach_2"))
        hai_cach = L("cd.hai_cach", " Cách 1 (cân sức): {c1}; cách 2 (theo tháng sinh): {c2}.",
                     c1=c1 or L("cd.chua_ro", "chưa rõ"), c2=c2 or L("cd.chua_ro", "chưa rõ"))
        if n:
            doan6 += [*(_chuong(n, "tuong_va_la_so") or {}).get("doan", []), hai_cach.strip()]
        else:
            doan6.append(str(k["mau"]["nang_luong_thieu"]) + hai_cach)
        # thói quen bù hành: mượn nguyên hai hộp "Cách 1 / Cách 2" của chương Năng lượng trong bài Bát tự
        hop6 = _muon(bt, "ngu_hanh", "battu", None, da_dung, 2, loc=lambda h: ".cach1." in h["ma_mau"] or ".cach2." in h["ma_mau"])
    chuong.append(kh.chuong("nang_luong", ck["nang_luong"]["tieu_de"], doan6, hop=hop6, cau_hoi=ck["nang_luong"]["cau_hoi"],
                            cau_tu_soi=cts["nang_luong"], thieu=None if n else L("cd.thieu.can_khao_sat", "Cần khảo sát gương mặt.")))

    # 7. Năm nay: hai lá số cùng / khác mức năm (EN-2 nhat_quan) + hộp năm của từng cách
    d_nam = next(x for x in dong if x["ma"] == "nam_nay")
    hop7 = []
    h_nam = hop_mang["nam_nay"]
    if h_nam and h_nam["ma_mau"] not in da_dung:           # đã ở chương 1 thì không in lại
        da_dung.add(h_nam["ma_mau"]); hop7.append(h_nam)
    # KT-2: mượn đúng hộp NĂM (lưu niên) của từng lá số; không có thì mới lấy hộp thời điểm đầu tiên như cũ
    hop7 += (_muon(tv, "nam_nay", "tuvi", "thoi_diem", da_dung, 1, loc=lambda h: h.get("ma_mau", "").startswith(HOP_NAM["tuvi"]))
             or _muon(tv, "nam_nay", "tuvi", "thoi_diem", da_dung, 1, loc=lambda h: h.get("muc") and ".thang" not in h.get("ma_mau", "")))
    hop7 += (_muon(bt, "nam_nay", "battu", "thoi_diem", da_dung, 1, loc=lambda h: h.get("ma_mau", "").startswith(HOP_NAM["battu"]))
             or _muon(bt, "nam_nay", "battu", "thoi_diem", da_dung, 1, loc=lambda h: h.get("muc")))
    hop7 += _muon(n, "nam_nay", "nhantuong", "thoi_diem", da_dung, 1)
    chuong.append(kh.chuong("nam_nay", ck["nam_nay"]["tieu_de"], [str(k["mau"]["nam_nay_mo"]), _dong_muc("nam_nay", d_nam["muc"])],
                            hop=hop7, cau_hoi=ck["nam_nay"]["cau_hoi"], cau_tu_soi=cts["nam_nay"]))

    # 8. Điều bạn đã xác nhận (Ý2): lớp giao thoa từ phiếu của chính người xem — mã hộp, không chữ; hộp giữ mã ds.giao_thoa.*
    chuong.append(_chuong_da_xac_nhan(ca_nhan, da_dung))

    # 9. Việc nên làm: từ hộp tổng hợp từng mảng — mảng cùng nhắc đi chậm trước, rồi khác nhau, rồi thuận
    def _uu(d: dict) -> tuple:
        mc = d["muc_chung"]
        return (0 if mc == "can_chu_dong" else 1 if d["dong_thuan"] == "khac" else 2 if mc == "can_bang" else 3, MANG_CO_MUC.index(d["ma"]))
    hop8 = []
    for d in sorted(dong, key=_uu):
        h = hop_mang[d["ma"]]
        if not h:
            continue
        td = re.split(r": |：", h["tieu_de"].rstrip(".。"), maxsplit=1)[-1]          # tiêu đề hộp mở bằng "{mảng}: " / "Năm {nam}: " — không gọi tên hai lần
        hop8.append(_gan(kh.hop("loi_khuyen", _viec(d["ma"], muc_viec[d["ma"]], buoc_dau=True),
                                L("cd.tu_mang", "Từ mảng {mang}: {td}.", mang=d["ten"].lower(), td=td),
                                can_cu=h.get("can_cu"), ma=kh.ma_mau(MO_DUN, "loi_khuyen", d["ma"])), "ba_mon"))
        if len(hop8) >= TOI_DA_LOI_KHUYEN:
            break
    chuong.append(kh.chuong("loi_khuyen", ck["loi_khuyen"]["tieu_de"], [str(k["mau"]["loi_khuyen_mo"])], hop=hop8,
                            cau_hoi=ck["loi_khuyen"]["cau_hoi"], cau_tu_soi=cts["loi_khuyen"]))

    k_hc = hc.khai(bt_sinh, tuoi)
    if k_hc:
        for c in chuong:
            c["hop"] = hc.gap_hop(c.get("hop") or [], k_hc, tuoi)
            _hoan_canh(c, bao, k_hc)
    if cao:
        from app.luangiai import loi_cao_tuoi as lc  # noqa: PLC0415
        lc.truoc(chuong, tuoi, "cd")
        for c in chuong:
            if c["ma"] == "cong_viec_tien":
                c["tieu_de"], c["cau_hoi"] = lc.ten_chuong("tien_bac")
    for c in chuong:
        c["moi_xem"] = _moi_xem(c)
    cot_loi = [{**h, "tu_chuong": "tong_quan", "loai_goc": h["loai"], "loai": "cot_loi"}
               for h in chuong[0]["hop"] if not h.get("it_lien_quan")][:TOI_DA_COT_LOI]
    bc = {"phien_ban": kh.PHIEN_BAN, "mo_dun": MO_DUN, "phai": PHAI_BA_MON, "ngay_xem": ngay_xem.isoformat(),
          "ma_tran": {"mon": list(MON), "ten_mon": {m: _ten(m) for m in MON}, "dong": dong,
                      "dem": {x: sum(1 for d in dong if d.get("do_lech") == x) for x in ("cung", "gan", "nguoc")},
                      **({"tuong_it": {"so_net": so_net, "toi_thieu": TUONG_TOI_THIEU}} if 0 < so_net < TUONG_TOI_THIEU else {})},
          **dsc.vai_doc(tuoi), "so_mang_cung": so_cung, "so_mang_khac": so_khac, "thieu": thieu, "cot_loi": cot_loi, "chuong": chuong,
          "ket": str(k["tong_quan"]["ket"]), "trang_thai": k["_meta"]["trang_thai"], "dien_dat": "mau",
          "nguon": L("cd.nguon", "Tử vi Nam phái · Bát tự Tử Bình · Nhân tướng (Ma Y, Thần Tướng Toàn Biên) — ghép, không thêm dữ kiện")}
    from app.luangiai import loi_cao_tuoi, loi_tre  # noqa: PLC0415
    return loi_cao_tuoi.ap(loi_tre.ap(kh.ap_hoc(bc, trong_so, ca_nhan), tuoi), tuoi, "cd")     # CUA-TRE: lời KB của chính Chân dung cũng qua một cửa
