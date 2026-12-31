# -*- coding: utf-8 -*-
"""BN-3 — công cụ của PHIÊN AGENT HẰNG TUẦN (skill `.claude/skills/bo-nao-tuan`, docs/BO-NAO-TU-CAI-TIEN.md mục 3.4).

    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py hang-doi <tệp số.json>
    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py loi ds.bt.van_han [--toi-da 12]
    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py tan-suat ds.bt.su_nghiep.tai_sinh_quan.manh
    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py kiem-ke [--mang battu|tuvi] [--ghi]

`hang-doi`: tệp JSON {"nhom": [...dòng của bn_phieu_theo_nhom...], "hoi": [...loại câu hỏi không phủ...]} → hàng đợi ≤ 5
mục bằng ĐÚNG luật của engine (luangiai/bo_nao.py — một nguồn với khung "Hàng đợi tuần này" ở /quan-tri/hoc), kèm tệp
kho tri thức gợi ý. Tệp số chỉ chứa con số tổng; để NGOÀI repo (repo công khai), không commit.

`loi`: hiện LỜI người đọc đã thấy dưới một nhóm mã — dựng lại báo cáo trên đầu vào CỐ ĐỊNH của golden mã kiểm chứng
(tests/_ma_mau_dau_vao.py; không dữ liệu người dùng) rồi lọc hộp có mã thuộc nhóm. Dùng để đọc lại lời trước khi sửa KB.

`tan-suat`: một mã hộp Bát tự xuất hiện ở bao nhiêu phần trăm lá số ngẫu nhiên (hạt giống cố định), chia theo sức
tự thân. Hộp phát cho quá nhiều người là hộp chung chung — khi ấy lỗi nằm ở ĐIỀU KIỆN sinh hộp, sửa câu chữ không chữa
được (bài học phiên thử 2026-12-31).

`kiem-ke` (BN-3b): đo MỌI hộp Bát tự trên 2.000 lá ngẫu nhiên → hộp nói điều cụ thể (điểm mạnh / lưu ý / cốt lõi) mà phát
cho hơn 25 % người đọc là "hộp đại trà". Đây là tín hiệu KHÔNG cần phiếu bấm (lượng truy cập thấp thì phiếu không đủ mẫu).
Sổ nợ `fixtures/bo_nao/hop_dai_tra.json` ghi tên từng hộp — chỉ được giảm (test `test_bn3b_hop_dai_tra.py`): hộp mới
vượt ngưỡng thì CI đỏ; hộp đã siết xong phải gỡ khỏi sổ. `hang-doi` lấy sổ này lấp chỗ trống khi phiếu chưa đủ 5 mục —
mục `hop_dai_tra` CHỈ có ở script này (khung "Hàng đợi tuần này" ở /quan-tri/hoc chưa hiện loại này).

Công cụ chỉ ĐỌC (trừ `kiem-ke --ghi` ghi lại sổ nợ). Sửa lời vẫn theo skill kho tri thức, qua PR, người duyệt đọc (tầng HỌC: máy không tự sửa KB)."""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
if str(GOC) not in sys.path:
    sys.path.insert(0, str(GOC))

from app.luangiai import bo_nao  # noqa: E402

# Một nguồn với web/lib/kb-cua-ma.ts (test engine kiểm tệp có thật; đổi bảng bên này thì đổi cả bên kia).
KB_THEO_MANG = {
    "tuvi": "tuvi_doi_song_kb.json", "bt": "battu_doi_song_kb.json", "phongthuy": "phongthuy_doi_song.json",
    "kinhdich": "kinhdich_doi_song.json", "thanso": "thanso_ban_do.json", "nhantuong": "nhan_tuong_kb.json",
    "chan_dung": "chan_dung_net_kb.json", "tarot": "tarot_kb.json", "giao_thoa": "giao_thoa_kb.json",
    "tgt": "thoi_gian_lop_kb.json", "tam_tai": "co_van_tam_tai_kb.json", "tro_luc": "tuvi_tro_luc_kb.json",
    "chiem_tinh": "chiem_tinh_noi_bat_kb.json",
    "duong_bay": "tuvi_phi_hoa_kb.json",        # chương Đường bay của Tử vi lấy lời ở kho phi hoá
}
KB_THEO_LOAI = {"phi_hoa": "tuvi_phi_hoa_kb.json", "nhip_3_thang": "tuvi_phi_hoa_kb.json", "hai_nguoi": "tuvi_hai_nguoi_kb.json"}
_KHOA_TEP_SO = {"nhom", "hoi"}


