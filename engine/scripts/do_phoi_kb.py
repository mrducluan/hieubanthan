# -*- coding: utf-8 -*-
"""DUYET-2 — đo ĐỘ PHƠI của từng câu trong kho tri thức: chạy engine trên bộ lá số mẫu, đếm mỗi câu KB hiện ra ở bao
nhiêu bài luận. Dùng để soát theo độ phơi (câu hiện nhiều soát kỹ, câu hiếm soát nhẹ, câu không bao giờ hiện thì khỏi
soát — và là dấu hiệu KB thừa hoặc engine thiếu nhánh).

Cách đo (không sửa engine, không đánh dấu chuỗi): gom MỌI chuỗi trong báo cáo, bỏ dấu câu, cắt thành cụm `K` âm tiết
liền nhau; một câu KB "hiện" trong bài khi ≥ `NGUONG` số cụm của nó có trong bài. Nhờ vậy câu bị engine cắt làm tiêu đề +
thân, nối thêm vế, hay đổi một chữ vẫn nhận ra; câu chỉ trùng vài chữ thì không.

    cd engine && python scripts/do_phoi_kb.py            # 1.000 lá, ghi fixtures/do_phoi/ + docs/DO-PHOI-KHO-TRI-THUC.md
    python scripts/do_phoi_kb.py --so-la 60 --khong-ghi  # chạy thử nhanh

Không chạy trong CI (vài phút). Cửa máy `tests/test_cua_kb.py` đọc kết quả đã ghi."""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import re
import sys
import unicodedata
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))

DATA = GOC / "app" / "kb" / "data"
RA = GOC / "fixtures" / "do_phoi"
BAO_CAO = GOC.parent / "docs" / "DO-PHOI-KHO-TRI-THUC.md"
NGAY_XEM = dt.date(2026, 11, 10)
K = 4            # số âm tiết một cụm
NGUONG = 0.6     # tỉ lệ cụm của câu KB phải có trong bài
NGAN = 6         # câu dưới ngần này âm tiết (nhãn, tên mục) không đo — trùng ngẫu nhiên quá dễ

# Khoá không phải lời cho người đọc: nguồn, trạng thái, danh sách từ cấm, mã.
BO_KHOA = {"cum_giong_ai", "cam_an_toan", "tang_2", "cum_chung_chung", "source", "source_id", "school_id", "trang_thai",
           "can_doi_chieu", "nguon", "han", "am", "ma", "id", "slug", "tu_khoa", "ten_khac"}

# Bộ chạy → tệp KB mà bộ chạy ấy là nơi hiện CHÍNH. Tệp không có bộ chạy thì chưa đo (ghi rõ, không báo "0 lần").
GOC_TUVI = ("tuvi_kb.json", "tuvi_cach_cuc.json")
BO_CHAY = {
    "tuvi": ["tuvi_doi_song_kb.json", "tuvi_luan_hoi_kb.json", "tuvi_y_bo_sung.json", "tuvi_sach_ghi.json",
             "chu_y_kb.json", "suc_khoe_kb.json", "tuvi_phi_hoa_kb.json", "tuvi_sao_luu_kb.json",
             "sao_han_kb.json", "tuvi_trung_chau_cung.json", "tuvi_trung_chau_60_tinh_he.json",
             "tuvi_phi_hoa_luong_672.json", "tuvi_tu_van_thai_tue.json", *GOC_TUVI],
    "battu": ["battu_doi_song_kb.json", "battu_luan_hoi_kb.json", "battu_trich_thien_tuy_bo_chu.json",
              "battu_thien_ly_menh_cao.json"],
    # Kho gốc Tử vi còn hiện ở hai nơi khác bài luận: lá số (nghĩa sao, cách cục, câu sách) và trang kiến thức.
    "tuvi_la_so": list(GOC_TUVI),
    "tuvi_trang": list(GOC_TUVI),
    # DUYET-3b: hỏi đáp — chạy lại đúng các lượt hỏi đáp của golden đầu ra (`tests/_dau_ra.py`: mọi câu có nhãn trong kho
    # câu hỏi, hồ sơ xoay vòng), mỗi câu trả lời là một "bài".
    "tuvi_hoi": [*GOC_TUVI, "tuvi_sach_ghi.json", "tuvi_luan_hoi_kb.json", "tuvi_doi_song_kb.json", "chu_y_kb.json",
                 "suc_khoe_kb.json", "sao_han_kb.json"],
    "battu_hoi": ["battu_kb.json", "battu_sach_ghi.json", "battu_doi_song_kb.json", "battu_luan_hoi_kb.json",
                  "chu_y_kb.json", "suc_khoe_kb.json"],
}
TEN_BO = {"tuvi": "Luận giải Tử vi", "battu": "Luận giải Bát tự", "tuvi_la_so": "Lá số Tử vi (an sao)",
          "tuvi_trang": "Trang kiến thức Tử vi (mỗi trang là một bài)",
          "tuvi_hoi": "Hỏi đáp Tử vi (mỗi câu trả lời là một bài)", "battu_hoi": "Hỏi đáp Bát tự (mỗi câu trả lời là một bài)"}
