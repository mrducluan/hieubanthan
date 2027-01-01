# -*- coding: utf-8 -*-
"""NS-QT (2026-11-16, chủ dự án duyệt) — tìm nơi sinh NGOÀI Việt Nam theo chữ người dùng gõ.

Dữ liệu: GeoNames `cities15000` (CC BY 4.0, ~34 nghìn thành phố ≥ 15.000 dân, bỏ Việt Nam), dựng bằng
`scripts/nap_geonames.py` → `data/dia_danh.json`. Mỗi nơi có toạ độ + mã vùng IANA; múi giờ / giờ mùa hè lúc sinh vẫn do
`mui_gio.tai()` + tzdata tính (một bộ tính). Mã nơi `gn-<geonameid>` đi cùng đường với mã thành phố cũ (`us-san_jose`).

Tìm tất định, không gọi mạng, không ghi lại chữ gõ: bỏ dấu + đ→d + viết thường; xếp hạng
  0 tên trùng hẳn · 1 tên bắt đầu bằng chữ gõ · 2 tên khác (Praha, Mát-xcơ-va…) trùng / bắt đầu bằng chữ gõ ·
  3 từng từ gõ là đầu một từ của tên / tên khác / bang / nước (gõ "melbourne florida" để chọn nơi trùng tên)
rồi theo dân số. Tầng CALC: dữ liệu tĩnh + tra cứu thuần."""
from __future__ import annotations

import json
import math
import re
import unicodedata
from functools import lru_cache
from pathlib import Path

_F = Path(__file__).parent / "data" / "dia_danh.json"
TIEN_TO = "gn-"
TOI_DA = 8

# BA-11 — tên bằng chữ Hàn / Hán (ba bản 한국어 · 繁體 · 简体), dựng bằng `scripts/nap_ten_ban_dia.py`. Chỉ nạp khi cần.
_F_BAN_DIA = Path(__file__).parent / "data" / "dia_danh_ban_dia.json"
COT_BAN_DIA = {"ko": 0, "zh-hant": 1, "zh-hans": 2}
HAU_TO_HAN = re.compile(r"\s*(특별자치시|특별시|광역시|시)$")
HAU_TO_HOA = re.compile(r"(?<=..)(特別市|廣域市|特别市|广域市|市|巿)$")
_CHU_BAN_DIA = re.compile(r"[가-힣ㄱ-ㅣ㐀-鿿]")
_CHU_KHAC = str.maketrans("臺広戸沢浜巿", "台廣戶澤濱市")


def bo_dau(s: str) -> str:
    s = (s or "").replace("đ", "d").replace("Đ", "D")
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return " ".join("".join(c if c.isalnum() else " " for c in s.lower()).split())


