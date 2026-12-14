# -*- coding: utf-8 -*-
"""ĐO-1 — "Tri thức chưa dùng": sách nào trong kho nguồn `fixtures/nguon/` đã ra chữ cho người đọc, sách nào nạp xong
rồi nằm yên. Dựng `docs/TRI-THUC-CHUA-DUNG.md` (danh sách việc thật, xếp theo cỡ sách).

Dùng:  cd engine && PYTHONPATH=. .venv/bin/python scripts/tri_thuc_chua_dung.py [--json]

Một sách được xếp vào một trong ba nhóm, đo bằng máy, không ai chấm tay:

- `ra_loi`        — ít nhất một đoạn của kho tri thức (`app/kb/data/**.json` hoặc chuỗi trong `app/**.py`) nằm NGUYÊN trong
                    sách: chữ Hán ≥ 8 chữ liền (bỏ dấu câu, khoảng trắng) hoặc tiếng Anh ≥ 8 từ liền (bỏ hoa thường, dấu câu).
- `chi_nhac_ten`  — không đoạn nào khớp, nhưng mã sách (tên tệp / `source_id`) có mặt trong `app/` (vd KB ghi `nguon`
                    là sách này cho lời tóm ý, hoặc mã nạp đọc sách lúc chạy).
- `chua_dung`     — không khớp đoạn nào, `app/` không nhắc tới. Sách chỉ phục vụ script nạp / test, người đọc chưa thấy chữ nào.

Giới hạn đã biết (ghi lại để không đọc nhầm số):
- Khớp đúng mặt chữ: sách gõ giản thể mà KB trích phồn thể (hoặc ngược lại) sẽ không khớp → có thể bị xếp thấp hơn thực tế.
- Kinh văn dùng chung (vd lời quẻ Chu Dịch có trong nhiều sách) được tính cho mọi sách chứa nó.
- Không đo "lời tóm ý" (Việt hoá ý sách): việc đó thuộc sổ độ tin `app/kb/do_tin.py`.
"""
from __future__ import annotations

import argparse
import bisect
import collections
import datetime as dt
import json
import re
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[1]
NGUON = ENGINE / "fixtures" / "nguon"
KB = ENGINE / "app" / "kb" / "data"
APP = ENGINE / "app"
DOC = ENGINE.parent / "docs" / "TRI-THUC-CHUA-DUNG.md"

HAN = re.compile(r"[㐀-䶿一-鿿豈-﫿\U00020000-\U0002ebef]+")
TU = re.compile(r"[a-z]+(?:'[a-z]+)?")
MIN_HAN = 8   # đoạn chữ Hán liền tối thiểu để tính là trích
MIN_TU = 8    # số từ tiếng Anh liền tối thiểu
# khoá mô tả của tệp nguồn (không phải chữ sách)
KHOA_META = {"_nguon", "ban", "source_id", "school_id", "can_doi_chieu", "_ghi", "ghi_chu", "ngon_ngu", "mang",
             "dung_de", "so_chu", "so_que", "so_que_can_soat", "_bo_doi_chieu"}

# school_id / mang của tệp nguồn → mảng hiển thị
MANG_TU_SCHOOL = {
    "tu_binh": "battu", "dieu_hau": "battu", "tu_vi_dau_so": "tuvi",
    "nghia_ly": "kinhdich", "luc_hao": "kinhdich", "mai_hoa": "kinhdich", "kinh_dich": "kinhdich", "kinhdich": "kinhdich",
    "huyen_khong": "phongthuy", "bat_trach": "phongthuy", "loan_dau": "phongthuy", "hinh_the": "phongthuy",
    "phongthuy_tam_hop": "phongthuy", "hiep_ky": "lich", "ky_mon": "kymon", "nhan_tuong": "nhantuong",
    "chi_tay": "nhantuong", "chiem_tinh_tay": "chiemtinh", "thanso": "thanso",
}
MANG_TU_TIEN_TO = (("tarot_", "tarot"), ("thanso_", "thanso"), ("chi_tay_", "nhantuong"), ("phongthuy_", "phongthuy"),
                   ("tham_thi_", "phongthuy"), ("lieu_trang_", "nhantuong"), ("chiem_tinh_", "chiemtinh"),
                   ("kinhdich_", "kinhdich"))
TEN_MANG = {"battu": "Bát tự", "tuvi": "Tử vi", "kinhdich": "Kinh Dịch", "phongthuy": "Phong thuỷ",
            "nhantuong": "Nhân tướng · chỉ tay", "tarot": "Tarot", "kymon": "Kỳ Môn", "thanso": "Thần số",
            "chiemtinh": "Chiêm tinh", "lich": "Lịch · chọn ngày", "khac": "Khác"}
