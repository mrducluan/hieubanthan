# -*- coding: utf-8 -*-
"""RIÊNG-1 — cửa CI cho hai điều người đọc thấy ngay khi đọc trọn một bài:

1. **Độ riêng**: phần lời mà ≥ một nửa số người cùng nhận chỉ được GIẢM, phần lời < 1/10 số người nhận chỉ được TĂNG
   (sổ `fixtures/golden/do_rieng.json`; cải thiện quá biên thì phải hạ sổ — `GHI_SO_DO_RIENG=1 pytest tests/test_do_rieng_bai.py`).
2. **Không tự nói ngược**: câu trả lời thẳng và hộp trong cùng bài nhìn hai dấu hiệu khác nhau thì câu trả lời phải nói cả hai mặt;
   năm đã được dặn "nên chú ý" không được gọi là năm thuận của chính mảng ấy; năm sắp hết không còn được hẹn."""
from __future__ import annotations

import datetime as dt
import json
import os
import re
from pathlib import Path

import pytest

from app.kb import nap
from app.luangiai import hai_mat, toan_bo
from scripts import do_rieng_bai as r

SO = Path(__file__).resolve().parents[1] / "fixtures" / "golden" / "do_rieng.json"
BIEN = 0.006
SO_NGUOI = 60


@pytest.fixture(scope="module", params=["tuvi", "battu"])
def bo(request):
    return request.param


@pytest.fixture(scope="module")
def bai(bo):
    la = r.la_mau(SO_NGUOI)
    return la, [r.bai(bo, *x) for x in la]


def test_do_rieng_chi_tot_len(bo, bai):
    k = r.tinh(bo, [r.loi_thay(b) for b in bai[1]])
    so = json.loads(SO.read_text(encoding="utf-8")) if SO.exists() else {}
    if os.environ.get("GHI_SO_DO_RIENG") == "1":
        so[bo] = {"chung": round(k["chung"], 4), "rieng": round(k["rieng"], 4)}
        SO.write_text(json.dumps(so, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
        return
    s = so[bo]
    nhieu = "; ".join(f"{n}/{SO_NGUOI} {c[:90]}" for n, c, _ in k["cau_chung"][:12])
    assert k["chung"] <= s["chung"] + BIEN, f"{bo}: lời ai cũng nhận {k['chung']:.1%} > sổ {s['chung']:.1%}. Chung nhất: {nhieu}"
    assert k["rieng"] >= s["rieng"] - BIEN, f"{bo}: lời riêng {k['rieng']:.1%} < sổ {s['rieng']:.1%}"
    assert k["chung"] > s["chung"] - 3 * BIEN and k["rieng"] < s["rieng"] + 3 * BIEN, \
        f"{bo}: tốt hơn sổ (chung {k['chung']:.1%}, riêng {k['rieng']:.1%}) — hạ sổ bằng GHI_SO_DO_RIENG=1"


def test_cau_tra_loi_khong_nguoc_hop(bai):
    """Mọi luật hai mặt khớp trên bài đã trả ra thì câu ấy phải mang nhãn `hai_mat` (không còn câu một mặt)."""
    dem = 0
    for b in bai[1]:
        nhan = {t["ma"]: t["nhan"] for c in b["chuong"] for t in (c.get("luan_hoi") or {}).get("tra_loi") or []}
        dem += sum(v == hai_mat.NHAN for v in nhan.values())
        for l in nap.doc("tuvi_luan_hoi_kb.json")["hai_mat"]:
            if nhan.get(l["cau"]) in l["nhan"] and not l.get("giu_nhan"):
                hit = [h["tieu_de"] for _, h in hai_mat._hop_xet(b["chuong"], l)
                       if any(x.lower() in f"{h['tieu_de']} {h['noi_dung']}".lower() for x in l["tu_khoa"])]
                assert not hit, (l["cau"], nhan[l["cau"]], hit)
    assert dem >= SO_NGUOI                   # luật có chạy thật (đổi tên khoá KB mà quên mã thì về 0)


def test_nam_nen_chu_y_khong_goi_la_thuan(bai):
    for b in bai[1]:
        for c in b["chuong"]:
            can = {int(n) for h in c.get("hop") or [] for n in h.get("cac_nam") or ()}
            thuan = {x["nam"] for x in (c.get("luan_hoi") or {}).get("dong_mang") or [] if x["muc"] == "thuan"}
            assert not can & thuan, (c["ma"], can & thuan)


def test_nam_sap_het_khong_con_duoc_hen(bai):
    """Xem ngày 10/11/2026: "năm thuận gần nhất", "Năm …: nhịp thuận" không hẹn vào 2026."""
    for b in bai[1]:
        nam = str(b["ngay_xem"])[:4]
        for c in b["chuong"]:
            assert f"năm thuận gần nhất là {nam}" not in (c.get("tom_tat") or "")
            for x in ((c.get("luan_hoi") or {}).get("hoa_giai") or {}).get("phat_huy") or []:
                loi = x["loi"] if isinstance(x, dict) else x
                assert not re.match(rf"Năm {nam}\b.*nhịp thuận", loi), loi


def test_tu_khoa_hai_mat_co_that_trong_kho_loi():
    """Từ khoá của luật phải là chữ đang có trong lời luận — sửa lời KB mà quên luật thì luật im lặng."""
    goc = Path(__file__).resolve().parents[1] / "app"
    kho = " ".join(p.read_text(encoding="utf-8") for p in [*(goc / "kb" / "data").glob("tuvi_*.json"), *(goc / "kb" / "data").glob("battu_*.json"),
                                                           *(goc / "luangiai").glob("tuvi_*.py"), *(goc / "luangiai").glob("battu_*.py")]
                   if p.name != "tuvi_luan_hoi_kb.json").lower()
    for l in nap.doc("tuvi_luan_hoi_kb.json")["hai_mat"]:
        assert any(x.lower() in kho for x in l["tu_khoa"]) or l.get("voi"), l["tu_khoa"]


def test_loi_theo_tuoi_khong_con_viec_het_hop():
    """Từ 35 tuổi: không khuyên cưới muộn; từ 52: không bán khoán con, không hỏi học hành thi cử."""
    x = dt.date(2026, 11, 10)
    for nam, cam in ((1990, r"cưới muộn"), (1984, r"cưới muộn"), (1972, r"cưới muộn|bán khoán|cưới sớm hay muộn|học hành, thi cử")):
        for thang, gt in ((2, "nam"), (6, "nu"), (10, "nam")):
            for b in (toan_bo.tuvi({"ngay": dt.date(nam, thang, 9), "ti": thang, "gioi_tinh": gt}, ngay_xem=x),
                      toan_bo.battu({"lich": dt.datetime(nam, thang, 9, 2 * thang, 30), "gioi_tinh": gt}, ngay_xem=x)):
                chu = json.dumps([c.get("luan_hoi") for c in b["chuong"]], ensure_ascii=False).lower()
                assert not re.search(cam, chu), (nam, re.search(cam, chu))
