"""UI-D2 — khối "Năm … của bạn" ở đầu bài Luận giải Tử vi / Bát tự.

Chỉ GHÉP điều bài đã tính, không lời luận mới, không mức mới:
- mức của năm = dòng năm ấy của chương Mười năm tới (`dong`);
- mỗi mảng (công việc · tiền bạc · tình cảm, thiếu thì gia đình · bạn bè) = dòng năm ấy trong `luan_hoi.dong_mang` của chính
  chương (đã qua luật "không nói ngược" `hai_mat`); năm nên đi chậm kèm việc ngắn của kho `chu_y_kb` (một nguồn với hộp
  "Năm nên chú ý").
Còn ≤ `SO_NGAY` ngày tới Tết thì khối nói về NĂM TỚI (cùng mốc với hộp "Năm … sắp tới" của chương Năm nay — RIÊNG-2).
Trẻ chưa đủ 16 tuổi không có `luan_hoi` → không có khối. Web cắt theo SAO-2: mảng thuộc chương khoá chỉ còn tên."""
from __future__ import annotations

import datetime as dt

from app import config
from app.calc import lunar
from app.kb import chu_y_kb as chu_y

SO_NGAY = 75
THU_TU = ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "quan_he")
_MANG_CHU_Y = {"su_nghiep": "cong_viec", "tien_bac": "tien_bac", "tinh_cam": "tinh_cam", "gia_dinh": "gia_dao", "quan_he": "ban_be"}
SO_MANG = 3


def _hoa_dau(s: str) -> str:
    return s[:1].upper() + s[1:] if s else s


def lap(ds_chuong: list[dict], dong: list[dict], ngay_xem: dt.date) -> dict | None:
    if not dong:
        return None
    g, sap_toi, con = dong[0], False, None
    if len(dong) > 1:
        d, m, y = lunar.lunar_to_solar(1, 1, dong[1]["nam"], 0, config.TZ_LICH_AM["viet"])
        con_ngay = (dt.date(y, m, d) - ngay_xem).days
        if 0 < con_ngay <= SO_NGAY:
            g, sap_toi, con = dong[1], True, con_ngay
    theo_ma = {c["ma"]: c for c in ds_chuong}
    mang = []
    for ma in THU_TU:
        c = theo_ma.get(ma)
        dm = ((c or {}).get("luan_hoi") or {}).get("dong_mang") or []
        x = next((r for r in dm if r.get("nam") == g["nam"]), None)
        if not x or not x.get("y"):
            continue
        r = {"chuong": ma, "ten": c["tieu_de"], "muc": x["muc"], "nhan_muc": x.get("nhan_muc"), "y": _hoa_dau(x["y"])}
        if x["muc"] == "can_chu_dong":
            viec = (chu_y.mang(_MANG_CHU_Y[ma]) or {}).get("viec_ngan")
            if viec:
                r["viec"] = _hoa_dau(viec)
        mang.append(r)
        if len(mang) == SO_MANG:
            break
    if not mang:
        return None
    return {"nam": g["nam"], "sap_toi": sap_toi, **({"con_ngay": con} if con else {}), "muc": g.get("muc"),
            "nhan_muc": g.get("nhan_muc"), "mang": mang}