# Loại trang kiến thức dựng từ kho gốc Tử vi.
LOAI_TRANG_TUVI = ("sao", "cung", "sao_cung", "hoa_cung", "co_thu")


def am_tiet(s: str) -> list[str]:
    s = unicodedata.normalize("NFC", s).lower()
    return re.findall(r"[^\W_]+", s, flags=re.UNICODE)


def cum(am: list[str]) -> set[int]:
    return {hash(" ".join(am[i:i + K])) for i in range(len(am) - K + 1)}


def chuoi_kb(o, duong=()):
    """(đường dẫn, chuỗi) cho mọi lá là lời của một tệp KB."""
    if isinstance(o, dict):
        for k, v in o.items():
            if k.startswith("_") or k in BO_KHOA:
                continue
            yield from chuoi_kb(v, (*duong, k))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from chuoi_kb(v, (*duong, str(i)))
    elif isinstance(o, str) and o.strip():
        yield "/".join(duong), o


def cum_kb(s: str) -> set[int]:
    """Cụm của một câu KB; chỗ điền `{…}` ngắt câu (phần điền không thuộc KB)."""
    ra: set[int] = set()
    for doan in re.split(r"\{[^{}]*\}", s):
        ra |= cum(am_tiet(doan))
    return ra


def chuoi_bao_cao(o):
    if isinstance(o, dict):
        for v in o.values():
            yield from chuoi_bao_cao(v)
    elif isinstance(o, list):
        for v in o:
            yield from chuoi_bao_cao(v)
    elif isinstance(o, str):
        yield o


def cum_bao_cao(bc) -> set[int]:
    ra: set[int] = set()
    for s in chuoi_bao_cao(bc):
        ra |= cum(am_tiet(s))
    return ra


# ------------------------------------------------------------------ bộ lá mẫu + bộ chạy
def la_mau(so_la: int) -> list[tuple[dt.date, int, str]]:
    cases = json.loads((GOC / "fixtures" / "golden" / "lasotuvi_1000.json").read_text("utf-8"))["cases"]
    return [(dt.date.fromisoformat(n), ti, "nam" if gt == 1 else "nu") for n, ti, gt, *_ in cases[:so_la]]


def tuoi(d: dt.date) -> int:
    return max(NGAY_XEM.year - d.year - ((NGAY_XEM.month, NGAY_XEM.day) < (d.month, d.day)), 0)


def chay_tuvi(d: dt.date, ti: int, gt: str) -> dict:
    from app.luangiai import tuvi_doi_song as tvd
    return tvd.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, NGAY_XEM, gon_tre=True)


