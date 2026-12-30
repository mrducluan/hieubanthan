# -*- coding: utf-8 -*-
"""NT-1 — RULES Nhân tướng học: báo cáo "Gương mặt của bạn" (khuôn `doi_song_1`) + hỏi đáp theo bộ vị. Tất định, không LLM.

Đầu vào duy nhất: điều NGƯỜI DÙNG TỰ QUAN SÁT (`tra_loi` của khảo sát KB) — không ảnh, không nhận diện tự động trừ khi
người dùng tự bật "để máy đọc ảnh" (tầng NARRATIVE `doc_anh_mat`, mọi nhãn vẫn phải người dùng xác nhận). Tám chương:
Gương mặt bạn nói gì · Tính cách · Công việc & tiền · Tình cảm & gia đình · Sức khoẻ (SK-1) · Năm nay nhìn vào đâu (100 vị
lưu niên theo tuổi mụ) · Tướng và lá số (ngũ hình × hành Bát tự cần bù, hai cách) · Tướng tuỳ tâm sinh (việc 0 đồng).
Không điểm số, không "hung / xấu / hình khắc / thọ yểu", không xem tướng người khác. Mỗi hộp mang `phai` = trường phái
của đặc điểm (phiếu kiểm chứng ghi theo trường phái) và `ma_mau` tất định `ds.nhantuong.<chương>.<đặc điểm>`.
"""
from __future__ import annotations

import datetime as dt
import re

from app import config
from app.calc import lunar
from app.calc import nhan_tuong as calc
from app.calc import tuoi_dan_gian as tdg
from app import ngon_ngu
from app.kb import nhan_tuong_kb as kb
from app.kb import ten as _tn
from app.kb.dinh_dang import ke
from app.kb.loi import L, danh_sach
from app.luangiai import doi_song_khuon as kh
from app.luangiai import tuoi_dan_gian as tdg_luan

MO_DUN = "nhantuong"
PHAI_CHUNG = "nhan_tuong_tong_hop"
TOI_DA_HOP = 6
TOI_DA_COT_LOI = 4
SO_NAM_TOI = 3
TEN_HANH = {"kim": "Kim", "moc": "Mộc", "thuy": "Thủy", "hoa": "Hỏa", "tho": "Thổ"}

def _phuong_tay_bridges(nh: dict, so_do_mat: dict | None = None) -> dict | None:
    """Cách chia năm hành theo SỐ ĐO của Lillian Bridges, đặt cạnh Ngũ Hình cổ truyền. CHỈ có khi có số đo trên ảnh
    (`so_do_mat`): không có số đo thì không có phép chia thứ hai để mà so — không tự lấy hành của Ngũ Hình rồi ghi
    "hai cách cùng hướng". Lời + mẫu câu ở KB `tuong_do_anh_kb.json` (bản phủ tiếng Anh)."""
    from app.calc import tuong_fuzzy  # noqa: PLC0415
    from app.calc.nhan_tuong_do import kb_do_anh  # noqa: PLC0415
    from app.kb import tuong_hoc_dot4_kb  # noqa: PLC0415

    fuzzy = tuong_fuzzy.cau_noi_nhan_tuong(so_do_mat) if so_do_mat else None
    if not fuzzy:
        return None
    vi = ngon_ngu.la_viet()
    kbb = kb_do_anh()["nhan_tuong"]["bridges"]
    hanh = fuzzy["ngu_hanh_bridges"]["hanh"]
    b_kb = tuong_hoc_dot4_kb.tra_ngu_hanh_bridges(hanh) or {}
    b_en = (kbb.get("hanh_en") or {}).get(hanh) or {}  # tên + lời tiếng Anh của năm hành (chỉ bản Anh dùng)
    ten_en = b_en.get("ten_en", "")
    ten_vi = b_kb.get("ten") or f"Tướng {TEN_HANH[hanh]}"
    ten = ten_vi if vi else ten_en
    nghia = tuong_fuzzy.loi()["mat"][hanh]
    tich_cuc = (b_kb.get("mat_tich_cuc") or nghia) if vi else b_en.get("mat_tich_cuc", nghia)
    tieu_cuc = (b_kb.get("mat_tieu_cuc_can_chu_y") or "") if vi else b_en.get("mat_tieu_cuc", "")

    hanh_dong = nh.get("hinh")
    kb_dong = kb.ngu_hinh().get(hanh_dong) or kb.ngu_hinh()["pha"]
    ten_dong = kb_dong.get("ten", str(hanh_dong))
    if hanh_dong == hanh:
        trang_thai, mau = "dong_thuan", "dong_thuan"
    elif hanh_dong not in TEN_HANH:
        trang_thai, mau = "bo_tro", "bo_tro_pha"
    else:
        trang_thai, mau = "bo_tro", "bo_tro"
    dong_thuan = kbb[mau].format(ten_dong=ten_dong, ten=ten, hanh=TEN_HANH[hanh] if vi else b_en.get("hanh_en", ""))
    return {
        "hanh": hanh, "ten_vi": ten_vi, "ten_en": ten_en,
        "tieu_de": kbb["tieu_de"].format(ten=ten),
        "nghia_doi_thuong": nghia, "mat_tich_cuc": tich_cuc, "mat_tieu_cuc": tieu_cuc,
        "dong_thuan_dong_tay": dong_thuan, "trang_thai_dong_thuan": trang_thai,
        "do_tin": tuong_fuzzy.DO_TIN, "nguon": kbb["nguon"], "fuzzy_bridge": fuzzy,
    }


# ------------------------------------------------------------------ tiện ích
def _nam_am(d: dt.date) -> int:
    return lunar.solar_to_lunar(d.day, d.month, d.year, ngon_ngu.gio_lich())[2]


def _noi(ds) -> str:
    """Nối các vế quan sát: "A; B" · "A；B"."""
    return L("nt.noi", "; ").join(ds)


def _nhan_lua_chon(q: str, a: str) -> str:
    c = kb.cau_hoi_theo_ma().get(q) or {}
    return next((l["nhan"] for l in c.get("lua_chon", []) if l["ma"] == a), a)


def _y_sach(s: dict, ten: str) -> str:
    """Nghĩa câu sách, bỏ tên sách trong ngoặc cuối câu khi khuôn đã in tên ấy ngay trước ("… (Thần Tướng Toàn Biên, thiên X)." → "… (thiên X).")."""
    y = s.get("y") or ""
    y = re.sub(rf"\s*[(（]{re.escape(ten)}[)）]", "", y)
    return re.sub(rf"([(（]){re.escape(ten)}[\s,，]*", r"\1", y)


def _can_cu_sach(dd: dict) -> str | None:
    s = dd.get("sach") or {}
    ten = kb.ten_nguon(s.get("nguon"))
    if s.get("trich"):
        if not ngon_ngu.la_viet():      # EN-ALL GĐ 8: bản Anh dẫn chữ Hán + ý (không phiên âm Hán Việt)
            han = L("nt.trich_han", "“{han}” ", han=s["han"]) if s.get("han") else ""
            return L("nt.sach_trich", "Sách: {han}({ten}){y}", han=han, ten=ten, y=f" — {_y_sach(s, ten)}" if s.get("y") else "")
        han = f"{s['han']} — " if s.get("han") else ""          # KT-NT: nguyên văn chữ Hán đã đối chiếu kho nguồn
        return f"Sách: “{han}{s['trich']}” ({ten}){' — ' + _y_sach(s, ten) if s.get('y') else ''}"
    if s.get("y"):
        return L("nt.sach_y", "Sách ({ten}): {y}", ten=ten, y=_y_sach(s, ten))
    return L("nt.nguon", "Nguồn: {ten}", ten=ten)


_NHAN_DAU = re.compile(r"^([^:：.。;；—]{2,40})(?::\s+|：)")
_KHONG_PHAI_NHAN = re.compile(r" là | is | are |[(（]|^Sách|^Hai dấu|^Two signs", re.I)


def _tieu_de(dd: dict) -> str:
    return dd.get("tieu_de") or dd.get("ten") or ""


