# -*- coding: utf-8 -*-
"""Chặng 4.2 & Chặng 5 — Tầng RULES Chiêm tinh phương Tây & Cầu nối Đông – Tây (`engine/app/luangiai/chiem_tinh.py`).

Đọc bản đồ sao Natal, Phẩm giá Ptolemy, Ma trận Nguyên tố × Phẩm chất, Vận hạn Bi-Wheel / Chu kỳ Đời, Synastry và
Composite Midpoint từ 6 tệp KB song ngữ (`chiem_tinh_*_kb.json` + `astro_east_west_bridge_kb.json`).
Tuân thủ nghiêm ngặt:
  - Cổng `TUOI-16` (< 16 tuổi → chuyển hướng lịch sự, không luận vận hạn/tình cảm).
  - Cầu nối Đông – Tây đọc riêng từng hệ toạ độ (`Bát tự` & `Tử vi` chỉ đọc chỉ số công khai miễn phí, không lộ chương khoá
    `SAO-2`, không quy đồng 5 Hành = 4 Nguyên tố, không gộp điểm `CD-1`).
  - Synastry & Composite bắt buộc có xác nhận đồng ý tự nguyện và không in lại ngày/giờ sinh của đối tác ra đầu ra.
"""
from __future__ import annotations

import datetime as dt

from app import config, ngon_ngu
from app.calc import (
    battu as bt_calc,
    chiem_tinh_lich as ctl,
    chiem_tinh_natal as ctn,
    chiem_tinh_synastry as cts,
    chiem_tinh_transit as ctt,
    tuvi_an_sao as az,
)
from app.kb import chiem_tinh_transit_db as _tdb, nap, ten as _tn

_HANH_CHUAN = {"Thuỷ": "Thủy", "Hoả": "Hỏa", "Kim": "Kim", "Mộc": "Mộc", "Thủy": "Thủy", "Hỏa": "Hỏa", "Thổ": "Thổ"}


def _kb_ht() -> dict:
    return nap.doc("chiem_tinh_hanh_tinh_cung_kb.json")


def _kb_nha() -> dict:
    return nap.doc("chiem_tinh_nha_kb.json")


def _kb_gc() -> dict:
    return nap.doc("chiem_tinh_goc_chieu_kb.json")


def _kb_vh() -> dict:
    return nap.doc("chiem_tinh_van_han_kb.json")


def _kb_transit() -> dict:
    return nap.doc("chiem_tinh_transit_kb.json")


def doc_transit_chi_tiet(khoa: str) -> dict | None:
    """Tra bài đọc sâu 2 tầng cho 1 khóa Transit (`<ht>:tong_quan`, `<ht>:nha:<1..12>`, `<ht>:<goc>:<natal>`).

    Ưu tiên Tầng 2 (Supabase private table `chiem_tinh_transit_doc_sau`); khi chưa nối DB hoặc chưa seed thì
    fallback mượt về Tầng 1 JSON (`chiem_tinh_transit_kb.json` + EN overlay).
    """
    kb_tr = _kb_transit()
    phan = khoa.split(":")
    muc_t1: dict | None = None
    if len(phan) == 2 and phan[1] == "tong_quan":
        muc_t1 = kb_tr.get("tong_quan", {}).get(phan[0])
    elif len(phan) == 3 and phan[1] == "nha":
        muc_t1 = kb_tr.get("nha", {}).get(f"{phan[0]}:{phan[2]}")
    elif len(phan) == 3:
        muc_t1 = kb_tr.get("goc_chieu", {}).get(khoa)

    hang_db = _tdb.doc_tu_db(khoa)
    if hang_db is None and muc_t1 is None:
        return None

    vi = ngon_ngu.la_viet()
    if hang_db is not None:
        tieu_de = hang_db["tieu_de_vi"] if vi else hang_db["tieu_de_en"]
        noi_dung = hang_db["noi_dung_vi"] if vi else hang_db["noi_dung_en"]
        kq: dict = {
            "khoa": khoa,
            "tang": "db_doc_sau",
            "tieu_de": tieu_de,
            "noi_dung": noi_dung,
            "nguon": hang_db.get("nguon") or kb_tr.get("source_id"),
            "trang_pdf": hang_db.get("trang_pdf"),
        }
        if muc_t1:
            kq.update({
                "tom_tat": muc_t1.get("tom_tat"),
                "diem_sang": muc_t1.get("diem_sang"),
                "nen_de_y": muc_t1.get("nen_de_y"),
                "viec_ung_dung": muc_t1.get("viec_ung_dung"),
            })
        return kq

    assert muc_t1 is not None
    return {
        "khoa": khoa,
        "tang": "kb_tom_tat",
        "tieu_de": muc_t1.get("tieu_de", khoa),
        "noi_dung": "\n\n".join(
            p for p in (muc_t1.get("tom_tat"), muc_t1.get("diem_sang"), muc_t1.get("nen_de_y")) if p
        ),
        "tom_tat": muc_t1.get("tom_tat"),
        "diem_sang": muc_t1.get("diem_sang"),
        "nen_de_y": muc_t1.get("nen_de_y"),
        "viec_ung_dung": muc_t1.get("viec_ung_dung"),
        "nguon": kb_tr.get("source_id"),
        "trang_pdf": None,
    }


