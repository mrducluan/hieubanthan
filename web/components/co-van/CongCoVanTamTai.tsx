"use client";
// Cố vấn liên mảng Tam Tài (/co-van, tab "Hỏi quyết định" của /co-van-kinh-doanh) — làm lại sau review 2026-11-26:
// ba cách xem đọc riêng (không gộp mức), chỉ dùng phần miễn phí của các báo cáo nên trang miễn phí; câu về người khác,
// chuyện đã xảy ra, người dưới 16 tuổi, câu chưa rõ việc gì → chuyển hướng (engine quyết, web chỉ vẽ).
import { ChonGioiTinh } from "@/components/hoso/ChonGioiTinh";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowUpRight, CalendarClock, Compass, Layers, ListChecks, ShieldAlert, Sparkles, Target } from "lucide-react";
import Link from "@/components/khung/Lien";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import { KhungUngDungCoDien } from "@/components/luan-giai/CheDoDoc";
import { ViSao } from "@/components/luan-giai/HopNoiBat";
import type { Muc, UngDungCoDien } from "@/components/luan-giai/kieu";
import { ghi } from "@/lib/do-luong";
import { ONgaySinh } from "@/components/hoso/ONgaySinh";
import { postJson } from "@/lib/goi-api";
import { isoDuong, NGAY_TRONG, ngayDu, raDuong, tuIso, type NgayNhap } from "@/lib/ngay-nhap";
import { ngaySinhIso, NUOC_NGOAI, useHoSo } from "@/lib/hoso";
import { maNoiSinh, NOI_TRONG, ONoiSinhGon, type NoiSinhChon } from "@/components/huyen-hoc/ONoiSinhGon";
import { useHoSoNha } from "@/lib/ho-so-nha";
import { useMatBang } from "@/lib/mat-bang";
import { cn } from "@/lib/utils";
import { huongTuCuaHang, huongTuHoSoNha, type HuongChon } from "@/lib/huong-co-van";
import { cauTuUrl, layCauChoCoVan } from "@/lib/cau-hoi-co-van";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { dinhNgay } from "@/lib/dinh-dang";
import { HuongKhongGian, TEN_NGUON_HUONG, TEN_NGUON_HUONG_EN, type NguonHuong } from "./HuongKhongGian";
import { SoDoTamTaiSvg } from "./SoDoTamTaiSvg";

interface TruTamTai {
  ma: "nhan" | "thien" | "dia";
  ten_tru: string;
  nguon: string;
  muc: Muc | null;
  nhan_muc: string | null;
  nhan_xet: string;
  hanh_dong: string;
  can_cu: string[];
  lien_ket: { ten: string; duong: string };
  ma_mau: string;
  muc_tung_mon?: { tuvi: Muc | null; battu: Muc | null };
  nhan_tung_mon?: { tuvi: string | null; battu: string | null };
}

type Nhip = "day_manh" | "can_bang" | "phong_thu";

interface KetQuaTamTai {
  an_toan_chan?: { xu_ly: string; loai: string; cau_tra_loi: string };
  chuyen_huong?: { ly_do: string; cau: string; lien_ket: { ten: string; duong: string; mach?: string }[] };
  mach?: string;
  ten_mach?: string;
  lien_ket_mach?: { ten: string; duong: string };
  hieu_cau?: {
    cau: string;
    viec: { ma: string; ten: string; khong_gian: "mat_bang" | "nha_o" | "khong" };
    kieu: string;
    khung: { nam: number; thang: number | null; mac_dinh: boolean; nhan: string };
    ghi_chu: string | null;
  };
  tiep_theo?: { loai: "thang" | "nam"; nhan: string; cau: string }[];
  tra_loi?: {
    cau: string;
    nghieng: "thuan" | "can_nhac" | "chuan_bi";
    thang_hoi: { nhan: string; nhip: Nhip; cau: string } | null;
    tieu_de_dieu_kien: string;
    dieu_kien: string[];
    truoc_het: string;
    nen_giu: string;
    tieu_de_nen_giu: string;
    nhan_manh: string;
  };
  bac_dau_vao?: 1 | 2 | 3;
  lop_da_dung?: string[];
  goi_y_nang_bac?: { bac_tiep: 2 | 3; nhan: string; ly_do: string }[];
  can_bo_sung?: { loai: "mat_bang" | "nha_o"; nhan: string; ly_do: string; cach: string[] };
  ba_tru_tam_tai?: { nhan: TruTamTai; thien: TruTamTai; dia?: TruTamTai };
  bieu_do_ngu_hanh?: {
    nhat_chu: string;
    co_gio: boolean;
    hanh: { hanh_ma: string; ten: string; diem: number; ty_le: number; trang_thai: "thieu" | "vua" | "thua" }[];
  };
  thoi_gian?: {
    nam: number;
    so_thang?: number;
    luoi: { thang: string; nhip: Nhip }[];
    doan: { nhip: Nhip; nhan_nhip: string; nhan: string; ly_do: string; thang: string[]; thang_hoi: boolean }[];
    cach_lam: { nhip: Nhip; nhan_nhip: string; nhan: string; nen_lam: string }[];
    ngay_dep: { thang: string; ngay: string; am_lich: string; truc: string; ly_do: string }[];
  };
  doi_tac?: { tieu_de: string; vai_tro: string; hanh_manh: string; loi: string };
  ung_dung_co_dien?: UngDungCoDien;
  ket?: string;
}

