# -*- coding: utf-8 -*-
"""90N (2026-12-26) — thẻ "90 ngày tới" đầu /thoi-gian-toi: Tử vi · Bát tự · Chiêm tinh trên cùng một trục ngày.

RULES chỉ GHÉP điều đã tính (một bộ tính), không chấm mức mới:
- Tử vi: tháng âm (`thoi_gian_toi._tv_thang`); Bát tự: tháng theo tiết (`_bt_thang`) — mỗi đoạn giữ đúng mức đã chấm, chỉ
  cắt ở hai đầu 90 ngày.
- Chiêm tinh: ngày hành tinh chậm chạm ĐÚNG bản đồ gốc (`calc.chiem_tinh_du_bao.cham_dinh`) + lời của Báo cáo chiêm tinh.
  Chiêm tinh không có mức nên KHÔNG gộp vào mức hai lá số (CD-1); mốc rơi trong đoạn nào thì ghi kèm đoạn ấy.
- "Đáng để ý" = đoạn ≥ 5 ngày mà MỌI ngày hai lá số cùng Thuận lợi, cùng Cần lưu ý, hoặc trái hẳn nhau (nói rõ, không chọn bên).
  Không có quãng cùng thuận (cùng chậm) thì nêu MỘT quãng dài nhất mà một lá thuận (cần lưu ý), lá kia cân bằng.
Không biết giờ sinh → không đọc hai lá số theo giờ tạm. Dưới 16 tuổi → không có chiêm tinh. Không lưu, không LLM, không điểm số."""
from __future__ import annotations

import datetime as dt

from app import config
from app.kb import nap
from app.kb.loi import L
from app.luangiai import chiem_tinh_du_bao as db
from app.luangiai import doi_song_chung as dsc
from app.luangiai import doi_song_khuon as kh
from app.luangiai import hoan_canh as hc
from app.luangiai import loi_cao_tuoi
from app.luangiai import thoi_gian_toi as T

SO_NGAY = 90
DOAN_TOI_THIEU = 5
_HUONG = {"thuan_nhip": "em", "co_xat_truong_thanh": "cang", "hoi_tu": "hoi_tu"}
_KIEU = {("thuan", "thuan"): "cung_thuan", ("can_chu_dong", "can_chu_dong"): "cung_cham",
         ("thuan", "can_chu_dong"): "khac", ("can_chu_dong", "thuan"): "khac",
         ("thuan", "can_bang"): "mot_thuan", ("can_bang", "thuan"): "mot_thuan",
         ("can_chu_dong", "can_bang"): "mot_cham", ("can_bang", "can_chu_dong"): "mot_cham"}


def _tv(tv_sinh: dict, tu: dt.date, den: dt.date) -> list[dict]:
    """Từng tháng âm một lượt gọi riêng: tiêu đề tháng trong khung ba tháng có thể mượn lời mức khác để khỏi trùng tháng trước
    ("Tháng đều nhịp" ở tháng cần lưu ý) — ở thẻ này lời luôn phải đúng mức đang tô màu."""
    ra, ngay = [], tu
    while ngay <= den:
        h = T._tv_thang(tv_sinh, ngay, 1, None)[0]
        ra.append(h)
        ngay = dt.date.fromisoformat(h["den"]) + dt.timedelta(days=1)
    return ra


def _cham_ngoi(s: str | None) -> str:
    return s.rstrip(". ") + "." if s else ""


def _cat(ds: list[dict], tu: dt.date, den: dt.date, tuoi: int, cham_bt: str = "") -> list[dict]:
    """Cắt hai đầu 90 ngày. `y` = lời chính của tháng (đúng mức); `viec` = việc nhỏ nên làm (chỉ Tử vi có)."""
    cao, nguon = loi_cao_tuoi.cao(tuoi), "bt" if cham_bt else "tv"
    ra = []
    for i, h in enumerate(ds):
        # từ 60 tuổi: bỏ câu nào do bản Việt quyết (`vi_quyet_dinh`), bản Anh bỏ đúng câu ấy
        loc = (lambda x, k, i=i: loi_cao_tuoi._giu(("cmn", nguon, i, k), x) if cao and x else x)
        a, b = max(h["tu"], tu.isoformat()), min(h["den"], den.isoformat())
        if a <= b:
            ra.append({"tu": a, "den": b, "ten": h["tieu_de"], "muc": h["muc"], "nhan_muc": kh.nhan_muc(h["muc"]),
                       "y": loc(_cham_ngoi(h["loi"]), "y") or None,
                       "viec": loc(h.get("goi_y") or "", "viec") or (cham_bt if h["muc"] == "can_chu_dong" else "") or None})
    return ra


def _khoang(a: str, b: str) -> str:
    return f"{T._ngay_ngan(dt.date.fromisoformat(a))} – {T._ngay_ngan(dt.date.fromisoformat(b))}"