@lru_cache(maxsize=1)
def du_lieu() -> dict:
    return json.loads(_F.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def _chi_muc() -> tuple[list, dict[int, int]]:
    """[(tên chuẩn hoá, [tên khác], {từ của tên + tên khác}, {từ của bang + nước}), …] cùng thứ tự `tp` (đã xếp theo
    dân số), và bảng geonameid → vị trí."""
    d = du_lieu()
    ra, vt = [], {}
    for i, t in enumerate(d["tp"]):
        gid, ten, nuoc, cap1 = t[0], t[1], t[2], t[3]
        chinh = bo_dau(ten)
        khac = [k for k in t[8].split("|") if k]
        tu_ten = set(chinh.split())
        for k in khac:
            tu_ten.update(k.split())
        ten_nuoc = d["nuoc"].get(nuoc, [nuoc, nuoc])
        tu_noi = set(bo_dau(" ".join([d["cap1"].get(f"{nuoc}.{cap1}", ""), *ten_nuoc, nuoc])).split())
        ra.append((chinh, khac, frozenset(tu_ten), frozenset(tu_noi)))
        vt[gid] = i
    return ra, vt


@lru_cache(maxsize=1)
def _bang_han() -> dict[int, str]:
    from app.kb.gian_phon import GIAN, PHON  # noqa: PLC0415
    return str.maketrans(GIAN, PHON)


def chuan_chu_han(s: str) -> str:
    """Giản thể, chữ Nhật, chữ dị thể → một dạng phồn thể để so (臺北 = 台北, 纽约 = 紐約)."""
    return s.translate(_bang_han()).translate(_CHU_KHAC)


def chuan_ban_dia(s: str) -> str:
    """Khoá so khớp: bỏ khoảng trắng, một dạng chữ Hán, chữ Hàn tách nét (NFD) để gõ dở âm tiết "런ㄷ" / "서우" vẫn khớp đầu."""
    return unicodedata.normalize("NFD", chuan_chu_han(re.sub(r"[\s·-]+", "", s)))


@lru_cache(maxsize=1)
def _ban_dia() -> dict:
    d = json.loads(_F_BAN_DIA.read_text(encoding="utf-8"))
    _, vt = _chi_muc()
    muc = sorted((vt[int(g)], v[3].split("|")) for g, v in d["tp"].items() if int(g) in vt)   # thứ tự theo dân số như `tp`
    nuoc = {ma: [chuan_ban_dia(x) for x in ds] for ma, ds in d["nuoc"].items()}
    return {"tp": d["tp"], "muc": muc, "nuoc": nuoc}


def ten_ban_dia(gid: int, ngon_ngu: str) -> str | None:
    cot = COT_BAN_DIA.get(ngon_ngu)
    v = _ban_dia()["tp"].get(str(gid)) if cot is not None else None
    return v[cot] if v else None


def _tim_ban_dia(q: str) -> list[int]:
    """Gõ chữ Hàn / Hán: tên trùng hẳn → tên bắt đầu bằng chữ gõ → từ đầu là tên, các từ sau là nước ("런던 캐나다")."""
    b, tp = _ban_dia(), du_lieu()["tp"]
    ca = chuan_ban_dia(q)
    tu = [chuan_ban_dia(x) for x in q.split()]
    hang = []
    for i, ten in b["muc"]:
        if ca in ten:
            hang.append((0, i))
        elif any(t.startswith(ca) for t in ten):
            hang.append((1, i))
        elif len(tu) > 1 and any(t.startswith("".join(tu[:-1])) for t in ten) \
                and any(n.startswith(tu[-1]) for n in b["nuoc"].get(tp[i][2], [])):
            hang.append((2, i))
    return [i for _, i in sorted(hang)]


def _dau_tu(tu: str, tap: frozenset[str]) -> bool:
    return any(x.startswith(tu) for x in tap)


def _muc(q: str, cm: tuple) -> int | None:
    chinh, khac, tu_ten, tu_noi = cm
    if chinh == q:
        return 0
    if chinh.startswith(q):
        return 1
    if any(k.startswith(q) for k in khac):
        return 2
    tu = q.split()
    if not _dau_tu(tu[0], tu_ten):
        return None
    # Phần đầu chữ gõ có thể là cả tên nhiều từ ("san jose costa rica"): bỏ dần các từ đã khớp tên rồi xét phần còn lại.
    con = tu[1:]
    for n in range(len(tu), 0, -1):
        dau = " ".join(tu[:n])
        if chinh.startswith(dau) or any(k.startswith(dau) for k in khac):
            con = tu[n:]
            break
    tap = tu_ten | tu_noi
    return 3 if all(_dau_tu(x, tap) for x in con) else None


def _hien(i: int, ngon_ngu: str = "vi") -> dict:
    d = du_lieu()
    gid, ten, nuoc, cap1, vi_do, kinh_do, zi, dan = d["tp"][i][:8]
    ten_nuoc = d["nuoc"].get(nuoc, [nuoc, nuoc])
    bang = d["cap1"].get(f"{nuoc}.{cap1}")
    nn = ten_nuoc[1] if ngon_ngu != "vi" else ten_nuoc[0]
    if (rieng := ten_ban_dia(gid, ngon_ngu)) is not None:
        # Tên bang chỉ có chữ Latin: bỏ khi trùng tên nơi, hoặc ở nước mà tên thành phố bằng chữ của bản đã đủ rõ.
        bang = None if nuoc in ("KR", "TW", "HK", "MO", "SG") or (bang and bo_dau(bang) == bo_dau(ten)) else bang
        ten = rieng
    return {"ma": f"{TIEN_TO}{gid}", "ten": ten, "nuoc": nuoc, "ten_nuoc": ten_nuoc[0], "ten_nuoc_en": ten_nuoc[1],
            "bang": bang, "phu": ", ".join(x for x in (bang if bang and bang != ten else None, nn) if x),
            "vi_do": vi_do, "kinh_do": kinh_do, "zone": d["zone"][zi], "dan_so": dan}


def them_co(g: dict, nam: int | None = None) -> dict:
    """Cờ như danh sách thành phố cũ (Ý6): múi giờ chuẩn năm `nam`, lệch giờ mặt trời trung bình, Nam bán cầu."""
    from app import config  # noqa: PLC0415
    from app.calc import mui_gio  # noqa: PLC0415
    chuan = mui_gio.utc_chuan_nam(g["zone"], nam or config.hom_nay_vn().year)
    lech = mui_gio.lech_mat_troi_phut(g.get("kinh_do"), chuan)
    return {**g, "utc_chuan": chuan, "lech_mat_troi_phut": lech,
            "canh_bao_mat_troi": lech is not None and abs(lech) >= mui_gio.NGUONG_CANH_BAO_PHUT,
            "nam_ban_cau_kha_dung": mui_gio.nam_ban_cau_kha_dung(g.get("vi_do"))}


def tim(q: str, gioi_han: int = TOI_DA, ngon_ngu: str = "vi") -> list[dict]:
    if _CHU_BAN_DIA.search(q or ""):
        return [them_co(_hien(i, ngon_ngu)) for i in _tim_ban_dia(q.strip())[:max(1, min(gioi_han, 20))]]
    q = bo_dau(q)
    if len(q) < 2:
        return []
    cm, _ = _chi_muc()
    hang: list[tuple[int, int]] = []
    for i, x in enumerate(cm):
        m = _muc(q, x)
        if m is not None:
            hang.append((m, i))
            if m == 0 and len(hang) > 400:   # đã đủ ứng viên tốt, dữ liệu xếp theo dân số
                break
    hang.sort()
    return [them_co(_hien(i, ngon_ngu)) for _, i in hang[:max(1, min(gioi_han, 20))]]


# Nơi hiện sẵn khi người dùng mới chạm vào ô, chưa gõ gì (mỗi bản một nhóm nơi người đọc hay sinh ra).
HAY_CHON: dict[str, tuple[int, ...]] = {
    "ko": (1835848, 1838524, 1835329, 1843564, 1835235, 1841811), "zh-hant": (1668341, 1673820, 1668399, 1668355, 1819729, 1821274),
    "zh-hans": (1735161, 1880252, 1735106, 1732752, 1734634, 1816670), "en": (5128581, 5368361, 2643743, 6167865, 2147714, 1880252),
}


def goi_y(q: str, gioi_han: int = TOI_DA, ngon_ngu: str = "vi") -> list[dict]:
    """BA-11 — MỘT ô gõ cho cả tỉnh Việt Nam lẫn thành phố nước ngoài. Chưa gõ → nơi hay chọn của bản đang đọc. Mỗi mục có `khop` khi tên
    trùng hẳn chữ gõ (web tự nhận khi người dùng rời ô mà chỉ có một nơi trùng)."""
    from app.calc import dia_ly  # noqa: PLC0415
    from app.kb import ten as _ten  # noqa: PLC0415

    def _vn(ma: str, qua: str | None = None) -> dict:
        t = dia_ly.tra(ma)
        return dia_ly.hien(ma, ngon_ngu, _ten.ten("tinh", t["ten"]), qua)
    q = q.strip()
    if not q:
        if ngon_ngu == "vi":
            return [_vn(m) for m in dia_ly.HAY_CHON]
        return [g for i in HAY_CHON.get(ngon_ngu, HAY_CHON["en"]) if (g := tra(f"{TIEN_TO}{i}", ngon_ngu))]
    vn = [(h, {**_vn(m, qua), **({"khop": True} if h == 0 else {})}) for h, m, qua in dia_ly.tim(q)]
    khoa = chuan_ban_dia(q) if _CHU_BAN_DIA.search(q) else bo_dau(q)
    ngoai = []
    ra = tim(q, gioi_han, ngon_ngu)
    if khoa.endswith(" city") and not any(bo_dau(x["ten"]) == khoa for x in ra):      # "Quebec City": kho ghi "Québec"
        khoa = khoa.removesuffix(" city")
        ra = tim(khoa, gioi_han, ngon_ngu)
    if not vn and (not ra or q.casefold() != bo_dau(q)) and not _CHU_BAN_DIA.search(q) and (gan := dia_ly.doan(q)):
        return [{**_vn(m, qua), "doan": True} for m, qua in gan][:gioi_han]      # NS-VN: gõ sai / quên bật bộ gõ → "ý bạn là…", không tự nhận
    for g in ra:
        i = _chi_muc()[1][int(g["ma"][len(TIEN_TO):])]
        trung = khoa in ((_ban_dia()["tp"].get(g["ma"][len(TIEN_TO):]) or ["", "", "", ""])[3].split("|") if _CHU_BAN_DIA.search(q) else [_chi_muc()[0][i][0]])
        ngoai.append({**g, **({"khop": True} if trung else {})})
    if ngon_ngu == "vi":        # người Việt gõ "ha" là nghĩ tới Hà Nội, Hải Phòng; vẫn chừa chỗ cho thành phố nước ngoài trùng hẳn tên
        dau = [g for g in ngoai if g.get("khop")][:2]
        go_dau = q.casefold() != bo_dau(q)              # gõ có dấu tiếng Việt ("đà l") là đang tìm nơi trong nước → bỏ Dallas, Dali
        if any(h == 0 for h, _ in vn) or (vn and go_dau):
            ngoai = dau        # đã trúng hẳn một nơi trong nước ("đà lạt") → không kèm tên nước ngoài na ná
        trong = [g for _, g in vn][:max(1, gioi_han - len(dau))]
        return (trong + dau + [g for g in ngoai if g not in dau])[:gioi_han]
    dung = [g for h, g in vn if h == 0]
    return (dung + ngoai[:gioi_han - min(2, len(vn) - len(dung)) - len(dung)] + [g for h, g in vn if h])[:gioi_han]


def tra(ma: str, ngon_ngu: str = "vi") -> dict | None:
    """Mã `gn-<geonameid>` → thông tin nơi (như một mục kết quả tìm); không có → None."""
    if not (ma or "").startswith(TIEN_TO) or not ma[len(TIEN_TO):].isdigit():
        return None
    _, vt = _chi_muc()
    i = vt.get(int(ma[len(TIEN_TO):]))
    return None if i is None else _hien(i, ngon_ngu)


def gan_nhat(vi_do: float, kinh_do: float) -> dict | None:
    """Nơi gần toạ độ nhất (độ, xấp xỉ phẳng) — chỉ để test đối chiếu danh sách thành phố cũ với GeoNames."""
    tot, d_tot = None, math.inf
    for i, t in enumerate(du_lieu()["tp"]):
        d = math.hypot(t[4] - vi_do, (t[5] - kinh_do) * math.cos(math.radians(vi_do)))
        if d < d_tot:
            tot, d_tot = i, d
    return None if tot is None else {**_hien(tot), "d": d_tot}
