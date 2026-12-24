# -*- coding: utf-8 -*-
"""RIÊNG-1 — bài không tự nói ngược chính mình (RULES, tất định, không LLM).

Một bài Luận giải đọc lá số bằng hai đường: HỘP (theo sao / thập thần đứng ở mảng) và CÂU TRẢ LỜI THẲNG (nhãn theo luật
công khai của cả cung). Hai đường đều đúng luật nhưng có lúc nhìn hai dấu hiệu khác nhau của cùng một lá số, nên bài từng
vừa khen "bạn giỏi giữ tiền" vừa nói "bạn giữ kém" cách nhau ba dòng. Khi cả hai dấu hiệu CÙNG có mặt, câu trả lời đúng là câu
nói được cả hai mặt cùng điều kiện của từng mặt — lời ở KB `tuvi_luan_hoi_kb.hai_mat` (dùng chung Tử vi, Bát tự):

    {"cau": mã câu, "nhan": [nhãn], "tu_khoa": [cụm trong hộp], "chuong": [chương được xét]?, "loai": [loại hộp]?,
     "voi": {mã câu khác: [nhãn]}?, "tl": …, "gt": …, "canh_bao_bo": mã cảnh báo thôi in?}

Luật khớp khi một hộp chứa một cụm `tu_khoa`, HOẶC câu trả lời khác mang nhãn trong `voi`. Không đổi mức, không đổi hộp; nhãn của
câu thành `hai_mat` (mã kiểm chứng riêng — phiếu không trộn với lời cũ). Quyết định lấy theo lượt bản Việt (`kh.quyet`)."""
from __future__ import annotations

from app.kb.loi import danh_sach
from app.kb import tuvi_luan_hoi_kb as kb
from app.luangiai import doi_song_khuon as kh
from app.luangiai import hoan_canh as hc

NHAN = "hai_mat"
_BO_CHUONG = frozenset({"cuoc_doi", "nam_nay", "van_han", "loi_khuyen", "duong_bay"})      # nói về thời điểm / tổng hợp


def _hop_xet(ds_chuong: list[dict], luat: dict) -> list[tuple[str, dict]]:
    ch, loai = luat.get("chuong"), luat.get("loai")
    return [(c["ma"], h) for c in ds_chuong if (c["ma"] in ch if ch else c["ma"] not in _BO_CHUONG)
            for h in c.get("hop") or [] if (not loai or h.get("loai") in loai) and ".chu_y." not in (h.get("ma_mau") or "")]


def _trung(ds_chuong: list[dict], luat: dict, nhan: dict[str, str]) -> list[str] | None:
    """→ các chương có hộp trùng cụm (rỗng khi khớp nhờ nhãn câu khác), hoặc None khi luật không khớp."""
    cum = [x.lower() for x in luat.get("tu_khoa") or ()]
    noi = list(dict.fromkeys(ma for ma, h in _hop_xet(ds_chuong, luat)
                             if any(x in f"{h.get('tieu_de', '')} {h.get('noi_dung', '')}".lower() for x in cum)))
    if noi:
        return noi
    return [] if any(nhan.get(k) in v for k, v in (luat.get("voi") or {}).items()) else None