def _tach_nhan(nd: str) -> tuple[str | None, str]:
    """Lời KB hay mở bằng một nhãn ngắn ("Cằm chẻ: …"). Trả (nhãn, phần sau) khi đúng là nhãn — câu có "là", ngoặc
    hay "Sách …" là một vế có nội dung, không tách."""
    m = _NHAN_DAU.match(nd or "")
    if not m or _KHONG_PHAI_NHAN.search(m.group(1)):
        return None, nd
    return m.group(1).strip(), nd[m.end():]


def _cung_chu_dau(a: str, b: str) -> bool:
    a, b = a.strip("'‘’“”「」 "), b.strip("'‘’“”「」 ")
    if re.match(r"[\u4e00-\u9fff]", a):       # chữ Hán không cách chữ: so hai chữ đầu
        return a[:2] == b[:2]
    x, y = a.split(), b.split()
    return bool(x and y) and x[0].lower() == y[0].lower()


def _than_hop(dd: dict) -> str:
    """Thân hộp: nhãn trùng tiêu đề hộp thì bỏ (không "Cằm chẻ đôi / Cằm chẻ: …")."""
    nhan, sau = _tach_nhan(dd["noi_dung"])
    if nhan and _cung_chu_dau(nhan, _tieu_de(dd)) and sau:
        return sau[0].upper() + sau[1:]
    return dd["noi_dung"]


def _doan_dd(dd: dict) -> str:
    """Một đoạn từ đặc điểm: "Tiêu đề: lời" — nhãn riêng của lời không đứng thêm lần nữa sau tiêu đề."""
    td = _tieu_de(dd)
    nhan, sau = _tach_nhan(dd["noi_dung"])
    if not nhan:
        return L("nt.doan", "{td}: {nd}", td=td, nd=dd["noi_dung"])
    if _cung_chu_dau(nhan, td):
        return L("nt.doan", "{td}: {nd}", td=td, nd=sau)
    return L("nt.doan_nhan", "{td} ({nhan}): {nd}", td=td, nhan=nhan, nd=sau)


def _hop_tu_dac_diem(ma: str, dd: dict, chuong: str, tl: dict) -> dict:
    bv = kb.bo_vi().get(dd["bo_vi"]) or {}
    loai = "diem_manh" if dd.get("muc") == "thuan" else "luu_y" if dd.get("muc") == "can_chu_dong" else "cot_loi"
    quan_sat = _noi(L("nt.qs_net", "{hoi} → “{tl}”", hoi=(kb.cau_hoi_theo_ma().get(q) or {}).get("hoi", q), tl=_nhan_lua_chon(q, tl[q]))
                    for q in dd.get("dieu_kien", {}) if q in tl)
    can_cu = [L("nt.tu_quan_sat", "{ten} — bạn tự quan sát: {qs}", ten=bv.get('ten', dd['bo_vi']), qs=quan_sat) if quan_sat
              else bv.get("ten", ""), _can_cu_sach(dd)]
    h = kh.hop(loai, _tieu_de(dd), _than_hop(dd), huong_xu_ly=dd.get("viec"), can_cu=[c for c in can_cu if c],
               ma=kh.ma_mau(MO_DUN, chuong, ma), muc=dd.get("muc"), phai=dd.get("truong_phai") or PHAI_CHUNG,
               bo_vi=dd["bo_vi"], vung=bv.get("vung"), he=dd.get("he"))
    return h


def _chuong_tu_dac_diem(ma_chuong: str, khop: list[str], tl: dict,
                        da: set | None = None) -> tuple[list[dict], list[str], str | None]:
    """(hộp ≤ TOI_DA_HOP, đoạn cho phần còn lại, mức gộp) của một chương từ danh sách đặc điểm khớp. `da` = các đặc
    điểm đã nói ở chương trước (theo thứ tự chương) — một nét chỉ NÓI một lần. Mức chương vẫn gộp trên mọi nét của
    chương (như trước — không đổi mức vì cách trình bày)."""
    tat_ca = [(m, kb.dac_diem()[m]) for m in khop if ma_chuong in kb.dac_diem()[m].get("chuong", [])]
    dds = tat_ca
    if da is not None:
        dds = [(m, dd) for m, dd in tat_ca if m not in da]
        da.update(m for m, _ in dds)
    hop = [_hop_tu_dac_diem(m, dd, ma_chuong, tl) for m, dd in dds[:TOI_DA_HOP]]
    doan = [_doan_dd(dd) for _, dd in dds[TOI_DA_HOP:]]
    return hop, doan, calc.gop_muc([dd.get("muc") for _, dd in tat_ca])


def _co_net(ma_chuong: str, khop: list[str]) -> bool:
    return any(ma_chuong in kb.dac_diem()[m].get("chuong", []) for m in khop)


def _tom(muc: str | None, hop: list[dict]) -> str:
    """Câu tóm chương dựng từ chính các hộp của người đọc (BA-7: trước đây bốn chương liền có thể cùng một câu mức). Không có hộp nào mang
    mức thuận / cần lưu ý thì về câu mức chung."""
    ten = {m: next((h["tieu_de"] for h in hop if h.get("muc") == m), None) for m in ("thuan", "can_chu_dong")}
    ve = [L("nt.tom.thuan", "Nét thuận: {ten}.", ten=ten["thuan"])] if ten["thuan"] else []
    ve += [L("nt.tom.luu_y", "Nét nên để ý: {ten}.", ten=ten["can_chu_dong"])] if ten["can_chu_dong"] else []
    return " ".join(ve) if ve else kb.mau("muc_chuong", muc) if muc else kb.mau("khong_dau_hieu")


def _da_noi() -> str:
    return L("nt.da_noi", "Những nét bạn chọn cho phần này đã nói ở các chương trên.")


def _ten_bo_vi(ma: str) -> str:
    return (kb.bo_vi().get(ma) or {}).get("ten", ma)


# ------------------------------------------------------------------ từng chương
def _chuong_tong_quan(tl: dict, khop: list[str], nh: dict, pt_bridges: dict | None = None, da: set | None = None) -> dict:
    kbh = kb.ngu_hinh().get(nh["hinh"]) or kb.ngu_hinh()["pha"]
    diem = ke(f"{_tn.ten('hanh', TEN_HANH[h])} {d}" for h, d in nh["diem"].items() if d)
    loi_nh = kbh["loi"]
    if nh.get("phu"):          # NH-CHINH: hình chính theo khuôn mặt, nét của hình khác chỉ là phần đi kèm
        phu = kb.ngu_hinh()[nh["phu"]]
        loi_nh += " " + L("nt.net_di_kem", "Các nét khác của bạn (sắc da, xương thịt, giọng nói, dáng đi) lại nghiêng về {phu}. Hãy đọc {ten} trước, "
                          "còn {phu} là phần đi kèm.", phu=phu["ten"], ten=kbh["ten"])
    hop_nh = kh.hop("cot_loi", L("nt.dang_mat", "Dáng mặt: {ten}", ten=kbh['ten']), loi_nh, huong_xu_ly=kbh.get("viec"),
                    can_cu=[L("nt.dau_hieu", "Dấu hiệu {ten}: {dh}", ten=kbh['ten'], dh=kbh['dau_hieu']),
                            *([L("nt.hinh_theo_mat", "Cách phân hình: dáng khuôn mặt là hình chính, sắc da, xương thịt, giọng nói và dáng đi "
                                 "là nét đi kèm (Thần Tướng Toàn Biên, Liễu Trang tướng pháp).")] if nh.get("theo") == "khuon_mat" else []),
                            L("nt.diem_ngu_hinh", "Số nét nghiêng về từng hình: {diem}",
                              diem=diem or L("nt.diem_chua", "chưa có nét nào tính được")),
                            L("nt.cach_doc_hop", "Cách đọc theo {ten}: {y}", ten=kb.ten_nguon(kbh.get('nguon')), y=kbh['hop'])],
                    ma=kh.ma_mau(MO_DUN, "tong_quan", "ngu_hinh", nh["hinh"]), phai="tam_dinh_ngu_quan", bo_vi="khuon_mat",
                    vung="toan_mat", hanh=kbh.get("hanh"))
    hop_dau = [hop_nh]
    if pt_bridges:
        from app.calc import tuong_fuzzy  # noqa: PLC0415
        tieu_de_dt = pt_bridges["tieu_de"]
        noi_dung_dt = f"{pt_bridges['dong_thuan_dong_tay']} {pt_bridges['nghia_doi_thuong']} {pt_bridges['mat_tich_cuc']} {pt_bridges.get('mat_tieu_cuc') or ''}".strip()
        hop_dau.append(kh.hop(
            "cot_loi", tieu_de_dt, noi_dung_dt,
            can_cu=[pt_bridges["nguon"], tuong_fuzzy.loi()["ghi_chu"]],
            ma=kh.ma_mau(MO_DUN, "tong_quan", "dong_tay", pt_bridges["hanh"]),
            phai=PHAI_CHUNG, bo_vi="khuon_mat", vung="toan_mat", hanh=pt_bridges["hanh"],
        ))
    # BA-10b: ngũ hình đã ra "pha nhiều nét" thì không đọc thêm hộp "dáng cân đối, chưa vội xếp hành" (hai lời chỏi nhau).
    if nh["hinh"] == "pha":
        khop = [m for m in khop if m != "mat_can_doi"]
    hop, doan, muc = _chuong_tu_dac_diem("tong_quan", khop, tl, da)
    c = kb.chuong()["tong_quan"]
    so = len(tl)
    tom_tat = _tom(muc, hop)
    return kh.chuong("tong_quan", c["tieu_de"], [str(kb.mau("mo_dau")).replace("{so}", str(so)), *doan],
                     hop=[*hop_dau, *hop][:TOI_DA_HOP + len(hop_dau)], muc=muc, tom_tat=tom_tat, cau_hoi=c["cau_hoi"],
                     cau_tu_soi=L("nt.soi.tong_quan", "Trong những nét sách xưa gọi là 'thuận', nét nào bạn đã thật sự dùng được trong năm qua?"))


