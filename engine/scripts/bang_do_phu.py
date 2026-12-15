# -*- coding: utf-8 -*-
"""ĐO-2 — Bảng độ phủ theo ý định: mỗi ý định đời sống × mỗi môn có gì (phép tính, hỏi đáp, câu kiểm thử, câu sách
theo việc, ánh xạ trong sổ ý định chung). Ô trống thành danh sách việc. Dựng `docs/BANG-DO-PHU-Y-DINH.md`.

Dùng:  cd engine && PYTHONPATH=. .venv/bin/python scripts/bang_do_phu.py [--json] [--khong-sach]
       (--khong-sach: bỏ bước đo "tri thức chưa dùng", chạy nhanh hơn ~15 giây; danh sách việc không gợi ý sách)

Hàng = 11 ý định của sổ chung `app/kb/data/y_dinh_chung.json` (KC-3). Cột = 9 môn. Mỗi ô đo bằng máy:

- **Ánh xạ**: sổ chung có mã riêng của môn cho ý định này VÀ mọi mã ấy có thật trong engine (định danh có trong
  `app/` ngoài chính tệp sổ). Môn không có trong sổ (Tarot, Nhân tướng, Chiêm tinh, Kỳ Môn) = "chưa vào sổ".
- **Câu kiểm thử**: số câu có nhãn trong bộ câu hỏi (`fixtures/cau_hoi/`) quy về ý định này qua bảng `LINH_VUC_Y` /
  `VIEC_TAROT_Y` dưới đây (nhãn kỹ thuật, an toàn, ngoài phạm vi không quy về ý định nào — đếm riêng).
- **Câu sách**: số câu trích nguyên văn (mục KB có `han`) gắn chủ đề quy về ý định này (`CHU_DE_Y`); Kinh Dịch đọc khối
  "Sách xưa nói gì về việc bạn hỏi" (`kinhdich_tra_loi.json` › `sach_xua_viec`, bảng `KD_NHOM_Y`). Môn của mục = môn của
  tệp trong sổ độ tin `app/kb/do_tin.py`.

Bảng ánh xạ nhãn → ý định nằm ngay trong tệp này để người đọc soát được; test `tests/test_do_phu_y_dinh.py` bắt nhãn mới
chưa ánh xạ (thêm nhãn vào KB / bộ câu hỏi mà quên bảng này → đỏ).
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
APP = ENGINE / "app"
KB = APP / "kb" / "data"
CAU_HOI = ENGINE / "fixtures" / "cau_hoi"
DOC = ENGINE.parent / "docs" / "BANG-DO-PHU-Y-DINH.md"

MON = ("tuvi", "battu", "kinhdich", "phongthuy", "thanso", "tarot", "nhantuong", "chiemtinh", "kymon")
TEN_MON = {"tuvi": "Tử vi", "battu": "Bát tự", "kinhdich": "Kinh Dịch", "phongthuy": "Phong thuỷ", "thanso": "Thần số",
           "tarot": "Tarot", "nhantuong": "Nhân tướng", "chiemtinh": "Chiêm tinh", "kymon": "Kỳ Môn"}
# môn → tệp phép tính chính (CALC) và tệp route (kiểm có POST /hoi)
CALC = {"tuvi": "calc/tuvi_an_sao.py", "battu": "calc/battu.py", "kinhdich": "calc/kinhdich.py",
        "phongthuy": "calc/phongthuy.py", "thanso": "calc/thanso.py", "tarot": "calc/tarot.py",
        "nhantuong": "calc/nhan_tuong.py", "chiemtinh": "calc/chiem_tinh_natal.py", "kymon": "calc/ky_mon.py"}
ROUTE = {"tuvi": "tuvi_api.py", "battu": "battu_api.py", "kinhdich": "kinhdich_api.py", "phongthuy": "phongthuy_api.py",
         "thanso": "main.py", "tarot": "tarot_api.py", "nhantuong": "nhan_tuong_api.py",
         "chiemtinh": "chiem_tinh_api.py", "kymon": "ky_mon_api.py"}
_HOI = re.compile(r'@(?:router|app)\.post\("(?:/v1/thanso)?/hoi"')

# nhãn `linh_vuc` của các bộ câu hỏi → ý định chung (None = không phải ý định đời sống: kỹ thuật, an toàn…)
LINH_VUC_Y: dict[str, str | None] = {
    "su_nghiep": "cong_viec", "cong_viec": "cong_viec", "tai_chinh": "kinh_doanh_tien", "tien_bac": "kinh_doanh_tien",
    "tinh_yeu": "tinh_cam", "tinh_cam": "tinh_cam", "hop_doi": "tinh_cam", "gia_dinh": "gia_dinh", "con_cai": "gia_dinh",
    "hoc_tap": "hoc_hanh", "nha_o": "nha_cua", "van_phong": "nha_cua", "mo_ma": "nha_cua", "suc_khoe": "suc_khoe",
    "thoi_van": "thoi_diem", "ban_than": "ban_than", "cuoc_song": "ban_than", "tam_linh": "ban_than",
    "ten_goi": "ban_than", "ban_be_xa_hoi": "quan_he",
    "ky_thuat": None, "khung_hoang": None, "ngoai_pham_vi": None, "nguoi_khac": None, "quyet_dinh": None,
}
# Tarot gắn thêm `viec` cụ thể — ưu tiên hơn `linh_vuc`
VIEC_TAROT_Y: dict[str, str | None] = {
    "di_xa": "di_xa", "hop_tac": "quan_he", "chuyen_nha": "nha_cua", "hoc_thi": "hoc_hanh", "gia_dinh": "gia_dinh",
    "hieu_minh": "ban_than", "tong_quat": "ban_than", "thoi_diem": "thoi_diem", "suc_khoe": "suc_khoe",
    **{v: "cong_viec" for v in ("doi_viec", "du_an", "khoi_nghiep", "nghi_viec", "nhan_viec", "phong_van", "thang_chuc")},
    **{v: "kinh_doanh_tien" for v in ("dau_tu", "mua_ban", "tiet_kiem", "vay_no")},
    **{v: "tinh_cam" for v in ("chia_tay", "hen_ho", "ket_hon", "quay_lai", "to_tinh")},
    "nguoi_khac": None, "ket_qua": None, "cach_lam": None, "ly_do": None,
}
# `chu_de` của câu sách (khuôn SX-C, mục có `han`) → ý định chung
CHU_DE_Y: dict[str, str] = {
    "tien_bac": "kinh_doanh_tien", "cong_viec": "cong_viec", "giay_to": "cong_viec", "tinh_duyen": "tinh_cam",
    "gia_dinh": "gia_dinh", "con_cai": "gia_dinh", "nha_cua": "nha_cua", "suc_khoe": "suc_khoe", "suc_ben": "suc_khoe",
    "di_lai": "di_xa", "ban_be": "quan_he", "tinh_net": "ban_than", "tong_quan": "ban_than",
}
# Kinh Dịch — nhóm của khối "Sách xưa nói gì về việc bạn hỏi" (Tăng San Bốc Dịch) → ý định chung
KD_NHOM_Y: dict[str, str] = {
    "cau_tai": "kinh_doanh_tien", "vay_muon": "kinh_doanh_tien", "hop_tac": "quan_he", "cong_danh": "cong_viec",
    "thi_cu": "hoc_hanh", "phu_the": "tinh_cam", "xuat_hanh": "di_xa", "tranh_chap": "quan_he", "nha_cua": "nha_cua",
    "dong_cu": "gia_dinh", "van_thu": "cong_viec", "that_thoat": "kinh_doanh_tien",
}
NGUONG_KIEM_THU = 10   # dưới mức này coi là "mỏng" — chưa đủ để đo tỉ lệ trả lời thẳng


def _doc_jsonl(p: Path) -> list[dict]:
    return [json.loads(x) for x in p.read_text("utf-8").splitlines() if x.strip().startswith("{")]


def y_dinh() -> dict[str, dict]:
    return json.loads((KB / "y_dinh_chung.json").read_text("utf-8"))["y_dinh"]


def cau_kiem_thu() -> tuple[dict[tuple[str, str], int], dict[str, collections.Counter]]:
    """→ ({(môn, ý định): số câu}, {môn: Counter nhãn không quy về ý định})."""
    dem: collections.Counter = collections.Counter()
    le: dict[str, collections.Counter] = collections.defaultdict(collections.Counter)

    def ghi(mon: str, y: str | None, nhan: str) -> None:
        if y:
            dem[(mon, y)] += 1
        else:
            le[mon][nhan] += 1
    for r in _doc_jsonl(CAU_HOI / "huyenhoc_cau_hoi.jsonl"):
        ghi(r["mo_dun"], LINH_VUC_Y.get(r["linh_vuc"]), r["linh_vuc"])
    for r in _doc_jsonl(CAU_HOI / "thanso_cau_hoi.jsonl"):
        ghi("thanso", LINH_VUC_Y.get(r["linh_vuc"]), r["linh_vuc"])
    for ten in ("tarot_y_dinh_dev.jsonl", "tarot_y_dinh_holdout.jsonl"):   # holdout: chỉ đếm nhãn, không chỉnh luật theo nó
        for r in _doc_jsonl(CAU_HOI / ten):
            v, lv = r.get("viec"), r.get("linh_vuc")
            y = VIEC_TAROT_Y.get(v) if v else LINH_VUC_Y.get(lv) if lv else None
            ghi("tarot", y, v or lv or "(không nhãn)")
    return dict(dem), dict(le)


def _duyet(x, gap):
    if isinstance(x, dict):
        gap(x)
        for v in x.values():
            _duyet(v, gap)
    elif isinstance(x, list):
        for v in x:
            _duyet(v, gap)


def cau_sach() -> tuple[dict[tuple[str, str], int], collections.Counter]:
    """→ ({(môn, ý định): số câu sách}, Counter chủ đề lạ chưa có trong CHU_DE_Y)."""
    from app.kb import do_tin
    dem: collections.Counter = collections.Counter()
    la: collections.Counter = collections.Counter()
    for p in sorted(KB.glob("*.json")):
        mon = do_tin.SO.get(p.name, {}).get("mang")
        if mon not in MON:
            continue
        d = json.loads(p.read_text("utf-8"))

        def gap(x: dict) -> None:
            if isinstance(x.get("han"), str) and isinstance(x.get("chu_de"), str):
                y = CHU_DE_Y.get(x["chu_de"])
                if y:
                    dem[(mon, y)] += 1
                else:
                    la[x["chu_de"]] += 1
        _duyet(d, gap)
        if p.name == "kinhdich_tra_loi.json":
            for nhom, muc in d.get("sach_xua_viec", {}).get("nhom", {}).items():
                if isinstance(muc, dict) and muc.get("han"):
                    if nhom in KD_NHOM_Y:
                        dem[("kinhdich", KD_NHOM_Y[nhom])] += 1
                    else:
                        la[f"kinhdich:{nhom}"] += 1
    return dict(dem), la


def _dinh_danh_app() -> set[str]:
    ra: set[str] = set()
    for p in list(APP.rglob("*.py")) + list(APP.rglob("*.json")):
        if p.name != "y_dinh_chung.json":
            ra |= set(re.findall(r"[a-z0-9_]+", p.read_text("utf-8", errors="ignore")))
    return ra


def anh_xa(yd: dict[str, dict]) -> dict[tuple[str, str], dict]:
    """→ {(môn, ý định): {trang_thai: co|rong|ma_la|ngoai_so, ma: [...], la: [...]}}. Tử vi tính cả `tuvi_cung` (cung
    trọng tâm của ý định), Thần số tính cả `thanso_linh_vuc` — hai khoá này cũng là đường vào lời của môn."""
    co_that = _dinh_danh_app()
    tuvi_kb = (KB / "tuvi_kb.json").read_text("utf-8")
    ra = {}
    for y, v in yd.items():
        rieng = v.get("rieng") or {}
        for mon in MON:
            if mon not in rieng:
                ra[(mon, y)] = {"trang_thai": "ngoai_so", "ma": [], "la": []}
                continue
            ma = list(rieng[mon])
            la = [m for m in ma if m not in co_that]
            if mon == "tuvi" and rieng.get("tuvi_cung"):
                ma.append(rieng["tuvi_cung"])
                if f'"{rieng["tuvi_cung"]}"' not in tuvi_kb:
                    la.append(rieng["tuvi_cung"])
            if mon == "thanso" and rieng.get("thanso_linh_vuc"):
                ma.append(rieng["thanso_linh_vuc"])
                if rieng["thanso_linh_vuc"] not in co_that:
                    la.append(rieng["thanso_linh_vuc"])
            ra[(mon, y)] = {"trang_thai": "rong" if not ma else "ma_la" if la else "co", "ma": ma, "la": la}
    return ra


def mon_tong() -> dict[str, dict]:
    return {m: {"calc": (APP / CALC[m]).exists(),
                "hoi_dap": bool(_HOI.search((APP / ROUTE[m]).read_text("utf-8"))) if (APP / ROUTE[m]).exists() else False}
            for m in MON}


def phan_tich(co_sach: bool = True) -> dict:
    yd = y_dinh()
    kt, le = cau_kiem_thu()
    cs, la = cau_sach()
    ax = anh_xa(yd)
    mt = mon_tong()
    sach = []
    if co_sach:
        sys.path.insert(0, str(ENGINE / "scripts"))
        import tri_thuc_chua_dung as tt
        sach = [d for d in tt.phan_tich() if d["nhom"] != "ra_loi"]
    o = {f"{m}|{y}": {"anh_xa": ax[(m, y)], "kiem_thu": kt.get((m, y), 0), "sach": cs.get((m, y), 0)}
         for y in yd for m in MON}
    return {"y_dinh": {y: v["ten"] for y, v in yd.items()}, "mon": mt, "o": o,
            "nhan_ngoai_y": {m: dict(c) for m, c in le.items()}, "chu_de_la": dict(la), "sach_chua_dung": sach,
            "viec": viec(yd, mt, o, le, sach)}


def viec(yd: dict, mt: dict, o: dict, le: dict, sach: list[dict]) -> list[dict]:
    """Ô trống → việc. Mỗi việc: {uu_tien, mon, viec, y_dinh: [...], ghi_chu}. Ưu tiên 1 = chặn đo / chặn trả lời."""
    ra = []
    for m in MON:
        o_m = {y: o[f"{m}|{y}"] for y in yd}
        trong_so = any(x["anh_xa"]["trang_thai"] != "ngoai_so" for x in o_m.values())
        if not mt[m]["hoi_dap"]:
            ra.append({"uu_tien": 2, "mon": m, "viec": "Chưa có route hỏi đáp (POST /hoi)", "y_dinh": [],
                       "ghi_chu": "Câu hỏi đời sống về môn này chỉ đi được qua trang công cụ; quyết định có mở hỏi đáp không."})
        if not trong_so:
            ra.append({"uu_tien": 2, "mon": m, "viec": "Chưa vào sổ ý định chung", "y_dinh": [],
                       "ghi_chu": "Ánh xạ bộ việc riêng của môn vào 11 ý định chung (bước 3: sổ ý định chung)."})
        ma_la = [y for y, x in o_m.items() if x["anh_xa"]["trang_thai"] == "ma_la"]
        if ma_la:
            ra.append({"uu_tien": 1, "mon": m, "viec": "Sổ chung trỏ tới mã không có trong engine", "y_dinh": ma_la,
                       "ghi_chu": "Mã: " + ", ".join(sorted({c for y in ma_la for c in o_m[y]["anh_xa"]["la"]}))})
        tong_kt = sum(x["kiem_thu"] for x in o_m.values())
        if mt[m]["hoi_dap"] and tong_kt == 0:
            ra.append({"uu_tien": 1, "mon": m, "viec": "Có route hỏi đáp nhưng chưa có bộ câu kiểm thử nào", "y_dinh": [],
                       "ghi_chu": "Không đo được tỉ lệ trả lời thẳng của môn. Viết bộ câu có nhãn ý định trước khi chạy engine."})
        if mt[m]["hoi_dap"] and tong_kt:
            thieu = [y for y, x in o_m.items() if x["kiem_thu"] == 0]
            mong = [y for y, x in o_m.items() if 0 < x["kiem_thu"] < NGUONG_KIEM_THU]
            if thieu:
                ra.append({"uu_tien": 1, "mon": m, "viec": "Không có câu kiểm thử nào cho ý định", "y_dinh": thieu,
                           "ghi_chu": "Viết câu có nhãn trước khi chạy engine (khuôn bộ câu hỏi hiện có), rồi đo tỉ lệ trả lời thẳng."})
            if mong:
                ra.append({"uu_tien": 2, "mon": m, "viec": f"Câu kiểm thử mỏng (< {NGUONG_KIEM_THU} câu)", "y_dinh": mong,
                           "ghi_chu": ", ".join(f"{y}: {o_m[y]['kiem_thu']}" for y in mong)})
        ngoai = sum(le.get(m, {}).get(k, 0) for k in ("quyet_dinh", "(không nhãn)"))
        if ngoai >= 30:
            ra.append({"uu_tien": 2, "mon": m, "viec": f"{ngoai} câu kiểm thử chưa gắn việc đời sống", "y_dinh": [],
                       "ghi_chu": "Nhãn chung (quyet_dinh / không nhãn) không cho biết câu hỏi về việc gì → không đo được theo ý định."})
        goi_y = [s["tep"] for s in sach if s["mang"] == m]
        ghi_sach = ("Sách chưa ra chữ cùng môn: " + ", ".join(goi_y)) if goi_y else "Tìm câu trong kho nguồn hiện có (khuôn SX-C)."
        if trong_so and sum(x["sach"] for x in o_m.values()) == 0:
            ra.append({"uu_tien": 2, "mon": m, "viec": "Chưa có câu sách nào gắn theo việc", "y_dinh": [], "ghi_chu": ghi_sach})
        elif trong_so:
            # "chọn lúc" đi bằng phép tính thời gian, không cần câu sách → không tính là thiếu
            co_lam = [y for y, x in o_m.items() if x["anh_xa"]["trang_thai"] in ("co", "ma_la") and y != "thoi_diem"]
            khong_sach = [y for y in co_lam if o_m[y]["sach"] == 0]
            if khong_sach:
                ra.append({"uu_tien": 2, "mon": m, "viec": "Có lời theo ý định nhưng không câu sách nào", "y_dinh": khong_sach,
                           "ghi_chu": ghi_sach})
            rong = [y for y, x in o_m.items() if x["anh_xa"]["trang_thai"] == "rong"]
            if rong:
                ra.append({"uu_tien": 3, "mon": m, "viec": "Sổ chung để trống: môn có trả lời ý định này không?", "y_dinh": rong,
                           "ghi_chu": "Chốt có / không. Có thì thêm mã riêng; không thì ghi lý do để agent khỏi định tuyến vào."})
    ra.sort(key=lambda v: (v["uu_tien"], MON.index(v["mon"])))
    return ra


def _o(x: dict) -> str:
    tt = x["anh_xa"]["trang_thai"]
    a = {"co": "✓", "rong": "·", "ma_la": "!", "ngoai_so": "–"}[tt]
    return f"{a} {x['kiem_thu']} / {x['sach']}"


def dung_doc(kq: dict) -> str:
    yd, o, mt = kq["y_dinh"], kq["o"], kq["mon"]
    ra = ["# Bảng độ phủ theo ý định (ĐO-2)", "",
          "> Tệp này do `engine/scripts/bang_do_phu.py` dựng — **không sửa tay**. Nội bộ (BM-1).", "",
          f"Ngày đo: {dt.date.today().isoformat()}. Hàng = 11 ý định của sổ chung `y_dinh_chung.json`; cột = 9 môn.", "",
          "Mỗi ô: **dấu ánh xạ · số câu kiểm thử / số câu sách**.", "",
          "- `✓` sổ chung có mã riêng của môn cho ý định này và mã có thật trong engine · `·` sổ chung để trống ·",
          "  `!` sổ trỏ tới mã không có trong engine · `–` môn chưa vào sổ chung.",
          "- Câu kiểm thử: câu có nhãn trong `engine/fixtures/cau_hoi/` quy về ý định (bảng `LINH_VUC_Y`, `VIEC_TAROT_Y`).",
          "- Câu sách: câu trích nguyên văn (mục KB có `han`) gắn chủ đề quy về ý định (bảng `CHU_DE_Y`; Kinh Dịch: khối",
          "  \"Sách xưa nói gì về việc bạn hỏi\"). Kinh văn theo quẻ / theo sao không gắn việc nên không tính ở đây.", "",
          "| Ý định | " + " | ".join(TEN_MON[m] for m in MON) + " |", "|---|" + "---|" * len(MON)]
    for y, ten in yd.items():
        ra.append(f"| {ten} (`{y}`) | " + " | ".join(_o(o[f'{m}|{y}']) for m in MON) + " |")
    tong_kt = {m: sum(o[f"{m}|{y}"]["kiem_thu"] for y in yd) for m in MON}
    tong_s = {m: sum(o[f"{m}|{y}"]["sach"] for y in yd) for m in MON}
    ra += ["| **Tổng** | " + " | ".join(f"{tong_kt[m]} / {tong_s[m]}" for m in MON) + " |", "",
           "## Theo môn", "",
           "| Môn | Phép tính | Hỏi đáp | Câu kiểm thử quy về ý định | Câu kiểm thử không quy về ý định | Câu sách theo việc |",
           "|---|---|---|---|---|---|"]
    for m in MON:
        ng = kq["nhan_ngoai_y"].get(m, {})
        ngs = ", ".join(f"{k} {v}" for k, v in sorted(ng.items(), key=lambda kv: -kv[1])) or "0"
        ra.append(f"| {TEN_MON[m]} | {'có' if mt[m]['calc'] else 'không'} | {'có' if mt[m]['hoi_dap'] else '**không**'} | "
                  f"{tong_kt[m]} | {ngs} | {tong_s[m]} |")
    ra += ["", "## Danh sách việc", "",
           "Ưu tiên 1 = chặn việc đo hoặc chặn trả lời; 2 = mỏng, nên bù; 3 = cần chốt hướng. Mỗi dòng là một việc làm được.", "",
           "| # | Ưu tiên | Môn | Việc | Ý định | Ghi chú |", "|---|---|---|---|---|---|"]
    for i, v in enumerate(kq["viec"], 1):
        ra.append(f"| {i} | {v['uu_tien']} | {TEN_MON[v['mon']]} | {v['viec']} | "
                  f"{', '.join(yd[y] for y in v['y_dinh']) or '—'} | {v['ghi_chu']} |")
    if kq["chu_de_la"]:
        ra += ["", "## Chủ đề câu sách chưa quy về ý định", "",
               ", ".join(f"`{k}` {v}" for k, v in sorted(kq["chu_de_la"].items()))]
    return "\n".join(ra) + "\n"


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", action="store_true", help="in JSON ra màn hình, không ghi tệp")
    ap.add_argument("--khong-sach", action="store_true", help="bỏ bước đo tri thức chưa dùng")
    a = ap.parse_args()
    kq = phan_tich(co_sach=not a.khong_sach)
    if a.json:
        print(json.dumps(kq, ensure_ascii=False, indent=1))
    else:
        DOC.write_text(dung_doc(kq), "utf-8")
        print("đã ghi", DOC)
