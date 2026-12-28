# -*- coding: utf-8 -*-
"""Tầng RULES (3) + NARRATIVE (4) cho thần số — ghép luận từ KB.

Chuỗi: CALC (đã có) → chọn nghĩa từ KB theo độ nhạy → dựng văn.

Ba nguyên tắc bất di bất dịch:
  1. Chỉ ghép nội dung TỪ KB. Không có nghĩa trong KB thì im lặng, không bịa.
  2. Mỗi luận giải BẮT BUỘC kèm mặt tối + câu phản chứng (chống Barnum).
  3. Chỉ số KHÔNG xác định (độ nhạy ra nhiều giá trị) phải nói thẳng là chưa
     chốt được, KHÔNG chọn bừa một giá trị rồi luận như thật.

NARRATIVE ở đây là chế độ TEMPLATE (tất định, không LLM) — chạy được ngay không
cần OpenRouter. LLM chỉ là lớp tô điểm thêm về sau, và kể cả khi có LLM, nó chỉ
được diễn đạt lại các trường dưới đây, cấm thêm dữ kiện (CLAUDE.md tầng 4).
"""
from __future__ import annotations

import datetime

from app.config import hom_nay_vn as _hom_nay_vn  # EN-1: ngày mặc định theo giờ VN
from app.calc import thanso, thanso_dong_doi, thanso_mo_rong as mr, thanso_chi_so_ten as cst
from app.config import ENGINE_VERSION
from app import ngon_ngu
from app.kb import dinh_dang, store, thanso_v2 as kb2
from app.kb.loi import L

VI_TRI_THU_TU = ["duong_doi", "su_menh", "linh_hon", "nhan_cach"]
SO_NAM_DU_BAO = 3   # năm cá nhân: hiện tại + 2 năm tới


def luan_chieu_sau(ngay: int, thang: int, nam_sinh: int,
                   nam_moc: int | None = None, quy_uoc: str = "tong_het") -> dict:
    """Chiều sâu: đỉnh cao (theo tuổi), thử thách chính, năm cá nhân sắp tới.

    Phép tính từ engine (tất định); nghĩa từ KB chiều sâu (có nguồn). Nếu KB
    chưa có nghĩa cho một giá trị → để None, tầng hiển thị im lặng, không bịa.
    """
    nam_moc = nam_moc or _hom_nay_vn().year
    dd = thanso.duong_doi(ngay, thang, nam_sinh, quy_uoc)

    dinh_cao = [
        {**p, "nghia": store.nghia_dinh_cao(p["so"])}
        for p in thanso.dinh_cao(ngay, thang, nam_sinh, dd)
    ]

    tt = thanso.thu_thach(ngay, thang, nam_sinh)
    thu_thach_chinh = {
        "so": tt["thu_thach_chinh"],
        "nghia": store.nghia_thu_thach(tt["thu_thach_chinh"]),
    }

    bang = thanso.chu_ky_9_nam(ngay, thang, nam_sinh, nam_moc,
                               nam_moc + SO_NAM_DU_BAO - 1)
    nam_ca_nhan = [
        {
            "nam": r["nam"],
            "tuoi": r["tuoi_that"],
            "so": r["moc_duong_lich"],
            "nghia": store.nghia_nam_ca_nhan(r["moc_duong_lich"]),
        }
        for r in bang
    ]

    return {
        "dinh_cao": dinh_cao,
        "thu_thach_chinh": thu_thach_chinh,
        "nam_ca_nhan": nam_ca_nhan,
        "dong_doi": luan_dong_doi(ngay, thang, nam_sinh, nam_moc, quy_uoc),
        "trich_nguon": store.trich_nguon_depth(),
        "cach_doc_chieu_sau": L("thanso.cach_doc_chieu_sau",
            "Đỉnh cao là mạch năng lượng chủ đạo của từng GIAI ĐOẠN đời (theo tuổi). "
            "Thử thách là bài học khó lặp lại. Năm cá nhân là nhịp của từng năm dương "
            "lịch. Tất cả là mẫu hình để ĐỐI CHIẾU với đời thực, không phải mệnh lệnh."
        ),
    }


NHAN_MOC = {"chuyen_dinh": "Sang giai đoạn đời mới — đỉnh số {so}",
            "khoi_chu_ky": "Mở chu kỳ 9 năm mới (năm cá nhân 1)",
            "khep_chu_ky": "Khép chu kỳ 9 năm (năm cá nhân 9)"}


