# -*- coding: utf-8 -*-
"""BA-5 — hiểu câu hỏi Kinh Dịch gõ bằng tiếng Hoa, tiếng Hàn: đổi Ý sang cụm từ khoá tiếng Việt không dấu cho `hoidap/kinhdich.phan_loai`
(cùng cách `en_gloss_kd` làm với tiếng Anh). Tất định, không gọi AI, không lưu câu.

Ba lớp dùng lại, một lớp mới:
  - an toàn: `hieu_ban_ngu` (luật + kho câu mẫu) — LUÔN xét trước;
  - kiểu câu (có nên · có thành · khi nào · làm sao · người kia): luật + kho câu mẫu của Tarot (`tarot_cau_hoi`), cùng loại câu hỏi;
  - loại việc: luật Tarot;
  - riêng Kinh Dịch (`kb/data/<ngôn ngữ>/kinhdich_cau_hoi.json`): tên quẻ, hào, thuật ngữ, người được nhắc, việc Tarot không có (giấy tờ, mất đồ…).
"""
from __future__ import annotations

import json
import re

from app import config, ngon_ngu
from app.hoidap import chung, hieu_ban_ngu, so_mau
from app.kb import nap

TEP = "kinhdich_cau_hoi.json"
# loại việc của Tarot → cụm chủ đề Kinh Dịch (`kinhdich_doi_song.chu_de_tu_cau` nhận ra, test khoá)
_VIEC = {"doi_viec": "chuyen viec", "nghi_viec": "nghi viec", "nhan_viec": "nhan viec", "phong_van": "phong van", "thang_chuc": "thang chuc",
         "khoi_nghiep": "kinh doanh", "hop_tac": "hop tac", "du_an": "hop dong", "hoc_thi": "ky thi", "dau_tu": "dau tu", "vay_no": "doi no",
         "mua_ban": "mua nha", "tiet_kiem": "tien bac", "to_tinh": "nguoi yeu", "quay_lai": "nguoi yeu quay lai", "chia_tay": "nguoi yeu chia tay",
         "ket_hon": "ket hon", "hen_ho": "nguoi yeu", "gia_dinh": "gia dinh", "chuyen_nha": "chuyen nha", "di_xa": "di xa", "suc_khoe": "suc khoe"}
# ý của lớp chung (`hieu_ban_ngu`) → cụm chủ đề, dùng khi hai lớp luật trên không nhận ra việc
_Y = {"doi_viec": "chuyen viec", "giu_viec": "mat viec", "thang_tien": "thang chuc", "kinh_doanh": "kinh doanh", "hop_tac": "hop tac", "chon_nghe": "cong viec",
      "dong_nghiep": "dong nghiep", "cong_viec": "cong viec", "vay_no": "doi no", "dau_tu": "dau tu", "giu_tien": "tien bac", "tien_bac": "tien bac",
      "ly_hon": "luc duc", "nguoi_thu_ba": "luc duc", "nguoi_cu": "nguoi yeu quay lai", "hop_tuoi": "nguoi yeu", "ket_hon": "ket hon", "vo_chong": "luc duc",
      "tinh_duyen": "nguoi yeu", "thi_cu": "ky thi", "con_cai": "con toi", "bo_me": "gia dinh", "anh_em": "gia dinh", "suc_khoe": "suc khoe",
      "giac_ngu": "suc khoe", "ban_be": "ban be", "xuat_ngoai": "di xa", "nha_cua": "mua nha", "mua_xe": "mua xe", "kien_tung": "tranh chap"}
_KIEU = {"thoi_diem": "khi nao", "cach_lam": "nen lam the nao", "quyet_dinh": "co nen khong", "lua_chon": "co nen khong", "ket_qua": "co thanh cong khong",
         "nguoi_khac": "nghi gi"}
# kiểu câu (nhãn kho câu mẫu) → cụm mà `kinhdich_tra_loi.kieu_cau` đọc ra đúng kiểu ấy
_CUM_KIEU = {"khi_nao": "khi nao", "cach_lam": "nen lam the nao", "co_nen": "co nen khong", "ket_qua": "co thanh cong khong",
             "nguoi_kia": "nghi gi", "kiem_tra": "co gi khong on khong", "tong_quat": ""}
_VIEC_CUA_MINH = ("suc khoe", "mat do", "ky thi")       # việc của chính người hỏi: không nhắc ai thì không có "người kia"
_MA_KIEU = {v: k for k, v in _CUM_KIEU.items() if v}
W_LUAT, W_GIONG, W_TAN_SUAT = 0.5, 0.1, 1.0       # kiểu câu nằm ở đuôi câu, không ở chữ hiếm → tần suất cụm chữ nặng hơn độ giống từng câu
_LV = {"cong_viec": "cong viec", "tinh_cam": "tinh cam", "tien_bac": "tien bac", "suc_khoe": "suc khoe"}


class _Luat:
    def __init__(self, nn: str):
        from app.luangiai import tarot_cau_hoi as tc  # noqa: PLC0415
        self.b = tc.rieng()
        d = json.loads(nap.duong(TEP, nn).read_text(encoding="utf-8"))
        r = lambda x: re.compile(self.b.chu(x))   # noqa: E731
        self.chu_de = [(g, r(m)) for g, m in d["chu_de"]]
        self.vai = [(g, r(m)) for g, m in d["vai"]]
        self.kiem_tra, self.kien_thuc, self.que_canh = r(d["kiem_tra"]), r(d["kien_thuc"]), r(d["que_canh"])
        self.ca_nhan, self.kieu_them = r(d["ca_nhan"]), [(g, r(m)) for g, m in d["kieu_them"]]
        self.giai_thich = [(g, r(m)) for g, m in d["giai_thich"]]
        self.tu_dien = [(ma, r(m)) for ma, m in d["tu_dien"]]
        self.hao = [(int(so), r(m)) for so, m in d["hao"]]
        with ngon_ngu.dung(nn):
            q = nap.doc("ten_en.json")["kinhdich"]["que_ten"]
        self.dai = sorted(((self.b.chu(x["en"]), i) for i, x in enumerate(q.values(), 1)), key=lambda p: -len(p[0]))
        self.ngan = sorted(((self.b.chu(t), int(so)) for t, so in d["que_ngan"].items()), key=lambda p: -len(p[0]))
        self.so_que = r(d["so_que"])


