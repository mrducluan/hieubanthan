# -*- coding: utf-8 -*-
"""SAT-BAN — "Sát với bạn lúc này": điều người dùng tự khai + lá số chọn việc nên xem tháng, câu hỏi gợi ý, và nói rõ máy đang
dùng dữ liệu nào. Không câu luận mới, không đổi mức; đầu ra không mang mã điều khai (luật riêng tư HC-2)."""
import json

import pytest
from fastapi.testclient import TestClient

from app.kb import nap
from app.luangiai import hoan_canh as hc
from app.main import app

C = TestClient(app)
LA = {"birth_date": "1988-10-24", "birth_time": "08:30", "gender": "nam", "noi_sinh": "ha-noi"}
NAY = {"ngay_xem": "2027-03-01"}


def _goi(**kw):
    r = C.post("/v1/sat-ban", json={"ngay_sinh": "1988-10-24", **NAY, **kw})
    assert r.status_code == 200, r.text
    return r.json()


def _khai(**k):
    return {"la_so": {**LA, **k}, "co_ten": True}


def test_viec_chon_theo_dieu_khai_va_khop_tung_chu_voi_ke_hoach_thang():
    kq = _goi(**_khai(cong_viec="kinh_doanh", tinh_trang="ket_hon", con_cai="con_nho"))
    assert [v["ma"] for v in kq["viec"]] == ["ky_ket", "mua_nha", "khoi_su"]
    assert kq["viec"][0]["vi_sao"] == "Bạn đang tự kinh doanh" and kq["viec"][1]["vi_sao"] == "Bạn đã lập gia đình"
    for v in kq["viec"]:                        # một bộ tính: tháng, lý do, ngày chép đúng của "Việc bạn định làm"
        kh = C.post("/v1/thoi-gian-toi/ke-hoach", json={"ke_hoach": v["ma"], "ngay_sinh": "1988-10-24", "la_so": LA, **NAY}).json()
        assert [(t["thang"], t["dau"]) for t in v["tot"]] == [(t["thang"], t["dau"]) for t in kh["tot_nhat"]]
        assert v["nen_lui"] == kh["nen_lui"]


def test_khong_khai_thi_theo_tuoi_va_noi_ro():
    kq = _goi(la_so=LA)
    assert [v["ma"] for v in kq["viec"]] == ["doi_viec", "mua_nha"]
    assert {v["vi_sao"] for v in kq["viec"]} == {"Việc hay được hỏi ở tuổi này"}
    assert kq["cau_hoi"] == {"luan": [], "gieo": []}


def test_du_lieu_noi_dung_cai_dang_dung_va_cai_con_thieu():
    d = {x["ma"]: x["co"] for x in _goi()["du_lieu"]}
    assert d["ngay_sinh"] and not any(d[k] for k in ("gio_sinh", "noi_sinh", "gioi_tinh", "ho_ten", "cong_viec"))
    kq = _goi(**_khai(cong_viec="lam_cong"))
    d = {x["ma"]: x["co"] for x in kq["du_lieu"]}
    assert all(d[k] for k in ("ngay_sinh", "gio_sinh", "noi_sinh", "gioi_tinh", "ho_ten", "cong_viec")) and not d["con_cai"]
    assert (kq["so_cach"], kq["tong_cach"]) == (5, 5)
    kq = _goi(la_so={**LA, "do_tin_gio": "unknown"})
    assert not next(x for x in kq["du_lieu"] if x["ma"] == "gio_sinh")["co"] and kq["so_cach"] == 3


def test_duoi_16_tuoi_khong_doc_dieu_khai():
    kq = C.post("/v1/sat-ban", json={"ngay_sinh": "2015-05-01", "cong_viec": "kinh_doanh", "tinh_trang": "ket_hon", **NAY}).json()
    assert [v["ma"] for v in kq["viec"]] == ["hoc_thi", "di_xa"] and not kq["cau_hoi"]["luan"]
    assert not {"tinh_trang", "con_cai", "cong_viec"} & {x["ma"] for x in kq["du_lieu"]}


def test_dau_ra_khong_mang_ma_dieu_khai():
    chu = json.dumps(_goi(**_khai(cong_viec="kinh_doanh", tinh_trang="ly_hon", con_cai="con_lon")), ensure_ascii=False)
    for m in (*hc.TINH_TRANG_KHAI, *hc.CON_CAI, *hc.CONG_VIEC):
        assert f'"{m}"' not in chu


def test_khai_khong_kem_la_so():
    kq = C.post("/v1/sat-ban", json={"ngay_sinh": "1960-05-01", "cong_viec": "nghi_huu", "gioi_tinh": "nu", **NAY}).json()
    assert kq["viec"][0]["ten"] == "Đi chơi xa, thăm người thân" and kq["so_cach"] == 3


def _moi_cau():
    kb = nap.doc("sat_ban_kb.json")
    return sorted({kb["cau"][m] for o in kb["cau_hoi"].values() for m in o.get("luan", ())})


@pytest.mark.parametrize("cau", _moi_cau())
def test_cau_goi_y_duoc_ba_mang_nhan_ra(cau):
    for mang, than in (("tuvi", {"la_so": LA}), ("battu", {"la_so": LA}),
                       ("thanso", {"ho_ten": ["Trần Minh Anh"], "ngay": 24, "thang": 10, "nam": 1988})):
        k = C.post(f"/v1/{mang}/hoi", json={**than, "cau_hoi": cau}).json()
        assert k["phan_loai"]["xu_ly"] in ("tra_loi", "tra_loi_kem_luu_y"), (mang, cau)
        assert k["cau_tra_loi"].startswith("Về ") or mang == "tuvi", (mang, cau, k["cau_tra_loi"][:80])
        if not (mang == "thanso" and "quý nhân" in cau):
            assert not k.get("hoi_lai"), (mang, cau)