def _nhan_moc(loai: str, so: int) -> str:
    return L(f"thanso.nhan_moc.{loai}", NHAN_MOC[loai], so=so)


def luan_dong_doi(ngay: int, thang: int, nam_sinh: int, nam_xem: int, quy_uoc: str = "tong_het") -> dict:
    """Trục đời: 4 giai đoạn (đỉnh + thử thách, có nghĩa) và các năm bước ngoặt theo nhịp số."""
    dd = thanso_dong_doi.dong_doi(ngay, thang, nam_sinh, nam_xem, quy_uoc=quy_uoc)
    return {
        **dd,
        "giai_doan": [{**g, "nghia": store.nghia_dinh_cao(g["so"]),
                       "nghia_thu_thach": store.nghia_thu_thach(g["thu_thach"])} for g in dd["giai_doan"]],
        "buoc_ngoat": [{**b, "nhan": _nhan_moc(b["loai"], b["so"])} for b in dd["buoc_ngoat"]],
        "cach_doc": L("thanso.cach_doc_dong_doi", "Bước ngoặt ở đây là nhịp của con số — năm chuyển giai đoạn, năm mở và khép chu kỳ 9 năm. "
                     "Nhiều người thấy những năm này trùng với đổi việc, chuyển nhà, gắn bó hay chia tay; "
                     "hãy đối chiếu với chính đời bạn, đừng coi là lời báo trước."),
    }


def luan_mo_rong(ten: str, ngay: int, thang: int, nam: int,
                 ngay_xem: datetime.date | None = None, quy_uoc: str = "tong_het") -> dict:
    """Chỉ số v2 kèm nghĩa từ KB v2: biểu đồ ngày sinh, mũi tên, chỉ số phụ, nghiệp,
    tháng cá nhân. Thiếu nghĩa trong KB → None (tầng hiển thị im lặng)."""
    hn = ngay_xem or _hom_nay_vn()
    cs = mr.chi_so_mo_rong(ten, ngay, thang, nam, hn.year, hn.month, hn.day, quy_uoc)
    bd = cs["bieu_do"]
    return {
        "bieu_do": {
            "luoi": bd["luoi"],
            "so_thieu": bd["so_thieu"],
            "mui_ten": ([{"ma": m["ma"], "trong": False, **(kb2.nghia_mui_ten(m["ma"], False) or {})}
                         for m in bd["mui_ten_du"]] +
                        [{"ma": m["ma"], "trong": True, **(kb2.nghia_mui_ten(m["ma"], True) or {})}
                         for m in bd["mui_ten_trong"]]),
        },
        "so_ngay_sinh": {"so": cs["so_ngay_sinh"], "nghia": kb2.nghia_phu("ngay_sinh", ngay)},
        "so_thai_do": {"so": cs["so_thai_do"], "nghia": kb2.nghia_phu("thai_do", cs["so_thai_do"])},
        "so_truong_thanh": {"so": cs["so_truong_thanh"],
                            "nghia": kb2.nghia_phu("truong_thanh", cs["so_truong_thanh"])},
        "thang_ca_nhan": {"thang": hn.month, "nam": hn.year, "so": cs["thang_ca_nhan"],
                          "nghia": kb2.nghia_phu("thang_ca_nhan", cs["thang_ca_nhan"])},
        "no_nghiep": [{**n, "nghia": kb2.nghia_phu("no_nghiep", n["so"])} for n in cs["no_nghiep"]],
        "bai_hoc_nghiep": [{"so": s, "nghia": kb2.nghia_phu("bai_hoc_nghiep", s)}
                           for s in cs["bai_hoc_nghiep"]],
        "trich_nguon": kb2.meta_phu()["nguon"],
        "trang_thai": kb2.meta_phu()["trang_thai"],
    }


def _ghep_vi_tri(so: int, chinh: dict) -> list[str]:
    """Các vị trí cốt lõi có CÙNG GỐC với `so` (số cái quy về gốc)."""
    return [_ten_vt(v) for v in VI_TRI_THU_TU if mr.so_goc(chinh[v]) == so]


