# -*- coding: utf-8 -*-
"""NS-VN — dựng `app/calc/data/huyen_vn.json` (quận / huyện / thị xã → tỉnh, chỉ để TÌM nơi sinh).

    python scripts/nap_huyen_vn.py <hanhchinhvn/dist/quan_huyen.json> <sub-vn/json_data/districts.json>

Hai gói dữ liệu hành chính mở (MIT, số liệu Tổng cục Thống kê): `hanhchinhvn` 1.6.0 (danh mục 2021) và `sub-vn` 0.0.2 (danh mục 10/2019, còn các
đơn vị đã nhập sau đó như Quận 2, Quận 9). Lấy HỢP hai danh mục vì người dùng khai theo giấy tờ lúc sinh; mã đơn vị trùng nhau mà khác tỉnh thì
dừng. Chỉ chạy lúc dựng dữ liệu, engine không phụ thuộc hai gói này.
"""
import json
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(GOC))
from app.calc import dia_ly  # noqa: E402

LOAI = ("Thành phố ", "Thị xã ", "Quận ", "Huyện ")


def _tinh(ten: str) -> str:
    ten = ten.replace("Thành phố ", "").replace("Tỉnh ", "").strip()
    ma = {dia_ly._chuan(t["ten"]).removeprefix("tp "): t["ma"] for t in dia_ly.danh_sach()}
    return ma[dia_ly._chuan(ten)]


def chinh(tep_a: str, tep_b: str) -> None:
    a = json.loads(Path(tep_a).read_text(encoding="utf-8"))
    b = json.loads(Path(tep_b).read_text(encoding="utf-8"))
    don_vi: dict[str, set[tuple[str, str]]] = {}
    for ma, x in a.items():
        don_vi.setdefault(ma, set()).add((_tinh(x["path_with_type"].rsplit(", ", 1)[1]), x["name_with_type"]))
    for x in b:
        don_vi.setdefault(x["code"], set()).add((_tinh(x["province_name"]), x["name"]))
    ra: dict[str, list[str]] = {t["ma"]: [] for t in dia_ly.danh_sach()}
    for ma, ds in sorted(don_vi.items()):
        assert len({t for t, _ in ds}) == 1, (ma, ds)
        for tinh, ten in sorted(ds):
            loai = next((x for x in LOAI if ten.lower().startswith(x.lower())), None)
            assert loai, ten
            # "Quận 7" giữ chữ Quận (tên là số); còn lại chỉ giữ tên.
            gon = ten if ten[len(loai):].isdigit() else ten[len(loai):]
            gon = " ".join(gon.replace("'", "’").split())
            if dia_ly._chuan(gon) not in {dia_ly._chuan(y) for y in ra[tinh]}:
                ra[tinh].append(gon)
    dich = GOC / "app" / "calc" / "data" / "huyen_vn.json"
    dich.write_text(json.dumps({"_nguon": "hanhchinhvn 1.6.0 + sub-vn 0.0.2 (MIT), dựng bằng scripts/nap_huyen_vn.py", "huyen": ra},
                               ensure_ascii=False, indent=0).replace("\n\"", "\"").replace(",\"", ", \"") + "\n", encoding="utf-8")
    print(len(don_vi), sum(map(len, ra.values())), dich.stat().st_size)


if __name__ == "__main__":
    chinh(*sys.argv[1:3])
