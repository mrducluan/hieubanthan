"""ANH-THAT — lỗi lộ ra khi chạy ảnh mặt + ảnh hai bàn tay thật qua trang (2026-12-24).

Ảnh và số đo của người thật KHÔNG vào repo (dữ liệu sinh trắc): mọi con số dưới đây là số DỰNG, chọn sao cho rơi
đúng tình huống đã gặp (ngón giữa nằm giữa hai thước cũ; hai tay một người lệch nhau vì góc chụp; chân tóc dò thấp)."""
from app.calc import chi_tay_do, nhan_tuong, nhan_tuong_do, tuong_fuzzy
from app.kb import chi_tay_kb as kb_tay
from app.luangiai import chi_tay_hop_nhat
from tests.test_nhan_tuong_do import mau

SD_TRAI = {"dai_long": 1, "rong_long": 0.60, "ngon": {"cai": 0.85, "tro": 0.74, "giua": 0.80, "ap_ut": 0.76, "ut": 0.64}, "tro_ap_ut": 0.95}
SD_PHAI = {"dai_long": 1, "rong_long": 0.62, "ngon": {"cai": 0.88, "tro": 0.79, "giua": 0.90, "ap_ut": 0.83, "ut": 0.70}, "tro_ap_ut": 0.95}


def _nhom(sd):
    return tuong_fuzzy.cau_noi_chi_tay(sd)


def test_mot_thuoc_do_ngon_tay_cho_ca_hai_he():
    """Cùng một bàn tay không được vừa mang nhãn «ngón ngắn» (thước KB) vừa xếp nhóm «ngón dài» (thước riêng)."""
    ng = kb_tay.do_tay_cfg()["nguong"]
    for sd in (SD_TRAI, SD_PHAI):
        f = _nhom(sd)
        giua = sd["ngon"]["giua"]
        tag = f["chi_so_fuzzy"]["ngon_giua"]["semantic_tag"]
        assert (tag == "ngon_tay_ngan") == (giua < ng["ngon_ngan"])
        assert (tag == "ngon_tay_dai") == (giua > ng["ngon_dai"])
        ma = f["dang_ban_tay"]["ma"]
        if giua < ng["ngon_ngan"]:
            assert ma in ("hoa", "tho"), "nhãn ngón ngắn thì nhóm phải là nhóm ngón ngắn"
        if sd["rong_long"] < ng["long_dai"]:
            assert ma in ("hoa", "thuy")
            assert f["chi_so_fuzzy"]["rong_long"]["semantic_tag"] == "long_ban_tay_dai"


def test_hai_tay_cung_mot_nguoi_khong_bi_xep_hai_nhom():
    assert _nhom(SD_TRAI)["dang_ban_tay"]["ma"] == _nhom(SD_PHAI)["dang_ban_tay"]["ma"] == "hoa"


def test_thuoc_quet_ca_dai_khong_mau_thuan():
    ng = kb_tay.do_tay_cfg()["nguong"]
    for i in range(60, 131, 2):
        for j in range(45, 100, 3):
            sd = {"rong_long": j / 100, "ngon": {"giua": i / 100}, "tro_ap_ut": 0.95}
            ma = _nhom(sd)["dang_ban_tay"]["ma"]
            if i / 100 < ng["ngon_ngan"]:
                assert ma in ("hoa", "tho")
            if i / 100 > ng["ngon_dai"]:
                assert ma in ("thuy", "khi")
            if j / 100 < ng["long_dai"]:
                assert ma in ("hoa", "thuy")
            if j / 100 > ng["long_rong"]:
                assert ma in ("tho", "khi")


def _kq(sd):
    return {"hop_le": True, "so_do": sd, "fuzzy_bridge": _nhom(sd)}


def test_chenh_ti_le_hai_tay_khong_thanh_loi_ve_con_nguoi():
    """Xương hai bàn tay một người gần bằng nhau: chênh tỉ lệ trên ảnh là sai số góc chụp, không phải «đã rèn luyện»."""
    khac = {**SD_PHAI, "ngon": {**SD_PHAI["ngon"], "giua": 1.10}}
    for a, b in ((SD_TRAI, SD_PHAI), (SD_TRAI, khac)):
        s = chi_tay_hop_nhat.so_sanh_hai_tay(_kq(a), _kq(b))
        for cam in ("rèn luyện", "điều chỉnh cách ứng xử", "thích nghi", "dịch chuyển này gợi ý"):
            assert cam not in s["nhan_xet"], s["nhan_xet"]
    s = chi_tay_hop_nhat.so_sanh_hai_tay(_kq(SD_TRAI), _kq(khac))
    assert s["chuyen_dich_hanh"] and "góc chụp" in s["nhan_xet"]


def _do(d3):
    """Mặt mẫu tổng hợp của bộ test đo ảnh, kéo điểm chân tóc xuống thấp (như khi máy dò dừng ở tóc mái)."""
    diem = {k: {"x": v[0], "y": v[1]} for k, v in mau().items()}
    may_y, cam_y = diem["may_trai"]["y"], diem["cam"]["y"]
    diem["chan_toc"]["y"] = may_y - 0.20 * (cam_y - may_y) / 0.80     # phần trán ≈ 20 % chiều dài mặt
    return nhan_tuong_do.do_mat(diem, 1.0, dac_trung_3d=d3)


def test_chan_toc_may_do_thi_net_tran_la_do_tin_thap():
    """Điểm chân tóc máy dò theo màu là điểm kém chắc nhất (tóc mái rủ → dò thấp): nét suy từ nó phải gắn «nên kiểm»."""
    co = _do({"chan_toc_may": 1, "son_can_z": 0.3})
    g = {x["cau"]: x for x in co["goi_y"]}
    assert g["tam_dinh"]["lua_chon"] == "tran_ngan" and g["tran"]["lua_chon"] == "hep_thap"
    for c in ("tam_dinh", "tran"):
        assert g[c]["do_tin"] == "thap" and g[c]["ly_do_tin"] == "chan_toc"
    assert any("chân tóc" in x.lower() for x in co["canh_bao"])
    khong = _do({"chan_toc_may": 0, "son_can_z": 0.3})
    g2 = {x["cau"]: x for x in khong["goi_y"]}
    assert "ly_do_tin" not in g2["tam_dinh"] and not any("chân tóc" in x.lower() for x in khong["canh_bao"])


def test_ngu_hinh_it_net_thi_khong_ve_cot():
    assert nhan_tuong.ngu_hinh({})["ve_cot"] is False
    luat = nhan_tuong.kb.ngu_hinh_luat()
    tl = {}
    for q, bang in luat.items():
        tl[q] = next(iter(bang))
        if len(tl) == 4:
            break
    nh = nhan_tuong.ngu_hinh(tl)
    assert nh["ve_cot"] is (sum(nh["diem"].values()) >= 3)
