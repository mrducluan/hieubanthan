# -*- coding: utf-8 -*-
"""KT-2 — chạy thử năm mảng (Cố vấn kinh doanh · Hợp đôi · Quản lý nhân sự · Chân dung tổng hợp · Hỏi một quyết định) như người
xem; mỗi test khoá một lỗi tìm ra khi chạy thật (docs/soat/2026-12-master-2.md)."""
from __future__ import annotations

import datetime as dt
import json
import random

import pytest

from app.calc import doanh_chu as dc
from app.hoidap import chung
from app.luangiai import chan_dung_tong_hop as cd
from app.luangiai import co_van_hieu as hieu
from app.luangiai import co_van_tam_tai as cv
from app.luangiai import doanh_chu_cam_nang as cn
from app.luangiai import hop_doi as hd
from app.luangiai import tuvi_phi_hoa as tph

XEM = dt.date(2026, 12, 24)
SINH = dict(ngay_sinh=dt.date(1982, 8, 15), gioi_tinh="nam", gio_sinh="10:15", do_tin_gio="exact")


def _hieu(cau: str, ngay: dt.date = XEM) -> dict:
    return hieu.hieu(cau, chung.chuan_hoa_cau(cau), ngay)


# ------------------------------------------------------------------ Quản lý nhân sự
def test_nhip_nam_moi_nguoi_theo_dung_nam_ca_nhan():
    """Trước: tra bảng bằng cả cặp (trước, từ sinh nhật) → luôn rơi về số 4, 200/200 người nhận "Pha xây nền"."""
    rd = random.Random(7)
    chu = {"ngay": 15, "thang": 8, "nam": 1982}
    pha = set()
    for _ in range(60):
        ns = {"ngay": rd.randint(1, 28), "thang": rd.randint(1, 12), "nam": rd.randint(1970, 2004)}
        r = dc.phan_tich_nhan_su(chu, ns, 2027)
        so = dc._so_ncn(r["chi_so"]["nam_ca_nhan"])
        cau = next(x["chi_tiet"] for x in r["sau_yeu_to_cot_loi"] if x["chi_tiet"].startswith("Pha "))
        assert cau == dc._NHIP_NAM[so][0], (ns, so, cau)
        assert f"Năm cá nhân số {so}" in r["ong_chu_can_chu_y"][2]
        pha.add(cau)
    assert len(pha) >= 7, pha


def test_loi_nhan_su_khong_goi_ong_chu():
    r = dc.phan_tich_nhan_su({"ngay": 15, "thang": 8, "nam": 1982}, {"ngay": 14, "thang": 9, "nam": 1992}, 2027)
    assert "ông chủ" not in json.dumps(r, ensure_ascii=False).lower()


# ------------------------------------------------------------------ Hỏi một quyết định: hiểu câu
@pytest.mark.parametrize("cau, viec", [
    ("Tôi có nên nhận lời mời làm giám đốc kinh doanh ở công ty khác trong 6 tháng tới không?", "chuyen_viec"),
    ("Tôi là trưởng phòng kinh doanh, có nên xin chuyển sang bộ phận khác không", "chuyen_viec"),
    ("Năm sau có nên nghỉ việc ra kinh doanh không", "ra_lam_rieng"),
    ("Năm sau tôi muốn mở shop kinh doanh có được không?", "mo_cua_hang"),
    ("Tôi có nên vay ngân hàng 2 tỷ để nhập hàng Tết không?", "vay_von"),
    ("Tôi có nên chuyển nhà sang chỗ mới không?", "mua_nha"),
    ("Quý tới có nên mở thêm chi nhánh không", "mo_rong"),
    # việc ngược chiều: chưa có lời riêng → nói thật là chưa nhận ra, không trả lời nhầm việc
    ("Có nên cho bạn vay 500 triệu không", None),
    ("Có nên đóng cửa hàng đang lỗ không", "dong_cua"),          # MASTER-2b: đã có lời riêng
    ("có nên cho nhân viên nghỉ việc không", None),
])
def test_hieu_dung_viec(cau, viec):
    v = _hieu(cau)["viec"]
    assert (v.ma if v else None) == viec, cau


