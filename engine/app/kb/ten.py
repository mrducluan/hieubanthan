# -*- coding: utf-8 -*-
"""QTE-2 — bảng TÊN RIÊNG theo ngôn ngữ (`kb/data/ten_en.json`): sao, cung, độ sáng, hoá, cục (Tử vi); can, chi, hành;
thập thần, 12 trạng thái (Bát tự); quái, du niên, hướng, sao bay (Phong thuỷ); 64 quẻ, bát quái (Kinh Dịch).

Tiếng Việt: trả nguyên chữ (engine vẫn tính và ghi bằng tên Việt — bảng mã chuẩn `tuvi_ma_chuan` không đổi). Ngôn ngữ
khác: tra bảng, không có thì trả chữ Việt (không bịa, không bỏ trống). Chỉ lớp HIỂN THỊ / trang kiến thức dùng; phép
tính không bao giờ gọi vào đây.
"""
from __future__ import annotations

from app import ngon_ngu
from app.kb import nap

TEP = "ten_en.json"
# Nhóm tra cứu → đường trong tệp (nhóm chung giữa các mảng gộp nhiều bảng, bảng trước thắng).
NHOM: dict[str, tuple[tuple[str, str], ...]] = {
    "sao": (("tuvi", "chinh_tinh"), ("tuvi", "phu_tinh"), ("tuvi", "tap_dieu"), ("tuvi", "bac_si"), ("tuvi", "tuong_tien"),
            ("tuvi", "tue_tien"), ("tuvi", "thai_tue_vn"), ("tuvi", "sao_luu"), ("tuvi", "hoa_sao")),
    "chinh_tinh": (("tuvi", "chinh_tinh"),), "phu_tinh": (("tuvi", "phu_tinh"),), "tap_dieu": (("tuvi", "tap_dieu"),),
    "truong_sinh": (("tuvi", "truong_sinh"), ("battu", "truong_sinh")),
    "cung": (("tuvi", "cung"),), "do_sang": (("tuvi", "do_sang"), ("tuvi", "do_sang_nam_phai")), "hoa": (("tuvi", "hoa"),), "cuc": (("tuvi", "cuc"),),
    "can": (("can_chi", "can"),), "chi": (("can_chi", "chi"),), "hanh": (("can_chi", "hanh"),), "am_duong": (("can_chi", "am_duong"),),
    "thap_than": (("battu", "thap_than"),), "battu_khai_niem": (("battu", "khai_niem"),),
    "nap_am": (("battu", "nap_am"),), "than_sat": (("battu", "than_sat"),), "cat_hung": (("battu", "cat_hung"),),
    "quan_he": (("battu", "quan_he"),), "than_vuong": (("battu", "than_vuong"),), "cach_cuc_bt": (("battu", "cach_cuc"),),
    "nhom_thap_than": (("battu", "nhom_thap_than"),), "sach_battu": (("battu", "sach"),),
    "quai": (("phongthuy", "quai"), ("kinhdich", "bat_quai")), "du_nien": (("phongthuy", "du_nien"),),
    "huong": (("phongthuy", "huong"), ("phongthuy", "cung_trung")), "sao_bay": (("phongthuy", "sao_bay"),), "nhom_trach": (("phongthuy", "nhom"),),
    "que": (("kinhdich", "que_64"),), "hao": (("kinhdich", "hao"),), "kinhdich_khai_niem": (("kinhdich", "khai_niem"),),
    "tinh": (("dia_ly", "tinh"),),
    # EN-ALL GĐ 4 (Tử vi): nguồn Tuần/Triệt, kết luận xu hướng lưu nguyệt (mã web tô màu).
    "tuan_triet": (("tuvi", "tuan_triet"),), "tuan_triet_kieu": (("tuvi", "tuan_triet_kieu"),),
    "xu_huong_tuvi": (("tuvi", "xu_huong"),),
    # EN-ALL GĐ 4 (agent D) — khoá của `cung[].nghia_sao_nho` (lá số Tử vi): tạp diệu, sao bốn vòng (cả vòng Trường Sinh).
    "sao_nho": (("tuvi", "chinh_tinh"), ("tuvi", "phu_tinh"), ("tuvi", "tap_dieu"), ("tuvi", "bac_si"), ("tuvi", "tuong_tien"),
                ("tuvi", "tue_tien"), ("tuvi", "thai_tue_vn"), ("tuvi", "truong_sinh")),
    # EN-ALL GĐ 3c — nhóm GỘP cho trường mã dùng chung khoá nhưng khác bảng tên: nhãn mục hình hỏi đáp (`muc.nhan`: hành ở
    # cột năm hành Bát tự, cung ở bàn 12 cung Tử vi) và loại trong danh sách gói bằng chứng Bát tự (`ds.loai`: quan hệ
    # can chi ở mục xung hợp, cát/hung ở mục thần sát).
    "nhan_hinh": (("can_chi", "hanh"), ("tuvi", "cung")),
    "loai_bt": (("battu", "quan_he"), ("battu", "cat_hung")),
    # EN-ALL GĐ 5 — Phong thuỷ: 24 sơn, tên cục Huyền Không, trạng thái sao theo vận; nhóm GỘP cho trường mang khi thì
    # hướng khi thì sơn (`huong`, `toa`), khi thì quái khi thì hướng (cung Huyền Không: 8 quái + "Trung cung").
    "son": (("phongthuy", "son"),), "cuc_hk": (("phongthuy", "cuc"),), "trang_thai_sao": (("phongthuy", "trang_thai_sao"),),
    "huong_son": (("phongthuy", "huong"), ("phongthuy", "son")), "cung_hk": (("phongthuy", "quai"), ("phongthuy", "cung_trung"), ("phongthuy", "huong")),
    # EN-ALL GĐ 6 — Kinh Dịch: tên 64 quẻ theo TÊN Việt (trường mã của cấu trúc quẻ), lục thân (+ Thế / Ứng khi dụng thần là hào
    # Thế / Ứng), lục thú, vượng suy theo tháng / ngày, hào động hoá, bậc thế trong bát cung, đơn vị ứng kỳ Mai Hoa.
    "que_ten": (("kinhdich", "que_ten"),), "luc_than_kd": (("kinhdich", "luc_than"), ("kinhdich", "the_ung")),
    "the_ung_kd": (("kinhdich", "the_ung"),), "luc_thu": (("kinhdich", "luc_thu"),), "vuong_suy": (("kinhdich", "vuong_suy"),),
    "hoa_hao": (("kinhdich", "hoa_hao"),), "the_bac": (("kinhdich", "the_bac"),), "don_vi_kd": (("kinhdich", "don_vi"),),
    # EN-ALL GĐ 8 — Xem ngày tốt: loại của thần trực nhật (hoàng đạo / hắc đạo).
    "hoang_dao": (("lich", "hoang_dao"),),
    # KM-EN — Kỳ Môn: tên trên bàn CALC (`ky_mon.lap_ban`) giữ chữ Việt làm mã; tên hiển thị trùng tên trong bản phủ KB.
    "cua_km": (("ky_mon", "cua"),), "sao_km": (("ky_mon", "sao"),), "than_km": (("ky_mon", "than"),),
    "tiet_km": (("ky_mon", "tiet"),), "giap_tu": (("ky_mon", "giap"),),
    "phuong_km": (("phongthuy", "huong"), ("ky_mon", "phuong")), "quai_km": (("phongthuy", "quai"), ("ky_mon", "quai")),
}


