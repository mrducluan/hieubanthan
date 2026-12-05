# -*- coding: utf-8 -*-
"""NL-1 (chủ dự án chốt 2026-12-02; thay PR #446 sau review 2026-12-05) — ba tầng từ nhạy cảm, máy kiểm thật:

- Tầng 3 (giọng AI) + Tầng 1 (khoá cứng, gồm "phá sản") chặn ở mọi chỗ.
- Tầng 2 nói được CHỈ trong thân hộp có căn cứ + việc nên làm, người đọc từ 16 tuổi — bộ kiểm (`kiem_tang_2`) và bộ lọc
  lúc chạy (`chan_tang_2`).
- Chữ "vật phẩm" trần đã mở; lời gợi ý mua vật phẩm / vật phẩm hứa đổi vận luôn chặn.
- Pilot Bát tự: câu tóm tắt chương dựng từ hộp của chính lá số (ý 1), khối "mạnh nhất · cần để tâm nhất" (ý 2), mã kiểm
  chứng của câu tóm tắt để đo với câu KB cũ (ý 4).
"""
from __future__ import annotations

import datetime as dt
import random
import re

import pytest

from app.kb import battu_doi_song_kb as bkb, nl1, sach_ghi as sg, tuvi_doi_song_kb as kds
from app.luangiai import battu_doi_song as bds, doi_song_khuon as kh
from app.narrative import kiem_ai

XEM = dt.date(2026, 12, 5)


def _bc(nam, thang, ngay, gio, gt="nam", **kw):
    kw.setdefault("tom_tat_kieu", "hop")
    kw.setdefault("tom_nho", True)            # như `toan_bo.battu`: bài cho cha mẹ đọc hộ dùng `tom_tat_nho`      # pilot: chỉ bài Luận giải toàn bộ (`toan_bo.battu`) dùng "hop"
    return bds.lap({"lich": dt.datetime(nam, thang, ngay, gio, 0), "gioi_tinh": gt}, ngay_xem=XEM, **kw)


# ------------------------------------------------------------------ ba tầng: một nguồn
def test_ba_tang_tach_rieng_va_hop_lai():
    ai, an, t2 = kds.cum_giong_ai(), kds.cam_an_toan(), kds.tang_2()
    assert {"hành trình", "năng lượng vũ trụ", "chìa khoá vàng"} <= set(ai)
    assert {"phá sản", "chết", "định mệnh", "bạn sẽ"} <= set(an)
    assert {"khắc", "hình khắc", "ly hôn", "tai nạn", "kiện tụng", "thế xấu", "hai lần đò"} <= set(t2)
    assert not ({"xung khắc", "hao tài", "chịu thiệt"} & set(kds.cum_cam_ai()))   # NL-1b: lời thường, mở mọi chỗ
    assert not (set(ai) & set(an)) and not (set(an) & set(t2)) and not (set(ai) & set(t2))
    assert kds.cum_cam() == list(dict.fromkeys([*ai, *an]))           # chặn mọi chỗ
    assert kds.cum_cam_ai() == list(dict.fromkeys([*ai, *an, *t2]))   # chỗ không xét được vị trí: hợp ba tầng
    assert "phá sản" in kh.cum_cam_chung() and "khắc" not in kh.cum_cam_chung()


def test_vat_pham_tran_mo_khong_con_trong_danh_sach_nao():
    for ds in (kds.cum_cam(), kh.cum_cam_chung(), bkb.cum_cam(), kiem_ai.VAT_PHAM):
        assert "vật phẩm" not in ds