def chay_battu(d: dt.date, ti: int, gt: str) -> dict:
    from app.luangiai import battu_doi_song as btd
    gio, phut = (0, 30) if ti == 0 else (23, 30) if ti == 12 else (2 * ti, 0)
    return btd.lap({"lich": dt.datetime(d.year, d.month, d.day, gio, phut), "gioi_tinh": gt}, NGAY_XEM,
                   tom_tat_kieu="hop", tom_nho=True, gon_tre=True)


def chay_la_so(d: dt.date, ti: int, gt: str) -> dict:
    from app import tuvi_api as api
    gio, phut = (0, 30) if ti == 0 else (23, 30) if ti == 12 else (2 * ti, 0)
    return api.api_an_sao(api.TuanTrietInput(birth_date=d, birth_time=f"{gio:02d}:{phut:02d}", gender=gt,
                                             vung="north"))


CHAY = {"tuvi": chay_tuvi, "battu": chay_battu, "tuvi_la_so": chay_la_so}
# Bộ chạy là BÀI LUẬN (có hộp, bộ lọc Tầng 2, bài cho trẻ) — cửa 1 và 5 của `cua_kb.py` chỉ xét các bộ này.
BO_LUAN = ("tuvi", "battu")


def nguon(bo: str, la: list[tuple[dt.date, int, str]]):
    """→ (nhãn để báo lỗi, hàm dựng đầu ra, có phải bài cho trẻ) cho từng "bài" của bộ chạy."""
    if bo == "tuvi_trang":
        from app.kb import trang
        for t in trang.danh_sach():
            if t["loai"] in LOAI_TRANG_TUVI:
                yield f"{t['loai']}/{t['slug']}", (lambda t=t: trang.lay(t["loai"], t["slug"])), False
        return
    if bo in ("tuvi_hoi", "battu_hoi"):
        sys.path.insert(0, str(GOC))
        from tests import _dau_ra as dr  # noqa: PLC0415
        mon = bo.split("_")[0]
        client = dr.may_khach()
        with dr.dong_bang():
            for luot in dr.luot_goi(client):
                if luot[0].startswith(f"hoi.{mon}."):
                    yield luot[0], (lambda luot=luot: json.loads(dr.goi(client, luot)[1])), False
        return
    for d, ti, gt in la:
        yield f"{d} ti={ti} {gt}", (lambda d=d, ti=ti, gt=gt: CHAY[bo](d, ti, gt)), tuoi(d) < 16


