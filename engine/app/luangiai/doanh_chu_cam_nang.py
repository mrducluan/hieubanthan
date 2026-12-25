# -*- coding: utf-8 -*-
"""Chặng 2 (Mở rộng Kinh doanh) — Cẩm nang Chiến lược & Bài trí Kinh doanh Liên mảng
(`POST /v1/doanh-chu/cam-nang-kinh-doanh`).

Điều phối trực tiếp (không viết lặp phép tính):
  - Bát tự (`calc.battu`, `battu_doi_song`, `ung_dung_co_dien`): Mũi nhọn Thập thần thương trường + Phương vị/Chất liệu Dụng thần.
  - Tử vi (`tuvi_doi_song`, khi có giờ sinh): Cung Thiên Di (đánh xa vs giữ cứ điểm), Cung Nô Bộc (giao quyền nhân sự), Cung Điền Trạch (mặt bằng).
  - Phong thuỷ (`calc.phongthuy`, `calc.huyen_khong.trach_ban` + `thanh_mon`, `doanh_chu_mat_bang`): So sánh 1–3 mặt bằng ứng viên,
    khai mở Thành Môn Quyết Vận 9, bố trí Bàn Chủ cơ sở, Quầy Thu ngân, Cửa đón khách, Khu giữ tĩnh & Checklist Loan đầu thực địa.
"""
from __future__ import annotations

import datetime as dt

from app import ngon_ngu
from app.calc import battu as bt_calc, huyen_khong as hk, phongthuy as pt, tuvi_an_sao as az
from app.config import hom_nay_vn
from app.kb import nap, ten as ten_kb
from app.luangiai import (
    battu_doi_song as btd,
    doanh_chu_mat_bang as dcmb,
    tuvi_doi_song as tvd,
)

_TEP = "doanh_chu_cam_nang_kb.json"
_NORM_H = {"Kim": "Kim", "Mộc": "Mộc", "Thủy": "Thủy", "Thuỷ": "Thủy", "Hỏa": "Hỏa", "Hoả": "Hỏa", "Thổ": "Thổ"}
_SINH = {"Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim", "Kim": "Thủy", "Thủy": "Mộc"}
_KHAC = {"Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc"}


def _kb() -> dict:
    return nap.doc(_TEP)


def _mui_nhon_tu_ngu_hanh(nc_hanh: str, diem_norm: dict[str, float]) -> str:
    h_troi = max(diem_norm.items(), key=lambda kv: kv[1])[0]
    if h_troi == nc_hanh:
        return "ty_kiep"
    if _SINH[nc_hanh] == h_troi:
        return "thuc_thuong"
    if _KHAC[nc_hanh] == h_troi:
        return "tai_tinh"
    return "quan_an"