@pytest.mark.parametrize("cau", [
    "Nên mua vật phẩm phong thuỷ đặt ở phòng khách.",
    "Bạn có thể sắm thêm vật phẩm hợp mệnh.",
    "Thỉnh một linh vật về đặt trên bàn.",
    "Đặt vật phẩm để chiêu tài.",
    "Dùng vật phẩm giải hạn đầu năm.",
])
def test_goi_y_mua_bi_chan(cau):
    assert nl1.goi_y_mua(cau), cau
    assert sg.kiem_loi(cau) and sg.kiem_sat(cau)
    assert any("gợi ý mua" in x for x in kiem_ai.kiem(cau, "Phòng khách hợp ánh sáng ấm.", kiem_y_moi=False))


@pytest.mark.parametrize("cau", [
    "Không cần mua vật phẩm hay làm lễ để đổi vận.",
    "Đừng mua vật phẩm chỉ vì lời hứa đổi vận.",
    "Sách xưa có nhắc tới vật phẩm trong nhà như gương, chuông.",
    "Bạn không phải bỏ tiền mua vật phẩm nào.",
    "Dọn bớt vật phẩm cũ để lối đi thông thoáng.",
])
def test_vat_pham_noi_binh_thuong_hoac_phu_dinh_thi_qua(cau):
    assert not nl1.goi_y_mua(cau), cau
    assert not sg.kiem_loi(cau)


def test_pha_san_bi_chan_o_moi_bo_kiem():
    van, nguon = "Làm ăn dễ phá sản nếu góp vốn miệng.", "Làm ăn dễ kẹt dòng tiền nếu góp vốn miệng."
    assert any("phá sản" in x for x in kiem_ai.kiem(van, nguon, kiem_y_moi=False))
    assert sg.kiem_sat(van)
    assert kds.tim_cum_cam(van, kh.cum_cam_chung())


# ------------------------------------------------------------------ Tầng 2: vị trí
def _bao(hop: dict, **c) -> dict:
    return {"vai_doc": c.pop("vai_doc", "ban_than"),
            "chuong": [{"ma": "tien_bac", "tieu_de": "Tiền bạc", "tom_tat": c.pop("tom_tat", "Tiền vào ra đều."),
                        "doan": c.pop("doan", []), "hop": [hop]}]}


_HOP_DU = {"loai": "luu_y", "tieu_de": "Tiền dễ ra vì bạn bè", "ma_mau": "ds.bt.tien_bac.x.vap",
           "noi_dung": "Thế lá số dễ vướng kiện tụng khi góp vốn miệng.", "can_cu": ["Kiếp Tài lộ can tháng"],
           "huong_xu_ly": "Nên ghi giấy mọi khoản góp vốn."}


def test_tang_2_trong_than_hop_du_dieu_kien_thi_duoc():
    assert kh.kiem_tang_2(_bao(dict(_HOP_DU))) == []


@pytest.mark.parametrize("sua,bao", [
    ({"can_cu": []}, "hop.noi_dung"),                                   # thiếu căn cứ
    ({"huong_xu_ly": ""}, "hop.noi_dung"),                              # thiếu việc nên làm
    ({"tieu_de": "Dễ kiện tụng vì bạn bè"}, "hop.tieu_de"),               # tiêu đề
])
def test_tang_2_sai_cho_trong_hop(sua, bao):
    loi = kh.kiem_tang_2(_bao({**_HOP_DU, **sua}))
    assert loi and loi[0][1] == bao


@pytest.mark.parametrize("c,bao", [
    ({"tom_tat": "Mảng này dễ kiện tụng."}, "chuong.tom_tat"),
    ({"doan": ["Năm sau dễ ly hôn nếu không nói chuyện."]}, "chuong.doan"),
    ({"vai_doc": "cha_me"}, "hop.noi_dung"),                            # bài cho cha mẹ đọc hộ: không đâu cả
])
def test_tang_2_sai_cho_ngoai_hop(c, bao):
    loi = kh.kiem_tang_2(_bao(dict(_HOP_DU), **c))
    assert any(x[1] == bao for x in loi), loi


