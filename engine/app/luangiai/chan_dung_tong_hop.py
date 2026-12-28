# -*- coding: utf-8 -*-
"""CD-3 (2026-12-28, thay CD-1) — RULES "Chân dung tổng hợp": bạn là người thế nào, qua năm cách xem (Tử vi · Bát tự · Thần số ·
Chiêm tinh · Nhân tướng).

CD-1 ghép MỨC từng mảng đời của ba báo cáo rồi báo "ba cách cùng thấy". Đo lại (docs/CHAN-DUNG-TONG-HOP.md mục 7): 71 % số hộp là
chép từ bài Tử vi / Bát tự / Nhân tướng, một nửa số chữ nói về các cách xem chứ không nói về người đọc, và hai lá số trùng mức
đúng bằng trùng ngẫu nhiên (kappa ≈ 0). Nay bài trả lời câu hỏi mà từng môn riêng không trả lời được: CON NGƯỜI — nét nào nhiều
cách cùng nhắc, nét ấy hiếm hay nhiều người có, ba lớp ngoài / cốt lõi / bên trong, chỗ nào có hai mặt, và những nét ấy hiện ra
thế nào khi làm việc, khi thương một người, khi mệt. Luật ghép nét ở `luangiai/chan_dung_net.py`.
Mức sáu mảng đời vẫn đọc từ ba báo cáo (một bộ tính, không gộp, không chọn bên — `ma_tran`), chỉ là phần phụ: khối "Hai lá số
giống và khác ở đâu" ở /tu-vi, /bat-tu dùng chung. Chương "Từng mảng đời" chỉ đặt câu trả lời của hai lá số cạnh nhau.
Ý2: chương "Điều bạn đã xác nhận" từ phiếu của chính người xem, chỉ có khi đủ phiếu (chương chỉ có lời mời thì không bán)."""
from __future__ import annotations

import datetime as dt
from pathlib import Path

from app import config
from app.luangiai import doi_song_khuon as kh
from app.kb import nap
from app.kb.loi import L
from app.luangiai import chan_dung_net as net
from app.luangiai import doi_song_chung as dsc
from app.luangiai import giao_thoa as gt
from app.luangiai import hoan_canh as hc

MO_DUN = "chan_dung"
PHAI_BAI = "chan_dung_net_1"        # phái của hộp ghép: đổi luật ghép nét thì tăng số, phiếu cũ không trộn vào lời mới
PHAI = {"tuvi": "nam_phai_viet", "battu": "tu_binh", "nhantuong": "nhan_tuong_tong_hop", "giao_thoa": gt.PHAI, "net": PHAI_BAI}
MON = ("tuvi", "battu", "nhantuong")
THU_TU_CHUONG = ["tong_quan", "con_nguoi", "hai_mat", "cong_viec_tien", "tinh_cam_gia_dinh", "khi_met", "mang_doi", "da_xac_nhan", "loi_khuyen"]
BO_TRE = ("cong_viec_tien", "tinh_cam_gia_dinh")      # CUA-TRE: bài cho cha mẹ đọc hộ không nói chuyện đi làm, chuyện lứa đôi
BO_CAO = ("cong_viec_tien",)                          # RIÊNG-1: từ 60 tuổi không có chương đi làm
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
MANG_BO_TRE = ("cong_viec", "tien_bac", "tinh_cam")   # CUA-TRE: bài cho cha mẹ đọc hộ không đọc các mảng này
_KB = Path(__file__).parents[1] / "kb" / "data" / "chan_dung_kb.json"


@nap.nho
def kb() -> dict:
    return nap.doc(_KB.name)


def _ten(mon: str) -> str:
    return kb()["mon"][mon]["ten"]


def _gan(h: dict, nguon: str, **them) -> dict:
    """Hộp mượn / tổng hợp mang `nguon` + `phai` của môn; bỏ trường nội bộ và tham chiếu của bài gốc."""
    h = {k: v for k, v in h.items() if not k.startswith("_") and k not in ("tham_chieu", "tu_chuong", "loai_goc")}
    h.update({"nguon": nguon, "phai": h.get("phai") or PHAI[nguon], **them})
    return h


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