def _bang() -> dict:
    return nap.doc(TEP)


def muc(nhom: str, vi: str | int) -> dict | None:
    """Mục đầy đủ {en|pinyin, han?, nghia?} của một tên Việt (hoặc số quẻ 1–64) trong nhóm; không có → None."""
    b = _bang()
    k = str(vi)
    # Hai kiểu bỏ dấu ("Thuỷ"/"Thủy", "Hoả"/"Hỏa") là CÙNG một mã — bảng chỉ giữ một kiểu, tra được cả hai.
    for kk in (k, _CHINH_TA.get(k)):
        if not kk:
            continue
        for a, c in NHOM[nhom]:
            m = (b.get(a) or {}).get(c) or {}
            if kk in m:
                return m[kk]
    return None


_CHINH_TA = {"Thuỷ": "Thủy", "Thủy": "Thuỷ", "Hoả": "Hỏa", "Hỏa": "Hoả", "Thuỷ/Mộc": "Thủy/Mộc", "Bát Toạ": "Bát Tọa", "Bát Tọa": "Bát Toạ"}


def ten(nhom: str, vi: str | int, ngon_ngu_: str | None = None) -> str:
    """Tên hiển thị theo ngôn ngữ (mặc định: ngôn ngữ của lượt gọi). Tiếng Việt → nguyên chữ; chưa có bản dịch → chữ Việt."""
    nn = ngon_ngu_ or ngon_ngu.hien_tai()
    if nn == ngon_ngu.MAC_DINH:
        return str(vi)
    m = muc(nhom, vi)
    if not m:
        return str(vi)
    if nn.startswith("zh"):
        return m.get("han") or m.get("pinyin") or m.get("en") or str(vi)
    return m.get("en") or m.get("pinyin") or str(vi)