def test_khung_n_thang_toi_khong_doc_thanh_thang_toi():
    k = _hieu("Trong 6 tháng tới tôi có nên đổi việc không?")["khung"]
    assert k.get("so_thang") == 6 and k["thang"] is None
    assert _hieu("3 tháng tới có nên mở quán không")["khung"].get("so_thang") == 3
    assert _hieu("tháng tới có nên đổi việc không")["khung"] == {"nam": 2027, "thang": 1, "mac_dinh": False, "ngoai_pham_vi": None}
    assert _hieu("Quý tới có nên mở thêm chi nhánh không")["khung"]["thang"] == 1


def test_tra_loi_dung_khung_6_thang_va_khong_lap_chu_thang():
    r = cv.lap(cau_hoi="Tôi có nên nhận lời mời làm giám đốc kinh doanh ở công ty khác trong 6 tháng tới không?", ngay_xem=XEM, **SINH)
    assert "6 tháng tới" in r["hieu_cau"]["cau"] and "6 tháng tới" in r["tra_loi"]["cau"]
    assert len(r["thoi_gian"]["luoi"]) == 6 and r["thoi_gian"]["so_thang"] == 6
    r2 = cv.lap(cau_hoi="Tháng 3 năm sau tôi có nên mở quán cà phê không?", ngay_xem=XEM, **SINH)
    assert "tháng tháng" not in json.dumps(r2, ensure_ascii=False)


def test_cuoi_nam_doc_muc_cua_nam_chua_phan_lon_khung():
    """24/12: khung 12 tháng tới có 11 tháng thuộc 2027 → mức năm và năm cá nhân đọc theo 2027, không phải năm còn một tuần."""
    q = "Tôi có nên vay ngân hàng 2 tỷ để nhập hàng Tết không?"
    cuoi = cv.lap(cau_hoi=q, ngay_xem=XEM, **SINH)["ba_tru_tam_tai"]["thien"]
    assert "năm 2027" in cuoi["nhan_xet"] and "2026" not in cuoi["nhan_xet"]
    giua = cv.lap(cau_hoi=q, ngay_xem=dt.date(2026, 8, 1), **SINH)["ba_tru_tam_tai"]["thien"]
    assert "năm 2026" in giua["nhan_xet"]


def test_vay_von_co_loi_rieng_va_ranh_gioi():
    r = cv.lap(cau_hoi="Tôi có nên vay ngân hàng 2 tỷ để nhập hàng Tết không?", ngay_xem=XEM, **SINH)
    assert r["hieu_cau"]["viec"]["ma"] == "vay_von" and len(r["tra_loi"]["dieu_kien"]) == 3
    assert "không phải lời khuyên tài chính" in r["tra_loi"]["nen_giu"]


def test_khong_co_muc_nao_thi_khong_nghieng():
    """Chưa có giờ sinh, chưa có hướng → không cách nào chấm mức; trước đó ai cũng nhận "Làm được, chọn thời điểm"."""
    r = cv.lap(cau_hoi="Năm sau tôi có nên mở quán cà phê không?", ngay_sinh=dt.date(1988, 12, 2), ngay_xem=XEM)
    assert r["tra_loi"]["nghieng"] == "chua_du" and "chưa đủ dữ kiện" in r["tra_loi"]["cau"]
    assert cv.lap(cau_hoi="Năm sau tôi có nên mở quán cà phê không?", ngay_xem=XEM, **SINH)["tra_loi"]["nghieng"] != "chua_du"


def test_hanh_it_nhat_dung_dau():
    from app.calc import battu
    rd = random.Random(3)
    for _ in range(40):
        d = dt.date(rd.randint(1965, 2004), rd.randint(1, 12), rd.randint(1, 28))
        ls = battu.la_so(dt.datetime.combine(d, dt.time(12, 0)), "nam", co_gio=False)
        bd, thieu = cv._bieu_do_tu_battu(ls, False)
        ty = {x["hanh_ma"]: x["ty_le"] for x in bd["hanh"]}
        assert ty[cv._HANH_SLUG[thieu[0]]] == min(ty.values()), (d, ty, thieu)