def _ten_goi_khai(ho_ten: list[str]) -> str | None:
    """Tên gọi cho Tư duy lý trí: tên thường gọi người dùng khai (biến thể thứ hai, ô `ten_khac`) thắng; không khai thì
    CALC lấy tiếng cuối của tên Việt, tiếng đầu của tên phương Tây (theo cách viết tên). Không đổi theo ngôn ngữ — bản Anh và bản Việt phải ra cùng một con số."""
    if len(ho_ten) > 1 and ho_ten[1].strip():
        return ho_ten[1]
    # BA-9: người đọc Hàn, Hoa viết tên bằng chữ cái như trên hộ chiếu — họ đứng trước, phần còn lại là tên gọi ("KIM MINJI" → MINJI).
    tach = ho_ten[0].split() if ho_ten and ngon_ngu.NGUOI_DOC.get()[:2] in ("ko", "zh") else []
    return " ".join(tach[1:]) or None


def luan_chi_so_ten(ten: str, ngay: int, thang: int, nam: int, quy_uoc: str = "tong_het",
                    ten_khai: str | None = None) -> dict:
    """TS-TEN — sáu chỉ số theo tên còn thiếu (đam mê ẩn + bảng cường độ, cân bằng, tư duy lý trí, tiềm thức, hai số
    cầu nối) kèm nghĩa KB và câu ghép tất định với bốn số cốt lõi. Chỉ ghép KB; thiếu nghĩa → None (im lặng)."""
    cs = cst.chi_so_ten(ten, ngay, thang, nam, quy_uoc, ten_khai)
    chinh = cs["cot_loi"]
    gt = kb2.giai_thich_ten()
    dm = cs["dam_me_an"]
    if not dm:
        ghi_dm = L("thanso.ten.dm_khong", "Không chữ số nào lặp lại trong tên, nên không có một đam mê ẩn nổi rõ.")
    elif len(dm) > 2:
        ghi_dm = L("thanso.ten.dm_rai", "Nhiều chữ số cùng xuất hiện nhiều nhất ({ds}) — các khả năng rải đều, không có một "
                   "đam mê ẩn trội hẳn.", ds=dinh_dang.ke(map(str, dm)))
    else:
        trung = [L("thanso.ten.dm_trung", "số {so} trùng gốc với {vt}", so=s, vt=dinh_dang.ke(_ghep_vi_tri(s, chinh)))
                 for s in dm if _ghep_vi_tri(s, chinh)]
        ghi_dm = L("thanso.ten.dm_dam", "Nét này càng đậm vì {ds}.", ds="; ".join(trung)) if trung else ""
    dd, sm, lh, nc = chinh["duong_doi"], chinh["su_menh"], chinh["linh_hon"], chinh["nhan_cach"]
    dem = cs["bang_cuong_do"]
    return {
        "bang_cuong_do": [{"so": s, "lan": dem.get(s, 0)} for s in range(1, 10)],
        "dam_me_an": {**gt["dam_me_an"], "so": dm, "ghi_chu": ghi_dm,
                      "nghia": [{"so": s, **(kb2.nghia_ten("dam_me_an", s) or {})} for s in dm] if 0 < len(dm) <= 2 else []},
        "can_bang": {**gt["can_bang"], "so": cs["can_bang"], "nghia": kb2.nghia_ten("can_bang", cs["can_bang"])},
        # Không trả lại chữ tên (dữ liệu người dùng; web đã có) — chỉ nói tính từ phần tên nào.
        "tu_duy": {**gt["tu_duy"], "so": cs["tu_duy"], "theo_ten_khai": cs["ten_goi_khai"],
                   "ghi_chu": L("thanso.ten.tu_duy_khai", "Tính từ tên thường gọi bạn khai trong hồ sơ.") if cs["ten_goi_khai"]
                   else L("thanso.ten.tu_duy_cuoi", "Tính từ tên gọi (tiếng cuối họ tên). Người ta gọi bạn bằng tên khác "
                          "thì thêm tên thường gọi vào hồ sơ."),
                   "nghia": kb2.nghia_ten("tu_duy", cs["tu_duy"])},
        "tiem_thuc": {**gt["tiem_thuc"], "so": cs["tiem_thuc"], "nghia": kb2.nghia_ten("tiem_thuc", cs["tiem_thuc"])},
        "cau_noi": [
            {**gt["cau_noi"], "giua": L("thanso.ten.giua", "{a} {x} và {b} {y}", a=_ten_vt("duong_doi"), x=dd,
                                        b=_ten_vt("su_menh"), y=sm), "so": cs["cau_noi_dd_sm"],
             "nghia": kb2.nghia_ten("cau_noi", cs["cau_noi_dd_sm"])},
            {**gt["cau_noi"], "giua": L("thanso.ten.giua", "{a} {x} và {b} {y}", a=_ten_vt("linh_hon"), x=lh,
                                        b=_ten_vt("nhan_cach"), y=nc), "so": cs["cau_noi_lh_nc"],
             "nghia": kb2.nghia_ten("cau_noi", cs["cau_noi_lh_nc"])},
        ],
        "trich_nguon": kb2.meta_ten()["nguon"],
        "trang_thai": kb2.meta_ten()["trang_thai"],
    }