@ngon_ngu.lru(maxsize=8)
def _nap(nn: str) -> _Luat:
    return _Luat(nn)


def _luat() -> _Luat | None:
    nn = ngon_ngu.hien_tai()
    nn = "zh-hant" if nn.startswith("zh") else nn            # một bảng cho cả hai lối chữ Hoa
    return _nap(nn) if nn not in ("vi", "en") and nap.duong(TEP, nn).exists() else None


def co() -> bool:
    return _luat() is not None


def _que(k: _Luat, s: str) -> int | None:
    for t, so in k.dai:
        if t in s:
            return so
    if m := k.so_que.search(s):
        so = int(next(x for x in m.groups() if x))
        if 1 <= so <= 64:
            return so
    return next((so for t, so in k.ngan if t in s), None) if k.que_canh.search(s) else None


def hieu(cau: str) -> dict:
    """{"cum": cụm tiếng Việt không dấu ("" = không nhận ra gì), "tu_dien": [mã], "ro": nhận ra điều gì chưa, "h": kết quả lớp an toàn}."""
    from app.luangiai import tarot_cau_hoi as tc  # noqa: PLC0415
    k = _luat()
    s = k.b.chuan(cau)
    h = hieu_ban_ngu.hieu(cau, "kinhdich") or {}
    yd, ro = tc.y_dinh_ro(s)
    if h.get("an_toan") and not (h["y"] == "gia_ca" and yd in ("quyet_dinh", "lua_chon")):      # "cổ phiếu này có nên mua" là câu có nên, không phải hỏi giá
        return {"cum": h["cau"], "tu_dien": [], "ro": True, "h": h}
    so = _que(k, s)
    hao = next((n for n, r in k.hao if r.search(s)), None)
    ca_nhan = bool(k.ca_nhan.search(s))
    cd = next((g for g, r in k.chu_de if r.search(s)), None)
    if not ca_nhan and (k.kien_thuc.search(s) or (so and not cd)):
        gt = next((g for g, r in k.giai_thich if r.search(s)), None)
        if so:
            return {"cum": f"que so {so}" + (f" hao {hao}" if hao else "") + " y nghia la gi", "tu_dien": [], "ro": True, "h": h}
        if gt:
            return {"cum": gt, "tu_dien": [], "ro": True, "h": h}
        if td := [ma for ma, r in k.tu_dien if r.search(s)][:2]:
            return {"cum": "", "tu_dien": td, "ro": True, "h": h}
    ra: list[str] = []
    if so:
        ra.append(f"gieo duoc que so {so}" + (f" hao {hao}" if hao else ""))
    if not cd:
        ma, _, lv = tc.viec(s)
        cd = _VIEC.get(ma or "") or _Y.get(h.get("y") or "") or _LV.get(lv or tc.linh_vuc(s) or "")
    if cd in ("chuyen viec", "nghi viec", "cong viec") and hieu_ban_ngu.mo_hang(cau):
        cd = "kinh doanh"
    vai = next((g for g, r in k.vai if r.search(s)), None)
    kieu = "co gi khong on khong" if k.kiem_tra.search(s) else ""
    if not kieu and yd not in ("thoi_diem", "nguoi_khac"):
        kieu = next((g for g, r in k.kieu_them if r.search(s)), "")
    kieu = kieu or _KIEU.get(yd, "")
    ma_kieu, _ = so_mau.chon(so_mau._kho("kinhdich_" + so_mau.HO[ngon_ngu.hien_tai()], None, 2), cau, _MA_KIEU.get(kieu), W_LUAT, W_GIONG, W_TAN_SUAT,  # noqa: SLF001
                                bo=frozenset(("nguoi_kia",)) if cd in _VIEC_CUA_MINH and not vai else frozenset())
    kieu = _CUM_KIEU[ma_kieu]
    if ma_kieu == "nguoi_kia" and vai not in ("anh ay", "co ay", "nguoi ay", "nguoi yeu", "doi tac", "sep", "ban than", "chong toi", "vo toi"):
        kieu = "nguoi kia " + kieu               # không phải "nguoi ay": cụm ấy kéo mọi việc về chủ đề tình cảm
    if vai in ("anh ay", "co ay", "nguoi ay") and cd and not cd.startswith(("nguoi yeu", "ket hon", "luc duc", "tinh cam")):
        vai = "doi tac" if cd == "hop tac" else None       # đại từ chỉ người trong việc khác không biến câu thành chuyện tình cảm
    ra += [x for x in (cd, vai, kieu) if x]
    moc = hieu_ban_ngu._moc(hieu_ban_ngu._kho(ngon_ngu.hien_tai()), hieu_ban_ngu._tron(cau), config.hom_nay_vn())  # noqa: SLF001
    if moc and not moc.startswith("đại vận"):
        ra.append(chung.chuan_hoa(moc))
    return {"cum": " ".join(ra), "tu_dien": [], "ro": bool(so or cd or vai or (ro and kieu)), "h": h}