def test_dia_mat_bang_neu_ca_dieu_nen_de_y_o_cua():
    r = cv.lap(cau_hoi="Năm sau tôi có nên mở quán cà phê không?", mat_bang={"do_huong": 270, "nam_xay": 2016}, ngay_xem=XEM, **SINH)
    nx = r["ba_tru_tam_tai"]["dia"]["nhan_xet"]
    assert "Nên chú ý" in nx and "bù bằng cách" in nx


# ------------------------------------------------------------------ chuỗi Kỵ quay về điểm xuất phát
def test_chuoi_quay_ve_co_loi_rieng():
    from app.calc import tuvi_an_sao as az
    from app.hoidap import tuvi as htv
    rd = random.Random(11)
    thay = 0
    for _ in range(40):
        d = dt.date(rd.randint(1965, 2004), rd.randint(1, 12), rd.randint(1, 28))
        ls = htv.tom_tat(az.an_sao_tho(d, rd.randint(0, 11), rd.choice(["nam", "nu"]), "vi-VN", tz_lich=7.0))
        for ch in tph._luan_chuoi_chuyen_ky(ls["cung"]):
            if ch["den_cung"] != ch["tu_cung"]:
                continue
            thay += 1
            assert "quay" in ch["nghia"] and "vòng lặp" in (ch["nghia"] + ch["viec_nen_lam"]) or "dồn về lại" in ch["tieu_de"], ch
            assert "lắng xuống" not in ch["nghia"] and "ra bù đắp vội" not in ch["viec_nen_lam"]
    assert thay >= 1


# ------------------------------------------------------------------ Cẩm nang 5 trụ
def test_ten_mui_nhon_co_hai_ngoac_khong_bi_cat_o_ngoac_dau():
    k = cn._kb()["mui_nhon_kinh_doanh"] if hasattr(cn, "_kb") else None
    if k is None:
        pytest.skip("không đọc được kho mũi nhọn")
    for ma, m in k.items():
        ten, _, goc = m["ten"].rpartition(" (") if m["ten"].endswith(")") else (m["ten"], "", "")
        assert ten.count("(") == ten.count(")"), (ma, ten)


# ------------------------------------------------------------------ Hợp đôi
A = {"ngay": 15, "thang": 8, "nam": 1982}
B = {"ngay": 14, "thang": 9, "nam": 1992}


def test_hop_doi_theo_tuoi_ba_lop_khong_diem():
    r = hd.luan_hop_doi(A, B, "dong_nghiep")
    tt = r["theo_tuoi"]
    assert [x["ma"] for x in tt["lop"]] == ["chi", "menh", "can"] and tt["tuoi"] == ["Nhâm Tuất", "Nhâm Thân"]
    assert all(x["muc"] in ("thuan", "binh", "de_y") and x["y"] and x["nen"] for x in tt["lop"])
    s = json.dumps(tt, ensure_ascii=False)
    assert "diem" not in s and "%" not in s and "/100" not in s
    # lời theo đúng loại quan hệ (một nguồn với Xem lá số 2 người)
    assert hd.luan_hop_doi(A, B, "sep")["theo_tuoi"]["lop"][0]["y"] != tt["lop"][0]["y"]


def test_hop_doi_theo_tuoi_khong_cho_cap_nguoi_yeu_co_tre_duoi_16():
    tre = {"ngay": 3, "thang": 5, "nam": 2014}
    assert "theo_tuoi" not in hd.luan_hop_doi(A, tre, "nguoi_yeu")
    assert "theo_tuoi" in hd.luan_hop_doi(A, tre, "gia_dinh")