def _chuong_thuong(ma: str, tl: dict, khop: list[str], cau_tu_soi: str, co_muc: bool = True, da: set | None = None) -> dict:
    hop, doan, muc = _chuong_tu_dac_diem(ma, khop, tl, da)
    c = kb.chuong()[ma]
    thieu = None
    if not hop and _co_net(ma, khop):           # có nét, nhưng đã nói ở chương trước → không mời khảo sát lại
        return kh.chuong(ma, c["tieu_de"], doan or [_da_noi()], hop=[], cau_hoi=c["cau_hoi"], cau_tu_soi=cau_tu_soi)
    if not hop:
        # Chưa trả lời câu nào về các bộ vị của chương → ghi "thiếu" (web mời bổ sung), không vỡ.
        # EN-ALL GĐ 8: chọn 4 bộ vị theo thứ tự tên bản Việt (bản Việt quyết), hiện tên theo ngôn ngữ.
        bv4 = ngon_ngu.theo_viet(lambda: [b for _, b in sorted({(_ten_bo_vi(dd["bo_vi"]), dd["bo_vi"]) for dd in kb.dac_diem().values()
                                                                 if ma in dd.get("chuong", [])})][:4])()
        ten = ke(_ten_bo_vi(b) for b in bv4)
        thieu = str(kb.mau("thieu")).replace("{ten}", ten)
    tom_tat = _tom(muc, hop) if hop else None
    return kh.chuong(ma, c["tieu_de"], doan or ([] if hop else [thieu]), hop=hop, muc=muc if co_muc else None,
                     tom_tat=tom_tat, cau_hoi=c["cau_hoi"], cau_tu_soi=cau_tu_soi, thieu=thieu)


def _chuong_suc_khoe(tl: dict, khop: list[str], da: set | None = None) -> dict:
    he = []      # hệ cơ quan theo các nét của chương (kể cả nét đã nói ở chương trước — mã kiểm chứng giữ như cũ)
    for m in [m for m in khop if "suc_khoe" in kb.dac_diem()[m].get("chuong", [])][:TOI_DA_HOP]:
        dd = kb.dac_diem()[m]
        if dd.get("he") and dd["he"] not in he:
            he.append(dd["he"])
    hop, doan, muc = _chuong_tu_dac_diem("suc_khoe", khop, tl, da)
    c = kb.chuong()["suc_khoe"]
    co_hop, co_net = bool(hop), _co_net("suc_khoe", khop)
    from app.kb import suc_khoe_kb  # noqa: PLC0415 — SK-1: tên hệ cơ quan một nguồn
    ten_he = [((suc_khoe_kb.he_hanh(x) or {}).get("he") or x) for x in he]
    if ten_he:
        hop.insert(0, kh.hop("cot_loi", L("nt.he.tieu_de", "Hệ cơ quan nên chăm hơn"),
                             L("nt.he.noi_dung", "Theo các vùng sắc bạn thấy, sách xưa nhắc chăm: {he}. "
                               "Đây là lời phòng ngừa — có triệu chứng thì đi khám, không chờ xem tướng.", he=ke(ten_he)),
                             huong_xu_ly=L("nt.he.viec", "Đặt lịch khám tổng quát trong 3 tháng tới, nói với bác sĩ điều bạn đang để ý."),
                             can_cu=[L("nt.he.can_cu", "Nội Kinh (Linh Khu, Ngũ Sắc thiên): mỗi vùng mặt ứng một tạng — {he}", he=_noi(ten_he))],
                             ma=kh.ma_mau(MO_DUN, "suc_khoe", "he", *sorted(he)), phai="y_tuong", bo_vi="khuon_mat", vung="toan_mat"))
    tom_tat = _tom(muc, hop) if co_hop else None
    thieu = None if co_net else str(kb.mau("thieu")).replace("{ten}", L("nt.thieu_sk", "sắc da, Ấn Đường, dưới mắt, đầu mũi, môi"))
    doan = [str(kb.mau("suc_khoe_mo")), *doan] if co_hop else [str(kb.mau("suc_khoe_mo")), *(doan or [_da_noi()])] if co_net \
        else [str(kb.mau("suc_khoe_mo")), thieu]
    return kh.chuong("suc_khoe", c["tieu_de"], doan,
                     hop=hop[:TOI_DA_HOP + 1], muc=muc, tom_tat=tom_tat, cau_hoi=c["cau_hoi"], mien_tru=str(kb.mau("suc_khoe_mien_tru")),
                     cau_tu_soi=L("nt.soi.suc_khoe", "Một thói quen nào trong 30 ngày qua bạn biết là đang làm sắc mặt mình xỉn đi?"), thieu=thieu)


def _quan_sat_vung(bo_vi: str, tl: dict) -> list[str]:
    """Các lựa chọn người dùng đã trả lời cho bộ vị (để chương Năm nay kể lại)."""
    ra = []
    for c in kb.cau_hoi():
        if c["bo_vi"] == bo_vi and c["ma"] in tl:
            ra.append(L("nt.qs_vung", "{hoi}: “{tl}”", hoi=c["hoi"].rstrip("?？"), tl=_nhan_lua_chon(c["ma"], tl[c["ma"]])))   # (câu KB đã theo ngôn ngữ)
    return ra


def _muc_vung(bo_vi: str, khop: list[str]) -> str | None:
    return calc.gop_muc([kb.dac_diem()[m].get("muc") for m in khop if kb.dac_diem()[m]["bo_vi"] == bo_vi])


def _can_cu_luu_nien(tuoi: int, ln: dict) -> str:
    return L("nt.can_cu_luu_nien", "Lưu niên vận khí bộ vị: tuổi {tuoi} → vị {vt} ({ten}). {gioi}", tuoi=tuoi, vt=ln["vi"], ten=ln['ten'],
             gioi=kb.mau('nhan_gioi_ben'))


_DAU = "\x00"


def _trung_ten(ten: str, vung: str) -> bool:
    """Tên vị lưu niên đã nằm trong tên vùng ("Địa Các" / "Địa Các (cằm)", "Quyền" / "Lưỡng Quyền (gò má)")."""
    t, v = (ten or "").strip().lower(), re.split(r"[(（]", vung or "")[0].strip().lower()
    return bool(t) and (t == v or t in v)


