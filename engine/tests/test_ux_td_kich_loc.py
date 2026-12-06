# -*- coding: utf-8 -*-
"""UX-TD (2026-12-06) — câu "kích / hút / tăng tài lộc", "đeo gì để có lộc" ở hỏi đáp Tử vi + Bát tự.

Trước: câu trả lời mở bằng mức mảng tiền bạc như mọi câu về tiền — không nói vào điều người hỏi muốn (một cách làm cho
tiền vào nhiều hơn), và câu "đeo gì" không được nói tới. Nay đoạn mở đầu nói thẳng: lá số không có nút "kích" tài lộc,
tiền vào nhờ cách kiếm hợp và đúng lúc (rồi mới tới mức, việc nên làm, điều nên để ý như cũ); hỏi vật đeo / vật đặt thì
nói rõ hệ thống không gợi ý mua hay đeo vật gì (NL-1: không bao giờ gợi ý mua vật phẩm; câu phủ định thì được).
Câu về tiền KHÔNG hỏi "kích lộc" giữ nguyên lời cũ.
"""
import pytest
from fastapi.testclient import TestClient

from app.hoidap import mo_dau
from app.luangiai import hoi
from app.kb import nl1
from app.main import app

LS = {"birth_date": "1988-12-02", "birth_time": "23:00", "gender": "nam", "noi_sinh": "ha-noi"}
c = TestClient(app)

KICH = ["Làm sao kích tài lộc năm nay?", "Làm gì để hút tài lộc, tiền vào nhiều hơn?", "Cách kích hoạt cung tài lộc của tôi",
        "lam sao de chieu tai loc", "Muốn tăng tài lộc thì nên làm gì?", "cách thu hút tài lộc cho người mệnh Kim"]
DEO = ["Đeo gì để tăng tài lộc?", "Tôi nên đeo vòng đá gì cho hút tài lộc?", "Đặt tỳ hưu ở đâu để kích tài lộc?",
       "mua vật phẩm gì để chiêu tài"]
KHONG = ["Tiền bạc của tôi thế nào?", "Năm nay tôi có nên đầu tư không?", "Tôi có giữ được tiền không?",
         "Lộc Tồn ở cung Tài Bạch nghĩa là gì?", "Hoá Lộc của tôi ở cung nào?", "Tôi đeo kính có hợp không?",
         # lượt soát PR #462: chữ bỏ dấu trùng nhau (tại / tai nạn / tam tai, vướng, đất nào, đạt gì, thăng tiến)
         "Năm nay tôi có vướng tai nạn không?", "Tôi nên nộp đơn tại công ty nào?", "Lương tôi có tăng tại công ty này không?",
         "Tôi nên mua đất nào để làm ăn?", "Năm nay tôi đạt gì về tiền bạc?", "Cậu tại sao lại nợ tiền tôi?",
         "Tôi mang theo gì khi đi làm ăn xa?", "đeo vòng phong thuỷ hợp mệnh có giải hạn tam tai ko",
         "đặt tượng ngựa trên bàn làm việc để thăng tiến có được không", "nam nay toi co vuong tai nan khong",
         "toi nen nop don tai cong ty nao", "Tăng ca tại công ty có lộc không?"]


def _t(cau: str) -> str:
    return hoi.chuan_hoa(hoi.chuan_hoa_cau(cau))


@pytest.mark.parametrize("cau", KICH + DEO)
def test_nhan_ra_cau_kich_loc(cau):
    assert mo_dau.hoi_kich_loc(_t(cau), cau), cau


@pytest.mark.parametrize("cau", DEO)
def test_nhan_ra_cau_vat_deo(cau):
    assert mo_dau.hoi_vat_deo(_t(cau), cau), cau


@pytest.mark.parametrize("cau", KHONG)
def test_cau_tien_binh_thuong_khong_dinh(cau):
    assert not mo_dau.hoi_kich_loc(_t(cau), cau), cau


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
@pytest.mark.parametrize("cau", KHONG)
def test_cau_thuong_khong_bi_chen_loi_kich_loc(mang, cau):
    tl = _hoi(mang, cau)
    assert "“kích” tài lộc" not in tl and mo_dau.KHONG_VAT_DEO not in tl, tl[:200]


def _moi_cau_fixture():
    """Mọi chuỗi trông như câu hỏi trong fixtures/cau_hoi (json / jsonl) — quét để luật mới không nhận nhầm câu thường."""
    import json
    from pathlib import Path
    goc = Path(__file__).resolve().parents[1] / "fixtures" / "cau_hoi"
    ra: set[str] = set()

    def di(x):
        if isinstance(x, str):
            if 8 <= len(x) <= 300 and " " in x:
                ra.add(x)
        elif isinstance(x, dict):
            for v in x.values():
                di(v)
        elif isinstance(x, list):
            for v in x:
                di(v)
    for f in sorted(goc.glob("*.json*")):
        van = f.read_text(encoding="utf-8")
        try:
            di(json.loads(van))
        except json.JSONDecodeError:
            for dong in van.splitlines():
                if dong.strip():
                    try:
                        di(json.loads(dong))
                    except json.JSONDecodeError:
                        pass
    return sorted(ra)


def test_quet_kho_cau_hoi_khong_nhan_nham():
    """Lỗi lọt PR #462: mọi câu trong kho mà luật nhận là "kích tài lộc" phải thật sự nói tới tài lộc / chiêu tài / hút tiền."""
    import re
    that = re.compile(r"tài lộc|tài vận|vận tài|tài khí|chiêu tài|hút tài|kích tài|hút tiền|(?<!\w)lộc(?!\w)|tai loc|tai van|van tai", re.I)
    ds = _moi_cau_fixture()
    assert len(ds) > 3000
    khop = [c for c in ds if mo_dau.hoi_kich_loc(_t(c), c)]
    sai = [c for c in khop if not that.search(c)]
    assert not sai, sai[:10]


def _hoi(mang: str, cau: str) -> str:
    r = c.post(f"/v1/{mang}/hoi", json={"cau_hoi": cau, "la_so": LS})
    assert r.status_code == 200, r.text
    return r.json()["cau_tra_loi"]


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_doan_dau_noi_thang_va_giu_loi_cu(mang):
    tl = _hoi(mang, KICH[0])
    dau = tl.split("\n\n")[0]
    assert "kích" in dau and "tài lộc" in dau.lower(), dau
    assert mo_dau.KICH_LOC[:30].lower() in dau.lower(), dau
    # vẫn có mức của mảng tiền bạc + việc nên làm + điều nên để ý như mọi câu về tiền
    assert "mức" in dau and "Việc nên làm" in dau and "Nên để ý" in dau, dau
    assert mo_dau.KHONG_VAT_DEO not in tl          # không hỏi vật đeo → không nhắc
    assert not nl1.goi_y_mua(tl)


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
@pytest.mark.parametrize("cau", DEO[:2])
def test_hoi_vat_deo_noi_ro_khong_goi_y(mang, cau):
    tl = _hoi(mang, cau)
    dau = tl.split("\n\n")[0]
    assert mo_dau.KHONG_VAT_DEO in dau, dau
    assert not nl1.goi_y_mua(tl), "câu phủ định không được bị coi là lời gợi ý mua"


@pytest.mark.parametrize("mang", ["tuvi", "battu"])
def test_cau_tien_thuong_khong_doi(mang):
    tl = _hoi(mang, KHONG[0])
    assert mo_dau.KICH_LOC[:30].lower() not in tl.lower() and mo_dau.KHONG_VAT_DEO not in tl