def tep_kb(loai: str, nhom: str) -> str | None:
    """Tệp kho tri thức nên mở cho một nhóm mã; không suy được → None (không đoán)."""
    if loai != "doi_song":
        return KB_THEO_LOAI.get(loai)
    d = nhom.split(".")
    if len(d) < 2 or d[0] != "ds":
        return None
    return KB_THEO_MANG.get(d[1], KB_THEO_MANG["tuvi"])


def hang_doi(tep: Path) -> dict:
    so = json.loads(Path(tep).read_text(encoding="utf-8"))
    if not isinstance(so, dict) or set(so) - _KHOA_TEP_SO:
        la = sorted(set(so) - _KHOA_TEP_SO) if isinstance(so, dict) else ["(không phải object)"]
        raise ValueError(f"tệp số chỉ được có khoá {sorted(_KHOA_TEP_SO)}; thấy khoá lạ: {la}")
    kq = bo_nao.xep_hang(so.get("nhom") or [], so.get("hoi") or [])
    for m in kq["hang_doi"]:
        if m["loai"] == "kb_viet_lai":
            m["tep_kb"] = tep_kb(m.get("loai_phieu", "doi_song"), m["khoa"])
    kq["hang_doi"] += lap_cho_trong(kq["hang_doi"], so.get("nhom") or [])
    return kq


# ------------------------------------------------------------------ BN-3b: hộp đại trà (tín hiệu không cần phiếu)
SO_NO = GOC / "fixtures" / "bo_nao" / "hop_dai_tra.json"
NGUONG_DAI_TRA = 0.25
LOAI_CU_THE = ("diem_manh", "luu_y", "cot_loi")     # hộp nói điều cụ thể về người đọc; lời khuyên / thời điểm theo mức thì không xét


def _hop_cua(x, ra: list) -> None:
    if isinstance(x, dict):
        if x.get("ma_mau") and (x.get("tieu_de") or x.get("noi_dung")):
            ra.append(x)
        for v in x.values():
            _hop_cua(v, ra)
    elif isinstance(x, list):
        for v in x:
            _hop_cua(v, ra)


# Mỗi mảng: sổ nợ, tiền tố mã của chương KHÔNG xét (chép hộp chương khác / đổi theo NĂM XEM, không phải nét lá số),
# chương mảng đời phải còn hộp lưu ý khi ra "cần lưu ý", và cách dựng một báo cáo từ lá số ngẫu nhiên thứ i.
MANG_KIEM_KE = {
    "battu": {"tep": "hop_dai_tra.json", "bo": ("ds.bt.loi_khuyen.", "ds.bt.nam_nay.", "ds.bt.van_han."),
              "chuong": ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "quan_he", "ngu_hanh", "suc_khoe")},
    "tuvi": {"tep": "hop_dai_tra_tuvi.json", "bo": ("ds.loi_khuyen.", "ds.nam_nay.", "ds.van_han."),
             "chuong": ("su_nghiep", "tien_bac", "tinh_cam", "gia_dinh", "quan_he", "nha_cua", "suc_khoe", "duong_bay")},
}
CHUONG_BO = MANG_KIEM_KE["battu"]["bo"]
CHUONG_KHOA = MANG_KIEM_KE["battu"]["chuong"]
SO_LA_KIEM_KE = 2000      # 1.000 lá mỗi giới: sai số chuẩn quanh ngưỡng ~1,4 điểm % (300 lá thì sổ đổi theo hạt giống — soát #614)
NGAY_XEM_KIEM_KE = dt.date(2026, 12, 31)


