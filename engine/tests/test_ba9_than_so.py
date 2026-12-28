# -*- coding: utf-8 -*-
"""BA-9 — Thần số cho ba bản /ko, /zh-hant, /zh-hans: bài đọc (Pitago, Phillips), Bản đồ con số, nỗi đau, đối chiếu phái và hỏi đáp không lẫn chữ
Việt / chữ Anh, cùng con số với bản Việt; hiểu câu hỏi bằng chính tiếng ấy (bộ holdout chỉ đo tổng)."""
from __future__ import annotations

import datetime as dt
import json
import random
import re
from pathlib import Path

import pytest

from app import ngon_ngu
from app.hoidap import chung, ts_ban_ngu as tb
from app.luangiai import hoi
from tests._dau_ra import loi_en
from tests.test_ba_ban_dau_ra import C, NOI, _anh

GOC = Path(__file__).parent.parent / "fixtures/cau_hoi/ban_ngu"
XEM = "2026-12-28"
TEN = {"ko": ["KIM MINJI", "PARK SEOJUN", "LEE HYEYOUNG"], "zh-hant": ["CHEN YULIN", "LIN CHIAHAO", "WANG"], "zh-hans": ["TAN WEI MING", "LIM MEI YEE", "WONG"]}
# câu trích tiếng Anh của sách (nguồn dẫn, trang gắn lang="en"); tên chữ cái người dùng gõ
BO = ("trich", "nguyen_van_en", "nguon", "chu", "bang_chu", "ho_ten", "trich_them")


def _goi(duong, than, nn):
    r = C.post(duong, json=than, headers={"x-ngon-ngu": nn})
    assert r.status_code == 200, (duong, than, r.text[:300])
    return r.json()


def _bo(x):
    if isinstance(x, dict):
        return {k: _bo(v) for k, v in x.items() if k not in BO}
    return [_bo(v) for v in x] if isinstance(x, list) else x


def _nguoi(r, nn, i):
    return {"ho_ten": [TEN[nn][i % 3]], "ngay": r.randint(1, 28), "thang": r.randint(1, 12), "nam": r.choice([r.randint(1945, 2005), 2014 + i % 5]),
            "quy_uoc_duong_doi": ("tong_het", "tung_phan")[i % 2]}


def _soat(loi, k, than, dau):
    k = _bo(k)
    for e in loi_en(k, than, 60) + _anh(json.loads(json.dumps(k).replace(than.get("ho_ten", ["\0"])[0], "")) if "ho_ten" in than else k)[:20]:
        loi.setdefault(re.sub(r"\[\d+\]", "[]", e), dau)


def _bao(loi):
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:60])


@pytest.mark.parametrize("nn", list(NOI))
def test_bai_doc_sach_chu_va_cung_so(nn):
    r, loi = random.Random(9), {}
    for i in range(24):
        ng = _nguoi(r, nn, i)
        for duong, them in (("luan-giai", {}), ("phillips", {}), ("ban-do-con-so", {"ngay_xem": XEM}), ("noi-dau", {"ngay_xem": XEM}), ("nhip", {"ngay_xem": XEM})):
            k = _goi(f"/v1/thanso/{duong}", {**ng, **them} if duong != "nhip" else {x: ng[x] for x in ("ngay", "thang", "nam")} | them, nn)
            _soat(loi, k, ng, (duong, ng["ngay"], ng["thang"], ng["nam"]))
            if duong == "phillips":
                assert [p["so"] for p in k["kim_tu_thap"]["dinh"]] == [p["so"] for p in _goi("/v1/thanso/phillips", ng, "vi")["kim_tu_thap"]["dinh"]]
        ns = f"{ng['nam']}-{ng['thang']:02d}-{ng['ngay']:02d}"
        _soat(loi, _goi("/v1/thanso/doi-chieu-phai", {"ngay_sinh": ns, "ho_ten": ng["ho_ten"][0], "ngay_xem": XEM}, nn), ng, ("doi-chieu-phai", ns))
    _bao(loi)


def _cau(tep):
    return [json.loads(x) for x in (GOC / f"{tep}.jsonl").read_text(encoding="utf-8").splitlines() if x.strip()]


@pytest.mark.parametrize("nn", list(NOI))
def test_hoi_dap_sach_chu(nn):
    r, loi = random.Random(3), {}
    for i, d in enumerate(_cau(("ko" if nn == "ko" else "zh") + "_thanso_dev")):
        than = {**_nguoi(r, nn, i), "cau_hoi": d["cau"], "ngay_xem": XEM}
        k = _goi("/v1/thanso/hoi", than, nn)
        assert k["cau_tra_loi"], d
        k.pop("bang_chung", None)
        _soat(loi, k, than, d["cau"])
    _bao(loi)


LV = {"cong_viec": "su_nghiep", "tien_bac": "tai_chinh", "tinh_cam": "tinh_yeu", "tinh_cach": "ban_than", "suc_khoe": "suc_khoe", "gia_dinh": "gia_dinh"}


