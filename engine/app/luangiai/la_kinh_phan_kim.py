"""LK-2 — bài đọc phân số / phân kim theo La Kinh Thấu Giải (1823) cho một hướng nhà đã đo. RULES, tất định.

Phép tra ở CALC `calc/la_kinh_phan_kim.py`; lời ở KB `phongthuy_kb.json → phan_kim` (bản Anh: `en/phongthuy_kb.json`).
- Đọc theo TOẠ (lưng nhà): sách gọi «子山午向» là sơn toạ Tý, hướng Ngọ.
- Chỉ chốt MỘT ô phân kim khi cả khoảng sai số đo nằm gọn trong ô đó (`chac`); không thì nêu mọi ô có thể rơi vào.
- Không gắn sách này (phái Tam Hợp) với ngưỡng kiêm hướng của Huyền Không; "tránh" là lời sách khi đặt huyệt / dựng
  mới, nhà đang ở không cần xoay lại.
"""
from __future__ import annotations

from app import ngon_ngu
from app.calc import la_kinh_phan_kim as pk
from app.kb import dinh_dang, nap, sach_ghi
from app.kb import ten as kb_ten

TEP = "phongthuy_kb.json"
SAI_SO_MIN, SAI_SO_MAX = 0.2, 15.0


def _kb() -> dict:
    return nap.doc(TEP)["phan_kim"]


def cac_muc_sach() -> list[dict]:
    """Mục câu sách theo khuôn SX-C (bản Việt; bản Anh tắt bằng `null`)."""
    return list((nap.doc(TEP).get("phan_kim") or {}).get("sach") or [])


def _o_hien(x: dict, kb: dict) -> dict:
    return {k: x[k] for k in ("son", "o", "can", "chi", "can_han", "chi_han", "loai_han", "cat")} | {
        "nhan": kb["nhan"][x["loai"]], "ten_loai": kb["ten_loai"][x["loai"]]}


def _ten(nhom: str, v: str) -> str:
    return kb_ten.ten(nhom, v)


def doc(do_huong: float, sai_so: float) -> dict:
    kb = _kb()
    toa = round((do_huong + 180.0) % 360.0, 2)
    t = pk.tra(toa)
    trong = pk.cac_o(toa, sai_so)
    chac = len(trong) == 1
    ra: dict = {
        "do_huong": round(do_huong % 360.0, 2), "do_toa": toa, "sai_so": sai_so,
        "son": t["son"], "lech": t["lech"], "phan": t["phan"], "chac": chac,
        "cac_o": [_o_hien(x, kb) for x in trong],
        "thuoc": [_o_hien(pk.tra((toa - t["lech"] - 6.0 + 3.0 * o) % 360), kb) for o in range(5)],
        "giai_thich": dict(kb["giai_thich"]),
    }
    o_hien = _o_hien(t, kb)
    son, can, chi = _ten("son", t["son"]), _ten("can", t["can"]), _ten("chi", t["chi"])
    if chac:
        ra["o"] = o_hien
        ra["tom"] = kb["tom_chac"].format(son=son, lech=_so(abs(t["lech"])), phan=t["phan"], can=can, chi=chi, nhan=o_hien["nhan"])
    else:
        ds = dinh_dang.ke(f"{_ten('can', x['can'])} {_ten('chi', x['chi'])}" for x in trong)
        ra["tom"] = kb["tom_chua_chac"].format(son=son, lech=_so(abs(t["lech"])), sai_so=_so(sai_so), n=len(trong), ds=ds)
        ra["can_chinh_xac"] = kb["can_chinh_xac"]
    if ngon_ngu.la_viet():
        ra["sach"] = [sach_ghi.loi(m) for m in cac_muc_sach()]
    return ra


def _so(x: float) -> str:
    s = f"{x:g}"
    return s.replace(".", ",") if ngon_ngu.la_viet() else s