def _bao_cao_ngau_nhien(mang: str, rd, i: int) -> tuple[str, dict]:
    """Báo cáo đời sống của lá số ngẫu nhiên thứ `i` (xen kẽ nữ / nam). Thứ tự rút số GIỮ NGUYÊN — đổi là đổi cả sổ nợ."""
    from app.luangiai import toan_bo  # noqa: PLC0415
    gt = "nam" if i % 2 else "nu"
    if mang == "battu":
        lich = dt.datetime(rd.randint(1965, 2005), rd.randint(1, 12), rd.randint(1, 28), rd.randint(0, 23), 30)
        return gt, toan_bo.battu({"lich": lich, "gioi_tinh": gt, "gio_ty": "da_ty", "tinh_trang": None}, ngay_xem=NGAY_XEM_KIEM_KE)
    ngay = dt.date(rd.randint(1965, 2005), rd.randint(1, 12), rd.randint(1, 28))
    return gt, toan_bo.tuvi({"ngay": ngay, "ti": rd.randint(0, 11), "gioi_tinh": gt, "tinh_trang": None}, ngay_xem=NGAY_XEM_KIEM_KE)


def kiem_ke(so_la: int = SO_LA_KIEM_KE, hat: int = 7, mang: str = "battu") -> dict:
    """Một lượt qua `so_la` lá ngẫu nhiên (hạt giống cố định) của một mảng (`battu` | `tuvi`) → hai sổ:
    `hop`: mã có ít nhất MỘT hộp (mã + tiêu đề) vượt ngưỡng (tỉ lệ tính riêng nam / nữ, lấy bên cao — hộp của một giới
    không bị chia đôi). Ngày xem cố định (`NGAY_XEM_KIEM_KE`): hộp Tuần / Triệt của Tử vi đổi theo tuổi lúc xem;
    `chuong_thieu`: số lá mà chương mảng đời ra "cần lưu ý" nhưng không còn hộp lưu ý nào (bài học soát #613)."""
    import collections  # noqa: PLC0415
    import random  # noqa: PLC0415
    import re  # noqa: PLC0415
    cau = MANG_KIEM_KE[mang]
    rd = random.Random(hat)
    dem = {"nam": collections.Counter(), "nu": collections.Counter()}
    n = collections.Counter()
    thieu: collections.Counter = collections.Counter()
    for i in range(so_la):
        gt, bc = _bao_cao_ngau_nhien(mang, rd, i)
        ra: list = []
        _hop_cua(bc, ra)
        n[gt] += 1
        # Đếm theo HỘP = (mã, tiêu đề): ở Tử vi một mã kiểm chứng gộp nhiều hộp khác lời (đường bay theo cung xuất phát,
        # Tuần / Triệt theo từng sao) — đếm theo mã thì gọi nhầm "đại trà" thứ không hộp nào vượt 10 % (soát #616).
        for hop_1 in {(re.sub(r"\d{4}", "N", h["ma_mau"]), re.sub(r"\d{4}", "N", str(h.get("tieu_de") or ""))) for h in ra
                      if h.get("loai") in LOAI_CU_THE and not h["ma_mau"].startswith(cau["bo"])}:
            dem[gt][hop_1] += 1
        for ch in bc.get("chuong", []):
            if ch.get("ma") in cau["chuong"] and ch.get("muc") == "can_chu_dong" and not any(
                    h.get("loai") == "luu_y" or (h.get("loai") == "cot_loi" and h.get("huong_xu_ly")) for h in ch.get("hop", [])):
                thieu[ch["ma"]] += 1
    hop: dict[str, float] = {}
    for khoa in set(dem["nam"]) | set(dem["nu"]):
        r = round(max(dem["nam"][khoa] / max(n["nam"], 1), dem["nu"][khoa] / max(n["nu"], 1)), 3)
        if r > NGUONG_DAI_TRA:
            hop[khoa[0]] = max(hop.get(khoa[0], 0.0), r)        # mã vào sổ với tỉ lệ của hộp (biến thể) phát nhiều nhất
    return {"mang": mang, "so_la": so_la, "nguong": NGUONG_DAI_TRA,
            "hop": dict(sorted(hop.items(), key=lambda kv: (-kv[1], kv[0]))), "chuong_thieu": dict(sorted(thieu.items()))}


def doc_so_no(mang: str | None = "battu") -> dict:
    """Sổ nợ của một mảng; `mang=None` → gộp `hop` của mọi mảng (cho hàng đợi)."""
    if mang is None:
        hop: dict = {}
        for m in MANG_KIEM_KE:
            hop.update(doc_so_no(m).get("hop", {}))
        return {"hop": hop, "chuong_thieu": {}}
    tep = SO_NO.parent / MANG_KIEM_KE[mang]["tep"]
    return json.loads(tep.read_text(encoding="utf-8")) if tep.exists() else {"hop": {}, "chuong_thieu": {}}


