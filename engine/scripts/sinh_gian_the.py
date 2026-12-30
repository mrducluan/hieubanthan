# -*- coding: utf-8 -*-
"""ZH-3 — sinh bản GIẢN THỂ (kho lời + giao diện web) từ bản phồn thể. Một nguồn: sửa câu ở bản phồn thể rồi chạy lại.

    cd engine && PYTHONPATH=. python scripts/sinh_gian_the.py          # ghi
    cd engine && PYTHONPATH=. python scripts/sinh_gian_the.py --kiem   # chỉ so, lệch thì thoát 1 (tests/test_gian_the.py cũng khoá)

Bảng `fixtures/gian_the.json`: `cum` (cụm khác cách dùng, dài thay trước) rồi `chu_tu` → `chu_den` (từng chữ) rồi `sau` (sửa trên câu đã giản thể). Muốn đổi cách nói ở RIÊNG bản giản thể:
thêm một dòng `cum` đủ dài để chỉ khớp câu ấy. KHÔNG sửa tay tệp sinh ra.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[2]
BANG = json.loads((GOC / "engine/fixtures/gian_the.json").read_text(encoding="utf-8"))
KHO = GOC / "engine/app/kb/data/ban_gon"
PHU = GOC / "engine/app/kb/data"                      # UI-6: bản phủ KB đầy đủ (bài luận, lịch, hỏi đáp)
WEB = GOC / "web"
_CUM = sorted(BANG["cum"], key=len, reverse=True)
_GIU = frozenset(BANG.get("giu_nguyen", []))

_RE = re.compile("|".join(map(re.escape, _CUM)))
_SAU = re.compile("|".join(map(re.escape, sorted(BANG["sau"], key=len, reverse=True))))
_CHU = str.maketrans(BANG["chu_tu"], BANG["chu_den"])
# Câu cổ thư: 乾 gần như luôn là quẻ Càn (giản thể vẫn viết 乾) — không đổi thành 干 (khô).
_CHU_CO = {**_CHU, **{ord(c): c for c in _GIU}}
_KY_THUAT = {"slug", "nguon", "ma", "ma_mau", "source_id", "school_id"}
# Người đọc chính của bản này: Malaysia, Singapore, người Hoa hải ngoại → nơi sinh xếp theo thứ tự ấy.
_NOI = ["my-kuala_lumpur", "sg-singapore", "cn-shanghai", "hk-hong_kong", "mo-macau", "tw-taipei"]
# (tệp / thư mục phồn thể, tệp / thư mục giản thể)
_WEB = [("app/zh-hant", "app/zh-hans"), ("lib/ban/zh-hant.ts", "lib/ban/zh-hans.ts"), ("lib/zh/goc.ts", "lib/zh-hans/goc.ts"),
        ("lib/zh/engine.ts", "lib/zh-hans/engine.ts"), ("app/sitemap-zh-hant.xml/route.ts", "app/sitemap-zh-hans.xml/route.ts")]
_MA = [("zh-hant", "zh-hans"), ("zh-Hant", "zh-Hans"), ("zh_TW", "zh_SG"), ("ZH_HANT", "ZH_HANS"), ("ZhHant", "ZhHans"), ("@/lib/ban/zh-hant", "@/lib/ban/zh-hans"),
       ("lich-zh-hant", "lich-zh-hans"), ("km-zh-hant", "km-zh-hans"), ("ct-zh-hant", "ct-zh-hans"), ("ns-zh-hant", "ns-zh-hans"), ("Asia/Taipei", "Asia/Singapore"), ("gn-1668341", "gn-1735161"), ("ten: \"台北\"", "ten: \"吉隆坡\""), ("@/lib/zh/goc", "@/lib/zh-hans/goc"), ("@/lib/zh/engine", "@/lib/zh-hans/engine"), ('dang="zh"', 'dang="hans"'), ('ma: "zh"', 'ma: "hans"'), ("phồn thể", "giản thể"),
       ("PingFang TC", "PingFang SC"), ("Noto Sans TC", "Noto Sans SC"), ("Microsoft JhengHei", "Microsoft YaHei"), ("Heiti TC", "Heiti SC"),
       ("Noto Serif TC", "Noto Serif SC"), ("Songti TC", "Songti SC"), ("Source Han Serif TC", "Source Han Serif SC")]


def doi(s: str) -> str:
    if s in _GIU:          # cả chuỗi là một chữ có hai cách đổi (乾 = quẻ Càn giữ nguyên; 乾 = khô mới thành 干)
        return s
    ra, i = [], 0
    for m in _RE.finditer(s):          # vế phải của `cum` là chữ cuối cùng, không đổi lần nữa (名著 giữ 著)
        ra += [s[i:m.start()].translate(_CHU), BANG["cum"][m[0]]]
        i = m.end()
    return _SAU.sub(lambda m: BANG["sau"][m[0]], "".join(ra) + s[i:].translate(_CHU))


def doi_nguyen_van(s: str) -> str:
    """Câu cổ thư: chỉ đổi lối viết từng chữ, không đổi từ."""
    return s.translate(_CHU_CO)


def _json(x, khoa: str = "", ky_thuat: frozenset[str] | set[str] = _KY_THUAT):
    if isinstance(x, dict):
        return {k: _json(v, k, ky_thuat) for k, v in x.items()}
    if isinstance(x, list):
        return [_json(v, khoa, ky_thuat) for v in x]
    if not isinstance(x, str) or khoa in ky_thuat:
        return x
    return doi_nguyen_van(x) if khoa == "han" else doi(x)


def _chuoi(x):
    if isinstance(x, dict):
        for k, v in x.items():
            if k != "noi_lai" and not k.startswith("_"):
                yield from _chuoi(v)
    elif isinstance(x, list):
        for v in x:
            yield from _chuoi(v)
    elif isinstance(x, str):
        yield x


def _noi_lai(cap: list[list[str]], loi: list[str]) -> list[list[str]]:
    """Câu nói lại theo tuổi: `sau` đổi theo cả câu, nên đổi riêng mảnh câu có thể lệch bản đã đổi trong câu gốc → đổi nguyên câu gốc
    trước / sau khi nói lại, rồi lấy đúng các vế khác nhau."""
    ra: dict[str, str] = {}
    for cu, moi in cap:
        for s in loi:
            if cu not in s:
                continue
            a, b = doi(s), doi(s.replace(cu, moi))
            d = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            c = next((i for i, (x, y) in enumerate(zip(a[d:][::-1], b[d:][::-1])) if x != y), min(len(a), len(b)) - d)
            while d and a[d - 1] not in "。，；！？":
                d -= 1
            while c and a[len(a) - c] not in "。，；！？":
                c -= 1
            ra[a[d:len(a) - c]] = b[d:len(b) - c]
    return [[x, ra[x]] for x in sorted(ra, key=lambda x: (-len(x), x))]


def _kiem(k: dict) -> dict:
    return {"_ghi_chu": "SINH TỰ ĐỘNG (scripts/sinh_gian_the.py). Bộ kiểm chữ của bản giản thể: `gian` = chữ phồn thể không được còn; `luc_dia` = từ chỉ quen ở Đài Loan.",
            "gian": BANG["cam_phon"], "cam": sorted({doi(x) for x in k["cam"]}), "luc_dia": BANG["tu_dai_loan"], "giong_may": [doi(x) for x in k["giong_may"]]}


def sinh() -> dict[Path, str]:
    ra: dict[Path, str] = {}
    loi = [s for p in sorted((KHO / "zh-hant").glob("*.json")) if p.name != "_kiem.json" for s in _chuoi(json.loads(p.read_text(encoding="utf-8")))]
    for p in sorted((KHO / "zh-hant").glob("*.json")):
        d = json.loads(p.read_text(encoding="utf-8"))
        if p.name == "_kiem.json":
            m = _kiem(d)
        else:
            m = _json(d)
            m["_ghi_chu"] = "SINH TỰ ĐỘNG từ ban_gon/zh-hant bằng scripts/sinh_gian_the.py — không sửa tay."
            if p.name == "chung.json":
                m["noi_lai"] = {k: _noi_lai(v, loi) for k, v in d["noi_lai"].items()}
                m["noi_sinh"].sort(key=lambda n: _NOI.index(n["ma"]) if n["ma"] in _NOI else len(_NOI))
                for k in ("nguoi_lon", "viec_lam"):
                    m[k] = list(dict.fromkeys(m[k] + [doi_nguyen_van(x) for x in d[k]]))   # lời có chỗ giữ từ gốc (主管)
        ra[KHO / "zh-hans" / p.name] = json.dumps(m, ensure_ascii=False, indent=1) + "\n"
    for p in sorted((PHU / "zh-hant").rglob("*.json")):
        m = _json(json.loads(p.read_text(encoding="utf-8")), ky_thuat=_KY_THUAT - {"nguon"})        # ở bản phủ, `nguon` là câu người đọc thấy
        ra[PHU / "zh-hans" / p.relative_to(PHU / "zh-hant")] = json.dumps(m, ensure_ascii=False, indent=1) + "\n"
    for t in ("zh-hant", "lich-zh-hant", "km-zh-hant", "ct-zh-hant", "ns-zh-hant", "cs-zh-hant"):
        p = WEB / "lib/ban/phu" / f"{t}.json"
        ra[p.with_name(t.replace("hant", "hans") + ".json")] = json.dumps(_json(json.loads(p.read_text(encoding="utf-8"))), ensure_ascii=False, indent=1) + "\n"
    for a, b in _WEB:
        g = WEB / a
        for p in ([g] if g.is_file() else sorted(x for x in g.rglob("*") if x.is_file())):
            s = p.read_text(encoding="utf-8")
            for x, y in _MA:
                s = s.replace(x, y)
            dau = "/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */\n"
            ra[WEB / b / p.relative_to(g) if g.is_dir() else WEB / b] = ('"use client";\n' + dau + doi(s).removeprefix('"use client";\n')) if s.startswith('"use client"') else dau + doi(s)
    return ra


def lech() -> list[str]:
    ds = sinh()
    co = {p for d in (KHO / "zh-hans", PHU / "zh-hans", WEB / "app/zh-hans", WEB / "lib/zh-hans") for p in d.rglob("*") if p.is_file()}
    sai = [p for p, s in ds.items() if not p.is_file() or p.read_text(encoding="utf-8") != s] + sorted(co - set(ds))
    return [p.relative_to(GOC).as_posix() for p in sai]


if __name__ == "__main__":
    if "--kiem" in sys.argv:
        x = lech()
        print("\n".join(x) or "khớp")
        sys.exit(bool(x))
    for p, s in sinh().items():
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(s, encoding="utf-8")
    print(len(sinh()), "tệp;", "thừa:", lech())
