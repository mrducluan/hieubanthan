"""CD-C · tải thẻ khi mở (2026-11-30, chủ dự án duyệt khi soát #410): bài luận Tử vi / Bát tự chỉ mang PHẦN TÓM của khối
"Các cách đọc khác"; thẻ đầy đủ đi qua route riêng `/v1/<tuvi|battu>/luan-giai/cach-doc` khi người đọc bấm mở khối.

Vì sao: thẻ là phần thêm (đọc khi muốn), mỗi lần nạp sách mới lại làm bài nặng thêm — tách ra thì bài giữ dưới vạch dung
lượng (Kỷ luật Thép mục 3) dù kho sách lớn dần. Cả hai lối dùng MỘT bộ tính (`toan_bo.tuvi` / `toan_bo.battu` → `ap`), chỉ
khác chỗ cắt ở tầng API, nên phần tóm và thẻ luôn khớp nhau; mã kiểm chứng gom từ bản đầy đủ (tests/_ma_mau_dau_vao).

Quyền đọc thẻ của chương khoá do web kiểm (SAO-2, cùng luật với báo cáo) — engine không biết Sao.
"""
from __future__ import annotations

_CHIEU = ("thuan", "can_chu_y")


def tom(cd: dict) -> dict:
    """Khối đầy đủ → phần tóm: số thẻ, các phái có mặt (theo thứ tự thẻ), câu "gặp nhau", số phái cùng một chiều."""
    the = cd.get("the") or []
    phai = list(dict.fromkeys(t["phai"] for t in the))
    co_chieu = [t for t in the if t.get("huong") in _CHIEU]
    phai_chieu = set(t["phai"] for t in co_chieu)
    cung = len(phai_chieu) if len(phai_chieu) >= 2 and len({t["huong"] for t in co_chieu}) == 1 else 0
    nhan = list(dict.fromkeys(t.get("nhan") or t["phai"] for t in the))   # tên phái để khối đóng vẫn cho biết bên trong có gì
    # Hướng của từng cách so với mức chương (thẻ đầu tiên của phái có hướng) — khối đóng tô chip theo hướng, người đọc
    # thấy ngay có cách nào nói khác mà chưa cần mở.
    chieu: dict[str, str] = {}
    for t in the:
        if t.get("so_voi_muc"):
            chieu.setdefault(t["phai"], t["so_voi_muc"])
    return {"tai": True, "so_the": len(the), "phai": phai, "nhan": nhan, "gap_nhau": cd.get("gap_nhau"),
            **({"chieu": chieu} if chieu else {}),
            **({"cung_chieu": cung} if cung else {}), **({"cach_phai": cd["cach_phai"]} if cd.get("cach_phai") else {})}


def thu_gon(bc: dict) -> dict:
    """Thay `cach_doc` từng chương bằng phần tóm (sửa tại chỗ, trả lại bc)."""
    for c in bc.get("chuong") or []:
        if isinstance(c.get("cach_doc"), dict) and "the" in c["cach_doc"]:
            c["cach_doc"] = tom(c["cach_doc"])
    return bc


def chi_the(bc: dict) -> list[dict]:
    """Báo cáo đầy đủ → [{ma, cach_doc}] theo thứ tự chương, chỉ chương có khối."""
    return [{"ma": c["ma"], "cach_doc": c["cach_doc"]} for c in bc.get("chuong") or [] if c.get("cach_doc")]