def _moc(ngay_sinh: dt.date, noi: dict, tu: dt.date) -> list[dict]:
    """Ngày hành tinh chậm chạm đúng bản đồ gốc trong 90 ngày. Nơi sinh không tra được → LoiNoiSinh (nơi gọi xử lý)."""
    from app.calc import chiem_tinh_du_bao as cdb  # noqa: PLC0415
    from app.calc import chiem_tinh_natal as ctn  # noqa: PLC0415
    natal = ctn.lap_ban_do_natal(ngay_sinh=ngay_sinh, **noi)
    kb, kb_ht = db._kb(), nap.doc("chiem_tinh_hanh_tinh_cung_kb.json")
    goc = nap.doc("chiem_tinh_goc_chieu_kb.json")["loai_goc"]
    den = (tu + dt.timedelta(days=SO_NGAY - 1)).isoformat()
    ra = []
    for c in cdb.cham_dinh(natal, tu, so_ngay=SO_NGAY):
        g = goc[c["loai"]]
        ten = kb["loi"]["cham"].format(tr=db._ten_diem(c["transit"], kb_ht), loai=g["ten"].split(" (")[0].lower(),
                                       na=db._ten_diem(c["natal"], kb_ht))
        for n in dict.fromkeys(c["ngay"]):
            if tu.isoformat() <= n <= den:
                ra.append({"ngay": n, "transit": c["transit"], "natal": c["natal"], "loai": c["loai"], "ten": ten,
                           "ky_hieu": db._ky(c["transit"], kb_ht), "huong": _HUONG[g["tinh_chat"]],
                           "ve": kb["diem_y"].get(c["natal"]) or None, "loi": kb["cham_tinh_chat"][c["transit"]][g["tinh_chat"]]})
    return sorted(ra, key=lambda x: (x["ngay"], x["transit"], x["natal"], x["loai"]))


def _dang_de_y(tv: list[dict], bt: list[dict], moc: list[dict]) -> list[dict]:
    doan: list[dict] = []
    for a in tv:
        for b in bt:
            tu, den = max(a["tu"], b["tu"]), min(a["den"], b["den"])
            kieu = _KIEU.get((a["muc"], b["muc"]))
            if tu > den or not kieu:
                continue
            x = {"kieu": kieu, "tu": tu, "den": den, "tv": a, "bt": b}
            sau = doan[-1] if doan else None
            if sau and sau["kieu"] == kieu and sau["tv"]["muc"] == a["muc"] \
                    and dt.date.fromisoformat(sau["den"]) + dt.timedelta(days=1) == dt.date.fromisoformat(tu):
                sau["den"] = den
            else:
                doan.append(x)
    dai = lambda x: (dt.date.fromisoformat(x["den"]) - dt.date.fromisoformat(x["tu"])).days + 1  # noqa: E731
    doan = [x for x in doan if dai(x) >= DOAN_TOI_THIEU]
    co = {x["kieu"] for x in doan}
    for mot, cung in (("mot_thuan", "cung_thuan"), ("mot_cham", "cung_cham")):
        ds = [x for x in doan if x["kieu"] == mot]
        giu = max(ds, key=dai) if ds and cung not in co else None
        doan = [x for x in doan if x["kieu"] != mot or x is giu]
    return [_mot_quang(x, moc) for x in doan]


def _mot_quang(x: dict, moc: list[dict]) -> dict:
    a, b, kieu = x["tv"], x["bt"], x["kieu"]
    lech = a if a["muc"] != "can_bang" else b              # lá không cân bằng (kiểu "mot_*")
    if kieu == "cung_thuan":
        td = L("cmn.thuan_td", "Hai lá số cùng thuận")
    elif kieu == "cung_cham":
        td = L("cmn.cham_td", "Hai lá số cùng nhắc đi chậm")
    else:
        td = L("cmn.khac_td", "Tử vi: {a} · Bát tự: {b}", a=a["nhan_muc"].lower(), b=b["nhan_muc"].lower())
    if kieu in ("cung_thuan", "mot_thuan"):
        viec = lech["y"] or b["y"] or L("cmn.thuan_viec", "Đặt việc bạn muốn bắt đầu vào quãng này.")
    elif kieu == "khac":
        viec = L("cmn.khac_viec", "Hai lá số nói khác nhau: vẫn làm được, nhưng nên thử ở mức nhỏ trước khi dồn sức.")
    elif kieu == "mot_cham":
        viec = L("cmn.mot_cham_viec", "Mọi chuyện cứ làm như thường, chỉ chừa thêm thời gian cho điều quan trọng.")
    else:
        viec = L("cmn.cham_viec", "Việc lớn nên chuẩn bị kỹ hơn, hỏi thêm một người có kinh nghiệm và để dư thời gian.")
    return {"kieu": kieu, "tu": x["tu"], "den": x["den"], "khoang": _khoang(x["tu"], x["den"]), "tieu_de": td, "viec": viec,
            "moc": [{"ngay": m["ngay"], "ten": m["ten"], "huong": m["huong"]} for m in moc if x["tu"] <= m["ngay"] <= x["den"]]}


