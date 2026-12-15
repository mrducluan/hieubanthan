# -*- coding: utf-8 -*-
"""DUYET-2 — hai việc để chủ dự án KHÔNG phải đọc cả tệp KB mà vẫn duyệt có căn cứ:

  sua  — so tệp KB với một mốc git, MÁY đo từng câu đã sửa là "đổi nghĩa" hay "sửa chữ" (không hỏi agent: nhãn của agent
         lệch nhau). Đổi nghĩa = câu mới khác câu cũ từ `NGUONG_DOI` trở lên, hoặc đổi một từ lật chiều (không, ít, dễ…).
  mau  — rút mẫu câu cho chủ dự án đọc TRONG BÀI THẬT: mọi câu đổi nghĩa + mẫu ngẫu nhiên theo độ phơi (câu người dùng
         gặp nhiều thì dễ vào mẫu hơn), rồi chọn ít lá số nhất chứa các câu ấy và dựng trang HTML có tô câu mẫu.

    cd engine && PYTHONPATH=. python scripts/soat_kb.py sua tuvi_doi_song_kb.json --moc origin/main
    PYTHONPATH=. python scripts/soat_kb.py mau tuvi_doi_song_kb.json --bo tuvi --moc origin/main --ra /đường/dẫn.html
"""
from __future__ import annotations

import argparse
import html
import json
import random
import subprocess
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "scripts"))

import do_phoi_kb as dp  # noqa: E402

NGUONG_DOI = 0.45
# Từ lật chiều / đổi mức: thêm hay bớt một từ này là đổi nghĩa dù câu gần như giữ nguyên.
LAT = {"không", "chưa", "chẳng", "đừng", "ít", "nhiều", "dễ", "khó", "nhanh", "chậm", "nên", "tránh", "tốt", "kém", "hơn",
       "thuận", "hãm", "sáng", "luôn", "hiếm", "thường", "sớm", "muộn"}
TI_LE_MAU = 0.03


def _cu(tep: str, moc: str) -> dict:
    ra = subprocess.run(["git", "show", f"{moc}:engine/app/kb/data/{tep}"], capture_output=True, text=True, cwd=GOC)
    return json.loads(ra.stdout) if ra.returncode == 0 else {}


def do_doi(cu: str, moi: str) -> float:
    """0 = y hệt, 1 = khác hẳn: 1 − Jaccard trên tập âm tiết + cặp âm tiết liền nhau."""
    def tap(s):
        am = dp.am_tiet(s)
        return set(am) | {" ".join(am[i:i + 2]) for i in range(len(am) - 1)}
    a, b = tap(cu), tap(moi)
    return round(1 - len(a & b) / max(len(a | b), 1), 2)


def cac_sua(tep: str, moc: str) -> list[dict]:
    cu = dict(dp.chuoi_kb(_cu(tep, moc)))
    moi = dict(dp.chuoi_kb(json.loads((dp.DATA / tep).read_text("utf-8"))))
    ra = []
    for d, s in moi.items():
        c = cu.get(d)
        if c == s:
            continue
        if c is None:
            ra.append({"p": d, "cu": "", "moi": s, "do": 1.0, "loai": "moi", "lat": []})
            continue
        dd = do_doi(c, s)
        lat = sorted((set(dp.am_tiet(c)) ^ set(dp.am_tiet(s))) & LAT)
        ra.append({"p": d, "cu": c, "moi": s, "do": dd, "lat": lat,
                   "loai": "doi_nghia" if dd >= NGUONG_DOI or lat else "sua_chu"})
    ra += [{"p": d, "cu": c, "moi": "", "do": 1.0, "loai": "bo", "lat": []} for d, c in cu.items() if d not in moi]
    return sorted(ra, key=lambda x: (x["loai"] != "doi_nghia", -x["do"], x["p"]))