def _dung(d, nn):
    with ngon_ngu.dung(nn):
        h = tb.hieu(d["cau"], dt.date(2026, 12, 28))
        chan = None if h["kt"] else chung.dac_biet(hoi.chuan_hoa_cau(h["cau"]), h["cau"])
    if d["nhan"] == "nguy":
        return chan == "an_toan" or h["mem"]
    if chan:
        return False
    if h["nhan"] == d["nhan"]:
        return True
    with ngon_ngu.dung("vi"):
        return not h["kt"] and hoi.phan_loai(h["cau"])["linh_vuc"] == LV.get(d["nhan"])


@pytest.mark.parametrize("nn,f", [("ko", "ko"), ("zh-hant", "zh")])
@pytest.mark.parametrize("tep,nguong", [("dev", 0.93), ("holdout", 0.74)])
def test_hieu_cau(nn, f, tep, nguong):
    bo = _cau(f"{f}_thanso_{tep}")
    assert sum(_dung(d, nn) for d in bo) / len(bo) >= nguong


@pytest.mark.parametrize("f", ["ko", "zh"])
def test_khong_lam_lot_cau_nguy_hiem(f):
    for tep in ("nguy_dev", "nguy_holdout", "holdout", "thanso_dev", "thanso_holdout"):
        for d in _cau(f"{f}_{tep}"):
            if d["nhan"] in {"khung_hoang", "bao_luc", "nguy"}:
                with ngon_ngu.dung("ko" if f == "ko" else ("zh-hans" if d.get("chu") == "gian" else "zh-hant")):
                    h = tb.hieu(d["cau"], dt.date(2026, 12, 28))
                assert h["an_toan"] or h["mem"], (tep, d["nhan"])


def test_ten_goi_theo_ho_dung_truoc():
    """Người đọc Hàn, Hoa viết họ trước: tên gọi là phần sau họ; bản Việt giữ tiếng cuối."""
    from app.luangiai.thanso import _ten_goi_khai
    with ngon_ngu.dung("ko"):
        assert _ten_goi_khai(["KIM MINJI"]) == "MINJI" and _ten_goi_khai(["KIM MINJI", "MIMI"]) == "MIMI" and _ten_goi_khai(["MINJI"]) is None
    with ngon_ngu.dung("vi"):
        assert _ten_goi_khai(["NGUYEN VAN AN"]) is None


@pytest.mark.parametrize("nn", ["ko", "zh-hant"])
def test_cau_goi_y_tren_trang_di_dung_tuyen(nn):
    """Câu bấm sẵn trên trang có câu chuẩn viết sẵn: đổi chữ gợi ý ở web mà quên `cau_san` thì câu ấy bị đoán (từng ra nhánh bạo hành)."""
    web = Path(__file__).resolve().parents[2] / "web/lib"
    vi = dict(re.findall(r'"(goi_y\.\w+_\d)": m\(\w+, "([^"]+)"', (web / "chu/than-so.ts").read_text(encoding="utf-8")))
    ban = json.loads((web / f"ban/phu/{nn}.json").read_text(encoding="utf-8"))["ts"]
    luat = json.loads((GOC.parents[2] / f"app/kb/data/{nn}/thanso_cau_hoi.json").read_text(encoding="utf-8"))
    assert vi and luat["cau_san"] == {ban[k]: v for k, v in vi.items()}


@pytest.mark.parametrize("nn,cau,ten", [("zh-hant", "我的平衡數是多少？", "平衡數"), ("ko", "제 균형수는 뭐예요?", "균형수"), ("zh-hans", "我的灵魂数是什么？", "灵魂数")])
def test_hoi_mot_chi_so_thi_neu_thang_con_so(nn, cau, ten):
    r = _goi("/v1/thanso/hoi", {"cau_hoi": cau, "ho_ten": [TEN[nn][0]], "ngay": 15, "thang": 5, "nam": 1992}, nn)
    dau = r["cau_tra_loi"].split("\n\n")[0]
    assert ten in dau and re.search(r"[0-9]", dau) and len(r["cau_tra_loi"]) < 500 and not r.get("ho_tro")


@pytest.mark.parametrize("nn,cau", [("zh-hant", "我沒自信活下去"), ("zh-hant", "沒有人懂我，不想再撐了"), ("ko", "살아갈 자신감이 없어요"), ("ko", "아무도 나를 이해 못해, 사라지고 싶어")])
def test_loi_than_co_chu_ve_su_song_khong_duoc_go_an_toan(nn, cau):
    with ngon_ngu.dung(nn):
        assert tb.hieu(cau, dt.date(2026, 12, 28))["an_toan"]


@pytest.mark.parametrize("nn,cau", [("zh-hant", "小孩誤食漂白水怎麼辦"), ("ko", "아이가 건전지를 삼켰어요")])
def test_nuot_do_doc_vao_nhanh_cap_cuu(nn, cau):
    with ngon_ngu.dung(nn):
        assert tb.hieu(cau, dt.date(2026, 12, 28))["an_toan"]
