# -*- coding: utf-8 -*-
"""Tầng KB — Kỳ Môn Độn Giáp: tám cửa, chín sao, tám thần, tam kỳ lục nghi, cách cục, việc ↔ cửa.

Chỉ TRA `ky_mon_kb.json` (git là nguồn). Câu trích là nguyên văn kho nguồn `ky_mon_co_kim_do_thu` và
`ky_mon_phu_ung_tong_tong` theo khuôn SX-C (`sach_ghi`); lời đời thường do ban biên tập viết. Không sinh nghĩa."""
from __future__ import annotations

from app.kb import nap, sach_ghi
from app.kb.loi import L

TEP = "ky_mon_kb.json"
NGUON_HIEN_THI = "sách Kỳ Môn Độn Giáp xưa (Yên Ba Điếu Tẩu Ca, Độn Giáp Phù Ứng Kinh, Kỳ Môn Độn Giáp Thống Tông)"   # BM-1: kiểu sách, không nơi lấy


@nap.nho
def _d() -> dict:
    d = nap.doc(TEP)
    return d if isinstance(d, dict) else {}


def meta() -> dict:
    d = _d()
    # Trạng thái biên tập của BẢN GỐC (bản phủ ngôn ngữ có `_trang_thai` riêng — `nap.trang_thai_phu`): khung dữ kiện
    # vi ↔ en phải giống nhau.
    goc = nap._doc_tho(nap.duong(TEP, "vi"))
    return {"trang_thai": goc.get("_trang_thai", "nhap"), "source_id": d.get("source_id"), "school_id": d.get("school_id"),
            "can_doi_chieu": bool(d.get("can_doi_chieu", True)), "nguon": L("ky_mon.nguon", NGUON_HIEN_THI)}


def phan(ten: str) -> dict:
    return _d().get(ten) or {}


@nap.nho
def cua_theo_so() -> dict[int, tuple[str, dict]]:
    return {m["so"]: (ma, m) for ma, m in phan("cua").items()}


@nap.nho
def sao_theo_so() -> dict[int, tuple[str, dict]]:
    return {m["so"]: (ma, m) for ma, m in phan("sao").items()}


def mau(ma: str) -> str:
    return phan("mau").get(ma, "")


def sach_cau(m: dict | None) -> dict | None:
    """Câu sách dạng có cấu trúc (như câu khái niệm của kho chuyển nghĩa): web bọc chữ Hán riêng; nhóm B/C mang
    `ham_y`, `viec`; câu nói sát nguyên văn (SX-C3) mang câu kết trích dẫn."""
    if not m:
        return None
    ra = {x: m[x] for x in ("han", "am", "y", "nhom", "ham_y", "viec") if m.get(x)}
    if m.get("sat"):
        ra |= {"nguyen_van": True, "cau_ket": sach_ghi.ket_trich()}
    return ra


def loi_sach(m: dict | None) -> str | None:
    """Câu hiển thị của một mục sách (khuôn SX-C). Có phiên âm ở nhóm A và ở câu nói sát nguyên văn (SX-C3: "Sách xưa
    ghi nguyên văn «…» (âm) — nghĩa là: …"); câu kết trích dẫn do nơi gọi thêm MỘT lần cho cả trang (`cau_ket`)."""
    return sach_ghi.loi(m, co_am=m.get("nhom") == "A" or bool(m.get("sat"))) if m else None


def cau_ket(cac: list[dict | None]) -> str:
    """Câu kết một lần cho mọi câu sách trên cùng một màn (khuôn SX-C3, cùng luật `sach_ghi.cau_ket`)."""
    return sach_ghi.cau_ket([m for m in cac if m])