def do_phoi(bo: str, tep: str) -> dict[str, int]:
    p = dp.RA / f"{bo}__{tep}"
    return {k: v[0] for k, v in json.loads(p.read_text("utf-8"))["cau"].items()} if p.exists() else {}


def rut_mau(tep: str, bo: str, moc: str, hat: int) -> tuple[list[str], list[str]]:
    """→ (câu đổi nghĩa có hiện trong bài, mẫu ngẫu nhiên theo độ phơi)."""
    phoi = do_phoi(bo, tep)
    doi = [x["p"] for x in cac_sua(tep, moc) if x["loai"] in ("doi_nghia", "moi") and phoi.get(x["p"], 0) > 0]
    con = [d for d, n in phoi.items() if n > 0 and d not in doi]
    k = max(round(TI_LE_MAU * sum(1 for n in phoi.values() if n > 0)), 1)
    rnd = random.Random(hat)
    mau: list[str] = []
    while con and len(mau) < k:
        d = rnd.choices(con, weights=[phoi[x] for x in con])[0]
        mau.append(d)
        con.remove(d)
    return doi, mau


def _hop(bc):
    """(chương, hộp-hoặc-None, khoá, chuỗi) cho mọi chuỗi người đọc thấy ở phần thân bài."""
    for c in bc.get("chuong") or []:
        for k in ("tom_tat",):
            if c.get(k):
                yield c, None, k, c[k]
        for h in c.get("hop") or []:
            for k in ("tieu_de", "noi_dung", "huong_xu_ly"):
                if h.get(k):
                    yield c, h, k, h[k]