MAT_CHAN_DUNG = ("tong_quan", "tinh_cam", "cong_viec", "bien_co")


def _lop(nhan: str, so: int, khoi: str, truong: tuple[str, ...], so_truc: int) -> dict | None:
    m = kb2.nghia_linh_vuc(so, khoi)
    if not m:
        return None
    noi = " ".join(m[t] for t in truong if m.get(t))
    if so == so_truc:
        noi = L("thanso.trung_duong_doi", "Trùng số Đường đời — nét này càng đậm. ") + noi
    return {"nhan": nhan, "so": so, "noi_dung": noi}


def luan_chan_dung(chinh: dict[str, int], ngay: int, thang: int, nam: int) -> dict | None:
    """Chân dung 4 mặt: trục là Đường đời (KB chân dung), mỗi mặt thêm một lớp từ chỉ số khác
    (Linh hồn cho bên trong + tình cảm, Nhân cách cho vẻ ngoài, Sứ mệnh cho công việc,
    Thử thách chính cho biến cố) — để hai người cùng Đường đời vẫn ra chân dung khác nhau."""
    so = chinh["duong_doi"]
    cd = kb2.chan_dung(so)
    if cd is None:
        return None
    lh, nc, sm = chinh["linh_hon"], chinh["nhan_cach"], chinh["su_menh"]
    tt = thanso.thu_thach(ngay, thang, nam)["thu_thach_chinh"]
    ntt = store.nghia_thu_thach(tt)
    nnc = store.nghia_so(nc)
    lop = {
        "tong_quan": [_lop(L("thanso.lop.ben_trong", "Bên trong — Linh hồn {so}", so=lh), lh, "ban_than", ("xu_huong",), so),
                      {"nhan": L("thanso.lop.nguoi_ngoai", "Người ngoài thấy trước — Nhân cách {so}", so=nc), "so": nc,
                       "noi_dung": L("thanso.lop.nguoi_ngoai_nd", "{tu_khoa}. Mặt dễ bị hiểu lầm: {mat_toi}.", tu_khoa=nnc['tu_khoa'], mat_toi=nnc['mat_toi'][:1].lower() + nnc['mat_toi'][1:])} if nnc else None],
        "tinh_cam": [_lop(L("thanso.lop.trai_tim", "Điều trái tim muốn — Linh hồn {so}", so=lh), lh, "tinh_yeu", ("xu_huong", "mat_toi"), so)],
        "cong_viec": [_lop(L("thanso.lop.vun_dap", "Hướng vun đắp — Sứ mệnh {so}", so=sm), sm, "su_nghiep", ("xu_huong", "goi_y"), so),
                      _lop(L("thanso.lop.tien_bac", "Với tiền bạc — Sứ mệnh {so}", so=sm), sm, "tai_chinh", ("xu_huong",), so)],
        "bien_co": [{"nhan": L("thanso.lop.bai_hoc", "Bài học lặp lại — Thử thách chính {so}", so=tt), "so": tt,
                     "noi_dung": L("thanso.lop.bai_hoc_nd", "{mo_ta}. {y_nghia} Cách vượt: {cach_vuot}", mo_ta=ntt['mo_ta'], y_nghia=ntt['y_nghia'], cach_vuot=ntt['cach_vuot'])} if ntt else None],
    }
    ten = kb2.ten_mat_chan_dung()
    mat = [{"ma": m, "ten": ten[m], **cd[m], "lop_them": [x for x in lop[m] if x]} for m in MAT_CHAN_DUNG]
    from app import config  # noqa: PLC0415
    from app.luangiai import hoan_canh as hc  # noqa: PLC0415
    if hc.tuoi_tron(datetime.date(nam, thang, ngay), config.hom_nay_vn()) < config.TUOI_NGUOI_LON:
        # CUA-TRE: người chưa đủ 16 tuổi tròn — bỏ mặt "tình cảm" (cách yêu, hôn nhân) và phần tiền bạc của mặt công việc.
        # Chỉ bỏ theo CẤU TRÚC (khoá cố định) để bản Anh và bản Việt cùng một khung.
        mat = [({k: v for k, v in x.items() if k != "tien_bac"} | {"lop_them": x["lop_them"][:1]}) if x["ma"] == "cong_viec" else x
               for x in mat if x["ma"] != "tinh_cam"]
    return {
        "so_truc": so,
        "mat": mat,
        "cach_doc": L("thanso.cach_doc_chan_dung", "Trục chân dung là số Đường đời; mỗi mặt có thêm một lớp từ con số khác của riêng bạn. "
                     "Đây là các xu hướng thường được mô tả — đọc để tự đối chiếu, chỗ nào không đúng với bạn thì bỏ qua."),
        "nguon": kb2._meta("chan_dung")["nguon"],
        "trang_thai": cd["trang_thai"],
    }


