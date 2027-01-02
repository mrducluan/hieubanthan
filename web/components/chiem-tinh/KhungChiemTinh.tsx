"use client";
// Chặng 4.2 & Chặng 5 — Khung tương tác song ngữ (VI / EN) cho /chiem-tinh & /en/astrology:
//   - Vòng đơn Natal ↔ Vòng đôi Bi-Wheel Natal × Transit (chọn ngày xem vận hạn trực tiếp)
//   - Ma trận Lưới Góc Chiếu, Bản đồ 4 Nguyên tố × 3 Phẩm chất & Phẩm giá cổ điển Ptolemy, Đường thời gian Chu kỳ Đời
//   - Cầu nối Đông – Tây (đặt cạnh Bát tự & Tử vi, không gộp điểm CD-1)
//   - Tương tác 2 Bản đồ sao: Vòng đôi Góc chiếu chéo (Synastry) ↔ Bản đồ Điểm giữa (Composite Midpoint), bắt buộc đồng ý.
import { ChonGioiTinh } from "@/components/hoso/ChonGioiTinh";
import { D, maHien } from "@/components/khung/cau";
import { localeCua } from "@/lib/dinh-dang";
import { muiGioMay } from "@/lib/mui-gio-may";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Compass, Globe2, Hourglass, Layers3, Orbit, PieChart, Sparkles, Users } from "lucide-react";
import Link from "@/components/khung/Lien";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { ThanhMucLucNhanh } from "@/components/huyen-hoc/ThanhMucLucNhanh";
import { maNoiSinh, NOI_TRONG, ONoiSinhGon, type NoiSinhChon } from "@/components/huyen-hoc/ONoiSinhGon";
import { ghi } from "@/lib/do-luong";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { conThieuCho } from "@/components/hoso/NhapTungBuoc";
import { nhomNhap } from "@/lib/thu-nghiem-nhap";
import { caoDinhTren } from "@/lib/thanh-mang";
import { ONgaySinh } from "@/components/hoso/ONgaySinh";
import { postJson } from "@/lib/goi-api";
import { isoDuong, NGAY_TRONG, ngayDu, raDuong, tuIso, type NgayNhap } from "@/lib/ngay-nhap";
import { ngaySinhIso, NUOC_NGOAI, useHoSo } from "@/lib/hoso";
import { urlTheoNgonNgu } from "@/lib/ngon-ngu";
import { cn } from "@/lib/utils";
import { BanDoSaoSvg, ChuGiaiBanDo, MAU_GOC, type GocChieuBieuDo, type GocChieuCheoBieuDo, type HanhTinhBieuDo } from "./BanDoSaoSvg";
import { NutChiaSeBanDoSao, NutChiaSeHopDoiSao } from "./NutChiaSeSao";
import { TheMaySao } from "@/components/chia-se/TheMayMon";
import { BaoCaoSao } from "./BaoCaoSao";
import { CauNoiDongTay } from "./CauNoiDongTay";
import { NoiBatBanDo, type NoiBat } from "./NoiBatBanDo";
import { VongSaoNho } from "./VongSaoNho";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import { VongTuoi, type VongTuoiDl } from "./VongTuoi";
import { HaiVe, QuaNha, ThoiDiemTransit, ViecLam, type DocTransit, type KhungThoiGian } from "./KhungTransit";
import {
  HeTrucQuanChiemTinh,
  khoangMoc,
  type GocChieuDayDu,
  type MocChuKyDoi,
  type OHanhTinhMaTran,
} from "./HeTrucQuanChiemTinh";

interface HanhTinhChiTiet extends HanhTinhBieuDo {
  cung_ma: string;
  cung_ky_hieu: string;
  nha: number | null;
  pham_gia?: { ma: string; ten: string; giai_thich: string } | null;
  diem_sang: string;
  nen_de_y: string;
  viec_ung_dung: string;
  y_nha?: string | null;
  /** CT-NB: lời riêng của hành tinh ở đúng nhà này (engine cũ không có → dùng `y_nha`). */
  theo_nha?: { diem_sang: string; nen_de_y: string; viec_ung_dung: string; ma_mau?: string; phai?: string } | null;
}

interface KetQuaBanDo {
  chuyen_huong_tuoi?: { tuoi: number; thong_bao: string };
  phuong_phap_lich?: string;
  nguon_pham_gia?: string | null;
  co_gio_sinh?: boolean;
  dau_vao?: { ngay_sinh: string; gio_sinh?: string | null; ten_noi: string; utc_offset: number };
  he_nha?: { ma: string; ten: string; giai_thich: string; canh_bao_vi_do_cao: boolean };
  truc?: {
    asc: { kinh_do: number; do_cung: number; cung_ten: string; dien_giai: string };
    mc: { kinh_do: number; do_cung: number; cung_ten: string; dien_giai: string };
  } | null;
  nha?: { so: number; kinh_do: number; do_cung: number; cung_ten: string; cung_ky_hieu: string; ten_nha: string }[] | null;
  ghi_chu_mat_trang?: string | null;
  /** Thiếu giờ và Mặt Trăng đổi cung trong ngày (engine cũ không có → coi như có ghi chú là chưa chắc). */
  mat_trang_doi_cung?: boolean;
  hanh_tinh?: HanhTinhChiTiet[];
  noi_bat?: NoiBat | null;
  goc_chieu?: GocChieuDayDu[];
  tat_ca_goc_chieu?: GocChieuDayDu[];
  phan_bo_nguyen_to?: { lua: number; dat: number; khi: number; nuoc: number };
  phan_bo_pham_chat?: { thong_linh: number; kien_dinh: number; linh_hoat: number };
  ma_tran_nguyen_to_pham_chat?: OHanhTinhMaTran[][];
  van_han?: {
    ngay_xem: string;
    tuoi_nam: number;
    saturn_return: { ten: string; y_nghia: string; viec_nen_lam: string[]; goc_lech_tho_tinh: number };
    jupiter_return: { dien_giai: string; dang_trong_chu_ky?: boolean };
    /** CT-MOC: mốc chu kỳ đời vừa qua / sắp tới của chính người xem (engine chọn từ `moc_chu_ky_doi`). */
    moc_gan?: { vua_qua?: MocChuKyDoi | null; sap_toi?: MocChuKyDoi | null } | null;
    /** CT-VT: Mặt Trời quay về rơi nhà nào — vòng tuổi đang đi / sắp tới, lời engine soạn. */
    vong_tuoi?: VongTuoiDl | null;
    solar_return: {
      nam: number;
      thoi_diem_utc: string;
      nha_mat_troi_solar_return?: number | null;
      da_qua?: boolean;
      tiep_theo?: { nam: number; thoi_diem_utc: string; nha_mat_troi_solar_return?: number | null } | null;
      giai_thich: string;
    };
    transit_noi_bat: {
      transit: string;
      natal: string;
      ten_transit: string;
      ten_natal: string;
      ten_loai: string;
      sai_so: number;
      tinh_chat?: "thuan_nhip" | "co_xat_truong_thanh" | "hoi_tu";
      cach_doc: string;
      /** CT-NB đợt 3: xếp theo độ riêng (engine), ba mục đầu `top`; khung vào / chạm / ra sai số. */
      top?: boolean;
      khung?: KhungThoiGian | null;
      /** Giai đoạn của đợt (sắp chạm / đang chạm / giữa các lần / đang tách) — lời engine dựng từ ngày chạm đúng. */
      giai_doan?: { ma: string; loi: string; ngan?: string } | null;
      /** Mảng diễn ra: nhà hành tinh transit đi qua × nhà điểm gốc (cần giờ sinh). */
      noi_dien_ra?: { nha_transit: number; nha_goc: number; loi: string } | null;
      doc?: DocTransit | null;
    }[];
    qua_nha?: { hanh_tinh: string; ten: string; nha: number; nha_ngan?: string | null; doc?: DocTransit | null }[];
    hanh_tinh_transit?: HanhTinhBieuDo[];
    moc_chu_ky_doi?: MocChuKyDoi[];
  };
  cau_noi_dong_tay?: {
    nguyen_tac: { tieu_de: string; giai_thich: string };
    tom_tat_phuong_dong: string;
    tom_tat_phuong_tay: string;
    bon_chieu: { ma: string; ten: string; phuong_dong: string; phuong_tay: string }[];
  } | null;
}

interface KetQuaSynastry {
  ranh_gioi: { dong_y: string; khong_cham_diem: string };
  cac_chieu_tuong_tac: {
    ma: string;
    ten: string;
    goi_y_ung_xu: string; theo_goc?: string | null;
    goc_chieu: { nguoi_a: string; nguoi_b: string; ten_loai: string; sai_so: number; cach_doc: string }[];
  }[];
  vong_synastry?: {
    hanh_tinh_a: HanhTinhBieuDo[];
    hanh_tinh_b: HanhTinhBieuDo[];
    goc_cheo: {
      ma_a: string;
      ma_b: string;
      nguoi_a: string;
      nguoi_b: string;
      loai: string;
      ten_loai: string;
      sai_so: number;
      tinh_chat: "thuan_nhip" | "co_xat_truong_thanh" | "hoi_tu";
      cach_doc: string;
    }[];
  };
  ban_do_composite?: {
    khong_cham_diem: boolean;
    co_du_gio_hai_nguoi: boolean;
    mat_trang_khuyet_gio: boolean;
    gioi_thieu: string;
    luu_y_khuyet_gio?: string | null;
    sac_thai_mat_troi_chung: string;
    he_nha?: "whole_sign" | null;
    quy_uoc?: string | null;
    truc?: {
      asc: { kinh_do: number; do_cung: number; cung_ten: string; ghi_chu?: string | null };
      mc: { kinh_do: number; do_cung: number; cung_ten: string; ghi_chu?: string | null };
    } | null;
    nha?: { so: number; kinh_do: number; cung_ten: string; cung_ky_hieu: string; ten_nha: string }[] | null;
    hanh_tinh: (HanhTinhBieuDo & {
      cung_ma: string | null; cung_ky_hieu: string; nha: number | null;
      // Engine mới: Mặt Trăng chưa chắc cung khi thiếu giờ, điểm gần đối xung (engine cũ không có → coi như chắc).
      cung_chac?: boolean; ghi_chu?: string | null; khoang_kinh_do?: [number, number];
    })[];
    goc_chieu: (GocChieuBieuDo & { ten_diem_1: string; ten_diem_2: string; ten_loai: string; sai_so: number; cach_doc: string })[];
  };
}

