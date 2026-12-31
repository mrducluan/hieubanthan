# -*- coding: utf-8 -*-
"""BN-3 — công cụ của PHIÊN AGENT HẰNG TUẦN (skill `.claude/skills/bo-nao-tuan`, docs/BO-NAO-TU-CAI-TIEN.md mục 3.4).

    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py hang-doi <tệp số.json>
    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py loi ds.bt.van_han [--toi-da 12]
    cd engine && PYTHONPATH=. .venv/bin/python scripts/bo_nao_tuan.py tan-suat ds.bt.su_nghiep.tai_sinh_quan.manh

`hang-doi`: tệp JSON {"nhom": [...dòng của bn_phieu_theo_nhom...], "hoi": [...loại câu hỏi không phủ...]} → hàng đợi ≤ 5
mục bằng ĐÚNG luật của engine (luangiai/bo_nao.py — một nguồn với khung "Hàng đợi tuần này" ở /quan-tri/hoc), kèm tệp
kho tri thức gợi ý. Tệp số chỉ chứa con số tổng; để NGOÀI repo (repo công khai), không commit.

`loi`: hiện LỜI người đọc đã thấy dưới một nhóm mã — dựng lại báo cáo trên đầu vào CỐ ĐỊNH của golden mã kiểm chứng
(tests/_ma_mau_dau_vao.py; không dữ liệu người dùng) rồi lọc hộp có mã thuộc nhóm. Dùng để đọc lại lời trước khi sửa KB.

`tan-suat`: một mã hộp Bát tự xuất hiện ở bao nhiêu phần trăm lá số ngẫu nhiên (hạt giống cố định), chia theo sức
tự thân. Hộp phát cho quá nhiều người là hộp chung chung — khi ấy lỗi nằm ở ĐIỀU KIỆN sinh hộp, sửa câu chữ không chữa
được (bài học phiên thử 2026-12-31).

Công cụ chỉ ĐỌC. Sửa lời vẫn theo skill kho tri thức, qua PR, người duyệt đọc (tầng HỌC: máy không tự sửa KB)."""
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
    return kq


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
    tham = p.parse_args(argv)
    kq = (hang_doi(tham.tep) if tham.lenh == "hang-doi" else loi_cua_nhom(tham.nhom, tham.toi_da) if tham.lenh == "loi"
          else tan_suat(tham.ma, tham.so_la))
    json.dump(kq, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