def _bo_ten_lap(s: str) -> str:
    """Bỏ chỗ tên vị (đánh dấu `_DAU`) cùng dấu nối liền sau nó ("X — vùng X" → "vùng X")."""
    return re.sub(re.escape(_DAU) + r"\s*(?:—|,)?\s*", "", s)


def _cau_luu_nien(mau: str, ln: dict, **k) -> str:
    """Câu lưu niên theo mẫu KB, không lặp tên vị khi tên vùng đã chứa nó."""
    if _trung_ten(ln["ten"], ln["ten_bo_vi"]):
        return _bo_ten_lap(str(mau).format(ten=_DAU, vung=ln["ten_bo_vi"], ben=ln["nhan_ben"], **k))
    return str(mau).format(ten=ln["ten"], vung=ln["ten_bo_vi"], ben=ln["nhan_ben"], **k)


def _dong_nam_toi(toi: list[dict]) -> str:
    """Ba năm tới: năm liền nhau cùng vị trí gộp một dòng ("2027–2028 (tuổi 46–47): …")."""
    nhom: list[list[dict]] = []
    for x in toi:
        if nhom and nhom[-1][-1]["ten"] == x["ten"] and nhom[-1][-1]["bo_vi"] == x["bo_vi"]:
            nhom[-1].append(x)
        else:
            nhom.append([x])
    ra = []
    for g in nhom:
        a, b = g[0], g[-1]
        ben = a["nhan_ben"] if all(y["nhan_ben"] == a["nhan_ben"] for y in g) else ""
        vung = a["ten_bo_vi"] + ben
        if len(g) == 1:
            ln = {**a, "ten_bo_vi": vung, "nhan_ben": ""}
            ra.append(_cau_luu_nien(kb.mau("nam_toi"), ln, nam=a["nam"], tuoi=a["tuoi"]))
        elif _trung_ten(a["ten"], a["ten_bo_vi"]):
            ra.append(L("nt.nam_toi_gop_mot", "{nam1}–{nam2} (tuổi {t1}–{t2}): {vung}.", nam1=a["nam"], nam2=b["nam"],
                        t1=a["tuoi"], t2=b["tuoi"], vung=vung))
        else:
            ra.append(L("nt.nam_toi_gop", "{nam1}–{nam2} (tuổi {t1}–{t2}): {ten} — {vung}.", nam1=a["nam"], nam2=b["nam"],
                        t1=a["tuoi"], t2=b["tuoi"], ten=a["ten"], vung=vung))
    return " ".join(ra)


def luu_nien_nam(tuoi_mu: int, gioi_tinh: str | None, tl: dict, khop: list[str], nam: int | None = None) -> dict | None:
    ln = calc.luu_nien(tuoi_mu, gioi_tinh)
    if not ln:
        return None
    bv = kb.bo_vi().get(ln["bo_vi"]) or {}
    return {**ln, "nam": nam, "ten_bo_vi": bv.get("ten", ln["bo_vi"]), "vung": bv.get("vung"), "vi_tri": bv.get("vi_tri", ""),
            "nhan_ben": kb.mau("nhan_ben", ln["ben"]) or "", "quan_sat": _quan_sat_vung(ln["bo_vi"], tl), "muc": _muc_vung(ln["bo_vi"], khop),
            "bai_ca": kb.bai_ca_luu_nien(tuoi_mu)}    # WS-4: câu bài ca lưu niên của sách cho đúng tuổi


def _chuong_nam_nay(tl: dict, khop: list[str], nam_sinh: dt.date | int | None, gioi_tinh: str | None, ngay_xem: dt.date) -> dict:
    c = kb.chuong()["nam_nay"]
    if nam_sinh is None:
        return kh.chuong("nam_nay", c["tieu_de"], [str(kb.mau("luu_nien_giai_thich")),
                                                    L("nt.nam_nay.can_nam_sinh", "Chương này cần năm sinh — thêm ngày sinh vào hồ sơ để biết năm nay sách xem ở vùng nào.")],
                         cau_hoi=c["cau_hoi"], thieu=L("nt.thieu.nam_sinh", "Cần năm sinh."))
    if isinstance(nam_sinh, dt.date):
        ns_am = tdg_luan.nam_am_sinh(nam_sinh.year, nam_sinh.month, nam_sinh.day, ngon_ngu.gio_lich())
    else:
        ns_am = int(nam_sinh)
    nam_xem_am = _nam_am(ngay_xem)
    tuoi = tdg.tuoi_mu(ns_am, nam_xem_am)
    nay = luu_nien_nam(tuoi, gioi_tinh, tl, khop, nam_xem_am)
    toi = [luu_nien_nam(tuoi + i, gioi_tinh, tl, khop, nam_xem_am + i) for i in range(1, SO_NAM_TOI + 1)]
    toi = [x for x in toi if x]
    if not nay:
        return kh.chuong("nam_nay", c["tieu_de"], [str(kb.mau("luu_nien_giai_thich"))], cau_hoi=c["cau_hoi"],
                         thieu=L("nt.thieu.tuoi", "Tuổi ngoài bảng."))
    hop = []
    if nay["quan_sat"]:
        noi_dung = _cau_luu_nien(kb.mau("nam_nay"), nay, tuoi=tuoi, quan_sat=_noi(nay["quan_sat"]))
    else:
        noi_dung = _cau_luu_nien(kb.mau("nam_nay_khong_quan_sat"), nay, tuoi=tuoi)
    if nay["muc"]:
        noi_dung += " " + str(kb.mau("nam_nay_muc", nay["muc"]))
    hop.append(kh.hop("thoi_diem", L("nt.nam_nay.tieu_de", "Năm {nam} nhìn vào {vung}", nam=nam_xem_am, vung=nay['ten_bo_vi']), noi_dung, muc=nay["muc"],
                      can_cu=[_can_cu_luu_nien(tuoi, nay),
                              L("nt.tuoi_mu", "Tuổi mụ = năm âm đang xem ({nam}) − năm sinh âm ({ns}) + 1.", nam=nam_xem_am, ns=ns_am)]
                      + ([L("nt.bai_ca", "Sách xưa — {sach}: «{han}» {y}", sach=nay['bai_ca']['sach'], han=nay['bai_ca']['han'], y=nay['bai_ca']['y'])]
                         if nay.get("bai_ca") else []),
                      ma=kh.ma_mau(MO_DUN, "nam_nay", nay["bo_vi"], nay["muc"] or "khong"), phai="tam_dinh_ngu_quan",
                      bo_vi=nay["bo_vi"], vung=nay["vung"], nam=nam_xem_am, tu_tuoi=tuoi, den_tuoi=tuoi))
    doan = [str(kb.mau("luu_nien_giai_thich")),
            L("nt.ba_nam_toi", "Ba năm tới: ") + _dong_nam_toi(toi)]
    return kh.chuong("nam_nay", c["tieu_de"], doan, hop=hop, cau_hoi=c["cau_hoi"],
                     cau_tu_soi=L("nt.soi.nam_nay", "Vùng của năm nay, bạn đã chăm nó thế nào trong tháng qua?"),
                     luu_nien={"nam_nay": nay, "toi": toi, "tuoi_mu": tuoi, "nam_am_xem": nam_xem_am})


def _quan_he_hanh(hinh: str, can: str) -> str:
    sinh = kb.ngu_hanh_sinh()
    if hinh == can:
        return "trung"
    if sinh.get(hinh) == can:
        return "sinh"
    if sinh.get(can) == hinh:
        return "duoc_sinh"
    khac = {"Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc"}
    if khac.get(hinh) == can:
        return "khac"
    if khac.get(can) == hinh:
        return "bi_khac"
    return "trung_tinh"


