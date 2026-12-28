# -*- coding: utf-8 -*-
"""UI-6 — soạn bản phủ cho một ngôn ngữ mới theo LÔ: tách câu cần viết (kèm câu Việt + câu Anh + chỗ đứng của câu) → người / máy viết từng
lô → gộp lại thành `kb/data/<ngôn ngữ>/…` khi qua bộ kiểm. Câu trùng nhau chỉ viết một lần.

    PYTHONPATH=. python scripts/dich_lo.py tach --nn ko --mang battu --ra <thư mục>        # lo-01.json … + so.json (sổ đường dẫn)
    PYTHONPATH=. python scripts/dich_lo.py kiem --nn ko --ra <thư mục> [--lo 03]            # đọc lo-03.ra.json, in lỗi
    PYTHONPATH=. python scripts/dich_lo.py gop  --nn ko --ra <thư mục>                      # ghi bản phủ
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.kb import nap  # noqa: E402

TEP = {
    "ten": ["ten_en.json"],
    "lich": ["hoang_lich_kb.json", "truong_phai.json", "trach_nhat_hiep_ky_kb.json", "tuoi_dan_gian_kb.json", "loi/lich.json", "loi/nhip_ngay.json"],
    "battu": ["battu_kb.json", "battu_doi_song_kb.json", "battu_dieu_hau.json", "battu_luan_hoi_kb.json", "battu_ban_do_kb.json", "battu_trich_thien_tuy_bo_chu.json",
              "chu_y_kb.json", "loi_tre_kb.json", "kinhdich_kb.json", "hoan_canh_kb.json", "tuoi_cao_kb.json", "suc_khoe_kb.json", "go_nut_doi_song_kb.json", "y_dinh_chung.json", "ung_dung_co_dien_kb.json",
              "chan_dung_kb.json", "giao_thoa_kb.json", "loi/chan_dung.json", "sao_han_kb.json", "nhat_quan_kb.json", "tu_dien.json", "loi_khuon.json", "loi/battu.json", "loi/battu_doi_song.json", "loi/hoi_battu.json",
              "loi/can_cu_sach.json", "loi/co.json", "loi/sach_ghi.json", "loi/khung.json", "loi/nl1.json", "loi/loi_cao_tuoi.json", "loi/hoi_chuan.json",
              "loi/an_toan_mem.json", "loi/http_loi.json"],
    "tuvi": ["tuvi_kb.json", "tuvi_doi_song_kb.json", "tuvi_cach_cuc.json", "tuvi_y_bo_sung.json", "tuvi_co_thu.json", "tuvi_luan_hoi_kb.json", "tuvi_phi_hoa_kb.json",
             "tuvi_sao_luu_kb.json", "tuvi_ban_do_kb.json", "tuvi_hai_nguoi_kb.json", "tuvi_cung_sao_menh_kb.json", "tuvi_tro_luc_kb.json", "loi/tuvi.json",
             "loi/tuvi_v2.json", "loi/tuvi_doi_song.json", "loi/hoi_tuvi.json", "loi/tuvi_nhin_lai.json", "loi/sach_xua_tuvi.json"],
    # BA-3 (28/12/2026). Mục dạng (tệp, mẫu đường dẫn) = chỉ lấy phần trang dùng tới, đo bằng đầu ra thật.
    "tarot": ["tarot_kb.json", "tarot_an_phu_nguoc_kb.json", "loi/tarot_la_doi.json", "loi/tarot_lap_lai.json", "loi/chang3.json", ("loi_khuon.json", r"tarot")],
    "thoi_gian": ["loi/thoi_gian.json", "loi/chin_muoi_ngay.json", "thoi_gian_lop_kb.json", "nam_tong_quan_kb.json", "ke_hoach_thang_kb.json", "loi/nam_tuoi.json",
                  ("thanso_ban_do.json", r"(thang_hop|nhom_viec|nam_doc_thang)\."), ("chiem_tinh_du_bao_kb.json", r"(loi|cham_tinh_chat|diem_y)\."),
                  ("chiem_tinh_goc_chieu_kb.json", r"loai_goc\.\w+\.ten$"), ("chiem_tinh_hanh_tinh_cung_kb.json", r"(hanh_tinh\.\w+\.ten$|cung_hoang_dao\.\w+\.ten$|loi\.)"),
                  ("loi/phongthuy.json", r"pt\.(thang_ten|ngay|lx|sao|huong|phuong)")],
    # BA-9 (28/12/2026): trang Thần số (Phillips + Pitago) và hỏi đáp của nó; hợp đôi, số kép Chaldea, Hôm nay chưa mở nên không vào.
    "thanso": ["thanso_meanings.json", "thanso_depth.json", "thanso_chan_dung.json", "thanso_chi_so_phu.json", "thanso_chi_so_ten.json", "thanso_bieu_do.json",
               "thanso_ban_do.json", "thanso_phillips_kb.json", "thanso_da_phai_kb.json", "thanso_noi_dau.json", "thanso_do_thi.json", "thanso_giai_thich.json",
               "thanso_xu_ly.json", "thanso_sach_co_dien.json", "thanso_linh_vuc.json", "loi/thanso.json", "loi/thanso_ten.json", "loi/hoi_thanso.json",
               "loi/truc_quan_thanso.json", ("loi_khuon.json", r"thanso\."), ("bo_sung_so.json", r"trang\.so-\d\.trich_dan\.2\.nghia"), ("tu_dien.json", r"muc\.")],
    # BA-4 (28/12/2026)
    "ky_mon": ["ky_mon_kb.json", "chuyen_nghia_kb.json", "loi/ky_mon.json", ("ten_en.json", r"ky_mon\.")],
    # BA-5 (28/12/2026): công cụ gieo quẻ (trang 64 quẻ của ba bản chưa mở nên `bo_sung_que` không vào).
    "kinhdich": [("loi/kinhdich.json", r"(?!trang_kd)"), "loi/hoi_kinhdich.json", "kinhdich_doi_song.json", "kinhdich_tra_loi.json", "kinhdich_luc_hao_thuc_chien.json",
                 ("kinhdich_kb.json", r"."), "kinhdich_hao.json", ("ten_en.json", r"kinhdich\."), ("loi_khuon.json", r"kd\."), ("tu_dien.json", r"muc\.")],
    # BA-6 (28/12/2026): công cụ Phong thuỷ (trang dấu hiệu, cung phi, hướng xấu năm của ba bản chưa mở).
    "phongthuy": ["loi/phongthuy.json", "loi/hoi_phongthuy.json", "phongthuy_doi_song.json", "phongthuy_hoi_gi_kb.json", "phongthuy_do_thi.json", "phongthuy_tam_yeu.json",
                  "phongthuy_tham_thi_trach_van.json", "phongthuy_kb.json", "phongthuy_huyen_khong.json", ("ten_en.json", r"phongthuy\."), ("loi_khuon.json", r"pt\."),
                  ("tu_dien.json", r"muc\.")],
    # BA-7 (28/12/2026): công cụ Nhân tướng (trang bộ vị, đồ hình của ba bản chưa mở; đo trên ảnh có đủ lời nhưng chưa bật).
    "nhan_tuong": ["nhan_tuong_kb.json", "loi/nhan_tuong.json", "tuong_menh_doi_chieu_kb.json", "tuong_do_anh_kb.json"],
    # BA-8 (28/12/2026): công cụ Chỉ tay.
    "chi_tay": ["chi_tay_kb.json", "loi/chi_tay.json", "chi_tay_tay_kb.json", "chitay_phuong_tay_kinh_dien.json"],
    # BA-10 (28/12/2026): công cụ Chiêm tinh (12 trang cung hoàng đạo chưa mở). Kho vận hạn 724 mục viết riêng ở lượt sau.
    "chiem_tinh": ["chiem_tinh_hanh_tinh_cung_kb.json", "chiem_tinh_nha_kb.json", "chiem_tinh_goc_chieu_kb.json", "chiem_tinh_cap_goc_kb.json", "chiem_tinh_noi_bat_kb.json",
                   "chiem_tinh_hanh_tinh_nha_kb.json", "chiem_tinh_van_han_kb.json", "chiem_tinh_du_bao_kb.json", "chiem_tinh_nhip_thang_kb.json", "chiem_tinh_hop_doi_kb.json",
                   "astro_east_west_bridge_kb.json", ("chiem_tinh_transit_kb.json", r"doc_them\.")],
}
# Mã trong tệp dùng chung mà các mảng trên không đọc (khuôn câu của Tarot, Thần số; thuật ngữ của mảng khác).
BO = {"loi_khuon.json": ("tarot", "thanso", "thanso_en", "tarot", "pt.", "kd.", "_"), "loi/khung.json": (), "ten_en.json": ("phongthuy", "kinhdich", "ky_mon", "thanso", "tarot")}
MO_DUN_TU_DIEN = {"tuvi", "battu", "chung", "lich"}
KHONG_DICH = {"ma_mau", "slug", "source_id", "school_id", "_trang_thai", "trang_thai", "_ghi_chu", "_nguon", "_duyet_en", "_duyet", "nguon_ma", "pinyin", "han", "trich", "nguyen_van", "loai"}
VIET = re.compile(r"[ăâđêôơưĂÂĐÊÔƠƯàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]")
BIEN = re.compile(r"\{[^{}]*\}")
SO = re.compile(r"\d+")
LATIN = re.compile(r"[A-Za-z]{3,}")
DUOC = {"hieuban", "pdf", "http", "https", "www", "com", "qr", "ai", "email", "gmt", "utc", "excel", "gps"}
CO = 21000
# Từ khoá để hiểu CÂU HỎI (khớp với câu Việt chuẩn sau khi `hoidap/hieu_ban_ngu.py` đổi câu bản ngữ) và mã cung: không vào bản phủ.
# Từ khoá bản ngữ của các mục `hoi` được cất riêng cho bộ hiểu câu.
CAU_HOI = re.compile(r"^(chu_y_kb:(hoi|hoi_lo|van_han)\.|loi_tre_kb:hoi_chu_de|chu_y_kb:.*\.(cung_xem|cung_con))")


def la_cau_hoi(t: str, d) -> bool:
    return bool(CAU_HOI.match(f"{t[:-5]}:{'.'.join(map(str, d))}"))




def la(goc, phu, d=()):  # (đường, câu Việt | None, câu Anh)
    if isinstance(phu, dict):
        for k, v in phu.items():
            if (k in KHONG_DICH and not isinstance(v, dict)) or k == "_ghi_chu_en" or (k == "ma" and isinstance(v, str)):      # "ma" còn là mã sao Thiên Mã / Đinh Mã: khi ấy là một mục
                continue
            yield from la(goc.get(k) if isinstance(goc, dict) else None, v, (*d, k))
    elif isinstance(phu, list):
        for i, v in enumerate(phu):
            yield from la(goc[i] if isinstance(goc, list) and i < len(goc) else None, v, (*d, i))
    elif phu is None or (isinstance(phu, str) and phu.strip()):
        yield d, goc if isinstance(goc, str) else None, phu


def nguon(mang: str):
    for t in TEP[mang]:
        t, mau = (t, None) if isinstance(t, str) else t
        p = nap.DATA / "en" / t if t != "ten_en.json" else nap.DATA / t      # bảng tên: tệp gốc đã là bản Anh
        en = json.loads(p.read_text(encoding="utf-8"))
        vi = {} if t == "ten_en.json" else json.loads((nap.DATA / t).read_text(encoding="utf-8")) if (nap.DATA / t).exists() else {}
        for d, v, e in la(vi, en):
            if mau and not re.match(mau, ".".join(map(str, d))):
                continue
            if not mau and t in BO and str(d[0]).startswith(BO[t] or ("\0",)):
                continue
            if t == "kinhdich_kb.json" and not mau and (d[0] != "mau" or d[1] not in ("an_toan", "tu_choi", "dan_huong", "chia_buon")):
                continue
            if t == "tu_dien.json" and d[0] == "muc" and vi["muc"][d[1]].get("mo_dun") not in (MO_DUN_TU_DIEN if mang not in ("kinhdich", "phongthuy", "thanso") else {mang}):
                continue
            yield t, d, v, e


def co_roi(nn: str, t: str, d) -> bool:
    p = nap.DATA / nn / t
    x = _nho.setdefault(p, json.loads(p.read_text(encoding="utf-8")) if p.exists() else {})
    for k in d:
        try:
            x = x[k]
        except (KeyError, IndexError, TypeError):
            return False
    return True


_nho: dict = {}


def tach(nn: str, mang: str, ra: Path, con: bool = False) -> None:
    ra.mkdir(parents=True, exist_ok=True)
    so: dict[str, list] = {}
    thay: dict[tuple, str] = {}
    muc: list[dict] = []
    for t, d, v, e in (x for m in mang.split(",") for x in nguon(m)):
        if con and (co_roi(nn, t, d) or la_cau_hoi(t, d)):
            continue
        if e is None:
            so.setdefault("null", []).append([t, list(d)])
            continue
        k = (v, e)
        if k not in thay:
            thay[k] = f"{len(muc):05d}"
            muc.append({"i": thay[k], "o": f"{t[:-5]}:{'.'.join(map(str, d))}"[:110], **({"vi": v} if v else {}), "en": e})
        so.setdefault(thay[k], []).append([t, list(d)])
    lo, dai, n = [], 0, 1
    for m in [*muc, None]:
        if m is None or dai + len(m["en"]) > CO:
            (ra / f"lo-{n:02d}.json").write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in lo) + "\n]\n", encoding="utf-8")
            lo, dai, n = [], 0, n + 1
        if m:
            lo.append(m)
            dai += len(m["en"])
    (ra / "so.json").write_text(json.dumps(so, ensure_ascii=False), encoding="utf-8")
    print(nn, mang, len(muc), "câu,", n - 1, "lô")


def loi_cau(nn: str, m: dict, s) -> str | None:
    if not isinstance(s, str) or not s.strip():
        return "trống"
    if m["en"].startswith("/") and s in (m["en"], m.get("vi")) or m["en"] == "NOI":
        return None
    if re.fullmatch(r"/?[a-z0-9]+(?:[_-][a-z0-9]+)*", m["en"]) and s == m["en"] == m.get("vi", m["en"]):      # mã nội bộ, đường dẫn: giữ nguyên
        return None
    if sorted(set(BIEN.findall(s))) != sorted(set(BIEN.findall(m["en"]))):
        return f"biến khác: cần {sorted(set(BIEN.findall(m['en'])))}"
    if VIET.search(s):
        return "còn chữ Việt"
    lat = [w for w in LATIN.findall(BIEN.sub("", s)) if w.lower() not in DUOC]
    if lat:
        return f"còn chữ Latin {lat[:3]}"
    so_en, so_s = set(SO.findall(BIEN.sub("", m["en"]))), set(SO.findall(BIEN.sub("", s)))
    if so_s - so_en - set(SO.findall(m.get("vi", ""))) - {"1925", "119", "109"} and not re.search(r"[A-Z][a-z]+|-", m["en"]):
        return f"con số lạ {sorted(so_s - so_en)[:3]}"
    if nn == "zh-hant" and re.search(r"[这个们说时间会过还没开关发长对应该让给种样体两点从东车门问题为与仅]", re.sub("[個關發長對應該讓給種樣體兩點從東車門問題為與僅沒開還過會時間說們這]", "", s)):
        bad = [c for c in s if c in "这个们说时间会过还没开关发长对应该让给种样体两点从东车门问题为与仅" and c not in "應該給種應"]
        gian = [c for c in bad if c in "这个们说时会过还没开关发长对应该让种样体两点从东车门问题为与仅" and c not in "沒開"]
        if gian:
            return f"chữ giản thể {gian[:4]}"
    if nn == "ko" and not re.search(r"[가-힣\d%{]", s) and len(s) > 2 and re.search(r"\w", s):
        return "không có chữ Hàn"
    if nn == "ko" and re.search(r"습니다|합니다", s) and not re.search(r"요", s) and False:
        return "giọng"
    return None


def cac_lo(ra: Path, lo: str | None):
    for p in sorted(ra.glob("lo-??.json")):
        if lo and p.stem != f"lo-{lo}":
            continue
        q = p.with_name(p.stem + ".ra.json")
        yield p, json.loads(p.read_text(encoding="utf-8")), (json.loads(q.read_text(encoding="utf-8")) if q.exists() else None)


def kiem(nn: str, ra: Path, lo: str | None) -> int:
    tong = 0
    for p, muc, d in cac_lo(ra, lo):
        if d is None:
            print(p.stem, "CHƯA CÓ")
            tong += 1
            continue
        for m in muc:
            if CAU_HOI.match(m["o"]) or m["en"] in ("tiet", "trung_khi"):
                continue
            e = loi_cau(nn, m, d.get(m["i"]))
            if e:
                tong += 1
                print(f"{p.stem} {m['i']} {e} | {str(d.get(m['i']))[:80]}")
    print("lỗi:", tong)
    return tong


def dat(cay: dict, d: list, v) -> None:
    """Đặt lá vào cây dict; danh sách tạm ghi bằng khoá số rồi `dung_cay` đổi lại."""
    for k in d[:-1]:
        cay = cay.setdefault(k, {})
    cay[d[-1]] = v


def dung_cay(x):
    if not isinstance(x, dict):
        return x
    if x and all(isinstance(k, int) for k in x):
        return [dung_cay(x.get(i, {})) for i in range(max(x) + 1)]
    return {k: dung_cay(v) for k, v in x.items()}


def sau(cu, moi):
    """Gộp sâu: khoá mới chồng lên, khoá cũ giữ; danh sách gộp theo vị trí (`{}` = vị trí chưa có câu trong lượt này)."""
    if isinstance(cu, dict) and isinstance(moi, dict):
        return {**cu, **{k: sau(cu[k], v) if k in cu else v for k, v in moi.items()}}
    if isinstance(cu, list) and isinstance(moi, list):
        return [sau(cu[i], moi[i]) if i < min(len(cu), len(moi)) else (cu if i < len(cu) else moi)[i] for i in range(max(len(cu), len(moi)))]
    return cu if moi == {} else moi


def gop(nn: str, ra: Path) -> int:
    if kiem(nn, ra, None):
        return 1
    so = json.loads((ra / "so.json").read_text(encoding="utf-8"))
    tep: dict[str, dict] = {}
    hoi: dict[str, list] = {}
    for t, d in so.pop("null", []):
        dat(tep.setdefault(t, {}), d, None)
    for _, muc, d in cac_lo(ra, None):
        for m in muc:
            for t, duong in so[m["i"]]:
                if la_cau_hoi(t, duong):
                    if duong[0] == "hoi":
                        hoi.setdefault(duong[1], []).append(d[m["i"]])
                    continue
                dat(tep.setdefault(t, {}), duong, d[m["i"]])
    if hoi:
        q = nap.DATA / nn / "tu_khoa_hoi.json"
        q.write_text(json.dumps(hoi, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for t, cay in tep.items():
        q = nap.DATA / nn / t
        cu = json.loads(q.read_text(encoding="utf-8")) if q.exists() else {}
        q.parent.mkdir(parents=True, exist_ok=True)
        q.write_text(json.dumps({"_trang_thai": "bien_tap", **sau(cu, dung_cay(cay))}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print("ghi", nn, t)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("viec", choices=("tach", "kiem", "gop"))
    ap.add_argument("--nn", required=True)
    ap.add_argument("--mang")
    ap.add_argument("--ra", type=Path, required=True)
    ap.add_argument("--lo")
    ap.add_argument("--con", action="store_true", help="tach: chỉ câu chưa có trong bản phủ")
    a = ap.parse_args()
    if a.viec == "tach":
        tach(a.nn, a.mang, a.ra, a.con)
        return 0
    return bool(kiem(a.nn, a.ra, a.lo)) if a.viec == "kiem" else gop(a.nn, a.ra)


if __name__ == "__main__":
    raise SystemExit(main())