def _kb_hd() -> dict:
    return nap.doc("chiem_tinh_hop_doi_kb.json")


def _kb_bridge() -> dict:
    return nap.doc("astro_east_west_bridge_kb.json")


def _loi() -> dict:
    return _kb_ht()["loi"]


def _ten_diem(ma: str, kb_ht: dict) -> str:
    if ma in kb_ht["hanh_tinh"]:
        return kb_ht["hanh_tinh"][ma]["ten"]
    if ma in ("asc", "mc"):
        return kb_ht["loi"]["ten_" + ma]
    return ma


def _dau_vao_dong(ngay_sinh: dt.date, gio_sinh: str, gioi_tinh: str, noi_sinh: str | None, vung_vn: str):
    """Cùng tiền xử lý thời gian với lá số Tử vi / Bát tự (`tuvi_api._DauVao`: múi giờ lịch sử, nơi sinh, âm lịch Việt)."""
    from fastapi import HTTPException  # noqa: PLC0415

    from app.calc import dia_ly, mui_gio  # noqa: PLC0415
    from app.config import Region  # noqa: PLC0415
    from app.tuvi_api import TuanTrietInput, _DauVao  # noqa: PLC0415

    ma = (noi_sinh or "").strip()
    if ma and mui_gio.thanh_pho(ma) is not None:
        kw: dict = {"noi_sinh": dia_ly.NUOC_NGOAI, "mui_gio": ma}
    elif ma and dia_ly.tra(dia_ly._ma(ma)) is not None:
        kw = {"noi_sinh": dia_ly._ma(ma)}
    elif ma:
        return None
    else:
        kw = {"vung": Region.SOUTH if vung_vn == "south" else Region.NORTH}
    try:
        return _DauVao(TuanTrietInput(birth_date=ngay_sinh, birth_time=gio_sinh, gender=gioi_tinh, **kw))
    except HTTPException:
        return None


def _menh_tuvi(dv, gioi_tinh: str) -> dict:
    """Chính tinh cung Mệnh Tử vi — đúng đường an sao của lá số Tử vi (iztro, âm lịch Việt, giờ theo `time_index`)."""
    cal = dv.tb.calendar_dt
    ti = az.time_index(cal.hour, cal.minute)
    la = az.an_sao_tho(cal.date(), ti, gioi_tinh, "vi-VN", tz_lich=dv.tz_lich, **dv.tuy_chon)
    cung = la["palaces"]
    i = next(k for k, p in enumerate(cung) if p["name"] == "Mệnh")
    muon = not cung[i]["majorStars"]
    p = cung[(i + 6) % 12] if muon else cung[i]
    return {"sao": [x["name"] for x in p["majorStars"]], "muon": muon}


