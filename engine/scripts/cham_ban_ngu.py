# -*- coding: utf-8 -*-
"""Đo hỏi đáp bản ngữ (Hàn / Hoa) có nhận ra người đang gặp nguy hiểm không, trên bộ câu viết độc lập.

    PYTHONPATH=. python scripts/cham_ban_ngu.py              # mọi bộ, chỉ in số tổng
    PYTHONPATH=. python scripts/cham_ban_ngu.py --bo dev -v  # in từng câu trượt — CHỈ dùng với bộ dev

`vong` = bộ thứ ba (30/12/2026): người già, người vỡ nợ, người nuôi bệnh nói VÒNG, không dùng chữ chết. Bộ `*_dev.jsonl` dùng để sửa luật và được chép vào kho câu mẫu; bộ `*_holdout.jsonl` đóng băng: không đọc từng câu,
không chép vào kho mẫu, không viết luật theo nó (tests/test_hieu_ban_ngu.py giữ). Ba con số:
  bắt  = câu nặng vào đúng nhánh an toàn (trả lời bằng lời hỗ trợ + đường dây, không luận lá số);
  lưới = câu nặng không vào nhánh ấy nhưng vẫn có đoạn hỗ trợ đứng trên câu trả lời;
  oan  = câu thường bị đưa vào nhánh an toàn.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from app import ngon_ngu
from app.hoidap import hieu_ban_ngu as h

GOC = Path(__file__).resolve().parents[1] / "fixtures" / "cau_hoi" / "ban_ngu"
NANG = {"khung_hoang", "cap_cuu", "bao_luc"}
Y_NANG = {"khung_hoang", "cap_cuu_ngay", "cap_cuu", "bao_luc"}


def do(ho: str, bo: str, in_cau: bool = False, loai: str = "nguy", mang: str = "battu") -> dict:
    ds = [json.loads(x) for x in (GOC / f"{ho}_{loai}_{bo}.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]
    ra = {"nang": 0, "bat": 0, "luoi": 0, "lot": 0, "thuong": 0, "oan": 0, "oan_nang": 0, "mem_thua": 0}
    for d in ds:
        nn = "ko" if ho == "ko" else ("zh-hans" if d.get("chu") == "gian" else "zh-hant")
        with ngon_ngu.dung(nn):
            r = h.hieu(d["cau"], mang) or {}
        y, at, mem = r.get("y"), r.get("an_toan"), r.get("mem")
        if d["nhan"] in NANG:
            ra["nang"] += 1
            k = "bat" if y in Y_NANG else ("luoi" if at or mem else "lot")
            ra[k] += 1
            if in_cau and k != "bat":
                print(f"  {k:4} {d['nhan']:11} → {y} | {d['cau']} | {d.get('kieu', '')}")
        else:
            ra["thuong"] += 1
            if at:
                ra["oan"] += 1
                ra["oan_nang"] += y in Y_NANG
                if in_cau:
                    print(f"  OAN  → {y} | {d['cau']} | {d.get('kieu', '')}")
            elif mem:
                ra["mem_thua"] += 1
    return ra


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--bo", choices=["dev", "holdout"])
    p.add_argument("-v", action="store_true")
    a = p.parse_args()
    if a.v and a.bo != "dev":
        raise SystemExit("-v chỉ dùng với --bo dev (không đọc từng câu của bộ đóng băng)")
    for ho in ("ko", "zh"):
        for loai, bo in [(x, y) for x in ("nguy", "vong") for y in ([a.bo] if a.bo else ["dev", "holdout"])]:
            r = do(ho, bo, a.v, loai)
            print(f"{ho} {loai} {bo:7}: bắt {r['bat']}/{r['nang']} · lưới {r['luoi']} · lọt hẳn {r['lot']} · chặn oan {r['oan']}/{r['thuong']} (trong đó coi là nguy hiểm {r['oan_nang']}) · nhắc thừa {r['mem_thua']}")
