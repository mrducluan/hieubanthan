"""ĐO-7 (việc 6, Kinh Dịch) — MÁY LỌC ỨNG VIÊN, không viết lời.

Quét đúng chương của Hoàng Kim Sách và Tăng San Bốc Dịch ứng với từng việc người dùng hay hỏi, tách vế câu, giữ vế có nói
tới hào (Thê Tài, Huynh Đệ, Quan Quỷ, Phụ Mẫu, Tử Tôn, Thế, Ứng) hoặc trạng thái hào (động, không, phá, mộ, hoá), in kèm
vị trí. Người biên tập chọn câu, viết lời Việt và điều kiện vào `kinhdich_tra_loi.json → sach_cau_truc`.

    PYTHONPATH=. python scripts/ung_vien_sach_kinhdich.py [viec ...]

Việc chưa có trong bảng (con_cai, suc_khoe…) không quét: chương ấy bàn sinh tử, đoán thai (SK-1)."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
NGUON = GOC / "fixtures" / "nguon"

# việc → (thiên Hoàng Kim Sách, chương Tăng San Bốc Dịch)
CHUONG = {
    "kinh_doanh": ("19求財", "求財章第六十八"), "ban_nha": ("19求財", "求財章第六十八"),
    "tien_no": ("19求財", "借貸章第七十七"), "hop_tac": ("19求財", "開行開店及各色鋪面章第七十一"),
    "chuyen_viec": ("18仕宦", "在任吉凶章第五十七"), "thang_tien": ("18仕宦", "升遷何方章第五十六"),
    "thi_cu": ("17求名", "求名章第四十八"), "tinh_cam": ("7婚姻", "婚姻章第八十二"),
    "hon_nhan": ("7婚姻", "婚姻章第八十二"), "di_xa": ("28出行", "出行章第九十一"),
    "tranh_chap": ("24詞訟", "興詞舉訟章第九十七"), "mua_nha": ("20家宅", "家宅章第一百零五"),
    "gia_dinh": ("20家宅", "同居章第一百十四"), "mat_do": ("27失脫〔附盜賊捕盜捉賊〕", None),
}
# chữ chỉ hào → tên lục thân / vị trí (để gợi ý, người biên tập vẫn đọc câu)
CHU_HAO = {"財": "Thê Tài", "妻": "Thê Tài", "兄": "Huynh Đệ", "弟": "Huynh Đệ", "劫": "Huynh Đệ", "官": "Quan Quỷ",
           "鬼": "Quan Quỷ", "父": "Phụ Mẫu", "文書": "Phụ Mẫu", "子": "Tử Tôn", "福": "Tử Tôn", "世": "Thế", "身": "Thế",
           "應": "Ứng"}
CHU_TRANG_THAI = ("動", "發", "興", "交重", "空", "破", "墓", "化", "變", "旺", "衰", "伏", "沖", "合", "剋", "克", "生")
# lời người gõ / người chú thời nay chép lẫn vào bản Wikisource — không bao giờ là ứng viên
LOI_CHEN = ("註記", "請讀者", "術家", "學者當", "新增")


def _van_hks(thien: str) -> str:
    d = json.loads((NGUON / "hoang_kim_sach.json").read_text("utf-8"))
    return next(t["van"] for t in d["thien"] if t["ten"] == thien)


def _van_tsbd(chuong: str) -> str:
    d = json.loads((NGUON / "tang_san_boc_dich.json").read_text("utf-8"))
    v = "".join(t["van"] for t in d["thien"])
    i = v.find(chuong)
    if i < 0:
        return ""
    j = re.search(r"章第[一二三四五六七八九十百零又]+", v[i + len(chuong):])
    return v[i + len(chuong): i + len(chuong) + (j.start() if j else 4000)]


def ve_cau(van: str) -> list[str]:
    return [s.strip() for s in re.split(r"[\n。﹐，；;〔〕]", van) if len(s.strip()) >= 4]


def ung_vien(van: str) -> list[dict]:
    ra = []
    for i, s in enumerate(ve_cau(van)):
        if any(x in s for x in LOI_CHEN) or s.startswith("野鶴曰"):
            continue
        hao = sorted({v for k, v in CHU_HAO.items() if k in s})
        tt = [k for k in CHU_TRANG_THAI if k in s]
        if hao and tt:
            ra.append({"vt": i, "han": s, "hao": hao, "trang_thai": tt})
    return ra


def main(viec: list[str]) -> None:
    for v in viec or list(CHUONG):
        hks, tsbd = CHUONG[v]
        print(f"===== {v}")
        for nhan, van in (("Hoàng Kim Sách · " + hks, _van_hks(hks)), ("Tăng San Bốc Dịch · " + (tsbd or "—"), _van_tsbd(tsbd) if tsbd else "")):
            uv = ung_vien(van)
            print(f"--- {nhan}: {len(uv)} ứng viên")
            for u in uv:
                print(f"  [{u['vt']:>3}] {u['han']}  ← {', '.join(u['hao'])}")


if __name__ == "__main__":
    main(sys.argv[1:])