def test_bang_chon_phu_moi_gia_tri():
    s = nap.doc("sat_ban_kb.json")
    viec = nap.doc("ke_hoach_thang_kb.json")["viec"]
    for nhom in s["viec"].values():
        for ds in nhom.values():
            assert all(x[0] in viec for x in ds)
    assert set(s["viec"]["cong_viec"]) == set(hc.CONG_VIEC)
    for v in (*hc.CON_CAI, *hc.CONG_VIEC, *(t for t in hc.TINH_TRANG_KHAI if t != "tung_ket_hon")):
        if v != "chua_co":                       # chưa có con: cố ý không gợi ý câu nào (chuyện sinh con dễ chạm lòng)
            assert s["cau_hoi"][v]["luan"], v
    assert "chua_co" not in s["cau_hoi"]


def test_cau_goi_y_khong_hua_moc_thoi_gian_va_khong_gan_nham_hoan_canh():
    """Bài trả lời không nói "khi nào / năm nào" → câu gợi ý không được hỏi kiểu ấy; câu vợ chồng chỉ cho người đã kết hôn."""
    import re  # noqa: PLC0415
    kb = nap.doc("sat_ban_kb.json")
    assert not [c for c in kb["cau"].values() if re.search(r"(khi|năm|bao giờ|lúc) nào|bao giờ", c.lower())]
    for gt, o in kb["cau_hoi"].items():
        cau = " ".join(kb["cau"][m] for ds in o.values() for m in ds)
        assert "ợ chồng tôi" not in cau or gt == "ket_hon", gt


# ---- Hôm nay: việc hợp hoàn cảnh lên trước
def _hn(nam=1988, **k):
    return C.post("/v1/thanso/hom-nay", json={"ngay": 24, "thang": 10, "nam": nam, "ngay_xem": "2027-03-01", **k}).json()["nen_lam"]


def test_hom_nay_xep_theo_dieu_khai():
    goc = _hn()
    assert _hn(cong_viec=None) == goc
    for cv, dau in (("kinh_doanh", ("gap_go", "chi_tieu", "bat_dau")), ("tim_viec", ("gap_go", "hoc_tap"))):
        kq = _hn(cong_viec=cv)
        for cot in ("nen", "can_nhac"):
            ts = [x["ma"] for x in kq[cot] if x["nguon"] == "than_so"]
            hop = [m for m in dau if m in ts]
            assert ts[:len(hop)] == hop, (cv, cot, ts)
    ds = lambda k: {x["ma"] for c in ("nen", "can_nhac") for x in k[c] if x["nguon"] == "than_so"}
    assert "cong_viec" in ds(goc) and "cong_viec" not in ds(_hn(cong_viec="tim_viec"))
    assert ds(_hn(cong_viec="lam_cong")) == ds(goc)          # chỉ đổi thứ tự, không thêm bớt


def test_hom_nay_tre_khong_doc_dieu_khai():
    assert _hn(nam=2014, cong_viec="kinh_doanh") == _hn(nam=2014)


# ---- các đầu ra ngắn gọi đúng người, đúng nơi
NGAN = (("tuvi/phi-hoa", {}), ("tuvi/nhip-3-thang", {}), ("tuvi/ban-do", {}), ("tuvi/nhin-lai", {}), ("battu/ban-do", {}),
        ("thoi-gian-toi/90-ngay", {"ngay_sinh": "1988-10-24"}))


@pytest.mark.parametrize("duong,them", NGAN)
def test_dau_ra_ngan_goi_dung_nguoi(duong, them):
    def goi(**k):
        r = C.post(f"/v1/{duong}", json={**them, "la_so": {**LA, **k}})
        assert r.status_code == 200, r.text
        return r.json()
    goc, moi = goi(), goi(cong_viec="di_hoc", tinh_trang="doc_than", con_cai="chua_co")
    chu = json.dumps(moi, ensure_ascii=False)
    for cu in ("ạn bè, đồng nghiệp", "cha mẹ, cấp trên", "tình cảm, vợ chồng hướng", "con cái, học trò, việc làm chung"):
        assert cu not in chu, (duong, cu)
    for m in ("di_hoc", "doc_than", "chua_co"):
        assert f'"{m}"' not in chu
    def khung(o):           # cùng khoá, cùng số mục, cùng mã / mức — chỉ chữ đổi
        if isinstance(o, dict):
            return {k: (v if k in ("ma", "muc", "ten", "sac", "nhip", "ngay", "nam") and not isinstance(v, (list, dict)) else khung(v)) for k, v in o.items()}
        return [khung(x) for x in o] if isinstance(o, list) else type(o).__name__
    assert khung(goc) == khung(moi)
    assert goi() == goc


def test_doi_chu_khong_tao_cum_lap_hay_cau_gay():
    bang = nap.doc("sat_ban_kb.json")["doi_chu"]
    hop_le = {*hc.TINH_TRANG_KHAI, *hc.CON_CAI, *hc.CONG_VIEC}
    cac = list(bang)
    for i, cu in enumerate(cac):
        assert not any(c2 in cu for c2 in cac[:i]), cu            # cụm dài phải đứng trước cụm ngắn nằm trong nó
        for gt, moi in bang[cu].items():
            assert moi and moi != cu and set(gt.split("|")) <= hop_le, (cu, gt)
