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
