# -*- coding: utf-8 -*-
"""SAT-BAN — khối "Sát với bạn lúc này" (RULES, tất định, không LLM).

Nối ĐẦU VÀO (ngày giờ nơi sinh, giới tính, tên, điều người dùng tự khai) với ĐẦU RA đã có:
- `viec`: điều khai chọn tối đa ba việc trong danh mục "Việc bạn định làm" (KB `sat_ban_kb.viec`), rồi chạy ĐÚNG
  `ke_hoach_thang.lap` — thần số, con giáp, sách lịch, Tử vi, Bát tự cùng nói về một tháng. Không chấm lại, không câu luận mới;
- `cau_hoi`: câu hợp hoàn cảnh cho khung hỏi đáp ("luan": Tử vi, Bát tự, Thần số · "gieo": Kinh Dịch, Tarot);
- `du_lieu`: máy đang dùng dữ liệu nào vào việc gì, còn thiếu gì.
Điều khai chỉ đi qua lượt gọi, không lưu, đầu ra không mang mã giá trị (HC-2). Dưới 16 tuổi: không đọc điều khai (TUOI-16)."""
from __future__ import annotations

import datetime as dt

from app import config
from app.kb import nap
from app.luangiai import hoan_canh as hc
from app.luangiai import ke_hoach_thang as kh

CHUNG = ("thanso", "con_giap", "lich")      # ba cách xem chỉ cần ngày sinh
TEP = "sat_ban_kb.json"
TOI_DA_VIEC, TOI_DA_CAU = 3, 4


def _kb() -> dict:
    kb = nap.doc(TEP)
    return kb if "viec" in kb else nap._doc_tho(nap.duong(TEP))      # bảng chỉ có bản Việt


def _nhom_tuoi(t: int) -> str:
    return "t0_15" if t < config.TUOI_NGUOI_LON else "t16_22" if t < 23 else "t23_44" if t < 45 else "t45_59" if t < 60 else "t60"


def _xen(*ds: list) -> list:
    """Lần lượt mỗi nguồn một mục: việc đầu của công việc, của tình cảm, rồi việc thứ hai của công việc…"""
    return [x for i in range(max(map(len, ds), default=0)) for d in ds if i < len(d) for x in [d[i]]]


def chon_viec(k: dict, tuoi: int) -> list[tuple[str, str | None, str]]:
    """→ [(mã việc, tên thay, vì sao)] — theo điều khai; không khai gì thì theo lứa tuổi và nói rõ như vậy."""
    b, vs = _kb()["viec"], _kb()["vi_sao"]
    nguon = [[(*v, vs[k[x]]) for v in hc._lay(b[x], k[x]) or ()] for x in ("cong_viec", "tinh_trang") if k.get(x)]
    ds = _xen(*nguon) or [(*v, vs["tuoi"]) for v in b["tuoi"][_nhom_tuoi(tuoi)]]
    ra, da = [], set()
    for v in ds:
        if v[0] not in da and not (v[0] == "mua_nha" and tuoi >= config.TUOI_CAO):
            da.add(v[0])
            ra.append((v[0], v[1] if len(v) == 3 else None, v[-1]))
    return ra[:TOI_DA_VIEC]


def cau_hoi(k: dict) -> dict[str, list[str]]:
    b, cau = _kb()["cau_hoi"], _kb()["cau"]
    o = [hc._lay(b, k[x]) or {} for x in ("cong_viec", "tinh_trang", "con_cai") if k.get(x)]
    return {loai: [cau[m] for m in dict.fromkeys(_xen(*[x.get(loai) or [] for x in o]))][:TOI_DA_CAU] for loai in ("luan", "gieo")}


def y_dinh(khai: dict | None, tuoi: int) -> tuple[list[str], list[str]]:
    """Hôm nay (`nen_lam`): → (mã ý định đưa lên trước, mã ý định không hợp hoàn cảnh)."""
    k, b = hc.khai(khai, tuoi), _kb()["y_dinh"]
    gia = [k[x] for x in ("cong_viec", "tinh_trang", "con_cai") if k.get(x)]
    return _xen(*[hc._lay(b["xep"], g) or [] for g in gia]), [m for g in gia for m in b["bo"].get(g, ())]


def _viec(ma: str, ten: str | None, vi_sao: str, kq: dict) -> dict:
    l = _kb()["loi"]
    nhip = {x["thang"]: x["nhip"] for x in kq["thang"]}
    tot = [{**t, "nhip": nhip[t["thang"]], "loi": l["hop_nhat" if nhip[t["thang"]] == "thuan" else "duoc"].format(n=len(t["dau"]))}
           for t in kq["tot_nhat"]]
    return {"ma": ma, "ten": ten or kq["ke_hoach"]["ten"], "vi_sao": vi_sao, "tot": tot, "nen_lui": kq["nen_lui"],
            "loi": "" if tot else l["khong"], "viec_lam": kq["viec_lam"][:1], "ranh_gioi": kq["ranh_gioi"]}


def lap(ngay_sinh: dt.date, hom_nay: dt.date, k: dict, gioi_tinh: str | None = None, tv_sinh: dict | None = None,
        bt_sinh: dict | None = None, co_ten: bool = False, co_gio: bool = False, co_noi: bool = False) -> dict:
    tuoi = hc.tuoi_tron(ngay_sinh, hom_nay)
    k = hc.khai(k, tuoi)
    co = {"ngay_sinh": True, "gio_sinh": co_gio, "noi_sinh": co_noi, "gioi_tinh": bool(gioi_tinh), "ho_ten": co_ten,
          **({x: x in k for x in ("tinh_trang", "con_cai", "cong_viec")} if tuoi >= config.TUOI_NGUOI_LON else {})}
    return {
        "viec": [_viec(ma, ten, vs, kh.lap(ma, ngay_sinh, hom_nay, gioi_tinh, tv_sinh, bt_sinh)) for ma, ten, vs in chon_viec(k, tuoi)],
        "cau_hoi": cau_hoi(k),
        "du_lieu": [{"ma": m, "ten": t, "dung": d, "co": co[m]} for m, (t, d) in _kb()["du_lieu"].items() if m in co],
        "so_cach": len(CHUNG) + bool(tv_sinh) + bool(bt_sinh), "tong_cach": len(CHUNG) + 2,
        "da_khai": bool(k),
    }