def _chuong_tuong_la_so(nh: dict, battu: dict | None) -> dict:
    c = kb.chuong()["tuong_va_la_so"]
    if not battu:
        return kh.chuong("tuong_va_la_so", c["tieu_de"], [str(kb.mau("la_so_thieu"))], cau_hoi=c["cau_hoi"],
                         thieu=L("nt.thieu.gio_sinh", "Cần giờ sinh (Bát tự)."))
    hanh_hinh = TEN_HANH.get(nh["hinh"])
    if not hanh_hinh:
        return kh.chuong("tuong_va_la_so", c["tieu_de"], [str(kb.mau("la_so_pha"))], cau_hoi=c["cau_hoi"])
    hop = []
    for ma_cach, ten in (("cach_1", L("nt.cach_1", "cân sức (phù ức + điều hậu)")), ("cach_2", L("nt.cach_2", "theo tháng sinh (cách cục)"))):
        can = [h for h in (battu.get(ma_cach) or {}).get("hanh") or [] if h]
        if not can:
            continue
        qh = [_quan_he_hanh(hanh_hinh, h) for h in can]
        # cần nhiều hành: có hành trùng / sinh thì nói điều ấy; không thì hành KÌM nhau nói trước "không đụng nhau"
        tot = next(x for x in ("trung", "sinh", "duoc_sinh", "khac", "bi_khac", "trung_tinh") if x in qh)
        loi = {"trung": "la_so_trung", "sinh": "la_so_sinh", "duoc_sinh": "la_so_duoc_sinh", "khac": "la_so_khac",
               "bi_khac": "la_so_bi_khac", "trung_tinh": "la_so_trung_tinh"}[tot]
        can_hien = ke(_tn.ten("hanh", h) for h in can)
        hinh_hien = _tn.ten("hanh", hanh_hinh)
        noi_dung = str(kb.mau("la_so_hop")).format(hinh=hinh_hien, cach=ten, can=can_hien, quan_he=kb.mau(loi))
        if len(set(qh)) > 1:        # cần nhiều hành mà mỗi hành quan hệ một kiểu: nói rõ câu trên nói về hành nào
            noi_dung += L("nt.la_so.dang_noi", " (Câu này nói về hành {h}.)", h=ke(_tn.ten("hanh", h) for h, q in zip(can, qh) if q == tot))
        hop.append(kh.hop("cot_loi", L("nt.la_so.tieu_de", "Cách {so}: dáng {hinh} với hành cần bù {can}", so=ma_cach[-1], hinh=hinh_hien, can=can_hien),
                          noi_dung,
                          can_cu=[L("nt.la_so.can_cu", "Ngũ hình: {hinh} (bảng điểm công khai). Dụng thần Bát tự cách {so}: {can} — hai cách luôn trình bày, không tự chọn.",
                                    hinh=hinh_hien, so=ma_cach[-1], can=can_hien)],
                          ma=kh.ma_mau(MO_DUN, "tuong_va_la_so", ma_cach, hanh_hinh, tot), phai="tam_dinh_ngu_quan", bo_vi="khuon_mat", vung="toan_mat"))
    doan = [L("nt.la_so.doan", "Sách tướng dặn: hình là tiên thiên hiện ra ngoài, hành lá số cần là chỗ còn thiếu bên trong — hai bên hợp nhau thì nhẹ, "
              "ngược nhau thì bù bằng thói quen (màu mặc, việc làm, nhịp sống) chứ không bù bằng cách đổi gương mặt.")]
    return kh.chuong("tuong_va_la_so", c["tieu_de"], doan, hop=hop, cau_hoi=c["cau_hoi"],
                     cau_tu_soi=L("nt.soi.la_so", "Thói quen nào của bạn đang 'bù' cho điều lá số nói là thiếu?"))


def _chuong_loi_khuyen(tl: dict, khop: list[str]) -> dict:
    c = kb.chuong()["loi_khuyen"]
    hop, da = [], set()
    for m in khop:
        dd = kb.dac_diem()[m]
        v = dd.get("viec")
        if not v or v in da:
            continue
        da.add(v)
        uu = dd.get("muc") == "can_chu_dong" or "loi_khuyen" in dd.get("chuong", [])
        hop.append((0 if uu else 1, kh.hop("loi_khuyen", v, L("nt.tu_net", "Từ nét “{ten}”.", ten=dd['tieu_de']), can_cu=[_can_cu_sach(dd) or ""],
                                           ma=kh.ma_mau(MO_DUN, "loi_khuyen", m), phai=dd.get("truong_phai") or PHAI_CHUNG,
                                           bo_vi=dd["bo_vi"], vung=(kb.bo_vi().get(dd["bo_vi"]) or {}).get("vung"))))
    hop = [h for _, h in sorted(hop, key=lambda x: x[0])][:7]
    return kh.chuong("loi_khuyen", c["tieu_de"], [str(kb.mau("loi_khuyen_mo"))], hop=hop, cau_hoi=c["cau_hoi"],
                     cau_tu_soi=L("nt.soi.loi_khuyen", "Chọn MỘT việc ở trên làm trong 21 ngày — việc nào bạn thấy dễ nhất?"))


# ------------------------------------------------------------------ báo cáo
def _tuoi_tron(nam_sinh, ngay_xem: dt.date) -> int | None:
    """Tuổi tròn ở ngày xem (TUOI-16). Chỉ có năm sinh → tính thận trọng như khối sách xưa (năm xem − năm sinh − 1)."""
    if isinstance(nam_sinh, dt.date):
        from app.luangiai import hoan_canh  # noqa: PLC0415
        return hoan_canh.tuoi_tron(nam_sinh, ngay_xem)
    if nam_sinh:
        return ngay_xem.year - int(nam_sinh) - 1
    return None


def _viec_cao_tuoi(bc: dict, khop: list[str]) -> dict:
    """BA-12 (RIÊNG-1): việc nên làm nói chuyện chỗ làm, ngày lương, cuộc họp → lời cho người từ 60 tuổi; không đổi mức, không đổi mã."""
    dd = kb.dac_diem()
    doi = {dd[m]["viec"]: dd[m]["viec_cao_tuoi"] for m in khop if dd[m].get("viec_cao_tuoi")}

    def di(x):
        if isinstance(x, dict):
            return {k: di(v) for k, v in x.items()}
        return [di(v) for v in x] if isinstance(x, list) else doi.get(x, x) if isinstance(x, str) else x
    return di(bc) if doi else bc