const GOI_Y_DOI_SONG = [
  "Năm tới tôi có nên nghỉ việc ra làm riêng không?",
  "Đang có khoản tích luỹ nên đầu tư hay giữ tiền mặt?",
  "Gia đình định mua nhà chuyển chỗ ở cuối năm nay có thuận không?",
  "Vợ chồng dạo này hay căng thẳng vì chuyện nhỏ, làm sao hoà giải?",
  "Năm sau tôi có nên kết hôn không?",
  "Dạo này làm việc quá tải mất ngủ, nên lấy lại sức thế nào?",
];

const GOI_Y_DOI_SONG_EN = [
  "Should I leave my job to work for myself next year?",
  "With savings on hand, should I invest or hold cash?",
  "Is late this year favorable for buying a home and moving?",
  "My partner and I keep arguing over small things — how can we smooth things over?",
  "Should I get married next year?",
  "I have been overworked and losing sleep — how should I rebuild my stamina?",
];

const GOI_Y_KINH_DOANH = [
  "Quý tới có nên mở thêm chi nhánh hay giữ chắc điểm hiện tại?",
  "Tôi định hùn vốn mở quán với bạn thân, cần rào chắn điều gì?",
  "Có nên thuê mặt bằng mới để mở cửa hàng lúc này không?",
  "Đang kẹt dòng tiền công nợ, nên thu hẹp hay xoay vốn ngắn hạn?",
];

const GOI_Y_KINH_DOANH_EN = [
  "Next quarter, should I open another branch or stabilize my current location?",
  "I plan to pool capital with a close friend to open a shop — what safeguards should we set?",
  "Should I lease a new storefront right now?",
  "Cash flow is tight with receivables — should I scale down or arrange short-term working capital?",
];

const MAU_NHIP: Record<Nhip, string> = { day_manh: "bg-[rgb(var(--tot))]", can_bang: "bg-gold", phong_thu: "bg-[rgb(var(--chuy))]" };
const CHU_NHIP: Record<Nhip, string> = { day_manh: "font-semibold text-[rgb(var(--tot-chu))]", can_bang: "text-gold", phong_thu: "font-semibold text-[rgb(var(--chuy-chu))]" };
const MAU_NGHIENG: Record<string, string> = {
  thuan: "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]", can_nhac: "border-gold/45 bg-gold/10 text-gold", chuan_bi: "border-[rgb(var(--chuy)/0.55)] bg-[rgb(var(--chuy)/0.1)] text-[rgb(var(--chuy-chu))]",
};
const CHU_NGHIENG: Record<string, string> = { thuan: "Nghiêng về thuận", can_nhac: "Làm được, chọn thời điểm", chuan_bi: "Nên chuẩn bị thêm", chua_du: "Chưa đủ dữ kiện để nghiêng" };
const CHU_NGHIENG_EN: Record<string, string> = { thuan: "Leaning favorable", can_nhac: "Workable — pick the timing", chuan_bi: "Worth preparing more", chua_du: "Not enough data to lean" };

function mauMuc(m: Muc | null) {
  if (m === "thuan") return "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]";
  if (m === "can_chu_dong") return "border-[rgb(var(--chuy)/0.55)] bg-[rgb(var(--chuy)/0.1)] text-[rgb(var(--chuy-chu))]";
  if (m === "can_bang") return "border-gold/45 bg-gold/10 text-gold";
  return "border-line/70 bg-surface text-fg-muted";
}

const THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
/** "2027-08-03" → "Thứ Ba, 3/8/2027" (chỉ đổi cách viết ngày engine đã chọn). */
export function ngayVi(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return `${THU[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()]}, ${d}/${mo}/${y}`;
}

// Mạch của câu hỏi → mã ý định chung (y_dinh_chung.json) để khối cuối bài gợi đúng mảng khác cùng chuyện.
const Y_DINH_MACH: Record<string, string> = {
  su_nghiep_chuyen_viec: "cong_viec", tai_chinh_dau_tu: "kinh_doanh_tien", gop_von_hop_tac: "kinh_doanh_tien",
  nha_cua_mat_bang: "nha_cua", tinh_cam_cam_ket: "tinh_cam", gia_dao_hoa_giai: "gia_dinh", suc_ben_nang_luong: "suc_khoe",
  quyet_dinh_tong_hop: "thoi_diem",
};

// KT-2: việc mở cửa hàng, mở quán, mở chi nhánh, ra làm riêng, vay vốn là chuyện KINH DOANH — khối "xem thêm" trước đây theo
// mạch (công việc) nên người hỏi mở chi nhánh được gợi "gieo quẻ cho việc đi hay ở".
const Y_DINH_VIEC: Record<string, string> = {
  mo_cua_hang: "kinh_doanh_tien", mo_quan: "kinh_doanh_tien", mo_rong: "kinh_doanh_tien", ra_lam_rieng: "kinh_doanh_tien", vay_von: "kinh_doanh_tien",
  ky_hop_dong: "kinh_doanh_tien", tuyen_nguoi: "kinh_doanh_tien", dong_cua: "kinh_doanh_tien",
};