def test_khac_phuc_khong_phai_tang_2():
    assert nl1.co_tang_2("Nên khắc phục thói quen đổi ý.") == []
    assert nl1.co_tang_2("Ngồi lại một buổi có người thứ ba trung lập.") == []      # người hoà giải
    assert nl1.co_tang_2("Dễ có người thứ ba nếu thiếu ranh giới.") == ["người thứ ba"]


def test_nl1b_ba_tu_thuong_khong_con_la_tang_2():
    """Chủ dự án 2026-12-05: "xung khắc", "hao tài", "chịu thiệt" dùng được ở mọi chỗ; "khắc" trần, "hình khắc" vẫn kiểm vị trí."""
    assert nl1.co_tang_2("Dễ xung khắc quan điểm, hao tài hoặc chịu thiệt khi làm miệng.") == []
    from app.kb import sach_ghi
    assert "chịu thiệt" not in sach_ghi._CAM_CUM and "sa sút" in sach_ghi._CAM_CUM   # lời tóm sách cũng thôi chặn
    assert kh.kiem_tang_2(_bao(dict(_HOP_DU), tom_tat="Mảng này dễ hao tài, dễ xung khắc và chịu thiệt.")) == []
    assert nl1.co_tang_2("Hai tuổi khắc nhau.") == ["khắc"]
    assert set(nl1.co_tang_2("Sách ghi hình khắc người thân.")) == {"khắc", "hình khắc"}


def test_cho_muon_chuong_giu_cau_kb():
    """Hỏi đáp, Chân dung, Nhà Tôi gọi `lap` không truyền kiểu → câu KB (câu từ hộp chỉ ở bài Luận giải toàn bộ)."""
    bc = bds.lap({"lich": dt.datetime(1988, 10, 24, 14, 0), "gioi_tinh": "nu"}, ngay_xem=XEM)
    assert all(".tom.kb." in c["tom_kc"]["ma_mau"] for c in bc["chuong"] if c.get("tom_kc"))
    from app.luangiai import toan_bo
    tb = toan_bo.battu({"lich": dt.datetime(1988, 10, 24, 14, 0), "gioi_tinh": "nu"}, XEM)
    assert any(".tom.hop." in c["tom_kc"]["ma_mau"] for c in tb["chuong"] if c.get("tom_kc"))


def test_bo_loc_luc_chay_bo_hop_va_doan_sai_cho():
    bc = _bao({**_HOP_DU, "can_cu": []}, doan=["Đoạn đầu.", "Năm sau dễ ly hôn."])
    bc["cot_loi"] = [{**_HOP_DU, "tieu_de": "Dễ kiện tụng"}]
    assert kh.chan_tang_2(bc) == 3
    assert bc["chuong"][0]["hop"] == [] and bc["chuong"][0]["doan"] == ["Đoạn đầu."] and bc["cot_loi"] == []
    ok = _bao(dict(_HOP_DU))
    assert kh.chan_tang_2(ok) == 0 and len(ok["chuong"][0]["hop"]) == 1


# ------------------------------------------------------------------ pilot Bát tự: ý 1, 2, 4
def _mau(n=60, seed=7):
    r = random.Random(seed)
    for _ in range(n):
        yield (r.randint(1950, 2008), r.randint(1, 12), r.randint(1, 28), r.randint(0, 23), r.choice(["nam", "nu"]))


@pytest.fixture(scope="module")
def nhieu():
    return [_bc(*x[:4], gt=x[4]) for x in _mau()]


def test_bao_cao_that_dat_ba_tang(nhieu):
    for bc in nhieu:
        assert kh.kiem_giong_van(bc, mo_dun="battu") == [], kh.kiem_giong_van(bc, mo_dun="battu")[:3]