def _cau_noi_dong_tay(
    ngay_sinh: dt.date,
    gio_sinh: str | None,
    gioi_tinh: str,
    natal: dict,
    transit: dict,
    kb_ht: dict,
    noi_sinh: str | None = None,
    vung_vn: str = "north",
    ngay_xem: dt.date | None = None,
    ds_transit_nen: list[dict] | None = None,
    ds_transit_nha: list[dict] | None = None,
    kb_vh: dict | None = None,
) -> dict:
    """CD-1: đặt hai hệ cạnh nhau, không quy đổi Ngũ hành ↔ 4 nguyên tố, không chấm điểm."""
    kb_br = _kb_bridge()
    loi = kb_br["loi"]
    gt = gioi_tinh if gioi_tinh in ("nam", "nu") else "nam"

    dv = _dau_vao_dong(ngay_sinh, gio_sinh, gt, noi_sinh, vung_vn) if gio_sinh else None
    if dv is not None:
        ls_bt = bt_calc.la_so(dv.tb.calendar_dt, gioi_tinh=gt, utc_lich=dv.utc_lich)
    else:
        ls_bt = bt_calc.la_so(dt.datetime(ngay_sinh.year, ngay_sinh.month, ngay_sinh.day, 12, 0), gioi_tinh=gt,
                              co_gio=False)
    can_nc = _tn.ten("can", ls_bt["nhat_chu"]["can"])
    hanh_nc = _tn.ten("hanh", _HANH_CHUAN[ls_bt["nhat_chu"]["ngu_hanh"]])

    if not gio_sinh:
        tv, thieu = None, "gio"
    elif dv is None:
        tv, thieu = None, "noi_sinh"
    else:
        tv, thieu = _menh_tuvi(dv, gt), None
        if not tv["sao"]:
            tv, thieu = None, "khong_chinh_tinh"

    tom_dong = loi["dong_bat_tu"].format(can=can_nc, hanh=hanh_nc)
    if tv:
        sao = loi["noi"].join(_tn.ten("sao", x) for x in tv["sao"])
        tom_dong += loi["dong_tu_vi_muon" if tv["muon"] else "dong_tu_vi"].format(sao=sao)
    else:
        tom_dong += loi["dong_thieu_" + thieu]

    sun_c = kb_ht["cung_hoang_dao"][natal["thien_the"]["mat_troi"]["cung"]]["ten"]
    moon_c = kb_ht["cung_hoang_dao"][natal["thien_the"]["mat_trang"]["cung"]]["ten"]
    asc_c = kb_ht["cung_hoang_dao"][natal["truc"]["asc"]["cung"]]["ten"] if natal.get("truc") else None
    tom_tay = loi["tay"].format(mat_troi=sun_c, mat_trang=moon_c) + (
        loi["tay_asc"].format(asc=asc_c) if asc_c else loi["tay_khong_asc"])

    # Cầu nối Vận Hạn Đông–Tây (CD-1: đặt song song Lưu Niên/Đại Vận Bát Tự vs Transit nền năm xem, không chấm điểm)
    # Năm Bát Tự đổi mốc tại Lập Xuân (kinh độ Mặt Trời = 315°, khoảng 4/2): tháng 1 & đầu tháng 2 trước Lập Xuân thuộc năm trước.
    hn = ngay_xem or dt.date.fromisoformat(transit["ngay_xem"])
    nam_bt_xem = hn.year
    if hn.month <= 2:
        from app.calc import tietkhi as _tk  # noqa: PLC0415

        kd_mt = _tk.kinh_do_mat_troi(dt.datetime(hn.year, hn.month, hn.day, 12, 0))
        if 270.0 <= kd_mt < 315.0:
            nam_bt_xem = hn.year - 1
    ln = bt_calc.luu_nien(ls_bt, nam_bt_xem)
    dv_ht = bt_calc.dai_van_theo_ngay(ls_bt, hn)
    ln_can = _tn.ten("can", ln["can"])
    ln_chi = _tn.ten("chi", ln["chi"])
    ln_tt = _tn.ten("thap_than", ln["thap_than"])
    ln_chuoi = f"{ln_can} {ln_chi} ({nam_bt_xem}) · {ln_tt}"
    tv_dong_tom = loi["tv_dong_ln"].format(can=ln_can, chi=ln_chi, nam=nam_bt_xem, thap_than=ln_tt)
    dv_chuoi = None
    if dv_ht:
        dv_can = _tn.ten("can", dv_ht["can"])
        dv_chi = _tn.ten("chi", dv_ht["chi"])
        dv_chuoi = f"{dv_can} {dv_chi} ({dv_ht['tu_nam']}–{dv_ht['den_nam']})"
        tv_dong_tom += loi["tv_dong_dv"].format(
            can=dv_can, chi=dv_chi, tu_nam=dv_ht["tu_nam"], den_nam=dv_ht["den_nam"]
        )
    else:
        tv_dong_tom += loi["tv_dong_khong_dv"]

    chu_ky_lon: list[str] = []
    sr_gd = transit.get("saturn_return", {}).get("giai_doan")
    if sr_gd and sr_gd != "ngoai_chu_ky" and kb_vh and sr_gd in kb_vh.get("saturn_return", {}):
        chu_ky_lon.append(kb_vh["saturn_return"][sr_gd]["ten"])
    if transit.get("jupiter_return", {}).get("dang_trong_chu_ky"):
        chu_ky_lon.append(loi["tv_tay_chu_ky_jr"])

    top_nen_chuoi: list[str] = []
    for t in (ds_transit_nen or [])[:2]:
        orb_s = f"{t['sai_so']:.1f}".replace(".", ",") if ngon_ngu.la_viet() else f"{t['sai_so']:.1f}"
        top_nen_chuoi.append(
            f"{t['ten_transit']} {t['ten_loai']} {t['ten_natal']} ({loi['tv_lech'].format(orb=orb_s)})"
        )
    tv_tay_tom = (
        loi["tv_tay_goc"].format(ds="; ".join(top_nen_chuoi))
        if top_nen_chuoi
        else loi["tv_tay_khong_goc"]
    )
    nha_trong_tam_ds = [
        loi["tv_tay_nha_muc"].format(ht=x["ten_hanh_tinh"], nha=x["nha"])
        for x in (ds_transit_nha or [])
        if x["hanh_tinh"] in ("tho_tinh", "moc_tinh")
    ]
    nha_trong_tam = " · ".join(nha_trong_tam_ds) if nha_trong_tam_ds else None
    if nha_trong_tam:
        tv_tay_tom += loi["tv_tay_nha"].format(ds=nha_trong_tam)

    return {
        "nguyen_tac": kb_br["nguyen_tac_cau_noi"],
        "tom_tat_phuong_dong": tom_dong,
        "tom_tat_phuong_tay": tom_tay,
        "tu_vi_menh": (
            {"sao": [_tn.ten("sao", x) for x in tv["sao"]], "muon_cung_doi": tv["muon"]}
            if tv else None
        ),
        "thieu": thieu,
        "bon_chieu": [
            {"ma": k, **v} for k, v in kb_br["bon_chieu_doi_chieu"].items()
        ],
        "nhip_thoi_van_hien_tai": {
            "nam_xem": hn.year,
            "ngay_xem": hn.isoformat(),
            "tieu_de": loi["tv_tieu_de"].format(nam=hn.year),
            "phuong_dong": {
                "luu_nien": ln_chuoi,
                "dai_van": dv_chuoi,
                "tom_tat": tv_dong_tom,
            },
            "phuong_tay": {
                "chu_ky_lon": chu_ky_lon,
                "transit_nen_noi_bat": top_nen_chuoi,
                "nha_trong_tam": nha_trong_tam,
                "tom_tat": tv_tay_tom,
            },
            "goi_y_doc_song_song": loi["tv_goi_y"],
        },
    }