export function CongCoVanTamTai({ macDinhCheDo = "doi_song" }: { macDinhCheDo?: "doi_song" | "kinh_doanh" }) {
  const { ngonNgu, ma } = useNgonNgu();
  const en = ngonNgu === "en";
  const dg = useDuong();
  const [cauHoi, setCauHoi] = useState("");
  const [nsNhap, setNsNhap] = useState<NgayNhap>(NGAY_TRONG);
  const [ngayAmDoi, setNgayAmDoi] = useState("");   // ngày dương engine trả cho ngày âm vừa gửi
  const ngaySinh = isoDuong(nsNhap) || ngayAmDoi;
  const [gioiTinh, setGioiTinh] = useState<"nam" | "nu" | "">("");   // không chọn sẵn
  const [moBac2, setMoBac2] = useState(false);
  const [gioSinh, setGioSinh] = useState("");
  const [noiSinh, setNoiSinh] = useState<NoiSinhChon>(NOI_TRONG);
  const [moBac3, setMoBac3] = useState(false);
  // CV-2: hướng đã chọn trong phiên (đo / chọn / lấy từ hồ sơ). Hồ sơ cửa hàng + hồ sơ nhà trên máy tự được gửi kèm khi có.
  const [huongChon, setHuongChon] = useState<{ mat_bang?: HuongChon; nha?: HuongChon; nguon?: NguonHuong } | null>(null);
  const [doiHuong, setDoiHuong] = useState(false);
  const [nguonDia, setNguonDia] = useState<NguonHuong | null>(null);
  const hsNha = useHoSoNha();
  const hsCuaHang = useMatBang();
  const nhaHoSo = huongTuHoSoNha(hsNha);
  const cuaHangHoSo = huongTuCuaHang(hsCuaHang);
  const khungKq = useRef<HTMLDivElement | null>(null);
  const [nsDoiTac, setNsDoiTac] = useState<NgayNhap>(NGAY_TRONG);
  const [gioiTinhDoiTac, setGioiTinhDoiTac] = useState<"nam" | "nu" | "">("");
  const [dongYDoiTac, setDongYDoiTac] = useState(false);

  const hs = useHoSo();
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [kq, setKq] = useState<KetQuaTamTai | null>(null);
  useBatDauDoc("tam_tai", Boolean(kq?.tra_loi));

  // CV-3/CV-4: điền sẵn ô hỏi từ trang khác — câu NGƯỜI DÙNG GÕ đến qua sessionStorage (đọc một lần), câu gợi ý cố định qua ?cau=
  // (chỉ nhận câu thuộc danh mục). KHÔNG tự gửi, ô vẫn sửa được.
  useEffect(() => {
    try {
      const c = layCauChoCoVan() ?? cauTuUrl(new URLSearchParams(window.location.search).get("cau"));
      if (c) setCauHoi(c);
    } catch { /* bỏ qua */ }
  }, []);

  useEffect(() => {
    if (!hs) return;
    setNsNhap(tuIso(ngaySinhIso(hs)));
    if (hs.gioi_tinh === "nam" || hs.gioi_tinh === "nu") setGioiTinh(hs.gioi_tinh);
    if (hs.gio && hs.do_tin_gio !== "unknown") {
      setGioSinh(hs.gio);
      setMoBac2(true);
    }
    if (hs.noi_sinh) {
      setNoiSinh({
        tinh: hs.noi_sinh,
        ngoai: hs.noi_sinh === NUOC_NGOAI ? (hs.mui_gio ?? "") : "",
        vung: hs.noi_sinh !== NUOC_NGOAI && hs.vung ? hs.vung : "",
      });
    }
  }, [hs]);

  async function guiCoVan(ghiDe?: { mat_bang?: HuongChon; nha?: HuongChon; nguon?: NguonHuong; cau?: string }) {
    const cauGui = (ghiDe?.cau ?? cauHoi).trim();
    if (cauGui.length < 3 || !ngayDu(nsNhap) || dang) return;
    if (!gioiTinh) { setLoi(en ? "Please choose your gender." : "Bạn chọn thêm giới tính nhé."); return; }
    if (noiSinh.tinh === NUOC_NGOAI && !maNoiSinh(noiSinh)) {
      setLoi(en ? "Please choose your overseas birth city (or switch back to a Vietnam province)." : "Bạn chọn thêm thành phố sinh ở nước ngoài (hoặc đổi lại tỉnh/thành trong nước) nhé.");
      return;
    }
    const coDoiTac = moBac3 && ngayDu(nsDoiTac);
    if (coDoiTac && !dongYDoiTac) {
      setLoi(en ? "Please confirm the other person consented to using their birth date, or clear their birth date." : "Cần đánh dấu người liên quan đã đồng ý cho dùng ngày sinh, hoặc xoá ngày sinh người ấy.");
      return;
    }
    if (coDoiTac && !gioiTinhDoiTac) { setLoi(en ? "Please choose the other person's gender." : "Bạn chọn thêm giới tính người liên quan nhé."); return; }
    setDang(true);
    setLoi(null);
    // Ngày âm: engine đổi sang dương, chỉ khi bấm gửi.
    let ns = ngaySinh, nsB = isoDuong(nsDoiTac);
    try {
      const noi = noiSinh.tinh && noiSinh.tinh !== NUOC_NGOAI ? noiSinh.tinh : null;
      if (!ns) { ns = await raDuong(nsNhap, postJson, noi); setNgayAmDoi(ns); }
      if (coDoiTac && !nsB) nsB = await raDuong(nsDoiTac, postJson);
    } catch (er) { setDang(false); setLoi(er instanceof Error ? er.message : "Chưa đổi được ngày âm lúc này, thử lại sau."); return; }
    try {
      const coGio = moBac2 && /^([01]\d|2[0-3]):[0-5]\d$/.test(gioSinh.trim());
      const mb = ghiDe?.mat_bang ?? huongChon?.mat_bang ?? cuaHangHoSo;
      const nhaGui = ghiDe?.nha ?? huongChon?.nha ?? nhaHoSo;
      setNguonDia(ghiDe?.mat_bang ? (ghiDe.nguon ?? null) : huongChon?.mat_bang ? (huongChon.nguon ?? null) : cuaHangHoSo ? "ho_so_cua_hang"
        : ghiDe?.nha ? (ghiDe.nguon ?? null) : huongChon?.nha ? (huongChon.nguon ?? null) : nhaHoSo ? "ho_so_nha" : null);
      const body: Record<string, unknown> = {
        cau_hoi: cauGui,
        ngay_sinh: ns,
        gioi_tinh: gioiTinh,
        gio_sinh: coGio ? gioSinh.trim() : null,
        do_tin_gio: coGio ? "exact" : "unknown",
        // Mã tỉnh / "nuoc_ngoai" + mã thành phố — engine đổi giờ (khi có giờ) và chọn lịch âm / kinh tuyến theo nơi sinh.
        ...(maNoiSinh(noiSinh) ? {
          noi_sinh: noiSinh.tinh,
          ...(noiSinh.tinh === NUOC_NGOAI ? { mui_gio: noiSinh.ngoai } : {}),
          ...(noiSinh.vung ? { vung: noiSinh.vung } : {}),
        } : {}),
        nha: nhaGui ? { do_huong: nhaGui.do_huong, vai: "nha_o", ...(nhaGui.nam_xay ? { nam_xay: nhaGui.nam_xay } : {}) } : null,
        mat_bang: mb ? { do_huong: mb.do_huong, ...(mb.nam_xay ? { nam_xay: mb.nam_xay } : {}) } : null,
        doi_tac: coDoiTac
          ? { ngay_sinh: nsB, gioi_tinh: gioiTinhDoiTac, vai_tro: macDinhCheDo === "kinh_doanh" ? "gop_von" : "nguoi_thuong", dong_y_tu_nguyen: true }
          : null,
        che_do: macDinhCheDo,
      };
      const res = await fetch("/api/co-van", {
        method: "POST",
        headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": ma } : {}) },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as (KetQuaTamTai & { error?: string }) | null;
      if (!res.ok || !data) {
        setLoi(data?.error ?? (en ? "Could not load the advisor reading right now. Please try again in a moment." : "Chưa tải được lời cố vấn lúc này, bạn thử lại sau ít giây nhé."));
        return;
      }
      setKq(data);
      ghi("chart_interacted", {
        mo_dun: "tam_tai", kind: "co_van_xem", ket_qua: data.an_toan_chan ? data.an_toan_chan.xu_ly : data.chuyen_huong?.ly_do ?? data.mach ?? "",
        bac: data.bac_dau_vao ?? 0, viec: data.hieu_cau?.viec.ma ?? "", co_huong: Boolean(data.ba_tru_tam_tai?.dia), can_bo_sung: data.can_bo_sung?.loai ?? "",
      });
      setDoiHuong(false);
    } catch {
      setLoi(en ? "Connection was interrupted. Please check your internet and try again." : "Kết nối tạm gián đoạn, bạn kiểm tra mạng rồi thử lại nhé.");
    } finally {
      setDang(false);
    }
  }

  const dsGoiY = macDinhCheDo === "kinh_doanh" ? (en ? GOI_Y_KINH_DOANH_EN : GOI_Y_KINH_DOANH) : (en ? GOI_Y_DOI_SONG_EN : GOI_Y_DOI_SONG);
  const chuNghieng = en ? CHU_NGHIENG_EN : CHU_NGHIENG;
  const tenNguonHuong = en ? TEN_NGUON_HUONG_EN : TEN_NGUON_HUONG;
  const dinhNgayDep = (iso: string) => (en ? dinhNgay(iso, ma, "day_du") : ngayVi(iso));

  return (
    <div className="space-y-8" data-testid="cong-co-van-tam-tai">
      <form
        onSubmit={(e) => { e.preventDefault(); void guiCoVan(); }}
        className="rounded-2xl border border-line/80 bg-surface/40 p-4 sm:p-6"
        data-testid="co-van-form"
      >
        <label htmlFor="cv-cau-hoi" className="block text-sm font-medium text-fg">
          {en ? "What decision are you weighing or planning?" : "Điều bạn đang cân nhắc hoặc sắp quyết định"}
        </label>
        <textarea
          id="cv-cau-hoi"
          rows={2}
          value={cauHoi}
          onChange={(e) => setCauHoi(e.target.value)}
          placeholder={en ? "Example: Should I change jobs next year?" : "Ví dụ: Năm tới tôi có nên chuyển việc không?"}
          data-testid="co-van-o-cau-hoi"
          className="mt-2 w-full rounded-xl border border-line bg-bg/80 px-3.5 py-2.5 text-base text-fg placeholder:text-fg-faint focus:border-gold focus:outline-none"
        />
        <div className="mt-2.5 flex flex-wrap gap-1.5" data-testid="co-van-goi-y">
          {dsGoiY.map((g) => (
            <button key={g} type="button" onClick={() => setCauHoi(g)}
              className="rounded-full border border-line/70 bg-bg/50 px-3 py-1 text-xs text-fg-muted transition-colors hover:border-gold/50 hover:text-fg">
              {g}
            </button>
          ))}
        </div>

        {/* BẬC 1: NGÀY SINH, GIỚI TÍNH & NƠI SINH (tuỳ chọn — đổi lịch âm miền Nam trước 1975 / múi giờ nước ngoài) */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {!en ? <div className="sm:col-span-3" style={{ maxWidth: "27rem" }}><ONgaySinh id="cv" testId="co-van-ngay-sinh" nhan="Ngày sinh" lopNhan="text-xs font-medium text-fg-muted" gia={nsNhap} doi={(v) => { setNsNhap(v); setNgayAmDoi(""); }} lopO="h-11"><p className="text-xs text-fg-faint">Chưa biết giờ sinh vẫn xem được.</p></ONgaySinh></div> : <div>
            <label htmlFor="cv-ngay-sinh" className="block text-xs font-medium text-fg-muted">
              Birth date (Gregorian — works without birth time)
            </label>
            <input
              id="cv-ngay-sinh"
              type="date"
              required
              min="1930-01-01"
              max="2025-12-31"
              value={ngaySinh}
              onChange={(e) => setNsNhap(tuIso(e.target.value))}
              data-testid="co-van-ngay-sinh"
              className="mt-1 min-h-11 w-full rounded-xl border border-line bg-bg/80 px-3 text-sm text-fg focus:border-gold focus:outline-none"
            />
          </div>}
          <ChonGioiTinh id="cv-gioi-tinh" testId="co-van-gioi-tinh" {...(en ? { nhan: "Gender", chu: { nu: "Female", nam: "Male" } } : {})} gia={gioiTinh} doi={setGioiTinh} lopNhan="text-xs font-medium text-fg-muted" lopO="h-11" />
          <ONoiSinhGon id="cv" nhan={en ? "Birthplace (adjusts lunar date & timezone)" : "Nơi sinh (đổi lịch âm, múi giờ)"} giaTri={noiSinh} doi={setNoiSinh} en={en} lopO="h-11" />
        </div>

        {/* THANH MỞ BẬC 2 & BẬC 3 TUỲ CHỌN */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMoBac2((v) => !v)}
            data-testid="co-van-mo-bac-2"
            aria-expanded={moBac2}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              moBac2 ? "border-gold bg-gold/15 text-gold" : "border-line/80 text-fg-muted hover:text-fg",
            )}
          >
            <Layers className="size-3.5" aria-hidden />
            {moBac2
              ? (en ? "Using birth time (full 8-character BaZi & Zi Wei)" : "Đang dùng giờ sinh (Bát tự đủ tám chữ, Tử vi)")
              : (en ? "+ Add birth time (unlocks full BaZi & Zi Wei Dou Shu)" : "+ Thêm giờ sinh (mở Bát tự đủ tám chữ và Tử vi)")}
          </button>
          <button
            type="button"
            onClick={() => setMoBac3((v) => !v)}
            data-testid="co-van-mo-bac-3"
            aria-expanded={moBac3}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              moBac3 ? "border-gold bg-gold/15 text-gold" : "border-line/80 text-fg-muted hover:text-fg",
            )}
          >
            <Layers className="size-3.5" aria-hidden />
            {moBac3
              ? (en ? "Including a partner" : "Đang dùng người liên quan")
              : (en ? "+ Add a partner / co-founder (if doing this together)" : "+ Thêm đối tác / người thương (nếu việc này có người cùng làm)")}
          </button>
        </div>

        {moBac2 && (
          <div className="mt-3 rounded-xl border border-line/60 bg-bg/40 p-3.5 sm:max-w-xs" data-testid="co-van-khung-bac-2">
            <label htmlFor="cv-gio-sinh" className="block text-xs text-fg-muted">{en ? "Exact birth time (HH:MM)" : "Giờ sinh chính xác (HH:MM)"}</label>
            <input
              id="cv-gio-sinh"
              type="time"
              value={gioSinh}
              onChange={(e) => setGioSinh(e.target.value)}
              data-testid="co-van-gio-sinh"
              className="mt-1 min-h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-fg"
            />
          </div>
        )}

        {moBac3 && (
          <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-line/60 bg-bg/40 p-3.5 sm:grid-cols-3" data-testid="co-van-khung-bac-3">
            {!en ? <div className="sm:col-span-3" style={{ maxWidth: "27rem" }}><ONgaySinh id="cv-dt" testId="co-van-doi-tac-ngay" nhan="Ngày sinh đối tác / người thương" lopNhan="text-xs text-fg-muted" gia={nsDoiTac} doi={setNsDoiTac} lopO="h-11" /></div> : <div>
              <label htmlFor="cv-dt-ngay" className="block text-xs text-fg-muted">Partner&apos;s birth date</label>
              <input
                id="cv-dt-ngay"
                type="date"
                min="1930-01-01"
                max="2025-12-31"
                value={isoDuong(nsDoiTac)}
                onChange={(e) => setNsDoiTac(tuIso(e.target.value))}
                data-testid="co-van-doi-tac-ngay"
                className="mt-1 min-h-10 w-full rounded-lg border border-line bg-bg px-3 text-sm text-fg"
              />
            </div>}
            <ChonGioiTinh id="cv-dt-gt" nhan={en ? "Partner's gender" : "Giới tính người liên quan"} {...(en ? { chu: { nu: "Female", nam: "Male" } } : {})} gia={gioiTinhDoiTac} doi={setGioiTinhDoiTac} lopNhan="text-xs text-fg-muted" lopO="h-11" />
            {ngayDu(nsDoiTac) && (
              <label className="flex items-start gap-2 text-xs text-fg-muted sm:col-span-3">
                <input type="checkbox" checked={dongYDoiTac} onChange={(e) => setDongYDoiTac(e.target.checked)}
                  data-testid="co-van-doi-tac-dong-y" className="mt-0.5" />
                <span>{en
                  ? "This person has consented to using their birth date for this calculation. It is discarded right after computing — never stored or printed in the result."
                  : "Người này đã đồng ý cho dùng ngày sinh để tính. Ngày sinh chỉ gửi đi để tính rồi bỏ, không lưu, không in lại trong kết quả."}</span>
              </label>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={dang || cauHoi.trim().length < 3 || !ngayDu(nsNhap)}
            data-testid="co-van-nut-gui"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-bg transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <Sparkles className="size-4" aria-hidden />
            {dang ? (en ? "Reading three lenses…" : "Đang xem ba cách…") : (en ? "See three lenses" : "Xem ba cách nhìn")}
          </button>
          {macDinhCheDo === "doi_song" && (
            <Link href={dg("/co-van-kinh-doanh")} className="inline-flex items-center gap-1 text-xs font-medium text-gold hover:underline">
              <span>{en ? "For business owners and co-founders" : "Dành cho chủ cơ sở và người định góp vốn"}</span>
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </div>
        <p className="mt-3 text-xs text-fg-faint">{en ? "Free. Neither your question nor your birth date is stored. The system never decides for you." : "Miễn phí. Không lưu câu hỏi hay ngày sinh. Hệ thống không quyết thay bạn."}</p>
      </form>

      {loi && (
        <div role="alert" className="the-chuy flex items-center gap-2.5 rounded-xl border p-4 text-sm font-medium text-[rgb(var(--chuy-chu))]" data-testid="co-van-loi">
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          <span>{loi}</span>
        </div>
      )}

      {kq?.an_toan_chan && (
        <section className="the-chuy rounded-2xl border p-5" data-testid="co-van-an-toan">
          <p className="flex items-center gap-2 text-sm font-semibold text-[rgb(var(--chuy-chu))]"><ShieldAlert className="size-4" aria-hidden /> {en ? "First and foremost" : "Điều quan trọng trước tiên"}</p>
          <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-fg">{kq.an_toan_chan.cau_tra_loi}</p>
        </section>
      )}

      {kq?.chuyen_huong && (
        <section className="rounded-2xl border border-line/80 bg-surface/50 p-5" data-testid="co-van-chuyen-huong" data-ly-do={kq.chuyen_huong.ly_do}>
          <p className="text-base leading-relaxed text-fg">{kq.chuyen_huong.cau}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {kq.chuyen_huong.lien_ket.map((l) => (
              <Link key={l.duong + l.ten} href={dg(l.duong)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold hover:bg-gold/20">
                {l.ten} <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}

      {kq?.ba_tru_tam_tai && kq.tra_loi && kq.hieu_cau && (
        <div className="space-y-6" data-testid="co-van-ket-qua" ref={khungKq}>
          <div className="flex flex-wrap items-center gap-2 text-xs text-fg-muted" data-testid="co-van-hieu-cau">
            <Target className="size-3.5 text-gold" aria-hidden />
            <span>{kq.hieu_cau.cau}</span>
          </div>
          {kq.hieu_cau.ghi_chu && (
            <p className="the-chuy rounded-xl border px-4 py-2.5 text-xs font-medium text-[rgb(var(--chuy-chu))]" data-testid="co-van-ghi-chu-khung">{kq.hieu_cau.ghi_chu}</p>
          )}

          {/* CÂU TRẢ LỜI ĐỨNG ĐẦU — đúng việc, đúng khung thời gian, điều kiện và việc đầu tiên */}
          <section className="rounded-2xl border border-gold/45 bg-surface-2/50 p-5 sm:p-6" data-testid="co-van-tra-loi">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full border px-3 py-0.5 text-[11px] font-semibold", MAU_NGHIENG[kq.tra_loi.nghieng])}>{chuNghieng[kq.tra_loi.nghieng]}</span>
              <span className="text-[11px] uppercase tracking-wider text-gold">{kq.hieu_cau.viec.ten}</span>
            </div>
            <p className="mt-3 font-serif text-xl leading-snug text-fg sm:text-2xl" data-testid="co-van-tra-loi-cau">{kq.tra_loi.cau}</p>
            {kq.tra_loi.thang_hoi && (
              <p className={cn("mt-3 rounded-xl border px-4 py-2.5 text-sm leading-relaxed", MAU_NGHIENG[kq.tra_loi.thang_hoi.nhip === "day_manh" ? "thuan" : kq.tra_loi.thang_hoi.nhip === "phong_thu" ? "chuan_bi" : "can_nhac"])}
                data-testid="co-van-thang-hoi">{kq.tra_loi.thang_hoi.cau}</p>
            )}
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-medium text-fg"><ListChecks className="size-4 text-gold" aria-hidden /> {kq.tra_loi.tieu_de_dieu_kien}</h3>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-fg-muted" data-testid="co-van-dieu-kien">
                  {kq.tra_loi.dieu_kien.map((d) => (
                    <li key={d} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold/70" aria-hidden /><span>{d}</span></li>
                  ))}
                </ul>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-fg">{en ? "First step to take" : "Việc đầu tiên nên làm"}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fg-muted" data-testid="co-van-truoc-het">{kq.tra_loi.truoc_het}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-fg">{kq.tra_loi.tieu_de_nen_giu}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{kq.tra_loi.nen_giu}</p>
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-fg-faint">{kq.tra_loi.nhan_manh}</p>
          </section>

          {/* CV-4: thử khung khác — câu hỏi tiếp dựng sẵn (tháng thuận đầu tiên, năm kế tiếp), bấm là hỏi lại ngay */}
          {kq.tiep_theo && kq.tiep_theo.length > 0 && (
            <div className="flex flex-wrap items-center gap-2" data-testid="co-van-tiep-theo">
              <span className="text-xs text-fg-muted">{en ? "Try another timeframe:" : "Thử khung khác:"}</span>
              {kq.tiep_theo.map((t) => (
                <button key={t.cau} type="button" disabled={dang}
                  onClick={() => { ghi("chart_interacted", { mo_dun: "tam_tai", kind: "co_van_tiep_theo", loai: t.loai }); setCauHoi(t.cau); void guiCoVan({ cau: t.cau }); }}
                  className="min-h-10 rounded-full border border-gold/45 bg-gold/10 px-3.5 py-1.5 text-xs font-medium text-gold transition-colors hover:bg-gold/20 disabled:opacity-60">
                  {t.nhan}
                </button>
              ))}
            </div>
          )}

          {/* HƯỚNG: chỉ khi việc này đụng tới không gian — lấy từ hồ sơ trên máy, hoặc đo / chọn như ở Phong thuỷ */}
          {(kq.can_bo_sung || doiHuong) && kq.hieu_cau.viec.khong_gian !== "khong" && (
            <HuongKhongGian
              loai={(kq.can_bo_sung?.loai ?? kq.hieu_cau.viec.khong_gian) as "mat_bang" | "nha_o"}
              nhan={kq.can_bo_sung?.nhan ?? (en ? "Change direction" : "Đổi hướng")}
              lyDo={kq.can_bo_sung?.ly_do ?? (en ? "Choose another facing direction to refresh the Earth pillar — results update immediately." : "Chọn một hướng khác để xem lại phần Địa — kết quả cập nhật ngay.")}
              nhaHoSo={nhaHoSo}
              cuaHangHoSo={cuaHangHoSo}
              ngaySinh={ngaySinh}
              gioiTinh={gioiTinh || "nam"}
              onChon={(h, nguon) => {
                const loai = (kq.can_bo_sung?.loai ?? kq.hieu_cau?.viec.khong_gian) as "mat_bang" | "nha_o";
                const moi = loai === "mat_bang" ? { mat_bang: h, nguon } : { nha: h, nguon };
                setHuongChon((c) => ({ ...c, ...moi }));
                setDoiHuong(false);
                void guiCoVan(moi);
              }}
            />
          )}

          {/* DÒNG THỜI GIAN — chỉ năm / khung được hỏi; tháng giống nhau gộp lại */}
          {kq.thoi_gian && (
            <section className="rounded-2xl border border-line/70 bg-surface/40 p-4 sm:p-5" data-testid="co-van-nhip-12">
              <h3 className="flex items-center gap-2 font-serif text-lg text-fg"><CalendarClock className="size-4 text-gold" aria-hidden /> {en
                ? `Timing across ${kq.thoi_gian.so_thang ? `the next ${kq.thoi_gian.so_thang} months` : kq.hieu_cau.khung.mac_dinh ? "the next 12 months" : kq.thoi_gian.nam}`
                : `Thời điểm trong ${kq.thoi_gian.so_thang ? `${kq.thoi_gian.so_thang} tháng tới` : kq.hieu_cau.khung.mac_dinh ? "12 tháng tới" : `năm ${kq.thoi_gian.nam}`}`}</h3>
              <div className="mt-3 grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.max(1, kq.thoi_gian.luoi.length)}, minmax(0, 1fr))` }} role="img"
                aria-label={en ? "Monthly rhythm: jade is favorable, gold is steady, amber is take it slow" : "Nhịp từng tháng: xanh là thuận, vàng là đều nhịp, hổ phách là nên đi chậm"}>
                {kq.thoi_gian.luoi.map((t) => {
                  const hoi = kq.tra_loi?.thang_hoi?.nhan === t.thang;
                  return (
                    <div key={t.thang} className="text-center">
                      <div className={cn("h-7 rounded-md", MAU_NHIP[t.nhip], hoi && "ring-2 ring-fg ring-offset-2 ring-offset-bg")} />
                      <p className={cn("mt-1 text-[10px] tabular-nums", hoi ? "font-semibold text-fg" : "text-fg-faint")}>{t.thang.split("/")[0]}</p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 space-y-3">
                {kq.thoi_gian.cach_lam.map((c) => (
                  <div key={c.nhip} className="rounded-xl border border-line/60 bg-bg/50 p-3.5" data-testid={`co-van-nhip-${c.nhip}`}>
                    <p className={cn("text-sm font-semibold", CHU_NHIP[c.nhip])}>{c.nhan_nhip} · {c.nhan}</p>
                    <p className="mt-1 text-sm leading-relaxed text-fg">{c.nen_lam}</p>
                    <ul className="mt-2 space-y-1 text-xs text-fg-muted">
                      {kq.thoi_gian?.doan.filter((d) => d.nhip === c.nhip).map((d) => (
                        <li key={d.nhan + d.ly_do}><span className="font-medium text-fg">{d.nhan}</span>: {d.ly_do}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {kq.thoi_gian.ngay_dep.length > 0 && (
                <div className="mt-4" data-testid="co-van-ngay-dep">
                  <p className="text-sm font-medium text-fg">{en ? "Favorable dates in those months" : "Ngày hợp việc trong các tháng ấy"}</p>
                  <ul className="mt-1.5 space-y-1 text-xs text-fg-muted">
                    {kq.thoi_gian.ngay_dep.map((nd) => (
                      <li key={nd.ngay}><span className="font-medium text-fg">{dinhNgayDep(nd.ngay)}</span>{nd.am_lich ? (en ? (/^lunar\b/i.test(nd.am_lich) ? ` (${nd.am_lich})` : ` (lunar ${nd.am_lich})`) : ` (âm ${nd.am_lich})`) : ""} — {nd.ly_do}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* BA CÁCH NHÌN — mỗi cách một vai khác nhau; trụ Địa chỉ có khi việc đụng tới không gian và đã có hướng */}
          <SoDoTamTaiSvg
            tenMach={kq.hieu_cau?.viec.ten ?? kq.ten_mach}
            baTru={kq.ba_tru_tam_tai}
            onChonTru={(maTru) => ghi("chart_interacted", { mo_dun: "tam_tai", kind: "chon_dinh_tam_tai", tru: maTru })}
          />

          <div className={cn("grid grid-cols-1 gap-4", kq.ba_tru_tam_tai.dia ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
            {([kq.ba_tru_tam_tai.nhan, kq.ba_tru_tam_tai.thien, kq.ba_tru_tam_tai.dia] as const).filter((x): x is TruTamTai => Boolean(x)).map((tru) => (
              <section key={tru.ma} className="flex flex-col rounded-2xl border border-line/70 bg-surface/40 p-4" data-testid={`co-van-tru-${tru.ma}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-lg text-fg">{tru.ten_tru}</h3>
                  {tru.nhan_tung_mon && (tru.nhan_tung_mon.tuvi || tru.nhan_tung_mon.battu) ? (
                    <span className="flex flex-wrap gap-1">
                      {tru.nhan_tung_mon.tuvi && <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", mauMuc(tru.muc_tung_mon?.tuvi ?? null))}>{en ? "Zi Wei" : "Tử vi"} · {tru.nhan_tung_mon.tuvi}</span>}
                      {tru.nhan_tung_mon.battu && <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", mauMuc(tru.muc_tung_mon?.battu ?? null))}>{en ? "BaZi" : "Bát tự"} · {tru.nhan_tung_mon.battu}</span>}
                    </span>
                  ) : (
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-semibold", mauMuc(tru.muc))}>{tru.nhan_muc ?? (en ? "Unscored" : "Không chấm mức")}</span>
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-fg-faint">{en ? "Source:" : "Nguồn:"} {tru.nguon}</p>
                <p className="mt-2 text-sm leading-relaxed text-fg">{tru.nhan_xet}</p>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted"><span className="font-medium text-fg">{en ? "Suggested step: " : "Nên làm: "}</span>{tru.hanh_dong}</p>
                {tru.ma === "dia" && nguonDia && (
                  <p className="mt-2 text-[11px] text-fg-faint" data-testid="co-van-nguon-huong">
                    {en ? `Direction from ${tenNguonHuong[nguonDia]}. ` : `Hướng lấy từ ${tenNguonHuong[nguonDia]}. `}
                    <button type="button" onClick={() => setDoiHuong(true)} className="text-gold hover:underline" data-testid="co-van-doi-huong">{en ? "Change direction" : "Đổi hướng"}</button>
                  </p>
                )}
                {tru.can_cu.length > 0 && <ViSao canCu={tru.can_cu} />}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                  <Link href={dg(tru.lien_ket.duong)} className="inline-flex items-center gap-1 text-xs font-medium text-gold hover:underline">
                    {tru.lien_ket.ten} <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                  <KiemChung loai="doi_song" mau={tru.ma_mau} phai="tam_tai" />
                </div>
              </section>
            ))}
          </div>

          {kq.doi_tac && (
            <section className="rounded-2xl border border-line/70 bg-surface/40 p-4" data-testid="co-van-doi-tac">
              <h3 className="font-serif text-lg text-fg">{kq.doi_tac.tieu_de}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{kq.doi_tac.loi}</p>
            </section>
          )}

          {kq.bieu_do_ngu_hanh && (
            <details className="rounded-2xl border border-line/70 bg-surface/40 p-4" data-testid="co-van-ngu-hanh">
              <summary className="cursor-pointer font-serif text-lg text-fg">{en ? `Five Elements in your birth date · Day Master ${kq.bieu_do_ngu_hanh.nhat_chu}` : `Năm hành trong ngày sinh · Nhật chủ ${kq.bieu_do_ngu_hanh.nhat_chu}`}</summary>
              <p className="mt-2 text-xs text-fg-faint">{kq.bieu_do_ngu_hanh.co_gio
                ? (en ? "Full 8 characters (with birth time)" : "Đủ tám chữ (có giờ sinh)")
                : (en ? "6 characters (no birth time)" : "Sáu chữ (chưa có giờ sinh)")}</p>
              <div className="mt-3 space-y-1.5">
                {kq.bieu_do_ngu_hanh.hanh.map((h) => (
                  <div key={h.hanh_ma} className="flex items-center gap-2 text-xs">
                    <span className="w-12 text-fg">{h.ten}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-line/40">
                      <span className="block h-full rounded-full bg-gold/70" style={{ width: `${Math.min(100, h.ty_le)}%` }} />
                    </span>
                    <span className="w-12 text-right tabular-nums text-fg-muted">{h.ty_le}%</span>
                  </div>
                ))}
              </div>
            </details>
          )}

          {kq.ung_dung_co_dien && <KhungUngDungCoDien u={kq.ung_dung_co_dien} />}

          {kq.goi_y_nang_bac && kq.goi_y_nang_bac.length > 0 && (
            <section className="rounded-2xl border border-line/70 bg-bg/40 p-4 text-sm" data-testid="co-van-nang-bac">
              <p className="flex items-center gap-2 font-medium text-fg"><Layers className="size-4 text-gold" aria-hidden /> {en ? "Add details to unlock more lenses" : "Thêm dữ kiện để có thêm cách xem"}</p>
              <ul className="mt-2 space-y-1.5 text-xs text-fg-muted">
                {kq.goi_y_nang_bac.map((g) => <li key={g.nhan}><span className="font-medium text-fg">{g.nhan}</span> — {g.ly_do}</li>)}
              </ul>
            </section>
          )}

          {kq.lien_ket_mach && (
            <Link href={dg(kq.lien_ket_mach.duong)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-gold/50 bg-gold/10 px-4 py-2 text-sm font-medium text-gold hover:bg-gold/20">
              <Compass className="size-4" aria-hidden /> {en ? "Read deeper:" : "Xem kỹ hơn:"} {kq.lien_ket_mach.ten}
            </Link>
          )}
          {kq.ket && <p className="text-xs leading-relaxed text-fg-faint">{kq.ket}</p>}
          <CuoiBaiDoc moDun="tam_tai" maYDinh={Y_DINH_VIEC[kq.hieu_cau?.viec?.ma ?? ""] ?? Y_DINH_MACH[kq.mach ?? ""] ?? null}
            cauHoi={en ? "Did these three perspectives help you think through your decision?" : "Ba cách nhìn này có giúp bạn quyết định không?"} />
        </div>
      )}
    </div>
  );
}
