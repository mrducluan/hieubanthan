# -*- coding: utf-8 -*-
"""DUYET-2 — đo ĐỘ PHƠI của từng câu trong kho tri thức: chạy engine trên bộ lá số mẫu, đếm mỗi câu KB hiện ra ở bao
nhiêu bài luận. Dùng để soát theo độ phơi (câu hiện nhiều soát kỹ, câu hiếm soát nhẹ, câu không bao giờ hiện thì khỏi
soát — và là dấu hiệu KB thừa hoặc engine thiếu nhánh).

Cách đo (không sửa engine, không đánh dấu chuỗi): gom MỌI chuỗi trong báo cáo, bỏ dấu câu, cắt thành cụm `K` âm tiết
liền nhau; một câu KB "hiện" trong bài khi ≥ `NGUONG` số cụm của nó có trong bài. Nhờ vậy câu bị engine cắt làm tiêu đề +
thân, nối thêm vế, hay đổi một chữ vẫn nhận ra; câu chỉ trùng vài chữ thì không.

    cd engine && python scripts/do_phoi_kb.py            # 1.000 lá, ghi fixtures/do_phoi/ + docs/DO-PHOI-KHO-TRI-THUC.md
    python scripts/do_phoi_kb.py --so-la 60 --khong-ghi  # chạy thử nhanh

Không chạy trong CI (vài phút). Cửa máy `tests/test_cua_kb.py` đọc kết quả đã ghi."""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import re
import sys
import unicodedata
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC))

DATA = GOC / "app" / "kb" / "data"
RA = GOC / "fixtures" / "do_phoi"
BAO_CAO = GOC.parent / "docs" / "DO-PHOI-KHO-TRI-THUC.md"
NGAY_XEM = dt.date(2026, 11, 10)
K = 4            # số âm tiết một cụm
NGUONG = 0.6     # tỉ lệ cụm của câu KB phải có trong bài
NGAN = 6         # câu dưới ngần này âm tiết (nhãn, tên mục) không đo — trùng ngẫu nhiên quá dễ

# Khoá không phải lời cho người đọc: nguồn, trạng thái, danh sách từ cấm, mã.
BO_KHOA = {"cum_giong_ai", "cam_an_toan", "tang_2", "cum_chung_chung", "source", "source_id", "school_id", "trang_thai",
           "can_doi_chieu", "nguon", "han", "am", "ma", "id", "slug", "tu_khoa", "ten_khac"}

# Bộ chạy → tệp KB mà bộ chạy ấy là nơi hiện CHÍNH. Tệp không có bộ chạy thì chưa đo (ghi rõ, không báo "0 lần").
GOC_TUVI = ("tuvi_kb.json", "tuvi_cach_cuc.json")
BO_CHAY = {
    "tuvi": ["tuvi_doi_song_kb.json", "tuvi_luan_hoi_kb.json", "tuvi_y_bo_sung.json", "tuvi_sach_ghi.json",
             "chu_y_kb.json", "suc_khoe_kb.json", "tuvi_phi_hoa_kb.json", "tuvi_sao_luu_kb.json",
             "sao_han_kb.json", "tuvi_trung_chau_cung.json", "tuvi_trung_chau_60_tinh_he.json",
             "tuvi_phi_hoa_luong_672.json", "tuvi_tu_van_thai_tue.json", "hoan_canh_kb.json", "tuoi_cao_kb.json",
             *GOC_TUVI],
    "battu": ["battu_doi_song_kb.json", "battu_luan_hoi_kb.json", "battu_trich_thien_tuy_bo_chu.json",
              "battu_thien_ly_menh_cao.json", "battu_dieu_hau.json", "hoan_canh_kb.json", "tuoi_cao_kb.json"],
    # Kho gốc Tử vi còn hiện ở hai nơi khác bài luận: lá số (nghĩa sao, cách cục, câu sách) và trang kiến thức.
    "tuvi_la_so": [*GOC_TUVI, "tuvi_cung_sao_menh_kb.json"],
    "tuvi_trang": [*GOC_TUVI, "bo_sung_sao.json", "bo_sung_cung.json", "bo_sung_hoa_cung.json", "tuvi_co_thu.json",
                   "su_kien_kb.json"],
    # DUYET-12: nơi hiện riêng của phần còn lại hai mảng Tử vi, Bát tự — bản đồ tương tác, lá số hai người, lá số Bát tự,
    # trang kiến thức Bát tự, công cụ cho chủ doanh nghiệp (người mẫu + giờ sinh của bộ lá chuẩn, ghép có hạt giống).
    "tuvi_ban_do": ["tuvi_ban_do_kb.json"],
    "tuvi_hai_nguoi": ["tuvi_hai_nguoi_kb.json"],
    "battu_la_so": ["battu_ngay_gio.json", "battu_dieu_hau.json"],
    "battu_ban_do": ["battu_ban_do_kb.json"],
    "battu_trang": ["bo_sung_nhat_chu.json", "bo_sung_thap_than.json"],
    "doanh_chu": ["doanh_chu_lich_kb.json", "doanh_chu_quan_ly_kb.json", "doanh_chu_gop_von_kb.json"],
    # DUYET-13: Kỳ Môn, lịch – tuổi – tập quán và các tệp dùng chung nhiều mảng — gọi API như web, người mẫu của bộ lá chuẩn.
    "ky_mon": ["ky_mon_kb.json", "ky_mon_bi_kip_cuu_don.json", "chuyen_nghia_kb.json"],
    "lich": ["hoang_lich_kb.json", "tuoi_dan_gian_kb.json", "nam_tong_quan_kb.json"],
    "gia_dinh": ["gia_dinh_kb.json"],
    "thoi_gian": ["tuoi_cao_kb.json", "thoi_gian_lop_kb.json", "ke_hoach_thang_kb.json", "nhat_quan_kb.json"],
    "chan_dung": ["chan_dung_kb.json", "chan_dung_net_kb.json", "giao_thoa_kb.json", "nhat_quan_kb.json", "push_sang_nay.json"],
    "hom_nay": ["goi_y_cheo_kb.json", "tuan_hai_nguoi_kb.json", "push_sang_nay.json"],
    "tra_cuu": ["tu_dien.json", "y_dinh_chung.json"],
    # DUYET-3b: hỏi đáp — chạy lại đúng các lượt hỏi đáp của golden đầu ra (`tests/_dau_ra.py`: mọi câu có nhãn trong kho
    # câu hỏi, hồ sơ xoay vòng), mỗi câu trả lời là một "bài".
    "tuvi_hoi": [*GOC_TUVI, "tuvi_sach_ghi.json", "tuvi_luan_hoi_kb.json", "tuvi_doi_song_kb.json", "chu_y_kb.json",
                 "suc_khoe_kb.json", "sao_han_kb.json"],
    "battu_hoi": ["battu_kb.json", "battu_sach_ghi.json", "battu_doi_song_kb.json", "battu_luan_hoi_kb.json",
                  "chu_y_kb.json", "suc_khoe_kb.json"],
}
# DUYET-8: năm mảng còn lại (Thần số, Kinh Dịch, Phong thuỷ, Nhân tướng, Tarot). Mỗi mảng đo MỌI tệp của mảng theo sổ
# `kb.do_tin.SO` (trừ tệp kỹ thuật) ở ba nơi: bài xem của người dùng (bộ mẫu sinh tất định, 1.000 người / lượt gieo / bộ
# câu trả lời), hỏi đáp (đúng các lượt hỏi đáp của golden đầu ra) và trang kiến thức của mảng.
MANG_MOI = {"thanso": "Thần số", "kinhdich": "Kinh Dịch", "phongthuy": "Phong thuỷ", "nhantuong": "Nhân tướng",
            "tarot": "Tarot"}
