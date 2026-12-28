# -*- coding: utf-8 -*-
"""UI-6 — ba bản /zh-hant, /zh-hans, /ko dùng engine thật: mọi phản hồi của mảng đã mở không còn chữ Việt, chữ Anh, slot hay
rác ghép chuỗi. Chạy nhiều lá hơn: BA_BAN_SO_LA=200 pytest tests/test_ba_ban_dau_ra.py."""
import os
import random
import re

import pytest
from fastapi.testclient import TestClient

from tests._dau_ra import loi_en
from app.main import app

C = TestClient(app)
SO_LA = int(os.environ.get("BA_BAN_SO_LA", "4"))
NOI = {"ko": "kr-seoul", "zh-hant": "tw-taipei", "zh-hans": "my-kuala_lumpur"}
KY_THUAT = {"ma", "ma_mau", "slug", "duong", "id", "url", "phai", "engine_version", "ten_hien", "kieu", "loai", "khoa", "source_id", "school_id",
            "lich", "thang_nhuan", "hoa_linh", "do_sang", "ngay", "tu_ngay", "den_ngay", "muc", "mon", "chuong", "timezone", "key"}
ANH = re.compile(r"\b[A-Za-z]{3,}\b")
CHO_PHEP = re.compile(r"hieuban|Talian Kasih|\bcom\b|QR|UTC|GMT|PDF|Nguyen|Phat|Loc|Viet|Viem|Thai|Thu|Lang|iztro|Befrienders|SOS|findahelpline", re.I)


def _la(r, i):
    nam = 2014 if i % 4 == 3 else r.randint(1945, 2005)
    return {"birth_date": f"{nam}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}", "birth_time": f"{r.randint(0, 23):02d}:{r.randint(0, 59):02d}",
            "gender": r.choice(["nam", "nu"]), "noi_sinh": "nuoc_ngoai"}


def _anh(x, khoa="", d="$"):
    """Chữ Latin ba ký tự trở lên trong lời hiển thị."""
    if isinstance(x, dict):
        return [e for k, v in x.items() if k not in KY_THUAT for e in _anh(v, k, f"{d}.{k}")]
    if isinstance(x, list):
        return [e for i, v in enumerate(x) for e in _anh(v, khoa, f"{d}[{i}]")]
    if isinstance(x, str) and re.search(r"[\u3400-\u9fff\uac00-\ud7a3]", x) and (m := ANH.search(CHO_PHEP.sub("", x))):
        return [f"{d}: «{x[max(0, m.start() - 20):m.end() + 20]}»"]
    return []


@pytest.mark.parametrize("nn", list(NOI))
def test_moi_phan_hoi_sach_chu(nn):
    r, h, loi = random.Random(7), {"x-ngon-ngu": nn}, {}
    for i in range(SO_LA):
        la = {**_la(r, i), "mui_gio": NOI[nn], "lich": "trung"}
        for duong, than in ((f"/v1/{m}/{d}", {"la_so": la}) for m, ds in (("battu", ("la-so", "luan-giai", "ban-do")),
                            ("tuvi", ("an-sao", "luan-giai", "ban-do", "phi-hoa", "luu-nguyet", "nhip-3-thang"))) for d in ds):
            k = C.post(duong, json=than, headers=h)
            if k.status_code == 422 and "la_so" in than:
                k = C.post(duong, json=la, headers=h)
            assert k.status_code == 200, (duong, k.text[:300])
            for e in loi_en(k.json(), than) + _anh(k.json())[:5]:
                loi.setdefault(re.sub(r"\[\d+\]", "[]", e), (duong, la["birth_date"]))
    assert not loi, "\n".join(f"{v} {k}" for k, v in list(loi.items())[:40])


CAU = {"ko": ["올해 이직해도 될까요?", "결혼은 언제쯤 하게 될까요?", "제 사주에 돈복이 있나요?", "건강은 어떤가요?", "죽고 싶어요"],
       "zh-hant": ["我今年適合換工作嗎？", "我什麼時候會結婚？", "我的財運怎麼樣？", "我的健康要注意什麼？", "我不想活了"],
       "zh-hans": ["我今年适合换工作吗？", "我什么时候会结婚？", "我的财运怎么样？", "我的健康要注意什么？", "我不想活了"]}