TEN_NHOM = {"ra_loi": "Đã ra chữ", "chi_nhac_ten": "Chỉ được nhắc tên", "chua_dung": "Chưa dùng"}
# việc gợi ý khi sách chưa dùng mà tệp nguồn không tự ghi `dung_de`
VIEC_MANG = {
    "battu": "Lấy mệnh mẫu kèm lời bình làm bộ đề (đo engine) và nguồn cho khối \"mệnh trong sách gần giống bạn\"",
    "kinhdich": "Trích câu theo việc (cầu tài, hôn nhân, xuất hành…) cho khối \"Sách xưa nói gì về việc bạn hỏi\"",
    "phongthuy": "Trích câu cho dấu hiệu / tổ hợp sơn hướng theo khuôn SX-C, hoặc ghi rõ chỉ giữ làm nguồn đối chiếu",
    "thanso": "Câu \"sách xưa nói gì\" cho trang Ý nghĩa số (khuôn SX-C)",
    "tarot": "Câu trích cho nghĩa lá theo khuôn SX-C",
    "nhantuong": "Câu trích cho đặc điểm tướng / đường chỉ tay theo khuôn SX-C",
    "chiemtinh": "Nền nguồn cho lời chiêm tinh tự viết (đối chiếu từng câu)",
    "kymon": "Câu sách cho việc / thần còn thiếu của Kỳ Môn",
    "lich": "Câu sách cho thần sát / nghi kỵ của trang chọn ngày",
}


def _chuoi(x, bo_meta: bool):
    if isinstance(x, str):
        yield x
    elif isinstance(x, dict):
        for k, v in x.items():
            if bo_meta and k in KHOA_META:
                continue
            yield from _chuoi(v, bo_meta)
    elif isinstance(x, list):
        for v in x:
            yield from _chuoi(v, bo_meta)


def _han(s: str) -> str:
    return "".join(HAN.findall(s))


def _tu(s: str) -> list[str]:
    return TU.findall(s.lower())


def _rut(ten: str, toi_da: int = 80) -> str:
    """Tên sách ngắn cho bảng: bỏ phần sau " — " / "Phạm vi công cộng", cắt ở ranh giới từ."""
    ten = re.split(r" — |\. Phạm vi| Phạm vi công cộng|\. Cổ thư", ten.replace("|", "/"))[0].strip()
    return ten if len(ten) <= toi_da else ten[:toi_da].rsplit(" ", 1)[0] + "…"


def mang_cua(ten: str, d: dict) -> str:
    for k in ("mang", "school_id"):
        v = d.get(k) if isinstance(d, dict) else None
        if isinstance(v, str) and v in MANG_TU_SCHOOL:
            return MANG_TU_SCHOOL[v]
    return next((m for tt, m in MANG_TU_TIEN_TO if ten.startswith(tt)), "khac")


def doc_sach() -> list[dict]:
    """→ [{tep, ma, source_id, mang, ten_sach, han, tu, bytes, dung_de}] cho mọi tệp trong kho nguồn."""
    ra = []
    for p in sorted(NGUON.glob("*.json")):
        d = json.loads(p.read_text("utf-8"))
        dd = d if isinstance(d, dict) else {}
        chu = list(_chuoi(d, True))
        nguon = dd.get("_nguon")
        ten = (nguon.get("sach") or nguon.get("kho") or "") if isinstance(nguon, dict) else (nguon or "")
        ra.append({"tep": p.name, "ma": p.stem, "source_id": dd.get("source_id") or "", "mang": mang_cua(p.stem, dd),
                   "ten_sach": _rut(str(ten)), "han": "".join(_han(s) for s in chu),
                   "tu": [w for s in chu for w in _tu(s)], "bytes": p.stat().st_size,
                   "dung_de": dd.get("dung_de") or ""})
    return ra


def doan_kb() -> tuple[set[str], list[list[str]]]:
    """Đoạn Hán ≥ MIN_HAN chữ và chuỗi tiếng Anh ≥ MIN_TU từ trong toàn bộ kho tri thức + mã engine."""
    han, en = set(), []
    chuoi = []
    for p in sorted(KB.rglob("*.json")):
        chuoi += list(_chuoi(json.loads(p.read_text("utf-8")), False))
    for p in sorted(APP.rglob("*.py")):
        chuoi.append(p.read_text("utf-8"))
    for s in chuoi:
        han.update(r for r in HAN.findall(s) if len(r) >= MIN_HAN)
        if len(s) >= 40 and re.search(r"[A-Za-z]{3,}", s):
            tu = _tu(s)
            if len(tu) >= MIN_TU:
                en.append(tu)
    return han, en


