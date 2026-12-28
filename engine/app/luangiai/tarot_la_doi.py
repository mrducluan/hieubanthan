# -*- coding: utf-8 -*-
"""DOI — RULES "Lá nào làm đổi câu trả lời": trong các lá QUYẾT ĐỊNH nghiêng của câu trả lời (`vai_tra_loi`), thử đảo chiều
xuôi / ngược từng lá rồi tính lại bằng ĐÚNG công thức của chương "Câu trả lời" → chỉ ra lá mà kết luận đang treo vào, hoặc nói
kết luận vững. Đảo chiều không đổi nguyên tố nên sức của lá (phẩm giá) giữ nguyên.

Chỉ đọc: không đổi câu trả lời, không câu luận mới, không điểm số ra ngoài. Lời của lá ở chiều kia là `tra_loi` trong KB, KHÔNG
phải từ khoá chiều kia: Ẩn Sĩ ngược có từ khoá "cô lập" mà câu trả lời lại sáng hơn, đặt cạnh nhau đọc thành ngược đời.
Không có khi: một lá (hiển nhiên), câu bị chặn, câu "phía bạn" (không có kết luận có / không), câu hỏi vì sao / hiểu mình, chuyện sức khoẻ."""
from __future__ import annotations

from itertools import product

from app.calc import tarot as calc
from app.kb import dinh_dang, tarot_kb as kb
from app.kb.loi import L
from app.luangiai import tarot as tr

_BO_Y_DINH = ("ly_do", "hieu_minh")
_BAC = {"cho": 0, "dieu_kien": 1, "tien": 2}


def _chieu(nguoc: bool) -> str:
    return L("tarot.lap.nguoc", "ngược") if nguoc else L("tarot.lap.xuoi", "xuôi")


def doc(pt: dict, tb: dict, hc: dict, tl: dict) -> dict | None:
    """`tl` = kết quả `tarot.tra_loi_cau` của chính bài này."""
    yd, V, vt = tl["y_dinh_doc"], pt["vi_tri"], tb["vi_tri"]
    if len(V) < 2 or tl["phia_ban"] or yd in _BO_Y_DINH or hc.get("linh_vuc") == "suc_khoe":
        return None
    hai = tr._vai(tb).get("hai_duong") if yd == "lua_chon" else None
    trong_so = dict.fromkeys(hai, 1) if hai else {i: w for i, w in tr._vai(tb)["chinh"]}
    vi_tri = sorted(trong_so)

    def nghieng(dao: set[int]) -> str:
        W = [{**v, "nguoc": v["nguoc"] != (i in dao)} for i, v in enumerate(V)]
        return tr.nghieng_tra_loi(W, tr._vai(tb), hai)["nghieng"]

    M = kb.mau("tra_loi")
    ten_kq = M[tr.khoa_tieu_de(yd)]
    goc = nghieng(set())
    la = []
    for i in vi_tri:
        l, nguoc, moi = tr._la(V[i]["id"]), V[i]["nguoc"], nghieng({i})
        x = {"so": i, "vi_tri": vt[i]["ten"], "la": tr._tom_la(l, nguoc), "doi": moi != goc,
             "dang": tr._tu_khoa(l, nguoc)[:3], "khi_khac": str(l["tra_loi"]["x" if nguoc else "n"])}
        if moi == goc:
            x["loi"] = L("tarot.doi.la_giu", "{la} có ra {chieu} thì câu trả lời vẫn là “{a}”.", la=tr._ten_co_mao_tu(l["ten"], hoa_dau=True), chieu=_chieu(not nguoc), a=ten_kq[goc])
        else:
            x["loi"] = L("tarot.doi.la_doi", "Nếu {la} ra {chieu}, câu trả lời từ “{a}” thành “{b}”.", la=tr._ten_co_mao_tu(l["ten"]), chieu=_chieu(not nguoc), a=ten_kq[goc], b=ten_kq[moi])
            x["nen"] = (L("tarot.doi.nen_hai_duong", "Trước khi chọn đường, xem điều lá này nói còn đúng ngoài đời không.") if hai
                        else L("tarot.doi.nen_giu", "Trước khi làm theo câu trả lời, kiểm lại xem điều lá này nói còn đúng ngoài đời không.") if _BAC[moi] < _BAC[goc]
                        else L("tarot.doi.nen_go", "Đây là chỗ đang níu câu trả lời lại. Gỡ được nó thì chuyện này đáng nhìn lại."))
        la.append((not x["doi"], -abs(_BAC[moi] - _BAC[goc]), -trong_so[i], -i, x))
    la = [x[-1] for x in sorted(la, key=lambda x: x[:-1])]
    k, n = sum(x["doi"] for x in la), len(la)
    if not k:
        loi = L("tarot.doi.vung", "Câu trả lời khá vững: đảo chiều riêng lá nào trong {n} lá quyết định, kết luận vẫn là “{a}”.", n=n, a=ten_kq[goc])
    elif k == 1:
        loi = L("tarot.doi.mot_la", "Câu trả lời đang treo ở một lá: {la}, ở vị trí “{vt}”.", la=tr._ten_co_mao_tu(la[0]["la"]["ten"]), vt=la[0]["vi_tri"])
    elif k == n:
        loi = L("tarot.doi.tat_ca", "Câu trả lời đang mỏng: {n} lá quyết định, lá nào đảo chiều cũng làm kết luận đổi.", n=n)
    else:
        loi = L("tarot.doi.nhieu_la", "Câu trả lời treo ở {k} trong {n} lá quyết định: đảo chiều một lá thôi là kết luận đổi.", k=k, n=n)
    # mọi cách đảo (≤ 3 lá) — web chỉ TRA, không tính: khoá là chuỗi 0/1 theo đúng thứ tự `la`
    thu = {"".join(map(str, b)): nghieng({x["so"] for x, d in zip(la, b) if d}) for b in product((0, 1), repeat=n)}
    return {"muc": "vung" if not k else "mong" if k == n else "treo", "so_doi": k, "ket_luan": goc, "ten_ket_luan": {x: ten_kq[x] for x in _BAC},
            "loi": loi, "la": la, "thu": thu,
            "cach_tinh": L("tarot.doi.cach_tinh", "Chỉ {n} lá ở vị trí {vt} quyết định kết luận; các lá khác nói vì sao và nên làm gì. Từng lá được đảo chiều rồi tính lại đúng như cách ra câu trả lời.",
                           n=n, vt=dinh_dang.ke(f"“{vt[i]['ten']}”" for i in vi_tri))}