# MASTER-2b — "Một câu hỏi, hai lá số trả lời": đặt CẠNH NHAU câu trả lời thẳng (LH-1 / LH-2) của Tử vi và Bát tự cho cùng
# một câu hỏi. Chỉ CHÉP câu đã dựng của hai bài gốc (cùng lời, cùng `ma_mau`, phiếu về đúng môn) — không lời mới, không gộp
# mức, không chọn bên (CD-1). Câu mang nhãn nặng (LH-1: bền / người thứ ba) KHÔNG đưa vào đây: nhãn ấy phải đi cùng điều
# kiện + việc nên làm của chương gốc. Bài của trẻ dưới 16 và người từ 60 tuổi không có lớp này (bài gốc không có chương).
_CAU_HAI_LA = {"cong_viec_tien": (("tien_bac", ("kinh_doanh",)), ("su_nghiep", ("chu_hay_cong", "trai_nghe")), ("tien_bac", ("giu_tien", "kiem_bang_gi"))),
               "tinh_cam_gia_dinh": (("tinh_cam", ("hanh_phuc", "som_muon")), ("gia_dinh", ("cha_me", "con_cai", "anh_em")))}
# CD-3: các câu này về chương "Từng mảng đời" (trả Sao, như câu gốc trong bài Tử vi / Bát tự).
HAI_LA_TOI_DA = {"cong_viec_tien": 2, "tinh_cam_gia_dinh": 3}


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
def _chuong_da_xac_nhan(ca_nhan: dict | None) -> dict | None:
    """Phiếu `ca_nhan` ({mã: dung|chua_dung}, do web đọc RLS của người đang xem) → `giao_thoa.lap` (ba luật A/B/C trên MÃ) → một
    chương khuôn `doi_song_1`. Chưa đủ phiếu → None (chương chỉ có lời mời thì không chiếm một chương của bài)."""
    k = kb()
    ck = k["chuong"]["da_xac_nhan"]
    phieu = {m: v for m, v in (ca_nhan or {}).items() if v in ("dung", "chua_dung") and isinstance(m, str)}
    kq = gt.lap([], ca_nhan=phieu) if phieu else {"du": False, "so_dung": 0}
    if not kq["du"] or kq["so_dung"] < TOI_THIEU_XAC_NHAN or not kq["hop"]:
        return None
    doan = [str(k["mau"]["da_xac_nhan_mo"]), kq["tom_tat"]]
    if kq["so_chua_dung"]:
        doan.append(str(k["mau"]["da_xac_nhan_co_chua_dung"]).format(so=kq["so_chua_dung"]))
    return kh.chuong("da_xac_nhan", ck["tieu_de"], doan, hop=[_gan(h, "giao_thoa") for h in kq["hop"] if h.get("ma_mau")], tom_tat=kq["tom_tat"],
                     cau_hoi=ck["cau_hoi"], cau_tu_soi=k["cau_tu_soi"]["da_xac_nhan"], so_xac_nhan=kq["so_dung"], so_chua_dung=kq["so_chua_dung"])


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


# ------------------------------------------------------------------ CD-3: chân dung theo nét
def _cung_tuvi(tv_sinh: dict) -> dict:
    """Mười hai cung đã chấm của lá số (đúng hàm bài Tử vi dùng) — chỉ đọc sao chính ở Mệnh, Thiên Di, Phúc Đức."""
    from app.calc import tuvi_an_sao as az  # noqa: PLC0415
    from app.hoidap.tuvi import tom_tat  # noqa: PLC0415
    from app.luangiai import tuvi_doi_song as tds  # noqa: PLC0415
    s = az.chuan_sinh(tv_sinh)
    return tds.cham_cung(tom_tat(az.an_sao_tho(s["ngay"], s["ti"], s["gioi_tinh"], "vi-VN", hoa_linh=s.get("hoa_linh", "viet"), **tds._sinh_kw(s))))


