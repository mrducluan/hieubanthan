# -*- coding: utf-8 -*-
"""BA-11 — tên thành phố bằng chữ Hàn / Hán cho ô nơi sinh của ba bản 한국어 · 繁體 · 简体 → `app/calc/data/dia_danh_ban_dia.json`.

Nguồn: cột tên khác của GeoNames `cities15000` (CC BY 4.0, https://www.geonames.org). Hai tệp nhận được:
  * `cities15000.txt` gốc của GeoNames, hoặc
  * `cities15000.json` trong gói PyPI `geonamescache` (cùng dữ liệu, dùng khi mạng không vào được geonames.org).
Tên nước ba tiếng: tệp JSON {mã: [Hàn, phồn, giản]} dựng bằng Intl của Node —
  node -e 'const m=JSON.parse(process.argv[1]),f=l=>new Intl.DisplayNames([l],{type:"region"});
  const a=["ko","zh-Hant-TW","zh-Hans-SG"].map(f);console.log(JSON.stringify(Object.fromEntries(m.map(x=>[x,a.map(d=>d.of(x))]))))' '["US",…]'

Chạy:  python scripts/nap_ten_ban_dia.py <cities15000.txt|.json> <ten_nuoc.json>
Đầu ra (không sửa tay): "tp": {geonameid: [tên Hàn, tên phồn thể, tên giản thể, "tên để tìm|…"]} · "nuoc": {mã: [Hàn, phồn, giản]}.
Tên hiện = tên có nhiều cách viết nhất sau khi bỏ hậu tố hành chính (서울 · 서울시 · 서울특별시 → 서울; 仁川廣域市 → 仁川)."""
from __future__ import annotations

import collections
import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))
from app.calc import dia_danh  # noqa: E402
from app.kb.gian_phon import GIAN, PHON  # noqa: E402

RA = GOC / "app" / "calc" / "data" / "dia_danh_ban_dia.json"
HAN_QUOC = re.compile(r"^[가-힣][가-힣 ·-]*$")
HAN_TU = re.compile(r"^[㐀-鿿][㐀-鿿·]*$")
VE_GIAN = {p: g for g, p in zip(GIAN, PHON)}
CO_GIAN, CO_PHON = set(GIAN), set(PHON)
# Tên quen ở Đài Loan khác tên phổ biến ở nơi khác (hai cách viết ngang nhau trong nguồn).
UU_TIEN_PHON = {2147714: "雪梨", 1735106: "檳城"}


def _chon(ten: list[str], bo: re.Pattern) -> str | None:
    """Tên có nhiều biến thể nhất sau khi bỏ hậu tố; ngang nhau thì giữ thứ tự nguồn."""
    dem = collections.Counter(bo.sub("", t) or t for t in ten)
    return max(dem, key=lambda t: dem[t]) if dem else None


def main(nguon: str, ten_nuoc: str) -> None:
    p = Path(nguon)
    if p.suffix == ".json":
        khac = {int(k): v["alternatenames"] for k, v in json.loads(p.read_text("utf-8")).items()}
    else:
        khac = {int(c[0]): c[3].split(",") for c in (x.split("\t") for x in p.read_text("utf-8").splitlines())}
    co = {t[0] for t in dia_danh.du_lieu()["tp"]}
    tp: dict[str, list] = {}
    for gid in sorted(co & set(khac)):
        han = [t.strip() for t in khac[gid] if HAN_QUOC.match(t.strip())]
        tu = [t.strip() for t in khac[gid] if HAN_TU.match(t.strip())]
        if not han and not tu:
            continue
        ko = _chon(han, dia_danh.HAU_TO_HAN)
        phon = UU_TIEN_PHON.get(gid) or _chon([dia_danh.chuan_chu_han(t) for t in tu], dia_danh.HAU_TO_HOA)
        # Bản giản thể: lấy đúng chữ nguồn khi nguồn có tên thuần giản; không thì đổi từng chữ.
        thuan = [dia_danh.HAU_TO_HOA.sub("", t) or t for t in tu if not set(t) & (CO_PHON - CO_GIAN)]
        gian = next((t for t in thuan if dia_danh.chuan_chu_han(t) == phon), None) or (
            "".join(VE_GIAN.get(c, c) for c in phon) if phon else None)
        tim = dict.fromkeys(dia_danh.chuan_ban_dia(t) for t in [*(x for x in (ko, phon) if x), *han, *tu])
        tp[str(gid)] = [ko, phon, gian, "|".join(tim)]
    nuoc = json.loads(Path(ten_nuoc).read_text("utf-8"))
    RA.write_text(json.dumps({"_nguon": "GeoNames (https://www.geonames.org), giấy phép CC BY 4.0 — tên khác của cities15000; tên nước theo CLDR. "
                                        "Dựng bằng scripts/nap_ten_ban_dia.py, không sửa tay.",
                              "nuoc": nuoc, "tp": tp}, ensure_ascii=False, separators=(",", ":")) + "\n", "utf-8")
    print(len(tp), "nơi;", sum(bool(v[0]) for v in tp.values()), "tên Hàn;", sum(bool(v[1]) for v in tp.values()), "tên chữ Hán")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
