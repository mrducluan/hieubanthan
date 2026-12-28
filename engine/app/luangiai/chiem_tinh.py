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
import json

from app import config, ngon_ngu
from app.calc import (
    battu as bt_calc,
    chiem_tinh_lich as ctl,
    chiem_tinh_natal as ctn,
    chiem_tinh_synastry as cts,
    chiem_tinh_transit as ctt,
    tuvi_an_sao as az,
)
from app.kb import dinh_dang, nap, ten as _tn
from app.kb.loi import cau
from app.luangiai import chiem_tinh_cap_goc, chiem_tinh_noi_bat

_HANH_CHUAN = {"Thuỷ": "Thủy", "Hoả": "Hỏa", "Kim": "Kim", "Mộc": "Mộc", "Thủy": "Thủy", "Hỏa": "Hỏa", "Thổ": "Thổ"}


def _kb_ht() -> dict:
    return nap.doc("chiem_tinh_hanh_tinh_cung_kb.json")


def _kb_nha() -> dict:
    return nap.doc("chiem_tinh_nha_kb.json")


def _kb_gc() -> dict:
    return nap.doc("chiem_tinh_goc_chieu_kb.json")


def _kb_ht_nha() -> dict:
    return nap.doc("chiem_tinh_hanh_tinh_nha_kb.json")


def _kb_tr() -> dict:
    return nap.doc("chiem_tinh_transit_kb.json")


@ngon_ngu.lru(maxsize=8)
def _co_loi_transit() -> bool:
    """Ngôn ngữ này đã có kho 724 mục vận hạn chưa. Chưa có thì không trả lời riêng (bản phủ thiếu mục sẽ rơi về chữ Việt); web dùng lời chung của góc chiếu."""
    nn = ngon_ngu.hien_tai()
    return nn == ngon_ngu.MAC_DINH or bool(json.loads(nap.duong("chiem_tinh_transit_kb.json", nn).read_text(encoding="utf-8")).get("goc_chieu"))


def _vong_tuoi(transit: dict, kb_vh: dict, kb_nha: dict) -> dict | None:
    """CT-VT — "Vòng tuổi này của bạn": Mặt Trời quay về rơi nhà nào (CALC đã tính) → chủ đề, điểm sáng, điều nên để ý,
    việc nên làm của vòng tuổi đang đi và vòng tuổi tới. Cần giờ sinh (không giờ thì không có nhà); dưới 16 tuổi không đọc
    (lời nói chuyện việc làm, tiền, đôi lứa — TUOI-16). Không đổi mức nào, không đoán sự việc."""
    from app import config  # noqa: PLC0415
    sr, kb = transit["solar_return"], kb_vh["solar_return"].get("nha")
    if not kb or transit["tuoi_nam"] < config.TUOI_NGUOI_LON:
        return None
    dang, toi = (sr, sr.get("tiep_theo")) if sr.get("da_qua") else (sr.get("truoc"), sr)

    def _mot(m: dict | None) -> dict | None:
        nha = (m or {}).get("nha_mat_troi_solar_return")
        if not nha:
            return None
        return {"nam": m["nam"], "thoi_diem_utc": m["thoi_diem_utc"], "nha": nha, "ten_nha": kb_nha["nha"][str(nha)]["ten"],
                **kb[str(nha)], "ma_mau": f"ds.chiem_tinh.vong_tuoi.{nha}", "phai": "chiem_tinh_tay"}
    ra = {"dang_di": _mot(dang), "sap_toi": _mot(toi), "cach_tinh": kb_vh["solar_return"]["cach_tinh"]}
    if ra["sap_toi"]:        # số ngày còn lại tới vòng tuổi mới (ngày theo giờ Việt Nam) — Hôm nay nhắc trước 30 ngày
        moc = dt.datetime.strptime(ra["sap_toi"]["thoi_diem_utc"], "%Y-%m-%dT%H:%M:%SZ") + dt.timedelta(hours=7)
        ra["sap_toi"]["con_ngay"] = (moc.date() - dt.date.fromisoformat(transit["ngay_xem"])).days
    return ra if ra["dang_di"] or ra["sap_toi"] else None


def _kb_vh() -> dict:
    return nap.doc("chiem_tinh_van_han_kb.json")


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
    if ngon_ngu.do_sang_trung():      # BA-10: ba bản Hoa / Hàn mặc định xem Tử vi theo lịch + Hoả Linh phái Trung → cầu nối phải nói về ĐÚNG lá số ấy
        kw |= {"lich": "trung", "hoa_linh": "trung"}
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
    }


