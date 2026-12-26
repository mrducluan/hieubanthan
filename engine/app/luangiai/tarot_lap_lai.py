# -*- coding: utf-8 -*-
"""LAP — RULES "Lá quay lại qua các lần rút": đọc các trải bài người dùng ĐÃ LƯU trên máy (web gửi mã lá, trải bài, chủ đề —
không gửi câu hỏi; engine không lưu) rồi chỉ ra:

- lá nào có mặt ở ≥ 2 lần rút: chiều xuôi / ngược thay đổi ra sao, có cùng một vị trí, cùng một chuyện không;
- bộ hoặc con số nào ra nhiều hơn HẲN mức ngẫu nhiên (đuôi xác suất × số nhóm < `NGUONG_NHOM`) — không vượt thì nói là không;
- chuyện quay lại ấy hiếm hay thường, bằng con số tính được.

Nghĩa, việc nên làm, câu tự hỏi lấy nguyên từ KB tarot (đúng chiều của lần rút gần nhất); không câu luận mới, không coi việc
lặp lại là điềm báo, không điểm số."""
from __future__ import annotations

import datetime as dt

from app import config
from app.calc import tarot as calc, tarot_lap_lai as ll
from app.kb import tarot_kb as kb
from app.kb.loi import L
from app.luangiai import tarot as tr

TOI_DA_LA = 3
NGUONG_NHOM = 0.1          # bộ / con số chỉ được nêu khi xác suất ngẫu nhiên có nhóm nào đạt vậy < 10 %
_BO = ("an_chinh", "gay", "coc", "kiem", "tien")


def _do_hiem(co: list[int], k: int) -> dict:
    """Bao nhiêu người rút y như vậy sẽ gặp ÍT NHẤT một lá ra ≥ k lần. Con số để người đọc tự cân, không phải điểm."""
    p = ll.co_la_quay_lai(co, k)
    n = len(co)
    if p >= 0.5:
        muc, loi = "thuong", L("tarot.lap.thuong", "Rút {n} lần thì có lá ra {k} lần là chuyện thường: hơn một nửa số người rút như bạn cũng gặp. Đừng coi đó là điềm; dùng nó như một câu hỏi để nhìn lại.", n=n, k=k)
    elif p >= 0.1:
        muc, loi = "vua", L("tarot.lap.vua", "Rút {n} lần mà có lá ra {k} lần: cứ 10 người rút như bạn thì khoảng {m} người gặp. Không lạ lắm, nhưng đáng dừng lại nhìn.", n=n, k=k, m=max(1, round(p * 10)))
    else:
        moi = 1 / p if p > 0 else 1e9
        so = next((x for x in (10, 15, 20, 30, 50, 100, 200, 500) if moi <= x * 1.25), 1000)
        muc, loi = "hiem", L("tarot.lap.hiem", "Rút {n} lần mà có lá ra {k} lần là ít gặp: khoảng {so} người rút như bạn mới có một người. Vẫn là ngẫu nhiên, không phải điềm báo, nhưng rất đáng để bạn nhìn kỹ.", n=n, k=k, so=so)
    return {"muc": muc, "so_lan": k, "loi": loi}


def _chieu(nguoc: bool) -> str:
    return L("tarot.lap.nguoc", "ngược") if nguoc else L("tarot.lap.xuoi", "xuôi")