type NguoiThe = { ngay_sinh: string; gio_sinh: string | null; noi_sinh: string; vung_vn?: "north" | "south" };

const KY_GOC: Record<string, string> = { trung_hop: "☌", luc_hop: "⚹", tam_hop: "△", vuong_goc: "□", doi_xung: "☍" };

const LOP_NHAN = "mb-2 block whitespace-nowrap text-xs font-medium text-fg-muted";
const LOP_O = "h-11 w-full rounded-xl border border-line bg-bg/70 px-3 text-sm text-fg";
const LOP_GOI_Y = "mt-1 text-[11px] leading-snug text-fg-faint";

/** Câu engine viết có khi mở đầu bằng đúng tiêu đề thẻ ("Cung Mọc Xử Nữ: …") → bỏ phần lặp. */
const boLapDau = (cau: string, tieu: string) => (cau.toLowerCase().startsWith(tieu.toLowerCase())
  ? cau.slice(tieu.length).replace(/^\s*[:：—-]\s*/, "").replace(/^./, (c) => c.toUpperCase()) : cau);

/** Hai trục: tiêu đề thẻ đã nêu "Cung Mọc · Xử Nữ" nên bỏ phần "Cung Mọc Xử Nữ:" ở đầu câu (mọi ngôn ngữ). */
const boTenTruc = (cau: string) => cau.replace(/^[^:：。.]{2,40}[:：]\s*/, "").replace(/^\p{Ll}/u, (c) => c.toLocaleUpperCase("vi"));

const moonChuaChac = (kq: KetQuaBanDo) => (kq.mat_trang_doi_cung ?? Boolean(kq.ghi_chu_mat_trang));

/** Ý E — "3 điểm nổi bật" ở đầu bản đồ sao, bằng lời thường: Mặt Trời, Mặt Trăng (chưa chắc cung khi thiếu giờ thì nói
 *  rõ), Cung Mọc khi có giờ — không có giờ thì góc chiếu sát nhất. Chỉ CHỌN câu engine đã viết, không tính gì. */