def _cham_mot_mat_bang(
    mb_in: dict,
    *,
    idx: int,
    ngay_sinh: dt.date,
    gioi_tinh: str,
    hom_nay: dt.date,
    k: dict,
) -> dict:
    do_h = float(mb_in["do_huong"])
    rong, sau = mb_in.get("rong"), mb_in.get("sau")
    nam_xay = int(mb_in["nam_xay"]) if mb_in.get("nam_xay") is not None else None
    loai_hinh = mb_in.get("loai_hinh") or "cua_hang"
    ten_diem = (mb_in.get("ten_diem") or "").strip() or (
        f"Mặt bằng #{idx}" if ngon_ngu.la_viet() else f"Candidate #{idx}"
    )

    # Một bộ tính với Mặt bằng & Khai trương (MB-1); không xếp hạng các mặt bằng (không điểm số).
    kq_mb = dcmb.kiem_tra_mat_bang(
        do_huong=do_h, nam_xay=nam_xay,
        ngay_sinh=ngay_sinh.day, thang_sinh=ngay_sinh.month, nam_sinh=ngay_sinh.year,
        gioi_tinh=gioi_tinh, loai_hinh=loai_hinh, ngay_bat_dau=hom_nay, co_ngay=False, rong=rong, sau=sau,
    )
    info_mb = kq_mb["mat_bang"]

    # Thành Môn chỉ khi biết năm xây (không biết năm thì không lập bàn sao, không nói Thành Môn — MB-1). Phép này lấy SAO ĐƯƠNG
    # VẬN (`hk.thanh_mon`): tính theo vận HIỆN TẠI; nhà xây ở vận khác thì nêu thêm kết quả theo vận xây để người đọc không lẫn.
    thanh_mon_quyet = None
    if info_mb.get("van"):
        van_nay, van_xay = int(info_mb["van_hien_tai"]), int(info_mb["van"])
        ktm = k["thanh_mon"]

        def _chon_tm(van: int) -> dict | None:
            r = hk.thanh_mon(van, info_mb["son_toa"])
            return r["chinh"] if r["chinh"]["dung_duoc"] else r["phu"] if r["phu"]["dung_duoc"] else None

        tm_chon = _chon_tm(van_nay)
        if tm_chon:
            loi_tm = ktm["co"].format(vai=ktm["vai"][tm_chon["vai"]], phuong=ten_kb.ten("huong", tm_chon["phuong"]), van=van_nay)
        else:
            loi_tm = ktm["khong"].format(van=van_nay)
        ghi_chu = []
        if van_xay != van_nay:
            tm_cu = _chon_tm(van_xay)
            if tm_cu and (not tm_chon or tm_cu["phuong"] != tm_chon["phuong"]):
                ghi_chu.append(ktm["van_xay_khac" if tm_chon else "van_xay_khac_khong"].format(van_xay=van_xay, cu=ten_kb.ten("huong", tm_cu["phuong"]),
                                                          nam_dau=hk.nam_dau_van(van_nay), van=van_nay))
        if tm_chon:
            sao_o = next((o["sao_nam"] for o in kq_mb["so_do"] if o["phuong_ma"] == tm_chon["phuong"]), None)
            if sao_o in dcmb.SAO_TINH:
                ghi_chu.append(ktm["trung_sao_nam"].format(nam=info_mb["nam_xem"], phuong=ten_kb.ten("huong", tm_chon["phuong"]),
                                                           sao=sao_o))
        thanh_mon_quyet = {
            "co_thanh_mon": bool(tm_chon),
            "phuong_thanh_mon": ten_kb.ten("huong", tm_chon["phuong"]) if tm_chon else None,
            "phuong_ma": tm_chon["phuong"] if tm_chon else None,
            "van": van_nay,
            "luan_giai": " ".join([loi_tm, *ghi_chu]),
        }

    so_do = [{**o, "thanh_mon": bool(thanh_mon_quyet and o["phuong_ma"] == thanh_mon_quyet["phuong_ma"])}
             for o in kq_mb["so_do"]]

    return {
        "thu_tu": idx,
        "ten_diem": ten_diem,
        "loai_hinh": kq_mb["loai_hinh"],
        "do_huong": info_mb["do_huong"],
        "phuong_huong": info_mb["phuong_huong"],
        "nam_xay": nam_xay,
        "cuc_ten": info_mb["cuc_ten"],
        "canh_bao_kiem_huong": info_mb["canh_bao_kiem_huong"],
        "canh_bao_ma": info_mb["canh_bao_ma"],
        "van": info_mb["van"],
        "van_hien_tai": info_mb["van_hien_tai"],
        "nam_xem": info_mb["nam_xem"],
        "doi_nam": dcmb.doi_khu_giu_yen(hom_nay, phuong_cua=next((o["phuong_ma"] for o in so_do if o["cua"]), None)),
        "tong_quan": kq_mb["tong_quan"],
        "van_doi": kq_mb["van_doi"],
        "khong_ro_nam_xay": info_mb["khong_ro_nam_xay"],
        "thanh_mon_quyet": thanh_mon_quyet,
        "so_do": so_do,
        "khung": kq_mb["khung"],
        "mat_phu": _mat_phu(mb_in.get("mat_phu"), bool(mb_in.get("mat_phu_cua")), goc=do_h, so_do=so_do,
                            ngay_sinh=ngay_sinh, gioi_tinh=gioi_tinh, k=k) if mb_in.get("mat_phu") else None,
        "danh_sach_khu_vuc": kq_mb["danh_sach_khu_vuc"],
    }


_THU_MUC = {"can_chu_y": 0, "can_bang": 1, "thuan": 2}