def do(bo: str, la: list[tuple[dt.date, int, str]]) -> dict:
    """→ {tệp: {đường dẫn: [số bài hiện, số bài hiện ở trẻ < 16]}} + thống kê bộ lọc Tầng 2."""
    from app.luangiai import doi_song_khuon as kh

    kb = {}
    for tep in BO_CHAY[bo]:
        p = DATA / tep
        if p.exists():
            kb[tep] = [(d, s, cum_kb(s), len(am_tiet(s))) for d, s in chuoi_kb(json.loads(p.read_text("utf-8")))]
    dem = {tep: collections.Counter() for tep in kb}
    dem_tre = {tep: collections.Counter() for tep in kb}
    # Số bài câu hiện trong CHƯƠNG TRẢ SAO (từ chương 2 — chương 1 miễn phí, SAO-2): soát những câu người dùng trả tiền đọc
    # trước. Chỉ bộ bài luận có `chuong`.
    dem_sao = {tep: collections.Counter() for tep in kb}

    # Bộ lọc Tầng 2 lúc chạy (NL-1) âm thầm bỏ hộp: ghi lại hộp nào bị bỏ, ở bài người lớn hay bài cho trẻ.
    bi_bo = {"lon": collections.Counter(), "tre": collections.Counter()}
    vi_du: dict[str, str] = {}
    goc = kh.chan_tang_2

    def boc(bc):
        truoc = {id(h): h for noi in [bc, *(bc.get("chuong") or [])] for k in ("cot_loi", "hop")
                 for h in (noi.get(k) or []) if isinstance(h, dict)}
        n = goc(bc)
        sau = {id(h) for noi in [bc, *(bc.get("chuong") or [])] for k in ("cot_loi", "hop") for h in (noi.get(k) or [])}
        nhom = "tre" if bc.get("vai_doc") == "cha_me" else "lon"
        for i, h in truoc.items():
            if i not in sau:
                ma = re.sub(r"\d{4}", "N", str(h.get("ma_mau") or h.get("tieu_de") or "?"))
                bi_bo[nhom][ma] += 1
                vi_du.setdefault(ma, f"{h.get('tieu_de', '')} — {h.get('noi_dung', '')}"[:200])
        return n

    kh.chan_tang_2 = boc
    so_tre = loi = so_bai = 0
    try:
        for i, (nhan, dung, tre) in enumerate(nguon(bo, la)):
            so_bai += 1
            try:
                bc = dung()
            except Exception as e:  # noqa: BLE001 — một lá lỗi không làm hỏng cả lượt đo; đếm và báo
                loi += 1
                print(f"  ! {bo} {nhan}: {type(e).__name__}: {e}", file=sys.stderr)
                continue
            so_tre += tre
            cb = cum_bao_cao(bc)
            cs = cum_bao_cao((bc.get("chuong") or [])[1:]) if isinstance(bc, dict) else set()
            for tep, ds in kb.items():
                for duong, _s, c, n in ds:
                    if n >= NGAN and c and len(c & cb) >= NGUONG * len(c):
                        dem[tep][duong] += 1
                        if tre:
                            dem_tre[tep][duong] += 1
                        if cs and len(c & cs) >= NGUONG * len(c):
                            dem_sao[tep][duong] += 1
            if (i + 1) % 100 == 0:
                print(f"  {bo}: {i + 1}", file=sys.stderr)
    finally:
        kh.chan_tang_2 = goc
    return {
        "bo": bo, "so_la": so_bai - loi, "so_tre": so_tre, "loi": loi,
        "tep": {tep: {"cau": {d: [dem[tep][d], dem_tre[tep][d], dem_sao[tep][d]] for d, _s, _c, n in ds if n >= NGAN},
                      "ngan": sum(1 for *_x, n in ds if n < NGAN)} for tep, ds in kb.items()},
        "tang_2_bo": {k: dict(v.most_common()) for k, v in bi_bo.items()},
        "tang_2_vi_du": vi_du,
    }


# ------------------------------------------------------------------ ghi kết quả
def tang(n: int, so_la: int) -> str:
    """Tầng soát theo độ phơi: nhiều (≥ 5 % bài) · vừa (≥ 0,5 %) · hiếm (> 0) · không hiện."""
    return "khong" if n == 0 else "nhieu" if n >= 0.05 * so_la else "vua" if n >= 0.005 * so_la else "hiem"


