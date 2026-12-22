# -*- coding: utf-8 -*-
"""KT-TT6 — dựng `docs/DO-TIN-KHO-TRI-THUC.md` từ sổ `app/kb/do_tin.py` (một nguồn; test bắt quên chạy).

Dùng:  PYTHONPATH=. python scripts/do_tin_kb.py
"""
from __future__ import annotations

import collections
from pathlib import Path

from app.kb import do_tin

DOC = Path(__file__).resolve().parent.parent.parent / "docs" / "DO-TIN-KHO-TRI-THUC.md"
MANG = {"battu": "Bát tự", "tuvi": "Tử vi", "kinhdich": "Kinh Dịch", "phongthuy": "Phong thuỷ", "nhantuong": "Nhân tướng",
        "tarot": "Tarot", "kymon": "Kỳ Môn", "chiemtinh": "Chiêm tinh", "thanso": "Thần số", "lich": "Lịch · tuổi · tập quán", "chung": "Liên mảng · kỹ thuật"}



GOC_REPO = Path(__file__).resolve().parents[2]


def yeu_cau_uy_quyen(tep: str) -> list[str]:
    """DUYET-11 — yêu cầu để máy ghi duyệt thay chủ dự án. Trả danh sách điều CHƯA đạt (rỗng = đạt).

    Mỗi điều kiểm được bằng máy, không dựa vào lời tự khai:
      1. có lời uỷ quyền của chủ dự án (khoá `UY_QUYEN`) và ngày ghi duyệt;
      2. báo cáo soát có thật trong repo và nêu đúng tên tệp (đã nằm trong phạm vi soát);
      3. ít nhất hai vòng soát (đọc → phản biện / tìm bằng chứng);
      4. tệp không còn ở mức `nhap_ai_cho_duyet` trong sổ độ tin;
      5. sổ nợ năm cửa: không hộp nào bị bộ lọc Tầng 2 bỏ ở bài người lớn (cửa 1 = 0).
    Cửa 2–5 còn lại (trùng lời, câu không hiện, sách ngược, bài trẻ) do `tests/test_cua_kb.py` khoá "chỉ giảm" cho cả kho.
    """
    import json
    import re as _re
    x = do_tin.DUYET.get(tep) or {}
    loi = []
    if x.get("kieu") != "uy_quyen":
        return ["không phải dòng uỷ quyền"]
    if not _re.fullmatch(r"20\d\d-\d\d-\d\d", x.get("ngay") or ""):
        loi.append("thiếu ngày ghi duyệt")
    uq = do_tin.UY_QUYEN.get(x.get("uy_quyen") or "")
    if not uq or not uq[1].strip():
        loi.append("thiếu lời uỷ quyền của chủ dự án")
    elif (x.get("ngay") or "") < uq[0]:
        loi.append("ghi duyệt trước ngày được uỷ quyền")
    goc = GOC_REPO
    bc = goc / (x.get("bao_cao") or "-")
    if not bc.is_file():
        loi.append("không thấy báo cáo soát")
    elif tep.removesuffix(".json") not in bc.read_text("utf-8"):
        loi.append("báo cáo soát không nêu tên tệp")
    if int(x.get("vong") or 0) < 2:
        loi.append("chưa đủ hai vòng soát")
    if (do_tin.SO.get(tep) or {}).get("muc") == "nhap_ai_cho_duyet":
        loi.append("tệp còn ở mức nháp AI chờ duyệt")
    no = goc / "engine" / "fixtures" / "golden" / "cua_kb_no.json"
    if no.is_file():
        t2 = json.loads(no.read_text("utf-8")).get("tang_2") or {}
        if any((v or {}).get("lon") for v in t2.values()):
            loi.append("còn hộp bị bộ lọc Tầng 2 bỏ ở bài người lớn")
    return loi