def _mat_phu(ben: str, co_cua: bool, *, goc: float, so_do: list[dict], ngay_sinh: dt.date, gioi_tinh: str, k: dict) -> dict:
    """Nhà góc phố — mặt tiền thứ hai ở bên trái / phải (nhìn từ cửa chính vào). Mặt ấy nhìn ra hướng = hướng cửa ± 90°;
    dọc mặt ấy là ba ô cột 0 (trái) / 2 (phải) của sơ đồ, từ góc phố vào trong. Thành Môn chỉ tính khi đoạn ấy có lối thật."""
    km = k["mat_phu"]
    do_phu = (goc + (90.0 if ben == "trai" else -90.0)) % 360.0
    p_phu = pt.huong_tu_do(do_phu)
    mq = pt.menh_quai(ngay_sinh.year, gioi_tinh, ngay_sinh)
    bh = pt.bang_huong(mq["quai"])
    dn = bh[p_phu]
    cot = 0 if ben == "trai" else 2
    o_ben = sorted((o for o in so_do if o.get("cot") == cot), key=lambda o: -o["hang"])   # góc phố (sát cửa) trước
    doan = []
    for i, o in enumerate(o_ben):
        vi = (km["doan_m"].format(a=dcmb._so(o["y"][0]), b=dcmb._so(o["y"][1])) if o.get("y")
              else km["doan"][i])
        doan.append({"thu_tu": i, "vi_tri": vi, "phuong": o["phuong"], "phuong_ma": o["phuong_ma"],
                     "thanh_mon": bool(o.get("thanh_mon")), "du_nien": o.get("du_nien"), "hop_menh": o.get("hop_menh"),
                     "muc": o["muc"], "khu": list(o.get("khu") or [])})
    tm = next((d for d in doan if d["thanh_mon"]), None)
    # Không gợi ý mở lối khách vào ô đã đặt chỗ ngồi của chủ (chỗ ấy cần yên, lưng có tường).
    ung = [d for d in doan if "giam_doc" not in d["khu"]]
    tot = max(ung, key=lambda d: (_THU_MUC[d["muc"]], bool(d["hop_menh"]), -d["thu_tu"])) if ung else None
    if tm:
        loi = km["thanh_mon"].format(vi=tm["vi_tri"], phuong=tm["phuong"])
    elif tot and (tot["muc"] == "thuan" or (tot["muc"] == "can_bang" and tot["hop_menh"])):
        loi = km["nen_mo"].format(vi=tot["vi_tri"], phuong=tot["phuong"])
    else:
        loi = km["giu_kin"]
    chon = tm if tm else (tot if tot and (tot["muc"] == "thuan" or (tot["muc"] == "can_bang" and tot["hop_menh"])) else None)
    if not chon:
        tot = None
    if chon and {"thu_ngan", "giam_doc"} & set(chon["khu"]):
        loi += " " + km["chung_o"]
    ghi = [km["huong"].format(phuong=ten_kb.ten("huong", p_phu), du_nien=ten_kb.ten("du_nien", dn),
                              hop=km["hop"] if dn in dcmb.DU_NIEN_TOT else km["chua_hop"])]
    hoan = next((d for d in doan if d["hop_menh"] and d["muc"] == "can_chu_y" and d is not chon), None)
    if hoan:   # đoạn hợp mệnh chủ nhưng sao năm 5 / 2 đang ghé → hoãn đục mở, không bỏ hẳn
        t = km["tam_hoan"].format(vi=hoan["vi_tri"], phuong=hoan["phuong"])
        ghi.append(t[:1].upper() + t[1:])
    if not co_cua:
        ghi.append(km["chua_cua"])
    ghi.append(km["goc_pho"])
    return {"ben": ben, "co_cua": co_cua, "phuong_mat_phu": ten_kb.ten("huong", p_phu),
            "du_nien": ten_kb.ten("du_nien", dn), "hop_menh": dn in dcmb.DU_NIEN_TOT,
            "doan": doan, "doan_goi_y": (tm or tot or {}).get("thu_tu"), "loi": loi, "ghi_chu": ghi}


_SAO_NAM_TOT = (9, 1, 8)          # sao năm thuận ở Vận 9 (đương vận, sinh khí kế tiếp, sao vận trước còn dùng được)