def _dinh_dang_goc(ds_raw: list[dict], kb_ht: dict, kb_gc: dict) -> list[dict]:
    out: list[dict] = []
    for g in ds_raw:
        lg = kb_gc["loai_goc"][g["loai"]]
        out.append({
            **g,
            "ten_diem_1": _ten_diem(g["diem_1"], kb_ht),
            "ten_diem_2": _ten_diem(g["diem_2"], kb_ht),
            "ten_loai": lg["ten"],
            "tinh_chat": lg["tinh_chat"],
            "cach_doc": lg["cach_doc"],
        })
    return out


def doc_ban_do_chiem_tinh(
    *,
    ngay_sinh: dt.date,
    gio_sinh: str | None = None,
    gioi_tinh: str = "nam",
    noi_sinh: str | None = None,
    vung_vn: str = "north",
    vi_do: float | None = None,
    kinh_do: float | None = None,
    utc_lech: float | None = None,
    he_nha: str = "whole_sign",
    ngay_xem: dt.date | None = None,
    kem_cau_noi_dong_tay: bool = True,
) -> dict:
    hn = ngay_xem or config.hom_nay_vn()
    tuoi = hn.year - ngay_sinh.year - ((hn.month, hn.day) < (ngay_sinh.month, ngay_sinh.day))
    if tuoi < config.TUOI_NGUOI_LON:
        return {
            "mo_dun": "chiem_tinh",
            "chuyen_huong_tuoi": {
                "tuoi": tuoi,
                "thong_bao": _loi()["tuoi_chua_du"].format(tuoi=config.TUOI_NGUOI_LON),
            },
        }

    kb_ht = _kb_ht()
    kb_nha = _kb_nha()
    kb_gc = _kb_gc()
    kb_vh = _kb_vh()
    bang_pg_kb = kb_ht.get("pham_gia_ptolemy", {}).get("muc", {})

    natal = ctn.lap_ban_do_natal(
        ngay_sinh=ngay_sinh,
        gio_sinh=gio_sinh,
        noi_sinh=noi_sinh,
        vung_vn=vung_vn,
        vi_do=vi_do,
        kinh_do=kinh_do,
        utc_lech=utc_lech,
        he_nha=he_nha,
    )
    transit = ctt.tinh_transit(natal, hn)

    # Diễn giải 13 điểm thiên văn kèm Phẩm giá Ptolemy (chỉ 7 hành tinh cổ điển)
    ds_hanh_tinh = []
    for ma in ctl.HANH_TINH_THU_TU:
        p = natal["thien_the"][ma]
        ht_meta = kb_ht["hanh_tinh"][ma]
        c_meta = kb_ht["cung_hoang_dao"][p["cung"]]
        loi_cung = ht_meta["theo_cung"][p["cung"]]
        nha_so = p["nha"]
        loi_nha = kb_nha["nha"][str(nha_so)]["y_chinh"] if nha_so else None
        pg_ma = p.get("pham_gia_ma")
        pg_obj = (
            {"ma": pg_ma, "ten": bang_pg_kb[pg_ma]["ten"], "giai_thich": bang_pg_kb[pg_ma]["giai_thich"]}
            if pg_ma and pg_ma in bang_pg_kb
            else None
        )
        ds_hanh_tinh.append({
            "ma": ma,
            "ten": ht_meta["ten"],
            "ky_hieu": ht_meta["ky_hieu"],
            "cung_ma": p["cung"],
            "cung_ten": c_meta["ten"],
            "cung_ky_hieu": c_meta["ky_hieu"],
            "do_cung": p["do_cung"],
            "kinh_do": p["kinh_do"],
            "nghich_hanh": p["nghich_hanh"],
            "nha": nha_so,
            "pham_gia": pg_obj,
            "diem_sang": loi_cung["diem_sang"],
            "nen_de_y": loi_cung["nen_de_y"],
            "viec_ung_dung": loi_cung["viec_ung_dung"],
            "y_nha": loi_nha,
        })

    # Trục góc Asc / MC & Cảnh báo Mặt Trăng đổi cung khi khuyết giờ sinh
    truc_luan = None
    if natal["truc"]:
        asc_c = natal["truc"]["asc"]["cung"]
        mc_c = natal["truc"]["mc"]["cung"]
        truc_luan = {
            "asc": {
                **natal["truc"]["asc"],
                "cung_ten": kb_ht["cung_hoang_dao"][asc_c]["ten"],
                "dien_giai": kb_nha["truc_goc"]["asc"][asc_c],
            },
            "mc": {
                **natal["truc"]["mc"],
                "cung_ten": kb_ht["cung_hoang_dao"][mc_c]["ten"],
                "dien_giai": kb_nha["truc_goc"]["mc"][mc_c],
            },
        }

    ghi_chu_mat_trang = None
    mat_trang_doi_cung = False          # thiếu giờ VÀ Mặt Trăng đổi cung trong ngày → cung Mặt Trăng chưa chắc
    bd_mt = natal.get("mat_trang_bien_do_ngay")
    if bd_mt:
        c0 = kb_ht["cung_hoang_dao"][bd_mt["cung_00h"]]["ten"]
        c1 = kb_ht["cung_hoang_dao"][bd_mt["cung_24h"]]["ten"]
        if bd_mt["doi_cung_trong_ngay"]:
            mat_trang_doi_cung = True
            ghi_chu_mat_trang = kb_ht["loi"]["mat_trang_doi_cung"].format(
                c0=c0, c1=c1, d0=bd_mt["kinh_do_00h"], d1=bd_mt["kinh_do_24h"])
        else:
            ghi_chu_mat_trang = kb_ht["loi"]["mat_trang_mot_cung"].format(
                c0=c0, d0=bd_mt["kinh_do_00h"], d1=bd_mt["kinh_do_24h"])

    # Góc chiếu chính (top 14 nổi bật + toàn bộ góc chiếu cho Ma trận 13×13)
    tat_ca_goc = _dinh_dang_goc(natal["goc_chieu"], kb_ht, kb_gc)
    ds_goc = tat_ca_goc[:14]

    # Ma trận Nguyên tố × Phẩm chất đã dịch tên cung & hành tinh
    ma_tran_nt_pc_ui = []
    for nt in ("lua", "dat", "khi", "nuoc"):
        hang = []
        for pc in ("thong_linh", "kien_dinh", "linh_hoat"):
            o = natal["ma_tran_nguyen_to_pham_chat"][nt][pc]
            c_meta = kb_ht["cung_hoang_dao"][o["cung"]]
            hang.append({
                "nguyen_to": nt,
                "pham_chat": pc,
                "cung_ma": o["cung"],
                "cung_ten": c_meta["ten"],
                "cung_ky_hieu": c_meta["ky_hieu"],
                "hanh_tinh": [
                    {"ma": m, "ten": kb_ht["hanh_tinh"][m]["ten"], "ky_hieu": kb_ht["hanh_tinh"][m]["ky_hieu"]}
                    for m in o["hanh_tinh"]
                ],
            })
        ma_tran_nt_pc_ui.append(hang)

    # 13 điểm Transit lưu niên cho vòng ngoài Bi-Wheel & Cột mốc Chu kỳ Đời
    ds_ht_transit = []
    for ma in ctl.HANH_TINH_THU_TU:
        pt = transit["thien_the_transit"][ma]
        ht_meta = kb_ht["hanh_tinh"][ma]
        c_meta = kb_ht["cung_hoang_dao"][pt["cung"]]
        ds_ht_transit.append({
            "ma": ma,
            "ten": ht_meta["ten"],
            "ky_hieu": ht_meta["ky_hieu"],
            "cung_ma": pt["cung"],
            "cung_ten": c_meta["ten"],
            "cung_ky_hieu": c_meta["ky_hieu"],
            "do_cung": pt["do_cung"],
            "kinh_do": pt["kinh_do"],
            "nghich_hanh": pt["nghich_hanh"],
        })

    kb_moc = kb_vh.get("moc_chu_ky_doi", {})
    moc_doi = [
        {
            **m,
            "ten": kb_moc.get(m["ma"], {}).get("ten", m["ma"]),
            "y_nghia": kb_moc.get(m["ma"], {}).get("y_nghia", ""),
            "ky_hieu": kb_ht["hanh_tinh"][m["hanh_tinh"]]["ky_hieu"],
        }
        for m in transit.get("moc_chu_ky_doi", [])
    ]

    kb_tr = _kb_transit()
    kb_tr_goc = kb_tr.get("goc_chieu", {})
    kb_tr_nha = kb_tr.get("nha", {})

    def _dinh_dang_transit(t: dict) -> dict:
        khoa = f"{t['transit']}:{t['loai']}:{t['natal']}"
        kb_muc = kb_tr_goc.get(khoa)
        lg = kb_gc["loai_goc"][t["loai"]]
        out = {
            **t,
            "ten_transit": _ten_diem(t["transit"], kb_ht),
            "ten_natal": _ten_diem(t["natal"], kb_ht),
            "ten_loai": lg["ten"],
            "tinh_chat": lg["tinh_chat"],
            "cach_doc": kb_muc["tom_tat"] if kb_muc else lg["cach_doc"],
            "khoa_doc_sau": khoa,
            "co_kb_rieng": bool(kb_muc),
        }
        if kb_muc:
            out["tieu_de"] = kb_muc["tieu_de"]
            out["diem_sang"] = kb_muc["diem_sang"]
            out["nen_de_y"] = kb_muc["nen_de_y"]
            out["viec_ung_dung"] = kb_muc["viec_ung_dung"]
        return out

    ds_transit_nen = [_dinh_dang_transit(t) for t in transit.get("goc_chieu_transit_nen", [])]
    ds_transit_ngan = [_dinh_dang_transit(t) for t in transit.get("goc_chieu_transit_nhip_ngan", [])]
    ds_transit_ui = [_dinh_dang_transit(t) for t in transit["goc_chieu_transit"][:12]]

    ds_transit_nha = []
    for tn in transit.get("transit_qua_nha", []):
        ma_ht = tn["hanh_tinh"]
        nha_so = tn["nha"]
        khoa_nha = f"{ma_ht}:nha:{nha_so}"
        kb_m = kb_tr_nha.get(f"{ma_ht}:{nha_so}")
        ht_meta = kb_ht["hanh_tinh"][ma_ht]
        c_meta = kb_ht["cung_hoang_dao"][tn["cung"]]
        item = {
            **tn,
            "ten_hanh_tinh": ht_meta["ten"],
            "ky_hieu": ht_meta["ky_hieu"],
            "cung_ten": c_meta["ten"],
            "cung_ky_hieu": c_meta["ky_hieu"],
            "ten_nha": kb_nha["nha"][str(nha_so)]["ten"],
            "khoa_doc_sau": khoa_nha,
            "co_kb_rieng": bool(kb_m),
        }
        if kb_m:
            item["tieu_de"] = kb_m["tieu_de"]
            item["tom_tat"] = kb_m["tom_tat"]
            item["diem_sang"] = kb_m["diem_sang"]
            item["nen_de_y"] = kb_m["nen_de_y"]
            item["viec_ung_dung"] = kb_m["viec_ung_dung"]
        ds_transit_nha.append(item)

    sr_gd = transit["saturn_return"]["giai_doan"]
    sr_kb = kb_vh["saturn_return"][sr_gd]
    jr_dang = transit["jupiter_return"]["dang_trong_chu_ky"]
    van_han = {
        "ngay_xem": transit["ngay_xem"],
        "tuoi_nam": transit["tuoi_nam"],
        "saturn_return": {
            **transit["saturn_return"],
            "ten": sr_kb["ten"],
            "y_nghia": sr_kb["y_nghia"],
            "viec_nen_lam": sr_kb["viec_nen_lam"],
        },
        "jupiter_return": {
            **transit["jupiter_return"],
            "dien_giai": kb_vh["jupiter_return"]["dang_trong" if jr_dang else "binh_thuong"],
        },
        "solar_return": {
            **transit["solar_return"],
            "giai_thich": kb_vh["solar_return"]["giai_thich"],
        },
        "transit_noi_bat": ds_transit_ui,
        "transit_nen": ds_transit_nen,
        "transit_nhip_ngan": ds_transit_ngan,
        "transit_qua_nha": ds_transit_nha,
        "hanh_tinh_transit": ds_ht_transit,
        "moc_chu_ky_doi": moc_doi,
    }

    cau_noi = (
        _cau_noi_dong_tay(
            ngay_sinh,
            gio_sinh,
            gioi_tinh,
            natal,
            transit,
            kb_ht,
            noi_sinh=noi_sinh,
            vung_vn=vung_vn,
            ngay_xem=hn,
            ds_transit_nen=ds_transit_nen,
            ds_transit_nha=ds_transit_nha,
            kb_vh=kb_vh,
        )
        if kem_cau_noi_dong_tay
        else None
    )

    dau_vao_out = dict(natal["dau_vao_da_chuan"])
    if not ngon_ngu.la_viet() and dau_vao_out.get("ten_noi"):
        # Tên tỉnh Việt Nam qua bảng tên riêng (một nguồn với các mảng khác); nơi nước ngoài đã là chữ Latin.
        dau_vao_out["ten_noi"] = _tn.ten("tinh", str(dau_vao_out["ten_noi"]).replace("TP. ", "TP "))

    return {
        "mo_dun": "chiem_tinh",
        "phuong_phap_lich": kb_ht["loi"]["phuong_phap_lich"],
        "nguon_pham_gia": kb_ht.get("pham_gia_ptolemy", {}).get("nguon_tham_chieu"),
        "dau_vao": dau_vao_out,
        "co_gio_sinh": natal["co_gio_sinh"],
        "he_nha": {
            "ma": natal["he_nha"],
            **kb_nha["he_nha"][natal["he_nha"]],
            "canh_bao_vi_do_cao": natal["canh_bao_vi_do_cao"],
        },
        "truc": truc_luan,
        "nha": (
            [
                {
                    **n,
                    "cung_ten": kb_ht["cung_hoang_dao"][n["cung"]]["ten"],
                    "cung_ky_hieu": kb_ht["cung_hoang_dao"][n["cung"]]["ky_hieu"],
                    "ten_nha": kb_nha["nha"][str(n["so"])]["ten"],
                }
                for n in natal["nha"]
            ]
            if natal["nha"]
            else None
        ),
        "ghi_chu_mat_trang": ghi_chu_mat_trang,
        "mat_trang_doi_cung": mat_trang_doi_cung,
        "hanh_tinh": ds_hanh_tinh,
        "goc_chieu": ds_goc,
        "tat_ca_goc_chieu": tat_ca_goc,
        "phan_bo_nguyen_to": natal["phan_bo_nguyen_to"],
        "phan_bo_pham_chat": natal["phan_bo_pham_chat"],
        "ma_tran_nguyen_to_pham_chat": ma_tran_nt_pc_ui,
        "van_han": van_han,
        "cau_noi_dong_tay": cau_noi,
    }