def _natal(ngay_sinh: dt.date, noi: dict | None) -> dict | None:
    """Bản đồ sao (chỉ đọc Mặt Trời, Mặt Trăng, Cung Mọc). Không rõ nơi sinh / ngoài khoảng lịch thiên văn → bỏ cách xem này."""
    from app.calc import chiem_tinh_natal as ctn  # noqa: PLC0415
    if not noi:
        return None
    try:
        return ctn.lap_ban_do_natal(ngay_sinh=ngay_sinh, **noi)
    except ValueError:            # LoiNoiSinh cũng là ValueError
        return None


def _hop_net(loai: str, nhan: str, o: dict, ma: tuple[str, ...], tn: list[dict], ds_net: list[str], **them) -> dict:
    can_cu = list(dict.fromkeys(c for x in ds_net for c in net.can_cu_net(tn, x)))
    return _gan(kh.hop(loai, o["tieu_de"], o["noi_dung"], huong_xu_ly=o.get("lam"), can_cu=can_cu, ma=kh.ma_mau(MO_DUN, *ma), nhan=nhan, **them), "net")


def _hang_tieng_noi(ds: list[dict]) -> list[dict]:
    """Hàng của hộp ba lớp: mỗi nguồn MỘT hàng — cung có hai sao chính thì hai câu nằm chung hàng."""
    ra: dict[str, dict] = {}
    for t in ds:
        if (r := ra.get(t["goc"])) is None:
            ra[t["goc"]] = {"ma": t["goc"], "nhan": t["ten_mon"], "tieu": f"{t['ten_goc']}: {t['ten']}", "loi": t["cau"]}
        else:
            r["tieu"] += f", {t['ten']}"
            r["loi"] += f" {t['cau']}"
    return list(ra.values())


def _khoi_net(tn: list[dict], khoa: list, kq: dict, lop: dict[str, str | None]) -> dict:
    """Khối đầu bài cho web VẼ (web không tính): câu chân dung, năm cách xem, sáu cặp nét kèm cách xem đứng về phía nào."""
    k = net.kb()
    dm, cau = net.dem_mon(khoa), k["cau"]
    ds = [k["net"][x["ma"]]["loi"] for x in kq["net"][:2]]
    dong = [cau["hai_net" if len(ds) == 2 else "mot_net"].format(**dict(zip("ab", ds)))] if ds else []
    dong += [cau[lp].format(x=k["net"][lop[lp]][lp]) for lp in ("ngoai", "trong") if lop[lp]]
    mon = [m for m in net.MON if any(t["mon"] == m for t in tn)]
    return {"cau": dong, "cach": [{"ma": m, "ten": k["mon"][m]} for m in mon],
            "net": [{"ma": x["ma"], "ten": k["net"][x["ma"]]["ten"], "mon": x["mon"],
                     # tỉ lệ đo trên các cách xem tính từ ngày giờ sinh — dáng mặt tự chọn không vào phép đo nên không vào con số
                     "so_cach": (n_do := sum(m in net.MON_DO for m in x["mon"])),
                     "phan_tram": None if x["ti_le"] is None or n_do < 2 else int(net._phan_tram(x["ti_le"]))} for x in kq["net"]],
            "truc": [{"ma": t, **{b: {"ma": x, "ten": k["net"][x]["ten"], "mon": dm.get(x, [])} for b, x in zip(("trai", "phai"), cap)}}
                     for t, cap in k["truc"].items() if any(x in dm for x in cap)],
            "hai_mat": [x["truc"] for x in kq["hai_mat"]]}