def test_tom_tat_dung_tu_hop_cua_chinh_la_so(nhieu):
    """Ý 1: câu tóm tắt chương chứa đúng tiêu đề hộp của chương (không thêm dữ kiện); khác nhau giữa người cùng mức."""
    so_hop, cau = 0, {}
    for bc in nhieu:
        for c in bc["chuong"]:
            kc = c.get("tom_kc")
            if c["ma"] not in kh.CHUONG_TUONG_PHAN:
                assert not kc
                continue
            assert kc["ma_mau"] == f"ds.bt.{c['ma']}.tom.{kc['ma_mau'].split('.tom.')[1].split('.')[0]}.{c['muc']}"
            if ".tom.hop." in kc["ma_mau"]:
                so_hop += 1
                tieu = [h["tieu_de"].rstrip(".").lower() for h in c["hop"]]
                assert any(t[1:] in c["tom_tat"].lower() for t in tieu if len(t) >= 12), (c["tom_tat"], tieu)
                assert c["doan"][:1] != [bkb.tom_tat(c["ma"], c["muc"])]
                cau.setdefault((c["ma"], c["muc"]), set()).add(c["tom_tat"])
    assert so_hop >= 200
    # cùng chương cùng mức nhưng lời khác nhau (trước NL-1: một câu cố định cho mọi người)
    assert max(len(v) for v in cau.values()) >= 8


def test_thuan_noi_dut_khoat_can_luu_y_kem_viec(nhieu):
    for bc in nhieu:
        for c in bc["chuong"]:
            if ".tom.hop." not in (c.get("tom_kc") or {}).get("ma_mau", ""):
                continue
            if c["muc"] == "thuan":
                assert c["tom_tat"].startswith(("Đây là mảng thuận", "Mảng này thuận")), c["tom_tat"]
            if c["muc"] == "can_chu_dong":
                assert c["tom_tat"].startswith(("Mảng này cần bạn chủ động",)), c["tom_tat"]


def test_tuong_phan_doc_dung_muc_chuong(nhieu):
    co = 0
    for bc in nhieu:
        tq = next(c for c in bc["chuong"] if c["ma"] == "tong_quan")
        tp = tq.get("tuong_phan")
        if not tp:
            continue
        co += 1
        muc = {c["ma"]: c.get("muc") for c in bc["chuong"]}
        if tp["manh"]:
            assert muc[tp["manh"]["ma"]] == "thuan" and tp["manh"]["ma"] in kh.CHUONG_TUONG_PHAN
        if tp["can_tam"]:
            assert muc[tp["can_tam"]["ma"]] == "can_chu_dong" and tp["can_tam"]["ma"] != "suc_khoe"
        assert not nl1.co_tang_2(f"{(tp['manh'] or {}).get('diem', '')} {(tp['can_tam'] or {}).get('diem', '')}")
    assert co >= 30


def test_che_do_kb_giu_cau_cu_va_co_ma_rieng():
    bc = _bc(1988, 10, 24, 14, "nu", tom_tat_kieu="kb")
    for c in bc["chuong"]:
        if c.get("tom_kc"):
            assert ".tom.kb." in c["tom_kc"]["ma_mau"]
            assert c["tom_tat"] == bkb.tom_tat(c["ma"], c["muc"])
    assert not next(c for c in bc["chuong"] if c["ma"] == "tong_quan").get("tuong_phan")