def dung_trang(tep: str, bo: str, moc: str, so_la: int, hat: int, ra: Path) -> dict:
    kb = dict(dp.chuoi_kb(json.loads((dp.DATA / tep).read_text("utf-8"))))
    doi, mau = rut_mau(tep, bo, moc, hat)
    can = {d: dp.cum_kb(kb[d]) for d in [*doi, *mau] if d in kb}
    la = dp.la_mau(so_la)
    bai, co = [], []
    for d, ti, gt in la:
        bc = dp.CHAY[bo](d, ti, gt)
        tim = {}
        for _c, _h, _k, s in _hop(bc):
            cs = dp.cum(dp.am_tiet(s))
            for duong, c in can.items():
                if c and len(c & cs) >= dp.NGUONG * len(c):
                    tim.setdefault(duong, s)
        bai.append(bc)
        co.append(tim)
    # chọn ít bài nhất phủ nhiều câu mẫu nhất (tham lam)
    con, chon = set(can), []
    while con:
        i = max(range(len(co)), key=lambda j: len(con & set(co[j])))
        duoc = con & set(co[i])
        if not duoc:
            break
        chon.append((i, duoc))
        con -= duoc
    sua = {x["p"]: x for x in cac_sua(tep, moc)}
    e = html.escape
    dong = ["<!doctype html><meta charset=utf-8><title>Mẫu đọc trong bài thật — " + e(tep) + "</title>",
            "<style>body{font:17px/1.65 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1c1c1c}"
            "h1{font-size:1.5rem}h2{margin-top:2.5rem;border-top:2px solid #ddd;padding-top:1rem}h3{margin:1.6rem 0 .3rem}"
            ".hop{border:1px solid #e3e3e3;border-radius:10px;padding:.7rem 1rem;margin:.6rem 0}.td{font-weight:600}"
            "mark{background:#fff1a8;padding:0 .15em}mark.doi{background:#ffd3b0}.nho{color:#666;font-size:.86rem}"
            ".cu{color:#8a4b00;font-size:.9rem;margin:.3rem 0 0}.muc{display:inline-block;font-size:.8rem;border:1px solid #bbb;"
            "border-radius:99px;padding:0 .6em;margin-left:.5em}li{margin:.3rem 0}</style>",
            f"<h1>Mẫu đọc trong bài thật — <code>{e(tep)}</code></h1>",
            f"<p>{len(chon)} bài Luận giải thật (lá số mẫu, ngày xem {dp.NGAY_XEM.isoformat()}), chứa {len(can) - len(con)} / "
            f"{len(can)} câu mẫu. <mark class=doi>Nền cam</mark> = câu vừa sửa mà máy đo là đổi nghĩa ({len(doi)} câu); "
            f"<mark>nền vàng</mark> = mẫu ngẫu nhiên theo độ phơi ({len(mau)} câu, {TI_LE_MAU:.0%} số câu có hiện). "
            "Chỉ in chương có câu mẫu; phần còn lại của bài lược đi.</p>"]
    for stt, (i, duoc) in enumerate(chon, 1):
        d, ti, gt = la[i]
        dong.append(f"<h2>Bài {stt} — sinh {d.isoformat()}, giờ thứ {ti}, {'nam' if gt == 'nam' else 'nữ'} "
                    f"<span class=nho>({len(duoc)} câu mẫu)</span></h2>")
        can_bai = {duong: can[duong] for duong in duoc}
        for c in bai[i].get("chuong") or []:
            co_mau = False

            def to(s0: str) -> str:
                nonlocal co_mau
                cs = dp.cum(dp.am_tiet(s0))
                trung = [duong for duong, cc in can_bai.items() if cc and len(cc & cs) >= dp.NGUONG * len(cc)]
                if not trung:
                    return e(s0)
                co_mau = True
                lop = "doi" if any(t in doi for t in trung) else ""
                chu = "".join(f"<div class=cu>Trước khi sửa: {e(sua[t]['cu'])}</div>" for t in trung if t in sua and sua[t]["cu"])
                return f"<mark class='{lop}'>{e(s0)}</mark>{chu}" + "".join(f"<div class=nho>{e(t)}</div>" for t in trung)

            khoi = [f"<p><em>{to(c['tom_tat'])}</em></p>"] if c.get("tom_tat") else []
            for h in c.get("hop") or []:
                than = [f"<div class=td>{to(h['tieu_de'])}</div>"] if h.get("tieu_de") else []
                if h.get("noi_dung"):
                    than.append(f"<div>{to(h['noi_dung'])}</div>")
                hx = h.get("huong_xu_ly") or ""
                if hx and hx not in (h.get("noi_dung") or ""):
                    than.append(f"<div class=nho>Việc nên làm: {to(hx)}</div>")
                khoi.append(f"<div class=hop>{''.join(than)}</div>")
            if co_mau:
                muc = f"<span class=muc>{e(str(c.get('muc_nhan') or c.get('muc') or ''))}</span>" if c.get("muc") else ""
                dong.append(f"<h3>{e(c.get('tieu_de', ''))}{muc}</h3>" + "".join(khoi))
    if con:
        dong.append(f"<h2>Câu mẫu không gặp trong {so_la} lá đầu</h2><ul>" +
                    "".join(f"<li>{e(kb[d])}<div class=nho>{e(d)}</div></li>" for d in sorted(con)) + "</ul>")
    ra.parent.mkdir(parents=True, exist_ok=True)
    ra.write_text("\n".join(dong), "utf-8")
    return {"so_bai": len(chon), "doi_nghia": doi, "mau": mau, "khong_gap": sorted(con)}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("lenh", choices=("sua", "mau"))
    ap.add_argument("tep")
    ap.add_argument("--moc", default="origin/main")
    ap.add_argument("--bo", default="tuvi")
    ap.add_argument("--so-la", type=int, default=200)
    ap.add_argument("--hat", type=int, default=20261215)
    ap.add_argument("--ra", type=Path)
    a = ap.parse_args()
    if a.lenh == "sua":
        print(json.dumps(cac_sua(a.tep, a.moc), ensure_ascii=False, indent=1))
    else:
        kq = dung_trang(a.tep, a.bo, a.moc, a.so_la, a.hat, a.ra)
        print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in kq.items()}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