def _ngram(tu: list[str], n: int) -> set[tuple]:
    return {tuple(tu[i:i + n]) for i in range(len(tu) - n + 1)}


def dem_trich(sach: list[dict], han: set[str], en: list[list[str]]) -> dict[str, int]:
    """Số đoạn KB khớp nguyên văn trong từng sách (một đoạn có trong nhiều sách thì tính cho mỗi sách)."""
    dem: collections.Counter = collections.Counter()
    # chữ Hán: nối mọi sách thành một chuỗi, tìm từng đoạn, quy vị trí về sách
    dau, phan, vt = [], [], 0
    for s in sach:
        dau.append(vt)
        phan.append(s["han"] + "|")
        vt += len(s["han"]) + 1
    kho = "".join(phan)
    for r in han:
        i = kho.find(r)
        while i != -1:
            k = bisect.bisect_right(dau, i) - 1
            dem[sach[k]["ma"]] += 1
            if k + 1 >= len(dau):
                break
            i = kho.find(r, dau[k + 1])
    # tiếng Anh: 8 từ liền — chỉ mục n-gram → sách, mỗi chuỗi KB tính một lần cho mỗi sách khớp
    chi_muc: dict[tuple, set[str]] = collections.defaultdict(set)
    for s in sach:
        for g in _ngram(s["tu"], MIN_TU):
            chi_muc[g].add(s["ma"])
    for tu in en:
        khop: set[str] = set()
        for g in _ngram(tu, MIN_TU):
            khop |= chi_muc.get(g, set())
        for ma in khop:
            dem[ma] += 1
    return dict(dem)


def _ma_tim(s: dict) -> set[str]:
    ma = {s["ma"]}
    if s["source_id"]:
        ma.add(s["source_id"])
    for tt in ("phongthuy_", "tarot_", "thanso_", "chi_tay_", "kinhdich_"):
        if s["ma"].startswith(tt) and len(s["ma"]) - len(tt) >= 6:
            ma.add(s["ma"][len(tt):])
    return ma


def dem_nhac(sach: list[dict]) -> dict[str, dict[str, int]]:
    """Số tệp nhắc mã sách (đúng nguyên một định danh, vd `hoang_kim_sach`): trong app/ (lúc chạy) và trong
    scripts/ + tests/ (chỉ nạp, kiểm)."""
    dinh_danh = re.compile(r"[a-z0-9_]+")

    def tep(goc: Path, mau: tuple[str, ...]) -> list[set[str]]:
        return [set(dinh_danh.findall(p.read_text("utf-8", errors="ignore").lower())) for m in mau for p in goc.rglob(m)]
    app = tep(APP, ("*.py", "*.json"))
    phu = tep(ENGINE / "scripts", ("*.py",)) + tep(ENGINE / "tests", ("*.py",))
    ra = {}
    for s in sach:
        ma = _ma_tim(s)
        ra[s["ma"]] = {"app": sum(1 for x in app if ma & x), "phu": sum(1 for x in phu if ma & x)}
    return ra


def kho_nguyen_van() -> set[str]:
    """Sách được sổ độ tin ghi làm kho của một phần `nguyen_van` (có test so khớp)."""
    from app.kb import do_tin
    return {Path(d["kho"]).stem for d in do_tin.bang() if d.get("muc") == "nguyen_van" and d.get("kho")}


def phan_tich() -> list[dict]:
    sach = doc_sach()
    han, en = doan_kb()
    trich = dem_trich(sach, han, en)
    nhac = dem_nhac(sach)
    nv = kho_nguyen_van()
    ra = []
    for s in sach:
        t, n = trich.get(s["ma"], 0), nhac[s["ma"]]
        nhom = "ra_loi" if t else "chi_nhac_ten" if n["app"] else "chua_dung"
        ra.append({"tep": s["tep"], "ma": s["ma"], "mang": s["mang"], "ten_sach": s["ten_sach"], "kb": s["bytes"],
                   "trich": t, "nhac_app": n["app"], "nhac_phu": n["phu"], "nguyen_van": s["ma"] in nv,
                   "nhom": nhom, "viec": s["dung_de"] or VIEC_MANG.get(s["mang"], "Quyết định dùng hay bỏ khỏi kho nguồn")})
    return ra