def _nghia_cua(gia_tri: int) -> dict | None:
    """Lấy nghĩa một số từ KB, kèm trích nguồn. None nếu KB chưa có."""
    m = store.nghia_so(gia_tri)
    if m is None:
        return None
    src = store.nguon(m["source_id"])
    return {
        "gia_tri": gia_tri,
        "tu_khoa": m["tu_khoa"],
        "mat_toi": m["mat_toi"],          # bắt buộc (chống Barnum)
        "phan_chung": m["phan_chung"],    # bắt buộc
        "so_cai": m["so_cai"],
        "trich_nguon": src["ten"] if src else m["source_id"],
    }


def sach_co_dien(vi_tri: str, gia_tri: int) -> list[dict]:
    """ĐO-7 / việc 6 — ≤ 2 câu nguyên văn Balliett (The Philosophy of Numbers, 1908) cho «Vì sao nói vậy» của một số cốt
    lõi. Câu sách nói về con số NGÀY SINH chỉ gắn Đường đời; câu nói về con số HỌ TÊN chỉ gắn Sứ mệnh; câu chung gắn mọi vị
    trí. Số 11 / 22 lấy đúng câu của số ấy; số khác (kể cả 33) lấy theo số gốc 1–9. Sepharial KHÔNG ở đây (hệ khác)."""
    from app.kb import nap  # noqa: PLC0415
    bl = (nap.doc("thanso_sach_co_dien.json") or {}).get("balliett") or {}
    ts = bl.get("theo_so") or {}
    ds = ts.get(str(gia_tri)) or ts.get(str(mr.so_goc(gia_tri))) or []
    return [{"sach": bl.get("sach", ""), "nguyen_van": c["nguyen_van"], "nghia": c["nghia"]}
            for c in ds if c.get("ap") in ("chung", vi_tri)][:2]


def _luan_mot_vi_tri(vi_tri: str, gia_tri_chinh: int,
                     gia_tri_khac: list[int]) -> dict:
    """Luận một vị trí: kết quả CHÍNH theo quy tắc Y khoá, kèm ghi chú độ nhạy."""
    khung = store.khung_vi_tri(vi_tri)
    on_dinh = not gia_tri_khac  # không có giá trị khác dưới quy ước khác

    ket = {
        "vi_tri": vi_tri,
        "ten": khung["ten"] if khung else vi_tri,
        "khung": khung["khung"] if khung else "",
        "gia_tri": gia_tri_chinh,
        "nghia": _nghia_cua(gia_tri_chinh),
        "on_dinh": on_dinh,
        "gia_tri_khac": gia_tri_khac,
    }
    if not on_dinh:
        ket["ghi_chu_do_nhay"] = L("thanso.do_nhay",
            "Nếu tính theo tên thường gọi, số này là {ds}. "
            "Hai tên cho hai con số là chuyện bình thường; bài đọc dùng tên khai sinh.", ds=', '.join(map(str, gia_tri_khac))
        )
    if ket["nghia"] is None:
        ket["ghi_chu_do_nhay"] = L("thanso.chua_co_nghia", "Kho quy tắc chưa có nghĩa cho giá trị này.")
    return ket