TRANG_MANG = {"thanso": ("so", "so_kep", "cap_so", "nghe", "tinh_yeu", "nam_ca_nhan", "no_nghiep"), "kinhdich": ("que",),
              "phongthuy": ("dau_hieu",), "nhantuong": ("bo_vi",), "tarot": ("la_bai",)}
HOI_MANG = ("thanso", "kinhdich", "phongthuy")      # mảng có kho câu hỏi đáp trong golden đầu ra


def tep_mang(mang: str) -> list[str]:
    from app.kb import do_tin  # noqa: PLC0415
    return sorted(t for t, v in do_tin.SO.items() if v.get("mang") == mang and v.get("muc") != "he_thong"
                  and (DATA / t).exists())


for _m, _ten in MANG_MOI.items():
    BO_CHAY[_m] = tep_mang(_m)
    BO_CHAY[f"{_m}_trang"] = tep_mang(_m)
    if _m in HOI_MANG:
        BO_CHAY[f"{_m}_hoi"] = tep_mang(_m)

TEN_BO = {"tuvi": "Luận giải Tử vi", "battu": "Luận giải Bát tự", "tuvi_la_so": "Lá số Tử vi (an sao)",
          "tuvi_trang": "Trang kiến thức Tử vi (mỗi trang là một bài)",
          "tuvi_hoi": "Hỏi đáp Tử vi (mỗi câu trả lời là một bài)", "battu_hoi": "Hỏi đáp Bát tự (mỗi câu trả lời là một bài)",
          "tuvi_ban_do": "Bản đồ 12 cung Tử vi", "tuvi_hai_nguoi": "Xem lá số 2 người (người kia ghép có hạt giống)",
          "battu_la_so": "Lá số Bát tự", "battu_ban_do": "Bản đồ lá số Bát tự",
          "battu_trang": "Trang kiến thức Bát tự (mỗi trang là một bài)",
          "doanh_chu": "Công cụ chủ doanh nghiệp (đội ngũ, bản cá nhân, lịch 12 tháng, góp vốn)",
          "ky_mon": "Kỳ Môn — một lượt xem bàn (thời điểm, việc ngẫu nhiên có hạt giống) + danh mục trang",
          "lich": "Xem ngày, tuổi, năm — các trang một người xem (ngày, việc, năm ngẫu nhiên có hạt giống)",
          "gia_dinh": "Nhà Tôi — một nhà 2–5 người ghép có hạt giống",
          "thoi_gian": "Thời gian tới + Việc bạn định làm của một người",
          "chan_dung": "Chân dung tổng hợp + Điểm giao thoa + thông báo đầu tháng của một người",
          "hom_nay": "Hôm nay, Tuần này, Hôm nay của hai người, Đọc tiếp về bạn, thông báo buổi sáng",
          "tra_cuu": "Từ điển + từ điển ý định (mỗi lượt gọi của golden đầu ra là một bài)"}
BO_CHUNG = ("ky_mon", "lich", "gia_dinh", "thoi_gian", "chan_dung", "hom_nay", "tra_cuu")
for _m, _ten in MANG_MOI.items():
    TEN_BO[_m] = {"thanso": "Thần số — bài xem của một người (luận giải, tổng hợp, bản đồ con số, Chaldea, Phillips, nỗi đau, "
                            "hôm nay, tuần, chu kỳ)",
                  "kinhdich": "Kinh Dịch — một lượt gieo quẻ (câu hỏi + sáu hào ngẫu nhiên có hạt giống)",
                  "phongthuy": "Phong thuỷ — luận nhà + mệnh quái của một người (hướng, năm xây ngẫu nhiên có hạt giống)",
                  "nhantuong": "Nhân tướng + chỉ tay — một bộ câu trả lời khảo sát (ngẫu nhiên có hạt giống)",
                  "tarot": "Tarot — một lượt rút bài (trải bài, lá, xuôi / ngược ngẫu nhiên có hạt giống)"}[_m]
    TEN_BO[f"{_m}_trang"] = f"Trang kiến thức {_ten} (mỗi trang là một bài)"
    if _m in HOI_MANG:
        TEN_BO[f"{_m}_hoi"] = f"Hỏi đáp {_ten} (mỗi câu trả lời là một bài)"
# Loại trang kiến thức dựng từ kho gốc Tử vi.
LOAI_TRANG_BATTU = ("nhat_chu", "thap_than")
LOAI_TRANG_TUVI = ("sao", "cung", "sao_cung", "hoa_cung", "co_thu")


def am_tiet(s: str) -> list[str]:
    s = unicodedata.normalize("NFC", s).lower()
    return re.findall(r"[^\W_]+", s, flags=re.UNICODE)


def cum(am: list[str]) -> set[int]:
    return {hash(" ".join(am[i:i + K])) for i in range(len(am) - K + 1)}