def lap_cho_trong(da_co: list[dict], nhom: list[dict]) -> list[dict]:
    """Hàng đợi từ phiếu chưa đủ `bo_nao.TOI_DA` mục → lấp bằng hộp đại trà trong sổ nợ. Xếp: hộp đã có người bấm
    "chưa đúng" trước (số người không đồng ý), rồi tới tần suất. Không lặp hộp đã nằm trong hàng đợi."""
    trong = bo_nao.TOI_DA - len(da_co)
    if trong <= 0:
        return []
    co = {m["khoa"] for m in da_co}
    kd_nhom = {str(x.get("nhom")): int(x.get("nguoi_khong_dong") or 0) for x in nhom if isinstance(x, dict)}

    def _kd(ma: str) -> int:
        """Số người không đồng ý của chính mã; nhóm phiếu dưới sàn không được trả về → lấy nhóm CHA gần nhất làm tín hiệu phụ."""
        doan = ma.split(".")
        for k in range(len(doan), 1, -1):          # Tử vi: chương là nhóm 2 đoạn (ds.tinh_cam); Bát tự: 3 đoạn (ds.bt.tinh_cam)
            ten = ".".join(doan[:k])
            if ten in kd_nhom and not bo_nao._la_ca_mang(ten):
                return kd_nhom[ten]
        return 0
    kd = {ma: _kd(ma) for ma in doc_so_no(None).get("hop", {})}
    ung = [(ma, r) for ma, r in doc_so_no(None).get("hop", {}).items() if ma not in co]
    ung.sort(key=lambda mr: (-kd.get(mr[0], 0), -mr[1], mr[0]))
    return [{"loai": "hop_dai_tra", "khoa": ma, "tan_suat": r, "khong_dong": kd.get(ma, 0), "tep_kb": tep_kb("doi_song", ma),
             "ly_do": f"hộp cụ thể phát cho {round(r * 100)} % lá số (ngưỡng {round(NGUONG_DAI_TRA * 100)} %)"}
            for ma, r in ung[:trong]]


def _bao_cao_mau(nhom: str):
    """Các báo cáo dựng trên đầu vào cố định có thể chứa mã của nhóm. Bát tự và Thần số dựng trực tiếp (không cần máy an
    sao); mảng khác đi qua bộ chụp golden đầy đủ (cần `engine/ziwei/node_modules`)."""
    from tests import _ma_mau_dau_vao as dv  # noqa: PLC0415
    from app.luangiai import ban_do_con_so, toan_bo  # noqa: PLC0415
    d = nhom.split(".")
    mang = d[1] if len(d) > 1 else ""
    if mang == "bt":
        for i, ca in enumerate(json.loads((dv.GOLDEN / "battu_doi_song.json").read_text(encoding="utf-8"))["cases"]):
            yield toan_bo.battu({"lich": dt.datetime.fromisoformat(ca["lich"]), "gioi_tinh": ca["gioi_tinh"],
                                 "gio_ty": ca.get("gio_ty", "da_ty"), "tinh_trang": ("co_doi", None, "doc_than")[i % 3]},
                                ngay_xem=dv.XEM)
        return
    if mang == "thanso":
        for y, m, ng in ((1988, 10, 24), (1975, 3, 9), (2001, 12, 31), (1960, 7, 7), (1993, 2, 28)):
            yield ban_do_con_so.bao_cao(["Nguyễn Đức Luân"], ng, m, y, dv.XEM, "tung_phan")
        return
    # Mảng khác: mượn bộ chụp golden — bắt lấy từng báo cáo ở lần gọi NGOÀI CÙNG của `_ma` (hàm ấy tự gọi lại chính nó).
    thu: list = []
    goc, trong = dv._ma, [False]

    def bat(x, ra):
        if trong[0]:
            return goc(x, ra)
        trong[0] = True
        try:
            thu.append(x)
            return goc(x, ra)
        finally:
            trong[0] = False

    dv._ma = bat
    try:
        dv.chup()
    finally:
        dv._ma = goc
    yield from thu