TEN_NGAN_VI_TRI = {"duong_doi": "Đường đời", "su_menh": "Sứ mệnh", "linh_hon": "Linh hồn", "nhan_cach": "Nhân cách"}


def _ten_vt(v: str) -> str:
    return L(f"thanso.vi_tri.{v}", TEN_NGAN_VI_TRI[v])


def _kiem_chung(vi_tri: str, so: int, chinh: dict) -> dict | None:
    """Thẻ kiểm chứng (thay "Tự soi"): 3 nét mạnh + 3 điểm mù thường gặp của số (kho chân dung), người dùng tự tích nét
    đúng với mình (đếm trên máy). Kết quả theo ngưỡng; chưa khớp thì gợi ý số khác CỦA CHÍNH HỌ có thể đang trội hơn."""
    cd = (kb2.chan_dung(so) or {}).get("tong_quan") if so else None
    if not cd:
        return None
    khac = next((f"{_ten_vt(v)} {chinh[v]}" for v in VI_TRI_THU_TU
                 if v != vi_tri and chinh.get(v) and chinh[v] != so and kb2.chan_dung(chinh[v])), None)
    return {
        "cau_hoi": L("thanso.kc.cau_hoi", "Bạn thấy mình ở những nét nào dưới đây? Tích những điều đúng với bạn."),
        "net": [{"loai": "manh", "chu": x} for x in cd["diem_manh"][:3]] + [{"loai": "mu", "chu": x} for x in cd["diem_mu"][:3]],
        "nguong": {"khop": 4, "mot_phan": 2},
        "ket_qua": {
            "khop": L("thanso.kc.khop", "Số {so} khá đúng với bạn — những nét bạn vừa tích là nét chính của số này.", so=so),
            "mot_phan": (L("thanso.kc.mot_phan_khac", "Đúng một phần. Có thể một con số khác của bạn đang trội hơn ở mặt này — đọc thêm {khac}.", khac=khac)
                         if khac else L("thanso.kc.mot_phan", "Đúng một phần — nét của số này có mặt nhưng chưa phải nét chính của bạn.")),
            "chua_khop": L("thanso.kc.chua_khop", "Chưa giống bạn. Không sao, con số không phải khuôn. Nếu bạn hay được gọi bằng tên khác, thử thêm "
                          "tên đó vào hồ sơ."),
        },
        "huong_lon": cd["huong_lon"],
        "khi_cang_thang": cd["khi_cang_thang"],
    }


# Tên hiển thị của hai cách tính Đường đời (khớp nhãn lựa chọn trên web, lib/quy-uoc-dd.ts) — chữ hiện ra giao diện
# không bao giờ mang mã "tong_het" / "tung_phan".
TEN_QUY_UOC_DD = {"tong_het": "Cộng hết chữ số", "tung_phan": "Rút gọn con số"}


def _tom_tat_ten(ho_ten: list[str], chinh: dict, theo_bien_the: list[dict]) -> str:
    """Một câu đời thường khi tên thường gọi ra số khác tên khai sinh, vd "Theo tên thường gọi “Lan”, số Sứ mệnh là 5
    (tên khai sinh ra 7). Bài đọc dùng tên khai sinh." Không lệch → ""."""
    cau = []
    for ten, c in zip(ho_ten[1:], theo_bien_the[1:]):
        lech = [L("thanso.ten.lech", "số {vt} là {so} (tên khai sinh ra {goc})", vt=_ten_vt(v), so=c[v], goc=chinh[v]) for v in VI_TRI_THU_TU if c[v] != chinh[v]]
        if lech:
            cau.append(L("thanso.ten.theo", "Theo tên thường gọi “{ten}”, ", ten=ten) + dinh_dang.ke(lech) + ".")
    return " ".join(cau) + L("thanso.ten.dung_khai_sinh", " Bài đọc dùng tên khai sinh.") if cau else ""


QUY_UOC_DD = {
    "tong_het": "Cộng một lượt mọi chữ số của ngày sinh. Nhiều trang thần số ở Việt Nam dùng cách này.",
    "tung_phan": "Cộng riêng ngày, tháng, năm cho gọn rồi mới cộng lại. Đây là cách của sách thần số phương Tây.",
}