def chuoi_kb(o, duong=()):
    """(đường dẫn, chuỗi) cho mọi lá là lời của một tệp KB."""
    if isinstance(o, dict):
        for k, v in o.items():
            if k.startswith("_") or k in BO_KHOA:
                continue
            yield from chuoi_kb(v, (*duong, k))
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from chuoi_kb(v, (*duong, str(i)))
    elif isinstance(o, str) and o.strip():
        yield "/".join(duong), o


def cum_kb(s: str) -> set[int]:
    """Cụm của một câu KB; chỗ điền `{…}` ngắt câu (phần điền không thuộc KB)."""
    ra: set[int] = set()
    for doan in re.split(r"\{[^{}]*\}", s):
        ra |= cum(am_tiet(doan))
    return ra


def chuoi_bao_cao(o):
    if isinstance(o, dict):
        for v in o.values():
            yield from chuoi_bao_cao(v)
    elif isinstance(o, list):
        for v in o:
            yield from chuoi_bao_cao(v)
    elif isinstance(o, str):
        yield o


def cum_bao_cao(bc) -> set[int]:
    ra: set[int] = set()
    for s in chuoi_bao_cao(bc):
        ra |= cum(am_tiet(s))
    return ra


# ------------------------------------------------------------------ bộ lá mẫu + bộ chạy
def la_mau(so_la: int) -> list[tuple[dt.date, int, str]]:
    cases = json.loads((GOC / "fixtures" / "golden" / "lasotuvi_1000.json").read_text("utf-8"))["cases"]
    return [(dt.date.fromisoformat(n), ti, "nam" if gt == 1 else "nu") for n, ti, gt, *_ in cases[:so_la]]


def tuoi(d: dt.date) -> int:
    return max(NGAY_XEM.year - d.year - ((NGAY_XEM.month, NGAY_XEM.day) < (d.month, d.day)), 0)


def chay_tuvi(d: dt.date, ti: int, gt: str) -> dict:
    from app.luangiai import tuvi_doi_song as tvd
    return tvd.lap({"ngay": d, "ti": ti, "gioi_tinh": gt}, NGAY_XEM, gon_tre=True)


def chay_battu(d: dt.date, ti: int, gt: str) -> dict:
    from app.luangiai import battu_doi_song as btd
    gio, phut = (0, 30) if ti == 0 else (23, 30) if ti == 12 else (2 * ti, 0)
    return btd.lap({"lich": dt.datetime(d.year, d.month, d.day, gio, phut), "gioi_tinh": gt}, NGAY_XEM,
                   tom_tat_kieu="hop", tom_nho=True, gon_tre=True)


def chay_la_so(d: dt.date, ti: int, gt: str) -> dict:
    from app import tuvi_api as api
    gio, phut = (0, 30) if ti == 0 else (23, 30) if ti == 12 else (2 * ti, 0)
    return api.api_an_sao(api.TuanTrietInput(birth_date=d, birth_time=f"{gio:02d}:{phut:02d}", gender=gt,
                                             vung="north"))


CHAY = {"tuvi": chay_tuvi, "battu": chay_battu, "tuvi_la_so": chay_la_so}
# Bộ chạy là BÀI LUẬN (có hộp, bộ lọc Tầng 2, bài cho trẻ) — cửa 1 và 5 của `cua_kb.py` chỉ xét các bộ này.
BO_LUAN = ("tuvi", "battu")


# ------------------------------------------------------------------ DUYET-8: bộ chạy năm mảng (qua API, như web gọi)
HO = ("Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Võ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý")
DEM = {"nam": ("Văn", "Đức", "Minh", "Quang", "Hữu", "Công", "Gia", "Thành"),
       "nu": ("Thị", "Ngọc", "Thu", "Thanh", "Bảo", "Kim", "Mỹ", "Phương")}
TEN = {"nam": ("An", "Bình", "Dũng", "Hải", "Hiếu", "Hùng", "Huy", "Khánh", "Long", "Nam", "Phong", "Phúc", "Quân", "Sơn",
               "Trung", "Tuấn", "Khôi", "Đạt", "Khoa", "Tú", "Lâm", "Thịnh", "Vinh", "Kiên"),
       "nu": ("Châu", "Giang", "Hà", "Hạnh", "Hoa", "Lan", "Linh", "Mai", "Ngân", "Nhung", "Quỳnh", "Tâm", "Thảo", "Trang",
              "Vy", "Yến", "Nhi", "Thư", "My", "Anh", "Ngọc", "Uyên", "Diệp", "Xuân")}