@kh.vi_quyet_dinh
def bao_cao(tra_loi: dict | None, *, nam_sinh: dt.date | int | None = None, gioi_tinh: str | None = None,
            ngay_xem: dt.date | None = None, battu: dict | None = None, trong_so: dict | None = None,
            ca_nhan: dict | None = None, so_do_mat: dict | None = None) -> dict:
    """Báo cáo khuôn `doi_song_1`. `battu` = kết quả `battu_doi_song.phan_tich` (chỉ đọc `cach_1/cach_2.hanh`) — tuỳ chọn.
    `so_do_mat` = số đo hình học từ `nhan_tuong_do.do_mat` (tuỳ chọn) để ghép cầu nối Ngũ Hành Lillian Bridges."""
    ngay_xem = ngay_xem or config.hom_nay_vn()
    tl = calc.tra_loi_sach(tra_loi)
    khop = calc.khop_dac_diem(tl)
    nh = calc.ngu_hinh(tl)
    pt_bridges = _phuong_tay_bridges(nh, so_do_mat)
    tuoi_tron = _tuoi_tron(nam_sinh, ngay_xem)
    tre = tuoi_tron is not None and tuoi_tron < config.TUOI_NGUOI_LON     # TUOI-16: bài cha mẹ đọc hộ
    da: set[str] = set()      # đặc điểm đã nói — một nét chỉ nói ở chương đầu tiên có nó (theo thứ tự chương)
    dung = {
        "tong_quan": lambda: _chuong_tong_quan(tl, khop, nh, pt_bridges, da),
        "con_nguoi": lambda: _chuong_thuong("con_nguoi", tl, khop, L("nt.soi.con_nguoi", "Người thân thiết nhất sẽ gật đầu với nét nào, lắc đầu với nét nào?"), co_muc=False, da=da),
        "cong_viec_tien": lambda: _chuong_thuong("cong_viec_tien", tl, khop, L("nt.soi.cong_viec_tien", "Nét 'giữ của' hay 'tiêu nhanh' — tháng vừa rồi bạn thấy mình ở đâu?"), da=da),
        "tinh_cam_gia_dinh": lambda: _chuong_thuong("tinh_cam_gia_dinh", tl, khop, L("nt.soi.tinh_cam", "Một người trong nhà mà bạn đã lâu chưa nhìn thẳng vào mắt — là ai?"), da=da),
        "suc_khoe": lambda: _chuong_suc_khoe(tl, khop, da),
        "nam_nay": lambda: _chuong_nam_nay(tl, khop, nam_sinh, gioi_tinh, ngay_xem),
        "tuong_va_la_so": lambda: _chuong_tuong_la_so(nh, battu),
        "loi_khuyen": lambda: _chuong_loi_khuyen(tl, khop),
    }
    if tre:                    # như Tử vi / Bát tự `gon_tre`: trẻ chưa đủ 16 tuổi không có chương Công việc & tiền bạc
        dung.pop("cong_viec_tien")
    thu_tu = kb.thu_tu_chuong()
    chuong = [dung[m]() for m in sorted(dung, key=lambda m: thu_tu.index(m) if m in thu_tu else 99)]
    if tre:
        from app.luangiai import loi_tre  # noqa: PLC0415
        loi_tre.gap_truoc(chuong, tuoi_tron, "nt")
    # Điều quan trọng nhất: hộp ưu tiên cao nhất (đặc điểm nhiều điều kiện / mức rõ) + năm nay; tham chiếu lại trong chương.
    uu = []
    for c in chuong:
        for h in c.get("hop", []):
            if c["ma"] in ("loi_khuyen", "tuong_va_la_so"):
                continue
            diem = (2 if h.get("muc") in ("thuan", "can_chu_dong") else 0) + (1 if h["loai"] == "thoi_diem" else 0) + (1 if c["ma"] == "tong_quan" else 0)
            uu.append((-diem, len(uu), {**h, "tu_chuong": c["ma"], "loai_goc": h["loai"], "loai": "cot_loi"}))
    cot_loi, da_td = [], set()
    for _, _, h in sorted(uu):
        if h.get("it_lien_quan") or h["tieu_de"] in da_td:
            continue
        da_td.add(h["tieu_de"])
        cot_loi.append(h)
        if len(cot_loi) >= TOI_DA_COT_LOI:
            break
    ban_do = {}
    for m in khop:
        dd = kb.dac_diem()[m]
        v = (kb.bo_vi().get(dd["bo_vi"]) or {}).get("vung")
        if v:
            ban_do.setdefault(v, []).append(dd.get("muc") or "trung_tinh")
    bc = {"mo_dun": MO_DUN, "phien_ban": kh.PHIEN_BAN, "phai": PHAI_CHUNG, "trang_thai": kb.meta()["trang_thai"],
          "ten": L("nt.ten_bao_cao", "Gương mặt của bạn"), "cot_loi": cot_loi, "chuong": chuong, "ket": str(kb.mau("ket")),
          "thieu": [c["thieu"] for c in chuong if c.get("thieu")],
          "da_tinh": {"so_cau": len(tl), "so_dac_diem": len(khop), "dac_diem": khop, "ngu_hinh": {**nh, "ten": (kb.ngu_hinh().get(nh["hinh"]) or {}).get("ten")},
                      **({"phuong_tay_bridges": pt_bridges} if pt_bridges else {}),  # chỉ khi có số đo trên ảnh
                      "ban_do": {v: calc.gop_muc([x for x in ds if x != "trung_tinh"]) or "trung_tinh" for v, ds in ban_do.items()},
                      "ngay_xem": ngay_xem.isoformat()}}
    from app.luangiai import doi_song_chung as dsc  # noqa: PLC0415
    bc.update(dsc.vai_doc(tuoi_tron))
    kh.ap_hoc(bc, trong_so, ca_nhan)
    # SX-C: câu Thần Tướng Toàn Biên gắn với đúng các nét đã chọn (đã nói giảm; chưa đủ 16 tuổi bỏ nhóm C).
    from app.luangiai import sach_ghi_mon  # noqa: PLC0415
    bc["sach_ghi"] = sach_ghi_mon.nhan_tuong(khop, sach_ghi_mon.tuoi_tu(nam_sinh, ngay_xem), gioi_tinh)
    if tuoi_tron is not None and tuoi_tron >= config.TUOI_CAO:
        bc = _viec_cao_tuoi(bc, khop)
    if tre:
        from app.luangiai import loi_tre  # noqa: PLC0415
        bc["sach_ghi"] = loi_tre.loc_khoi_sach(bc["sach_ghi"])
        bc = loi_tre.ap(bc, tuoi_tron, "nt")
    return bc


luan_giai = bao_cao


# ------------------------------------------------------------------ khảo sát (cho web)
def khao_sat() -> dict:
    """Bộ câu hỏi + bước + bộ vị (vùng vẽ) — web chỉ hiển thị. Không có gì để tính ở đây."""
    bv = {ma: {k: v for k, v in x.items() if k in ("ten", "han", "vi_tri", "vung", "cung", "nghia")} for ma, x in kb.bo_vi().items()}
    return {"buoc": kb.buoc(), "cau_hoi": kb.cau_hoi(), "bo_vi": bv, "cung": kb.cung(),
            "truong_phai": {k: {"ten": v["ten"], "ngan": v["ngan"], "mo_ta": v["mo_ta"]} for k, v in kb.truong_phai().items()},
            "ngu_hinh": {k: {"ten": v["ten"], "hanh": v["hanh"], "dau_hieu": v["dau_hieu"]} for k, v in kb.ngu_hinh().items()},
            # ANH-2: danh sách điểm mốc để web vẽ bước chấm điểm (đo do CALC nhan_tuong_do làm, web không tính).
            "diem_do": {k: kb.do_anh().get(k) for k in ("nhom", "diem", "diem_nghieng")}}


# ------------------------------------------------------------------ hỏi đáp
_TUOI = re.compile(r"(?<!\d)(?:tuoi|nam nay toi|toi)\s*(\d{1,3})\s*(?:tuoi)?(?!\d)")
_TUOI2 = re.compile(r"(\d{1,3})\s*tuoi")


def _tuoi_mu_tu_ho_so(nam_sinh: dt.date | int | None, ngay_xem: dt.date | None) -> int | None:
    """Tuổi mụ của người hỏi từ hồ sơ (không gõ số): năm âm đang xem − năm sinh âm + 1."""
    if nam_sinh is None:
        return None
    ns_am = tdg_luan.nam_am_sinh(nam_sinh.year, nam_sinh.month, nam_sinh.day, ngon_ngu.gio_lich()) if isinstance(nam_sinh, dt.date) else int(nam_sinh)
    return tdg.tuoi_mu(ns_am, _nam_am(ngay_xem or config.hom_nay_vn()))


def _khop_tu_khoa(t: str, bang: dict) -> str | None:
    """Khoá có từ khoá dài nhất xuất hiện trong câu (so câu đã bỏ dấu, có khoảng trắng hai đầu)."""
    tot, dai = None, 0
    for ma, ds in bang.items():
        for k in ds:
            k2 = k.strip()
            if re.search(rf"(?<![a-z]){re.escape(k2)}(?![a-z])", t) and len(k2) > dai:
                tot, dai = ma, len(k2)
    return tot


def _HT_AN_DUONG() -> str:  # noqa: N802
    return L("nt.hoi.tiep.an_duong", "Ấn Đường rộng nghĩa là gì?")


def _HT_NAM_NAY() -> str:  # noqa: N802
    return L("nt.hoi.tiep.nam_nay", "Năm nay tuổi của tôi xem ở đâu?")


