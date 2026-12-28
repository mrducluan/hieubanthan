# -*- coding: utf-8 -*-
"""CD-3 — đo mỗi nét của "Chân dung theo nét" hiếm hay phổ biến: trên N ngày giờ sinh NGẪU NHIÊN (1950–2010, Hà Nội, hai giới, họ tên
Việt ghép ngẫu nhiên), đúng hàm sản phẩm đếm mấy cách xem cùng nhắc từng nét → ghi `app/kb/data/chan_dung_net_ty_le.json`:
`bang[co_gio|khong_gio . co_ten|khong_ten][nét]` = [phần người được ≥ 1, ≥ 2, ≥ 3, ≥ 4 cách xem cùng nhắc].

    cd engine && PYTHONPATH=. .venv/bin/python scripts/chan_dung_net_ty_le.py            # ghi tệp (~1 phút, 6 tiến trình)
    cd engine && PYTHONPATH=. .venv/bin/python scripts/chan_dung_net_ty_le.py --n 300 --khong-ghi

Đây là mẫu ngày sinh, KHÔNG phải thống kê dân số. Chạy lại mỗi khi đổi thẻ bằng chứng (`chan_dung_net_kb._the`) — test
`tests/test_chan_dung_net.py::test_bang_ty_le_khop_the` đỏ khi quên."""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import random
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))
TEP = GOC / "app" / "kb" / "data" / "chan_dung_net_ty_le.json"
HO = "Nguyễn Trần Lê Phạm Hoàng Huỳnh Phan Vũ Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý".split()
DEM = "Văn Thị Minh Thanh Hữu Đức Ngọc Thu Quốc Gia Hoài Xuân Kim Bảo Anh Hồng".split()
TEN = "An Bình Chi Dũng Giang Hà Hải Hạnh Hiếu Hoa Hùng Hương Khang Lan Linh Long Mai Nam Nga Phúc Phương Quân Sơn Thảo Thủy Trang Tuấn Uyên Vy Yến".split()


def van_tay_the(the: dict) -> str:
    return hashlib.sha256(json.dumps(the, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]


def mau(n: int, hat: int = 20261228) -> list[tuple]:
    r = random.Random(hat)
    goc = dt.datetime(1950, 1, 1)
    phut = int((dt.datetime(2011, 1, 1) - goc).total_seconds() // 60)
    return [(goc + dt.timedelta(minutes=r.randrange(phut)), r.choice(("nam", "nu")), f"{r.choice(HO)} {r.choice(DEM)} {r.choice(TEN)}") for _ in range(n)]


def _mot(ca: tuple) -> dict[str, dict[str, int]]:
    from app.calc import battu, chiem_tinh_natal as ctn, tuvi_an_sao as az  # noqa: PLC0415
    from app.hoidap.tuvi import tom_tat  # noqa: PLC0415
    from app.luangiai import chan_dung_net as net, tuvi_doi_song as tds  # noqa: PLC0415
    luc, gt, ten = ca
    s = az.chuan_sinh({"ngay": luc.date(), "ti": az.time_index(luc.hour, luc.minute), "gioi_tinh": gt})
    cc = tds.cham_cung(tom_tat(az.an_sao_tho(s["ngay"], s["ti"], gt, "vi-VN", hoa_linh="viet", **tds._sinh_kw(s))))
    bt = battu.la_so(luc, gt, "da_ty")
    chung = {"can_ngay": bt["nhat_chu"]["can"], "cach": bt["dung_than"]["cach_cuc"]["ma"], "sinh": luc.date(), "quy_uoc": "tung_phan"}
    co = ctn.lap_ban_do_natal(ngay_sinh=luc.date(), gio_sinh=f"{luc:%H:%M}", noi_sinh="ha-noi")
    khong = ctn.lap_ban_do_natal(ngay_sinh=luc.date(), noi_sinh="ha-noi")
    ra = {}
    for g, them in (("co_gio", {"cung_tuvi": cc, "natal": co}), ("khong_gio", {"natal": khong})):
        for t, ho_ten in (("co_ten", ten), ("khong_ten", None)):
            k = net.khoa_tu_la_so(**chung, **them, ho_ten=ho_ten)
            ra[f"{g}.{t}"] = {x: len(m) for x, m in net.dem_mon(k, mon=net.MON_DO).items()}
    return ra


def do(n: int, tien_trinh: int = 6) -> dict:
    from app.luangiai import chan_dung_net as net  # noqa: PLC0415
    ds = mau(n)
    with ProcessPoolExecutor(tien_trinh) as ex:
        kq = list(ex.map(_mot, ds, chunksize=25))
    bang = {ch: {x: [round(sum(o[ch].get(x, 0) >= k for o in kq) / n, 4) for k in range(1, len(net.MON_DO) + 1)] for x in net.truc_cua()} for ch in kq[0]}
    return {"_nguon": "Đo bằng scripts/chan_dung_net_ty_le.py trên ngày giờ sinh ngẫu nhiên 1950–2010 — mẫu ngày sinh, không phải thống kê dân số.",
            "source_id": "he_thong", "school_id": "lien_mon", "n": n, "the": van_tay_the(net.kb()["_the"]), "bang": bang}


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--n", type=int, default=3000)
    p.add_argument("--khong-ghi", action="store_true")
    a = p.parse_args()
    kq = do(a.n)
    for ch, b in kq["bang"].items():
        print(ch, {x: v for x, v in b.items()})
    if not a.khong_ghi:
        TEP.write_text(json.dumps(kq, ensure_ascii=False, indent=1) + "\n", "utf-8")
        print("ghi", TEP)