def test_nhip_nam_cung_so_khong_noi_hai_nhip_khac_nhau():
    r = hd.luan_hop_doi(A, B, "dong_nghiep", nam_xem=2026)["nhip_nam"]
    assert r["a"]["so"] == r["b"]["so"] and r["cung_nhip"] and "cùng một nhịp" in r["cach_doc"]
    khac = hd.luan_hop_doi(A, {"ngay": 2, "thang": 3, "nam": 1990}, "dong_nghiep", nam_xem=2026)["nhip_nam"]
    if khac["a"]["so"] != khac["b"]["so"]:
        assert "hai nhịp khác nhau" in khac["cach_doc"]


# ------------------------------------------------------------------ Chân dung tổng hợp
def _cd(ngay_xem: dt.date, tra_loi: dict | None = None) -> dict:
    ngay = dt.date(1982, 8, 15)
    return cd.lap({"ngay": ngay, "ti": 5, "gioi_tinh": "nam"},
                  {"lich": dt.datetime.combine(ngay, dt.time(10, 15)), "gioi_tinh": "nam", "gio_ty": "da_ty"}, tra_loi or {}, ngay_xem)


def test_do_lech_la_phep_so_muc():
    assert cd.do_lech({"tuvi": "thuan", "battu": "thuan"}) == "cung"
    assert cd.do_lech({"tuvi": "thuan", "battu": "can_bang", "nhantuong": None}) == "gan"
    assert cd.do_lech({"tuvi": "thuan", "battu": "can_chu_dong", "nhantuong": "thuan"}) == "nguoc"
    assert cd.do_lech({"tuvi": "thuan", "battu": None}) is None


def test_muc_nam_nay_lay_tu_hop_nam_nhu_thoi_gian_toi():
    """Mức "Năm nay" của ma trận = mức HỘP NĂM (lưu niên) của từng lá số, không phải mức cả chương (trộn mười năm với năm)."""
    from app.luangiai import battu_doi_song as bds, tuvi_doi_song as tds
    ngay, xem = dt.date(1982, 8, 15), dt.date(2026, 8, 1)
    tv_sinh = {"ngay": ngay, "ti": 5, "gioi_tinh": "nam"}
    bt_sinh = {"lich": dt.datetime.combine(ngay, dt.time(10, 15)), "gioi_tinh": "nam", "gio_ty": "da_ty"}
    bc = cd.lap(tv_sinh, bt_sinh, {}, xem)
    d = next(x for x in bc["ma_tran"]["dong"] if x["ma"] == "nam_nay")
    for mon, bai in (("tuvi", tds.lap(tv_sinh, xem)), ("battu", bds.lap(bt_sinh, xem))):
        c = next(c for c in bai["chuong"] if c["ma"] == "nam_nay")
        h = next((h for h in c["hop"] if h.get("ma_mau", "").startswith(cd.HOP_NAM[mon]) and h.get("muc")), None)
        if h:
            assert d["muc"][mon] == h["muc"], mon
    c7 = next(c for c in bc["chuong"] if c["ma"] == "nam_nay")
    assert any(h.get("ma_mau", "").startswith(cd.HOP_NAM["tuvi"]) for h in c7["hop"]) or not any(
        h.get("ma_mau", "").startswith(cd.HOP_NAM["tuvi"]) for h in next(c for c in tds.lap(tv_sinh, xem)["chuong"] if c["ma"] == "nam_nay")["hop"])


def test_ma_tran_co_do_lech_va_dem():
    bc = _cd(XEM)
    mt = bc["ma_tran"]
    assert all("do_lech" in d for d in mt["dong"])
    assert sum(mt["dem"].values()) == sum(1 for d in mt["dong"] if d["do_lech"])
    it = _cd(XEM, {"khuon_mat": "vuong"})["ma_tran"]
    assert it["tuong_it"] == {"so_net": 1, "toi_thieu": cd.TUONG_TOI_THIEU}
    assert "tuong_it" not in mt


