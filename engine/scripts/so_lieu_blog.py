"""CMS-13 — kho SỐ LIỆU ENGINE để chèn vào bài viết: `cms/src/so-lieu/so-lieu.json`.

Mỗi mục = một câu hỏi người đọc hay tìm + con số engine tính (câu trả lời có sẵn, bảng, cột để vẽ, cách tính, công cụ liên
quan), hai ngôn ngữ. Người viết chọn mục trong trình soạn bài (khối "Số liệu Hiểu Bản Thân"); bài chỉ lưu MÃ mục, chữ và số
dựng lại lúc đọc → phép tính đổi, chạy lại script này là mọi bài đã chèn đổi theo.

Phần nặng (đếm hàng trăm nghìn thời điểm) đọc từ hộp dữ kiện `cms/src/bai-khoi-tao/hop/` — hộp có test riêng khớp engine.
Test `tests/test_so_lieu_blog.py` bắt kho lệch phép tính.

Chạy lại:  python -m scripts.hop_du_kien_blog && python -m scripts.so_lieu_blog   (từ thư mục engine)
"""
from __future__ import annotations

import json
import sys

from app.calc import lunar
from scripts.hop_du_kien_blog import GOC, THU_MUC as HOP_DIR, VN, _tet

TEP_NAM = GOC / "cms" / "src" / "so-lieu" / "nam.json"
TEP = GOC / "cms" / "src" / "so-lieu" / "so-lieu.json"
NAM_LICH = (2027, 2028)          # năm có mục riêng (ngày tốt, tuổi làm nhà); hết năm thì thêm năm mới ở đây
HUONG = ("Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc")
HUONG_EN = dict(zip(HUONG, ("North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest")))
HANH_EN = {"Kim": "Metal", "Mộc": "Wood", "Thủy": "Water", "Hỏa": "Fire", "Thổ": "Earth"}
CON = ("Chuột", "Trâu", "Hổ", "Mèo", "Rồng", "Rắn", "Ngựa", "Dê", "Khỉ", "Gà", "Chó", "Heo")
CON_EN = ("Rat", "Ox", "Tiger", "Cat (Rabbit)", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig")
THANG_DAI = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December")
THANG_EN = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")


# Chữ link về trang công cụ (SEO-1: đúng việc trang đó làm).
CHU_LINK = {
    "/than-so": ("Tính số chủ đạo của bạn", "Find your Life Path number"), "/tu-vi": ("Lập lá số Tử vi của bạn", "Get your Zi Wei chart"),
    "/bat-tu": ("Xem Bát tự của bạn", "Get your BaZi chart"), "/sinh-o-nuoc-ngoai": ("Tra giờ sinh ở nước ngoài", "Check a birth time abroad"),
    "/kinh-dich": ("Gieo quẻ Kinh Dịch", "Cast an I Ching hexagram"), "/tarot": ("Trải bài Tarot", "Draw a tarot spread"),
    "/ky-mon": ("Xem giờ và hướng hôm nay", "See today's hours and directions"), "/nhan-tuong": ("Xem tướng mặt của bạn", "Read your face"),
    "/chiem-tinh/cung-hoang-dao": ("Tra cung hoàng đạo theo ngày sinh", "Get your birth chart"),
    "/phong-thuy/huong-hop-tuoi": ("Tra hướng nhà hợp tuổi", "Find your best directions"), "/phong-thuy": ("Xem hướng nhà của bạn", "Find your best directions"),
    "/hop-doi": ("Xem hai người hợp nhau", "Check your compatibility"), "/lich-am": ("Xem lịch âm từng năm", "Open the lunar calendar"),
    "/xem-ngay-tot": ("Chọn ngày tốt theo tuổi", "Pick a date for your birth year"), "/xem-tuoi-lam-nha": ("Xem tuổi làm nhà của bạn", "Check your birth year"),
}


def _hop(ten: str) -> dict:
    return json.loads((HOP_DIR / f"{ten}.json").read_text(encoding="utf-8"))


def so(x: float | int, le: int = 0) -> tuple[str, str]:
    """(kiểu Việt, kiểu Anh): 311196 → ("311.196", "311,196"); 16.4 → ("16,4", "16.4"). Bỏ số 0 thừa ở phần lẻ."""
    en = f"{x:,.{le}f}"
    if le:
        en = en.rstrip("0").rstrip(".")
    return en.translate(str.maketrans(",.", ".,")), en


def pt(x: float, le: int = 1) -> tuple[str, str]:
    v, e = so(x, le)
    return f"{v}%", f"{e}%"


def _d(iso: str) -> tuple[str, str]:
    y, m, d = map(int, iso.split("-"))
    return f"{d}/{m}/{y}", f"{THANG_EN[m - 1]} {d}, {y}"


def _hai(x) -> tuple[str, str]:
    return x if isinstance(x, tuple) else (str(x), str(x))


def _kieu_dau(x):
    """Bài viết của site bỏ dấu kiểu "hoà, thuỷ"; tên hành trong engine ghi "Hỏa, Thủy"."""
    if isinstance(x, str):
        return x.replace("Thủy", "Thuỷ").replace("Hỏa", "Hoả")
    return {k: _kieu_dau(v) for k, v in x.items()} if isinstance(x, dict) else [_kieu_dau(v) for v in x] if isinstance(x, list) else x


def muc(ma: str, mang: str, *, hoi, cau, lon, dau, dong, cach, link, tu_khoa, ve=None, nam=None) -> dict:
    """`hoi`, `cau`, `cach` = (vi, en); `lon` = (con số, nhãn), mỗi phần (vi, en); `dau` = tiêu đề cột; `dong` = các hàng,
    mỗi ô là chuỗi chung hoặc (vi, en); `ve` = giá trị vẽ cột (một số mỗi hàng); `link` = (đường Việt, đường Anh hoặc None)."""
    o = {"ma": ma, "mang": mang, "tu_khoa": tu_khoa, "link": link[0], "link_en": link[1]}
    if nam:
        o["nam"] = nam
    if ve:
        assert len(ve) == len(dong), ma
        dinh = max(ve)
        o["ve"] = [max(5, round(20 * v / dinh) * 5) if v else 0 for v in ve]    # bề dài cột theo bậc 5 % (lớp CSS có sẵn)
    for i, nn in enumerate(("vi", "en")):
        o[nn] = {"hoi": hoi[i], "cau": cau[i], "so": _hai(lon[0])[i], "nhan": _hai(lon[1])[i],
                 "dau": [_hai(x)[i] for x in dau], "dong": [[_hai(x)[i] for x in h] for h in dong], "cach": cach[i],
                 "link": CHU_LINK[link[0]][i]}
        if nn == "vi":
            o[nn] = _kieu_dau(o[nn])
        assert all(len(h) == len(dau) for h in dong), ma
    return o


# ------------------------------------------------------------------ thần số
def _than_so() -> list[dict]:
    d, l = _hop("duong-doi-pho-bien"), _hop("tru-than-so")["hai_cach_lech"]
    tong = so(d["tong_ngay"])
    mau = (f"Đếm trên cả {tong[0]} ngày từ 1/1/1940 đến 31/12/2010. Đây là mẫu ngày sinh, không phải thống kê dân số.",
           f"Counted over all {tong[1]} days from Jan 1, 1940 to Dec 31, 2010. A sample of birth dates, not a population survey.")
    hang = sorted(d["bang"]["tung_phan"], key=lambda r: r["so"])
    th = {r["so"]: r["pt"] for r in d["bang"]["tong_het"]}
    hiem = min(hang, key=lambda r: r["pt"])
    p33, p2 = pt(hiem["pt"], 2), pt(th[2], 1)
    return [
        muc("so-chu-dao-pho-bien", "than_so",
            hoi=("Số chủ đạo nào hiếm nhất?", "Which Life Path number is the rarest?"),
            cau=(f"Tính trên mọi ngày sinh từ 1940 đến 2010, số chủ đạo {hiem['so']} hiếm nhất: chỉ {p33[0]} số ngày sinh khi rút gọn "
                 "từng phần ngày, tháng, năm.",
                 f"Across every birth date from 1940 to 2010, Life Path {hiem['so']} is the rarest: only {p33[1]} of dates when the "
                 "day, month and year are reduced separately."),
            lon=(p33, (f"số ngày sinh ra số {hiem['so']}", f"of birth dates give Life Path {hiem['so']}")),
            dau=[("Số chủ đạo", "Life Path"), ("Rút gọn từng phần", "Reduced separately"), ("Cộng hết chữ số", "All digits added")],
            dong=[[str(r["so"]), pt(r["pt"], 2), pt(th[r["so"]], 2)] for r in hang], ve=[r["pt"] for r in hang],
            cach=mau, link=("/than-so", "/en/numerology"),
            tu_khoa=["số chủ đạo", "đường đời", "số hiếm", "thần số học", "số 11", "số 22", "số 33", "life path", "rarest", "numerology"]),
        muc("hai-cach-tinh-lech", "than_so",
            hoi=("Hai cách tính số chủ đạo lệch nhau bao nhiêu phần trăm?", "How often do the two Life Path methods disagree?"),
            cau=(f"Có {pt(l['pt'])[0]} ngày sinh ra hai số chủ đạo khác nhau tuỳ cách cộng: cộng hết chữ số hay rút gọn từng phần.",
                 f"{pt(l['pt'])[1]} of birth dates give two different Life Path numbers, depending on whether you add every digit or "
                 "reduce the day, month and year separately."),
            lon=(pt(l["pt"]), ("ngày sinh ra hai số khác nhau", "of birth dates give two different numbers")),
            dau=[("Kết quả", "Result"), ("Số ngày sinh", "Birth dates"), ("Tỉ lệ", "Share")],
            dong=[[("Hai cách ra cùng số", "Both methods agree"), so(l["tong"] - l["so_ngay"]), pt(100 - l["pt"])],
                  [("Hai cách ra khác số", "The methods disagree"), so(l["so_ngay"]), pt(l["pt"])]],
            ve=[100 - l["pt"], l["pt"]], cach=(mau[0] + f" Ở cách cộng hết chữ số, số 2 chỉ chiếm {p2[0]}.",
                                                 mau[1] + f" When all digits are added, Life Path 2 covers only {p2[1]}."),
            link=("/than-so", "/en/numerology"),
            tu_khoa=["cách tính số chủ đạo", "hai cách tính", "ra hai kết quả", "33 hay 6", "how to calculate life path"]),
    ]


# ------------------------------------------------------------------ tử vi · bát tự
def _la_so() -> list[dict]:
    v, l, k, g = _hop("vo-chinh-dieu"), _hop("tu-vi-lech")["ngay"], _hop("than-vuong"), _hop("gio-mua-he")
    tong = so(v["tong"])
    mau = (f"Đếm trên {tong[0]} thời điểm sinh: mọi ngày từ 1940 đến 2010, mỗi ngày 12 canh giờ. Đây là mẫu thời điểm, không phải "
           "thống kê dân số.",
           f"Counted over {tong[1]} birth moments: every day from 1940 to 2010, 12 two-hour periods a day. A sample of birth moments, "
           "not a population survey.")
    kl = {r["ten"]: r for r in k["ket_luan"]}
    kh = k["khuyet_hanh"]
    co = [r for r in kh["so_hanh_vang"] if r["so"]]
    it_nhat = so(sum(r["so"] for r in co if r["vang"]) * 100 / k["tong"], 1)
    hanh = sorted(kh["tung_hanh"], key=lambda r: -r["so"])
    return [
        muc("vo-chinh-dieu", "tu_vi",
            hoi=("Bao nhiêu phần trăm người có mệnh Vô Chính Diệu?", "How common is an empty Life palace in Zi Wei Dou Shu?"),
            cau=(f"{pt(v['ti_le_vcd_pt'])[0]} lá số có cung Mệnh Vô Chính Diệu, tức khoảng 6 lá số thì có 1. Đây là thế khá thường gặp.",
                 f"An empty Life palace (no major star) appears in {pt(v['ti_le_vcd_pt'])[1]} of charts, about one in six. It is fairly common."),
            lon=(pt(v["ti_le_vcd_pt"]), ("lá số có cung Mệnh không chính tinh", "of charts have no major star in the Life palace")),
            dau=[("Cung Mệnh", "Life palace"), ("Số thời điểm sinh", "Birth moments"), ("Tỉ lệ", "Share")],
            dong=[[("Một chính tinh", "One major star"), so(v["mot_chinh_tinh"]), pt(v["ti_le_mot_pt"])],
                  [("Hai chính tinh", "Two major stars"), so(v["hai_chinh_tinh"]), pt(v["ti_le_hai_pt"])],
                  [("Không chính tinh (Vô Chính Diệu)", "No major star"), so(v["vo_chinh_dieu"]), pt(v["ti_le_vcd_pt"])]],
            ve=[v["ti_le_mot_pt"], v["ti_le_hai_pt"], v["ti_le_vcd_pt"]], cach=mau, link=("/tu-vi", "/en/zi-wei-dou-shu"),
            tu_khoa=["vô chính diệu", "cung mệnh", "chính tinh", "lá số tử vi", "empty life palace", "zi wei dou shu"]),
        muc("lich-viet-lich-trung", "tu_vi",
            hoi=("Lá số lập theo lịch Trung Quốc sai bao nhiêu ngày sinh?", "How often does a Chinese-calendar app shift a Vietnamese birth date?"),
            cau=(f"Từ 1976 đến 2025 có {so(l['khac_ngay_am'])[0]} ngày sinh ({pt(l['ti_le_khac_pt'])[0]}) rơi vào ngày âm khác nhau giữa lịch "
                 "Việt Nam và lịch Trung Quốc, vì hai nước lệch nhau một múi giờ.",
                 f"From 1976 to 2025, {so(l['khac_ngay_am'])[1]} birth dates ({pt(l['ti_le_khac_pt'])[1]}) fall on a different lunar day in the "
                 "Vietnamese and Chinese calendars, because the two countries sit one time zone apart."),
            lon=(so(l["khac_ngay_am"]), ("ngày sinh lệch ngày âm (1976–2025)", "birth dates with a different lunar day (1976–2025)")),
            dau=[("Mức lệch", "What changes"), ("Số ngày sinh", "Birth dates")],
            dong=[[("Khác ngày âm", "Different lunar day"), so(l["khac_ngay_am"])],
                  [("Khác cả tháng hoặc năm âm", "Different lunar month or year"), so(l["khac_thang_hoac_nam_am"])],
                  [("Khác năm âm (đổi con giáp)", "Different lunar year (the zodiac animal changes)"), so(l["khac_nam_am"])]],
            ve=[l["khac_ngay_am"], l["khac_thang_hoac_nam_am"], l["khac_nam_am"]],
            cach=(f"So từng ngày trong {so(l['tong'])[0]} ngày: lịch âm Việt Nam theo giờ UTC+7, lịch Trung Quốc theo UTC+8.",
                  f"Compared day by day over {so(l['tong'])[1]} days: Vietnamese lunar calendar at UTC+7, Chinese at UTC+8."),
            link=("/tu-vi", "/en/zi-wei-dou-shu"),
            tu_khoa=["lịch trung quốc", "lịch việt nam", "phần mềm tử vi", "lá số khác nhau", "ngày âm", "lunar calendar", "vietnamese"]),
        muc("than-vuong-nhuoc", "bat_tu",
            hoi=("Thân vượng và thân nhược, loại nào nhiều hơn?", "Strong or weak Day Master: which is more common?"),
            cau=(f"{pt(kl['nhược']['ti_le_pt'])[0]} lá số có thân nhược, thân vượng {pt(kl['vượng']['ti_le_pt'])[0]}, còn lại "
                 f"{pt(kl['trung hoà']['ti_le_pt'])[0]} là trung hoà.",
                 f"A weak Day Master appears in {pt(kl['nhược']['ti_le_pt'])[1]} of charts, a strong one in {pt(kl['vượng']['ti_le_pt'])[1]}, "
                 f"and {pt(kl['trung hoà']['ti_le_pt'])[1]} are balanced."),
            lon=(pt(kl["nhược"]["ti_le_pt"]), ("lá số thân nhược", "of charts have a weak Day Master")),
            dau=[("Sức của nhật chủ", "Day Master"), ("Số thời điểm sinh", "Birth moments"), ("Tỉ lệ", "Share")],
            dong=[[(f"Thân {t}" if t != "trung hoà" else "Trung hoà", kl[t]["ten_en"].capitalize()), so(kl[t]["so"]), pt(kl[t]["ti_le_pt"])]
                  for t in ("nhược", "vượng", "trung hoà")],
            ve=[kl[t]["ti_le_pt"] for t in ("nhược", "vượng", "trung hoà")],
            cach=(mau[0] + " Vượng khi hành của mình và hành sinh mình chiếm từ 55% điểm, nhược khi dưới hoặc bằng 45%.",
                  mau[1] + " Strong means your element plus the one that feeds it hold 55% of the points or more; weak means 45% or less."),
            link=("/bat-tu", "/en/bazi"),
            tu_khoa=["thân vượng", "thân nhược", "nhật chủ", "dụng thần", "bát tự", "tứ trụ", "day master", "bazi"]),
        muc("khuyet-hanh", "bat_tu",
            hoi=("Bao nhiêu người thiếu hành trong Bát tự?", "How many people are missing an element in their BaZi chart?"),
            cau=(f"{it_nhat[0]}% lá số thiếu ít nhất một hành trong tám chữ. Thiếu hành là chuyện rất thường, không phải điều đáng lo.",
                 f"{it_nhat[1]}% of charts are missing at least one element among the eight characters. It is very common and nothing to worry about."),
            lon=((it_nhat[0] + "%", it_nhat[1] + "%"), ("lá số thiếu ít nhất một hành", "of charts miss at least one element")),
            dau=[("Số hành vắng mặt", "Elements missing"), ("Số thời điểm sinh", "Birth moments"), ("Tỉ lệ", "Share")],
            dong=[[("Đủ năm hành", "None") if not r["vang"] else (f"Thiếu {r['vang']} hành", str(r["vang"])), so(r["so"]),
                   pt(r["ti_le_pt"]) if r["ti_le_pt"] else ("dưới 0,1%", "under 0.1%")] for r in co],
            ve=[r["ti_le_pt"] for r in co],
            cach=(mau[0] + " Đếm hành của tám chữ trên lá số, chưa kể hành ẩn bên trong địa chi.",
                  mau[1] + " Counts the elements of the eight visible characters, not the hidden stems inside the branches."),
            link=("/bat-tu", "/en/bazi"),
            tu_khoa=["thiếu hành", "khuyết hành", "mệnh thiếu", "ngũ hành", "bù hành", "bổ khuyết", "missing element", "five elements"]),
        muc("hanh-hay-vang", "bat_tu",
            hoi=("Trong Bát tự, hành nào hay bị thiếu nhất?", "Which element is most often missing in a BaZi chart?"),
            cau=(f"Hành {hanh[0]['hanh']} hay vắng nhất: {pt(hanh[0]['ti_le_pt'])[0]} lá số không có chữ nào thuộc {hanh[0]['hanh']}. "
                 f"Hành {hanh[-1]['hanh']} ít vắng nhất, {pt(hanh[-1]['ti_le_pt'])[0]}.",
                 f"{HANH_EN[hanh[0]['hanh']]} is missing most often: {pt(hanh[0]['ti_le_pt'])[1]} of charts have no "
                 f"{HANH_EN[hanh[0]['hanh']]} character. {HANH_EN[hanh[-1]['hanh']]} is missing least often, {pt(hanh[-1]['ti_le_pt'])[1]}."),
            lon=(pt(hanh[0]["ti_le_pt"]), (f"lá số vắng hành {hanh[0]['hanh']}", f"of charts have no {HANH_EN[hanh[0]['hanh']]}")),
            dau=[("Hành", "Element"), ("Số lá số vắng hành này", "Charts without it"), ("Tỉ lệ", "Share")],
            dong=[[(r["hanh"], HANH_EN[r["hanh"]]), so(r["so"]), pt(r["ti_le_pt"])] for r in hanh], ve=[r["ti_le_pt"] for r in hanh],
            cach=(mau[0] + " Đếm hành của tám chữ trên lá số, chưa kể hành ẩn bên trong địa chi.",
                  mau[1] + " Counts the elements of the eight visible characters, not the hidden stems inside the branches."),
            link=("/bat-tu", "/en/bazi"),
            tu_khoa=["thiếu hành", "khuyết kim", "khuyết mộc", "khuyết thuỷ", "khuyết hoả", "khuyết thổ", "ngũ hành", "missing element"]),
        muc("gio-mua-he-tru-gio", "bat_tu",
            hoi=("Quên trừ giờ mùa hè thì trụ giờ sai bao nhiêu?", "What happens to the hour pillar if you forget daylight saving time?"),
            cau=(f"Quên trừ 1 giờ mùa hè thì {pt(g['ti_le_doi_canh_pt'], 0)[0]} giờ sinh trong mùa hè bị xếp nhầm sang canh giờ khác, "
                 "vì mỗi canh dài 2 tiếng.",
                 f"Forget to subtract the daylight-saving hour and {pt(g['ti_le_doi_canh_pt'], 0)[1]} of summer birth times land in the wrong "
                 "two-hour period, because each period lasts two hours."),
            lon=(pt(g["ti_le_doi_canh_pt"], 0), ("giờ sinh mùa hè đổi trụ giờ", "of summer birth times change hour pillar")),
            dau=[("Giờ trên đồng hồ", "Clock time"), ("Giờ chuẩn", "Standard time"), ("Quên trừ", "Without the correction"), ("Trụ giờ đúng", "Correct pillar")],
            dong=[[x["dong_ho"], x["gio_chuan"], _tru2(x["tru_gio_neu_khong_tru"]), _tru2(x["tru_gio_dung"])] for x in g["vi_du"]],
            cach=("Ví dụ người sinh ngày 15/7/1990 ở nơi đang dùng giờ mùa hè. Mỗi canh giờ dài 120 phút, giờ mùa hè chạy sớm 60 phút.",
                  "Example: born July 15, 1990 where daylight saving time was in force. Each period lasts 120 minutes; clocks run 60 minutes ahead."),
            link=("/sinh-o-nuoc-ngoai", "/en/born-abroad"),
            tu_khoa=["giờ mùa hè", "sinh ở nước ngoài", "trụ giờ", "daylight saving", "hour pillar", "born abroad"]),
    ]


def _tru2(s: str) -> tuple[str, str]:
    t = json.loads((GOC / "engine/app/kb/data/ten_en.json").read_text(encoding="utf-8"))["can_chi"]
    c, h = s.split()
    return s, f"{t['can'][c]['en']} {t['chi'][h]['en'].split(' ')[0]}"


# ------------------------------------------------------------------ kinh dịch · tarot · kỳ môn · nhân tướng · chiêm tinh
def _mon_khac() -> list[dict]:
    h, t, k, n, c = _hop("hao-dong"), _hop("tarot-nguoc"), _hop("ky-mon"), _hop("luu-nien"), _hop("cung-giap-ranh")
    hd = {r["hao_dong"]: r for r in h["so_hao_dong"]}
    nhieu = max(h["so_hao_dong"], key=lambda r: r["so_cach"])
    ten_tb = {"mot_la": ("Một lá", "One card"), "ba_la_thoi_gian": ("Ba lá", "Three cards"), "nam_la": ("Năm lá", "Five cards"),
              "celtic": ("Celtic Cross (10 lá)", "Celtic Cross (10 cards)")}
    trai = [r for r in t["trai_bai"] if r["ma"] in ten_tb]
    ba = next(r for r in trai if r["ma"] == "ba_la_thoi_gian")
    nx, ng = t["nghieng_xuoi"], t["nghieng_nguoc"]
    vung = {"tai": ("Tai", "Ears"), "tran": ("Trán", "Forehead"), "long_may": ("Lông mày", "Eyebrows"), "mat": ("Mắt", "Eyes"),
            "mui_go_ma": ("Mũi, gò má", "Nose and cheekbones"), "nhan_trung_mieng": ("Nhân trung, miệng", "Philtrum and mouth"),
            "cam_ham": ("Cằm, hàm", "Chin and jaw"), "vong_12_chi": ("Vòng quanh khuôn mặt", "Around the face")}
    ngay = lambda m, d: (f"{d}/{m}", f"{THANG_EN[m - 1]} {d}")  # noqa: E731
    cung = []
    for x in c["cung"]:
        ds = sorted(x["ngay_vao"], key=lambda r: -r["so_nam"])
        gan = " · ".join(f"{ngay(r['thang'], r['ngay'])[0]} ({r['so_nam']} năm)" for r in ds)
        gan_en = " · ".join(f"{ngay(r['thang'], r['ngay'])[1]} ({r['so_nam']} yrs)" for r in ds)
        cung.append([(x["ten"], x["ten_en"]), (gan, gan_en)])
    nhieu_ngay = sum(len(x["ngay_vao"]) > 1 for x in c["cung"])
    return [
        muc("so-hao-dong", "kinh_dich",
            hoi=("Gieo quẻ thường ra mấy hào động?", "How many changing lines does an I Ching cast usually have?"),
            cau=(f"Gieo 3 đồng xu, hay gặp nhất là {nhieu['hao_dong']} hào động ({pt(nhieu['ti_le_pt'])[0]}). Quẻ không hào động nào chiếm "
                 f"{pt(hd[0]['ti_le_pt'])[0]}, từ 3 hào động trở lên chiếm {pt(h['ti_le_tu_3_pt'])[0]}.",
                 f"With three coins, {nhieu['hao_dong']} changing line is the most likely result ({pt(nhieu['ti_le_pt'])[1]}). "
                 f"{pt(hd[0]['ti_le_pt'])[1]} of casts have none, and {pt(h['ti_le_tu_3_pt'])[1]} have three or more."),
            lon=(pt(nhieu["ti_le_pt"]), (f"lần gieo có đúng {nhieu['hao_dong']} hào động", f"of casts have exactly {nhieu['hao_dong']} changing line")),
            dau=[("Số hào động", "Changing lines"), ("Tỉ lệ", "Share")],
            dong=[[str(r["hao_dong"]), pt(r["ti_le_pt"]) if r["ti_le_pt"] >= 0.1 else ("dưới 0,1%", "under 0.1%")] for r in h["so_hao_dong"]],
            ve=[r["ti_le_pt"] for r in h["so_hao_dong"]],
            cach=(f"Mỗi hào có 1/4 khả năng động khi gieo 3 đồng xu; đếm đủ {so(h['tong_cach'])[0]} trường hợp của sáu hào.",
                  f"Each line has a 1 in 4 chance of changing with three coins; all {so(h['tong_cach'])[1]} combinations of six lines counted."),
            link=("/kinh-dich", "/en/i-ching"),
            tu_khoa=["hào động", "gieo quẻ", "3 đồng xu", "quẻ biến", "kinh dịch", "changing lines", "i ching", "three coins"]),
        muc("la-nguoc-trai-bai", "tarot",
            hoi=("Trải bài Tarot có lá ngược là chuyện thường không?", "How likely are reversed cards in a tarot spread?"),
            cau=(f"Trải ba lá thì {pt(ba['it_nhat_mot_nguoc_pt'])[0]} số lần có ít nhất một lá ngược, khi mỗi lá có một nửa khả năng ngược. "
                 "Gặp lá ngược là chuyện bình thường.",
                 f"In a three-card spread, {pt(ba['it_nhat_mot_nguoc_pt'])[1]} of draws include at least one reversed card when each card has an "
                 "even chance of being reversed. It is normal."),
            lon=(pt(ba["it_nhat_mot_nguoc_pt"]), ("lần trải ba lá có lá ngược", "of three-card spreads include a reversal")),
            dau=[("Trải bài", "Spread"), ("Có ít nhất một lá ngược", "At least one reversed"), ("Số lá ngược trung bình", "Average reversed")],
            dong=[[ten_tb[r["ma"]], pt(r["it_nhat_mot_nguoc_pt"]), so(r["ky_vong_so_nguoc"], 1)] for r in trai],
            ve=[r["it_nhat_mot_nguoc_pt"] for r in trai],
            cach=("Xác suất khi bộ bài được xáo để mỗi lá có 50% khả năng ngược.", "Probability when the deck is shuffled so each card has a 50% chance of being reversed."),
            link=("/tarot", "/en/tarot"), tu_khoa=["lá ngược", "trải bài", "tarot", "ba lá", "reversed", "tarot spread"]),
        muc("tarot-co-khong", "tarot",
            hoi=("Trong 78 lá Tarot, bao nhiêu lá nghiêng về “có”?", "How many tarot cards lean “yes”?"),
            cau=(f"Khi xuôi, {nx['tien']}/78 lá nghiêng về “có”, {nx['dieu_kien']} lá có điều kiện và {nx['cho']} lá nên chờ. Khi ngược chỉ còn "
                 f"{ng['tien']} lá nghiêng về “có”.",
                 f"Upright, {nx['tien']} of 78 cards lean yes, {nx['dieu_kien']} say yes with conditions and {nx['cho']} say wait. Reversed, only "
                 f"{ng['tien']} still lean yes."),
            lon=(f"{nx['tien']}/78", ("lá xuôi nghiêng về “có”", "upright cards lean yes")),
            dau=[("Câu trả lời", "Answer"), ("Khi xuôi", "Upright"), ("Khi ngược", "Reversed")],
            dong=[[("Nghiêng về có", "Leans yes"), str(nx["tien"]), str(ng["tien"])], [("Có, kèm điều kiện", "Yes, with conditions"), str(nx["dieu_kien"]), str(ng["dieu_kien"])],
                  [("Chưa nên vội", "Wait"), str(nx["cho"]), str(ng["cho"])]], ve=[nx["tien"], nx["dieu_kien"], nx["cho"]],
            cach=("Theo cách đọc có / không của Hiểu Bản Thân, dựa trên nghĩa xuôi và ngược trong sách Waite (1910).",
                  "Based on Hieuban's yes-or-no reading of the upright and reversed meanings in Waite (1910)."),
            link=("/tarot", "/en/tarot"), tu_khoa=["tarot có hay không", "yes no", "78 lá", "tarot", "yes or no"]),
        muc("ky-mon-gio-thuan", "ky_mon", nam=k["nam"],
            hoi=(f"Năm {k['nam']} có bao nhiêu khung giờ thuận theo Kỳ Môn?", f"How many favorable hours does Qi Men give in {k['nam']}?"),
            cau=(f"Năm {k['nam']}, {pt(k['ti_le_thuan_pt'])[0]} khung giờ có ít nhất một hướng thuận theo Kỳ Môn Độn Giáp, trung bình "
                 f"{so(k['huong_thuan_tb'], 1)[0]} hướng mỗi khung.",
                 f"In {k['nam']}, {pt(k['ti_le_thuan_pt'])[1]} of Qi Men time slots have at least one favorable direction, averaging "
                 f"{so(k['huong_thuan_tb'], 1)[1]} directions each."),
            lon=(pt(k["ti_le_thuan_pt"]), (f"khung giờ năm {k['nam']} có hướng thuận", f"of time slots in {k['nam']} have a favorable direction")),
            dau=[("Khung giờ", "Time slots"), ("Số khung", "Count"), ("Tỉ lệ", "Share")],
            dong=[[("Có hướng thuận", "With a favorable direction"), so(k["khung_thuan"]), pt(k["ti_le_thuan_pt"])],
                  [("Nên giữ nhịp", "Better to hold steady"), so(k["khung_giu_nhip"]), pt(k["ti_le_giu_nhip_pt"])]],
            ve=[k["ti_le_thuan_pt"], k["ti_le_giu_nhip_pt"]],
            cach=(f"Lập bàn cho cả {so(k['so_khung'])[0]} khung giờ trong năm, giờ Việt Nam. Đây là phép xem truyền thống, dùng để tham khảo.",
                  f"A chart was cast for all {so(k['so_khung'])[1]} time slots of the year, Vietnam time. A traditional method, for reference."),
            link=("/ky-mon", "/en/qi-men"), tu_khoa=["kỳ môn", "độn giáp", "giờ tốt", "hướng xuất hành", "qi men"]),
        muc("luu-nien-tren-mat", "nhan_tuong",
            hoi=("Mỗi độ tuổi xem ở chỗ nào trên khuôn mặt?", "Which part of the face matches each age in Chinese face reading?"),
            cau=("Theo sách tướng cổ, 100 tuổi ứng với 100 vị trí trên mặt: 1–14 tuổi ở tai, 15–30 ở trán, 35–40 ở mắt, 41–50 ở mũi và gò má.",
                 "In classical Chinese face reading, 100 ages map to 100 points on the face: ages 1–14 on the ears, 15–30 on the forehead, 35–40 at "
                 "the eyes, 41–50 on the nose and cheekbones."),
            lon=(str(n["so_vi_tri"]), ("vị trí trên mặt, mỗi tuổi một chỗ", "points on the face, one for each age")),
            dau=[("Vùng trên mặt", "Area"), ("Tuổi mụ", "Age (East Asian count)"), ("Số năm", "Years")],
            dong=[[vung[r["ma"]], f"{r['tu']}–{r['den']}", str(r["so_tuoi"])] for r in n["vung"]], ve=[r["so_tuoi"] for r in n["vung"]],
            cach=("Theo bài ca lưu niên trong Thần Tướng Toàn Biên. Tính theo tuổi mụ; nam xét bên trái trước, nữ xét bên phải trước.",
                  "From the yearly-fortune verse in Shen Xiang Quan Bian. Ages use the East Asian count; men start from the left side, women from the right."),
            link=("/nhan-tuong", "/en/face-reading"), tu_khoa=["tướng mặt", "nhân tướng", "xem tướng theo tuổi", "lưu niên", "face reading", "age"]),
        muc("ngay-vao-cung-hoang-dao", "chiem_tinh",
            hoi=("Ngày bắt đầu 12 cung hoàng đạo có đổi theo năm không?", "Do zodiac sign dates change from year to year?"),
            cau=(f"Có. Từ 1976 đến 2035, cả {nhieu_ngay}/12 cung hoàng đạo có năm bắt đầu sớm hoặc muộn hơn một ngày. Sinh sát ngày giao cung "
                 "thì phải tra đúng năm và giờ sinh.",
                 f"Yes. Between 1976 and 2035, {nhieu_ngay} of the 12 signs start a day earlier or later in some years. If you were born near a "
                 "cusp, check your exact year and time."),
            lon=(f"{nhieu_ngay}/12", ("cung có ngày bắt đầu xê dịch theo năm", "signs whose start date moves between years")),
            dau=[("Cung", "Sign"), ("Ngày bắt đầu (số năm gặp, 1976–2035)", "Start date (number of years, 1976–2035)")], dong=cung,
            cach=("Tính thời điểm Mặt Trời vào từng cung cho 60 năm, theo giờ Việt Nam.",
                  "The moment the Sun enters each sign, computed for 60 years, in Vietnam time (UTC+7)."),
            link=("/chiem-tinh/cung-hoang-dao", "/en/astrology"),
            tu_khoa=["cung hoàng đạo", "ngày giáp ranh", "giao cung", "sinh ngày nào cung gì", "chiêm tinh", "zodiac dates", "cusp"]),
    ]


# ------------------------------------------------------------------ phong thuỷ · hợp đôi · lịch
def _phong_thuy() -> list[dict]:
    from app.calc import phongthuy as p
    tu, den = 1960, 2005
    n = den - tu + 1
    dem = {h: {g: sum(p.du_nien(p.menh_quai(y, g)["quai"], h)["cat"] for y in range(tu, den + 1)) for g in ("nam", "nu")} for h in HUONG}
    dong_nhom = {g: sum(p.nhom(p.menh_quai(y, g)["quai"]) == "Đông tứ mệnh" for y in range(tu, den + 1)) for g in ("nam", "nu")}
    cung = {h: (pt(100 * dem[h]["nam"] / n, 0), pt(100 * dem[h]["nu"] / n, 0)) for h in HUONG}
    cap = sum(p.nhom(p.menh_quai(a, "nam")["quai"]) == p.nhom(p.menh_quai(b, "nu")["quai"])
              for a in range(tu, den + 1) for b in range(tu, den + 1))
    ti_le = pt(100 * cap / n ** 2)
    cach = (f"Tính cung phi cho từng năm sinh {tu}–{den}, nam và nữ. Người sinh trước Lập xuân (khoảng 4/2) thuộc năm trước.",
            f"Life Kua computed for every birth year {tu}–{den}, men and women. People born before Start of Spring (around Feb 4) count as the previous year.")
    return [
        muc("huong-hop-bao-nhieu-nguoi", "phong_thuy",
            hoi=("Hướng nhà nào hợp với nhiều tuổi nhất?", "Which house direction suits the most birth years?"),
            cau=(f"Không hướng nào hợp với mọi người. Trong các năm sinh {tu}–{den}, hướng Tây hợp {cung['Tây'][0][0]} số tuổi nam và "
                 f"{cung['Tây'][1][0]} số tuổi nữ; hướng Nam hợp {cung['Nam'][0][0]} và {cung['Nam'][1][0]}.",
                 f"No direction suits everyone. For birth years {tu}–{den}, West suits {cung['Tây'][0][1]} of men and {cung['Tây'][1][1]} of women; "
                 f"South suits {cung['Nam'][0][1]} and {cung['Nam'][1][1]}."),
            lon=("4/8", ("hướng hợp với mỗi người", "directions suit any one person")),
            dau=[("Hướng", "Direction"), ("Tuổi nam hợp", "Men it suits"), ("Tuổi nữ hợp", "Women it suits")],
            dong=[[(h, HUONG_EN[h]), cung[h][0], cung[h][1]] for h in HUONG], ve=[dem[h]["nam"] for h in HUONG], cach=cach,
            link=("/phong-thuy/huong-hop-tuoi", "/en/feng-shui"),
            tu_khoa=["hướng nhà", "hướng hợp tuổi", "hướng tây", "hướng nam", "hướng đông nam", "bát trạch", "cung phi", "feng shui", "kua", "house direction"]),
        muc("vo-chong-khac-menh", "phong_thuy",
            hoi=("Bao nhiêu cặp vợ chồng cùng nhóm hướng nhà?", "How many couples share the same feng shui direction group?"),
            cau=(f"Ghép ngẫu nhiên nam và nữ sinh {tu}–{den}, {ti_le[0]} số cặp cùng nhóm Đông hoặc Tây tứ mệnh. Khoảng một nửa số cặp khác nhóm, "
                 "nên khác nhóm là chuyện thường và có cách dung hoà.",
                 f"Pair men and women born {tu}–{den} at random and {ti_le[1]} share the East or West group. About half do not, so a mismatch is normal "
                 "and can be worked around."),
            lon=(ti_le, ("cặp nam nữ cùng nhóm hướng", "of couples share the same group")),
            dau=[("Nhóm", "Group"), ("Năm sinh nam", "Birth years, men"), ("Năm sinh nữ", "Birth years, women")],
            dong=[[("Đông tứ mệnh", "East group"), *(str(dong_nhom[g]) for g in ("nam", "nu"))],
                  [("Tây tứ mệnh", "West group"), *(str(n - dong_nhom[g]) for g in ("nam", "nu"))]], cach=cach,
            link=("/phong-thuy", "/en/feng-shui"),
            tu_khoa=["vợ chồng khác mệnh", "đông tứ mệnh", "tây tứ mệnh", "hướng nhà vợ chồng", "couple", "east group", "west group"]),
    ]


def _hop_doi() -> list[dict]:
    from app.calc import tuoi_dan_gian as t
    ten = {"tam_hop": ("Tam hợp", "Three Harmony"), "luc_hop": ("Lục hợp", "Six Harmony"), "trung": ("Cùng con giáp", "Same animal"),
           "xung": ("Lục xung (đối nhau)", "Clash (opposite)"), "hai": ("Lục hại", "Harm"), "hinh": ("Hình", "Punishment"),
           None: ("Không hợp, không xung", "Neutral")}
    dem = dict.fromkeys(ten, 0)
    for a in t.CHI:
        for b in t.CHI:
            dem[t.quan_he_chi(a, b)] += 1
    assert sum(dem.values()) == 144
    hop = pt(100 * (dem["tam_hop"] + dem["luc_hop"]) / 144, 0)
    xung = pt(100 * dem["xung"] / 144, 0)
    ds = sorted(ten, key=lambda k: -dem[k])
    doi = [(CON[i], CON_EN[i], CON[i + 6], CON_EN[i + 6]) for i in range(6)]
    ba = [[(" · ".join(CON[(i + 4 * j) % 12] for j in range(3)), " · ".join(CON_EN[(i + 4 * j) % 12] for j in range(3)))] for i in range(4)]
    return [
        muc("con-giap-hop-xung", "hop_doi",
            hoi=("Hai người bất kỳ thì bao nhiêu phần trăm hợp tuổi?", "What are the odds that two people have compatible zodiac animals?"),
            cau=(f"Ghép hai con giáp bất kỳ, {hop[0]} là tam hợp hoặc lục hợp, chỉ {xung[0]} là xung nhau.",
                 f"Pick any two zodiac animals: {hop[1]} are in harmony and only {xung[1]} directly clash."),
            lon=(hop, ("cặp con giáp hợp nhau", "of animal pairs are in harmony")),
            dau=[("Quan hệ hai con giáp", "Relation"), ("Số cặp trên 144", "Pairs out of 144"), ("Tỉ lệ", "Share")],
            dong=[[ten[k], str(dem[k]), pt(100 * dem[k] / 144)] for k in ds], ve=[dem[k] for k in ds],
            cach=("Xét đủ 12 × 12 cặp con giáp. Hợp tuổi chỉ là một lớp tham khảo, không quyết định hai người có bền hay không.",
                  "All 12 × 12 animal pairs. Zodiac matching is one layer to consider; it does not decide whether a couple lasts."),
            link=("/hop-doi", "/en/compatibility"),
            tu_khoa=["hợp tuổi", "tam hợp", "lục hợp", "xung tuổi", "con giáp", "tứ hành xung", "zodiac compatibility", "chinese zodiac"]),
        muc("bang-tam-hop", "hop_doi",
            hoi=("Bốn nhóm tam hợp gồm những con giáp nào?", "Which zodiac animals form the four harmony groups?"),
            cau=("12 con giáp chia thành 4 nhóm tam hợp: " + "; ".join(x[0][0].replace(" · ", "–") for x in ba) + ".",
                 "The 12 animals form four harmony groups: " + "; ".join(x[0][1].replace(" · ", "–") for x in ba) + "."),
            lon=("4", ("nhóm tam hợp, mỗi nhóm 3 con giáp", "harmony groups of three animals")),
            dau=[("Nhóm tam hợp", "Harmony group")], dong=ba,
            cach=("Cặp xung nhau: " + ", ".join(f"{a}–{c}" for a, _, c, _ in doi) + ".", "Clashing pairs: " + ", ".join(f"{b}–{d}" for _, b, _, d in doi) + "."),
            link=("/hop-doi", "/en/compatibility"), tu_khoa=["tam hợp", "tứ hành xung", "con giáp hợp nhau", "tuổi hợp", "zodiac compatibility"]),
    ]


def _lich() -> list[dict]:
    from app.luangiai import hoang_lich as H, tuoi_dan_gian as L
    ra = []
    nam = range(NAM_LICH[0], NAM_LICH[0] + 10)
    dong = []
    for y in nam:
        c, ch = lunar.can_chi_nam(y)
        nh = lunar.thang_nhuan(y, VN)
        i = ("Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi").index(ch)
        dong.append([str(y), (f"{c} {ch} ({CON[i]})", f"{CON_EN[i]}"), _d(_tet(y, VN)), (f"tháng {nh}" if nh else "không", f"month {nh}" if nh else "none")])
    nhuan = [str(y) for y in nam if lunar.thang_nhuan(y, VN)]
    ra.append(muc("tet-10-nam", "xem_ngay",
        hoi=("Tết Nguyên đán 10 năm tới rơi vào ngày nào?", "When is Tet (Vietnamese New Year) over the next 10 years?"),
        cau=(f"Tết Nguyên đán {nam[0]} rơi vào {dong[0][2][0]}, {nam[1]} vào {dong[1][2][0]}, {nam[2]} vào {dong[2][2][0]}. Các năm có tháng nhuận: {', '.join(nhuan)}.",
             f"Tet {nam[0]} falls on {dong[0][2][1]}, {nam[1]} on {dong[1][2][1]}, {nam[2]} on {dong[2][2][1]}. Leap-month years: {', '.join(nhuan)}."),
        lon=(dong[0][2], (f"mùng 1 Tết {nam[0]}", f"is Tet {nam[0]}")),
        dau=[("Năm", "Year"), ("Năm âm lịch", "Zodiac animal"), ("Mùng 1 Tết", "Tet"), ("Tháng nhuận", "Leap month")], dong=dong,
        cach=("Theo âm lịch Việt Nam, múi giờ UTC+7.", "Vietnamese lunar calendar, UTC+7."), link=("/lich-am", "/en/lunar-calendar"),
        tu_khoa=["tết", "tết nguyên đán", "năm nhuận", "tháng nhuận", "lịch âm", "mùng 1", "tet", "lunar new year", "vietnamese new year"]))
    t = _hop("tet-lech")
    ra.append(muc("tet-viet-tet-trung", "xem_ngay",
        hoi=("Tết Việt Nam và Tết Trung Quốc có khi nào khác ngày?", "Do Vietnamese Tet and Chinese New Year ever fall on different days?"),
        cau=(f"Có, nhưng hiếm: từ 1968 đến 2100 chỉ {t['so_nam_lech']} năm Tết Việt Nam khác ngày Tết Trung Quốc. Lần tới là năm "
             f"{next(r['nam'] for r in t['nam_lech'] if r['nam'] >= NAM_LICH[0])}.",
             f"Yes, but rarely: only {t['so_nam_lech']} times between 1968 and 2100. The next one is {next(r['nam'] for r in t['nam_lech'] if r['nam'] >= NAM_LICH[0])}."),
        lon=((f"{t['so_nam_lech']} năm", f"{t['so_nam_lech']} years"), ("Tết hai nước khác ngày (1968–2100)", "with different dates (1968–2100)")),
        dau=[("Năm", "Year"), ("Tết Việt Nam", "Vietnam"), ("Tết Trung Quốc", "China"), ("Lệch", "Gap")],
        dong=[[str(r["nam"]), _d(r["tet_viet_nam"]), _d(r["tet_trung_quoc"]), (f"{r['lech_ngay']} ngày", f"{r['lech_ngay']} day" + ("s" if r["lech_ngay"] > 1 else ""))]
              for r in t["nam_lech"]],
        cach=("Lịch âm Việt Nam theo UTC+7, Trung Quốc theo UTC+8. Miền Nam trước 13/6/1975 dùng UTC+8.",
              "Vietnam uses UTC+7, China UTC+8. South Vietnam used UTC+8 until June 13, 1975."), link=("/lich-am", "/en/lunar-calendar"),
        tu_khoa=["tết việt nam", "tết trung quốc", "khác ngày", "1985", "lịch âm", "chinese new year", "tet", "different dates"]))
    for y in NAM_LICH:
        dem = H.dem_viec_thang(y, 1, 12)
        ngay = {ma: [next(r["so_ngay"] for r in dem if r["thang"] == m and r["ma"] == ma) for m in range(1, 13)] for ma in ("cuoi_hoi", "khai_truong", "nhap_trach")}
        cuoi = ngay["cuoi_hoi"]
        nhieu = [m + 1 for m, v in enumerate(cuoi) if v == max(cuoi)]
        ra.append(muc(f"ngay-tot-{y}", "xem_ngay", nam=y,
            hoi=(f"Năm {y} tháng nào nhiều ngày tốt để cưới, khai trương, nhập trạch?", f"Which months of {y} have the most auspicious days for weddings, openings and moving in?"),
            cau=(f"Năm {y} có {sum(cuoi)} ngày sách lịch ghi hợp cưới hỏi, nhiều nhất là tháng {', '.join(map(str, nhieu))} dương lịch ({max(cuoi)} ngày).",
                 f"In {y} the traditional almanac lists {sum(cuoi)} days suited to weddings, most of them in {', '.join(THANG_DAI[m - 1] for m in nhieu)} ({max(cuoi)} days)."),
            lon=(str(sum(cuoi)), (f"ngày hợp cưới hỏi trong năm {y}", f"wedding-friendly days in {y}")),
            dau=[("Tháng (dương lịch)", "Month"), ("Cưới hỏi", "Weddings"), ("Khai trương", "Openings"), ("Nhập trạch", "Moving in")],
            dong=[[(f"Tháng {m}", THANG_EN[m - 1]), *(str(ngay[k][m - 1]) for k in ngay)] for m in range(1, 13)], ve=cuoi,
            cach=("Đếm ngày theo sách lịch cổ, chưa xét tuổi của từng người. Ngày hợp riêng bạn cần xem kèm năm sinh.",
                  "Counted from the traditional almanac, before checking anyone's birth year. Your own best days also depend on your birth year."),
            link=("/xem-ngay-tot", "/en/auspicious-dates"),
            tu_khoa=["ngày tốt", "cưới hỏi", "ngày cưới", "khai trương", "nhập trạch", str(y), "auspicious dates", "wedding dates"]))
        th = _thang_am(y, VN)
        am = lambda r: ((f"Tháng {TEN_THANG[r['t'] - 1]}" + (" (nhuận)" if r["nhuan"] else "")), f"Month {r['t']}" + (" (leap)" if r["nhuan"] else ""))  # noqa: E731
        c, ch = lunar.can_chi_nam(y)
        ra.append(muc(f"thang-am-{y}", "xem_ngay", nam=y,
            hoi=(f"12 tháng âm lịch năm {y} rơi vào ngày dương nào?", f"What are the Vietnamese lunar months of {y} in the Western calendar?"),
            cau=(f"Năm âm lịch {y} ({c} {ch}) bắt đầu ngày {_d(th[0]['tu'])[0]} và kết thúc ngày {_d(th[-1]['den'])[0]}. Sinh trước {_d(th[0]['tu'])[0]} vẫn thuộc năm âm {y - 1}.",
                 f"Vietnamese lunar year {y} runs from {_d(th[0]['tu'])[1]} to {_d(th[-1]['den'])[1]}. Births before {_d(th[0]['tu'])[1]} belong to lunar year {y - 1}."),
            lon=(str(len(th)), (f"tháng âm lịch trong năm {y}", f"lunar months in {y}")),
            dau=[("Tháng âm lịch", "Lunar month"), ("Bắt đầu", "Starts"), ("Kết thúc", "Ends")], dong=[[am(r), _d(r["tu"]), _d(r["den"])] for r in th],
            cach=("Theo âm lịch Việt Nam, múi giờ UTC+7. Lịch Trung Quốc có khi lệch 1 ngày.",
                  "Vietnamese lunar calendar, UTC+7. The Chinese calendar can differ by a day in some months."),
            link=("/lich-am", "/en/lunar-calendar"),
            tu_khoa=["tháng âm lịch", "12 tháng", "lịch âm", "sinh con năm", "tháng sinh", "đổi lịch", str(y), "lunar months", "lunar calendar"]))
        d = L.lam_nha_nam(y)["ds"]
        thuan = [r for r in d if r["thuan"]]
        ra.append(muc(f"tuoi-lam-nha-{y}", "xem_ngay", nam=y,
            hoi=(f"Năm {y} tuổi nào làm nhà được?", f"Which birth years can build a house in {y}, by Vietnamese custom?"),
            cau=(f"Năm {y}, trong {len(d)} tuổi sinh từ 1960 đến 2005 chỉ {len(thuan)} tuổi không phạm Kim lâu, Hoang ốc hay Tam tai: "
                 + ", ".join(str(r["nam_sinh"]) for r in thuan) + ". Tuổi khác thường lùi năm hoặc mượn tuổi.",
                 f"In {y}, only {len(thuan)} of the {len(d)} birth years from 1960 to 2005 avoid all three customary taboos for building: "
                 + ", ".join(str(r["nam_sinh"]) for r in thuan) + ". Others usually wait a year or borrow a relative's age."),
            lon=(f"{len(thuan)}/{len(d)}", ("tuổi không phạm điều kiêng nào", "birth years avoid every taboo")),
            dau=[("Năm sinh", "Birth year"), ("Tuổi", "Zodiac year"), ("Tuổi mụ", "Age (East Asian count)")],
            dong=[[str(r["nam_sinh"]), (r["can_chi"], _tru2(r["can_chi"])[1]), str(r["tuoi_mu"])] for r in thuan],
            cach=("Xét Kim lâu, Hoang ốc và Tam tai theo tuổi mụ. Đây là tập quán dân gian, không phải điều cấm.",
                  "Checks Kim Lau, Hoang Oc and Tam Tai by East Asian age. A folk custom, not a rule."),
            link=("/xem-tuoi-lam-nha", "/en/vietnamese-customs/house-building-age"),
            tu_khoa=["tuổi làm nhà", "kim lâu", "hoang ốc", "tam tai", "xây nhà", "mượn tuổi", str(y), "build a house"]))
    return ra


# ------------------------------------------------------------------ dữ kiện từng năm (CMS-14: soạn bản cập nhật của bài có năm)
KHOANG_NAM = (2024, 2037)
TEN_THANG = ("Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười Một", "Chạp")


def _thang_am(nam: int, tz: float) -> list[dict]:
    """12–13 tháng âm của năm: ngày dương bắt đầu, kết thúc."""
    import datetime as dt
    nh = lunar.thang_nhuan(nam, tz)
    ma = [(t, k) for t in range(1, 13) for k in ((0, 1) if t == nh else (0,))]
    dau = [dt.date(*reversed(lunar.lunar_to_solar(1, t, nam, k, tz))) for t, k in ma] + [dt.date.fromisoformat(_tet(nam + 1, tz))]
    return [{"t": t, "nhuan": bool(k), "tu": dau[i].isoformat(), "den": (dau[i + 1] - dt.timedelta(days=1)).isoformat()} for i, (t, k) in enumerate(ma)]


def nam_du_kien() -> dict:
    from app.calc import can_chi as cc, tuoi_dan_gian as t
    ds = []
    for y in range(KHOANG_NAM[0], KHOANG_NAM[1] + 1):
        c, ch = lunar.can_chi_nam(y)
        i, na = t.CHI.index(ch), cc.nap_am(c, ch)
        ds.append(_kieu_dau({"nam": y, "can": c, "chi": ch, "con": CON[i], "con_en": CON_EN[i].split(" ")[0], "hanh_can_en": HANH_EN[t.HANH_CAN[c]],
            "nap_am": na["ten"], "hanh": na["hanh"], "nhuan": lunar.thang_nhuan(y, VN) or 0, "tet": _tet(y, VN), "thang": _thang_am(y, VN),
            "hop": [x for x in t.CHI if t.quan_he_chi(x, ch) in ("tam_hop", "luc_hop")], "xung": t.CHI[(i + 6) % 12],
            "tam_tai": [x for x in t.CHI if t.pham_tam_tai(x, ch)]}))
    return {"_ghi_chu": "CMS-14 — dựng bằng `python -m scripts.so_lieu_blog`. KHÔNG sửa tay.", "nam": ds}


def kho() -> dict:
    ds = [*_than_so(), *_la_so(), *_mon_khac(), *_phong_thuy(), *_hop_doi(), *_lich()]
    assert len({m["ma"] for m in ds}) == len(ds)
    return {"_ghi_chu": "CMS-13 — dựng bằng `python -m scripts.so_lieu_blog` (engine). KHÔNG sửa tay: số do engine tính, test bắt lệch.",
            "muc": ds}


def dung() -> str:
    return json.dumps(kho(), ensure_ascii=False, indent=1) + "\n"


def dung_nam() -> str:
    d = nam_du_kien()
    return "{\n" + f' "_ghi_chu": {json.dumps(d["_ghi_chu"], ensure_ascii=False)},\n "nam": [\n' + ",\n".join(
        "  " + json.dumps(x, ensure_ascii=False) for x in d["nam"]) + "\n ]\n}\n"


def main() -> int:
    TEP.parent.mkdir(parents=True, exist_ok=True)
    TEP.write_text(dung(), encoding="utf-8")
    TEP_NAM.write_text(dung_nam(), encoding="utf-8")
    print("ghi", TEP.relative_to(GOC), len(kho()["muc"]), "mục")
    return 0


if __name__ == "__main__":
    sys.exit(main())