def _nhan_xet(gap: list[dict]) -> list[str]:
    """Điều đáng để ý của một lá quay lại — chỉ đọc dữ kiện (chiều, vị trí, chủ đề), `gap` mới nhất trước."""
    n, ra = len(gap), []
    ch = [g["nguoc"] for g in gap]
    if len(set(ch)) == 1:
        ra.append(L("tarot.lap.cung_chieu_2", "Cả hai lần lá đều ra {chieu}.", chieu=_chieu(ch[0])) if n == 2
                  else L("tarot.lap.cung_chieu", "Cả {n} lần lá đều ra {chieu}.", n=n, chieu=_chieu(ch[0])))
    elif ch[0] != ch[1]:
        ra.append(L("tarot.lap.doi_chieu", "Lần trước lá ra {cu}, lần gần nhất ra {moi}.", cu=_chieu(ch[1]), moi=_chieu(ch[0])))
    else:
        ra.append(L("tarot.lap.hai_chieu", "Lá ra {x} lần xuôi, {y} lần ngược; hai lần gần nhất đều {chieu}.", x=ch.count(False), y=ch.count(True), chieu=_chieu(ch[0])))
    vt = {g["vi_tri"] for g in gap}
    if len(vt) == 1 and gap[0]["trai_bai"] != "mot_la":
        ra.append(L("tarot.lap.cung_vi_tri", "Lần nào lá cũng nằm ở vị trí “{ten}”: cùng một vai trong câu chuyện của bạn.", ten=gap[0]["vi_tri"]))
    cd = list(dict.fromkeys(g["chu_de"] for g in gap if g["chu_de"]))
    ten = [str(kb.chu_de()[c]["ten"]).lower() for c in cd]
    if len(cd) == 1 and all(g["chu_de"] for g in gap):
        ra.append(L("tarot.lap.cung_chuyen", "Lần nào bạn cũng đang hỏi chuyện {ten}: việc này có lẽ chưa xong.", ten=ten[0]))
    elif len(cd) >= 2:
        ra.append(L("tarot.lap.khac_chuyen", "Lá ra ở cả chuyện {a} lẫn chuyện {b}: thử tìm điểm chung của hai chuyện ấy.", a=ten[0], b=ten[1]))
    return ra


def _la_quay_lai(ma: str, idx: list[int], lan: list[dict], tre: bool) -> dict:
    gap = []
    for i in idx:
        q = lan[i]
        vt = next(j for j, x in enumerate(q["la"]) if x["id"] == ma)
        gap.append({"lan": i, "trai_bai": q["trai_bai"], "vi_tri": kb.trai_bai()[q["trai_bai"]]["vi_tri"][vt]["ten"], "nguoc": q["la"][vt]["nguoc"], "chu_de": q["chu_de"]})
    l, moi = tr._la(ma), gap[0]
    lv = (kb.chu_de().get(moi["chu_de"] or "") or {}).get("linh_vuc") if not tre else None
    ra = {"la": tr._tom_la(l, moi["nguoc"]), "so_lan": len(gap), "gap": [{k: g[k] for k in ("lan", "vi_tri", "nguoc")} for g in gap],
          "nhan_xet": _nhan_xet(gap), "loi": tr._lv(l, moi["nguoc"], lv) or tr._y(l, moi["nguoc"]),
          "viec": tr._viec_la(l, moi["nguoc"]), "cau_tu_soi": tr._tu_soi_la(l, moi["nguoc"])}
    if len({g["nguoc"] for g in gap}) == 2:   # đổi chiều: từ khoá hai chiều đặt cạnh nhau
        ra["hai_chieu"] = {"xuoi": tr._tu_khoa(l, False)[:3], "nguoc": tr._tu_khoa(l, True)[:3]}
    return ra