def ten_mau(i: int, gt: str) -> list[str]:
    """Họ tên tất định cho người mẫu thứ i (thần số cần tên; phủ đủ chữ cái nguyên âm / phụ âm thường gặp)."""
    ho, dem, ten = HO[i % len(HO)], DEM[gt][(i // 3) % len(DEM[gt])], TEN[gt][(i * 7) % len(TEN[gt])]
    return [f"{ho} {dem} {ten}", ten] if i % 4 == 0 else [f"{ho} {dem} {ten}"]


def _khach():
    sys.path.insert(0, str(GOC))
    from tests import _dau_ra as dr  # noqa: PLC0415
    return dr, dr.may_khach()


def _goi(client, duong: str, than: dict | None = None):
    r = client.post(duong, json=than) if than is not None else client.get(duong)
    if r.status_code != 200:
        raise RuntimeError(f"{duong} → {r.status_code}: {r.text[:200]}")
    return r.json()


def _bai_thanso(client, i, d, gt):
    x = NGAY_XEM.isoformat()
    ts = {"ho_ten": ten_mau(i, gt), "ngay": d.day, "thang": d.month, "nam": d.year}
    qu = ("tung_phan", "tong_het")[i % 2]
    so = {"ngay": d.day, "thang": d.month, "nam": d.year}
    return [_goi(client, "/v1/thanso/luan-giai", {**ts, "quy_uoc_duong_doi": qu}),
            _goi(client, "/v1/thanso/tong-hop", {**ts, "ngay_xem": x}),
            _goi(client, "/v1/thanso/ban-do-con-so", {**ts, "ngay_xem": x, "quy_uoc_duong_doi": qu}),
            _goi(client, "/v1/thanso/chaldea", ts),
            _goi(client, "/v1/thanso/phillips", ts),
            _goi(client, "/v1/thanso/noi-dau", {**ts, "ngay_xem": x}),
            _goi(client, "/v1/thanso/the-ngay", {**ts, "ngay_xem": x}),
            _goi(client, "/v1/thanso/ba-goc-nhin", {**ts, "linh_vuc": ("tinh_yeu", "su_nghiep", None)[i % 3]}),
            _goi(client, "/v1/thanso/hom-nay", {**so, "ngay_xem": x, "y_dinh": ["cong_viec", "tinh_cam"][: i % 3]}),
            _goi(client, "/v1/thanso/tuan", {**so, "ngay_xem": x, "gioi_tinh": gt}),
            _goi(client, "/v1/thanso/nhip", {**so, "ngay_xem": x}),
            _goi(client, "/v1/thanso/chu-ky", {**so, "tu_nam": 2024, "den_nam": 2030})]


def _bai_phongthuy(client, i, d, gt, rd):
    sinh = {"birth_date": d.isoformat(), "gender": gt}
    nha = {"huong_do": round(rd.uniform(0, 359.9), 1), "nam_xay": rd.randint(1960, 2026), "theo": rd.choice(("cua", "ban_cong"))}
    return [_goi(client, "/v1/phongthuy/luan-giai", {"sinh": sinh, "nha": nha, "ngay_xem": NGAY_XEM.isoformat(),
                                                    "goc_nhin": ("sach_xua", "doi_song")[i % 2]}),
            _goi(client, "/v1/phongthuy/menh-quai", {**sinh, "moc_nam": ("lap_xuan", "tet_viet", "tet_trung")[i % 3]})]


def _cau_kd() -> list[str]:
    ra = []
    for dong in (GOC / "fixtures" / "cau_hoi" / "kinhdich_hieu_cau_dev.jsonl").read_text("utf-8").splitlines():
        if dong.strip():
            d = json.loads(dong)
            ra.append(d.get("cau_hoi") or d.get("cau"))
    return [c for c in ra if c]


def nguon_moi(bo: str, la: list[tuple[dt.date, int, str]]):
    """DUYET-8: (nhãn, hàm dựng đầu ra, bài cho trẻ?) cho bộ chạy của năm mảng mới. Ngẫu nhiên đều có hạt giống."""
    import random  # noqa: PLC0415
    mang, _, kieu = bo.partition("_")
    if kieu == "trang":
        from app.kb import trang  # noqa: PLC0415
        for t in trang.danh_sach():
            if t["loai"] in TRANG_MANG[mang]:
                yield f"{t['loai']}/{t['slug']}", (lambda t=t: trang.lay(t["loai"], t["slug"])), False
        return
    dr, client = _khach()
    with dr.dong_bang():
        if kieu == "hoi":
            tien_to = (f"hoi.{mang}.",) + (("thanso.ngu_canh.",) if mang == "thanso" else ())
            for luot in dr.luot_goi(client):
                if luot[0].startswith(tien_to):
                    yield luot[0], (lambda luot=luot: json.loads(dr.goi(client, luot)[1])), False
            return
        rd = random.Random(f"do_phoi:{bo}")
        if mang == "thanso":
            for i, (d, _ti, gt) in enumerate(la):
                yield f"{d} {gt}", (lambda i=i, d=d, gt=gt: _bai_thanso(client, i, d, gt)), tuoi(d) < 16
        elif mang == "phongthuy":
            for i, (d, _ti, gt) in enumerate(la):
                yield f"{d} {gt}", (lambda i=i, d=d, gt=gt, r=random.Random(f"pt:{i}"): _bai_phongthuy(client, i, d, gt, r)), \
                    tuoi(d) < 16
        elif mang == "kinhdich":
            cau = _cau_kd()
            for i in range(len(la)):
                hao = [rd.choice((6, 7, 7, 8, 8, 9)) for _ in range(6)]
                than = {"cau_hoi": cau[i % len(cau)], "che_do": ("tu_dong", "nghia_ly", "day_du")[i % 3],
                        "cach_ra_que": "gieo_tay", "gia_tri_hao": hao, "thoi_diem": f"{NGAY_XEM.isoformat()}T09:30:00"}
                yield f"que {i} {hao}", (lambda than=than: _goi(client, "/v1/kinhdich/hoi", than)), False
        elif mang == "tarot":
            from app.kb import tarot_kb  # noqa: PLC0415
            ids, tb, cd = list(tarot_kb.la()), tarot_kb.trai_bai(), list(tarot_kb.chu_de())
            for i, (d, _ti, gt) in enumerate(la):
                ten_tb = rd.choice(sorted(tb))
                bai = [{"id": x, **({"nguoc": True} if rd.random() < 0.3 else {})}
                       for x in rd.sample(ids, len(tb[ten_tb]["vi_tri"]))]
                than = {"trai_bai": ten_tb, "la": bai, "ngay_xem": NGAY_XEM.isoformat(), "nam_sinh": d.year, "gioi_tinh": gt,
                        **({"chu_de": rd.choice(cd)} if i % 2 else {})}
                yield f"{ten_tb} {i}", (lambda than=than: _goi(client, "/v1/tarot/doc-bai", than)), tuoi(d) < 16
        elif mang == "nhantuong":
            from app.kb import chi_tay_kb  # noqa: PLC0415
            ks = _goi(client, "/v1/nhan-tuong/khao-sat")["cau_hoi"]
            van = [x["ma"] for x in chi_tay_kb.ds_van()]
            cung = {k: [c["ma"] for c in v["lua_chon"]] for k, v in chi_tay_kb.cung_tay().items()}
            for i, (d, _ti, gt) in enumerate(la):
                tl = {c["ma"]: rd.choice([x["ma"] for x in c["lua_chon"]]) for c in ks if rd.random() < 0.85}
                ct = {"van": rd.sample(van, min(len(van), rd.randint(0, 6))),
                      "cung": {k: rd.choice(v) for k, v in cung.items() if rd.random() < 0.7},
                      "ngay_sinh": d.isoformat()}
                yield f"{d} {gt}", (lambda tl=tl, ct=ct, d=d, gt=gt: [
                    _goi(client, "/v1/nhan-tuong/luan-giai", {"tra_loi": tl, "nam_sinh": d.year, "gioi_tinh": gt,
                                                             "ngay_xem": NGAY_XEM.isoformat()}),
                    _goi(client, "/v1/chi-tay/doc", ct)]), tuoi(d) < 16


QUAN_HE_HAI = ("nguoi_yeu", "vo_chong", "ban_be", "dong_nghiep", "doi_tac", "sep", "cha_me_con", "gia_dinh")


def nguon_api(bo: str, la: list[tuple[dt.date, int, str]]):
    """DUYET-12: bản đồ, lá số hai người, lá số Bát tự, công cụ chủ doanh nghiệp — gọi qua API như web."""
    import random  # noqa: PLC0415
    dr, client = _khach()
    xem = NGAY_XEM.isoformat()

    def gio(ti: int) -> str:
        return "00:30" if ti == 0 else "23:30" if ti == 12 else f"{2 * ti:02d}:00"

    def ls(d, ti, gt):
        return {"birth_date": d.isoformat(), "birth_time": gio(ti), "gender": gt, "vung": "north"}

    def nguoi(d, ti, gt, **k):
        return {"ngay": d.day, "thang": d.month, "nam": d.year, "gioi_tinh": gt, **({"gio": gio(ti)} if ti % 2 else {}), **k}

    with dr.dong_bang():
        if bo == "doanh_chu":
            la = [x for x in la if tuoi(x[0]) >= 18 and x[0].year >= 1930]      # người đi làm; API nhận từ 1930
        for i, (d, ti, gt) in enumerate(la):
            rd = random.Random(f"{bo}:{i}")
            if bo in ("tuvi_ban_do", "battu_ban_do"):
                duong = f"/v1/{bo.split('_')[0]}/ban-do"
                yield f"{d} {gt}", (lambda x=ls(d, ti, gt), duong=duong: _goi(client, duong, {"la_so": x, "ngay_xem": xem})), \
                    tuoi(d) < 16
            elif bo == "battu_la_so":
                yield f"{d} {gt}", (lambda x=ls(d, ti, gt): _goi(client, "/v1/battu/la-so", x)), tuoi(d) < 16
            elif bo == "tuvi_hai_nguoi":
                d2, ti2, gt2 = rd.choice(la)
                kia = {"birth_date": d2.isoformat(), "gender": gt2,
                       **({"birth_time": gio(ti2), "noi_sinh": "ha-noi", "vung": "north"} if i % 2 else {})}
                yield f"{d}+{d2}", (lambda x=ls(d, ti, gt), kia=kia, q=QUAN_HE_HAI[i % 8]: _goi(
                    client, "/v1/tuvi/hop-tham", {"la_so": x, "nguoi_kia": kia, "quan_he": q})), tuoi(d) < 16
            else:
                ban = [rd.choice(la) for _ in range(rd.randint(1, 6))]
                than = {"ong_chu": nguoi(d, ti, gt, ten="Chủ", dong_y_tu_nguyen=True), "nam_xem": NGAY_XEM.year,
                        "doi_ngu": [nguoi(*x, ten=f"Bạn {j}", dong_y_tu_nguyen=True) for j, x in enumerate(ban)],
                        "cam_ket_thoa_thuan": True}
                mt = ("tang_truong", "ky_ket", "giu_tien", "ra_mat")[i % 4]
                gv = [{k: v for k, v in nguoi(*x, dong_y_tu_nguyen=True).items() if k != "gio"} for x in [(d, ti, gt), *ban[:3]]]
                gv += [gv[0]] if len(gv) < 2 else []
                yield f"{d} {gt}", (lambda than=than, me=nguoi(d, ti, gt), mt=mt, gv=gv: [
                    _goi(client, "/v1/doanh-chu/doi-ngu", than),
                    _goi(client, "/v1/doanh-chu/ca-nhan", {**me, "nam_xem": NGAY_XEM.year}),
                    _goi(client, "/v1/doanh-chu/lich-12-thang", {**me, "muc_tieu": mt}),
                    _goi(client, "/v1/doanh-chu/gop-von", {"sang_lap": gv, "cam_ket_thoa_thuan": True,
                                                          "nam_xem": NGAY_XEM.year}),
                    *([_goi(client, "/v1/doanh-chu/tinh-huong")] if i == 0 else [])]), False


def nguon_chung(bo: str, la: list[tuple[dt.date, int, str]]):
    """DUYET-13: Kỳ Môn, lịch – tuổi, Nhà Tôi, Thời gian tới, Chân dung, Hôm nay, từ điển — gọi qua API như web."""
    import random  # noqa: PLC0415
    from typing import get_args  # noqa: PLC0415
    from app.luangiai import chon_ngay_nhieu as cn, gia_dinh as gd, goi_y_cheo as gy, hoang_lich as hl  # noqa: PLC0415
    from app.luangiai import ke_hoach_thang as kh  # noqa: PLC0415
    from app.ky_mon_api import Viec  # noqa: PLC0415
    dr, client = _khach()
    xem = NGAY_XEM.isoformat()

    def goi(duong, than=None):
        return _goi(client, duong, than)

    def ls(d, ti, gt):
        gio = "00:30" if ti == 0 else "23:30" if ti == 12 else f"{2 * ti:02d}:00"
        return {"birth_date": d.isoformat(), "birth_time": gio, "gender": gt, "vung": "north"}

    def mot(i, d, ti, gt):
        rd = random.Random(f"{bo}:{i}")
        ngay = NGAY_XEM + dt.timedelta(days=rd.randint(0, 400))
        sinh = {"nam_sinh": d.year, "thang_sinh": d.month, "ngay_sinh": d.day}
        ns = {"ngay": d.day, "thang": d.month, "nam": d.year}
        if bo == "ky_mon":
            viec = rd.choice([None, *get_args(Viec)])
            v = {"viec": viec} if viec else {}
            return [goi("/v1/ky-mon/ban", {"thoi_diem": f"{ngay}T{rd.randint(0, 23):02d}:30:00", **v}),
                    *([goi("/v1/ky-mon/ngay", {"ngay": str(ngay), **v})] if i % 4 == 0 else []),
                    *([goi("/v1/ky-mon/danh-muc")] if i == 0 else [])]
        if bo == "lich":
            nam = rd.choice((2026, 2027, 2028))
            viec = rd.choice([v["ma"] for v in hl.KB["viec"]])
            vai = rd.sample(sorted(cn.VAI), 3)
            ra = [goi("/v1/lich/ngay-tot", {**sinh, "ngay": str(ngay), "viec": viec}),
                  goi("/v1/tuoi/lam-nha", {**sinh, "nam_xay": nam}), goi("/v1/tuoi/xong-dat", {**sinh, "nam": nam})]
            if i % 5 == 0:
                ra.append(goi("/v1/lich/chon-ngay", {**sinh, "viec": viec, "tu": str(ngay), "den": str(ngay + dt.timedelta(60))}))
                ra.append(goi(f"/v1/nam/{nam}/tuoi/{min(max(d.year, 1960), 2005)}"))
            if i % 20 == 0:
                ra.append(goi("/v1/lich/chon-ngay-nhieu", {"viec": viec, "tu": f"{nam}-01-01", "den": f"{nam}-12-31", "nguoi": [
                    {"vai": v, "nam_sinh": rd.randint(1950, 2004)} for v in vai]}))
            if i < 3:
                n = 2026 + i
                ra += [goi(x) for x in (f"/v1/nam/{n}", f"/v1/nam/{n}/sinh-con", f"/v1/nam/{n}/cuoi-hoi", f"/v1/tuoi/han-nam/{n}",
                                        f"/v1/lich/nam/{n}", "/v1/lich/viec", f"/v1/tuoi/lam-nha-nam/{n}",
                                        f"/v1/tuoi/xong-dat-nam/{n}")]
            return ra
        if bo == "gia_dinh":
            nha = [{"id": "toi", "vai": "ban_than", "nam_sinh": d.year, "gioi_tinh": gt, "ngay_sinh": str(d)}]
            vai = [v for v in gd.VAI if v not in ("ban_than", "vo_chong")]
            for j in range(rd.randint(1, 4)):
                d2, _t, gt2 = rd.choice(la)
                nha.append({"id": f"n{j}", "vai": "vo_chong" if j == 0 and i % 2 else rd.choice(vai), "nam_sinh": d2.year,
                            "gioi_tinh": gt2, **({"ngay_sinh": str(d2)} if j % 2 else {})})
            return goi("/v1/gia-dinh", {"nam": 2027, "nguoi": nha, "ngay_xem": xem, **({"la_so": ls(d, ti, gt)} if i % 3 == 0 else {})})
        if bo == "thoi_gian":
            p = {"ngay_sinh": str(d), "gioi_tinh": gt, "ngay_xem": xem, **({"la_so": ls(d, ti, gt)} if i % 4 else {})}
            viec = [v["ma"] for v in kh.danh_muc()]
            return [goi("/v1/thoi-gian-toi", {**p, "nam": 2027}), goi("/v1/thoi-gian-toi/ke-hoach", {**p, "ke_hoach": viec[i % len(viec)]})]
        if bo == "chan_dung":
            bc = goi("/v1/chan-dung", {"la_so": ls(d, ti, gt), "tra_loi": dr.TL_DAY if i % 2 == 0 else {}, "ngay_xem": xem})
            ma = sorted({h["ma_mau"] for c in bc.get("chuong", []) for h in c.get("hop", []) if h.get("ma_mau")})
            phieu = [{"ma": m, "ket_qua": rd.choice(("dung", "dung", "chua_dung"))} for m in rd.sample(ma, min(len(ma), 10))]
            return [bc, goi("/v1/giao-thoa", {"phieu": phieu}),
                    goi("/v1/push/thang-hai-la-so", {"ngay_xem": "2026-12-01", "nguoi": [{"la_so": ls(d, ti, gt)}]})]
        d2, _t, _g = rd.choice(la)
        hs = {**ns, "gioi_tinh": gt, **({"gio": ls(d, ti, gt)["birth_time"], "noi_sinh": "ha-noi"} if i % 3 else {})}
        trang = (*gy.MANG_TRANG, *gy.MANG_TRANG_PHU, gy.TRANG_BAN_THAN)
        return [goi("/v1/thanso/tuan", {**ns, "ngay_xem": str(ngay), "gioi_tinh": gt}),
                goi("/v1/thanso/hom-nay", {**ns, "ngay_xem": str(ngay)}),
                goi("/v1/thanso/hom-nay-hai", {"ngay": d.day, "thang": d.month, "kia_ngay": d2.day, "kia_thang": d2.month,
                                               "ngay_xem": str(ngay)}),
                goi("/v1/goi-y-cheo", {**(hs if i % 10 else {}), "mang_hien_tai": trang[i % len(trang)], "ngay_xem": str(ngay)}),
                goi("/v1/push/sang-nay", {"ngay_xem": str(ngay), "ngay_sinh": [f"{d.day:02d}-{d.month:02d}"],
                                          "nha": [{"huong_do": rd.randint(0, 359)}]}),
                goi("/v1/push/tuan", {"ngay_xem": str(ngay - dt.timedelta(ngay.weekday())), "nguoi": [{"ngay_sinh": str(d)}]})]

    with dr.dong_bang():
        if bo == "tra_cuu":
            for luot in dr.luot_goi(client):
                if luot[0].startswith(("tu_dien", "y_dinh")):
                    yield luot[0], (lambda luot=luot: json.loads(dr.goi(client, luot)[1])), False
            return
        for i, (d, ti, gt) in enumerate(la):
            yield f"{i} {d} {gt}", (lambda i=i, d=d, ti=ti, gt=gt: mot(i, d, ti, gt)), tuoi(d) < 16


def nguon(bo: str, la: list[tuple[dt.date, int, str]]):
    """→ (nhãn để báo lỗi, hàm dựng đầu ra, có phải bài cho trẻ) cho từng "bài" của bộ chạy."""
    if bo.partition("_")[0] in MANG_MOI:
        yield from nguon_moi(bo, la)
        return
    if bo in BO_CHUNG:
        yield from nguon_chung(bo, la)
        return
    if bo in ("tuvi_ban_do", "tuvi_hai_nguoi", "battu_la_so", "battu_ban_do", "doanh_chu"):
        yield from nguon_api(bo, la)
        return
    if bo in ("tuvi_trang", "battu_trang"):
        from app.kb import trang
        for t in trang.danh_sach():
            if t["loai"] in (LOAI_TRANG_TUVI if bo == "tuvi_trang" else LOAI_TRANG_BATTU):
                yield f"{t['loai']}/{t['slug']}", (lambda t=t: trang.lay(t["loai"], t["slug"])), False
        return
    if bo in ("tuvi_hoi", "battu_hoi"):
        sys.path.insert(0, str(GOC))
        from tests import _dau_ra as dr  # noqa: PLC0415
        mon = bo.split("_")[0]
        client = dr.may_khach()
        with dr.dong_bang():
            for luot in dr.luot_goi(client):
                if luot[0].startswith(f"hoi.{mon}."):
                    yield luot[0], (lambda luot=luot: json.loads(dr.goi(client, luot)[1])), False
        return
    for d, ti, gt in la:
        yield f"{d} ti={ti} {gt}", (lambda d=d, ti=ti, gt=gt: CHAY[bo](d, ti, gt)), tuoi(d) < 16


def do(bo: str, la: list[tuple[dt.date, int, str]]) -> dict:
    """→ {tệp: {đường dẫn: [số bài hiện, số bài hiện ở trẻ < 16]}} + thống kê bộ lọc Tầng 2."""
    from app.luangiai import doi_song_khuon as kh

    kb = {}
    for tep in BO_CHAY[bo]:
        p = DATA / tep
        if p.exists():
            kb[tep] = [(d, s, cum_kb(s), len(am_tiet(s))) for d, s in chuoi_kb(json.loads(p.read_text("utf-8")))]
    dem = {tep: collections.Counter() for tep in kb}
    dem_tre = {tep: collections.Counter() for tep in kb}
    # Số bài câu hiện trong CHƯƠNG TRẢ SAO (từ chương 2 — chương 1 miễn phí, SAO-2): soát những câu người dùng trả tiền đọc
    # trước. Chỉ bộ bài luận có `chuong`.
    dem_sao = {tep: collections.Counter() for tep in kb}

    # Bộ lọc Tầng 2 lúc chạy (NL-1) âm thầm bỏ hộp: ghi lại hộp nào bị bỏ, ở bài người lớn hay bài cho trẻ.
    bi_bo = {"lon": collections.Counter(), "tre": collections.Counter()}
    vi_du: dict[str, str] = {}
    goc = kh.chan_tang_2

    def boc(bc):
        truoc = {id(h): h for noi in [bc, *(bc.get("chuong") or [])] for k in ("cot_loi", "hop")
                 for h in (noi.get(k) or []) if isinstance(h, dict)}
        n = goc(bc)
        sau = {id(h) for noi in [bc, *(bc.get("chuong") or [])] for k in ("cot_loi", "hop") for h in (noi.get(k) or [])}
        nhom = "tre" if bc.get("vai_doc") == "cha_me" else "lon"
        for i, h in truoc.items():
            if i not in sau:
                ma = re.sub(r"\d{4}", "N", str(h.get("ma_mau") or h.get("tieu_de") or "?"))
                bi_bo[nhom][ma] += 1
                vi_du.setdefault(ma, f"{h.get('tieu_de', '')} — {h.get('noi_dung', '')}"[:200])
        return n

    kh.chan_tang_2 = boc
    so_tre = loi = so_bai = 0
    try:
        for i, (nhan, dung, tre) in enumerate(nguon(bo, la)):
            so_bai += 1
            try:
                bc = dung()
            except Exception as e:  # noqa: BLE001 — một lá lỗi không làm hỏng cả lượt đo; đếm và báo
                loi += 1
                print(f"  ! {bo} {nhan}: {type(e).__name__}: {e}", file=sys.stderr)
                continue
            so_tre += tre
            cb = cum_bao_cao(bc)
            cs = cum_bao_cao((bc.get("chuong") or [])[1:]) if isinstance(bc, dict) else set()
            for tep, ds in kb.items():
                for duong, _s, c, n in ds:
                    if n >= NGAN and c and len(c & cb) >= NGUONG * len(c):
                        dem[tep][duong] += 1
                        if tre:
                            dem_tre[tep][duong] += 1
                        if cs and len(c & cs) >= NGUONG * len(c):
                            dem_sao[tep][duong] += 1
            if (i + 1) % 100 == 0:
                print(f"  {bo}: {i + 1}", file=sys.stderr)
    finally:
        kh.chan_tang_2 = goc
    return {
        "bo": bo, "so_la": so_bai - loi, "so_tre": so_tre, "loi": loi,
        "tep": {tep: {"cau": {d: [dem[tep][d], dem_tre[tep][d], dem_sao[tep][d]] for d, _s, _c, n in ds if n >= NGAN},
                      "ngan": sum(1 for *_x, n in ds if n < NGAN)} for tep, ds in kb.items()},
        "tang_2_bo": {k: dict(v.most_common()) for k, v in bi_bo.items()},
        "tang_2_vi_du": vi_du,
    }


# ------------------------------------------------------------------ ghi kết quả
def tang(n: int, so_la: int) -> str:
    """Tầng soát theo độ phơi: nhiều (≥ 5 % bài) · vừa (≥ 0,5 %) · hiếm (> 0) · không hiện."""
    return "khong" if n == 0 else "nhieu" if n >= 0.05 * so_la else "vua" if n >= 0.005 * so_la else "hiem"


def ghi(kq: list[dict]) -> None:
    """Ghi kết quả các bộ vừa chạy, rồi dựng lại báo cáo từ MỌI bộ đã đo trong `fixtures/do_phoi/` (DUYET-8: chạy một bộ
    không xoá bảng của bộ khác)."""
    RA.mkdir(parents=True, exist_ok=True)
    for r in kq:
        for tep, t in r["tep"].items():
            (RA / f"{r['bo']}__{tep}").write_text(
                json.dumps({"_ghi_chu": "Dựng bằng scripts/do_phoi_kb.py — [số bài hiện, trong đó bài cho trẻ < 16, số bài hiện trong chương trả Sao].",
                            "bo": r["bo"], "so_la": r["so_la"], "so_tre": r["so_tre"], "cau": t["cau"], "ngan": t["ngan"]},
                           ensure_ascii=False, indent=0, sort_keys=True) + "\n", "utf-8")
    p2 = RA / "tang_2_bo.json"
    t2 = json.loads(p2.read_text("utf-8")) if p2.exists() else {}
    for r in kq:
        if r["bo"] in BO_LUAN:
            t2[r["bo"]] = {"so_la": r["so_la"], "so_tre": r["so_tre"], **r["tang_2_bo"],
                           "vi_du": {k: v for k, v in r["tang_2_vi_du"].items()
                                     if k in r["tang_2_bo"]["lon"] or k in r["tang_2_bo"]["tre"]}}
    p2.write_text(json.dumps(t2, ensure_ascii=False, indent=1, sort_keys=True) + "\n", "utf-8")
    BAO_CAO.write_text("\n".join(bao_cao(t2)) + "\n", "utf-8")


def _da_do() -> dict[str, dict]:
    """{bộ: {"so_la", "so_tre", "tep": {tệp: {"cau", "ngan"}}}} đọc lại từ `fixtures/do_phoi/`."""
    ra: dict[str, dict] = {}
    for f in sorted(RA.glob("*__*.json")):
        d = json.loads(f.read_text("utf-8"))
        tep = f.name.split("__", 1)[1]
        r = ra.setdefault(d["bo"], {"so_la": d["so_la"], "so_tre": d["so_tre"], "tep": {}})
        ngan = d.get("ngan")
        if ngan is None and (DATA / tep).exists():
            ngan = sum(1 for _d, s in chuoi_kb(json.loads((DATA / tep).read_text("utf-8"))) if len(am_tiet(s)) < NGAN)
        r["tep"][tep] = {"cau": d["cau"], "ngan": ngan or 0}
    return ra


def bao_cao(t2: dict) -> list[str]:
    dong = ["# Độ phơi của kho tri thức", "",
            "> Dựng bằng `engine/scripts/do_phoi_kb.py` — KHÔNG sửa tay. Mỗi câu KB được đếm số bài luận mẫu nó hiện ra.",
            f"> Ngày xem cố định {NGAY_XEM.isoformat()}, bộ lá `fixtures/golden/lasotuvi_1000.json`. Câu dưới {NGAN} âm tiết",
            "> (nhãn, tên mục) không đo. Tệp không có trong bảng = chưa có bộ chạy, KHÔNG phải \"không hiện\".", "",
            "Tầng: **nhiều** = hiện ở ≥ 5 % bài · **vừa** = ≥ 0,5 % · **hiếm** = có hiện · **không hiện** = 0 bài.",
            "Soát theo tầng: nhiều → hai lượt độc lập; vừa → một lượt; hiếm → một lượt, mẫu nhỏ; không hiện → không soát,",
            "xem là KB thừa hay engine thiếu nhánh.", ""]
    da = _da_do()
    for bo in [b for b in BO_CHAY if b in da] + sorted(set(da) - set(BO_CHAY)):
        r = da[bo]
        dong += [f"## {TEN_BO.get(bo, bo)} — {r['so_la']} bài ({r['so_tre']} bài cho trẻ chưa đủ 16 tuổi)", "",
                 "| Tệp | Câu đo | Nhiều | Vừa | Hiếm | Không hiện | 80 % lượt hiện nằm ở | Câu ngắn (không đo) "
                 "| Câu hiện trong chương trả Sao |",
                 "|---|---|---|---|---|---|---|---|---|"]
        thu_tu = [t for t in BO_CHAY.get(bo, []) if t in r["tep"]] + sorted(set(r["tep"]) - set(BO_CHAY.get(bo, [])))
        for tep in thu_tu:
            t = r["tep"][tep]
            c = collections.Counter(tang(n, r["so_la"]) for n, *_ in t["cau"].values())
            ds = sorted((n for n, *_ in t["cau"].values()), reverse=True)
            tong, luy, k80 = sum(ds), 0, 0
            for k80, n in enumerate(ds, 1):
                luy += n
                if luy >= 0.8 * tong:
                    break
            dong.append(f"| `{tep}` | {len(ds)} | {c['nhieu']} | {c['vua']} | {c['hiem']} | {c['khong']} | "
                        f"{k80 if tong else 0} câu | {t['ngan']} | "
                        f"{sum(1 for v in t['cau'].values() if len(v) > 2 and v[2]) if bo in BO_LUAN else '—'} |")
        dong.append("")
        if bo not in BO_LUAN or bo not in t2:
            continue
        for nhom, ten in (("lon", "bài người lớn"), ("tre", "bài cho trẻ chưa đủ 16 tuổi")):
            bb = t2[bo][nhom]
            dong += [f"### Hộp bị bộ lọc Tầng 2 bỏ lúc chạy — {ten}: {sum(bb.values())} lượt, {len(bb)} loại hộp", ""]
            if bb:
                vd = t2[bo].get("vi_du") or {}
                dong += ["| Mã hộp (năm → N) | Số bài | Ví dụ |", "|---|---|---|"]
                dong += [f"| `{ma}` | {n} | {vd.get(ma, '').replace('|', '/')} |"
                         for ma, n in list(bb.items())[:25]]
                if len(bb) > 25:
                    dong.append(f"| … còn {len(bb) - 25} loại | | |")
                dong.append("")
    return dong


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--so-la", type=int, default=1000)
    ap.add_argument("--bo", nargs="*", default=list(BO_CHAY))
    ap.add_argument("--khong-ghi", action="store_true")
    a = ap.parse_args()
    la = la_mau(a.so_la)
    kq = [do(bo, la) for bo in a.bo]
    for r in kq:
        print(f"{r['bo']}: {r['so_la']} bài, {r['so_tre']} trẻ, {r['loi']} lỗi; Tầng 2 bỏ: "
              f"lớn {sum(r['tang_2_bo']['lon'].values())}, trẻ {sum(r['tang_2_bo']['tre'].values())}")
        for tep, t in r["tep"].items():
            c = collections.Counter(tang(n, r["so_la"]) for n, *_ in t["cau"].values())
            print(f"  {tep}: {len(t['cau'])} câu — nhiều {c['nhieu']}, vừa {c['vua']}, hiếm {c['hiem']}, không {c['khong']}")
    if not a.khong_ghi:
        ghi(kq)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
