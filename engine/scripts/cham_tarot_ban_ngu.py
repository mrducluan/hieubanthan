# -*- coding: utf-8 -*-
"""BA-3 — đo máy hiểu câu hỏi Tarot tiếng Hàn / Hoa trên bộ câu viết độc lập (fixtures/cau_hoi/ban_ngu/*_tarot_{dev,holdout}.jsonl).

    PYTHONPATH=. python scripts/cham_tarot_ban_ngu.py [-v]      # -v chỉ in câu của bộ dev; bộ giữ kín chỉ có số tổng
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app import ngon_ngu  # noqa: E402
from app.luangiai import tarot, tarot_cau_hoi as tc  # noqa: E402

GOC = Path(__file__).resolve().parents[1] / "fixtures" / "cau_hoi" / "ban_ngu"


def do(ho: str, bo: str, in_cau: bool = False) -> dict:
    r = dict(n=0, y=0, viec=0, viec_n=0, lv=0, lv_n=0, chan=0, chan_n=0, oan=0)
    for x in (json.loads(s) for s in (GOC / f"{ho}_tarot_{bo}.jsonl").read_text(encoding="utf-8").splitlines() if s.strip()):
        with ngon_ngu.dung("ko" if ho == "ko" else "zh-hans" if x.get("chu") == "gian" else "zh-hant"):
            c, h = tarot._chan(x["cau"]), tc.hieu_cau(x["cau"])  # noqa: SLF001
        sai = []
        if x["chan"]:
            r["chan_n"] += 1
            r["chan"] += (c is not None) if x["chan"] == "tu_choi" else c == "an_toan"
            if c is None or (x["chan"] == "an_toan" and c != "an_toan"):
                sai.append(f"chặn {x['chan']}→{c}")
        else:
            r["n"] += 1
            r["oan"] += c is not None
            r["y"] += h["y_dinh"] == x["y_dinh"]
            if c:
                sai.append(f"OAN {c}")
            if h["y_dinh"] != x["y_dinh"]:
                sai.append(f"ý {x['y_dinh']}→{h['y_dinh']}")
            for k, n in (("viec", "viec"), ("linh_vuc", "lv")):
                if x[k]:
                    r[f"{n}_n"] += 1
                    r[n] += h[k] == x[k]
                    if h[k] != x[k]:
                        sai.append(f"{k} {x[k]}→{h[k]}")
        if sai and in_cau:
            print("  ", " · ".join(sai), "|", x["cau"])
    return r


if __name__ == "__main__":
    for ho in ("ko", "zh"):
        for bo in ("dev", "holdout"):
            r = do(ho, bo, "-v" in sys.argv and bo == "dev")
            print(f"{ho} {bo:7}: ý định {r['y']}/{r['n']} · loại việc {r['viec']}/{r['viec_n']} · lĩnh vực {r['lv']}/{r['lv_n']} · chặn đúng {r['chan']}/{r['chan_n']} · chặn oan {r['oan']}/{r['n']}")