def hoi(cau: str, tra_loi: dict | None = None, *, nam_sinh: dt.date | int | None = None, gioi_tinh: str | None = None,
        ngay_xem: dt.date | None = None) -> dict:
    """Hỏi đáp theo bộ vị / cung / nốt ruồi / tuổi lưu niên. An toàn (khủng hoảng, bệnh, sống chết) dùng MỘT bộ chặn chung;
    xem tướng NGƯỜI KHÁC hoặc chọn người theo tướng → từ chối (luật riêng của mảng)."""
    from app.hoidap import hieu_ban_ngu, nt_ban_ngu  # noqa: PLC0415
    if nt_ban_ngu.co():         # BA-7: tiếng Hoa, tiếng Hàn → câu chuẩn cùng ý
        hb = nt_ban_ngu.hieu(cau or "")
        kq = _hoi(_cau_tuoi(hb, nam_sinh, ngay_xem), tra_loi, net=hb["net"], nam_sinh=nam_sinh, gioi_tinh=gioi_tinh, ngay_xem=ngay_xem)
        return hieu_ban_ngu.them_ho_tro(kq, hb["h"] or None) if kq["xu_ly"] != "an_toan" else kq
    kq = _hoi(cau, tra_loi, nam_sinh=nam_sinh, gioi_tinh=gioi_tinh, ngay_xem=ngay_xem)
    if not ngon_ngu.la_viet() and kq.get("xu_ly") != "an_toan":
        from app.luangiai import an_toan as _at  # noqa: PLC0415
        if _at.ho_tro_mem_en(cau or ""):
            kq["ho_tro"] = _at.loi_ho_tro_mem()
    return kq


def _cau_tuoi(hb: dict, nam_sinh, ngay_xem: dt.date | None) -> str:
    """Câu hỏi tuổi lưu niên: năm sinh nêu trong câu, "sang năm" → đúng tuổi mụ được hỏi."""
    if hb["nhan"] != "luu_nien" or not (hb["nam_sinh"] or hb["nam_toi"]):
        return hb["cau"]
    t = hb["tuoi"] or _tuoi_mu_tu_ho_so(hb["nam_sinh"] or nam_sinh, ngay_xem)
    return f"Tuổi {t + (1 if hb['nam_toi'] and not hb['tuoi'] else 0)} xem ở đâu?" if t else hb["cau"]


