# -*- coding: utf-8 -*-
"""SEO-M (chủ dự án duyệt 2026-10-23) — nội dung bổ sung cho trang kiến thức mỏng.

Nguồn là KB (git): `data/bo_sung_<loai>.json`, mỗi tệp một họ trang, có `source_id`, `school_id`, `trang_thai`.
Mỗi trang (theo slug) có thể có:
  - `muc`: mục mới {tieu_de, doan?, danh_sach?} — trả lời trước ở câu đầu của `doan`;
  - `bang`: một bảng thật {tieu_de, chu_thich?, cot: [..], dong: [[..], ..]};
  - `hoi_dap`: câu hỏi thêm (trùng câu hỏi cũ thì bỏ);
  - `trich_dan`: nguồn cổ thư/sách {sach, chuong?, nguyen_van?, phien_am?, nghia?} — nguyên văn ≤ 2 câu;
  - `y_chinh`: 3–5 ý ngắn (≤ 90 ký tự) cho ảnh infographic.
Trang thuộc chuyên gia tự viết (loại "so") → mục bổ sung gắn `bien_tap: True` để web ghi "Ban biên tập bổ sung"
(EEAT-1: không ghi chuyên gia là tác giả phần họ không viết). Không gọi LLM, không sinh nghĩa mới lúc chạy.
"""
from __future__ import annotations

from pathlib import Path
from app.kb import nap
from app.kb.loi import L

THU_MUC = Path(__file__).resolve().parent / "data"
LOAI = ("thap_than", "nhat_chu", "nam_ca_nhan", "no_nghiep", "tinh_yeu", "nghe", "so", "so_kep", "cap_so", "hoa_cung",
        "dau_hieu", "sao", "cung", "que")   # KB-TT1: thêm hai họ trang trụ — 14 chính tinh, 12 cung; KB-TT3: 64 quẻ
# Họ trang do chuyên gia tự viết (EEAT-1) — phần bổ sung ghi rõ do ban biên tập soạn.
LOAI_TAC_GIA = ("so",)


@nap.nho
def doc(loai: str) -> dict | None:
    p = THU_MUC / f"bo_sung_{loai}.json"
    return nap.doc(p.name) if p.exists() else None


def _nguon(td: dict) -> str:
    return td["sach"] + (f", {td['chuong']}" if td.get("chuong") else "")


# Tên sách chữ Hán trong `source` của KB gốc ↔ tên Việt dùng trong trích dẫn — gộp để mục "Nguồn" không lặp một sách.
_HAN_VIET = {"子平真詮": "Tử Bình Chân Thuyên", "滴天髓": "Trích Thiên Tuỷ", "淵海子平": "Uyên Hải Tử Bình",
             "三命通會": "Tam Mệnh Thông Hội", "窮通寶鑑": "Cùng Thông Bảo Giám"}
# EN-ALL GĐ 3: mã mẫu câu của tên sách — bản Anh dùng tên pinyin (khớp `sach` trong bản phủ `en/bo_sung_*.json`).
_MA_SACH = {"子平真詮": "zpcq", "滴天髓": "ttt", "淵海子平": "uhtb", "三命通會": "tmth", "窮通寶鑑": "ctbg"}


def _ten_sach(han: str) -> str:
    return L(f"trang.sach.{_MA_SACH[han]}", _HAN_VIET[han])


def _goc_sach(s: str) -> str:
    s = _ten_sach(s.strip()) if s.strip() in _HAN_VIET else s
    return s.split(",")[0].split(" (")[0].replace("’", "'").strip().lower()


def _gop_nguon(cu: list[str], td: list[dict]) -> list[str]:
    """Nguồn gốc của trang + sách trích dẫn; sách đã có ở bản trích dẫn (kèm chương) thì bỏ dòng tên trống trùng sách."""
    moi = [_nguon(x) for x in td]
    co = {_goc_sach(x) for x in moi}
    giu = [(f"{_ten_sach(x)} ({x})" if x in _HAN_VIET else x) for x in cu if _goc_sach(x) not in co]
    return list(dict.fromkeys([*giu, *moi]))


def ap(t: dict) -> dict:
    """Ghép phần bổ sung (nếu có) vào trang đã dựng; không có thì trả nguyên trang."""
    kb = doc(t["loai"])
    bs = (kb or {}).get("trang", {}).get(t["slug"])
    if not bs:
        return t
    bien_tap = t["loai"] in LOAI_TAC_GIA
    them = [{**m, **({"bien_tap": True} if bien_tap else {})} for m in bs.get("muc", [])]
    if bs.get("bang"):
        b = bs["bang"]
        them.append({"tieu_de": b["tieu_de"], **({"doan": b["chu_thich"]} if b.get("chu_thich") else {}),
                     "bang": {"cot": b["cot"], "dong": b["dong"]}, **({"bien_tap": True} if bien_tap else {})})
    if bs.get("trich_dan"):
        # Nguồn chỉ là tập quán truyền khẩu (dấu hiệu nhà) → bản dịch gọi đúng "tập quán" (chữ Việt mặc định giữ nguyên).
        truyen_khau = all(any(k in (x.get("sach") or "") for k in ("truyền khẩu", "oral tradition")) for x in bs["trich_dan"])
        tieu = L("trang.sach_xua.dan_gian" if truyen_khau else "trang.sach_xua", "Sách xưa nói gì")
        # DUYET-12: nguồn chỉ là "cách đọc truyền thống" (48 trang tứ hoá, không có câu nguyên văn) → không gọi là lời sách.
        if all(any(k in (x.get("sach") or "") for k in ("cách đọc truyền thống", "the traditional reading")) for x in bs["trich_dan"]):
            tieu = L("trang.sach_xua.cach_doc", "Cách đọc truyền thống")
        # SEO-P: trang gốc đã có mục cùng tên (dấu hiệu nhà, lá Tarot) → không lặp H2.
        if any(m["tieu_de"] == tieu for m in t["muc"]):
            tieu = L("trang.sach_xua.dan_gian.them" if truyen_khau else "trang.sach_xua.them", "Sách xưa còn ghi gì")
        them.append({"tieu_de": tieu,
                     "trich_dan": bs["trich_dan"],
                     **({"bien_tap": True} if bien_tap else {})})
    # Thêm sau nội dung gốc; nếu mục cuối là "Câu hỏi tự soi" thì chèn trước nó để tự soi vẫn đứng cuối bài.
    # (Không chèn giữa các mục gốc — thứ tự mục gốc giữ nguyên.)
    muc = list(t["muc"])
    cuoi = muc[-1]["tieu_de"].lower() if muc else ""
    tu_soi = cuoi.startswith("câu hỏi tự soi") or cuoi == L("trang.tu_soi", "Câu hỏi tự soi").lower()
    i = len(muc) - 1 if tu_soi else len(muc)
    t["muc"] = muc[:i] + them + muc[i:]
    co = {h["hoi"].strip().lower() for h in t["hoi_dap"]}
    t["hoi_dap"] = t["hoi_dap"] + [{**h, **({"bien_tap": True} if bien_tap else {})}
                                   for h in bs.get("hoi_dap", []) if h["hoi"].strip().lower() not in co]
    t["nguon"] = _gop_nguon(t["nguon"], bs.get("trich_dan", []))
    if bs.get("y_chinh"):
        t["y_chinh"] = bs["y_chinh"]
    t["trich_dan"] = bs.get("trich_dan", [])
    return t


def boc(dung):
    """Bọc hàm dựng trang: (ten, slug) → trang đã ghép bổ sung."""
    def f(*a):
        return ap(dung(*a))
    f.__wrapped__ = dung
    return f
