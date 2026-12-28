# -*- coding: utf-8 -*-
"""BA-6 — hiểu câu hỏi phong thuỷ gõ bằng tiếng Hoa, tiếng Hàn: nhận ra ĐIỀU ĐƯỢC HỎI rồi đưa cho `hoidap/phongthuy._phan_loai` dưới dạng cụm
từ khoá tiếng Việt không dấu + phần đã biết chắc (`ep`). Tất định, không gọi AI, không lưu câu.

  - an toàn (khủng hoảng, bệnh, tuổi thọ, số đề, hại người): `hieu_ban_ngu` — LUÔN xét trước; bùa, vật phẩm: luật riêng ở đây;
  - điều được hỏi: kho câu mẫu `kho_mau/phongthuy_*.json` [câu, nhãn] + phiếu của luật từ khoá (`kb/data/<ngôn ngữ>/phongthuy_cau_hoi.json`);
  - phương, năm sinh, giới tính, thuật ngữ: đọc thẳng từ chữ.
"""
from __future__ import annotations

import json
import re

from app import config, ngon_ngu
from app.calc import phongthuy as pt
from app.hoidap import chung, hieu_ban_ngu, so_mau
from app.kb import nap

TEP = "phongthuy_cau_hoi.json"
W_LUAT, W_GIONG, W_TAN_SUAT = 0.8, 1.0, 0.5
GAN_TOI_THIEU = 0.22          # câu không giống câu mẫu nào → vẫn trả lời, kèm "ý bạn là…"
# nhãn → cụm mà bộ phân loại tiếng Việt đọc ra đúng loại ({h} = "huong dong nam" khi câu nêu phương)
_CUM = {"huong_hop": ("huong nao hop voi toi", "{h} co hop voi toi khong"), "nha_huong": ("huong nha nao hop voi toi", "nha {h} co hop voi toi khong"),
        "huong_bep": ("huong bep nao hop voi toi", "huong bep {h} co hop voi toi khong"), "huong_giuong": ("dau giuong quay huong nao hop voi toi", "dau giuong {h} co hop voi toi khong"),
        "huong_ban": ("ban hoc quay huong nao hop voi toi", "ban hoc {h} co hop voi toi khong"),
        "nam_phuong": ("{nam} sao xau o phia nao nen tranh dong", "{nam} sao nao bay toi {h}"), "sua_nha": ("{nam} sua nha co duoc khong", "{nam} sua nha {h} co duoc khong")}
_GIAI_THICH = {"hop_hai": "vo_chong_khac_menh", "khoa_hoc": "khoa_hoc", "la_ban": "la_ban"}
_RONG = "bo tri trong nha"       # cụm trung tính: loại đã ép bằng `ep`
HUONG = ("Đông Bắc", "Đông Nam", "Tây Bắc", "Tây Nam", "Bắc", "Nam", "Đông", "Tây")
_DOI = {"Bắc": "Nam", "Nam": "Bắc", "Đông": "Tây", "Tây": "Đông", "Đông Bắc": "Tây Nam", "Tây Nam": "Đông Bắc", "Đông Nam": "Tây Bắc", "Tây Bắc": "Đông Nam"}


class _Luat:
    def __init__(self, nn: str):
        d = json.loads(nap.duong(TEP, nn).read_text(encoding="utf-8"))
        self.g = so_mau.bang_gian(so_mau.HO[nn])
        r = lambda m: re.compile(m.translate(self.g) if self.g else m)      # noqa: E731 — luật và câu hỏi về cùng một lối chữ
        self.huong = [(r(m), h) for m, h in d["huong"]]
        self.bay_huong, self.toa = r(d["bay_huong"]), r(d["toa"])
        self.vat_pham, self.thuat_ngu = r(d["vat_pham"]), r(d["thuat_ngu"])
        self.nam_sinh = [(r(m), int(cong)) for m, cong in d["nam_sinh"]]
        self.nam, self.nu = r(d["nam"]), r(d["nu"])
        self.luat = [(g, r(m)) for g, m in d["luat"]]
        self.giai_thich = [(g, r(m)) for g, m in d["giai_thich"]]
        with ngon_ngu.dung(nn):
            muc = nap.doc("tu_dien.json")["muc"]
        self.tu_dien = sorted({(self.chuan(re.sub(r"\(.*?\)", "", t)), m["ma"]) for m in muc if m.get("mo_dun") == "phongthuy"
                               for t in (m["ten"], *(m.get("bien_the") or ()))} - {("", "")}, key=lambda p: (-len(p[0]), p[1]))

    def chuan(self, s: str) -> str:
        s = so_mau.tron(s)
        return s.translate(self.g) if self.g else s


@ngon_ngu.lru(maxsize=8)
def _nap(nn: str) -> _Luat:
    return _Luat(nn)


def _luat() -> _Luat | None:
    nn = ngon_ngu.hien_tai()
    nn = "zh-hant" if nn.startswith("zh") else nn
    return _nap(nn) if nn not in ("vi", "en") and nap.duong(TEP, nn).exists() else None


def co() -> bool:
    return _luat() is not None


