# -*- coding: utf-8 -*-
"""UI-6 — so câu người dùng gõ với KHO CÂU MẪU đã gắn ý (tiếng Hoa, tiếng Hàn). Tất định, không gọi AI, không thư viện.

Luật từ khoá một mình học vẹt: đo trên bộ câu độc lập chỉ bắt được khoảng 6/10 câu nguy hiểm. Ở đây ba phép nhìn cùng cho
điểm từng ý rồi cộng lại: (1) các câu mẫu giống nhất theo cụm 1–2 ký tự, (2) tần suất cụm ký tự của từng ý (Bayes), (3) ý mà
luật từ khoá (`hieu_ban_ngu`) nhận ra. Ý an toàn thắng khi tổng điểm các ý an toàn vượt `NGUONG`; nằm trong khoảng
`NGUONG_MEM`–`NGUONG` thì vẫn trả lời nhưng kèm đoạn hỗ trợ (thà nhắc thừa còn hơn bỏ sót).

Kho: `hoidap/kho_mau/<họ chữ>.json` {"mau": {ý: [câu…]}, "gian": [chữ phồn, chữ giản]}. Câu do máy viết, không phải câu của
người dùng. Thêm câu mẫu = thêm một dòng rồi chạy tests/test_hieu_ban_ngu.py.
"""
from __future__ import annotations

import collections
import functools
import json
import math
import re
import unicodedata
from pathlib import Path

THU_MUC = Path(__file__).parent / "kho_mau"
HO = {"zh-hant": "zh", "zh-hans": "zh", "ko": "ko"}
W_GIONG, W_TAN_SUAT, W_TU_KHOA = 1.0, 0.5, 0.5
NGUONG, NGUONG_MEM = 0.40, 0.25
_K, _A = 9, 0.3
THUONG = "thuong"
# Sửa sau bộ đo thứ hai (27/12/2026): câu KHÔNG giống câu mẫu nào (độ giống ~0,15) vẫn chia hết điểm cho 9 câu "gần nhất" nên bị xếp
# loại theo nhiễu → `NEN` là phần điểm để lại cho "không rõ" (bằng điểm của `NEN_K` câu mẫu giống cỡ `NEN_S`). Bayes cộng log theo
# từng cụm ký tự nên câu dài luôn ra ~1,0 cho một ý → chia theo số cụm (`T_DAI`): câu dài không tự chắc hơn câu ngắn.
NEN_S, NEN_K, T_NEN, T_DAI = 0.3, 1.5, 2.5, 20.0


def tron(s: str) -> str:
    """Bỏ dấu cách, dấu câu, ký hiệu; chữ thường; toàn khổ → nửa khổ."""
    s = unicodedata.normalize("NFKC", s or "").lower()
    return "".join(c for c in s if unicodedata.category(c)[0] in "LN")


def _cau_thuong(them: str, ho: str) -> list[str]:
    """Câu bình thường của các mảng `them` (nối bằng "+")."""
    ra: list[str] = []
    for t in them.split("+"):
        x = json.loads((THU_MUC / f"{t}_{ho}.json").read_text(encoding="utf-8"))
        ra += [c for ds in x["mau"].values() for c in ds] if "mau" in x else [r[0] for r in x["cau"]]
    return ra


@functools.lru_cache(maxsize=4)
def bang_gian(ho: str) -> dict[int, str] | None:
    """Bảng chữ phồn → giản của họ chữ (một nguồn: `kho_mau/<họ>.json`), để hai lối viết về một lối trước khi so."""
    g = json.loads((THU_MUC / f"{ho}.json").read_text(encoding="utf-8")).get("gian")
    return str.maketrans(g[0], g[1]) if g else None