# ------------------------------------------------------------------ MASTER-2b: sáu việc chốt theo hướng có lợi cho người dùng
@pytest.mark.parametrize("cau,ma", [
    ("Tháng 3 tôi có nên tuyển thêm 2 nhân viên không", "tuyen_nguoi"),
    ("Tôi có nên đóng cửa hàng không", "dong_cua"),
    ("nên sang nhượng quán cà phê không", "dong_cua"),
    ("Có nên ký hợp đồng với đối tác trong tháng 2 không", "ky_hop_dong"),
    ("ký hợp đồng thuê mặt bằng tháng sau", "mo_cua_hang"),
    ("ký hợp đồng lao động với công ty khác", "chuyen_viec"),
    ("mở cửa hàng năm sau", "mo_cua_hang"),
])
def test_ba_viec_moi_duoc_nhan_ra(cau, ma):
    from app.hoidap import chung
    from app.luangiai import co_van_hieu as h
    v = h.viec(chung.chuan_hoa_cau(cau))
    assert v is not None and v.ma == ma


@pytest.mark.parametrize("cau,qua", [
    ("Tháng 3 tôi có nên tuyển thêm 2 nhân viên không", True),
    ("năm sau có nên tuyển thêm người không", True),
    ("tuyển nhân viên tuổi nào hợp", False),
    ("nên tuyển ai trong hai ứng viên", False),
    ("tuyển người mệnh gì thì hợp tôi", False),
    ("Có nên cho nhân viên nghỉ việc", False),
])
def test_tuyen_nguoi_chi_xem_thoi_diem(cau, qua):
    """Câu chỉ hỏi THỜI ĐIỂM tuyển người được trả lời; câu chọn / loại người theo tuổi, mệnh, lá số vẫn bị từ chối."""
    from app.luangiai import co_van_tam_tai as c
    assert (c._kiem_an_toan(cau) is None) is qua


def test_viec_moi_co_du_loi_hai_ngon_ngu_va_bai_chay_duoc():
    import json, pathlib
    from app import ngon_ngu
    from app.luangiai import co_van_tam_tai as c
    goc = pathlib.Path(__file__).resolve().parents[1] / "app/kb/data"
    vi = json.loads((goc / "co_van_tam_tai_kb.json").read_text(encoding="utf-8"))["viec"]
    en = json.loads((goc / "en/co_van_tam_tai_kb.json").read_text(encoding="utf-8"))["viec"]
    for ma in ("ky_hop_dong", "tuyen_nguoi", "dong_cua"):
        assert set(vi[ma]) == set(vi["vay_von"]) and set(en[ma]) == set(vi[ma]) and len(en[ma]["dieu_kien"]) == len(vi[ma]["dieu_kien"])
        assert ma in c._MUC_TIEU
    assert "ngày sinh" in vi["tuyen_nguoi"]["giu"] and "luật sư" in vi["ky_hop_dong"]["giu"]
    for nn, cau in (("vi", "Tháng 3 tôi có nên tuyển thêm 2 nhân viên không"), ("en", "Should I close the shop")):
        with ngon_ngu.dung(nn):
            r = c.lap(cau_hoi=cau, ngay_sinh=dt.date(1982, 8, 15), gioi_tinh="nam", gio_sinh="10:15", do_tin_gio="exact", noi_sinh="ha_noi",
                      ngay_xem=dt.date(2026, 12, 24))
        assert r["hieu_cau"]["viec"]["ma"] in ("tuyen_nguoi", "dong_cua") and r["tra_loi"]["nghieng"]


def test_gop_von_neu_nguoi_gan_khau_con_trong_nhat():
    from app.luangiai import doanh_chu_gop_von as g
    thay = 0
    for a in range(1975, 1999, 3):
        for b in range(1976, 1999, 4):
            ds = [{"ten": "An", "ngay": 15, "thang": 8, "nam": a, "gioi_tinh": "nam"}, {"ten": "", "ngay": 3, "thang": 3, "nam": b, "gioi_tinh": "nu"}]
            r = g.phan_tich(ds, 2027)
            dao = g.phan_tich(ds[::-1], 2027)
            assert [x["ma"] for x in r["khau_con_trong"]] == [x["ma"] for x in dao["khau_con_trong"]]      # đảo danh sách: cùng khâu trống
            for x in r["khau_con_trong"]:
                gn = x.get("gan_nhat")
                if gn:
                    thay += 1
                    assert gn["pt"] >= int(g.NGUONG_GAN * 100) and gn["ten"] in gn["loi"] and str(gn["pt"]) in gn["loi"]
                    assert gn["ten"] == ("An" if gn["vi_tri"] == 0 else "thành viên thứ 2")
    assert thay > 0