def _bang_so_sanh(ds: list[dict]) -> dict:
    """Bảng tiêu chí × mặt bằng (khi ≥ 2 mặt bằng). Mỗi ô một MỨC + chữ ngắn; KHÔNG cộng điểm, không xếp hạng."""
    k = _kb()["so_sanh"]

    def o_cua(mb: dict) -> dict:
        return next(o for o in mb["so_do"] if o.get("cua"))

    def hang(mb: dict) -> list[dict]:
        c = o_cua(mb)
        tm = mb.get("thanh_mon_quyet")
        tt = c.get("trang_thai_huong")
        cb = mb.get("canh_bao_ma")
        return [
            {"muc": "thuan" if c["hop_menh"] else "can_chu_y", "chu": c["du_nien"] or ""},
            ({"muc": "thuan" if tt in ("vuong", "sinh") else "can_bang",
              "chu": k["sao_cua"].format(sao=c["sao_huong"], tt=k["trang_thai"][tt])} if tt
             else {"muc": None, "chu": k["chua_lap"]}),
            {"muc": "can_chu_y" if c["sao_nam"] in dcmb.SAO_TINH else "thuan" if c["sao_nam"] in _SAO_NAM_TOT else "can_bang",
             "chu": k["sao_nam"].format(sao=c["sao_nam"])},
            ({"muc": "thuan" if tm["co_thanh_mon"] else "can_bang",
              "chu": tm["phuong_thanh_mon"] if tm["co_thanh_mon"] else k["khong_co"]} if tm
             else {"muc": None, "chu": k["chua_lap"]}),
            {"muc": "thuan" if not cb else "can_bang" if cb == "kiem_huong" else "can_chu_y", "chu": k["do"][cb or "chac"]},
        ]

    cot = [hang(mb) for mb in ds]
    return {"tieu_chi": [{"ma": m, "ten": k["tieu_chi"][m]} for m in ("cua_menh", "sao_cua", "sao_nam", "thanh_mon", "do_chac")],
            "mat_bang": [mb["ten_diem"] for mb in ds],
            "o": [[cot[j][i] for j in range(len(ds))] for i in range(5)],
            "ghi_chu": k["ghi_chu"]}