def ghi(kq: list[dict]) -> None:
    RA.mkdir(parents=True, exist_ok=True)
    dong = ["# Độ phơi của kho tri thức", "",
            "> Dựng bằng `engine/scripts/do_phoi_kb.py` — KHÔNG sửa tay. Mỗi câu KB được đếm số bài luận mẫu nó hiện ra.",
            f"> Ngày xem cố định {NGAY_XEM.isoformat()}, bộ lá `fixtures/golden/lasotuvi_1000.json`. Câu dưới {NGAN} âm tiết",
            "> (nhãn, tên mục) không đo. Tệp không có trong bảng = chưa có bộ chạy, KHÔNG phải \"không hiện\".", "",
            "Tầng: **nhiều** = hiện ở ≥ 5 % bài · **vừa** = ≥ 0,5 % · **hiếm** = có hiện · **không hiện** = 0 bài.",
            "Soát theo tầng: nhiều → hai lượt độc lập; vừa → một lượt; hiếm → một lượt, mẫu nhỏ; không hiện → không soát,",
            "xem là KB thừa hay engine thiếu nhánh.", ""]
    for r in kq:
        dong += [f"## {TEN_BO[r['bo']]} — {r['so_la']} bài ({r['so_tre']} bài cho trẻ chưa đủ 16 tuổi)", "",
                 "| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) "
                 "| Câu hiện trong chương trả Sao |",
                 "|---|---|---|---|---|---|---|---|---|"]
        for tep, t in r["tep"].items():
            c = collections.Counter(tang(n, r["so_la"]) for n, *_ in t["cau"].values())
            ds = sorted((n for n, *_ in t["cau"].values()), reverse=True)
            tong, luy, k80 = sum(ds), 0, 0
            for k80, n in enumerate(ds, 1):
                luy += n
                if luy >= 0.8 * tong:
                    break
            dong.append(f"| `{tep}` | {len(ds)} | {c['nhieu']} | {c['vua']} | {c['hiem']} | {c['khong']} | "
                        f"{k80 if tong else 0} câu | {t['ngan']} | "
                        f"{sum(1 for v in t['cau'].values() if len(v) > 2 and v[2]) if r['bo'] in BO_LUAN else '—'} |")
            (RA / f"{r['bo']}__{tep}").write_text(
                json.dumps({"_ghi_chu": "Dựng bằng scripts/do_phoi_kb.py — [số bài hiện, trong đó bài cho trẻ < 16, số bài hiện trong chương trả Sao].",
                            "bo": r["bo"], "so_la": r["so_la"], "so_tre": r["so_tre"], "cau": t["cau"]},
                           ensure_ascii=False, indent=0, sort_keys=True) + "\n", "utf-8")
        dong.append("")
        if r["bo"] not in BO_LUAN:
            continue
        for nhom, ten in (("lon", "bài người lớn"), ("tre", "bài cho trẻ chưa đủ 16 tuổi")):
            bo = r["tang_2_bo"][nhom]
            dong += [f"### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — {ten}: {sum(bo.values())} lượt, {len(bo)} loại hộp", ""]
            if bo:
                dong += ["| Mã hộp (năm → N) | Số bài | Ví dụ |", "|---|---|---|"]
                dong += [f"| `{ma}` | {n} | {r['tang_2_vi_du'].get(ma, '').replace('|', '/')} |"
                         for ma, n in list(bo.items())[:25]]
                if len(bo) > 25:
                    dong.append(f"| … còn {len(bo) - 25} loại | | |")
                dong.append("")
    (RA / "tang_2_bo.json").write_text(
        json.dumps({r["bo"]: {"so_la": r["so_la"], "so_tre": r["so_tre"], **r["tang_2_bo"]} for r in kq if r["bo"] in BO_LUAN},
                   ensure_ascii=False, indent=1, sort_keys=True) + "\n", "utf-8")
    BAO_CAO.write_text("\n".join(dong) + "\n", "utf-8")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--so-la", type=int, default=1000)
    ap.add_argument("--bo", nargs="*", default=list(BO_CHAY))
    ap.add_argument("--khong-ghi", action="store_true")
    a = ap.parse_args()
    la = la_mau(a.so_la)
    kq = [do(bo, la) for bo in a.bo]
    for r in kq:
        print(f"{r['bo']}: {r['so_la']} bài, {r['so_tre']} trẻ, {r['loi']} lỗi; Tầng 2 bỏ: "
              f"lớn {sum(r['tang_2_bo']['lon'].values())}, trẻ {sum(r['tang_2_bo']['tre'].values())}")
        for tep, t in r["tep"].items():
            c = collections.Counter(tang(n, r["so_la"]) for n, *_ in t["cau"].values())
            print(f"  {tep}: {len(t['cau'])} câu — nhiều {c['nhieu']}, vừa {c['vua']}, hiếm {c['hiem']}, không {c['khong']}")
    if not a.khong_ghi:
        ghi(kq)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