_DIEM_RIENG = ("mat_troi", "mat_trang", "asc", "mc")
_GOC_MANH = ("trung_hop", "vuong_goc", "doi_xung")
_HT_NANG = ("tho_tinh", "diem_vuong", "thien_vuong", "hai_vuong")


def _xep_transit(ds: list[dict], natal: dict) -> list[dict]:
    """CT-NB đợt 3 (ý "Top 3" của PR #495): xếp transit theo độ RIÊNG với người xem, không chấm điểm — chạm Mặt Trời,
    Mặt Trăng, Cung Mọc, Thiên Đỉnh hoặc chủ tinh bản đồ trước; góc trùng / vuông / đối trước góc thuận; hành tinh chậm
    hơn trước Mộc tinh; rồi theo sai số. Ba mục đầu gắn `top`."""
    ct = chiem_tinh_noi_bat.cnb.chu_tinh_ban_do(natal)
    rieng = set(_DIEM_RIENG) | ({ct["ma"]} if ct else set())
    xep = sorted(ds, key=lambda t: (t["natal"] not in rieng, t["loai"] not in _GOC_MANH,
                                    t["transit"] not in _HT_NANG, t["sai_so"]))
    return [{**t, "top": i < 3} for i, t in enumerate(xep)]


def _qua_nha(natal: dict, transit: dict) -> list[dict]:
    """CT-NB đợt 3: nhà gốc mà 5 hành tinh chậm đang đi qua (cần giờ sinh) + lời của đúng hành tinh × nhà."""
    if not natal.get("nha"):
        return []
    dinh = [n["kinh_do"] for n in natal["nha"]]
    kb = _kb_tr()
    # Tên mảng ngắn của nhà (một nguồn với lịch 12 tháng) để dòng gập đọc lướt là hiểu — UI-CT4.
    nha_ngan = nap.doc("chiem_tinh_nhip_thang_kb.json")["nha_ngan"]
    ra = []
    for ma in ctt.HANH_TINH_NGOAI:
        so = ctl.nha_cua_kinh_do(transit["thien_the_transit"][ma]["kinh_do"], dinh)
        ra.append({"hanh_tinh": ma, "ten": _kb_ht()["hanh_tinh"][ma]["ten"], "nha": so,
                   "nha_ngan": nha_ngan.get(str(so)), "doc": kb["nha"].get(f"{ma}:{so}") if _co_loi_transit() else None})
    return ra


def _ngay_hien(iso: str) -> str:
    return dinh_dang.iso(iso, hai_so=True)


def _giai_doan(khung: dict | None, hn: dt.date) -> dict | None:
    """Giai đoạn của đợt transit theo ngày chạm đúng ĐÃ TÍNH (khung): sắp chạm · đang chạm (±7 ngày) · giữa các lần
    chạm (đi lùi) · đang tách · áp sát không chạm. Chỉ đọc ngày, không đổi xếp hạng / mức."""
    if not khung:
        return None
    dt_kb = _kb_tr()["doc_them"]
    mau, ngan = dt_kb["giai_doan"], dt_kb.get("giai_doan_ngan", {})

    def ra(ma: str, khoa: str, **kw) -> dict:
        # `ngan`: một dòng tóm tắt hiện sẵn trên thẻ (UI-CT4 ý 2); `loi` đầy đủ nằm trong mục gập "Thời điểm cụ thể".
        d = {"ma": ma, "loi": mau[khoa].format(**kw)}
        if khoa in ngan:
            d["ngan"] = ngan[khoa].format(**kw)
        return d

    lan = [dt.date.fromisoformat(x[:10]) for x in khung["lan_dinh"]]
    if not lan:
        return ra("ap_sat", "ap_sat")
    gan = min(lan, key=lambda d: abs((d - hn).days))
    if abs((gan - hn).days) <= 7:
        return ra("dang_cham", "dang_cham", ngay_cham=_ngay_hien(gan.isoformat()))
    qua = [d for d in lan if d < hn]
    toi = [d for d in lan if d > hn]
    if not qua:
        return ra("sap_cham", "sap_cham",
                  so_ngay=(toi[0] - hn).days, ngay_cham=_ngay_hien(toi[0].isoformat()))
    if toi and len(lan) == 2:
        return ra("giua", "giua_2",
                  ngay_qua=_ngay_hien(qua[-1].isoformat()), ngay_toi=_ngay_hien(toi[0].isoformat()))
    if toi:
        return ra("giua", "giua",
                  so_lan=len(lan), da_qua=len(qua), ngay_qua=_ngay_hien(qua[-1].isoformat()),
                  ngay_toi=_ngay_hien(toi[0].isoformat()))
    if khung.get("mo_cuoi"):
        return None  # chưa biết ngày ra khỏi tầm: không nói "đang tách tới …"
    return ra("tach_ra", "tach_ra",
              ngay_qua=_ngay_hien(qua[-1].isoformat()), den_ngay=_ngay_hien(khung["den_ngay"]))