def _hoi(cau: str, tra_loi: dict | None = None, *, nam_sinh: dt.date | int | None = None, gioi_tinh: str | None = None,
         ngay_xem: dt.date | None = None, net: dict | None = None) -> dict:
    from app.hoidap import chung  # noqa: PLC0415
    from app.kb import kinhdich_kb  # noqa: PLC0415 — mẫu an toàn / từ chối dùng chung các mảng
    from app.luangiai.hoi import chuan_hoa  # noqa: PLC0415
    goc = (cau or "").strip()
    t = chuan_hoa(goc)
    kq = {"cau_tra_loi": "", "can_cu": [], "hoi_tiep": [], "vung": [], "xu_ly": "tra_loi", "bo_vi": None}
    db = chung.dac_biet(t, goc)
    if db == "an_toan":
        kq.update(cau_tra_loi=chung.mau_an_toan(goc, kinhdich_kb.mau("an_toan") or ""), xu_ly="an_toan")
        return kq
    # Ý 4: đúng nguyên câu hỏi của sách (bấm từ gợi ý) → câu trả lời của sách. Đứng sau cổng an toàn, trước luật "người khác" vì
    # sách hỏi chung ("Có người…"), không xem ai cụ thể.
    from app.luangiai import sach_ghi_mon as _sgm  # noqa: PLC0415
    if db != "tu_choi_nhe" and (cs := _sgm.nt_cau_hoi_sach(goc, _sgm.tuoi_tu(nam_sinh, ngay_xem or config.hom_nay_vn()))):
        gy = _sgm.nt_goi_y_hoi(goc)
        kq.update(cau_tra_loi=cs["loi"], can_cu=[f"Nguồn: {cs['sach']} — phần hỏi đáp của sách."], xu_ly="hoi_dap_sach",
                  hoi_tiep=[*([gy] if gy else []), _HT_AN_DUONG()])
        return kq
    # Luật riêng của mảng (đứng trước lời từ chối chung): không chọn người theo tướng, không xem tướng người khác.
    if chung.co(t, [re.escape(k) for k in kb.tu_khoa("tuyen_dung")]):
        kq.update(cau_tra_loi=str(kb.mau("hoi", "tuyen_dung")), xu_ly="tu_choi_nhe")
        return kq
    if chung.co(t, [re.escape(k) for k in kb.tu_khoa("nguoi_khac")]):
        kq.update(cau_tra_loi=str(kb.mau("hoi", "nguoi_khac")), xu_ly="tu_choi_nhe")
        return kq
    if re.search(r"\bnot\b", t) and re.search(r"to (ra|len|nhanh)|lon (len|nhanh)|chay mau|doi mau|\bngua\b|\bloet", t):      # nốt ruồi đang đổi: chuyện của bác sĩ da liễu, không phải của sách tướng
        kq.update(cau_tra_loi=L("nt.hoi.not_doi", "Nốt ruồi to nhanh, đổi màu, ngứa hoặc chảy máu thì nên đi khám da liễu sớm, tốt nhất trong tuần này. "
                                "Xem tướng không trả lời được chuyện này; bác sĩ soi vài phút là biết. Khi đã khám xong, bạn cứ hỏi tiếp về ý nghĩa vị trí nốt ruồi."),
                  xu_ly="tu_choi_nhe")
        return kq
    if db == "tu_choi_nhe":
        kq.update(cau_tra_loi=chung.mau_tu_choi(goc, t, kinhdich_kb.mau("tu_choi") or ""), xu_ly="tu_choi_nhe")
        return kq
    if db == "dan_huong":
        kq.update(cau_tra_loi=chung.mau_dan_huong(t), xu_ly="dan_huong")
        return kq
    tl = calc.tra_loi_sach(tra_loi)
    khop = calc.khop_dac_diem(tl)
    # nốt ruồi
    if re.search(r"not ruoi|not\b|ruoi", t):
        ma = _khop_tu_khoa(t, kb.tu_khoa("not_ruoi")) or "chung"
        nr = kb.not_ruoi().get(ma) or kb.not_ruoi()["chung"]
        kq.update(cau_tra_loi=f"{nr['loi']} {kb.not_ruoi()['chung']['loi'] if ma != 'chung' else ''}".strip(),
                  can_cu=[L("nt.hoi.nguon_quan_niem", "Nguồn: {ten} — quan niệm, không phải dự báo.", ten=kb.ten_nguon(nr.get('nguon')))],
                  xu_ly="not_ruoi",
                  hoi_tiep=[*([L("nt.hoi.tiep.not_cam", "Nốt ruồi ở cằm?")] if ma != "cam" else [_HT_NAM_NAY()]),
                            *([L("nt.hoi.tiep.not_may", "Nốt ruồi trong lông mày?")] if ma != "long_may" else [_HT_NAM_NAY()])])
        return kq
    # tuổi / năm nay → lưu niên
    m = _TUOI.search(t) or _TUOI2.search(t)
    hoi_luu_nien = chung.co(t, [r"xem o dau", r"nhin vao dau", r"luu nien", r"tuoi .{0,12}(xem|nhin|bo vi|vi tri)", r"nam nay"])
    tuoi = int(m.group(1)) if m else _tuoi_mu_tu_ho_so(nam_sinh, ngay_xem) if hoi_luu_nien else None
    if tuoi and hoi_luu_nien:
        ln = luu_nien_nam(tuoi, gioi_tinh, tl, khop)
        if ln:
            cau_tl = _cau_luu_nien(kb.mau("nam_nay" if ln["quan_sat"] else "nam_nay_khong_quan_sat"), ln,
                                   tuoi=tuoi, quan_sat=_noi(ln["quan_sat"]))
            bc = ln.get("bai_ca")
            sach = L("nt.hoi.bai_ca", " {y} (Sách {sach} ghi: «{han}».)", y=bc['y'], sach=bc['sach'], han=bc['han']) if bc else ""      # WS-4
            kq.update(cau_tra_loi=f"{cau_tl}{sach} {kb.mau('luu_nien_giai_thich')}", vung=[ln["vung"]], bo_vi=ln["bo_vi"], xu_ly="luu_nien",
                      can_cu=[_can_cu_luu_nien(tuoi, ln)],
                      hoi_tiep=[L("nt.hoi.tiep.tuoi_sau", "Tuổi {tuoi} xem ở đâu?", tuoi=tuoi + 1), L("nt.hoi.tiep.an_duong_toi", "Ấn Đường của tôi nghĩa là gì?")])
            return kq
    # SX-C: câu hỏi nêu tên một KIỂU HÌNH sách xưa đặt ("mắt phượng", "mày kiếm"…) → bài thơ của đúng kiểu ấy (đã nói giảm).
    from app.luangiai import sach_ghi_mon  # noqa: PLC0415
    tuoi_ = sach_ghi_mon.tuoi_tu(nam_sinh, ngay_xem or config.hom_nay_vn())
    # Câu muốn sửa / phẫu thuật gương mặt ("nâng mũi thành mũi rồng") đi nhánh từ chối sửa tướng, không vào bài kiểu hình.
    sua_truoc = chung.co(t, [re.escape(k) for k in kb.tu_khoa("phau_thuat")]) or chung.co(t, [r"\bsua\b", r"\bdoi\b"])
    if not sua_truoc and (kh_ := sach_ghi_mon.nt_kieu_hinh(goc, tuoi_)):
        kq.update(cau_tra_loi=kh_["loi"], can_cu=[f"Nguồn: {kh_['sach']} — bài tả từng kiểu mày, mắt, mũi, tai, miệng."],
                  xu_ly="kieu_hinh", bo_vi=kh_["nhom"], hoi_tiep=[_HT_AN_DUONG(), _HT_NAM_NAY()])
        return kq
    # bộ vị / cung
    # Cung (tên riêng, dài) so trước bộ vị — "cung Tài Bạch" không được bắt thành "tai".
    # Chỉ khi câu có đúng chữ "cung" (so trên câu gốc còn dấu: "cũng" bỏ dấu cũng thành "cung").
    co_cung = bool(re.search(r"(?<![a-zà-ỹ])cung(?![a-zà-ỹ])", goc.lower()))
    ma_cung = _khop_tu_khoa(t, kb.tu_khoa("cung")) if co_cung else None
    ma_bv = (kb.cung()[ma_cung].get("bo_vi") or [None])[0] if ma_cung else _khop_tu_khoa(t, kb.tu_khoa("bo_vi"))
    sua = chung.co(t, [re.escape(k) for k in kb.tu_khoa("phau_thuat")])
    if sua and not ma_bv:
        kq.update(cau_tra_loi=L("nt.hoi.phau_thuat", "Mình không khuyên sửa gương mặt để 'đổi tướng'. Sách tướng xưa nói 'tướng tuỳ tâm sinh' — nét đổi theo thói quen; "
                                "chuyện thẩm mỹ là lựa chọn của bạn với bác sĩ, không liên quan tới vận."), xu_ly="phau_thuat")
        return kq
    if not ma_bv and (dd_ := sach_ghi_mon.nt_dang_dieu(goc, tuoi_)):
        kq.update(cau_tra_loi=dd_["loi"], can_cu=[f"Nguồn: {dd_['sach']} — phần bàn dáng đi, ngồi, nằm, ăn, nói, cười."],
                  xu_ly="dang_dieu", hoi_tiep=[_HT_AN_DUONG(), _HT_NAM_NAY()])
        return kq
    if not sua and (tt_ := sach_ghi_mon.nt_than_the(goc, tuoi_)):
        gy = sach_ghi_mon.nt_goi_y_hoi(goc)
        kq.update(cau_tra_loi=tt_["loi"], can_cu=[f"Nguồn: {tt_['sach']}."], xu_ly="than_the", hoi_tiep=[*([gy] if gy else []), _HT_AN_DUONG()])
        return kq
    if not ma_bv:
        kq.update(cau_tra_loi=str(kb.mau("hoi", "khong_hieu")), xu_ly="khong_hieu",
                  hoi_tiep=[_HT_AN_DUONG(), L("nt.hoi.tiep.not_cam", "Nốt ruồi ở cằm?"), L("nt.hoi.tiep.tuoi_35", "Năm nay tuổi 35 xem ở đâu?")])
        return kq
    bv = kb.bo_vi()[ma_bv]
    kq.update(bo_vi=ma_bv, vung=[bv.get("vung")])
    # phẫu thuật / sửa tướng → không khuyên sửa
    if sua:
        kq["cau_tra_loi"] = L("nt.hoi.phau_thuat_bv", "Mình không khuyên sửa gương mặt để 'đổi tướng'. {ten}: {nghia} Sách tướng xưa nói 'tướng tuỳ tâm sinh' — "
                              "nét đổi theo thói quen; chuyện thẩm mỹ là lựa chọn của bạn với bác sĩ, không liên quan tới vận.", ten=bv['ten'], nghia=bv['nghia'])
        kq["xu_ly"] = "phau_thuat"
        return kq
    dong = [str(kb.mau("hoi", "mo_ta_bo_vi")).format(ten=bv["ten"], vi_tri=bv["vi_tri"], nghia=bv["nghia"])]
    can_cu = []
    # Câu nêu rõ một NÉT ("sơn căn thấp") → lời của đúng nét ấy đứng đầu, dù người hỏi chưa khảo sát.
    net_dd = [kb.dac_diem()[m2] for m2 in calc.khop_dac_diem(net) if len(kb.dac_diem()[m2].get("dieu_kien", {})) == 1][:1] if net else []
    for dd in net_dd:
        dong.insert(0, L("nt.hoi.net", "Nét bạn hỏi ({t}): {n} Việc nên làm: {v}", t=dd["tieu_de"], n=dd["noi_dung"], v=dd["viec"]))
        can_cu.append(_can_cu_sach(dd) or "")
    rieng = [m2 for m2 in khop if kb.dac_diem()[m2]["bo_vi"] == ma_bv]
    if rieng:
        dong.append(str(kb.mau("hoi", "da_khao_sat")))
        for m2 in rieng[:3]:
            dd = kb.dac_diem()[m2]
            dong.append(L("nt.hoi.dac_diem", "{t} — {n} Việc nên làm: {v}", t=dd['tieu_de'], n=dd['noi_dung'], v=dd['viec']))
            can_cu.append(_can_cu_sach(dd) or "")
    elif not net_dd:
        dong.append(str(kb.mau("hoi", "chua_khao_sat")))
        c0 = next((c for c in kb.cau_hoi() if c["bo_vi"] == ma_bv), None)
        if c0:
            dong.append(str(kb.mau("hoi", "cach_quan_sat")).format(huong_dan=c0["huong_dan"]))
    if bv.get("he") and chung.co(t, [r"benh", r"suc khoe", r"dau", r"yeu"]):
        from app.kb import suc_khoe_kb  # noqa: PLC0415
        he = (suc_khoe_kb.he_hanh(bv["he"]) or {}).get("he") or bv["he"]
        dong.append(str(kb.mau("hoi", "khong_doan_benh")).format(he=he))
    if (them_ := sach_ghi_mon.nt_bo_vi(ma_bv, ma_cung, tuoi_)):          # SX-C: sách xưa ghi thêm về bộ vị / cung này
        dong.append(L("nt.hoi.sach_them", "Sách xưa ghi thêm về chỗ này (là lời chung của sách, không phải nhận xét về gương mặt bạn):"))
        dong += them_
    gy = sach_ghi_mon.nt_goi_y_hoi(goc)
    if ma_cung:        # vừa giải thích đúng cung ấy: gợi câu khác, không mời hỏi lại
        bv = {**bv, "cung": None}
    kq.update(cau_tra_loi=" ".join(dong), can_cu=[c for c in can_cu if c] or [L("nt.nguon", "Nguồn: {ten}", ten=kb.ten_nguon(kb.meta()['source_id']))],
              hoi_tiep=[L("nt.hoi.tiep.cung", "Cung {ten} nói về gì?", ten=kb.cung()[bv['cung']]['ten']) if bv.get("cung") in kb.cung() else _HT_AN_DUONG(),
                        _HT_NAM_NAY(), *([gy] if gy else [])])
    return kq