function BaDiemNoiBat({ kq, en }: { kq: KetQuaBanDo; en: boolean }) {
  const ht = kq.hanh_tinh ?? [];
  const mt = ht.find((p) => p.ma === "mat_troi");
  const mn = ht.find((p) => p.ma === "mat_trang");
  const goc = [...(kq.tat_ca_goc_chieu ?? kq.goc_chieu ?? [])].sort((a, b) => a.sai_so - b.sai_so)[0];
  const o: { ky: string; tieu: string; cau: string }[] = [];
  if (mt) o.push({ ky: "☉", tieu: en ? D("Sun in {0}", mt.cung_ten) : `Mặt Trời ở ${mt.cung_ten}`, cau: mt.diem_sang });
  if (mn) o.push(moonChuaChac(kq)
    ? { ky: "☽", tieu: en ? D("Moon: sign not certain") : "Mặt Trăng: chưa chắc cung", cau: en ? D("The Moon changed sign that day — add your birth time to pin it down.") : "Hôm ấy Mặt Trăng đổi cung — thêm giờ sinh để biết chắc." }
    : { ky: "☽", tieu: en ? D("Moon in {0}", mn.cung_ten) : `Mặt Trăng ở ${mn.cung_ten}`, cau: mn.diem_sang });
  if (kq.truc) o.push({ ky: "AC", tieu: en ? D("Rising sign {0}", kq.truc.asc.cung_ten) : `Cung Mọc ${kq.truc.asc.cung_ten}`, cau: boTenTruc(kq.truc.asc.dien_giai) });
  else if (goc) o.push({ ky: "∠", tieu: `${goc.ten_diem_1} — ${goc.ten_diem_2}`, cau: goc.cach_doc });
  if (!o.length) return null;
  return (
    <section aria-label={en ? D("Three highlights") : "Ba điểm nổi bật"} data-testid="ct-ba-diem">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">{en ? D("Three highlights of your chart") : "Ba điểm nổi bật trong bản đồ của bạn"}</p>
      <ul className="mt-2 grid gap-3 md:grid-cols-3">
        {o.map((x) => (
          <li key={x.tieu} className="rounded-2xl border border-gold/30 bg-gold/[0.05] p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-fg"><span className="text-gold" aria-hidden>{x.ky}</span>{x.tieu}</p>
            <p className="mt-1.5 leading-relaxed text-fg-muted">{boLapDau(x.cau, x.tieu)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Số độ theo cách viết Việt (dấu phẩy thập phân). Chỉ đổi cách hiển thị. */
export const doVi = (n: number): string => String(n).replace(".", ",");

/** Mốc Mặt Trời quay về đúng độ lúc sinh (Solar Return) — engine trả giờ UTC (và `tiep_theo` của năm tới khi mốc năm xem
 *  đã qua); ưu tiên mốc năm tới khi mốc năm nay đã qua. KM-TZ: hiển thị theo GIỜ MÁY người xem (`tz` IANA) — bản Việt kèm
 *  giờ Việt Nam trong ngoặc khi máy ở múi giờ khác; không có `tz` → giờ Việt Nam (bản Việt) / UTC (bản Anh) như trước. */
export function loiSolarReturn(
  sr: { thoi_diem_utc: string; da_qua?: boolean; tiep_theo?: { thoi_diem_utc: string } | null },
  ngayXem: string,
  en: boolean,
  tz: string | null = null,
): string {
  const t = new Date(sr.thoi_diem_utc);
  if (Number.isNaN(t.getTime())) return "";
  const vnMay = !tz || tz === "Asia/Ho_Chi_Minh" || tz === "Asia/Saigon";
  const fmtEn = (d: Date) => {
    const o = (z: string) => new Intl.DateTimeFormat(localeCua(maHien()), { timeZone: z, dateStyle: "long", timeStyle: "short" }).format(d);
    return tz ? D("{0} (your local time; {1} UTC)", o(tz), o("UTC")) : `${o("UTC")} UTC`;
  };
  const fmtViTz = (d: Date, z: string) => {
    const gio = new Intl.DateTimeFormat("vi-VN", { timeZone: z, hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
    const ngay = new Intl.DateTimeFormat("vi-VN", { timeZone: z, day: "numeric", month: "numeric", year: "numeric" }).format(d);
    return `${gio} ngày ${ngay}`;
  };
  const fmtVi = (d: Date) => (vnMay ? `${fmtViTz(d, "Asia/Ho_Chi_Minh")} (giờ Việt Nam)`
    : `${fmtViTz(d, tz!)} (giờ nơi bạn ở; ${fmtViTz(d, "Asia/Ho_Chi_Minh")} giờ Việt Nam)`);
  const tTiep = sr.tiep_theo?.thoi_diem_utc ? new Date(sr.tiep_theo.thoi_diem_utc) : null;
  if (tTiep && !Number.isNaN(tTiep.getTime())) {
    if (en) {
      return D("Next Solar Return (the Sun back at its birth degree): {0} — starts your next solar year (current solar year started {1}).", fmtEn(tTiep), fmtEn(t));
    }
    return `Mặt Trời quay về đúng độ lúc bạn sinh lần tới: ${fmtVi(tTiep)} — mở đầu vòng tuổi mới (vòng hiện tại đã bắt đầu từ ${fmtVi(t)}).`;
  }
  const qua = sr.da_qua ?? t.getTime() < new Date(`${ngayXem}T12:00:00Z`).getTime();
  if (en) {
    return qua ? D("Solar Return (the Sun back at its birth degree): {0} — your current solar year started then.", fmtEn(t))
      : D("Solar Return (the Sun back at its birth degree): {0} — your new solar year starts then.", fmtEn(t));
  }
  return `Mặt Trời quay về đúng độ lúc bạn sinh: ${fmtVi(t)} — ${qua ? "vòng tuổi mới của bạn đã bắt đầu từ lúc ấy" : "vòng tuổi mới bắt đầu từ lúc ấy"}.`;
}

export function KhungChiemTinh() {
  const { ngonNgu, ban } = useNgonNgu();      // ba bản Hán / Hàn: chưa có trang nhận thẻ nên không bày nút chia sẻ
  const d = useDuong();
  const en = ngonNgu === "en";
  const hs = useHoSo();
  const dc = (n: number) => (en ? String(n) : doVi(n));
  const [tab, setTab] = useState<"ban_do" | "cau_noi" | "hop_doi">("ban_do");
  const [cheDoVong, setCheDoVong] = useState<"natal" | "biwheel">("natal");
  const [cheDoHopDoi, setCheDoHopDoi] = useState<"synastry" | "composite">("synastry");

  // Không điền sẵn ngày / giờ của ai khác: giờ bịa = Cung Mọc và 12 nhà bịa. Có hồ sơ thì lấy từ hồ sơ (bên dưới).
  const [nsNhap, setNsNhap] = useState<NgayNhap>(NGAY_TRONG);
  const ngaySinh = isoDuong(nsNhap);   // đang nhập âm lịch → "" cho tới khi bấm lập (engine đổi)
  const [gioSinh, setGioSinh] = useState("");
  const [gioiTinh, setGioiTinh] = useState<"nam" | "nu" | "">("");   // không chọn sẵn: bấm lướt là ra kết quả của người khác
  const [noiSinh, setNoiSinh] = useState<NoiSinhChon>(NOI_TRONG);
  const [heNha, setHeNha] = useState<"whole_sign" | "placidus">("whole_sign");
  const [ngayXem, setNgayXem] = useState("");
  const [tuLap, setTuLap] = useState(false);

  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const [kq, setKq] = useState<KetQuaBanDo | null>(null);
  const [htChon, setHtChon] = useState<string | null>("mat_troi");
  const [loiTransit, setLoiTransit] = useState<string | null>(null);
  // Lượt gọi mới nhất (bỏ phản hồi về muộn của lượt cũ) + thân yêu cầu của bản đồ ĐANG HIỆN (đổi ngày vận hạn chỉ thay
  // ngày xem, không đọc lại form đang sửa dở) + hẹn giờ chờ người dùng gõ xong ngày.
  const luotRef = useRef(0);
  const thanDaLapRef = useRef<{ than: Record<string, unknown>; nguoi: NguoiThe } | null>(null);
  const henTransitRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Thân yêu cầu của bản đồ đang hiện, dạng state để báo cáo (CT-DB) tải lại khi lập bản đồ mới.
  const [thanBaoCao, setThanBaoCao] = useState<Record<string, unknown> | null>(null);
  useEffect(() => () => { if (henTransitRef.current) clearTimeout(henTransitRef.current); }, []);
  const [capGocChon, setCapGocChon] = useState<[string, string] | null>(null);
  // Lớp hiển thị trên vòng: người xem tự tắt Nhà / Góc chiếu cho vòng thoáng (chỉ là bật tắt vẽ, không đổi dữ liệu).
  const [hienNha, setHienNha] = useState(true);
  const [hienGoc, setHienGoc] = useState(true);
  // Chọn một cặp góc chiếu ở xa vòng (lưới, danh sách sát nhất) → nút nổi đưa về vòng để thấy cặp đang sáng.
  const [vongTrongMan, setVongTrongMan] = useState(true);
  // UI-CT4 ý 3: vòng nhỏ chỉ hiện sau khi người đọc tự chọn hành tinh / cặp góc ở phần xa vòng lớn; đóng thì ẩn tới lần chọn sau.
  const [nhoKich, setNhoKich] = useState(false);
  useEffect(() => {
    const el = document.getElementById("ct-ban-do");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVongTrongMan(Boolean(e?.isIntersecting)), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [kq, tab]);
  // Chọn hành tinh trên vòng → dải chip ngang cuộn tới chip đó (chỉ cuộn dải, không cuộn trang).
  const dayChipRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const day = dayChipRef.current;
    const chip = day?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!day || !chip || day.scrollWidth <= day.clientWidth) return;
    const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    day.scrollTo({ left: Math.max(0, chip.offsetLeft - (day.clientWidth - chip.offsetWidth) / 2), behavior: giam ? "auto" : "smooth" });
  }, [htChon, kq]);

  // Synastry & Composite state
  const [nsDoiTac, setNsDoiTac] = useState<NgayNhap>(NGAY_TRONG);
  const [gioDoiTac, setGioDoiTac] = useState("");
  const [noiDoiTac, setNoiDoiTac] = useState<NoiSinhChon>(NOI_TRONG);
  const [dongYDoiTac, setDongYDoiTac] = useState(false);
  const [dangTaiSyn, setDangTaiSyn] = useState(false);
  const [loiSyn, setLoiSyn] = useState<string | null>(null);
  const [kqSyn, setKqSyn] = useState<KetQuaSynastry | null>(null);
  const [vaoBanDo, setVaoBanDo] = useState<{ nguoi: NguoiThe; gioiTinh: "nam" | "nu" } | null>(null);
  const [vaoSyn, setVaoSyn] = useState<{ a: NguoiThe; b: NguoiThe } | null>(null);

  useEffect(() => { if (window.location.hash === "#hop-doi") setTab("hop_doi"); }, []);
  // Máy chậm: gõ ngày / giờ trước khi trang chạy xong thì giá trị bị xoá im lặng, nút "Lập bản đồ" tắt mãi → khoá ô tới lúc sẵn sàng.
  const [sanSang, setSanSang] = useState(false);
  // NHAP-CHUNG: điện thoại, bản Việt, hồ sơ chưa có hoặc còn thiếu → cùng màn nhập từng câu như mọi mảng; lưu xong thì bản đồ tự lập (useEffect bên dưới).
  const [tungBuoc, setTungBuoc] = useState(false);
  useEffect(() => { setSanSang(true); setTungBuoc(!en && !ban && nhomNhap() === "buoc"); }, [en, ban]);
  // Vừa trả lời xong các câu → đưa bản đồ lên đầu màn, không để người đọc đứng lại ở form giờ sinh.
  const vuaNhap = useRef(false);
  const dauKq = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!kq || !vuaNhap.current) return;
    vuaNhap.current = false;
    window.setTimeout(() => window.scrollBy({ top: (dauKq.current?.getBoundingClientRect().top ?? 0) - caoDinhTren() - 12, behavior: "instant" as ScrollBehavior }), 120);
  }, [kq]);
  // Gate 1: bắt đầu đọc khi bản đồ sao hiện; "đọc xong" + góp ý + lối đi tiếp ở cuối khung (CuoiBaiDoc).
  useBatDauDoc("chiem_tinh", Boolean(kq?.hanh_tinh));

  const loiNoiSinh = en ? D("Please select a birthplace (for births outside Vietnam, pick a city from the suggestions) so time zone and coordinates are exact.") : "Hãy chọn nơi sinh (sinh ở nước ngoài thì chọn thành phố trong gợi ý) để tính đúng giờ và vị trí.";

  useEffect(() => {
    if (!hs) return;
    setNsNhap(tuIso(ngaySinhIso(hs)));
    // Hồ sơ "không biết giờ" lưu giờ đại diện 12:00 — KHÔNG dùng: để trống thì engine không lập Cung Mọc, 12 nhà.
    setGioSinh(hs.gio && hs.do_tin_gio !== "unknown" ? hs.gio : "");
    if (hs.gioi_tinh === "nam" || hs.gioi_tinh === "nu") setGioiTinh(hs.gioi_tinh);
    if (hs.noi_sinh) {
      setNoiSinh({
        tinh: hs.noi_sinh,
        ngoai: hs.noi_sinh === NUOC_NGOAI ? (hs.mui_gio ?? "") : "",
        vung: hs.noi_sinh !== NUOC_NGOAI && hs.vung ? hs.vung : "",
      });
      setTuLap(true);   // có hồ sơ đủ nơi sinh → tự lập bản đồ một lần, như các trang công cụ khác
    }
  }, [hs]);
  useEffect(() => {
    if (!tuLap || !ngaySinh || !maNoiSinh(noiSinh)) return;
    setTuLap(false);
    void goiBanDo();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chạy đúng một lần sau khi form nhận hồ sơ
  }, [tuLap, ngaySinh, noiSinh]);

  async function guiBanDo(than: Record<string, unknown>, nguoi: NguoiThe, laTransit: boolean) {
    const luot = ++luotRef.current;
    setDangTai(true);
    if (laTransit) setLoiTransit(null); else setLoi(null);
    try {
      const res = await fetch(urlTheoNgonNgu("/api/chiem-tinh/ban-do"), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(en ? { "x-ngon-ngu": maHien() } : {}),
        },
        body: JSON.stringify(than),
      });
      const body = await res.json().catch(() => ({}));
      if (luot !== luotRef.current) return;   // đã có lượt mới hơn
      if (!res.ok) {
        const thongBao = body.error ?? (en ? D("Could not compute the birth chart right now.") : "Chưa lập được bản đồ sao lúc này.");
        if (laTransit) setLoiTransit(thongBao); else setLoi(thongBao);
        return;
      }
      const duLieu = body as KetQuaBanDo;
      setKq(duLieu);
      if (!laTransit) {
        thanDaLapRef.current = { than, nguoi };
        setThanBaoCao(than);
        // Đổi hồ sơ gốc A → xoá kết quả Hợp đôi cũ (tránh lệch dữ liệu giữa Tab 1 và Tab 3)
        setKqSyn(null);
        setVaoSyn(null);
        setVaoBanDo({ nguoi, gioiTinh: than.gioi_tinh as "nam" | "nu" });
        if (duLieu.van_han?.ngay_xem) setNgayXem(duLieu.van_han.ngay_xem);
        ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "lap_ban_do", co_gio: Boolean(than.gio_sinh), he_nha: String(than.he_nha) });
      } else {
        ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "doi_ngay_van_han" });
      }
    } catch {
      if (luot !== luotRef.current) return;
      const thongBao = en ? D("Temporary connection issue.") : "Mất kết nối tạm thời.";
      if (laTransit) setLoiTransit(thongBao); else setLoi(thongBao);
    } finally {
      if (luot === luotRef.current) setDangTai(false);
    }
  }

  /** Ngày dương của ô nhập; ngày âm hỏi engine (chỉ khi bấm nút). Không đổi được → báo lỗi, trả "". */
  async function ngayDuong(v: NgayNhap, noi: NoiSinhChon, bao: (l: string) => void): Promise<string> {
    try { return await raDuong(v, postJson, noi.tinh && noi.tinh !== NUOC_NGOAI ? noi.tinh : null); }
    catch (er) { bao(er instanceof Error ? er.message : "Chưa đổi được ngày âm lúc này, thử lại sau."); return ""; }
  }

  async function goiBanDo() {
    const ma = maNoiSinh(noiSinh);
    if (!ma) { setLoi(loiNoiSinh); return; }
    if (!gioiTinh) { setLoi(en ? D("Please choose your gender.") : "Hãy chọn giới tính."); return; }
    const ns = ngaySinh || await ngayDuong(nsNhap, noiSinh, setLoi);
    if (!ns) return;
    const nguoi: NguoiThe = { ngay_sinh: ns, gio_sinh: gioSinh || null, noi_sinh: ma, ...(noiSinh.vung ? { vung_vn: noiSinh.vung } : {}) };
    const than: Record<string, unknown> = {
      ...nguoi,
      gioi_tinh: gioiTinh,
      he_nha: heNha,
      kem_cau_noi_dong_tay: true,
    };
    void guiBanDo(than, nguoi, false);
  }

  // Đổi ngày vận hạn: chờ người dùng gõ xong (năm gõ dở như "0002" vẫn là ngày hợp lệ của ô date), kiểm phạm vi lịch,
  // rồi gọi lại với ĐÚNG thân của bản đồ đang hiện.
  function doiNgayVanHan(v: string) {
    setNgayXem(v);
    if (henTransitRef.current) clearTimeout(henTransitRef.current);
    const goc = thanDaLapRef.current;
    if (!goc || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    const nam = Number(v.slice(0, 4));
    if (nam < 1926 || nam > 2049) {
      setLoiTransit(en ? D("Transit date must be between 1926 and 2049.") : "Ngày xem vận hạn cần nằm trong 1926–2049.");
      return;
    }
    setLoiTransit(null);
    henTransitRef.current = setTimeout(() => { void guiBanDo({ ...goc.than, ngay_xem: v }, goc.nguoi, true); }, 450);
  }

  function lapBanDo(e: React.FormEvent) {
    e.preventDefault();
    void goiBanDo();
  }

  async function soiSynastry(e: React.FormEvent) {
    e.preventDefault();
    if (!dongYDoiTac) {
      setLoiSyn(
        en ? D("Please confirm that the other person has voluntarily consented to sharing their birth date.") : "Vui lòng tích xác nhận người liên quan đã tự nguyện đồng ý chia sẻ ngày sinh.",
      );
      return;
    }
    // Người A = bản đồ ĐANG HIỆN (không phải form đang sửa dở); chưa lập bản đồ thì lấy theo form.
    const maA0 = maNoiSinh(noiSinh);
    const nsA = thanDaLapRef.current ? "" : ngaySinh || (ngayDu(nsNhap) ? await ngayDuong(nsNhap, noiSinh, setLoiSyn) : "");
    const nguoiA: NguoiThe | null = thanDaLapRef.current?.nguoi
      ?? (maA0 ? { ngay_sinh: nsA, gio_sinh: gioSinh || null, noi_sinh: maA0, ...(noiSinh.vung ? { vung_vn: noiSinh.vung } : {}) } : null);
    const maB = maNoiSinh(noiDoiTac);
    if (!nguoiA || !maB) { setLoiSyn(loiNoiSinh); return; }
    const nsB = await ngayDuong(nsDoiTac, noiDoiTac, setLoiSyn);
    if (!nsB) return;
    const nguoiB: NguoiThe = { ngay_sinh: nsB, gio_sinh: gioDoiTac || null, noi_sinh: maB, ...(noiDoiTac.vung ? { vung_vn: noiDoiTac.vung } : {}) };
    setDangTaiSyn(true);
    setLoiSyn(null);
    try {
      const res = await fetch(urlTheoNgonNgu("/api/chiem-tinh/hop-doi"), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(en ? { "x-ngon-ngu": maHien() } : {}),
        },
        body: JSON.stringify({
          nguoi_a: nguoiA,
          nguoi_b: nguoiB,
          dong_y_tu_nguyen: true,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoiSyn(body.error ?? (en ? D("Could not compare the two charts right now.") : "Chưa đối chiếu được hai bản đồ sao."));
        return;
      }
      setKqSyn(body as KetQuaSynastry);
      setVaoSyn({ a: nguoiA, b: nguoiB });
      // Chỉ mã: có giờ hai bên hay không (không ngày sinh, không nơi sinh).
      ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "hop_doi", co_gio_a: Boolean(nguoiA.gio_sinh), co_gio_b: Boolean(nguoiB.gio_sinh) });
    } catch {
      setLoiSyn(en ? D("Temporary connection issue.") : "Mất kết nối tạm thời.");
    } finally {
      setDangTaiSyn(false);
    }
  }

  const chiTietChon = kq?.hanh_tinh?.find((p) => p.ma === htChon) ?? kq?.hanh_tinh?.[0] ?? null;
  // Góc chiếu của hành tinh đang xem, sát nhất trước (dữ liệu engine, web chỉ lọc + xếp).
  const noiVoi = chiTietChon
    ? (kq?.tat_ca_goc_chieu ?? kq?.goc_chieu ?? [])
      .filter((g) => g.diem_1 === chiTietChon.ma || g.diem_2 === chiTietChon.ma)
      .sort((a, b) => a.sai_so - b.sai_so)
      // Cặp đang chọn ở lưới / danh sách (có dính hành tinh này) luôn được giữ trong 4 dòng.
      .filter((g, i, ds) => i < 4 || (capGocChon != null && capGocChon.includes(g.diem_1) && capGocChon.includes(g.diem_2) && !ds.slice(0, 4).includes(g)))
      .slice(0, 5)
    : [];
  const gocCheoTransit: GocChieuCheoBieuDo[] =
    kq?.van_han?.transit_noi_bat?.map((t) => ({
      diem_ngoai: t.transit,
      diem_trong: t.natal,
      tinh_chat: t.tinh_chat ?? "hoi_tu",
    })) ?? [];

  // Cung Mọc / Thiên Đỉnh — hai thẻ dựng một lần, đặt hai chỗ theo cỡ màn hình (lớp `lop` quyết chỗ nào hiện).
  const khoiTruc = (lop: string) => kq?.truc && (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", lop)}>
      <div className="rounded-xl border border-gold/40 bg-gold/5 p-4 text-sm">
        <p className="font-semibold text-gold">
          {en ? D("Ascendant") : "Cung Mọc"} · {kq.truc.asc.cung_ten} ({en ? kq.truc.asc.do_cung : doVi(kq.truc.asc.do_cung)}°)
        </p>
        <p className="mt-1.5 leading-relaxed text-fg">{boTenTruc(kq.truc.asc.dien_giai)}</p>
      </div>
      <div className="rounded-xl border border-jade/40 bg-jade/5 p-4 text-sm">
        <p className="font-semibold text-jade">
          {en ? D("Midheaven (MC)") : "Thiên Đỉnh"} · {kq.truc.mc.cung_ten} ({en ? kq.truc.mc.do_cung : doVi(kq.truc.mc.do_cung)}°)
        </p>
        <p className="mt-1.5 leading-relaxed text-fg">{boTenTruc(kq.truc.mc.dien_giai)}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6" data-testid="khung-chiem-tinh">
      {/* FORM LẬP BẢN ĐỒ SAO GỐC */}
      {tungBuoc && hs !== undefined && conThieuCho(hs, "day_du") ? (
        <section className="rounded-3xl border border-gold/45 bg-surface/40 p-3.5" aria-label="Lập bản đồ sao của bạn" data-testid="ct-nhap-buoc">
          <NhapHoSo macDinh={hs} can="day_du" moDun="chiem_tinh" nutGui="Lập bản đồ sao" onXong={() => { vuaNhap.current = true; /* hồ sơ vừa lưu → bản đồ tự lập ở trên */ }} />
        </section>
      ) : <form onSubmit={lapBanDo} className="rounded-2xl border border-line/80 bg-surface/40 p-5 sm:p-6" data-testid="ct-form">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-serif text-lg text-fg">{en ? D("Your birth details") : "Thông tin lúc sinh"}</h2>
          <p className="text-sm text-fg-muted">
            {en ? D("The more exact the birth time, the more exact the Rising sign and 12 houses.") : "Giờ sinh càng đúng, Cung Mọc và 12 nhà càng chính xác."}
          </p>
        </div>
        <div className={cn("grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-12", !en && "items-end")}>
          <div className="sm:col-span-2 lg:col-span-4">
            {!en ? <ONgaySinh id="ct" testId="ct-ngay-sinh" nhan="Ngày sinh" lopNhan="text-xs font-medium text-fg-muted" gia={nsNhap} doi={setNsNhap} lopO="h-11 sm:text-sm" /> : <>
            <label htmlFor="ct-ngay-sinh" className={LOP_NHAN}>{D("Birth date (solar)")}</label>
            <input
              id="ct-ngay-sinh"
              data-testid="ct-ngay-sinh"
              type="date"
              disabled={!sanSang}
              value={ngaySinh}
              onChange={(e) => setNsNhap(tuIso(e.target.value))}
              required
              className={LOP_O}
            /></>}
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="ct-gio-sinh" className={LOP_NHAN}>{en ? D("Birth time") : "Giờ sinh (nếu biết)"}</label>
            <input
              id="ct-gio-sinh"
              data-testid="ct-gio-sinh"
              type="time"
              disabled={!sanSang}
              value={gioSinh}
              onChange={(e) => setGioSinh(e.target.value)}
              aria-describedby={en ? "ct-gio-goi-y" : undefined}
              className={LOP_O}
            />
            {en && <p id="ct-gio-goi-y" className={LOP_GOI_Y}>{D("Leave blank if unknown")}</p>}
          </div>
          <div className="lg:col-span-2">
            <ChonGioiTinh id="ct-gioi-tinh" testId="ct-gioi-tinh" nhan={en ? D("Gender") : "Giới tính"} {...(en ? { chu: { nu: D("Female"), nam: D("Male") } } : {})} gia={gioiTinh} doi={setGioiTinh} lopNhan="text-xs font-medium text-fg-muted" lopO="h-11" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <ONoiSinhGon id="ct" nhan={en ? D("Birthplace") : "Nơi sinh"} giaTri={noiSinh} doi={setNoiSinh} en={en} lopO="h-11" lopNhan="block whitespace-nowrap text-xs font-medium text-fg-muted" />
          </div>
          <div className="lg:col-span-5">
            <label htmlFor="ct-he-nha" className={LOP_NHAN}>{en ? D("House system") : "Cách chia 12 nhà"}</label>
            <select
              id="ct-he-nha"
              data-testid="ct-he-nha"
              value={heNha}
              onChange={(e) => setHeNha(e.target.value as "whole_sign" | "placidus")}
              className={LOP_O}
            >
              <option value="whole_sign">{en ? D("Whole Sign (classical)") : "Trọn cung (Whole Sign, cổ điển)"}</option>
              <option value="placidus">{en ? D("Placidus (semi-arc)") : "Placidus (chia theo cung ngày đêm)"}</option>
            </select>
          </div>
          <div className="flex items-end sm:col-span-1 lg:col-span-4 lg:col-start-9">
            <button
              type="submit"
              disabled={dangTai || !ngayDu(nsNhap)}
              data-testid="ct-nut-lap"
              className="btn-primary-v2 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold transition-all disabled:opacity-50"
            >
              <Orbit className={cn("size-4", dangTai && "motion-safe:animate-spin")} aria-hidden />
              {dangTai ? (en ? D("Computing…") : "Đang tính…") : (en ? D("Calculate chart") : "Lập bản đồ sao")}
            </button>
          </div>
        </div>
        {loi && <p role="alert" className="mt-3 text-sm text-[rgb(var(--chuy-chu))]">{loi}</p>}
      </form>}

      {/* THANH CHUYỂN 3 CHẾ ĐỘ */}
      <div
        ref={dauKq}
        className="flex flex-wrap gap-2 border-b border-line/70 pb-3"
        role="tablist"
        aria-label={en ? D("Astrology modes") : "Chế độ Chiêm tinh"}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ban_do"}
          data-testid="tab-ct-ban-do"
          onClick={() => setTab("ban_do")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "ban_do" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <Sparkles className="size-4" aria-hidden />
          {en ? D("Birth Chart & Transits") : "Bản đồ sao & vận hạn"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "cau_noi"}
          data-testid="tab-ct-cau-noi"
          onClick={() => setTab("cau_noi")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "cau_noi" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <Globe2 className="size-4" aria-hidden />
          {en ? D("East–West Bridge (BaZi · Zi Wei)") : "Cầu nối Đông – Tây (Bát tự · Tử vi)"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "hop_doi"}
          data-testid="tab-ct-hop-doi"
          onClick={() => setTab("hop_doi")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
            tab === "hop_doi" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
          )}
        >
          <Users className="size-4" aria-hidden />
          {en ? D("Synastry & Composite (2 Charts)") : "Hai người: soi chéo & bản đồ chung"}
        </button>
      </div>

      {!en && !ban && kq?.hanh_tinh && hs?.do_tin_gio === "approx" && gioSinh === hs.gio && (
        <p className="rounded-xl border border-line bg-surface/40 px-4 py-3 text-sm text-fg-muted" data-testid="ct-gio-ang-chung">
          Bạn ghi giờ sinh áng chừng, bản đồ đang lấy {gioSinh}. Cung Mọc đổi chừng hai giờ một lần nên có thể lệch sang cung bên cạnh. Biết phút thì sửa ở ô Giờ sinh phía trên.
        </p>
      )}

      {kq?.chuyen_huong_tuoi && (
        <div className="rounded-2xl border border-line bg-surface/40 p-5 text-sm text-fg-muted">
          {kq.chuyen_huong_tuoi.thong_bao}
        </div>
      )}

      {/* TAB 1: BẢN ĐỒ SAO, BI-WHEEL TRANSIT & HỆ TRỰC QUAN */}
      {tab === "ban_do" && kq?.hanh_tinh && (
        <div className="space-y-6" data-testid="ct-ket-qua-ban-do">
          {kq.ghi_chu_mat_trang && (
            <div className="rounded-xl border border-gold/35 bg-gold/5 p-3.5 text-sm text-fg-muted" data-testid="ct-ghi-chu-mat-trang">
              {kq.ghi_chu_mat_trang}
            </div>
          )}

          {/* Mục lục nhanh dính: trang dài, nhảy một chạm giữa các khối (khớp /tu-vi, /bat-tu). */}
          <ThanhMucLucNhanh
            moDun="chiem_tinh"
            ariaLabel={en ? D("Jump to a section of your chart") : "Nhảy tới một phần của bản đồ sao"}
            muc={[
              { id: "ct-ban-do", nhan: en ? D("Chart") : "Bản đồ", Icon: Orbit },
              ...(kq.van_han ? [{ id: "ct-van-han", nhan: en ? D("Cycles") : "Vận hạn", Icon: Hourglass }] : []),
              { id: "ct-khi-chat", nhan: en ? D("Elements") : "Khí chất", Icon: PieChart },
              { id: "ct-goc-chieu", nhan: en ? D("Aspects") : "Góc chiếu", Icon: Layers3 },
              { id: "ct-doi-song", nhan: en ? D("Life areas") : "Đời sống", Icon: Sparkles },
            ]}
          />

          <BaDiemNoiBat kq={kq} en={en} />

          <NoiBatBanDo
            nb={kq.noi_bat}
            en={en}
            onChon={(ma) => {
              setHtChon(ma);
              setCapGocChon(null);
              ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "noi_bat_xem", muc: ma });
              document.querySelector('[data-testid="ct-chi-tiet-hanh-tinh"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
          />

          {/* Chuyển Vòng đơn Natal ↔ Vòng đôi Bi-Wheel Transit + Chọn ngày xem */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/70 bg-surface/35 px-4 py-3"
            data-testid="che-do-vong-sao"
          >
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="nut-vong-natal"
                onClick={() => setCheDoVong("natal")}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  cheDoVong === "natal" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
                )}
              >
                {en ? D("Single Wheel (Natal)") : "Vòng đơn (Bản đồ gốc)"}
              </button>
              <button
                type="button"
                data-testid="nut-vong-biwheel"
                onClick={() => { setCheDoVong("biwheel"); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "doi_vong", muc: "biwheel" }); }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  cheDoVong === "biwheel" ? "border-jade bg-jade/15 text-jade" : "border-line text-fg-muted hover:text-fg",
                )}
              >
                {en ? D("Bi-Wheel (Natal × Live Transits)") : "Vòng đôi: bầu trời ngày xem"}
              </button>
            </div>
            {cheDoVong === "biwheel" && (
              <div className="flex w-full flex-col gap-1.5 text-sm sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                <label htmlFor="ct-ngay-xem" className="whitespace-nowrap text-fg-muted">
                  {en ? D("Transit date:") : "Ngày xem vận hạn:"}
                </label>
                <input
                  id="ct-ngay-xem"
                  data-testid="ct-ngay-xem"
                  type="date"
                  min="1926-01-01"
                  max="2049-12-31"
                  value={ngayXem}
                  onChange={(e) => doiNgayVanHan(e.target.value)}
                  aria-describedby={loiTransit ? "ct-loi-transit" : undefined}
                  className="h-9 w-full rounded-lg border border-line bg-bg/70 px-2.5 text-sm text-fg sm:h-8 sm:w-auto"
                />
                {loiTransit && <p id="ct-loi-transit" role="alert" className="text-sm text-gold sm:basis-full">{loiTransit}</p>}
              </div>
            )}
          </div>

          <div id="ct-ban-do" className="grid scroll-mt-28 grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 lg:row-start-2">
              <BanDoSaoSvg
                hanhTinh={kq.hanh_tinh}
                gocChieu={kq.goc_chieu ?? []}
                ascKinhDo={kq.truc?.asc.kinh_do ?? null}
                mcKinhDo={kq.truc?.mc.kinh_do ?? null}
                nha={kq.nha}
                dangChon={htChon}
                capChon={capGocChon}
                onChonHanhTinh={(m) => {
                  setHtChon(m);
                  setCapGocChon(null);
                }}
                vongNgoai={cheDoVong === "biwheel" ? (kq.van_han?.hanh_tinh_transit ?? null) : null}
                nhanVongNgoai={
                  cheDoVong === "biwheel"
                    ? (en ? D("Transits · {0}", kq.van_han?.ngay_xem ?? "") : `Lưu niên · ${kq.van_han?.ngay_xem ?? ""}`)
                    : undefined
                }
                gocChieuCheo={cheDoVong === "biwheel" ? gocCheoTransit : undefined}
                hienNha={hienNha}
                hienGoc={hienGoc}
              />
              <div className="mt-3 flex flex-wrap justify-center gap-2" role="group" aria-label={en ? D("Chart layers") : "Lớp hiển thị trên vòng"} data-testid="ct-lop-hien-thi">
                {([
                  ["nha", en ? D("Houses") : "Nhà", hienNha, setHienNha, Boolean(kq.nha?.length)],
                  ["goc", en ? D("Aspects") : "Góc chiếu", hienGoc, setHienGoc, true],
                ] as const).filter((l) => l[4]).map(([ma, nhan, bat, dat]) => (
                  <button
                    key={ma}
                    type="button"
                    aria-pressed={bat}
                    data-testid={`ct-lop-${ma}`}
                    onClick={() => { dat(!bat); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "ban_do_lop", lop: ma, bat: !bat }); }}
                    className={cn(
                      "min-h-11 rounded-full border px-4 text-xs font-medium transition-colors",
                      bat ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
                    )}
                  >
                    {nhan}
                  </button>
                ))}
              </div>
              {/* Điện thoại: chú giải gập lại để thẻ lời đọc lên sát vòng. */}
              <details className="mt-2 rounded-xl border border-line/60 bg-surface/30 px-3 py-2 lg:hidden">
                <summary className="min-h-8 cursor-pointer text-sm font-medium text-fg-muted">{en ? D("Legend & method") : "Chú giải màu và cách tính"}</summary>
                <ChuGiaiBanDo en={en} />
                {kq.phuong_phap_lich && <p className="mt-2.5 text-center text-xs text-fg-faint">{kq.phuong_phap_lich}</p>}
              </details>
              <div className="hidden lg:block">
                <ChuGiaiBanDo en={en} />
                {kq.phuong_phap_lich && <p className="mt-2.5 text-center text-xs text-fg-faint">{kq.phuong_phap_lich}</p>}
              </div>
              {/* UI-CT2: máy tính đặt Cung Mọc / Thiên Đỉnh dưới vòng — cột trái không còn khoảng trống lớn. */}
              {khoiTruc("mt-6 hidden lg:grid")}
            </div>

            {/* Dải hành tinh → thẻ lời đọc ngay cạnh vòng (mọi cỡ màn hình); Cung Mọc / Thiên Đỉnh: điện thoại ở đây, máy tính dưới vòng. */}
            <div ref={dayChipRef} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-5 lg:col-span-12 lg:row-start-1 lg:grid-cols-7" data-testid="ct-day-hanh-tinh">
              {kq.hanh_tinh.map((p) => (
                <button
                  key={p.ma}
                  type="button"
                  aria-pressed={htChon === p.ma}
                  onClick={() => {
                    setHtChon(p.ma);
                    setCapGocChon(null);
                  }}
                  className={cn(
                    "min-h-14 w-32 shrink-0 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors sm:w-auto sm:shrink",
                    htChon === p.ma ? "border-gold bg-gold/15 text-fg" : "border-line/70 bg-bg/45 text-fg-muted hover:text-fg",
                  )}
                >
                  <p className="font-semibold leading-snug text-fg">{p.ky_hieu} {p.ten}</p>
                  {/* UI-CT4 ý 1: nhãn R nhỏ thay chữ "(nghịch hành)" — ô không phình 3 dòng, dải cao đều. Chú giải "R = nghịch hành"
                      ở ngay dưới dải và dưới vòng; trình đọc màn hình đọc đủ chữ. */}
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gold">
                    <span>{p.cung_ten} {dc(p.do_cung)}°</span>
                    {p.nghich_hanh && (
                      <abbr
                        title={en ? D("Retrograde: the planet appears to move backwards") : "Nghịch hành: hành tinh trông như đi lùi"}
                        className="relative rounded-md border border-moon/40 bg-moon/10 px-1 text-xs font-bold leading-4 text-moon no-underline"
                        data-testid="ct-nhan-r"
                      >
                        <span aria-hidden>R</span>
                        <span className="sr-only">{en ? D("retrograde") : "nghịch hành"}</span>
                      </abbr>
                    )}
                  </p>
                </button>
              ))}
              {kq.hanh_tinh.some((p) => p.nghich_hanh) && (
                <p className="hidden text-xs text-fg-muted sm:col-span-full sm:block" data-testid="ct-chu-giai-r">
                  <b className="text-moon">R</b> = {en ? D("retrograde (the planet appears to move backwards)") : "nghịch hành (hành tinh trông như đi lùi)"}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5 lg:row-start-2">
              {chiTietChon && (
                <div className="scroll-mt-28 rounded-2xl border border-gold/45 bg-surface/60 p-4 text-sm sm:p-5" data-testid="ct-chi-tiet-hanh-tinh">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-base font-semibold text-gold">
                      {chiTietChon.ky_hieu} {chiTietChon.ten} {en ? D("in") : "tại"} {chiTietChon.cung_ky_hieu} {chiTietChon.cung_ten} ({dc(chiTietChon.do_cung)}°)
                      {chiTietChon.nghich_hanh ? (en ? D(" · Retrograde (R)") : " · Nghịch hành (R)") : ""}
                      {chiTietChon.nha ? (en ? D(" · House {0}", chiTietChon.nha) : ` · Nhà ${chiTietChon.nha}`) : ""}
                    </p>
                    {chiTietChon.pham_gia && (
                      <span className="rounded-full border border-jade/45 bg-jade/10 px-2.5 py-0.5 text-xs font-medium text-jade">
                        {chiTietChon.pham_gia.ten}
                      </span>
                    )}
                  </div>
                  <HaiVe sang={chiTietChon.diem_sang} y={chiTietChon.nen_de_y} en={en} />
                  <ViecLam chu={chiTietChon.viec_ung_dung} en={en} />
                  {chiTietChon.theo_nha ? (
                    <div className="mt-4 border-t border-line/50 pt-3" data-testid="ct-theo-nha">
                      <p className="eyebrow">
                        {en ? D("In house {0}", chiTietChon.nha) : `Ở nhà ${chiTietChon.nha}`}
                      </p>
                      <HaiVe sang={chiTietChon.theo_nha.diem_sang} y={chiTietChon.theo_nha.nen_de_y} en={en} />
                      <ViecLam chu={chiTietChon.theo_nha.viec_ung_dung} en={en} />
                      {chiTietChon.theo_nha.ma_mau && chiTietChon.theo_nha.phai && (
                        <div className="mt-2">
                          <KiemChung loai="doi_song" mau={chiTietChon.theo_nha.ma_mau} phai={chiTietChon.theo_nha.phai} gon />
                        </div>
                      )}
                    </div>
                  ) : chiTietChon.y_nha && (
                    <p className="mt-3 border-t border-line/50 pt-2.5 text-sm leading-relaxed text-fg-muted">{chiTietChon.y_nha}</p>
                  )}
                  {noiVoi.length > 0 && (
                    <div className="mt-4 border-t border-line/50 pt-3" data-testid="ct-dang-noi-voi">
                      <p className="eyebrow">{en ? D("Linked with") : "Đang nối với"}</p>
                      <ul className="mt-1 space-y-1">
                        {noiVoi.map((g) => {
                          const khac = g.diem_1 === chiTietChon.ma ? g.ten_diem_2 : g.ten_diem_1;
                          const dang = capGocChon != null && capGocChon.includes(g.diem_1) && capGocChon.includes(g.diem_2);
                          return (
                            <li key={`${g.diem_1}-${g.diem_2}-${g.loai}`}>
                              <button
                                type="button"
                                aria-pressed={dang}
                                onClick={() => { setCapGocChon(dang ? null : [g.diem_1, g.diem_2]); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "noi_voi", muc: g.tinh_chat }); }}
                                className={cn("flex min-h-10 w-full items-center gap-2 rounded-lg border px-2.5 text-left text-sm", dang ? "border-gold bg-gold/10" : "border-transparent hover:border-line")}
                              >
                                <span aria-hidden style={{ color: MAU_GOC[g.tinh_chat] }}>{KY_GOC[g.loai] ?? "•"}</span>
                                <span className="flex-1 text-fg">{khac} <span className="text-fg-muted">· {g.ten_loai.split(" (")[0]}</span></span>
                                <span className="text-xs tabular-nums text-fg-faint">{en ? `${g.sai_so}°` : `lệch ${doVi(g.sai_so)}°`}</span>
                              </button>
                              {/* Lời riêng của đúng cặp hành tinh (engine CT-NB), không có thì lời chung của loại góc. */}
                              {dang && (
                                <div className="px-2.5 pb-1.5" data-testid="ct-noi-voi-loi" aria-live="polite">
                                  {g.diem_sang || g.nen_de_y
                                    ? <HaiVe sang={g.diem_sang} y={g.nen_de_y} en={en} nho />
                                    : <p className="mt-1 text-sm leading-relaxed text-fg-muted">{g.cach_doc}</p>}
                                  <ViecLam chu={g.viec} en={en} nho />
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {khoiTruc("lg:hidden")}

            </div>
          </div>

          {vaoBanDo && ban && (
            <div className="flex justify-center" data-testid="ct-chia-se-may">
              <TheMaySao matTroi={kq.hanh_tinh.find((p) => p.ma === "mat_troi")?.cung_ten ?? null}
                matTrang={moonChuaChac(kq) ? null : kq.hanh_tinh.find((p) => p.ma === "mat_trang")?.cung_ten ?? null} moc={kq.truc?.asc.cung_ten ?? null} />
            </div>
          )}
          {vaoBanDo && !ban && (
            <div className="flex justify-center" data-testid="ct-chia-se-sao">
              <NutChiaSeBanDoSao
                nguoi={vaoBanDo.nguoi}
                gioiTinh={vaoBanDo.gioiTinh}
                matTroi={kq.hanh_tinh.find((p) => p.ma === "mat_troi")?.cung_ten ?? null}
                matTrang={moonChuaChac(kq) ? null : kq.hanh_tinh.find((p) => p.ma === "mat_trang")?.cung_ten ?? null}
              />
            </div>
          )}

          {/* VẬN HẠN TRANSIT & SATURN / SOLAR RETURN */}
          {kq.van_han && (
            <section id="ct-van-han" className="scroll-mt-28 space-y-4 md:space-y-5 md:rounded-2xl md:border md:border-line/80 md:bg-surface/35 md:p-6" data-testid="ct-van-han">
              {/* UI-CT2: Thổ tinh + Mộc tinh hồi quy đi thành một hàng hai thẻ, các transit trải hết bề ngang bên dưới
                  (trước: hai cột lệch chiều cao, cột trái trống cả màn hình trên máy tính). */}
              <VongTuoi dl={kq.van_han.vong_tuoi} en={en} />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-gold/35 bg-gold/[0.05] p-4 text-sm">
                  <p className="eyebrow !text-gold">
                    {en ? D("Saturn Cycle & Solar Return") : "Chu kỳ Thổ tinh & Vòng tuổi Mặt Trời"}
                  </p>
                  <p className="text-base font-semibold text-fg">{kq.van_han.saturn_return.ten}</p>
                  <p className="leading-relaxed text-fg">{kq.van_han.saturn_return.y_nghia}</p>
                  {kq.van_han.saturn_return.viec_nen_lam.length > 0 && (
                    <div className="the-tot rounded-lg border px-3.5 py-2.5 leading-relaxed text-fg">
                      <b className="font-semibold text-[rgb(var(--tot-chu))]">{en ? D("Action steps:") : "Việc nên làm:"}</b>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5">
                        {kq.van_han.saturn_return.viec_nen_lam.map((v, idx) => (
                          <li key={idx}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {kq.van_han.moc_gan && (kq.van_han.moc_gan.vua_qua || kq.van_han.moc_gan.sap_toi) && (
                    <dl className="grid gap-2 sm:grid-cols-2" data-testid="ct-moc-gan">
                      {([["vua_qua", en ? D("Last milestone") : "Mốc vừa qua"], ["sap_toi", en ? D("Next milestone") : "Mốc sắp tới"]] as const).map(([k, nhan]) => {
                        const m = kq.van_han?.moc_gan?.[k];
                        if (!m) return null;
                        return (
                          <div key={k} className="rounded-lg border border-line/70 bg-bg/50 px-3 py-2">
                            <dt className="text-xs text-fg-muted">{nhan}</dt>
                            <dd className="mt-0.5 font-medium text-fg">{m.ky_hieu} {m.ten}</dd>
                            <dd className="text-xs text-fg-muted">{khoangMoc(m)} · {en ? D("age {0}", m.tuoi) : `${m.tuoi} tuổi`}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  )}
                  <p className="pt-1 text-xs leading-relaxed text-fg-muted" data-testid="ct-solar-return">
                    {loiSolarReturn(kq.van_han.solar_return, kq.van_han.ngay_xem, en, muiGioMay())}
                  </p>
                </div>
                <div className="space-y-2 rounded-xl border border-jade/35 bg-jade/[0.05] p-4 text-sm">
                  <p className="eyebrow !text-jade">
                    {en ? D("Active Outer-Planet Transits") : "Bầu trời ngày xem đang chạm vào đâu"}
                  </p>
                  {/* CT-MOC: câu chung "Mộc tinh đang … ngoài vị trí gốc" ai cũng nhận — chỉ hiện khi Mộc tinh thật sự đang hồi quy;
                      còn lại để danh sách nhà bên dưới (dữ kiện của chính bản đồ) nói. */}
                  {(kq.van_han.jupiter_return.dang_trong_chu_ky ?? true) && (
                    <p className="leading-relaxed text-fg">{kq.van_han.jupiter_return.dien_giai}</p>
                  )}
                  <QuaNha ds={kq.van_han.qua_nha} en={en} />
                </div>
              </div>
              {kq.van_han.transit_noi_bat.length > 0 && (
                <ul className="space-y-4">
                  {kq.van_han.transit_noi_bat.slice(0, 3).map((t, idx) => (
                    <li key={idx} className="rounded-xl border border-line/70 bg-bg/50 p-4 text-sm sm:p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <p className="text-base font-semibold text-fg">{t.ten_transit} {t.ten_loai} {t.ten_natal}</p>
                        <span className="text-xs text-gold">({en ? D("orb {0}°", t.sai_so) : `lệch ${doVi(t.sai_so)}°`})</span>
                      </div>
                      {t.doc ? (
                        <div className="mt-1 lg:grid lg:grid-cols-2 lg:gap-6">
                          <div>
                            <p className="font-medium text-fg">{t.doc.tieu_de}</p>
                            <p className="mt-1 leading-relaxed text-fg-muted">{t.doc.tom_tat}</p>
                            <ThoiDiemTransit khung={t.khung} giaiDoan={t.giai_doan} noiDienRa={t.noi_dien_ra} en={en} ten={`${t.ten_transit} ${t.ten_loai} ${t.ten_natal}`} viec={t.doc.viec_ung_dung} />
                          </div>
                          <div>
                            <HaiVe sang={t.doc.diem_sang} y={t.doc.nen_de_y} en={en} />
                            <ViecLam chu={t.doc.viec_ung_dung} en={en} />
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mt-1 leading-relaxed text-fg-muted">{t.cach_doc}</p>
                          <ThoiDiemTransit khung={t.khung} giaiDoan={t.giai_doan} noiDienRa={t.noi_dien_ra} en={en} ten={`${t.ten_transit} ${t.ten_loai} ${t.ten_natal}`} viec={t.cach_doc} />
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* HỆ 3 BIỂU ĐỒ PHÂN TÍCH TƯƠNG TÁC: NGUYÊN TỐ × PHẨM GIÁ · MA TRẬN GÓC CHIẾU · TIMELINE CHU KỲ ĐỜI */}
          <HeTrucQuanChiemTinh
            hanhTinh={kq.hanh_tinh}
            truc={kq.truc}
            tatCaGocChieu={kq.tat_ca_goc_chieu ?? kq.goc_chieu ?? []}
            phanBoNguyenTo={kq.phan_bo_nguyen_to}
            phanBoPhamChat={kq.phan_bo_pham_chat}
            maTranNguyenTo={kq.ma_tran_nguyen_to_pham_chat}
            nguonPhamGia={kq.nguon_pham_gia}
            mocChuKyDoi={kq.van_han?.moc_chu_ky_doi}
            tuoiHienTai={kq.van_han?.tuoi_nam != null ? Math.floor(kq.van_han.tuoi_nam) : null}
            onChonHanhTinh={(m) => {
              setHtChon(m);
              setCapGocChon(null);
              setNhoKich(true);
            }}
            onChonCapGoc={(cap) => {
              setCapGocChon(cap);
              setNhoKich(cap != null);
            }}
          />

          {/* CT-DB: báo cáo chiêm tinh — chủ đề đời sống, 12 tháng tới, năm hạn, Điểm Phúc */}
          {(() => {
            const g = capGocChon
              ? (kq.tat_ca_goc_chieu ?? kq.goc_chieu ?? []).find((x) => capGocChon.includes(x.diem_1) && capGocChon.includes(x.diem_2))
              : null;
            return (
              <VongSaoNho
                hienRa={nhoKich && !vongTrongMan}
                hanhTinh={kq.hanh_tinh ?? []}
                ascKinhDo={kq.truc?.asc.kinh_do ?? null}
                mcKinhDo={kq.truc?.mc.kinh_do ?? null}
                chon={htChon}
                cap={capGocChon}
                tinhChatCap={g?.tinh_chat ?? null}
                nhanCap={g ? `${g.ten_loai} · ${en ? D("orb") : "lệch"} ${String(g.sai_so).replace(".", en ? "." : ",")}°` : null}
                en={en}
                onXemVongLon={() => {
                  const el = document.getElementById("ct-ban-do");
                  const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
                  el?.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "start" });
                  ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "xem_tren_vong" });
                }}
                onDong={() => setNhoKich(false)}
              />
            );
          })()}

          <div id="ct-doi-song" className="scroll-mt-28"><BaoCaoSao than={thanBaoCao} en={en} /></div>
        </div>
      )}

      {/* TAB 2: CẦU NỐI ĐÔNG – TÂY */}
      {tab === "cau_noi" && (
        <div className="space-y-4 rounded-2xl border border-line/80 bg-surface/40 p-5 sm:p-6" data-testid="ct-cau-noi-dong-tay">
          {!kq?.cau_noi_dong_tay ? (
            <p className="text-sm text-fg-muted">
              {en ? D("Click “Calculate chart” above to open the side-by-side East–West comparison.") : "Bấm «Lập bản đồ sao» phía trên để mở đối chiếu song song Đông – Tây."}
            </p>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  {en ? D("Read side by side · no cross-system score") : "Đọc song song · không gộp điểm liên môn"}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-fg">{kq.cau_noi_dong_tay.nguyen_tac.tieu_de}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{kq.cau_noi_dong_tay.nguyen_tac.giai_thich}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gold/40 bg-gold/5 p-3.5 text-sm">
                  <p className="font-semibold text-gold">{en ? D("Your Eastern Coordinates") : "Toạ độ Phương Đông của bạn"}</p>
                  <p className="mt-1 text-fg">{kq.cau_noi_dong_tay.tom_tat_phuong_dong}</p>
                </div>
                <div className="rounded-xl border border-jade/40 bg-jade/5 p-3.5 text-sm">
                  <p className="font-semibold text-jade">{en ? D("Your Western Coordinates") : "Toạ độ Phương Tây của bạn"}</p>
                  <p className="mt-1 text-fg">{kq.cau_noi_dong_tay.tom_tat_phuong_tay}</p>
                </div>
              </div>

              <CauNoiDongTay than={thanBaoCao} en={en} />

              <div className="flex flex-wrap gap-4 pt-2 text-sm">
                <Link href={d("/tu-vi")} className="inline-flex items-center gap-1 text-gold hover:underline">
                  {en ? D("Open Zi Wei Dou Shu chart") : "Mở Lá số Tử vi 12 cung"} <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
                <Link href={d("/bat-tu")} className="inline-flex items-center gap-1 text-gold hover:underline">
                  {en ? D("Open BaZi Four Pillars") : "Mở Bát tự Tứ trụ"} <ArrowUpRight className="size-3.5" aria-hidden />
                </Link>
                {!en && (
                  <Link href="/co-van" className="inline-flex items-center gap-1 text-jade hover:underline">
                    Hỏi một quyết định <Compass className="size-3.5" aria-hidden />
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: SYNASTRY BI-WHEEL & BẢN ĐỒ ĐIỂM GIỮA COMPOSITE */}
      {tab === "hop_doi" && (
        <div className="space-y-5 rounded-2xl border border-line/80 bg-surface/40 p-5 sm:p-6" data-testid="ct-hop-doi-synastry">
          <form onSubmit={soiSynastry} className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-fg">
                {en ? D("Two-Chart Synastry & Composite Midpoint Chart") : "Hai người: soi chéo và bản đồ chung"}
              </h2>
              <p className="mt-1 text-sm text-fg-muted">
                {en ? D("No compatibility percentages — explore both cross-chart aspects (Synastry) and your shared midpoint wheel (Composite) for consenting adults aged 16+.") : "Không chấm điểm phần trăm hợp – khắc; xem các hành tinh của hai người soi vào nhau, và một bản đồ chung lấy điểm giữa của hai người (từ đủ 16 tuổi)."}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {!en ? <div className="sm:col-span-3"><ONgaySinh id="syn-b" testId="syn-ngay-sinh-b" nhan="Ngày sinh người liên quan" gia={nsDoiTac} doi={setNsDoiTac} lopO="h-11" /></div> : <div>
                <label htmlFor="syn-ns-b" className="block text-sm text-fg-muted">
                  {D("Counterpart's birth date")}
                </label>
                <input
                  id="syn-ns-b"
                  data-testid="syn-ngay-sinh-b"
                  type="date"
                  value={isoDuong(nsDoiTac)}
                  onChange={(e) => setNsDoiTac(tuIso(e.target.value))}
                  required
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-bg/70 px-3 text-sm text-fg"
                />
              </div>}
              <div>
                <label htmlFor="syn-gio-b" className="block text-sm text-fg-muted">
                  {en ? D("Birth time (optional)") : "Giờ sinh (tuỳ chọn)"}
                </label>
                <input
                  id="syn-gio-b"
                  type="time"
                  value={gioDoiTac}
                  onChange={(e) => setGioDoiTac(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-line bg-bg/70 px-3 text-sm text-fg"
                />
              </div>
              <ONoiSinhGon
                id="syn-b"
                nhan={en ? D("Counterpart's birthplace") : "Nơi sinh người liên quan"}
                giaTri={noiDoiTac}
                doi={setNoiDoiTac}
                en={en}
              />
              <div className="flex items-end sm:col-span-3">
                <button
                  type="submit"
                  disabled={dangTaiSyn || !ngayDu(nsDoiTac)}
                  data-testid="syn-nut-soi"
                  className="btn-primary-v2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all disabled:opacity-50"
                >
                  {dangTaiSyn
                    ? (en ? D("Comparing charts…") : "Đang đối chiếu…")
                    : (en ? D("Compare Synastry & Composite") : "Soi chéo hai bản đồ")}
                </button>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-fg-muted">
              <input
                type="checkbox"
                data-testid="syn-dong-y"
                checked={dongYDoiTac}
                onChange={(e) => setDongYDoiTac(e.target.checked)}
                className="rounded border-line accent-gold"
              />
              {en ? D("I confirm the other person has voluntarily consented to sharing their birth date for this comparison (never stored on our servers).") : "Tôi xác nhận người liên quan đã tự nguyện đồng ý chia sẻ ngày sinh để cùng xem đối chiếu (không lưu máy chủ)."}
            </label>
            {loiSyn && <p role="alert" className="text-sm text-gold">{loiSyn}</p>}
          </form>

          {kqSyn && (
            <div className="space-y-5 pt-2" data-testid="syn-ket-qua">
              <p className="text-sm text-fg-faint">{kqSyn.ranh_gioi.khong_cham_diem}</p>

              {/* Công tắc chuyển Vòng đôi Synastry ↔ Bản đồ điểm giữa Composite */}
              <div className="flex flex-wrap gap-2" data-testid="che-do-hop-doi">
                <button
                  type="button"
                  data-testid="nut-hop-doi-synastry"
                  onClick={() => setCheDoHopDoi("synastry")}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    cheDoHopDoi === "synastry" ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:text-fg",
                  )}
                >
                  {en ? D("Synastry Bi-Wheel (A × B)") : "Soi chéo hai người"}
                </button>
                {kqSyn.ban_do_composite && (
                  <button
                    type="button"
                    data-testid="nut-hop-doi-composite"
                    onClick={() => { setCheDoHopDoi("composite"); ghi("chart_interacted", { mo_dun: "chiem_tinh", kind: "doi_vong", muc: "composite" }); }}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                      cheDoHopDoi === "composite" ? "border-jade bg-jade/15 text-jade" : "border-line text-fg-muted hover:text-fg",
                    )}
                  >
                    {en ? D("Composite Midpoint Wheel") : "Bản đồ chung (điểm giữa)"}
                  </button>
                )}
              </div>

              {cheDoHopDoi === "synastry" ? (
                <div className="space-y-5">
                  {kqSyn.vong_synastry && (
                    <BanDoSaoSvg
                      hanhTinh={kqSyn.vong_synastry.hanh_tinh_a}
                      gocChieu={[]}
                      vongNgoai={kqSyn.vong_synastry.hanh_tinh_b}
                      nhanVongNgoai={en ? D("Person B (Outer Ring)") : "Người B (Vòng ngoài)"}
                      gocChieuCheo={kqSyn.vong_synastry.goc_cheo.map((g) => ({
                        diem_ngoai: g.ma_b,
                        diem_trong: g.ma_a,
                        tinh_chat: g.tinh_chat,
                      }))}
                    />
                  )}
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {kqSyn.cac_chieu_tuong_tac.map((c) => (
                      <div key={c.ma} className="rounded-xl border border-line/70 bg-bg/50 p-4 text-sm">
                        <p className="font-semibold text-gold">{c.ten}</p>
                        {c.theo_goc && <p className="mt-1 leading-relaxed text-fg">{c.theo_goc}</p>}
                        <p className="mt-1 leading-relaxed text-fg-muted">{c.goi_y_ung_xu}</p>
                        {c.goc_chieu.length > 0 && (
                          <ul className="mt-2 space-y-1 border-t border-line/50 pt-2 text-fg">
                            {c.goc_chieu.map((g, i) => (
                              <li key={i}>• {en ? D("Your {0}", g.nguoi_a) : `${g.nguoi_a} của bạn`} – {en ? D("their {0}", g.nguoi_b) : `${g.nguoi_b} của người ấy`}{en ? D(": ") : ": "}{g.ten_loai} ({en ? D("orb {0}°", g.sai_so) : `lệch ${doVi(g.sai_so)}°`})</li>
                            ))}
                          </ul>
                        )}
                        {c.goc_chieu.length === 0 && (      /* lời trên là gợi ý chung: nói rõ khi hai bản đồ không chạm nhau ở mặt này */
                          <p className="mt-2 border-t border-line/50 pt-2 text-xs text-fg-muted">{en ? D("No close angle between your two charts here; take the note above as general advice.") : "Ở mặt này hai bản đồ không có góc nào sát; lời trên là gợi ý chung."}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                kqSyn.ban_do_composite && (
                  <div className="space-y-4" data-testid="khung-ban-do-composite">
                    <div className="rounded-xl border border-jade/40 bg-jade/5 p-4 text-sm">
                      <p className="font-semibold text-jade">
                        {en ? D("Shared Partnership Atmosphere (Composite)") : "Không gian chung của hai người"}
                      </p>
                      <p className="mt-1 leading-relaxed text-fg-muted">{kqSyn.ban_do_composite.gioi_thieu}</p>
                      <p className="mt-1.5 font-medium text-fg">{kqSyn.ban_do_composite.sac_thai_mat_troi_chung}</p>
                      {kqSyn.ban_do_composite.luu_y_khuyet_gio && (
                        <p className="mt-1.5 text-xs text-gold">{kqSyn.ban_do_composite.luu_y_khuyet_gio}</p>
                      )}
                      {kqSyn.ban_do_composite.quy_uoc && (
                        <p className="mt-1.5 text-xs text-fg-muted" data-testid="composite-quy-uoc">{kqSyn.ban_do_composite.quy_uoc}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                      <div className="lg:col-span-5">
                        <BanDoSaoSvg
                          hanhTinh={kqSyn.ban_do_composite.hanh_tinh}
                          gocChieu={kqSyn.ban_do_composite.goc_chieu}
                          ascKinhDo={kqSyn.ban_do_composite.truc?.asc.kinh_do ?? null}
                          mcKinhDo={kqSyn.ban_do_composite.truc?.mc.kinh_do ?? null}
                          nha={kqSyn.ban_do_composite.nha}
                        />
                      </div>
                      <div className="space-y-3 lg:col-span-7">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {kqSyn.ban_do_composite.hanh_tinh.map((p) => (
                            <div key={p.ma} className="rounded-xl border border-line/70 bg-bg/50 p-2.5 text-sm">
                              <p className="font-semibold text-fg">{p.ky_hieu} {p.ten}</p>
                              <p className="mt-0.5 text-xs text-gold">
                                {p.cung_chac === false
                                  ? p.cung_ten
                                  : p.khoang_kinh_do
                                    ? <>{p.cung_ky_hieu} {p.cung_ten} ~{Math.floor(p.khoang_kinh_do[0] % 30)}–{Math.ceil(p.khoang_kinh_do[1] % 30) || 30}°</>
                                    : <>{p.cung_ky_hieu} {p.cung_ten} {dc(p.do_cung)}°</>}
                                {p.nha ? (en ? D(" · H{0}", p.nha) : ` · Nhà ${p.nha}`) : ""}
                              </p>
                              {p.ghi_chu && <p className="mt-1 text-xs leading-snug text-gold" data-testid="composite-ghi-chu">{p.ghi_chu}</p>}
                            </div>
                          ))}
                        </div>
                        {kqSyn.ban_do_composite.goc_chieu.length > 0 && (
                          <div className="rounded-xl border border-line/70 bg-bg/50 p-3.5 text-sm">
                            <p className="font-semibold text-gold">
                              {en ? D("Internal Composite Aspects") : "Góc chiếu nội tại của mối quan hệ"}
                            </p>
                            <ul className="mt-2 space-y-1.5 text-fg-muted">
                              {kqSyn.ban_do_composite.goc_chieu.slice(0, 6).map((g, idx) => (
                                <li key={idx}>
                                  <b className="text-fg">{g.ten_diem_1} {g.ten_loai} {g.ten_diem_2}</b>{" "}
                                  <span className="text-gold">({en ? D("orb {0}°", g.sai_so) : `lệch ${doVi(g.sai_so)}°`})</span> — {g.cach_doc}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
              {vaoSyn && !ban && (
                <div className="flex justify-center pt-2" data-testid="syn-chia-se">
                  <NutChiaSeHopDoiSao
                    nguoiA={vaoSyn.a}
                    nguoiB={vaoSyn.b}
                    chuDe={kqSyn.cac_chieu_tuong_tac.find((c) => c.goc_chieu.length > 0)?.ten ?? null}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {kq?.hanh_tinh && (
        <CuoiBaiDoc moDun="chiem_tinh"
          cauHoi={en ? D("Did this birth chart reading help you?") : "Bản đồ sao này có giúp bạn hiểu mình hơn không?"} />
      )}
    </div>
  );
}