def chi_ro(vi: str) -> str:
    """Địa chi trong câu văn: bản Anh kèm con giáp ("Wu (Horse)") vì pinyin của chi Ngọ trùng can Mậu; bản Việt nguyên chữ."""
    t = ten("chi", vi)
    n = None if ngon_ngu.la_viet() else nghia("chi", vi)
    return f"{t} ({n})" if n and "(" not in t else t


def nghia(nhom: str, vi: str | int) -> str | None:
    m = muc(nhom, vi)
    return m.get("nghia") if m else None


def sao_luu(ten_vi: str, ngon_ngu_: str | None = None) -> str:
    """Sao lưu niên / lưu đại hạn của iztro ("Lưu Lộc", "Vận Mã") → "Annual Lu Cun", "Decade Tian Ma"."""
    nn = ngon_ngu_ or ngon_ngu.hien_tai()
    if nn == ngon_ngu.MAC_DINH:
        return ten_vi
    tt = _bang()["tuvi"]["sao_luu_tien_to"]
    for vi_tt, en_tt in tt.items():
        if ten_vi.startswith(vi_tt + " "):
            goc = _GOC_LUU.get(ten_vi[len(vi_tt) + 1:])
            if goc:
                return f"{en_tt} {ten('sao', goc, nn)}"
    return ten("sao", ten_vi, nn)


# Chữ cuối của sao lưu iztro → sao gốc.
_GOC_LUU = {"Lộc": "Lộc Tồn", "Mã": "Thiên Mã", "Dương": "Kình Dương", "Đà": "Đà La", "Xương": "Văn Xương", "Khúc": "Văn Khúc",
            "Khôi": "Thiên Khôi", "Việt": "Thiên Việt", "Loan": "Hồng Loan", "Hỷ": "Thiên Hỷ"}


