"""TON-1 — nhà ở lập bàn theo vận lúc xây, nay đã sang vận khác: hai sao đương vận hiện ở phía nào của nhà.

RULES, tất định. Chỉ ĐỌC bàn `calc.huyen_khong.trach_ban` (không tính lại): tìm cung có sao hướng = vận đang đi và cung có
sao sơn = vận đang đi. Lời ở KB `phongthuy_huyen_khong.json → van_doi` (cùng ý với khối `van_doi` của Mặt bằng — CN-BV).
Không đổi mức, không đổi cục."""
from __future__ import annotations

from app.calc import huyen_khong as hk
from app.kb import phongthuy_kb
from app.kb import ten as ten_kb


def _mot(k: dict, loai: str, c: dict | None, van: int) -> dict:
    if c is None or c["cung"] == "Trung cung":
        return {"vai": loai, "loi": k[f"{loai}_giua"].format(van=van)}
    return {"vai": loai, "loi": k[f"{loai}_phia"].format(van=van, phuong=ten_kb.ten("huong", c["phuong"]))}


def van_doi(ban: dict, van_nay: int) -> dict | None:
    """`ban` = kết quả `trach_ban`. Cùng vận → None."""
    if ban["van"] == van_nay:
        return None
    k = phongthuy_kb.huyen_khong()["van_doi"]
    ch = next((c for c in ban["cung"] if c["huong"] == van_nay), None)
    cs = next((c for c in ban["cung"] if c["son"] == van_nay), None)
    return {
        "van_xay": ban["van"], "van_nay": van_nay,
        "loi": k["mau"].format(van_xay=ban["van"], van=van_nay, nam_dau=hk.nam_dau_van(van_nay)),
        # hai sao cùng một phía → MỘT dòng (không dặn "thoáng, động" và "yên, tĩnh" cho cùng một chỗ ở hai dòng rời)
        "dong": ([_mot(k, "chung", ch, van_nay)] if ch and cs and ch["cung"] == cs["cung"]
                 else [_mot(k, "huong", ch, van_nay), _mot(k, "son", cs, van_nay)]),
        "luu_y": k["luu_y"],
    }
