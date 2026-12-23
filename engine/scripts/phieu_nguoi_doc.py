# -*- coding: utf-8 -*-
"""Ý 5 (2026-12-23) — phiếu cho NGƯỜI RÀNH NGHỀ đọc: 25 hộp Tử vi + 25 hộp Bát tự mà nhiều người đọc gặp nhất.

Máy soát được luật, giọng văn, câu sách; không tự biết lời có đúng nghề không. Phiếu chọn theo độ phơi thật (số người trong bộ
mẫu nhận hộp ấy ở bài Luận giải), mỗi hộp kèm căn cứ, để một người đọc trong khoảng một giờ cũng chạm được phần nhiều người gặp.

    cd engine && PYTHONPATH=. python scripts/phieu_nguoi_doc.py        → docs/phieu/50-hop-cho-nguoi-ranh-nghe.md
"""
from __future__ import annotations

import collections
import datetime as dt
import random
import re
from pathlib import Path

RA = Path(__file__).resolve().parents[2] / "docs" / "phieu" / "50-hop-cho-nguoi-ranh-nghe.md"
XEM = dt.date(2026, 12, 23)
SO_NGUOI, MOI_MANG = 160, 25
TEN = {"tuvi": "Tử vi (Nam phái)", "battu": "Bát tự (Tử Bình)"}


def _khuon(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"\b(19|20)\d\d\b", "NĂM", s)).strip()


def dem() -> dict[str, list[dict]]:
    """Mỗi mảng: hộp (theo mã + lời, năm thay bằng NĂM) → số người nhận, một ví dụ kèm căn cứ. Người 25–59 tuổi."""
    from app.luangiai import toan_bo  # noqa: PLC0415
    rd = random.Random(20261223)
    gom: dict[str, dict] = {"tuvi": {}, "battu": {}}
    for _ in range(SO_NGUOI):
        d = dt.date(1967, 1, 1) + dt.timedelta(days=rd.randrange(365 * 34))
        ti, gt = rd.randrange(12), rd.choice(["nam", "nu"])
        for m, bc in (("tuvi", toan_bo.tuvi({"ngay": d, "ti": ti, "gioi_tinh": gt}, ngay_xem=XEM)),
                      ("battu", toan_bo.battu({"lich": dt.datetime(d.year, d.month, d.day, 2 * ti, 30), "gioi_tinh": gt}, ngay_xem=XEM))):
            da = set()
            for c in bc["chuong"]:
                for h in c.get("hop") or []:
                    if not h.get("can_cu") or not h.get("noi_dung"):
                        continue
                    k = (h["ma_mau"], _khuon(h["tieu_de"]), _khuon(h["noi_dung"]))
                    if k in da:
                        continue
                    da.add(k)
                    o = gom[m].setdefault(k, {"n": 0, "chuong": c["tieu_de"], "hop": h})
                    o["n"] += 1
    return {m: sorted(g.values(), key=lambda x: (-x["n"], x["hop"]["ma_mau"])) for m, g in gom.items()}


def chon(ds: list[dict]) -> list[dict]:
    """Phơi nhiều nhất, tối đa 4 hộp một chương để phiếu chạm nhiều mảng đời; mỗi mã một hộp."""
    dem_ch, ma, ra = collections.Counter(), set(), []
    for x in ds:
        if len(ra) == MOI_MANG:
            break
        if dem_ch[x["chuong"]] < 4 and x["hop"]["ma_mau"] not in ma:
            dem_ch[x["chuong"]] += 1
            ma.add(x["hop"]["ma_mau"])
            ra.append(x)
    return ra


def viet(ds: dict[str, list[dict]]) -> str:
    ra = ["# Phiếu đọc 50 hộp cho người rành nghề", "",
          f"Dựng bằng `engine/scripts/phieu_nguoi_doc.py`: {SO_NGUOI} người mẫu 25–59 tuổi, chọn hộp nhiều người nhận nhất (tối đa bốn hộp một chương).",
          "", "**Cách đọc:** với mỗi hộp, xem căn cứ rồi trả lời một câu: *lá số có dấu hiệu ấy thì nói như vậy có đúng nghề không?* Đánh một ô; chọn",
          "\"Sai\" hay \"Đúng nhưng thiếu\" thì viết một câu vì sao, ghi tên sách nếu nhớ. Không cần sửa câu chữ.", "",
          "Hộp nào người rành nghề đánh \"Đúng\" vẫn chưa phải \"đã thẩm định\": muốn ghi thẩm định thì người ấy đứng tên ở sổ `tham_dinh.json`.", "",
          "Người đọc: ……………………  Ngày: ……………  Theo phái: ……………………", ""]
    i = 0
    for m, ten in TEN.items():
        ra += [f"## {ten}", ""]
        for x in ds[m]:
            i, h = i + 1, x["hop"]
            ra += [f"### {i}. {h['tieu_de']}", "", f"*{x['chuong']} · {round(100 * x['n'] / SO_NGUOI)} % người mẫu nhận hộp này · `{h['ma_mau']}`*", "", h["noi_dung"], ""]
            if h.get("huong_xu_ly"):
                ra += [f"Việc nên làm: {h['huong_xu_ly']}", ""]
            ra += ["Căn cứ: " + " · ".join(str(c) for c in h["can_cu"][:4]), "", "☐ Đúng  ☐ Đúng nhưng thiếu  ☐ Sai  ☐ Không rõ — vì sao: ……………………", ""]
    return "\n".join(ra)


if __name__ == "__main__":
    d = dem()
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(viet({m: chon(v) for m, v in d.items()}) + "\n", "utf-8")
    print("đã ghi", RA)