def cac_huong(cau: str) -> list[str]:
    """Các phương nêu trong câu, theo thứ tự xuất hiện."""
    k = _luat()
    s = k.bay_huong.sub(lambda m: "\u3000" * len(m.group()), k.chuan(cau))
    thay: dict[int, str] = {}
    for rx, h in k.huong:                       # phương ghép (đông nam) xét trước, chữ đã dùng thì thôi
        for m in rx.finditer(s):
            thay[m.start()] = h
        s = rx.sub(lambda m: "\u3000" * len(m.group()), s)
    return list(dict.fromkeys(thay[i] for i in sorted(thay)))


def _huong_nha(k: _Luat, s: str, ds: list[str]) -> list[str]:
    """"坐西朝東" → hướng nhà là Đông (chữ sau 坐 là lưng nhà); chỉ nói "坐南" thì hướng là phía đối diện."""
    if not k.toa.search(s) or not ds:
        return ds
    return ds[1:] if len(ds) > 1 else [_DOI[ds[0]]]


def _nam_sinh(k: _Luat, s: str) -> int | None:
    for rx, cong in k.nam_sinh:
        if m := rx.search(s):
            y = int(m.group(1))
            y = y + cong if cong else y if y > 1900 else y + (1900 if y >= 30 else 2000)
            if 1900 < y <= config.hom_nay_vn().year:
                return y
    return None


def nhan(cau: str) -> tuple[str, float]:
    """(nhãn điều được hỏi, độ giống câu mẫu gần nhất)."""
    k = _luat()
    s = k.chuan(cau)
    phieu = next((g for g, rx in k.luat if rx.search(s)), None)
    return so_mau.chon(so_mau._kho("phongthuy_" + so_mau.HO[ngon_ngu.hien_tai()], None, 1), cau, phieu, W_LUAT, W_GIONG, W_TAN_SUAT)  # noqa: SLF001


def hieu(cau: str) -> dict:
    """{"cum": cụm tiếng Việt không dấu, "ep": phần ghi đè kết quả phân loại, "nhan": nhãn, "ro": đã nhận ra chưa, "h": kết quả lớp an toàn}."""
    k = _luat()
    s = k.chuan(cau)
    h = hieu_ban_ngu.hieu(cau, "phongthuy") or {}
    if h.get("an_toan"):
        return {"cum": h["cau"], "ep": {}, "nhan": None, "ro": True, "h": h}
    if k.vat_pham.search(s):
        return {"cum": "vat pham", "ep": {}, "nhan": None, "ro": True, "h": h}
    n, gan = nhan(cau)
    ds = cac_huong(cau)
    ep: dict = {"nam_sinh_cau": _nam_sinh(k, s), "gioi_tinh_cau": "nu" if k.nu.search(s) else "nam" if k.nam.search(s) else None}
    ro = gan >= GAN_TOI_THIEU
    ra = {"nhan": n, "ro": ro, "h": h}
    if n == "viec_khac":
        return {**ra, "cum": h.get("cau") or cau, "ep": {}, "ro": bool(h.get("y"))}
    if n == "cua_bep" and len(ds) >= 2:
        return {**ra, "cum": f"cua huong {chung.chuan_hoa(ds[0])} bep huong {chung.chuan_hoa(ds[1])}", "ep": ep}
    if n == "cua_bep":
        n = "huong_bep"
    if n in _CUM:
        if n in ("nha_huong", "huong_hop"):
            ds = _huong_nha(k, s, ds)
        moc = hieu_ban_ngu._moc(hieu_ban_ngu._kho(ngon_ngu.hien_tai()), hieu_ban_ngu._tron(cau), config.hom_nay_vn())  # noqa: SLF001
        nam = chung.chuan_hoa(moc) if moc and re.search(r"năm (nay|sau|20\d\d)", moc) else "nam nay"
        cum = _CUM[n][1 if ds else 0].format(nam=nam, h=" va ".join(f"huong {chung.chuan_hoa(x)}" for x in ds[:2]))
        return {**ra, "cum": cum, "ep": {**ep, "bo_tri": ["phong_lam_viec"] if n == "huong_ban" and not ds else [], "giai_thich": [], "du_nien": [], "quai": None}}
    if n == "thuat_ngu":
        gt = next((g for g, rx in k.giai_thich if rx.search(s)), None)
        td = list(dict.fromkeys(ma for t, ma in k.tu_dien if len(t) >= 2 and t in s))[:2]
        if td and not gt:
            return {**ra, "cum": _RONG, "ep": {"loai": "ky_thuat", "tu_dien": td, "giai_thich": []}, "ro": True}
        return {**ra, "cum": _RONG, "ep": {"loai": "ky_thuat", "giai_thich": [gt or "phong_thuy_la_gi"]}, "ro": bool(gt)}
    if n in _GIAI_THICH:
        return {**ra, "cum": _RONG, "ep": {"loai": "ky_thuat", "giai_thich": [_GIAI_THICH[n]]}}
    if n == "mo_phan":
        return {**ra, "cum": "mo phan", "ep": {}}
    return {**ra, "cum": _RONG, "ep": {**ep, "loai": "bo_tri", "bo_tri": [n], "huong": ds}}


assert set(_DOI) == set(HUONG) == set(pt.HUONG)