def loi_cua_nhom(nhom: str, toi_da: int = 12) -> list[dict]:
    """Hộp (mỗi mã một lần) có mã = nhóm hoặc bắt đầu bằng `nhóm.` — khớp theo ĐOẠN mã, không theo chuỗi con."""
    ra: dict[str, dict] = {}

    def di(x):
        if isinstance(x, dict):
            m = x.get("ma_mau")
            if isinstance(m, str) and (m == nhom or m.startswith(nhom + ".")) and m not in ra:
                ra[m] = {k: x.get(k) for k in ("ma_mau", "loai", "muc", "tieu_de", "noi_dung", "huong_xu_ly", "can_cu") if x.get(k)}
                ra[m].setdefault("tieu_de", ""); ra[m].setdefault("noi_dung", "")
            for v in x.values():
                di(v)
        elif isinstance(x, list):
            for v in x:
                di(v)

    for bc in _bao_cao_mau(nhom):
        di(bc)
        if len(ra) >= toi_da:
            break
    return [ra[m] for m in sorted(ra)][:toi_da]


def tan_suat(ma: str, so_la: int = 300, hat: int = 7) -> dict:
    """Tần suất một MÃ hộp Bát tự trên `so_la` lá số ngẫu nhiên (ngày giờ sinh 1965–2005, xen kẽ nam / nữ, hạt giống cố
    định → chạy lại ra cùng số). → {so_la, co, ti_le, theo_than: {sức tự thân: [có hộp, tổng]}}."""
    import random  # noqa: PLC0415
    from app.calc import battu  # noqa: PLC0415
    from app.luangiai import toan_bo  # noqa: PLC0415
    if not ma.startswith("ds.bt."):
        raise ValueError("tan-suat mới hỗ trợ mã Bát tự (ds.bt.…)")
    rd = random.Random(hat)
    co, theo = 0, {}
    kim = json.dumps(ma)
    for i in range(so_la):
        lich = dt.datetime(rd.randint(1965, 2005), rd.randint(1, 12), rd.randint(1, 28), rd.randint(0, 23), 30)
        gt = "nam" if i % 2 else "nu"
        than = battu.la_so(lich, gt)["than"]["ket_luan"]
        bc = toan_bo.battu({"lich": lich, "gioi_tinh": gt, "gio_ty": "da_ty", "tinh_trang": None}, ngay_xem=dt.date(2026, 12, 31))
        thay = kim in json.dumps(bc, ensure_ascii=False)
        o = theo.setdefault(than, [0, 0])
        o[0] += thay
        o[1] += 1
        co += thay
    return {"ma": ma, "so_la": so_la, "co": co, "ti_le": round(co / so_la, 4) if so_la else 0.0, "theo_than": theo}


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    con = p.add_subparsers(dest="lenh", required=True)
    a = con.add_parser("hang-doi"); a.add_argument("tep", type=Path)
    b = con.add_parser("loi"); b.add_argument("nhom"); b.add_argument("--toi-da", type=int, default=12)
    c = con.add_parser("tan-suat"); c.add_argument("ma"); c.add_argument("--so-la", type=int, default=300)
    d = con.add_parser("kiem-ke"); d.add_argument("--ghi", action="store_true"); d.add_argument("--mang", choices=sorted(MANG_KIEM_KE), default="battu")
    tham = p.parse_args(argv)
    if tham.lenh == "kiem-ke":
        kq = kiem_ke(mang=tham.mang)
        if tham.ghi:
            tep_no = SO_NO.parent / MANG_KIEM_KE[tham.mang]["tep"]
            tep_no.parent.mkdir(parents=True, exist_ok=True)
            tep_no.write_text(json.dumps({"_ghi_chu": "BN-3b: hộp cụ thể phát cho > 25 % lá số. Chỉ được giảm — "
                                         f"sinh lại bằng scripts/bo_nao_tuan.py kiem-ke --mang {tham.mang} --ghi sau khi siết điều kiện.", **kq},
                                        ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(json.dumps(kq, ensure_ascii=False, indent=1))
        return 0
    kq = (hang_doi(tham.tep) if tham.lenh == "hang-doi" else loi_cua_nhom(tham.nhom, tham.toi_da) if tham.lenh == "loi"
          else tan_suat(tham.ma, tham.so_la))
    json.dump(kq, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