def ap(ds_chuong: list[dict], ten_mang) -> None:
    """Sửa tại chỗ các câu trả lời của lớp `luan_hoi` khi chúng nói ngược hộp trong cùng bài. `ten_mang(mã chương)` → tên mảng."""
    ds_luat = kb.lay("hai_mat") or []
    cau = {t["ma"]: t["nhan"] for c in ds_chuong for t in (c.get("luan_hoi") or {}).get("tra_loi") or [] if t["ma"] != "trac_tro"}
    chon = []
    for i, l in enumerate(ds_luat):
        if cau.get(l["cau"]) in l["nhan"] and l["cau"] not in {ds_luat[j]["cau"] for j, _ in chon}:
            noi = _trung(ds_chuong, l, cau)
            if noi is not None:
                chon.append((i, noi))
    for i, noi in kh.quyet(("hai_mat", hc._ns(ds_chuong)), chon):
        l = ds_luat[i]
        for c in ds_chuong:
            lh = c.get("luan_hoi") or {}
            for t in lh.get("tra_loi") or []:
                if t["ma"] != l["cau"]:
                    continue
                goc_gt = kb.tra_loi(l["cau"], t["nhan"]).get("gt", "")
                mang = danh_sach([ten_mang(m) for m in noi[:3]])
                if not l.get("giu_nhan"):                 # nhãn nặng (người thứ ba) giữ nguyên, chỉ đổi lời cho đủ hai mặt
                    t["ma_mau"] = t["ma_mau"].rsplit(".", 1)[0] + "." + NHAN
                    t["nhan"], t["sac"] = NHAN, "can_bang"
                t["tra_loi"] = l["tl"].format(mang=mang)
                cu = t.get("giai_thich") or ""
                t["giai_thich"] = cu.replace(goc_gt, l["gt"]) if goc_gt and goc_gt in cu else l["gt"]
                _the_nguoi(ds_chuong, l)
                bo = l.get("canh_bao_bo")
                hg = lh.get("hoa_giai")
                if bo and hg and kb.chuoi("canh_bao", bo):
                    hg["canh_bao"] = [x for x in hg.get("canh_bao") or [] if x != kb.chuoi("canh_bao", bo)]


_THE = {"sep": "sep", "anh_em": "anh_em", "con_cai": "con"}          # câu trả lời → thẻ "người quanh bạn" cùng chuyện


def _the_nguoi(ds_chuong: list[dict], l: dict) -> None:
    """Thẻ người mở bằng câu một mặt ("ít được nói đỡ") cũng đổi sang câu hai mặt vừa trả lời (thẻ dùng chung một đối tượng)."""
    ma = _THE.get(l["cau"])
    cu = [v for v in ((kb.lay("the_quan_he") or {}).get(ma) or {}).values()] if ma else []
    for c in ds_chuong:
        for n in (c.get("luan_hoi") or {}).get("nguoi") or []:
            if n.get("ma") == ma:
                for v in cu:
                    n["chan_dung"] = n["chan_dung"].replace(v, l["tl"])


def nam_thuan_khong_nguoc(dm: list[dict], chuong: dict, dong: dict[int, dict], them=()) -> None:
    """Dòng mười năm của mảng: năm đã nằm trong hộp "Năm nên chú ý …" của chính chương, hoặc cả năm ở mức Cần lưu ý, thì không
    gọi là năm thuận của mảng — hạ về nhịp đều, nói rõ là năm hai chiều (sửa tại chỗ)."""
    can = {int(n) for h in chuong.get("hop") or [] for n in h.get("cac_nam") or ()}
    can |= {n for h in chuong.get("hop") or [] for ds in (h.get("nam_theo_mang") or {}).values() for n in ds}
    can |= set(them)        # RIÊNG-2: năm một hộp ở chương KHÁC (Mười năm tới) đã dặn đi chậm ở đúng mảng này
    for x in dm:
        if x["muc"] == "thuan" and (x["nam"] in can or (dong.get(x["nam"]) or {}).get("muc") == "can_chu_dong"):
            from app.kb import tuvi_doi_song_kb as kb_ds  # noqa: PLC0415
            x.update(muc="can_bang", nhan_muc=kb_ds.nhan_muc("can_bang"), y=kb.chuoi("dong_mang", "hai_chieu"), hy=False)


def nam_cham_chuong_khac(ds_chuong: list[dict]) -> dict[str, set[int]]:
    """RIÊNG-2 — {mã chương mảng: các năm một hộp ở chương khác dặn đi chậm ở mảng ấy} (khoá nội bộ `_mang_cham` của hộp)."""
    ra: dict[str, set[int]] = {}
    for c in ds_chuong:
        for h in c.get("hop") or []:
            mc = h.get("_mang_cham")
            if mc:
                ra.setdefault(mc[0], set()).update(mc[1])
    return ra