# ------------------------------------------------------------------ EN-ALL GĐ 2: trường MÃ mang tên Việt
# Nhiều route trả tên riêng ở trường dữ liệu (`can: "Mậu"`, `chi: "Dần"`, `ngu_hanh: "Thủy"`) và web dùng chính giá trị
# đó làm KHOÁ (tô màu theo hành, đặt cung trên lá số). Đổi thẳng sang tiếng Anh sẽ gãy logic web + đổi khung dữ kiện.
# Quy ước (docs/EN-TIEN-DO.md mục 4.5): giữ giá trị MÃ như cũ; ở bản Anh, phản hồi kèm `ten_hien` = {nhóm: {mã Việt: tên
# hiển thị}} cho mọi mã có trong phản hồi; web hiển thị bằng bảng này. Trường mã được phép = danh sách TƯỜNG MINH dưới đây.
KHOA_MA: dict[str, str | tuple[str, str]] = {
    "can": "can", "chi": "chi", "ngu_hanh": "hanh", "hanh": "hanh", "am_duong": "am_duong",
    "thap_than": "thap_than", "thap_than_can": "thap_than", "thap_than_chi": "thap_than", "tang_can": "can",
    "truong_sinh": "truong_sinh", "dai_van_thap_than": "thap_than",
    # dict có KHOÁ là mã (giá trị là số / dữ kiện): {"Kim": 3.5, …}
    "diem": "hanh", "ty_le": "hanh",
    "nap_am": "nap_am", "nap_am.ten": "nap_am", "nap_am.hanh": "hanh",
    # Bát tự (GĐ 3)
    "than_sat.ten": "than_sat", "than_sat.loai": "cat_hung", "than_sat_tham_khao.ten": "than_sat",
    "than_sat_tham_khao.nhom": "than_sat", "than_sat_tham_khao.loai": "cat_hung", "quan_he.loai": "quan_he",
    "than_sat_tham_khao.phai": "sach_battu",
    "than.ket_luan": "than_vuong", "cach_cuc.ten": "cach_cuc_bt", "cach_cuc_tbct.ten": "cach_cuc_bt",
    "can_lap_cach": "can", "chi_thang": "chi", "khong_vong.ngay": "chi", "khong_vong.nam": "chi", "tu_toa": "truong_sinh",
    "ngu_hanh.nhieu_nhat": "hanh", "ngu_hanh.thieu": "hanh", "nhat_chu.ngu_hanh": "hanh", "nhat_chu.can": "can",
    "bieu_do.nhat_chu": "hanh",
    # BD-1 Bản đồ lá số Bát tự: nhóm thập thần của từng ô
    "o.nhom": "nhom_thap_than", "ngu_hanh.nhom": "nhom_thap_than", "hanh_can": "hanh", "hanh_chi": "hanh",
    # dict có khoá là mã VÀ giá trị là mã (nhóm khoá, nhóm giá trị)
    "bang_hanh.can": ("can", "hanh"), "bang_hanh.chi": ("chi", "hanh"), "vai_tro_hanh": ("hanh", "nhom_thap_than"),
    # EN-ALL GĐ 3c — hỏi đáp: nhãn mục hình (khối `truc_quan`), loại trong danh sách gói bằng chứng (nhóm gộp ở `NHOM`)
    "muc.nhan": "nhan_hinh", "ds.loai": "loai_bt",
    # EN-ALL GĐ 4 — Tử vi (lá số, vận hạn, lưu nguyệt, định giờ). Khoá "cha.con" khi tên trường chung chung (`ten`, `tu_hoa`,
    # `sao`…); khoá đơn khi tên trường chỉ Tử vi dùng. Giá trị: sao / cung / độ sáng / hoá / cục / chi theo bảng `tuvi`.
    "cung.ten": "cung", "chinh_tinh.ten": "sao", "phu_tinh.ten": "sao", "do_sang": "do_sang", "do_sang_nam_phai": "do_sang", "do_sang_doc": "do_sang",
    "chinh_tinh.tu_hoa": "hoa", "phu_tinh.tu_hoa": "hoa", "tu_hoa_goc": "hoa", "cung.tap_dieu": "sao",
    "bac_si": "sao", "tuong_tien": "sao", "tue_tien": "sao", "thai_tue_nam_phai": "sao", "do_sang_phu": ("sao", "do_sang"),
    "cung_lien_quan": "cung", "sat_hoi": "sao", "cach_cuc.nhom": "cat_hung",
    "menh_chu": "sao", "than_chu": "sao", "chi_cung_menh": "chi", "chi_cung_than": "chi", "ngu_hanh_cuc": "cuc",
    "tuan_triet.tuan": "chi", "tuan_triet.triet": "chi", "tuan_dong_tai": "chi", "triet_dong_tai": "chi",
    "cung_KHONG_bi_anh_huong": "chi", "chi_tiet_tung_cung.cung": "chi", "chi_tiet_tung_cung.nguon": "tuan_triet", "chi_tiet_tung_cung.kieu": "tuan_triet_kieu",
    "am_duong.nam_sinh": "am_duong", "menh_nap_am.ten": "nap_am",
    "cung_goc": "cung", "ten_cung": "cung", "dai_han.tu_hoa": "sao", "luu_nien.tu_hoa": "sao", "dai_han.sao": "sao",
    "luu_nien.sao": "sao", "tu_hoa_sao.cung": "cung", "tu_hoa_sao.sao": "sao", "vong_thai_tue": "sao",
    "vong_thai_tue_nam_phai": "sao", "vong_tuong_tien": "sao",
    "phu_tinh.cat": "sao", "phu_tinh.sat": "sao", "tam_phuong": "cung", "tu_hoa_thang.hoa": "hoa", "tu_hoa_thang.sao": "sao",
    "thang.tuan_triet": "sao", "xu_huong.ket": "xu_huong_tuvi", "theo_thang": "cung",
    "gio_sinh": "chi", "chi_gio": "chi", "ung_vien.cuc": "cuc", "cung_menh.chinh_tinh": "sao", "cau_hoi.cung": "cung",
    "cau_hoi.hoa": "hoa", "than_cu": "cung", "cung_sao_menh.sao": "sao",
    # EN-ALL GĐ 4 — trang kiến thức Tử vi: hình minh hoạ "Hoá ở cung" (web tra chữ Hán theo mã hoá).
    "minh_hoa.hoa": "hoa",
    # EN-ALL GĐ 4 (agent C) — phi hoá / nhịp 3 tháng / xem lá số 2 người: đường bay {hoa, sao, can, tu_cung, den_cung,
    # xung_cung, den_tuan_triet} nằm trong các danh sách dưới đây; mã cung / can ở trường riêng của các route này.
    "tu_cung": "cung", "qua_cung": "cung", "den_cung": "cung", "xung_cung": "cung", "den_tuan_triet": "sao", "can_nam_sinh": "can",
    "can_dau": "can", "can_chuyen": "can", "hoa_dau": "hoa", "sao_dau": "sao", "sao_chuyen": "sao",
    "can_nam_nguoi_kia": "can", "can_menh_nguoi_kia": "can", "lai_nhan.cung": "cung", "tieu_diem": "cung",
    "diem_sang": "cung", "de_y": "cung", "hop.cung": "cung",
    "duong_bay.hoa": "hoa", "duong_bay.sao": "sao", "tu_hoa.hoa": "hoa", "tu_hoa.sao": "sao", "vao_menh.hoa": "hoa",
    "vao_menh.sao": "sao", "duong.hoa": "hoa", "duong.sao": "sao", "hoa.hoa": "hoa", "hoa.sao": "sao",
    "nguoi_kia_vao_ban.hoa": "hoa", "nguoi_kia_vao_ban.sao": "sao", "ban_vao_nguoi_kia.hoa": "hoa",
    "ban_vao_nguoi_kia.sao": "sao", "menh_nguoi_kia_vao_ban.hoa": "hoa", "menh_nguoi_kia_vao_ban.sao": "sao",
    # TV-BD1 — Bản đồ 12 cung Tử vi + chuỗi chuyển Kỵ 2 chặng (`chuoi_chuyen_ky`)
    "o.cung": "cung", "hanh_cung": "hanh", "o.tuan_triet": "tuan_triet",
    "chinh_tinh.sao": "sao", "bay_cung.hoa": "hoa", "bay_cung.sao": "sao",
    "tam.cuc": "cuc", "hanh_cuc": "hanh", "tam.nap_am": "nap_am", "hanh_menh": "hanh",
    "tuan_chi": "chi", "triet_chi": "chi",
    "sinh_nien.hoa": "hoa", "sinh_nien.sao": "sao",
    "noi_bat.hoa": "hoa", "noi_bat.sao": "sao",
    "hoa_nam.hoa": "hoa", "hoa_nam.sao": "sao", "dai_van.ten_cung": "cung",
    # EN-ALL GĐ 4 (agent B) — bài đọc Tử vi: dòng thời gian đại hạn, sao lưu năm
    "thoi_gian_bieu.cung": "cung", "muc.cung": "cung", "muc.cac_cung": "cung",
    # EN-ALL GĐ 4 (agent E) — hỏi đáp Tử vi: cung câu hỏi đọc (web hiện "Cung xem"), bàn 12 cung của khối hình (chi cung hỏi,
    # sao chính từng ô, đường bay tứ hoá giữa hai chi)
    "phan_loai.cung": "cung", "muc.sao": "sao", "chi_hoi": "chi", "bay.tu": "chi", "bay.den": "chi", "bay.hoa": "hoa",
    "hinh.hoa": "hoa",
    # EN-ALL GĐ 4 (agent D) — lá số Tử vi: dict nghĩa sao nhỏ theo MÃ tên sao (khoá), giá trị là lời của bản phủ.
    "nghia_sao_nho": "sao_nho",
    "vai_tro_sao": "sao_nho",      # D3: vai trò sao trong cung — cùng kiểu khoá MÃ tên sao
    # EN-ALL GĐ 5 — Phong thuỷ (mệnh quái, đo hướng, bố cục, Huyền Không, cung phi, Nhà của bạn): quái, hướng, sơn, du niên,
    # nhóm Đông/Tây, sao bay, cục, trạng thái sao — web dùng làm khoá (la bàn tô hướng, sơ đồ nhà theo phương, bàn 9 cung).
    "quai": "quai", "menh_quai": "quai", "quai_nam": "quai", "quai_nu": "quai", "nhom": "nhom_trach", "nhom_nam": "nhom_trach",
    "nhom_nu": "nhom_trach", "huong": "huong_son", "toa": "huong_son", "son": "son", "son_huong": "son", "son_toa": "son",
    "phuong": "huong", "huong_nha": "huong", "du_nien": "du_nien", "du_nien_menh": "du_nien", "du_nien_trach": "du_nien",
    "uu_tien": "du_nien", "huong_cat": "huong", "huong_tot": "huong", "huong_chung": "huong", "nam_gioi.tot": "huong",
    "nu_gioi.tot": "huong", "bang_huong": ("huong", "du_nien"), "du_nien_y": "du_nien",
    "du_nien_a": "du_nien", "du_nien_b": "du_nien",   # UI-HHT: hướng chung hai người
    **{f"{d}.loai": "cat_hung" for d in ("Sinh Khí", "Thiên Y", "Diên Niên", "Phục Vị", "Hoạ Hại", "Lục Sát", "Ngũ Quỷ", "Tuyệt Mệnh")},
    "cuc_ten": "cuc_hk", "sao_tam": "sao_bay", "ba_thang.ten_sao": "sao_bay", "thang.ten_sao": "sao_bay",
    "trang_thai_sao.ten": "sao_bay", "trang_thai_sao.trang_thai": "trang_thai_sao", "trang_thai_son": "trang_thai_sao",
    "trang_thai_huong": "trang_thai_sao", "hanh_a": "hanh", "hanh_b": "hanh", "hanh_thong_quan": "hanh",
    "to_hop.nhom": "cat_hung", "to_hop.cung": "cung_hk", "cung.cung": "cung_hk", "luu_nien.cung": "cung_hk",
    "vi_tri.cung": "huong", "phong.cung": "huong", "nam_sao_toi.cung": "huong", ".cung": "huong",
    "cap.tu": "huong", "cap.den": "huong",
    "chinh.cung": "cung_hk", "phu.cung": "cung_hk",
    # EN-ALL GĐ 6 — Kinh Dịch (khởi quẻ, đọc quẻ, Mai Hoa, quẻ ngày riêng): cấu trúc quẻ CALC giữ tên Việt làm mã.
    **{f"{q}.ten": "que_ten" for q in ("quai_ban", "quai_bien", "quai_ho", "quai_thac", "quai_tong", "bien")}, ".ten": "que_ten",
    "thuong_quai": "quai", "ha_quai": "quai", "bat_cung.cung": "quai", "bat_cung.loai": "the_bac", "cung_ngu_hanh": "hanh",
    "dia_chi": "chi", "luc_than": "luc_than_kd", "the_ung": "the_ung_kd", "luc_thu": "luc_thu", "nguyet_lenh": "vuong_suy",
    "nhat_than": "vuong_suy", "tong": "vuong_suy", "hoa.loai": "hoa_hao", "dung_than": "luc_than_kd",
    "dung_than.chinh": "luc_than_kd", "dung_than.phu": "luc_than_kd", "dung_than.vai": "luc_than_kd", "dung_than.ky": "luc_than_kd",
    **{f"{c}.{k}": "quai" for c in ("mai_hoa", "the_dung", "toan_cuc") for k in ("the", "dung", "bien", "thuong", "ha")},
    "ho.thuong": "quai", "ho.ha": "quai", ".thuong": "quai", ".ha": "quai", "the_ngu_hanh": "hanh", "dung_ngu_hanh": "hanh",
    "chi_nam": "chi", "chi_ngay": "chi", "can_ngay": "can", "thoi_diem_gieo.tuan_khong": "chi", "thoi_gian.tuan_khong": "chi",
    "ung_ky_so.don_vi": "don_vi_kd",
    # EN-ALL GĐ 6 — hỏi đáp Kinh Dịch: mục quẻ trong gói bằng chứng (`bang_chung.muc[].ten` = tên quẻ Việt làm mã), mục Mai
    # Hoa thể–dụng (`muc[].the`, `muc[].dung` = quái; ngũ hành của thể / dụng).
    "muc.ten": "que_ten", "muc.the": "quai", "muc.dung": "quai", "muc.the_ngu_hanh": "hanh", "muc.dung_ngu_hanh": "hanh",
    # EN-ALL GĐ 7 — Hôm nay / Ba lá / Bản đồ 5 mảng: quẻ đầu ngày (tên quẻ + hai quái), nhật chủ của lưu nhật Bát tự.
    "que_ngay.ten": "que_ten", "que_ngay.thuong": "quai", "que_ngay.ha": "quai", "que.ten": "que_ten",
    "nhip_bat_tu.nhat_chu": "can",
    # EN-ALL GĐ 8 — Xem ngày tốt: `than.loai` = "hoàng đạo" / "hắc đạo" (web tô màu theo mã).
    "than.loai": "hoang_dao",
    # EN-ALL GĐ 8 (nhóm D) — hướng xấu theo năm: bàn phi tinh lưu niên (cung = 8 quái + "Trung cung"), con giáp (địa chi).
    "phi_tinh.cung": "cung_hk",
    "luoi_nam.o.cung": "cung_hk",
    "so_do.cap.tu": "quai", "so_do.cap.den": "quai",
    "hanh_manh": "hanh", "hanh_can_bu": "hanh", "hanh_dung_than": "hanh", "hanh_troi": "hanh", "hanh_thieu": "hanh", "hanh_manh_ma": "hanh",
    "phuong_ma": "huong", "ty_le_5_hanh": "hanh",
    "cua": "quai", "chu": "quai", "bep": "quai",
    "du_nien_cua": "du_nien", "du_nien_chu": "du_nien",
    "con_giap": "chi",
    "nghe.noi_bat": "hanh",
    # KM-EN — Kỳ Môn (bàn giờ `ban`, bài đọc `doc`, 13 khung giờ của ngày). Ô của bàn là dict theo SỐ cung ("1"…"9") nên
    # khoá dạng "<số>.<trường>".
    **{f"{i}.{k}": n for i in range(1, 10) for k, n in (("que", "quai_km"), ("phuong", "phuong_km"), ("dia_ban", "can"),
                                                        ("thien_ban", "can"), ("thien_ban_ky", "can"), ("sao", "sao_km"),
                                                        ("cua", "cua_km"), ("than", "than_km"), ("than_ten_khac", "than_km"))},
    "tiet.ten": "tiet_km", "tiet_thuc.ten": "tiet_km", "phu_dau": "giap_tu", "tuan_thu": "giap_tu", "tuan_nghi": "can",
    "tuan_khong": "chi", "truc_phu.sao": "sao_km", "truc_su.cua": "cua_km",
    "can_chi.ngay": "giap_tu", "can_chi.gio": "giap_tu", "gio.can_chi": "giap_tu", "gio.chi": "chi",
    "huong.que": "quai_km", "huong.ky": "can", "cach.ky": "can", "huong_thuan": "huong", "hiem.phuong": "huong",
    "hop_menh.chung": "huong", "hop_menh.gio": "chi", "gio.huong_thuan": "huong", "gio.noi_bat": "huong",
    "gio.hop_menh": "huong", "viec.ky": "can", "viec.phuong": "huong", "gio_tot.chi": "chi", "gio_tot.phuong": "huong",
    "gio_vua.chi": "chi", "gio_vua.phuong": "huong",
    "khong_vong.chi": "chi", "khong_vong.phuong": "huong", "gio.khong_vong": "huong", "gio_sach.chi": "chi",   # KM-KV
    "gio_tot.ky": "can",       # la bàn nghề (luan_hoi): MÃ hành nổi bật — web so với hanh[].hanh
}


