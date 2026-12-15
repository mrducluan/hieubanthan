# -*- coding: utf-8 -*-
"""DUYET-2 — năm CỬA MÁY cho kho tri thức: loại lỗi hệ thống mà máy bắt được không tốn token, chạy cả kho.

  1. `tang_2`      — hộp bị bộ lọc Tầng 2 (NL-1) bỏ lúc chạy: ở bài người lớn phải là 0 (hộp mất âm thầm vì một câu KB
                     dùng từ Tầng 2 theo nghĩa thường, vd "người thứ ba" = người ngoài); ở bài cho trẻ chỉ được giảm.
  2. `trung_loi`   — hai chỗ khác nhau trong một tệp dùng nguyên một câu (hai sao khác nhau, một lời).
  3. `khong_hien`  — câu KB không hiện ở bài nào trong 1.000 bài mẫu (KB thừa, hoặc engine thiếu nhánh).
  4. `sach_nguoc`  — ô lời "điểm mạnh" khen đúng điều mà câu sách cùng ô (nhóm B / C) chê, chưa ghi "sách nói khác";
                     và ô đã ghi "sách nói khác" mà lời ô ấy vừa đổi (ghi chú có thể đã cũ).
  5. `tre`         — bài cho trẻ chưa đủ 16 tuổi còn lời chuyện người lớn.

Cửa 1 và 3 đọc kết quả `scripts/do_phoi_kb.py` (đo 1.000 bài, không chạy trong CI); cửa 2, 4 tĩnh; cửa 5 chạy engine
trên một mẫu nhỏ. Nợ cũ ghi ở `fixtures/golden/cua_kb_no.json` — sổ CHỈ GIẢM (`tests/test_cua_kb.py`).

    cd engine && python scripts/cua_kb.py            # in bảng
    python scripts/cua_kb.py --ghi-so                # ghi lại sổ nợ (chỉ khi cố ý — nêu lý do ở mô tả PR)
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))
sys.path.insert(0, str(GOC / "scripts"))

import do_phoi_kb as dp  # noqa: E402

DATA = dp.DATA
SO_NO = GOC / "fixtures" / "golden" / "cua_kb_no.json"
DAI = 8          # câu trùng lời: chỉ xét câu từ ngần này âm tiết (nhãn, câu ranh giới ngắn lặp là bình thường)


# ------------------------------------------------------------------ 1 · Tầng 2
def tang_2() -> dict:
    """→ {bộ: {"lon": {mã: số bài}, "tre": {...}, so_la, so_tre}} từ lượt đo gần nhất."""
    p = dp.RA / "tang_2_bo.json"
    return json.loads(p.read_text("utf-8")) if p.exists() else {}


# ------------------------------------------------------------------ 2 · trùng lời
def _chuan(s: str) -> str:
    return " ".join(dp.am_tiet(s))


def trung_loi(tep: str) -> list[list[str]]:
    """Nhóm đường dẫn (≥ 2) trong `tep` mang cùng một câu (đã bỏ dấu câu, hoa thường)."""
    nhom = collections.defaultdict(list)
    for duong, s in dp.chuoi_kb(json.loads((DATA / tep).read_text("utf-8"))):
        if len(dp.am_tiet(s)) >= DAI:
            nhom[_chuan(s)].append(duong)
    return sorted(sorted(v) for v in nhom.values() if len(v) > 1)


def trung_loi_ca_kho() -> dict[str, int]:
    return {p.name: n for p in sorted(DATA.glob("*.json")) if (n := len(trung_loi(p.name)))}


# ------------------------------------------------------------------ 3 · câu không hiện
def khong_hien() -> dict[str, list[str]]:
    """Câu không hiện ở BẤT KỲ bộ chạy nào đã đo tệp ấy (kho gốc Tử vi đo ở bài luận, lá số và trang kiến thức)."""
    hien: dict[str, dict[str, int]] = {}
    for p in sorted(dp.RA.glob("*__*.json")):
        d = json.loads(p.read_text("utf-8"))
        ds = hien.setdefault(p.name.split("__", 1)[1], {})
        for k, (n, _tre) in d["cau"].items():
            ds[k] = ds.get(k, 0) + n
    return {tep: sorted(k for k, n in ds.items() if n == 0) for tep, ds in hien.items()}


def sao_khong_bao_gio_ham() -> list[str]:
    """Chính tinh không có địa chi nào ở mức Hãm theo bảng độ sáng mặc định → mọi ô `ham` của sao ấy là câu chết."""
    from app.calc import tuvi_do_sang_vn as ds
    return sorted(sao for sao, bang in ds.BANG.items() if "Hãm" not in bang.values())


# ------------------------------------------------------------------ 4 · lời ngược câu sách
# Từ KHEN theo chủ đề của câu sách: ô "điểm mạnh" dùng một từ này trong khi sách cùng ô (nhóm B / C, không ghi "sách nói
# khác") chê đúng chủ đề ấy → nghi nói ngược. Danh sách là công cụ dò, không phải tri thức; hit được chấp nhận ghi ở sổ nợ.
KHEN = {
    "tinh_duyen": r"chung thu[ỷy]|bền|êm ấm|hoà thuận|hạnh phúc|trọn|ít cãi|gỡ được|hoà hợp|yên ấm",
    "tien_bac": r"giữ tiền|giữ được tiền|dư|tích luỹ|tiền vào đều|giàu|của cải",
    "gia_dinh": r"hoà thuận|nhờ được|được giúp|chỗ dựa|thân thiết|gắn bó",
    "ban_be": r"gắn bó|trung thành|nhờ được|được giúp",
    "con_cai": r"con ngoan|sáng dạ|gần con|hiếu",
    "suc_khoe": r"thể lực tốt|khoẻ|ít ốm|sức bền|hồi[^.;,]* nhanh|lấy lại sức nhanh",
    "suc_ben": r"thể lực tốt|khoẻ|sức bền|hồi[^.;,]* nhanh",
    "cong_viec": r"thăng tiến|vững|được trọng|ổn định",
    "nha_cua": r"ổn định|vững|giữ được nhà|được nhờ",
}


def _bam(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()[:12]


def sach_nguoc() -> dict:
    """→ {"nghi": [khoá…], "da_ghi": {khoá ô: băm lời ô}} cho Tử vi (`tuvi_sach_ghi` × `tuvi_doi_song_kb.sao_linh_vuc`)."""
    sach = json.loads((DATA / "tuvi_sach_ghi.json").read_text("utf-8"))["muc"]
    kb = json.loads((DATA / "tuvi_doi_song_kb.json").read_text("utf-8"))["sao_linh_vuc"]
    nghi, da_ghi, loi = [], {}, []
    for sao, cs in sach.items():
        for cung, ds in cs.items():
            for x in ds:
                dc = x.get("doi_chieu")
                o_kb = (kb.get(sao) or {}).get(cung) or {}
                if dc:
                    o = dc.get("o")
                    if o not in o_kb:
                        loi.append(f"{sao}/{cung}: doi_chieu.o = {o!r} không có trong sao_linh_vuc")
                        continue
                    da_ghi[f"{sao}/{cung}/{o}"] = _bam(json.dumps(o_kb[o], ensure_ascii=False, sort_keys=True))
                    continue
                rx = KHEN.get(x.get("chu_de"))
                if not rx or x.get("nhom") == "A":
                    continue
                for o in ("sang", "ham"):
                    if x.get("khi") in ("chung", o) and o in o_kb and re.search(rx, o_kb[o].get("manh") or ""):
                        nghi.append(f"{sao}/{cung}/{o}/{_bam(x['han'])}")
    return {"nghi": sorted(set(nghi)), "da_ghi": dict(sorted(da_ghi.items())), "loi": loi}


# ------------------------------------------------------------------ 5 · bài cho trẻ
# Chuyện người lớn không nói với một đứa trẻ (TUOI-16). "cưới", "vợ", "chồng" khớp trọn âm tiết.
NGUOI_LON = re.compile(
    r"(?<!\w)(vợ chồng|người bạn đời|bạn đời|hôn nhân|kết hôn|cưới|ly hôn|ngoại tình|người yêu|người ấy|đời sống tình cảm"
    r"|sếp|đồng nghiệp|cấp dưới|nhân viên|khách hàng|đối tác|lương|thu nhập|đầu tư|vay|trả góp|kinh doanh|làm ăn|con cái"
    r"|dạy con|sự nghiệp|thăng chức|nghỉ việc|đổi việc)(?!\w)", re.IGNORECASE)
NGAY_XEM = dp.NGAY_XEM
TRE_MAU = [(dt.date(y, m, d), ti, gt) for y, m, d, ti, gt in [
    (2012, 3, 14, 3, "nam"), (2013, 8, 2, 7, "nu"), (2014, 11, 25, 0, "nam"), (2015, 5, 9, 10, "nu"),
    (2016, 9, 19, 5, "nam"), (2018, 1, 30, 8, "nu"), (2020, 6, 6, 2, "nam"), (2023, 12, 12, 11, "nu")]]


def tre(mau=None) -> dict[str, dict[str, int]]:
    """Chạy bài Tử vi + Bát tự cho trẻ mẫu → {bộ: {"<vị trí>|<cụm>": số bài}} ở LỚP ĐỜI THƯỜNG (tiêu đề, hộp, tóm tắt)."""
    from app.luangiai import doi_song_khuon as kh
    ra = {}
    for bo in dp.BO_LUAN:
        chay = dp.CHAY[bo]
        dem = collections.Counter()
        for d, ti, gt in (mau or TRE_MAU):
            bc = chay(d, ti, gt)
            assert bc.get("vai_doc") == "cha_me" or dp.tuoi(d) >= 16, (bo, d)
            thay = set()
            for s in kh.lop_doi_thuong(bc):
                for m in NGUOI_LON.finditer(s):
                    thay.add(m.group(1).lower())
            for w in thay:
                dem[w] += 1
        ra[bo] = dict(sorted(dem.items()))
    return ra


# ------------------------------------------------------------------ sổ nợ + in bảng
def trang_thai(co_tre: bool = True) -> dict:
    t2 = tang_2()
    sn = sach_nguoc()
    return {
        "tang_2": {bo: {"lon": sum(v["lon"].values()), "tre": sum(v["tre"].values())} for bo, v in t2.items()},
        "trung_loi": trung_loi_ca_kho(),
        "khong_hien": {tep: len(v) for tep, v in khong_hien().items()},
        "sach_nguoc": {"nghi": sn["nghi"], "da_ghi": sn["da_ghi"]},
        **({"tre": tre()} if co_tre else {}),
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ghi-so", action="store_true")
    a = ap.parse_args()
    tt = trang_thai()
    print(json.dumps({k: v for k, v in tt.items() if k != "sach_nguoc"}, ensure_ascii=False, indent=1))
    print("sách ngược — nghi:", len(tt["sach_nguoc"]["nghi"]), "· đã ghi 'sách nói khác':", len(tt["sach_nguoc"]["da_ghi"]))
    print("sao không bao giờ Hãm (ô `ham` là câu chết):", ", ".join(sao_khong_bao_gio_ham()))
    if a.ghi_so:
        SO_NO.write_text(json.dumps({"_ghi_chu": "DUYET-2 — sổ nợ năm cửa máy KB (scripts/cua_kb.py --ghi-so). CHỈ GIẢM: "
                                     "thêm nợ là đỏ, bớt nợ mà chưa hạ sổ cũng đỏ.", **tt},
                                    ensure_ascii=False, indent=1, sort_keys=True) + "\n", "utf-8")
        print("đã ghi", SO_NO)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