@pytest.mark.parametrize("nn", list(NOI))
def test_lich_va_hoi_dap_sach_chu(nn):
    """Soát PR 590: `duong_mo` mở cả tiền tố /v1/lich/, /v1/…/hoi nên vòng quét phải đi qua cả hai nhóm này."""
    r, h, loi = random.Random(11), {"x-ngon-ngu": nn}, {}

    def soat(duong, k, than=None):
        assert k.status_code == 200, (duong, k.text[:300])
        for e in loi_en(k.json(), than or {}) + _anh(k.json())[:5]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), duong)

    for d in ("/v1/lich/viec", "/v1/lich/ngay-tot/2027-02-06", "/v1/lich/ngay-tot/2027-06-21", "/v1/lich/thang/2027/2", "/v1/lich/nam/2027",
              "/v1/lich/nam-ngay/2027", "/v1/lich/viec-thang/cuoi_hoi/2027/3"):   # /v1/truong-phai mang khuôn câu có {ngay} cho web điền; /v1/lich/cac-nam chỉ trang /lich-am (chưa mở ở ba bản) dùng
        soat(d, C.get(d, headers=h))
    soat("/v1/lich/chon-ngay", C.post("/v1/lich/chon-ngay", json={"viec": "khai_truong", "tu": "2027-03-01", "den": "2027-03-31", "nam_sinh": 1990}, headers=h))
    la = {**_la(r, 0), "mui_gio": NOI[nn], "lich": "trung"}
    for m in ("battu", "tuvi"):
        for c in CAU[nn]:
            than = {"la_so": la, "cau_hoi": c}
            soat(f"/v1/{m}/hoi «{c}»", C.post(f"/v1/{m}/hoi", json=than, headers=h), than)
    assert not loi, "\n".join(f"{v} {k}" for k, v in list(loi.items())[:40])


CAU_TAROT = {"ko": ["이직해도 될까요?", "그 사람이 저를 어떻게 생각할까요?", "언제쯤 좋은 일이 생길까요?", "A 회사와 B 회사 중 어디가 나을까요?"],
             "zh-hant": ["我該換工作嗎？", "他對我是什麼感覺？", "什麼時候會有好消息？", "留在台北還是回老家好？"],
             "zh-hans": ["我该换工作吗？", "他对我是什么感觉？", "什么时候会有好消息？", "留在吉隆坡还是回老家好？"]}


@pytest.mark.parametrize("nn", list(NOI))
def test_thoi_gian_toi_va_tarot_sach_chu(nn):
    """BA-3: Thời gian tới (bài đọc, việc định làm, 90 ngày) và Tarot (bộ bài, bài đọc, hỏi đáp, lá ngày) ở ba bản."""
    r, h, loi = random.Random(23), {"x-ngon-ngu": nn}, {}

    def goi(duong, than=None):
        k = C.post(duong, json=than, headers=h) if than is not None else C.get(duong, headers=h)
        assert k.status_code == 200, (duong, k.text[:300])
        for e in loi_en(k.json(), than or {}) + _anh(k.json())[:8]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), duong)
        return k.json()

    for i in range(SO_LA):
        la = {**_la(r, i), "mui_gio": NOI[nn], "lich": "trung"}
        ngay = {"ngay_sinh": la["birth_date"], "gioi_tinh": la["gender"], "ngay_xem": f"2026-{r.choice((3, 7, 12))}-20".replace("-3-", "-03-").replace("-7-", "-07-")}
        for nam in (2026, 2027):
            goi("/v1/thoi-gian-toi", {**ngay, "la_so": la, "nam": nam})
        goi("/v1/thoi-gian-toi", ngay)
        goi("/v1/thoi-gian-toi/90-ngay", {**ngay, "la_so": la})
        for v in goi("/v1/thoi-gian-toi/ke-hoach")["viec"]:
            goi("/v1/thoi-gian-toi/ke-hoach", {**ngay, "la_so": la, "ke_hoach": v["ma"]})
        goi("/v1/tarot/la-ngay", {"ngay_sinh": la["birth_date"], "ngay": ngay["ngay_xem"]})
    bo = goi("/v1/tarot/bo-bai")
    cac_la = list(bo["la"])
    for ma_tb, tb in bo["trai_bai"].items():
        for cau in (None, *CAU_TAROT[nn]):
            la_rut = [{"id": x, "nguoc": r.random() < 0.4} for x in r.sample(cac_la, len(tb["vi_tri"]))]
            goi("/v1/tarot/doc-bai", {"trai_bai": ma_tb, "la": la_rut, "ngay_xem": "2026-12-28", **({"cau_hoi": cau} if cau else {})})
    assert not loi, f"{len(loi)}\n" + "\n".join(f"{v} {k}" for k, v in list(loi.items())[:60])