def _nhom_troi(lan: list[dict], co: list[int]) -> list[dict]:
    """Bộ và con số ra nhiều hơn hẳn mức ngẫu nhiên (tối đa một mỗi loại)."""
    la = [tr._la(x["id"]) for q in lan for x in q["la"]]
    tong, ra = len(la), []

    def _tot(ung_vien: list[tuple[str, int, int]]) -> tuple[str, int, int] | None:
        xet = [(ll.duoi_nhom(co, kich, dem) * len(ung_vien), ma, dem, kich) for ma, dem, kich in ung_vien if dem >= 3]
        p = min(xet, default=None)
        return (p[1], p[2], p[3]) if p and p[0] < NGUONG_NHOM else None

    b = _tot([(k, sum((x["bo"] or "an_chinh") == k for x in la), 22 if k == "an_chinh" else 14) for k in _BO])
    if b:
        ma, dem, kich = b
        thuong = round(tong * kich / ll.SO_LA_BO)
        if ma == "an_chinh":
            ten = L("tarot.lap.ten_an_chinh", "Ẩn chính")
            nghia = L("tarot.lap.y_an_chinh", "Lá ẩn chính nói về những chặng lớn hơn một việc thường ngày.")
        else:
            ten, nghia = L("tarot.lap.ten_bo", "Bộ {ten}", ten=kb.bo()[ma]["ten"]), str(kb.bo()[ma]["loi"])
        ra.append({"loai": "bo", "ma": ma, "ten": ten, "so": dem, "tong": tong, "thuong": thuong, "loi": nghia})
    s = _tot([(str(k), sum(x["loai"] != "an_chinh" and x["so"] == k for x in la), 4) for k in range(1, 11)])
    if s:
        ma, dem, kich = s
        ra.append({"loai": "so", "ma": ma, "ten": L("tarot.lap.ten_so", "Các lá số {so}", so=ma), "so": dem, "tong": tong, "thuong": round(tong * kich / ll.SO_LA_BO),
                   "loi": L("tarot.lap.y_so", "Con số này nói về: {y}.", y=kb.so_hoc(int(ma)))})
    for x in ra:
        x["dem"] = L("tarot.lap.dem", "{so} trên {tong} lá bạn đã rút; mức thường thấy khoảng {thuong}.", so=x["so"], tong=tong, thuong=max(1, x["thuong"]))
    return ra


def doc(lan: list[dict], nam_sinh: dt.date | int | None = None, ngay_xem: dt.date | None = None) -> dict:
    """`lan` = [{trai_bai, la: [{id, nguoc}], chu_de}] — mới nhất trước, 2…20 lần."""
    if len(lan) < 2:
        raise ValueError("Cần ít nhất hai lần rút")
    ds = []
    for q in lan:
        tb = kb.trai_bai().get(q["trai_bai"])
        if not tb:
            raise ValueError("Không có trải bài này")
        cd = q.get("chu_de")
        ds.append({"trai_bai": q["trai_bai"], "la": calc.chuan_la(q["la"], len(tb["vi_tri"])), "chu_de": cd if cd in kb.chu_de() else None})
    tre = tr._la_tre(nam_sinh, ngay_xem or config.hom_nay_vn())
    if tre:   # TUOI-16: không gọi tên chuyện người lớn với người chưa đủ 16 tuổi tròn
        for q in ds:
            if (kb.chu_de().get(q["chu_de"] or "") or {}).get("linh_vuc") in tr._LV_NGUOI_LON:
                q["chu_de"] = None
    co = [len(q["la"]) for q in ds]
    lap = sorted(((ma, idx) for ma, idx in ll.dem([q["la"] for q in ds]).items() if len(idx) >= 2), key=lambda x: (-len(x[1]), x[1], calc.BO_BAI.index(x[0])))
    la, da = [_la_quay_lai(ma, idx, ds, tre) for ma, idx in lap[:TOI_DA_LA]], set()
    for x in la:      # hai lá cùng đi qua hai chuyện ấy thì nói một lần
        x["nhan_xet"] = x["nhan_xet"][:1] + [c for c in x["nhan_xet"][1:] if c not in da]
        da.update(x["nhan_xet"][1:])
    return {"so_lan_rut": len(ds), "so_la": sum(co),
            "la": la,
            "con_lai": [tr._la(ma)["ten"] for ma, _ in lap[TOI_DA_LA:TOI_DA_LA + 6]],
            "do_hiem": _do_hiem(co, len(lap[0][1])) if lap else None,
            "nhom": _nhom_troi(ds, co),
            "cach_tinh": L("tarot.lap.cach_tinh", "Mỗi lần rút, bộ 78 lá được xáo lại từ đầu, nên mỗi lá có cơ hội như nhau. Bộ hoặc con số chỉ được nêu khi ra nhiều hơn hẳn mức ngẫu nhiên. Không tính lá của ngày.")}