def _tom(hang: list, de_y: list[dict], moc: list) -> str:
    if not hang:
        n = len({m["ngay"] for m in moc})
        return L("cmn.tom_sao", "Trong 90 ngày tới có {n} ngày hành tinh chạm đúng bản đồ sao của bạn.", n=n) if n > 1 else \
            L("cmn.tom_sao_mot", "Trong 90 ngày tới có một ngày hành tinh chạm đúng bản đồ sao của bạn.") if n else \
            L("cmn.tom_sao_khong", "Trong 90 ngày tới không có hành tinh chậm nào chạm đúng bản đồ sao của bạn.")
    ds = {k: "; ".join(x["khoang"] for x in de_y if x["kieu"] == k) for k in _KIEU.values()}
    cau = []
    if ds["cung_thuan"]:
        cau.append(L("cmn.tom_thuan", "Hai lá số cùng thuận: {k}.", k=ds["cung_thuan"]))
    elif ds["mot_thuan"]:
        cau.append(L("cmn.tom_mot_thuan", "Quãng dễ khởi động nhất: {k} (một lá số thuận, lá kia cân bằng).", k=ds["mot_thuan"]))
    if ds["cung_cham"]:
        cau.append(L("cmn.tom_cham", "Cả hai cùng nhắc đi chậm: {k}.", k=ds["cung_cham"]))
    elif ds["mot_cham"]:
        cau.append(L("cmn.tom_mot_cham", "Quãng nên nhẹ tay hơn: {k} (một lá số nhắc lưu ý, lá kia cân bằng).", k=ds["mot_cham"]))
    if not cau and ds["khac"]:
        cau.append(L("cmn.tom_khac", "Hai lá số nói trái nhau: {k}.", k=ds["khac"]))
    return " ".join(cau) or L("cmn.tom_khong", "90 ngày tới cả Tử vi lẫn Bát tự đều cân bằng, không có quãng nào nổi hẳn lên. Hợp làm tiếp việc đang dở.")


@kh.vi_quyet_dinh
def lap(ngay_sinh: dt.date, hom_nay: dt.date, tv_sinh: dict | None, bt_sinh: dict | None, noi: dict | None) -> dict:
    """`noi` = {gio_sinh, noi_sinh, vung_vn} cho bản đồ sao (None: không đọc chiêm tinh)."""
    from app.calc.chiem_tinh_natal import LoiNoiSinh  # noqa: PLC0415
    tuoi = hc.tuoi_tron(ngay_sinh, hom_nay)
    den = hom_nay + dt.timedelta(days=SO_NGAY - 1)
    thieu, hang, moc = [], [], []
    tv = bt = []
    if tv_sinh and bt_sinh:
        tv = _cat(_tv(tv_sinh, hom_nay, den), hom_nay, den, tuoi)
        bt = _cat(T._bt_thang(bt_sinh, hom_nay, 5), hom_nay, den, tuoi,
                  L("cmn.bt_cham", "Chuyện lớn trong quãng này nên thư thả hơn."))
        hang = [{"ma": "tuvi", "ten": L("tgt.ten.tuvi", "Tử vi"), "doan": tv}, {"ma": "battu", "ten": L("tgt.ten.battu", "Bát tự"), "doan": bt}]
    else:
        thieu.append("gio_sinh")
    if noi and tuoi >= config.TUOI_NGUOI_LON and 1926 <= ngay_sinh.year <= 2049:
        try:
            moc = _moc(ngay_sinh, noi, hom_nay)
        except LoiNoiSinh:
            thieu.append("noi_sinh")
    de_y = _dang_de_y(tv, bt, moc)
    return {"tu": hom_nay.isoformat(), "den": den.isoformat(), "so_ngay": SO_NGAY, "tom": _tom(hang, de_y, moc), "hang": hang,
            "moc": moc, "dang_de_y": de_y, "thieu": thieu,
            "cach_doc": L("cmn.cach_doc", "Tử vi đọc theo tháng âm lịch, Bát tự theo tháng tiết khí nên hai hàng đổi mức ở ngày khác nhau. "
                          "Chiêm tinh chỉ đánh dấu ngày hành tinh chậm chạm đúng bản đồ gốc, không chấm mức. Đây là nhịp gợi ý để sắp "
                          "việc, không phải dự báo."),
            **dsc.vai_doc(tuoi)}