def test_cau_bu_khuyet_noi_dung_hanh():
    """Câu bù khuyết phân biệt "hành lá số cần thêm" (dụng thần) với "hành ít nhất" — không gọi chung là "hành thiếu"."""
    from app.calc import doanh_chu as dc
    kq = dc.ban_do_doi_ngu({"ten": "Chủ", "ngay": 15, "thang": 8, "nam": 1982, "gioi_tinh": "nam"},
                           [{"ten": f"N{i}", "ngay": 3 + i, "thang": 1 + i, "nam": 1985 + i, "gioi_tinh": "nu", "dong_y_tu_nguyen": True} for i in range(8)],
                           nam_xem=2027) if "nam_xem" in dc.ban_do_doi_ngu.__code__.co_varnames else None
    if kq is None:
        pytest.skip("chữ ký hàm khác")
    oc = kq["ong_chu"]
    assert oc["hanh_dung_than"] and oc["hanh_can_bu"]
    loi = " ".join(y["chi_tiet"] for nv in kq.get("nhan_su", kq.get("doi_ngu", [])) for y in nv.get("bang_phan_tich", nv.get("phan_tich", [])) if isinstance(y, dict))
    assert "cần bù hành" not in loi


def test_chan_dung_hai_la_so_tra_loi_cung_cau():
    bc = _cd(dt.date(2026, 12, 24))
    from app.luangiai import battu_doi_song as bds, tuvi_doi_song as tds
    ngay, xem = dt.date(1982, 8, 15), dt.date(2026, 12, 24)
    tv = tds.lap({"ngay": ngay, "ti": 5, "gioi_tinh": "nam"}, xem)
    bt = bds.lap({"lich": dt.datetime.combine(ngay, dt.time(10, 15)), "gioi_tinh": "nam", "gio_ty": "da_ty"}, xem)
    goc = {m: {t["ma_mau"]: t["tra_loi"] for c in b["chuong"] for t in (c.get("luan_hoi") or {}).get("tra_loi", [])} for m, b in (("tuvi", tv), ("battu", bt))}
    thay = {c["ma"]: c["hai_tra_loi"] for c in bc["chuong"] if c.get("hai_tra_loi")}
    assert set(thay) == {"cong_viec_tien", "tinh_cam_gia_dinh"}
    assert len(thay["cong_viec_tien"]) <= cd.HAI_LA_TOI_DA["cong_viec_tien"] == 2          # chương đọc miễn phí: chỉ hai câu
    for ds in thay.values():
        for r in ds:
            assert r["ma"] not in ("ben", "nguoi_thu_ba")                                   # nhãn nặng LH-1 không tách khỏi chương gốc
            for m in ("tuvi", "battu"):
                assert goc[m][r[m]["ma_mau"]] == r[m]["tra_loi"] and r[m]["phai"]          # CHÉP nguyên câu + mã của bài gốc
            assert r["lech"] == cd.do_lech({"tuvi": r["tuvi"]["sac"], "battu": r["battu"]["sac"]})


def test_chan_dung_tre_va_nguoi_cao_tuoi_khong_co_hai_tra_loi_cong_viec():
    for nam in (2014, 1960):
        ngay = dt.date(nam, 8, 15)
        bc = cd.lap({"ngay": ngay, "ti": 5, "gioi_tinh": "nam"},
                    {"lich": dt.datetime.combine(ngay, dt.time(10, 15)), "gioi_tinh": "nam", "gio_ty": "da_ty"}, {}, dt.date(2026, 12, 24))
        assert not any(r["tu_chuong"] in ("su_nghiep", "tien_bac") for c in bc["chuong"] for r in c.get("hai_tra_loi", []))
        if nam == 2014:
            assert not any(c.get("hai_tra_loi") for c in bc["chuong"])