def test_tre_duoi_16_giu_cau_kb_khong_tuong_phan_khong_tang_2():
    bc = _bc(2016, 5, 10, 9)
    assert bc["vai_doc"] == "cha_me"
    assert not next(c for c in bc["chuong"] if c["ma"] == "tong_quan").get("tuong_phan")
    assert all(".tom.kb." in c["tom_kc"]["ma_mau"] for c in bc["chuong"] if c.get("tom_kc"))
    assert kh.kiem_tang_2(bc) == []
    # NL-1 đợt 2b: bài cho cha mẹ đọc hộ dùng `tom_tat_nho` — nói về "con", viết cho cha mẹ, không phải câu của người lớn
    for c in bc["chuong"]:
        if c.get("tom_kc"):
            assert c["tom_tat"] == bkb.tom_tat(c["ma"], c["muc"], nho=True)
            if bkb._lay("tom_tat_nho", c["ma"], c["muc"]):
                assert "con" in c["tom_tat"].lower().split() and c["tom_tat"] != bkb.tom_tat(c["ma"], c["muc"])
    lon = _bc(1988, 10, 24, 14, "nu", tom_tat_kieu="kb")
    assert all(c["tom_tat"] == bkb.tom_tat(c["ma"], c["muc"]) for c in lon["chuong"] if c.get("tom_kc"))
    # nơi mượn chương (hỏi đáp, Chân dung…) gọi `lap` không bật `tom_nho` → giữ câu chung, không lẫn "con" vào lời xưng "bạn"
    muon = bds.lap({"lich": dt.datetime(2016, 5, 10, 9, 0), "gioi_tinh": "nam"}, ngay_xem=XEM)
    assert all(c["tom_tat"] == bkb.tom_tat(c["ma"], c["muc"]) for c in muon["chuong"] if c.get("tom_kc"))


def test_tom_tat_nho_du_o_gon_va_sach():
    """`tom_tat_nho` (vi + en): đủ ô cho mọi chương có câu KB trừ Tình cảm (trẻ < 16 không có chương này), ≤ 35 từ
    (gọn trên điện thoại), không Tầng 1 / 2 / 3, không lời vợ chồng – làm ăn."""
    from app import ngon_ngu
    from app.kb import nap
    for ng in ("vi", "en"):
        with ngon_ngu.dung(ng):
            d = nap.doc("battu_doi_song_kb.json")
            tt, nho = d["tom_tat"], d["tom_tat_nho"]
            assert set(nho) == set(tt) - {"tinh_cam"}, ng
            for ch, m in nho.items():
                assert set(m) == {"thuan", "can_bang", "can_chu_dong"}, (ng, ch)
                for muc, s in m.items():
                    assert len(s.split()) <= 35, (ng, ch, muc, len(s.split()))
                    if ng == "vi":
                        assert not nl1.co_tang_2(s) and not kds.tim_cum_cam(s, kds.cum_cam()), (ch, muc, s)
                        assert not re.search(r"vợ|chồng|người ấy|hôn nhân|đối tác|hùn hạp|sếp", s), (ch, muc, s)


def test_kb_tom_tat_khong_co_tang_2():
    """Câu tóm tắt KB (Bát tự + Tử vi) hiện ở đầu chương — không mang từ Tầng 2."""
    from app.kb import nap
    for tep in ("battu_doi_song_kb.json", "tuvi_doi_song_kb.json"):
        for khoa in ("tom_tat", "tom_tat_nho"):
            for ch, m in (nap.doc(tep).get(khoa) or {}).items():
                for muc, s in (m or {}).items():
                    assert not nl1.co_tang_2(s), (tep, khoa, ch, muc, s)


def test_ban_anh_cung_hop_cung_ma():
    """Bản Anh chọn đúng cùng hộp (quyết theo bản Việt): cùng mã kiểm chứng câu tóm tắt, cùng chương tương phản."""
    from app import ngon_ngu
    vi = _bc(1975, 3, 2, 6)
    with ngon_ngu.dung("en"):
        en = _bc(1975, 3, 2, 6)
    assert [c.get("tom_kc") for c in vi["chuong"]] == [c.get("tom_kc") for c in en["chuong"]]
    tp = lambda bc: next(c for c in bc["chuong"] if c["ma"] == "tong_quan").get("tuong_phan")  # noqa: E731
    assert (tp(vi) or {}).get("can_tam", {}).get("ma") == (tp(en) or {}).get("can_tam", {}).get("ma")
    for c in en["chuong"]:
        if ".tom.hop." in (c.get("tom_kc") or {}).get("ma_mau", ""):
            assert not any(ch in c["tom_tat"] for ch in "ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ"), c["tom_tat"]