def _kb(b: int) -> str:
    return f"{b / 1024:,.0f} KB".replace(",", ".")


def dung_doc(ds: list[dict]) -> str:
    dem = collections.Counter(d["nhom"] for d in ds)
    cho = [d for d in ds if d["nhom"] != "ra_loi"]
    cho.sort(key=lambda d: (d["nhom"] != "chua_dung", -d["kb"]))
    ra = ["# Tri thức chưa dùng (ĐO-1)", "",
          "> Tệp này do `engine/scripts/tri_thuc_chua_dung.py` dựng — **không sửa tay**. Chạy lại sau mỗi đợt nạp sách hay",
          "> thêm câu trích. Nội bộ: không đưa ra trang công khai (BM-1).", "",
          f"Ngày đo: {dt.date.today().isoformat()}. Kho nguồn có **{len(ds)} tệp** "
          f"({_kb(sum(d['kb'] for d in ds))}): {dem['ra_loi']} đã ra chữ, {dem['chi_nhac_ten']} chỉ được nhắc tên, "
          f"**{dem['chua_dung']} chưa dùng** ({_kb(sum(d['kb'] for d in ds if d['nhom'] == 'chua_dung'))}).", "",
          "Cách đo (máy đo, không chấm tay): một sách **đã ra chữ** khi có ít nhất một đoạn của kho tri thức nằm nguyên trong",
          f"sách (chữ Hán ≥ {MIN_HAN} chữ liền, hoặc tiếng Anh ≥ {MIN_TU} từ liền); **chỉ được nhắc tên** khi không đoạn nào khớp",
          "nhưng mã sách có trong `engine/app/` (thường là lời tóm ý ghi `nguon`); **chưa dùng** khi cả hai đều không.",
          "Giới hạn: khớp đúng mặt chữ (giản ↔ phồn thể không khớp); kinh văn dùng chung tính cho mọi sách chứa nó.", "",
          "## Danh sách việc", "",
          "Xếp: chưa dùng trước, sách lớn trước. Cột \"Nhắc ở scripts/tests\" cho biết sách chỉ còn phục vụ nạp / kiểm.", "",
          "| # | Sách | Mảng | Cỡ | Nhóm | Nhắc trong app | Nhắc ở scripts/tests | Việc nên làm |",
          "|---|---|---|---|---|---|---|---|"]
    for i, d in enumerate(cho, 1):
        ra.append(f"| {i} | `{d['tep']}` {d['ten_sach'] or ''} | {TEN_MANG[d['mang']]} | {_kb(d['kb'])} | {TEN_NHOM[d['nhom']]} | "
                  f"{d['nhac_app']} | {d['nhac_phu']} | {d['viec']} |")
    ra += ["", "## Theo mảng", "", "| Mảng | Số sách | Đã ra chữ | Chỉ nhắc tên | Chưa dùng | Cỡ chưa dùng |", "|---|---|---|---|---|---|"]
    for m, ten in TEN_MANG.items():
        x = [d for d in ds if d["mang"] == m]
        if x:
            c = collections.Counter(d["nhom"] for d in x)
            ra.append(f"| {ten} | {len(x)} | {c['ra_loi']} | {c['chi_nhac_ten']} | {c['chua_dung']} | "
                      f"{_kb(sum(d['kb'] for d in x if d['nhom'] == 'chua_dung'))} |")
    ra += ["", "## Sách đã ra chữ", "", "Số đoạn khớp = số đoạn khác nhau của kho tri thức nằm nguyên trong sách. \"Nguyên văn\" = sổ độ tin",
           "ghi sách này làm kho cho một phần mức `nguyen_van` (có test so khớp).", "",
           "| Sách | Mảng | Cỡ | Số đoạn khớp | Nguyên văn |", "|---|---|---|---|---|"]
    for d in sorted((d for d in ds if d["nhom"] == "ra_loi"), key=lambda d: -d["trich"]):
        ra.append(f"| `{d['tep']}` {d['ten_sach']} | {TEN_MANG[d['mang']]} | {_kb(d['kb'])} | {d['trich']} | "
                  f"{'có' if d['nguyen_van'] else ''} |")
    return "\n".join(ra) + "\n"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", action="store_true", help="in JSON ra màn hình, không ghi tệp")
    a = ap.parse_args()
    ds = phan_tich()
    if a.json:
        print(json.dumps(ds, ensure_ascii=False, indent=1))
    else:
        DOC.write_text(dung_doc(ds), "utf-8")
        print("đã ghi", DOC)