def luan_giai(ho_ten: list[str], ngay: int, thang: int, nam: int, quy_uoc: str = "tong_het") -> dict:
    """Luận giải thần số — kết quả xác định (quy tắc Y khoá) + có nguồn + chống Barnum.

    `ho_ten[0]` là tên chính (dùng cho kết quả chính thức). Các biến thể còn lại
    chỉ dùng để tính độ nhạy (ghi chú), không đổi kết quả chính.
    """
    ten_chinh = ho_ten[0]
    chinh = thanso.chi_so_xac_dinh(ten_chinh, ngay, thang, nam, quy_uoc)

    # Độ nhạy THẬT: áp CHÍNH quy tắc khoá lên từng biến thể tên, xem có lệch không.
    # (Không dùng do_nhay vì nó gộp cả các quy ước mà quy tắc khoá đã quyết.)
    theo_bien_the = [
        thanso.chi_so_xac_dinh(t, ngay, thang, nam, quy_uoc) for t in ho_ten
    ]

    vet = thanso.vet_tinh(ten_chinh, ngay, thang, nam, quy_uoc)
    cac_vi_tri = []
    for vt in VI_TRI_THU_TU:
        gia_tri_chinh = chinh[vt]
        gia_tri_khac = sorted(
            {c[vt] for c in theo_bien_the if c[vt] != gia_tri_chinh}
        )
        cac_vi_tri.append({**_luan_mot_vi_tri(vt, gia_tri_chinh, gia_tri_khac),
                           "cach_tinh": vet[vt], "kiem_chung": _kiem_chung(vt, gia_tri_chinh, chinh),
                           "sach_co_dien": sach_co_dien(vt, gia_tri_chinh)})

    th, tp = thanso.duong_doi(ngay, thang, nam, "tong_het"), thanso.duong_doi(ngay, thang, nam, "tung_phan")
    return {
        "engine_version": ENGINE_VERSION,
        "ngay_sinh": f"{ngay:02d}/{thang:02d}/{nam}",
        "ten_chinh": ten_chinh,
        "ten_bien_the_da_quet": ho_ten,
        # TS-V3: hai cách cộng Đường đời, người dùng chọn; luôn trả cả hai số để giao diện báo khi lệch.
        "quy_uoc_duong_doi": quy_uoc,
        "duong_doi_hai_cach": {"tong_het": th, "tung_phan": tp, "lech": th != tp},
        "giai_thich_quy_uoc": {k: L(f"thanso.quy_uoc.{k}", v) for k, v in QUY_UOC_DD.items()},
        "cac_vi_tri": cac_vi_tri,
        "chieu_sau": luan_chieu_sau(ngay, thang, nam, quy_uoc=quy_uoc),
        "mo_rong": luan_mo_rong(ten_chinh, ngay, thang, nam, quy_uoc=quy_uoc),
        "chan_dung": luan_chan_dung(chinh, ngay, thang, nam),
        # Chỉ lên tiếng khi tên thường gọi cho số khác tên khai sinh (không có gì lệch → chuỗi rỗng, giao diện không hiện).
        # TS-TEN: chỉ số theo tên còn thiếu (bản Anh: bản phủ en/thanso_chi_so_ten.json).
        "chi_so_ten": luan_chi_so_ten(ten_chinh, ngay, thang, nam, quy_uoc, _ten_goi_khai(ho_ten)),
        "tom_tat_do_tin": _tom_tat_ten(ho_ten, chinh, theo_bien_the),
        "cach_doc": L("thanso.cach_doc",
            "Mỗi con số đi kèm MẶT TỐI và một CÂU PHẢN CHỨNG — câu hỏi để bạn "
            "tự kiểm: nếu không trả lời được 'điều gì chứng tỏ tôi KHÔNG phải "
            "số này', thì con số đó chưa nói gì về bạn cả."
        ),
        "trich_nguon_chung": L("thanso.trich_nguon_chung",
            "Nội dung theo dòng Balliett→Jordan (thần số học Pythagoras hiện đại, "
            "Mỹ 1905–1965). Các mô tả khác nhau tuỳ tác giả — tham khảo văn hoá, "
            "không phải dự báo."
        ),
    }