def _noi_dien_ra(natal: dict, transit: dict, t: dict, ten_natal: str) -> dict | None:
    """Mảng diễn ra: nhà gốc hành tinh transit đang đi qua × nhà của điểm gốc bị chạm (cần giờ sinh)."""
    if not natal.get("nha"):
        return None
    dinh = [n["kinh_do"] for n in natal["nha"]]
    if t["natal"] == "asc":
        so_goc = 1
    elif t["natal"] == "mc":                    # nhà Whole Sign: Thiên Đỉnh có thể rơi nhà 9 hoặc 11, không mặc định nhà 10
        so_goc = ctl.nha_cua_kinh_do(natal["truc"]["mc"]["kinh_do"], dinh)
    elif t["natal"] in natal["thien_the"]:
        so_goc = ctl.nha_cua_kinh_do(natal["thien_the"][t["natal"]]["kinh_do"], dinh)
    else:
        return None
    tr = transit["thien_the_transit"].get(t["transit"])
    if not tr:
        return None
    so_tr = ctl.nha_cua_kinh_do(tr["kinh_do"], dinh)
    nha = _kb_nha()["nha"]
    mau = _kb_tr()["doc_them"]["noi_dien_ra"]
    loi = (mau["cung"] if so_tr == so_goc else mau["khac"]).format(
        nha_transit=nha[str(so_tr)]["linh_vuc"], so_transit=so_tr,
        nha_goc=nha[str(so_goc)]["linh_vuc"], so_goc=so_goc, ten_natal=ten_natal)
    return {"nha_transit": so_tr, "nha_goc": so_goc, "loi": loi}