def _tra_khoa(khoa: dict, k: str, cha: str = "", ong: str = ""):
    """Tra `ong.cha.k` → `cha.k` (kể cả `.cung`/`.ten` ở gốc `cha == ""`) → `k`."""
    if ong and cha:
        v = khoa.get(f"{ong}.{cha}.{k}")
        if v is not None:
            return v
    v = khoa.get(f"{cha}.{k}")
    if v is not None:
        return v
    return khoa.get(k)


def ten_hien(x, khoa: dict[str, str] | None = None) -> dict[str, dict[str, str]]:
    """Bảng tên hiển thị của mọi MÃ tên riêng có trong `x` (đi đệ quy), theo ngôn ngữ lượt gọi. Mã chưa có bản dịch
    không đưa vào (bộ kiểm bản Anh sẽ báo)."""
    khoa = khoa or KHOA_MA
    ra: dict[str, dict[str, str]] = {}

    def them(nhom: str, v) -> None:
        if isinstance(v, str):
            m = muc(nhom, v)
            if m:
                ra.setdefault(nhom, {})[v] = ten(nhom, v)
        elif isinstance(v, list):
            for y in v:
                them(nhom, y)
        elif isinstance(v, dict):          # dict theo mã: {"Giáp": …, "Ất": …}
            for k in v:
                them(nhom, k)

    def di(y, cha: str = "", ong: str = "") -> None:
        if isinstance(y, dict):
            for k, v in y.items():
                n = _tra_khoa(khoa, k, cha, ong)
                if isinstance(n, tuple):            # dict mã → mã
                    if isinstance(v, dict):
                        for kk, vv in v.items():
                            them(n[0], kk)
                            them(n[1], vv)
                    continue
                if n:
                    them(n, v)
                if k != "ten_hien":
                    di(v, k, cha)
        elif isinstance(y, list):
            for v in y:
                di(v, cha, ong)

    di(x)
    return ra