def _vi_tri_sinh(p: dict) -> dict:
    """Chuyển nguyên các trường giờ / nơi sinh có trong yêu cầu (calc tự báo `LoiNoiSinh` khi nơi lạ → API 422)."""
    kw = {k: p[k] for k in ("gio_sinh", "noi_sinh", "vi_do", "kinh_do", "utc_lech") if p.get(k) is not None}
    if p.get("vung_vn"):
        kw["vung_vn"] = p["vung_vn"]
    return kw


def _rut_gon_vong_sao(natal: dict, kb_ht: dict) -> list[dict]:
    """Trích toạ độ hoàng đạo của 10 hành tinh cho biểu đồ vòng Synastry — tuyệt đối không đính kèm ngày/giờ sinh."""
    out = []
    for ma in ctl.HANH_TINH_THU_TU[:10]:
        p = natal["thien_the"][ma]
        ht_meta = kb_ht["hanh_tinh"][ma]
        c_meta = kb_ht["cung_hoang_dao"][p["cung"]]
        out.append({
            "ma": ma,
            "ten": ht_meta["ten"],
            "ky_hieu": ht_meta["ky_hieu"],
            "cung_ma": p["cung"],
            "cung_ten": c_meta["ten"],
            "cung_ky_hieu": c_meta["ky_hieu"],
            "do_cung": p["do_cung"],
            "kinh_do": p["kinh_do"],
            "nghich_hanh": p["nghich_hanh"],
        })
    return out