def lap_cam_nang(
    *,
    ngay_sinh: dt.date,
    gioi_tinh: str = "nam",
    gio_sinh: str | None = None,
    nganh: str = "dich_vu",
    mat_bang_ung_vien: list[dict] | None = None,
    ngay_xem: dt.date | None = None,
) -> dict:
    hom_nay = ngay_xem or hom_nay_vn()
    k = _kb()
    co_gio = bool(gio_sinh)

    # ---- BÁT TỰ: hành đang ít theo điểm năm hành của lá số (phần công khai; không dùng dụng thần của chương trả phí) --
    if co_gio:
        hh, mm = (int(x) for x in str(gio_sinh).split(":"))
        lich_bt = dt.datetime(ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, hh, mm)
    else:
        lich_bt = dt.datetime(ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, 12, 0)
    ls_bt = bt_calc.la_so(lich_bt, gioi_tinh=gioi_tinh, co_gio=co_gio)
    diem_tmp = {_NORM_H[hk_k]: float(v) for hk_k, v in ls_bt["ngu_hanh"]["diem"].items()}
    hanh_bu_goc = [h for h, _ in sorted(diem_tmp.items(), key=lambda kv: kv[1])[:2]]

    diem_norm = {_NORM_H[hk_k]: float(v) for hk_k, v in ls_bt["ngu_hanh"]["diem"].items()}
    nc_can = ls_bt["nhat_chu"]["can"]
    nc_hanh = _NORM_H[ls_bt["nhat_chu"]["ngu_hanh"]]
    hanh_chinh = hanh_bu_goc[0] if hanh_bu_goc else "Thổ"
    ten_hanh_chinh = ten_kb.ten("hanh", hanh_chinh)

    # ---- TỬ VI (Thiên Di · Nô Bộc · Điền Trạch, chỉ khi có giờ sinh chính xác) --------------------------------------
    muc_thien_di = muc_no_boc = muc_dien_trach = None
    if co_gio:
        from app.hoidap.tuvi import tom_tat  # noqa: PLC0415 — tránh vòng import (như tuvi_doi_song.lap)
        hh, mm = (int(x) for x in str(gio_sinh).split(":"))
        sinh = az.chuan_sinh({"ngay": ngay_sinh, "ti": az.time_index(hh, mm), "gioi_tinh": gioi_tinh, "tz_lich": 7.0})
        ls_tv = tom_tat(az.an_sao_tho(sinh["ngay"], sinh["ti"], sinh["gioi_tinh"], "vi-VN", **tvd._sinh_kw(sinh)))
        cc = tvd.cham_cung(ls_tv)

        def _muc(ten: str) -> str:
            return (cc.get(ten) or {}).get("muc") or "can_bang"
        muc_thien_di, muc_no_boc, muc_dien_trach = _muc("Thiên Di"), _muc("Nô Bộc"), _muc("Điền Trạch")

    # ---- MỆNH QUÁI BÁT TRẠCH ----------------------------------------------------------------------------------------
    mq = pt.menh_quai(ngay_sinh.year, gioi_tinh, ngay_sinh)
    ten_quai = ten_kb.ten("quai", mq["quai"])
    bh = pt.bang_huong(mq["quai"])
    huong_tot = [ten_kb.ten("huong", p) for p in sorted((p for p, dn in bh.items() if dn in dcmb.DU_NIEN_TOT),
                                                        key=lambda p: dcmb.DU_NIEN_TOT.index(bh[p]))]

    # ---- 1. MỞ RỘNG THỊ TRƯỜNG --------------------------------------------------------------------------------------
    ma_mui = _mui_nhon_tu_ngu_hanh(nc_hanh, diem_norm)
    mui_info = k["mui_nhon_kinh_doanh"][ma_mui]
    pv_info = k["phuong_vi_thi_truong"][hanh_chinh]
    td_key = {"thuan": "danh_xa_thuan", "can_chu_dong": "giu_cu_diem", "can_bang": "can_bang"}.get(muc_thien_di or "", "chua_co_gio")
    # thuật ngữ trong ngoặc CUỐI → "Vì sao nói vậy" (KT-2: tên có hai ngoặc như "… (B2B) & … (Quan Ấn tương sinh)" từng bị cắt ở ngoặc đầu)
    ten_mui, _, goc_mui = mui_info["ten"].rpartition(" (") if mui_info["ten"].endswith(")") else (mui_info["ten"], "", "")
    mo_rong_thi_truong = {
        "ma_mui_nhon": ma_mui,
        "ten_mui_nhon": ten_mui,
        "thuat_ngu_mui_nhon": goc_mui.rstrip(")") or None,
        "hanh_it": ten_hanh_chinh,
        "nhan_nganh": k["phuong_vi_thi_truong_nhan"].format(hanh=ten_hanh_chinh),
        "ngu_hanh": [{"ma": h, "hanh": ten_kb.ten("hanh", h), "diem": round(v, 2)}
                     for h, v in sorted(diem_norm.items(), key=lambda kv: -kv[1])],
        "muc_thien_di": muc_thien_di,
        "chien_luoc_cot_loi": mui_info["chien_luoc"],
        "rui_ro_can_giu": mui_info["rui_ro_can_giu"],
        "nganh_nghe_bo_tro_van_9": pv_info["nganh_bo_tro"],
        "goc_nhin_thien_di": k["thien_di_thi_truong"][td_key],
    }

    # ---- 2. CHỌN & SO SÁNH 1–3 ĐỊA ĐIỂM MẶT BẰNG + THÀNH MÔN QUYẾT + LOAN ĐẦU --------------------------------------
    ds_mb_ra = []
    ds_uv = (mat_bang_ung_vien or [])[:3]
    if ds_uv:
        ds_mb_ra = [
            _cham_mot_mat_bang(mb, idx=i + 1, ngay_sinh=ngay_sinh, gioi_tinh=gioi_tinh, hom_nay=hom_nay, k=k)
            for i, mb in enumerate(ds_uv)
        ]

    chon_dia_diem_cua_hang = {
        "menh_quai_chu": ten_quai,
        "huong_hop_menh_chu": huong_tot,
        "so_sanh_mat_bang": ds_mb_ra,
        "bang_so_sanh": _bang_so_sanh(ds_mb_ra) if len(ds_mb_ra) >= 2 else None,
        "checklist_loan_dau_6_diem": list(k["checklist_loan_dau_cua_hang"]),
        "loan_dau": [dict(x) for x in k["loan_dau"]],
    }

    # ---- 3. CHỌN & PHỐI HỢP NHÂN SỰ CỐT CÁN HỢP VỚI CHỦ (CHUẨN BỘ LUẬT LAO ĐỘNG) -----------------------------------
    ns_kb = k["nhan_su_cot_can"]
    manh_ghep_vai = [ns_kb["vai_can_bu"][h] for h in hanh_bu_goc[:2]]
    nb_key = muc_no_boc or "chua_co_gio"
    phoi_hop_nhan_su = {
        "manh_ghep_vai_tro_can_bu": manh_ghep_vai,
        "cach_giao_quyen_theo_no_boc": ns_kb["no_boc_giao_quyen"][nb_key],
        "muc_no_boc": muc_no_boc,
        "ranh_gioi_phap_ly": ns_kb["ranh_gioi_lao_dong"],
    }

    # ---- 4. BỐ TRÍ BÀN LÀM VIỆC CHỦ & VĂN PHÒNG ---------------------------------------------------------------------
    fmt_vp = {
        "quai": ten_quai,
        "huong_tot": ", ".join(huong_tot[:3]),
        "hanh_can": ten_hanh_chinh,
    }
    bo_tri_van_phong = {
        "nhat_chu": f"{ten_kb.ten('can', nc_can)} ({ten_kb.ten('hanh', nc_hanh)})",
        "co_gio": co_gio,
        "hanh_bo_tro_khong_gian": ten_hanh_chinh,
        "nguyen_tac_4_diem": [s.format(**fmt_vp) for s in k["bo_tri_van_phong_chu"]["nguyen_tac_4_diem"]],
    }

    # ---- 5. BÀI TRÍ KHÔNG GIAN BUÔN BÁN – CỬA HÀNG – QUẦY THU NGÂN --------------------------------------------------
    dt_key = muc_dien_trach or "chua_co_gio"
    bo_tri_cua_hang = {
        "nguyen_tac_quay_thu_ngan_va_cua": list(k["bo_tri_cua_hang_buon_ban"]["nguyen_tac_quay_thu_ngan"]),
        "chien_luoc_mat_bang_dien_trach": k["bo_tri_cua_hang_buon_ban"]["dien_trach_tich_san"][dt_key],
        "muc_dien_trach": muc_dien_trach,
    }

    # ---- NGÀY KHAI TRƯƠNG: chỉ phụ thuộc chủ cơ sở (tuổi + hướng hợp mệnh) → tính MỘT lần, không lặp theo mặt bằng ------
    ngay = dcmb._ngay_khai_truong(hom_nay, ngay_sinh.year, ngay_sinh.month, ngay_sinh.day,
                                  [p for p in sorted((p for p, dn in bh.items() if dn in dcmb.DU_NIEN_TOT),
                                                     key=lambda p: dcmb.DU_NIEN_TOT.index(bh[p]))])
    ds_ngay = ngay["ds"]
    if not ngon_ngu.la_viet() and ds_ngay:
        from app.luangiai import lich_hien  # noqa: PLC0415
        ds_ngay = [{**x, "can_chi": lich_hien.can_chi(x["can_chi"]) if x.get("can_chi") else ""} for x in ds_ngay]

    return {
        "ngay_xem": hom_nay.isoformat(),
        "nganh": nganh,
        "bac_phan_tich": 3 if ds_uv else (2 if co_gio else 1),
        "mo_rong_thi_truong": mo_rong_thi_truong,
        "chon_dia_diem_cua_hang": chon_dia_diem_cua_hang,
        "phoi_hop_nhan_su": phoi_hop_nhan_su,
        "bo_tri_van_phong_chu": bo_tri_van_phong,
        "bo_tri_cua_hang_buon_ban": bo_tri_cua_hang,
        "ngay_khai_truong": ds_ngay,
        "ngay_cach_chon": ngay["cach_chon"],
    }