def _dinh_dang_goc(ds_raw: list[dict], kb_ht: dict, kb_gc: dict, theo_cap: bool = False) -> list[dict]:
    """`theo_cap` (chỉ bản đồ gốc một người): cặp hành tinh có lời riêng thì `cach_doc` là lời của đúng cặp + `viec`,
    lời chung của loại góc giữ ở `cach_doc_chung`."""
    out: list[dict] = []
    for g in ds_raw:
        lg = kb_gc["loai_goc"][g["loai"]]
        rieng = chiem_tinh_cap_goc.loi_cap(g["diem_1"], g["diem_2"], g["loai"]) if theo_cap else None
        muc = {
            **g,
            "ten_diem_1": _ten_diem(g["diem_1"], kb_ht),
            "ten_diem_2": _ten_diem(g["diem_2"], kb_ht),
            "ten_loai": lg["ten"],
            "tinh_chat": lg["tinh_chat"],
            "cach_doc": rieng["y"] if rieng else lg["cach_doc"],
        }
        if theo_cap:
            muc["viec"] = rieng["viec"] if rieng else None
            muc["diem_sang"] = rieng["diem_sang"] if rieng else lg.get("diem_sang")
            muc["nen_de_y"] = rieng["nen_de_y"] if rieng else lg.get("nen_de_y")
            muc["cach_doc_chung"] = lg["cach_doc"]
        out.append(muc)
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
    kb_htn = _kb_ht_nha()["hanh_tinh"]      # CT-NB: lời riêng hành tinh × nhà (10 hành tinh chính)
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
            "theo_nha": (
                {**kb_htn[ma]["theo_nha"][str(nha_so)], "ma_mau": f"ds.chiem_tinh.nha.{ma}.{nha_so}",
                 "phai": chiem_tinh_noi_bat.PHAI}
                if nha_so and ma in kb_htn else None
            ),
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
    tat_ca_goc = _dinh_dang_goc(natal["goc_chieu"], kb_ht, kb_gc, theo_cap=True)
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

    sr_gd = transit["saturn_return"]["giai_doan"]
    sr_kb = kb_vh["saturn_return"][sr_gd]
    # CT-MOC: ngoài hai quãng hồi quy, thẻ Thổ tinh nói ĐÚNG mốc đã qua của chính người xem (trước: ai cũng nhận câu
    # "Chưa tới mốc…", kể cả người 34 tuổi đã qua lần 1 — ngược với dòng thời gian mốc đời ngay bên dưới).
    if sr_gd == "ngoai_chu_ky":
        qua = [m for m in moc_doi if m["hanh_tinh"] == "tho_tinh" and m["trang_thai"] == "da_qua"]
        mau = kb_vh["saturn_return"].get("da_qua")
        if qua and mau:
            m = qua[-1]
            sr_kb = {**sr_kb, "ten": mau["ten"].format(ten=m["ten"]),
                     "y_nghia": mau["y_nghia"].format(ten=m["ten"], nam=m["nam"], tuoi=m["tuoi"]),
                     "viec_nen_lam": [v.format(nam=m["nam"]) for v in mau.get("viec_nen_lam", sr_kb["viec_nen_lam"])]}
    da_qua = [m for m in moc_doi if m["trang_thai"] == "da_qua"]
    con_lai = [m for m in moc_doi if m["trang_thai"] != "da_qua"]
    moc_gan = {"vua_qua": da_qua[-1] if da_qua else None, "sap_toi": con_lai[0] if con_lai else None}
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
        "transit_noi_bat": [
            {
                **t,
                "noi_dien_ra": _noi_dien_ra(natal, transit, t, _ten_diem(t["natal"], kb_ht)),
                "ten_transit": _ten_diem(t["transit"], kb_ht),
                "ten_natal": _ten_diem(t["natal"], kb_ht),
                "ten_loai": kb_gc["loai_goc"][t["loai"]]["ten"],
                "tinh_chat": kb_gc["loai_goc"][t["loai"]]["tinh_chat"],
                "cach_doc": kb_gc["loai_goc"][t["loai"]]["cach_doc"],
                # CT-NB đợt 3: vào / ra sai số + các lần chạm đúng (giờ VN); None khi không xác định được.
                "khung": ctt.khung_thoi_gian_transit(natal, t["transit"], t["loai"], t["natal"], hn),
                # Lời riêng của đúng góc transit (kho viết lại 724 mục); thiếu mục thì None, web dùng `cach_doc`.
                "doc": _kb_tr()["goc_chieu"].get(f"{t['transit']}:{t['loai']}:{t['natal']}") if _co_loi_transit() else None,
            }
            for t in _xep_transit(transit["goc_chieu_transit"][:12], natal)
        ],
        "hanh_tinh_transit": ds_ht_transit,
        "qua_nha": _qua_nha(natal, transit),
        "moc_gan": moc_gan,
        "vong_tuoi": _vong_tuoi(transit, kb_vh, _kb_nha()),
        "moc_chu_ky_doi": moc_doi,
    }

    for t in van_han["transit_noi_bat"]:
        # Đọc thêm (ban biên tập): giai đoạn của đợt theo ngày chạm đúng đã tính; None khi không xác định được.
        t["giai_doan"] = _giai_doan(t["khung"], hn)

    cau_noi = (
        _cau_noi_dong_tay(ngay_sinh, gio_sinh, gioi_tinh, natal, transit, kb_ht, noi_sinh=noi_sinh, vung_vn=vung_vn)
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
        "noi_bat": chiem_tinh_noi_bat.doc(natal, kb_ht, kb_nha, kb_gc),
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
                else cau("Both people must be at least 16 years old.")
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
        if ma_c == "asc_an_tuong_dau" and not (na.get("truc") or nb.get("truc")):      # không ai có giờ sinh thì không có Cung Mọc để nói
            continue
        sat = min(chieu_da_co.get(ma_c, []), key=lambda g: g["sai_so"], default=None)
        cac_chieu.append({
            "ma": ma_c,
            "ten": meta_c["ten"],
            "goi_y_ung_xu": meta_c["goi_y"],
            "theo_goc": meta_c["theo_goc"][sat["tinh_chat"]] if sat else None,      # lời riêng theo góc SÁT NHẤT của chính cặp này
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