@kh.vi_quyet_dinh       # CUA-TRE: bản Anh theo quyết định gập / bỏ của bản Việt (loi_tre)
def lap(tv_sinh: dict, bt_sinh: dict, tra_loi: dict | None, ngay_xem: dt.date | None = None, *,
        trong_so: dict | None = None, ca_nhan: dict | None = None, ho_ten: str | None = None, quy_uoc: str = "tong_het",
        ngay_sinh: dt.date | None = None, noi: dict | None = None, biet_gio: bool = True) -> dict:
    """`tv_sinh` như `tuvi_doi_song.lap`, `bt_sinh` như `battu_doi_song.lap`, `tra_loi` = khảo sát Nhân tướng (rỗng = chưa có).
    `ho_ten` (tuỳ chọn, chỉ để tính hai con số theo tên, không ra đầu ra) · `noi` = {gio_sinh, noi_sinh, vung_vn} cho bản đồ sao ·
    `biet_gio=False`: bỏ Tử vi và Cung Mọc khỏi phần nét (giờ tạm không nói được gì về con người).
    → báo cáo khuôn `doi_song_1` + `chan_dung_net` (khối đầu bài) + `ma_tran` (mảng × môn, chỉ mức) — web vẽ, không tính.
    HC-2e: điều người dùng tự khai đi trong `tv_sinh` / `bt_sinh` như Luận giải toàn bộ, không ra đầu ra, không đổi nét."""
    from app.calc import nhan_tuong as calc_nt  # noqa: PLC0415
    from app.luangiai import battu_doi_song as bds  # noqa: PLC0415
    from app.luangiai import nhan_tuong as nt  # noqa: PLC0415
    from app.luangiai import tuvi_doi_song as tds  # noqa: PLC0415

    ngay_xem = ngay_xem or config.hom_nay_vn()
    k, kn = kb(), net.kb()
    # CUA-TRE (TUOI-16): người được xem chưa đủ 16 tuổi tròn → bài cho cha mẹ đọc hộ; RIÊNG-1: từ 60 tuổi — bài gốc ở chế độ gọn.
    tuoi = hc.tuoi_tron(bt_sinh["lich"].date(), ngay_xem)
    tre, cao = tuoi < config.TUOI_NGUOI_LON, tuoi >= config.TUOI_CAO
    tv = tds.lap(tv_sinh, ngay_xem, gon_tre=tre or cao)
    ls_bt = bds._la_so(bt_sinh)
    bt = bds.lap(bt_sinh, ngay_xem, ls=ls_bt, gon_tre=tre or cao)
    tl = calc_nt.tra_loi_sach(tra_loi)
    so_net = len(tl or {})
    n = None
    if tl:      # khảo sát dù ít nét vẫn là một cách nhìn (DUYET-13); ít hơn TUONG_TOI_THIEU nét thì ma trận báo `tuong_it` để web nhắc
        pt = bds.phan_tich(ls_bt)
        n = nt.bao_cao(tl, nam_sinh=bt_sinh["lich"].date(), gioi_tinh=bt_sinh.get("gioi_tinh"), ngay_xem=ngay_xem,
                       battu={"cach_1": {"hanh": pt["cach_1"]["hanh"]}, "cach_2": {"hanh": pt["cach_2"]["hanh"]}})
    bao = {"tuvi": tv, "battu": bt, "nhantuong": n}

    # ---- phần phụ: mức sáu mảng đời của ba báo cáo (không gộp, không chọn bên)
    dong = []
    for mang in MANG_CO_MUC:
        if (tre and mang in MANG_BO_TRE) or (cao and mang == "cong_viec"):
            continue
        muc = {m: _muc_mon(bao[m], m, mang) for m in MON}
        lech = do_lech(muc)
        co = [v for v in muc.values() if v]
        dong.append({"ma": mang, "ten": k["mang"][mang]["ten"], "muc": muc, "dong_thuan": "thieu" if lech is None else "cung" if lech == "cung" else "khac",
                     "muc_chung": co[0] if lech == "cung" else None, "so_mon": len(co), "do_lech": lech})

    # ---- phần chính: nét người
    ns = ngay_sinh or bt_sinh["lich"].date()
    natal = _natal(ns, {**noi, "gio_sinh": noi.get("gio_sinh") if biet_gio else None} if noi else None)
    hinh = calc_nt.ngu_hinh(tl)["hinh"] if tl else None
    khoa = net.khoa_tu_la_so(cung_tuvi=_cung_tuvi(tv_sinh) if biet_gio else None, can_ngay=ls_bt["nhat_chu"]["can"],
                             cach=ls_bt["dung_than"]["cach_cuc"]["ma"], sinh=ns, natal=natal, ho_ten=ho_ten, quy_uoc=quy_uoc, hinh=hinh)
    tn, kq = net.tieng_noi(khoa), net.chon(khoa)
    lop = {lp: net.net_cua_lop(khoa, lp) for lp in net.LOP}
    # nét dùng cho các chương theo hoàn cảnh: nét nổi trước, thiếu thì lấy nét tiêu biểu của từng lớp (không lấy hai nét đối nhau)
    ds_net = [x["ma"] for x in kq["net"]]
    for lp in ("loi", "trong", "ngoai"):
        if len(ds_net) < 2 and lop[lp] and lop[lp] not in ds_net and net.doi()[lop[lp]] not in ds_net:
            ds_net.append(lop[lp])
    ck, cts, mo, N = k["chuong"], k["cau_tu_soi"], kn["mo"], kn["net"]
    chuong: list[dict] = []

    def them(ma: str, doan: list[str], hop: list[dict], **kw) -> None:
        if not ((tre and ma in BO_TRE) or (cao and ma in BO_CAO)):
            chuong.append(kh.chuong(ma, ck[ma]["tieu_de"], [d for d in doan if d], hop=hop, cau_hoi=ck[ma]["cau_hoi"], cau_tu_soi=cts[ma], **kw))

    khoi = _khoi_net(tn, khoa, kq, lop)
    # 1. Bạn là người thế nào: nét nhiều cách cùng nhắc, nói thẳng hiếm hay phổ biến
    hop1 = []
    for x in kq["net"]:
        o = N[x["ma"]]
        h = _hop_net("diem_manh", o["ten"], {"tieu_de": o["tieu_de"], "noi_dung": f"{o['mo_ta']} {net.cau_do_hiem(x)}", "lam": o["dung"]},
                     ("net", x["ma"], str(len(x["mon"]))), tn, [x["ma"]])
        h["can_cu"].append(kn["can_cu_cach_doc"])
        hop1.append(h)
    them("tong_quan", [mo["tong_quan"].format(so=len(khoi["cach"]), mon=net.ten_mon([c["ma"] for c in khoi["cach"]])), "" if biet_gio else kn["thieu_gio"]], hop1)
    # 2. Ba lớp: mỗi lớp là lời của các cách xem nhìn từ cùng một chỗ đứng
    hop2 = []
    for lp in net.LOP:
        ds = [t for t in tn if t["lop"] == lp]
        if ds:
            o = kn["lop"][lp]
            hop2.append(_gan(kh.hop("cot_loi", o["tieu_de"].format(x=N[lop[lp]][lp]) if lop[lp] else o["tieu_de_trong"], o["noi_dung"],
                                    ma=kh.ma_mau(MO_DUN, "lop", lp, lop[lp] or "khong_ro"), nhan=o["ten"], lop_mo=True,
                                    lop=_hang_tieng_noi(ds)), "net"))
    them("con_nguoi", [mo["con_nguoi"]], hop2)
    # 3. Hai mặt
    hop3 = []
    for x in kq["hai_mat"]:
        o = kn["hai_mat"][x["truc"]]
        loi = {**o, **(o[x["kieu"]] if x["kieu"] else {}), "lam": o["lam"]}
        hop3.append(_hop_net("loi_khuyen", f"{N[x['a']]['ten']} · {N[x['b']]['ten']}", loi,
                             ("hai_mat", x["truc"], (x["kieu"] or "hai_ben").replace(">", "_")), tn, [x["a"], x["b"]]))
    them("hai_mat", [mo["hai_mat"] if hop3 else mo["hai_mat_khong"]], hop3)
    # 4–6. Cùng những nét ấy khi làm việc, khi ở nhà, khi mệt
    for ma, bc_, loai in (("cong_viec_tien", "viec", "diem_manh"), ("tinh_cam_gia_dinh", "nha", "diem_manh"), ("khi_met", "met", "luu_y")):
        them(ma, [mo[ma]], [_hop_net(loai, N[x]["ten"], N[x][bc_], (ma, x), tn, [x]) for x in ds_net])
    # 7. Từng mảng đời: hai lá số trả lời cùng một câu (chép câu của hai bài gốc)
    htl = [] if tre else [r for m in _CAU_HAI_LA if not (cao and m == "cong_viec_tien") for r in _hai_tra_loi(tv, bt, m)]
    them("mang_doi", [mo["mang_doi"], *([] if htl else [_dong_muc(d["ma"], d["muc"]) for d in dong])], [], **({"hai_tra_loi": htl} if htl else {}))
    # 8. Điều bạn đã xác nhận (Ý2) — chỉ khi đủ phiếu
    if (c := _chuong_da_xac_nhan(ca_nhan)) is not None:
        chuong.append(c)
    # 9. Việc nên làm theo nét (việc cho chỗ hai mặt đã nằm ngay trong hộp của chương hai mặt — không nhắc lại)
    hop9 = [_hop_net("loi_khuyen", N[x]["ten"], {"tieu_de": N[x]["v21"], "noi_dung": kn["viec21"].format(ten=N[x]["ten"])}, ("loi_khuyen", x), tn, [x]) for x in ds_net]
    them("loi_khuyen", [mo["loi_khuyen"]], hop9)

    k_hc = hc.khai(bt_sinh, tuoi)
    if k_hc:
        for c in chuong:
            _hoan_canh(c, bao, k_hc)
            c["hop"] = hc.gap_hop(c["hop"], k_hc, tuoi)
    if cao:
        from app.luangiai import loi_cao_tuoi as lc  # noqa: PLC0415
        lc.truoc(chuong, tuoi, "cd")
    for c in chuong:
        c["moi_xem"] = _moi_xem(c)
    bc = {"phien_ban": kh.PHIEN_BAN, "mo_dun": MO_DUN, "phai": PHAI_BAI, "ngay_xem": ngay_xem.isoformat(), "chan_dung_net": khoi,
          "ma_tran": {"mon": list(MON), "ten_mon": {m: _ten(m) for m in MON}, "dong": dong, "cach_doc": str(k["tong_quan"]["cach_doc"]),
                      "dem": {x: sum(1 for d in dong if d["do_lech"] == x) for x in ("cung", "gan", "nguoc")},
                      **({"tuong_it": {"so_net": so_net, "toi_thieu": TUONG_TOI_THIEU}} if 0 < so_net < TUONG_TOI_THIEU else {})},
          **dsc.vai_doc(tuoi), "so_mang_cung": sum(1 for d in dong if d["dong_thuan"] == "cung"),
          "so_mang_khac": sum(1 for d in dong if d["dong_thuan"] == "khac"), "thieu": [] if n else ["nhan_tuong"], "cot_loi": [], "chuong": chuong,
          "ket": str(k["tong_quan"]["ket"]), "trang_thai": k["_meta"]["trang_thai"], "dien_dat": "mau",
          "nguon": L("cd.nguon", "Tử vi Nam phái · Bát tự Tử Bình · Thần số Pitago · Chiêm tinh phương Tây · Nhân tướng — ghép câu có sẵn, không thêm dữ kiện")}
    from app.luangiai import loi_cao_tuoi, loi_tre  # noqa: PLC0415
    return loi_cao_tuoi.ap(loi_tre.ap(kh.ap_hoc(bc, trong_so, ca_nhan), tuoi), tuoi, "cd")     # CUA-TRE: lời KB của chính Chân dung cũng qua một cửa
