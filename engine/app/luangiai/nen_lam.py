# -*- coding: utf-8 -*-
"""HN-NL — khối "Hôm nay nên làm, nên cân nhắc" của trang Hôm nay (RULES, tất định, không LLM).

Chỉ GHÉP điều đã tính / đã có lời:
- Thần số: nhịp của từng ý định × ngày cá nhân trong KB `thanso_hom_nay` (thuận → nên làm; cân nhắc → nên cân nhắc),
  lời = `cach_lam` của chính ô KB ấy;
- Lịch: 6 việc lớn theo ĐÚNG luật chọn ngày của trang ngày (`hoang_lich._viec_lon`) — tốt → nên làm, sách khuyên tránh →
  nên cân nhắc; việc sách không ghi riêng thì không nêu. Ngày xung tuổi người xem: việc "tốt" của lịch không vào cột nên.

Không điểm số, không gộp mức hai nguồn: mỗi dòng ghi nguồn của nó. Hai nguồn nói khác nhau về cùng một việc (ý định
"bắt đầu" ↔ khai trương, "đi xa" ↔ xuất hành) thì dòng Thần số kèm một câu nhắc lịch — không tự nói ngược.
Tuổi tròn: dưới 16 không nhận việc người lớn và việc lớn theo lịch (TUOI-16); từ 60 không nhận việc làm, học thi (RIÊNG-1).
"""
from __future__ import annotations

import datetime as dt

from app import config
from app.kb import thanso_v2
from app.kb.loi import L
from app.luangiai import hoang_lich as hl, lich_trang_hien

BO_DUOI_16 = frozenset({"cong_viec", "gap_go", "tinh_cam", "chi_tieu", "bat_dau"})
BO_TU_60 = frozenset({"cong_viec", "hoc_tap", "khai_truong"})
# Ý định ↔ việc lịch khớp nghĩa rõ (một nguồn với `hom_nay.Y_DINH_VIEC`).
Y_DINH_VIEC = {"bat_dau": "khai_truong", "di_chuyen": "xuat_hanh"}


def _tuoi_tron(ngay: int, thang: int, nam: int, d: dt.date) -> int:
    return d.year - nam - ((d.month, d.day) < (thang, ngay))


def _hoa(s: str) -> str:
    return s[:1].upper() + s[1:] if s else s


def _thuong(s: str) -> str:
    return s[:1].lower() + s[1:] if s else s


def _xen(ts: list[dict], lich: list[dict]) -> list[dict]:
    """Hai dòng Thần số, rồi một dòng lịch, rồi phần còn lại — ba dòng đầu (web hiện sẵn) có đủ hai nguồn."""
    return ts[:2] + lich[:1] + ts[2:] + lich[1:]


def lap(ngay: int, thang: int, nam: int, ngay_xem: dt.date, so_ngay: int, da_chon: list[str] | None = None,
        khai: dict | None = None) -> dict:
    tuoi = _tuoi_tron(ngay, thang, nam, ngay_xem)
    bo = BO_DUOI_16 if tuoi < config.TUOI_NGUOI_LON else BO_TU_60 if tuoi >= config.TUOI_CAO else frozenset()
    da_chon = list(da_chon or [])
    from app.luangiai import sat_ban  # noqa: PLC0415 — SAT-BAN: điều tự khai đưa việc hợp hoàn cảnh lên trước
    hop, bo_khai = sat_ban.y_dinh(khai, tuoi)
    bo |= {m for m in bo_khai if m not in da_chon}
    xep = {m: i for i, m in enumerate(dict.fromkeys([*da_chon, *hop]))}

    # ---- lịch
    lich_nen: list[dict] = []
    lich_cn: list[dict] = []
    tranh: dict[str, str] = {}
    if tuoi >= config.TUOI_NGUOI_LON:
        c = hl._calc(ngay_xem)  # noqa: SLF001 — cùng bản tính của trang ngày
        q = hl._quan_he(c["ngay_gz"][1], hl.tuoi(nam, thang, ngay))  # noqa: SLF001
        xung = bool(q and q.get("ma") == "xung")
        for v in lich_trang_hien.viec_lon(c):
            if v["ma"] in bo or v["danh_gia"] == "binh":
                continue
            muc = {"ma": v["ma"], "ten": v["ten"], "nguon": "lich", "slug": v["slug"]}
            if v["danh_gia"] == "tot" and not xung:
                lich_nen.append({**muc, "loi": _hoa(v["chu"]) + ".", "nhan_nguon": L("nen_lam.nguon.lich", "Lịch")})
            elif v["danh_gia"] == "tot":
                lich_cn.append({**muc, "nhan_nguon": L("nen_lam.nguon.lich_tuoi", "Lịch · Tuổi"),
                                "loi": L("nen_lam.lich.xung", "Sách lịch ghi hợp, nhưng hôm nay là ngày xung tuổi bạn — "
                                                              "việc lớn nên chọn ngày khác.")})
            else:
                tranh[v["ma"]] = v["ten"]
                lich_cn.append({**muc, "loi": _hoa(v["chu"]) + ".", "nhan_nguon": L("nen_lam.nguon.lich", "Lịch")})

    # ---- thần số
    ds = thanso_v2.y_dinh_hom_nay()
    ts = {"thuan": [], "can_nhac": []}
    for ma in sorted(ds, key=lambda m: xep.get(m, len(xep))):
        o = None if ma in bo else thanso_v2.y_dinh_theo_ngay(so_ngay, ma)
        if not o or o.get("nhip") not in ts or not o.get("cach_lam"):
            continue
        muc = {"ma": ma, "ten": ds[ma]["ten"], "nguon": "than_so", "loi": o["cach_lam"], "nhan": o.get("nhan"),
               "nhan_nguon": L("nen_lam.nguon.than_so", "Thần số"), "chon": ma in da_chon}
        viec = Y_DINH_VIEC.get(ma)
        if o["nhip"] == "thuan" and viec in tranh:
            muc["kem_lich"] = L("nen_lam.kem_lich", "Riêng {viec} thì sách lịch khuyên chọn ngày khác.",
                                viec=_thuong(tranh[viec]))
        ts[o["nhip"]].append(muc)

    return {
        "nen": _xen(ts["thuan"], lich_nen), "can_nhac": _xen(ts["can_nhac"], lich_cn),
        "luu_y": L("nen_lam.luu_y", "Gợi ý để tự sắp ngày, ghép từ ngày cá nhân và sách lịch — không dự báo việc sẽ xảy ra."),
    }