def nhom_ma(khoa_: str, cha: str = "", ong: str = "") -> str | None:
    """Nhóm tên riêng của trường `khoa_` (khoá "ong.cha.con" / "cha.con" thắng khoá đơn) — None nếu không phải trường mã.
    Dict mã → mã (`KHOA_MA` giá trị là cặp): khoá con của nó thuộc nhóm thứ nhất (`khoa_` = mã, `cha` = tên dict), giá trị
    thuộc nhóm thứ hai (gọi với `cha` = tên dict, `ong` = ông của giá trị)."""
    n = _tra_khoa(KHOA_MA, khoa_, cha, ong)
    if isinstance(n, tuple):
        return None
    if n:
        return n
    cap = (KHOA_MA.get(f"{ong}.{cha}") if ong and cha else None) or (KHOA_MA.get(cha) if cha else None)
    return cap[1] if isinstance(cap, tuple) else None


def nhom_khoa(cha: str, ong: str = "") -> str | None:
    """Nhóm của KHOÁ trong dict theo mã (dict tên `cha`, nằm dưới `ong`)."""
    n = (KHOA_MA.get(f"{ong}.{cha}") if ong and cha else None) or (KHOA_MA.get(cha) if cha else None)
    return n[0] if isinstance(n, tuple) else n


def la_ma(khoa_: str, gia_tri: str, cha: str = "", ong: str = "") -> bool:
    """`gia_tri` ở trường `khoa_` là MÃ tên riêng hợp lệ (bộ kiểm bản Anh cho phép giữ chữ Việt)."""
    n = nhom_ma(khoa_, cha, ong)
    return bool(n) and muc(n, gia_tri) is not None