def dung() -> str:
    b = do_tin.bang()
    tep = [d for d in b if not d["phan"]]
    dem = collections.Counter((d["mang"], d["muc"]) for d in tep)
    ra = ["# Độ tin của kho tri thức (KT-TT6)", "",
          "> Tệp này do `engine/scripts/do_tin_kb.py` dựng từ sổ `engine/app/kb/do_tin.py` — **không sửa tay**. Nội bộ, không hiện",
          "> cho người dùng. Mức nói \"lời này truy được về đâu\", KHÔNG phải \"đã thẩm định\" (thẩm định là việc của chuyên gia).",
          "", f"## Thang {len(do_tin.THANG)} mức", ""]
    ra += [f"- **{do_tin.TEN_MUC[m]}** (`{m}`)" for m in do_tin.THANG]
    ra += ["", "## Số tệp theo mảng", "", "| Mảng | " + " | ".join(do_tin.TEN_MUC[m] for m in do_tin.THANG) + " |",
           "|---|" + "---|" * len(do_tin.THANG)]
    for ma, ten in MANG.items():
        ra.append(f"| {ten} | " + " | ".join(str(dem[(ma, m)] or "") for m in do_tin.THANG) + " |")
    ra += ["", "## Phần đã có nguyên văn đối chiếu (test khoá)", "", "| Tệp | Phần | Kho nguồn | Test | Ghi chú |", "|---|---|---|---|---|"]
    for d in b:
        if d["muc"] == "nguyen_van":
            ra.append(f"| `{d['tep']}` | {d['phan'] or '(cả tệp)'} | `{d['kho']}` | `{d['test'].split('::')[1]}` | {d['ghi_chu']} |")
    ra += ["", "## Toàn bộ sổ", "", "| Mảng | Tệp | Phần | Mức | Ghi chú |", "|---|---|---|---|---|"]
    for ma, ten in MANG.items():
        for d in b:
            if d["mang"] == ma:
                ra.append(f"| {ten} | `{d['tep']}` | {d['phan'] or ''} | {do_tin.TEN_MUC[d['muc']]} | {d['ghi_chu']} |")
    dd = collections.Counter((d["mang"], do_tin.duyet(d["tep"])["kieu"]) for d in tep)
    ra += ["", "## Chủ dự án đã đọc duyệt chưa (sổ duyệt)", "",
           "Sổ duyệt tách khỏi mức ở trên: mức nói lời truy được về đâu, sổ duyệt nói lời AI viết đã có người đọc chưa. Không",
           "mức nào là \"đã thẩm định\" của chuyên gia.", "",
           "| Mảng | " + " | ".join(do_tin.TEN_DUYET[k] for k in do_tin.KIEU_DUYET) + " |", "|---|" + "---|" * len(do_tin.KIEU_DUYET)]
    for ma, ten in MANG.items():
        ra.append(f"| {ten} | " + " | ".join(str(dd[(ma, k)] or "") for k in do_tin.KIEU_DUYET) + " |")
    ra.append("| **Tổng** | " + " | ".join(str(sum(dd[(ma, k)] for ma in MANG)) for k in do_tin.KIEU_DUYET) + " |")
    ra += ["", "| Mảng | Tệp | Duyệt | Ngày | Ghi chú |", "|---|---|---|---|---|"]
    for ma, ten in MANG.items():
        for d in tep:
            if d["mang"] == ma:
                x = do_tin.duyet(d["tep"])
                mau = f" (mẫu {x['ty_le_mau']:.0%})" if x.get("ty_le_mau") else ""
                gc = x["ghi_chu"]
                if x["kieu"] == "uy_quyen":
                    uq = do_tin.UY_QUYEN[x["uy_quyen"]]
                    gc = "; ".join(p for p in (gc, f"uỷ quyền {uq[0]}: «{uq[1]}»", f"{x['vong']} vòng soát",
                                               f"báo cáo `{x['bao_cao']}`") if p)
                if x["kieu"] in do_tin.KIEU_MAY:
                    gc = "; ".join(p for p in (gc, f"báo cáo `{x['bao_cao']}`",
                                               ("gốc chưa soát: " + ", ".join(f"`{g}`" for g in do_tin.goc_chua_soat(d["tep"])))
                                               if do_tin.goc_chua_soat(d["tep"]) else "") if p)
                goc = " · **gốc**" if do_tin.la_goc(d["tep"]) else ""
                ra.append(f"| {ten} | `{d['tep']}`{goc} | {do_tin.TEN_DUYET[x['kieu']]}{mau} | {x['ngay'] or ''} | {gc} |")
    ra += ["", "### Thứ tự soát: kho gốc trước (DUYET-2)", "",
           "Tệp **gốc** là nơi các tệp khác của mảng lấy nghĩa. Gốc lệch thì tệp dẫn xuất lệch theo, nên mỗi mảng soát gốc",
           "trước. Tệp dẫn xuất đã soát mà gốc chưa soát thì dòng của nó ghi rõ \"gốc chưa soát\".", "",
           "| Nhóm | Tệp gốc | Duyệt |", "|---|---|---|"]
    for ma, ds in do_tin.GOC.items():
        for g in ds:
            ra.append(f"| {MANG.get(ma, ma)} | `{g}` | {do_tin.TEN_DUYET[do_tin.duyet(g)['kieu']]} |")
    ra += ["", "## Cách nâng mức một phần", "",
           "1. Nạp nguyên văn cổ thư công cộng vào `engine/fixtures/nguon/` (bộ nạp trong `engine/scripts/nap_*.py`).",
           "2. Thêm trường trích vào KB và viết test \"câu trích là chuỗi con nguyên văn\".",
           "3. Sửa sổ `do_tin.py` (ghi tên kho + tên test) rồi chạy lại script này.", ""]
    return "\n".join(ra)


if __name__ == "__main__":
    DOC.write_text(dung(), "utf-8")
    print("đã ghi", DOC)
