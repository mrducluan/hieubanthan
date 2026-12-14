# -*- coding: utf-8 -*-
"""ĐO-3 — Bộ đề mệnh mẫu Bát tự: lấy tứ trụ ví dụ trong cổ thư (kho nguồn `fixtures/nguon/`) kèm điều SÁCH nói về
mệnh đó (thân mạnh / yếu, cách cục, tòng / hoá), rồi cho engine chấm cùng tứ trụ và so. Sách là đề, engine là bài làm.

Dùng:
  cd engine && PYTHONPATH=. .venv/bin/python scripts/de_menh_mau_bat_tu.py          # dựng bộ đề + báo cáo
  cd engine && PYTHONPATH=. .venv/bin/python scripts/de_menh_mau_bat_tu.py --kiem   # chỉ so, không ghi tệp

Ra:
  fixtures/golden/battu_menh_sach.json  — bộ đề (dựng lại tất định từ kho nguồn; test so khớp)
  docs/DE-MENH-MAU-BAT-TU.md            — tỉ lệ engine khớp sách + danh sách mệnh lệch để rà

Cách lấy (máy làm, không chấm tay — mọi nhãn mang `can_doi_chieu: true` tới khi người đọc chữ Hán duyệt):
1. Tìm 4 cặp can chi liền nhau. Giữ khi trụ tháng đúng phép Ngũ Hổ độn theo can năm, trụ giờ đúng Ngũ Thử độn theo
   can ngày (sách có trụ tháng lệch phép độn — vd nhiều mệnh Uyên Hải Tử Bình — bị bỏ, không đoán sửa), bốn trụ không phải dãy liên tiếp (dãy đại vận). Tứ trụ phải đứng riêng: ngay sau không còn can chi nào,
   trừ Trích Thiên Tủy Xiển Vi (sách in tứ trụ rồi tới dãy đại vận bắt đầu cạnh trụ tháng — chấp nhận đúng mẫu ấy).
2. Nhãn sách:
   - `than` (vượng / nhược): cụm chữ nói sức nhật chủ (bảng `CUM_VUONG`, `CUM_NHUOC`) trong lời bình ngay sau tứ trụ,
     tới tứ trụ kế tiếp (tối đa `CUA_SO` chữ); bỏ cụm có chữ phủ định / ước đoán đứng trước (不, 非, 未, 似, 若…);
     gặp cả hai phía → không gắn nhãn.
   - `cach` (Tử Bình Chân Thuyên): thiên chứa mệnh — "论正官" → Chính Quan… (`THIEN_CACH`). Chỉ các thiên luận
     một cách; thiên luận chung (dụng thần, hành vận…) không gắn.
   - `ngoai` (Xiển Vi): thiên 从象 / 假从 → tòng, 化象 / 假化 → hoá.
3. Engine chấm tứ trụ bằng chính hàm CALC (thang điểm `battu.THANG_DIEM`, `cach_cuc_tbct`, `battu_ngoai_cach`) — không
   cần ngày sinh. So: vượng ↔ vượng, nhược ↔ nhược ("trung hoà" của engine tính là lệch một nấc, đếm riêng).
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import re
import sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[1]
if str(ENGINE) not in sys.path:
    sys.path.insert(0, str(ENGINE))

from app.calc import battu, battu_ngoai_cach  # noqa: E402

NGUON = ENGINE / "fixtures" / "nguon"
RA = ENGINE / "fixtures" / "golden" / "battu_menh_sach.json"
DOC = ENGINE.parent / "docs" / "DE-MENH-MAU-BAT-TU.md"

CAN_H = "甲乙丙丁戊己庚辛壬癸"
CHI_H = "子丑寅卯辰巳午未申酉戌亥"
CAN_V = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]
CHI_V = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]
GZ = f"[{CAN_H}][{CHI_H}]"
_CACH = "[、，,\\s　]?"
MAU_TRU = re.compile(f"(?=({GZ}){_CACH}({GZ}){_CACH}({GZ}){_CACH}({GZ}))")
MAU_GZ_SAU = re.compile(f"{_CACH}({GZ})")

SACH = {   # tệp nguồn → (tên ngắn, có dãy đại vận in ngay sau tứ trụ)
    "tu_binh_chan_thuyen": ("Tử Bình Chân Thuyên", False),
    "trich_thien_tuy_xien_vi": ("Trích Thiên Tủy Xiển Vi", True),
    "than_phong_thong_khao": ("Thần Phong Thông Khảo", False),
    "tam_menh_thong_hoi_du_bo": ("Tam Mệnh Thông Hội", False),
}
CUA_SO = 160   # số chữ lời bình tối đa sau tứ trụ được đọc để gắn nhãn
CUM_VUONG = ("身旺", "身强", "身強", "日主旺", "日元旺", "日主太旺", "身太旺", "日主过旺", "日主過旺", "日主健旺",
             "日元健旺", "身主旺", "日主强", "日主強", "日元强", "日元強")
CUM_NHUOC = ("身弱", "身衰", "日主衰", "日元衰", "日主弱", "日元弱", "日主孤", "身轻", "身輕", "日主休囚", "日主无根",
             "日主無根", "身太弱", "日元孤弱", "日主虚弱", "日主虛弱", "日元虚弱", "日元虛弱", "日主太弱")
PHU_DINH = "不非未似若恐疑虽雖"
# cụm đứng sau những chữ này là nói về VẬN / NĂM ("运行南方身旺") hoặc điều kiện ("喜身旺") — không phải mệnh gốc
NGU_CANH_BO = "運运行歲岁年喜宜要須须待怕忌"
# cụm đứng ngay trước những chữ này là nói về vận ("身衰运"), đổi thế ("身弱中变旺") hay câu chung ("…者")
SAU_BO = "運运變变者之"
TAM_PHU_DINH = 6   # nhìn lùi 6 chữ tìm phủ định / ước đoán ("似乎杀重身轻", "不知…")
THIEN_CACH = {   # Tử Bình Chân Thuyên: thiên → nhóm cách (so với mã của engine)
    "论正官": "chinh_quan", "论财": "tai", "论印绶": "an", "论食神": "thuc_than", "论偏官": "that_sat",
    "论伤官": "thuong_quan", "论阳刃": "duong_nhan", "论建禄月劫": "loc_kiep", "论杂格": "ngoai",
}
NHOM_CACH = {"chinh_tai": "tai", "thien_tai": "tai", "chinh_an": "an", "thien_an": "an", "kien_loc": "loc_kiep",
             "nguyet_kiep": "loc_kiep"}
THIEN_NGOAI = {"从象": "tong", "假从": "tong", "化象": "hoa", "假化": "hoa"}


def chuan_van(van: str) -> str:
    """Bỏ xuống dòng (bản gõ ngắt dòng giữa cặp can chi). `trich` là chuỗi con của văn bản đã chuẩn này."""
    return van.replace("\r", "").replace("\n", "")


def _so60(gz: str) -> int:
    c, z = CAN_H.index(gz[0]), CHI_H.index(gz[1])
    return next(i for i in range(60) if i % 10 == c and i % 12 == z)


def hop_le(tru: tuple[str, ...]) -> bool:
    """Trụ tháng theo Ngũ Hổ độn (can năm), trụ giờ theo Ngũ Thử độn (can ngày), không phải dãy liên tiếp."""
    yn, (mn, mc), dn, (hn, hc) = (CAN_H.index(tru[0][0]), (CAN_H.index(tru[1][0]), CHI_H.index(tru[1][1])),
                                  CAN_H.index(tru[2][0]), (CAN_H.index(tru[3][0]), CHI_H.index(tru[3][1])))
    if mn != ((yn % 5) * 2 + 2 + (mc - 2) % 12) % 10 or hn != ((dn % 5) * 2 + hc) % 10:
        return False
    so = [_so60(t) for t in tru]
    buoc = {(so[i + 1] - so[i]) % 60 for i in range(3)}
    return not (len(buoc) == 1 and buoc & {1, 59})


def _nhan_than(loi: str) -> tuple[str | None, list[str]]:
    gap = []
    for nhom, cum in (("vuong", CUM_VUONG), ("nhuoc", CUM_NHUOC)):
        for c in cum:
            for m in re.finditer(re.escape(c), loi):
                truoc = loi[max(0, m.start() - TAM_PHU_DINH):m.start()]
                xa = loi[max(0, m.start() - 4):m.start()]
                sau = loi[m.end():m.end() + 2]
                if (not any(ch in PHU_DINH for ch in truoc) and not any(ch in NGU_CANH_BO for ch in xa)
                        and not any(ch in SAU_BO for ch in sau)):
                    gap.append((m.start(), nhom, c))
    nhom = {g[1] for g in gap}
    return (nhom.pop() if len(nhom) == 1 else None), [g[2] for g in sorted(gap)]


def trich_sach(ma: str) -> list[dict]:
    ten, co_van = SACH[ma]
    d = json.loads((NGUON / f"{ma}.json").read_text("utf-8"))
    ra, thay = [], set()
    for thien in d["thien"]:
        van = thien["van"]
        if not isinstance(van, str):
            continue
        van = chuan_van(van)
        vt = [(m.start(), m.groups()) for m in MAU_TRU.finditer(van)]
        for k, (dau, tru) in enumerate(vt):
            if not hop_le(tru):
                continue
            # cuối tứ trụ trong văn bản
            m = re.compile(_CACH.join(f"({t})" for t in tru)).match(van, dau)
            cuoi = m.end()
            sau = MAU_GZ_SAU.match(van, cuoi)
            if sau:
                if not co_van:
                    continue
                if (_so60(sau.group(1)) - _so60(tru[1])) % 60 not in (1, 59):   # đại vận bắt đầu cạnh trụ tháng
                    continue
            if dau >= 2 and re.fullmatch(GZ, van[dau - 2:dau]):                # tứ trụ nằm giữa dãy can chi dài hơn
                continue
            khoa = "".join(tru)
            if khoa in thay:
                continue
            thay.add(khoa)
            ke = next((p for p, t in vt if p >= cuoi + 2 and hop_le(t)), len(van))
            loi = van[cuoi:min(ke, cuoi + CUA_SO)]
            # bỏ dãy đại vận ra khỏi lời bình khi đọc nhãn
            loi_doc = re.sub(f"^(?:{_CACH}{GZ})+", "", loi)
            than, cum = _nhan_than(loi_doc)
            nhan = {}
            if than:
                nhan["than"] = {"gia_tri": than, "cum": cum}
            ten_thien = thien.get("ten", "")
            if ma == "tu_binh_chan_thuyen":
                c = next((v for t, v in THIEN_CACH.items() if ten_thien == t or ten_thien == t + "取运"), None)
                if c:
                    nhan["cach"] = {"gia_tri": c, "thien": ten_thien}
            if ma == "trich_thien_tuy_xien_vi":
                n = next((v for t, v in THIEN_NGOAI.items() if ten_thien.endswith(t)), None)
                if n:
                    nhan["ngoai"] = {"gia_tri": n, "thien": ten_thien}
            ra.append({"id": f"{ma}:{len(ra) + 1:03d}", "sach": ten, "tep": f"{ma}.json", "thien": ten_thien,
                       "tru": list(tru), "trich": van[dau:min(ke, cuoi + CUA_SO)], "nhan": nhan,
                       "can_doi_chieu": True})
    return ra


def dung_bo_de() -> dict:
    menh = [x for ma in SACH for x in trich_sach(ma)]
    return {"_nguon": "ĐO-3: tứ trụ ví dụ trong cổ thư Bát tự + điều sách nói về mệnh đó, lấy bằng máy từ kho nguồn "
                      "(engine/scripts/de_menh_mau_bat_tu.py). Nhãn chưa qua người đọc chữ Hán duyệt.",
            "can_doi_chieu": True, "so_menh": len(menh), "menh": menh}


def tru_viet(tru: list[str]) -> list[dict]:
    return [{"can": CAN_V[CAN_H.index(t[0])], "chi": CHI_V[CHI_H.index(t[1])]} for t in tru]


def engine_cham(tru: list[str]) -> dict:
    """Chấm tứ trụ bằng hàm CALC hiện có (không cần ngày sinh)."""
    t = tru_viet(tru)
    tang = [battu.TANG_CAN[x["chi"]] for x in t]
    nh = battu._nh_can(t[2]["can"])
    diem = battu._ngu_hanh(t, tang)["diem"]
    than = battu._than(nh, diem, t[1]["chi"])
    cc = battu.cach_cuc_tbct({"nhat_chu": {"can": t[2]["can"]}, "tru": t})
    nc = battu_ngoai_cach.nhan_dien(t)
    return {"than": {"vượng": "vuong", "nhược": "nhuoc", "trung hoà": "trung_hoa"}[than["ket_luan"]],
            "ti_le": than["ti_le"], "cach": NHOM_CACH.get(cc["ma"], cc["ma"]), "ma_cach": cc["ma"],
            "ngoai": (None if not nc else "hoa" if nc["ma"] == "hoa_khi" else "tong"), "ma_ngoai": nc["ma"] if nc else None}


def so_sanh(bo: dict) -> dict:
    kq = {"than": collections.Counter(), "cach": collections.Counter(), "ngoai": collections.Counter()}
    lech = []
    for m in bo["menh"]:
        e = engine_cham(m["tru"])
        n = m["nhan"]
        if "than" in n:
            s = n["than"]["gia_tri"]
            k = "khop" if e["than"] == s else "trung_hoa" if e["than"] == "trung_hoa" else "nguoc"
            kq["than"][k] += 1
            if k != "khop":
                lech.append({"menh": m, "loai": "than", "sach": s, "engine": e["than"], "ti_le": e["ti_le"]})
        if "cach" in n:
            s = n["cach"]["gia_tri"]
            ok = (e["ngoai"] is not None) if s == "ngoai" else e["cach"] == s
            kq["cach"]["khop" if ok else "lech"] += 1
            if not ok:
                lech.append({"menh": m, "loai": "cach", "sach": s, "engine": e["ma_ngoai"] if s == "ngoai" else e["ma_cach"]})
        if "ngoai" in n:
            s = n["ngoai"]["gia_tri"]
            k = "khop" if e["ngoai"] == s else "bo_sot" if e["ngoai"] is None else "lech"
            kq["ngoai"][k] += 1
            if k != "khop":
                lech.append({"menh": m, "loai": "ngoai", "sach": s, "engine": e["ma_ngoai"]})
    return {"dem": {k: dict(v) for k, v in kq.items()}, "lech": lech}


def _pt(a: int, b: int) -> str:
    return f"{a}/{b} ({100 * a / b:.0f} %)" if b else "0/0"


TEN = {"vuong": "vượng", "nhuoc": "nhược", "trung_hoa": "trung hoà", "chinh_quan": "Chính Quan", "tai": "Tài",
       "an": "Ấn", "thuc_than": "Thực Thần", "that_sat": "Thất Sát", "thuong_quan": "Thương Quan",
       "duong_nhan": "Dương Nhận", "loc_kiep": "Kiến Lộc / Nguyệt Kiếp", "ngoai": "ngoại cách", "tong": "tòng", "hoa": "hoá"}


def dung_doc(bo: dict, ss: dict) -> str:
    menh = bo["menh"]
    theo_sach = collections.Counter(m["sach"] for m in menh)
    co_nhan = collections.Counter(k for m in menh for k in m["nhan"])
    d = ss["dem"]
    nt = sum(d["than"].values())
    nc = sum(d["cach"].values())
    nn = sum(d["ngoai"].values())
    ra = ["# Bộ đề mệnh mẫu Bát tự (ĐO-3)", "",
          "> Tệp này do `engine/scripts/de_menh_mau_bat_tu.py` dựng — **không sửa tay**. Nội bộ (BM-1): tên sách, cách đo",
          "> không đưa ra trang công khai.", "",
          f"Ngày đo: {dt.date.today().isoformat()}. Bộ đề `engine/fixtures/golden/battu_menh_sach.json`: **{len(menh)} tứ trụ** lấy từ",
          f"{len(theo_sach)} sách; {sum(1 for m in menh if m['nhan'])} mệnh có ít nhất một nhãn sách để so.", "",
          "Nhãn lấy bằng máy theo cụm chữ trong lời bình (xem đầu script) — **chưa qua người đọc chữ Hán duyệt**; mỗi mệnh",
          "lệch bên dưới có đoạn trích để người rành Tử Bình đọc lại: sách đúng thì ghi việc sửa engine, máy đọc nhầm thì sửa luật lấy nhãn.\n"
        "Lần soát tay đầu (14 nhãn thân chọn ngẫu nhiên) thấy khoảng 1/4 là câu chung hay câu điều kiện "
        "(\"六阴日主身弱多作从化\", \"禄助身旺\") chứ không nói về chính mệnh — luật đã bỏ phủ định trong 6 chữ "
        "trước và cụm đứng trước 运 / 变 / 者, nhưng nhãn thân vẫn còn nhiễu. Số thân dưới đây là mốc thô.", "",
          "## Bộ đề", "", "| Sách | Số tứ trụ | Có nhãn thân | Có nhãn cách | Có nhãn tòng / hoá |", "|---|---|---|---|---|"]
    for s, n in theo_sach.items():
        x = [m for m in menh if m["sach"] == s]
        ra.append(f"| {s} | {n} | {sum('than' in m['nhan'] for m in x)} | {sum('cach' in m['nhan'] for m in x)} | "
                  f"{sum('ngoai' in m['nhan'] for m in x)} |")
    ra += [f"| **Tổng** | {len(menh)} | {co_nhan['than']} | {co_nhan['cach']} | {co_nhan['ngoai']} |", "",
           "## Engine so với sách", "",
           "| Điều so | Khớp | Lệch một nấc (engine \"trung hoà\") | Ngược / sai | Bỏ sót |", "|---|---|---|---|---|",
           f"| Thân vượng / nhược (thang điểm `THANG_DIEM`) | {_pt(d['than'].get('khop', 0), nt)} | "
           f"{_pt(d['than'].get('trung_hoa', 0), nt)} | {_pt(d['than'].get('nguoc', 0), nt)} | — |",
           f"| Cách cục theo thiên Tử Bình Chân Thuyên (`cach_cuc_tbct`) | {_pt(d['cach'].get('khop', 0), nc)} | — | "
           f"{_pt(d['cach'].get('lech', 0), nc)} | — |",
           f"| Tòng / hoá theo thiên Xiển Vi (`battu_ngoai_cach`) | {_pt(d['ngoai'].get('khop', 0), nn)} | — | "
           f"{_pt(d['ngoai'].get('lech', 0), nn)} | {_pt(d['ngoai'].get('bo_sot', 0), nn)} |", "",
           "Đọc số: engine dùng một thang điểm công bố (mỗi can 1 điểm, tàng can chia tỉ lệ, nguyệt lệnh × 2). Sách xét thêm",
           "thông căn, hợp hoá, thế cục — nên lệch không tự động là lỗi engine. Đây là mốc đo đầu tiên; việc sửa thuộc bước",
           "\"sửa chỗ engine lệch sách\" của hướng C, làm sau khi người đọc chữ Hán xác nhận nhãn.", "",
           "## Thân: ma trận sách × engine", "", "| Sách nói \\ Engine | vượng | trung hoà | nhược |", "|---|---|---|---|"]
    mt = collections.Counter()
    for m in menh:
        if "than" in m["nhan"]:
            mt[(m["nhan"]["than"]["gia_tri"], engine_cham(m["tru"])["than"])] += 1
    for s in ("vuong", "nhuoc"):
        ra.append(f"| {TEN[s]} | " + " | ".join(str(mt[(s, e)]) for e in ("vuong", "trung_hoa", "nhuoc")) + " |")
    ra += ["", "## Mệnh lệch để rà", "",
           "Xếp: ngược hẳn trước, rồi lệch cách, rồi lệch một nấc. Cột \"Cụm sách\" là chữ máy dựa vào để gắn nhãn.", "",
           "| # | Mã | Tứ trụ | Điều so | Sách | Engine | Cụm sách / thiên | Trích (đầu đoạn) |", "|---|---|---|---|---|---|---|---|"]
    thu_tu = {"nguoc": 0, "cach": 1, "ngoai": 1, "trung_hoa": 2}
    lech = sorted(ss["lech"], key=lambda x: (thu_tu.get(x["engine"] if x["loai"] == "than" and x["engine"] == "trung_hoa"
                                                         else ("nguoc" if x["loai"] == "than" else x["loai"]), 3), x["menh"]["id"]))
    for i, x in enumerate(lech, 1):
        m = x["menh"]
        dc = m["nhan"][x["loai"]]
        cum = "、".join(dc.get("cum", [])) if x["loai"] == "than" else dc.get("thien", "")
        eng = TEN.get(x["engine"], x["engine"] or "không nhận") + (f" ({x['ti_le']:.2f})" if x["loai"] == "than" else "")
        ra.append(f"| {i} | `{m['id']}` | {' '.join(m['tru'])} | {x['loai']} | {TEN.get(x['sach'], x['sach'])} | {eng} | "
                  f"{cum} | {m['trich'][:60].replace('|', '/')}… |")
    return "\n".join(ra) + "\n"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--kiem", action="store_true", help="chỉ in số so, không ghi tệp")
    a = ap.parse_args()
    bo = dung_bo_de()
    ss = so_sanh(bo)
    if a.kiem:
        print(json.dumps(ss["dem"], ensure_ascii=False))
    else:
        RA.write_text(json.dumps(bo, ensure_ascii=False, indent=1) + "\n", "utf-8")
        DOC.write_text(dung_doc(bo, ss), "utf-8")
        print("đã ghi", RA, "và", DOC, json.dumps(ss["dem"], ensure_ascii=False))