def doc_hop_doi_synastry(
    *,
    nguoi_a: dict,
    nguoi_b: dict,
    ngay_xem: dt.date | None = None,
) -> dict:
    hn = ngay_xem or config.hom_nay_vn()
    for p in (nguoi_a, nguoi_b):
        ns = p["ngay_sinh"]
        tuoi = hn.year - ns.year - ((hn.month, hn.day) < (ns.month, ns.day))
        if tuoi < config.TUOI_NGUOI_LON:
            raise ValueError(
                "Cả hai người cần đủ 16 tuổi trở lên."
                if ngon_ngu.la_viet()
                else "Both people must be at least 16 years old."
            )

    kb_ht = _kb_ht()
    kb_nha = _kb_nha()
    kb_gc = _kb_gc()
    kb_hd = _kb_hd()

    na = ctn.lap_ban_do_natal(ngay_sinh=nguoi_a["ngay_sinh"], **_vi_tri_sinh(nguoi_a))
    nb = ctn.lap_ban_do_natal(ngay_sinh=nguoi_b["ngay_sinh"], **_vi_tri_sinh(nguoi_b))
    syn = cts.tinh_synastry(na, nb)
    comp = cts.tinh_composite(na, nb)

    chieu_da_co: dict[str, list[dict]] = {}
    goc_cheo_ui: list[dict] = []
    for g in syn["goc_cheo"]:
        lg = kb_gc["loai_goc"][g["loai"]]
        item = {
            "ma_a": g["nguoi_a"],
            "ma_b": g["nguoi_b"],
            "nguoi_a": _ten_diem(g["nguoi_a"], kb_ht),
            "nguoi_b": _ten_diem(g["nguoi_b"], kb_ht),
            "loai": g["loai"],
            "ten_loai": lg["ten"],
            "sai_so": g["sai_so"],
            "tinh_chat": lg["tinh_chat"],
            "cach_doc": lg["cach_doc"],
        }
        goc_cheo_ui.append(item)
        chieu_da_co.setdefault(g["chieu"], []).append(item)

    cac_chieu = []
    for ma_c, meta_c in kb_hd["chieu_tuong_tac"].items():
        cac_chieu.append({
            "ma": ma_c,
            "ten": meta_c["ten"],
            "goi_y_ung_xu": meta_c["goi_y"],
            "goc_chieu": chieu_da_co.get(ma_c, [])[:4],
        })

    # Diễn giải bản đồ điểm giữa (Composite Midpoint Chart)
    comp_kb = kb_hd.get("composite", {})
    ds_comp_ht = []
    for ma, p in comp["thien_the"].items():
        ht_meta = kb_ht["hanh_tinh"][ma]
        c_meta = kb_ht["cung_hoang_dao"][p["cung"]]
        muc = {
            "ma": ma,
            "ten": ht_meta["ten"],
            "ky_hieu": ht_meta["ky_hieu"],
            "cung_ma": p["cung"],
            "cung_ten": c_meta["ten"],
            "cung_ky_hieu": c_meta["ky_hieu"],
            "do_cung": p["do_cung"],
            "kinh_do": p["kinh_do"],
            "nghich_hanh": False,
            "nha": p["nha"],
            "cung_chac": p["cung_chac"],
            "gan_doi_xung": p["gan_doi_xung"],
            "ghi_chu": None,
        }
        if "khoang_kinh_do" in p:
            muc["khoang_kinh_do"] = p["khoang_kinh_do"]
            if not p["cung_chac"]:
                # Chưa đủ giờ hai người, vệt Mặt Trăng điểm giữa vắt qua hai cung: không chốt cung, nêu cả hai.
                c0 = kb_ht["cung_hoang_dao"][p["cung_dau"]]["ten"]
                c1 = kb_ht["cung_hoang_dao"][p["cung_cuoi"]]["ten"]
                muc["cung_ten"] = comp_kb["hai_cung"].format(c0=c0, c1=c1)
                muc["cung_ma"] = None
                muc["ghi_chu"] = comp_kb["mat_trang_hai_cung"].format(
                    c0=c0, c1=c1, d0=p["khoang_kinh_do"][0], d1=p["khoang_kinh_do"][1])
        if p["gan_doi_xung"] and not muc["ghi_chu"]:
            muc["ghi_chu"] = comp_kb["gan_doi_xung"]
        ds_comp_ht.append(muc)

    truc_comp_ui = None
    if comp["truc"]:
        ac = comp["truc"]["asc"]["cung"]
        mc = comp["truc"]["mc"]["cung"]
        truc_comp_ui = {
            "asc": {**comp["truc"]["asc"], "cung_ten": kb_ht["cung_hoang_dao"][ac]["ten"],
                    "ghi_chu": comp_kb["gan_doi_xung"] if comp["truc"]["asc"]["gan_doi_xung"] else None},
            "mc": {**comp["truc"]["mc"], "cung_ten": kb_ht["cung_hoang_dao"][mc]["ten"],
                   "ghi_chu": comp_kb["gan_doi_xung"] if comp["truc"]["mc"]["gan_doi_xung"] else None},
        }

    nt_sun_comp = ctn.NGUYEN_TO_CUNG[comp["thien_the"]["mat_troi"]["cung"]]
    ban_do_composite = {
        "khong_cham_diem": True,
        "co_du_gio_hai_nguoi": comp["co_du_gio_hai_nguoi"],
        "mat_trang_khuyet_gio": comp["mat_trang_khuyet_gio"],
        "he_nha": comp["he_nha"],
        "quy_uoc": comp_kb["quy_uoc_nha"] if comp["he_nha"] else None,
        "gioi_thieu": comp_kb.get("gioi_thieu", ""),
        "luu_y_khuyet_gio": comp_kb.get("luu_y_khuyet_gio") if comp["mat_trang_khuyet_gio"] else None,
        "sac_thai_mat_troi_chung": comp_kb.get("theo_nguyen_to_mat_troi", {}).get(nt_sun_comp, ""),
        "truc": truc_comp_ui,
        "nha": (
            [
                {
                    **n,
                    "cung_ten": kb_ht["cung_hoang_dao"][n["cung"]]["ten"],
                    "cung_ky_hieu": kb_ht["cung_hoang_dao"][n["cung"]]["ky_hieu"],
                    "ten_nha": kb_nha["nha"][str(n["so"])]["ten"],
                }
                for n in comp["nha"]
            ]
            if comp["nha"]
            else None
        ),
        "hanh_tinh": ds_comp_ht,
        "goc_chieu": _dinh_dang_goc(comp["goc_chieu"], kb_ht, kb_gc),
    }

    return {
        "mo_dun": "chiem_tinh_hop_doi",
        "khong_cham_diem": True,
        "ranh_gioi": kb_hd["ranh_gioi"],
        "cac_chieu_tuong_tac": cac_chieu,
        "vong_synastry": {
            "hanh_tinh_a": _rut_gon_vong_sao(na, kb_ht),
            "hanh_tinh_b": _rut_gon_vong_sao(nb, kb_ht),
            "goc_cheo": goc_cheo_ui,
        },
        "ban_do_composite": ban_do_composite,
    }