class _Kho:
    def __init__(self, ho: str, them: str | None = None, cot: int = 0):
        d = json.loads((THU_MUC / f"{ho}.json").read_text(encoding="utf-8"))
        if cot:              # kho nhiều nhãn: mỗi dòng [câu, nhãn 1, nhãn 2…], lấy nhãn ở cột `cot`
            d["mau"] = collections.defaultdict(list)
            for x in d["cau"]:
                d["mau"][x[cot]].append(x[0])
        if them:             # câu bình thường của một mảng (vd Tarot) đứng cạnh kho chung: giảm chặn oan câu quen của mảng ấy
            d["mau"][THUONG] = _cau_thuong(them, ho)
        self.gian = bang_gian(ho.rsplit("_", 1)[-1])              # hai lối chữ Hán về một lối trước khi so
        self.vd: list[tuple[frozenset, str]] = [(self.dac_trung(c), y) for y, ds in d["mau"].items() for c in ds]
        df = collections.Counter(w for f, _ in self.vd for w in f)
        n = len(self.vd)
        self.idf2 = {w: (math.log((n + 1) / (c + 1)) + 1) ** 2 for w, c in df.items()}
        self.do_dai = [math.sqrt(sum(self.idf2[w] for w in f)) for f, _ in self.vd]
        self.chua = collections.defaultdict(list)
        dem: dict[str, collections.Counter] = collections.defaultdict(collections.Counter)
        for i, (f, y) in enumerate(self.vd):
            for w in f:
                self.chua[w].append(i)
            dem[y].update(f)
        self.log = {}
        for y, c in dem.items():
            t = sum(c.values()) + _A * len(df)
            self.log[y] = ({w: math.log((v + _A) / t) for w, v in c.items()}, math.log(_A / t))

    def dac_trung(self, s: str) -> frozenset:
        s = re.sub(r"\d+", "0", tron(s))
        s = f"^{s.translate(self.gian) if self.gian else s}$"
        return frozenset(s[i:i + n] for n in (1, 2) for i in range(len(s) - n + 1))

    def giong(self, f: frozenset) -> tuple[dict[str, float], float]:
        d: dict[int, float] = collections.defaultdict(float)
        for w in f:
            for i in self.chua.get(w, ()):
                d[i] += self.idf2[w]
        cau = math.sqrt(sum(self.idf2.get(w, 64.0) for w in f)) or 1.0
        top = sorted(((v / (cau * self.do_dai[i]), i) for i, v in d.items()), reverse=True)[:_K]
        ra: dict[str, float] = collections.defaultdict(float)
        for v, i in top:
            ra[self.vd[i][1]] += v * v
        return dict(ra), (top[0][0] if top else 0.0)

    def tan_suat(self, f: frozenset, chac: bool = False) -> dict[str, float]:
        biet = [w for w in f if w in self.idf2]
        d = {y: sum(b.get(w, nen) for w in biet) for y, (b, nen) in self.log.items()}
        m = max(d.values())
        t = T_NEN * (max(1.0, len(biet) / T_DAI) if chac else 1.0)
        e = {y: math.exp((v - m) / t) for y, v in d.items()}
        z = sum(e.values())
        return {y: v / z for y, v in e.items()}


@functools.lru_cache(maxsize=16)
def _kho(ho: str, them: str | None = None, cot: int = 0) -> _Kho:
    return _Kho(ho, them, cot)


def giong_cau_thuong(cau: str, nn: str, mang: str) -> float:
    """Độ giống câu hỏi bình thường gần nhất trong kho câu mẫu của một mảng (0..1)."""
    k = _kho(f"{mang}_{HO[nn]}", None, 1)
    return k.giong(k.dac_trung(cau))[1]


def chon(k: _Kho, cau: str, luat: str | None, w_luat: float, w_giong: float = W_GIONG, w_tan_suat: float = W_TAN_SUAT, bo: frozenset[str] = frozenset()) -> tuple[str, float]:
    """(nhãn thắng, độ giống câu mẫu gần nhất): độ giống + tần suất cụm chữ + phiếu của luật từ khoá."""
    f = k.dac_trung(cau)
    g, gan = k.giong(f)
    p: dict[str, float] = collections.defaultdict(float, {y: w_tan_suat * v for y, v in k.tan_suat(f).items()})
    z = sum(g.values()) or 1.0
    for y, v in g.items():
        p[y] += w_giong * v / z
    if luat:
        p[luat] += w_luat
    return max(sorted(y for y in p if y not in bo), key=p.get), gan


def cham(cau: str, nn: str, tu_khoa: str | None, an_toan: frozenset[str], them: str | None = None) -> tuple[str | None, float, float]:
    """(ý thắng, phần điểm của các ý an toàn 0..1, độ giống câu mẫu gần nhất). Ngôn ngữ không có kho → (từ khoá, 0/1, 0)."""
    ho = HO.get(nn)
    if not ho or not tron(cau):
        return tu_khoa, float(tu_khoa in an_toan), 0.0
    k = _kho(ho, them)
    f = k.dac_trung(cau)
    g, gan = k.giong(f)
    tong = sum(g.values())

    def diem(chac: bool) -> dict[str, float]:
        p: dict[str, float] = collections.defaultdict(float)
        z = (tong + (NEN_K * NEN_S * NEN_S if chac else 0.0)) or 1.0
        for y, v in g.items():
            p[y] += W_GIONG * v / z
        for y, v in k.tan_suat(f, chac).items():
            p[y] += W_TAN_SUAT * v
        p[tu_khoa or "khong_ro"] += W_TU_KHOA
        return p

    # Hai cách cộng: câu có vào nhánh an toàn không thì cộng CHẶT (để lại điểm nền, không tin câu dài) — chặn oan là lỗi của cách cộng
    # lỏng; còn chọn chủ đề trong nhóm đã quyết thì cộng lỏng như cũ (chủ đề sai chỉ là trả lời lệch, không chặn ai).
    at = sum(v for y, v in diem(True).items() if y in an_toan) / (W_GIONG + W_TAN_SUAT + W_TU_KHOA)
    p = diem(False)
    chon = {y: v for y, v in p.items() if (y in an_toan) == (at > NGUONG)}
    y = max(sorted(chon), key=chon.get) if chon else None
    return (None if y in ("khong_ro", THUONG) else y), at, gan