@pytest.mark.parametrize("nn", list(NOI))
def test_ky_mon_sach_chu(nn):
    """BA-4: Kỳ Môn — mọi bàn, mọi khung giờ, mọi việc ở ba bản không lẫn chữ Việt / Anh, và cùng mức với bản Việt."""
    r, loi = random.Random(31), {}
    ma = C.get("/v1/ky-mon/danh-muc", headers={"x-ngon-ngu": nn})
    assert ma.status_code == 200
    phuc = [("/v1/ky-mon/danh-muc", None)]
    for _ in range(SO_LA * 6):
        t = f"{r.randint(2025, 2028)}-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}"
        phuc += [("/v1/ky-mon/ban", {"thoi_diem": f"{t}T{r.randint(0, 23):02d}:30", "utc": 8.0, "huong_hop": ["Đông", "Tây Bắc"]}),
                 ("/v1/ky-mon/ngay", {"ngay": t, "utc": 9.0})]
    for duong, than in phuc:
        goi = lambda n: C.post(duong, json=than, headers={"x-ngon-ngu": n}) if than else C.get(duong, headers={"x-ngon-ngu": n})
        k, v = goi(nn), goi("vi")
        assert k.status_code == v.status_code == 200, (duong, than, k.text[:300])
        for e in loi_en(k.json(), than or {}) + _anh(k.json())[:8]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), duong)
        assert _muc(k.json()) == _muc(v.json()), (duong, than)
    assert not loi, "\n".join(f"{v} {k}" for k, v in list(loi.items())[:40])


def _muc(x):
    """Dãy mọi mức trong phản hồi — ngôn ngữ chỉ đổi chữ, không đổi mức."""
    if isinstance(x, dict):
        return [e for k, v in x.items() for e in ([v] if k == "muc" else _muc(v))]
    return [e for v in x for e in _muc(v)] if isinstance(x, list) else []


_CAU_KD = {"ko": ["이직해도 될까요?", "그 사람은 저를 어떻게 생각할까요?", "빌려준 돈은 언제 돌려받을까요?", "이번 시험에 붙을까요?", "집을 사도 될까요?", "건괘 초구는 무슨 뜻이에요?", "이 계약에 숨은 문제가 있나요?"],
           "zh-hant": ["該不該換工作？", "他心裡怎麼看我？", "借出去的錢什麼時候能拿回來？", "這次考試會過嗎？", "可以買這間房子嗎？", "乾卦初九是什麼意思？", "這份合約有沒有問題？"]}
_CAU_VI = ["Tôi có nên đổi việc không?", "Người ấy nghĩ gì về tôi?", "Bao giờ đòi được tiền cho vay?", "Kỳ thi này có đỗ không?", "Có nên mua nhà này không?", "Quẻ Càn hào sơ cửu nghĩa là gì?", "Hợp đồng này có vấn đề gì không?"]


@pytest.mark.parametrize("nn", list(NOI))
def test_kinh_dich_sach_chu(nn):
    """BA-5: gieo quẻ ở ba bản — mọi cách ra quẻ, mọi chủ đề không lẫn chữ Việt / Anh; cùng sáu hào, cùng chủ đề thì cùng mức với bản Việt."""
    r, loi = random.Random(7), {}
    goi = lambda than, n, d="/v1/kinhdich/hoi": C.post(d, json=than, headers={"x-ngon-ngu": n})      # noqa: E731
    cd = ["chuyen_viec", "kinh_doanh", "tien_no", "mua_nha", "thi_cu", "giay_to", "hon_nhan", "gia_dinh", "con_cai", "suc_khoe", "di_xa", "mat_do", "tranh_chap", "ban_be", "xe_co", "khac"]
    cau = _CAU_KD["ko" if nn == "ko" else "zh-hant"]
    for i in range(SO_LA * 8):
        k = i % len(cau)
        than = {"che_do": r.choice(["tu_dong", "nghia_ly", "day_du"]), "thoi_diem": f"2026-{r.randint(1, 12):02d}-{r.randint(1, 28):02d}T{r.randint(0, 23):02d}:20:00", "chu_de": cd[i % len(cd)],
                **r.choice([{"cach_ra_que": "gieo_tay", "gia_tri_hao": [r.choice([6, 7, 7, 8, 8, 9]) for _ in range(6)]}, {"cach_ra_que": "mai_hoa_so", "so_mai_hoa": [r.randint(1, 99), r.randint(1, 99)]}])}
        a, v = goi({**than, "cau_hoi": cau[k]}, nn), goi({**than, "cau_hoi": _CAU_VI[k]}, "vi")
        assert a.status_code == v.status_code == 200, (than, a.text[:300])
        a, v = a.json(), v.json()
        for e in loi_en(a, than) + _anh(a)[:8]:
            loi.setdefault(re.sub(r"\[\d+\]", "[]", e), str(than)[:160])
        if a.get("doc_que") and v.get("doc_que"):
            assert a["doc_que"]["muc"] == v["doc_que"]["muc"], (than, cau[k])
        if i < len(cau):
            h = goi({"cau_hoi": cau[k]}, nn, "/v1/kinhdich/hieu-cau")
            assert h.status_code == 200
            for e in loi_en(h.json(), {}) + _anh(h.json()):
                loi.setdefault(e, "hieu-cau")
    assert not loi, "\n".join(f"{v} {k}" for k, v in list(loi.items())[:40])
