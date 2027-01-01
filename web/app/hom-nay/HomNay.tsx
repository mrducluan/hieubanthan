"use client";
// HN-1 — thẻ "Hôm nay của bạn". Engine tính mọi con số (web chỉ hiển thị). Chuỗi ngày ghé đếm trên máy người dùng
// (localStorage, không gửi đi) — mất chuỗi không bị phạt gì, chỉ bắt đầu lại. Chia sẻ không kèm ngày sinh.
// SAO-V (0025): người đã đăng nhập thấy chuỗi máy chủ (mọi máy) + mốc thưởng Sao — components/khung/ChuoiNgay.tsx.
// HN-2: "Hôm nay bạn định làm gì?" — chọn ý định hoặc gõ một câu; engine nhận diện ý định bằng luật từ khoá, không lưu
// câu, không trả lại câu. Trên máy chỉ nhớ MÃ ý định của đúng ngày đó (mở lại trong ngày vẫn thấy).
// SAO-HH: "Lá bài đầu ngày" (một điều của hôm nay, tất định, miễn phí) + "Hẹn với chính mình" (7/30 ngày, lưu máy, không
// có gì để mất) — docs/CO-CHE-RUI-RO-VA-THAY-THE.md. Hẹn lấy tiến độ từ chuỗi máy chủ (đăng nhập) hoặc chuỗi máy.
import { KhuGiuYenSapDoi } from "@/components/doanh-chu/KhuGiuYenSapDoi";
import { ThangNayNha } from "@/components/huyen-hoc/ThangNayNha";
import { kemNgonNgu } from "@/lib/sao-client";
import { ViecTuanNha } from "@/components/huyen-hoc/ViecTuanNha";
import { NhacHomNay } from "@/components/khung/NhacHomNay";
import { CuonToiNeo } from "@/components/khung/CuonToiNeo";
import { TongKetThang } from "@/components/khung/TongKetThang";
import { docNhatKy, ghiGhe, thongKeThang } from "@/lib/nhat-ky-ngay";
import { HoiHomQua } from "@/components/khung/HoiHomQua";
import { HoiSau30Ngay } from "@/components/khung/HoiSau30Ngay";
import { QueRieng } from "@/components/kinh-dich/QueRieng";
import { MoiCaiApp } from "@/components/khung/MoiCaiApp";
import { ChuoiNgay } from "@/components/khung/ChuoiNgay";
import { LaBaiDauNgay } from "@/components/khung/LaBaiDauNgay";
import { BaLaNgay } from "@/components/khung/BaLaNgay";
import { NenLam, type KhoiNenLam } from "@/components/hom-nay/NenLam";
import { LoiGiai, type KhoiLoiGiai } from "@/components/hom-nay/LoiGiai";
import { MucGap } from "@/components/khung/MucGap";
import { KyMonHomNay } from "@/components/ky-mon/KyMonHomNay";
import { TroLucNamNay } from "@/components/huyen-hoc/TroLucNamNay";
import { TuanCuaToi } from "@/components/khung/TuanCuaToi";
import { HaiNguoiHomNay } from "@/components/khung/HaiNguoiHomNay";
import { gioSapToi, phutCuaNgay, type BaLa } from "@/lib/ba-la";
import { HenChinhMinh } from "@/components/khung/HenChinhMinh";
import type { TrangThaiChuoi } from "@/lib/chuoi-ngay";
import { nhoYDinhHomNay } from "@/lib/hom-qua";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/khung/Lien";
import {
  ArrowDown, BookOpen, Briefcase, CalendarDays, CalendarHeart, Clock, Hexagon, Coffee, Dumbbell, Globe2, Handshake, Heart, Home, LifeBuoy,
  MoonStar, Palette, Plane, Rocket, Sparkles, Sunrise, Wallet, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KhungTai } from "@/components/khung/TieuDe";
import { NhapHoSo } from "@/components/hoso/NhapHoSo";
import { khaiHoanCanh, tenChao, tenGoi, useHoSo } from "@/lib/hoso";
import { BauTroiThangNay } from "@/components/chiem-tinh/BauTroiThangNay";
import { ghi } from "@/lib/do-luong";
import { NutChiaSeNgay } from "@/components/chia-se/NutChiaSeNgay";
import { SoNoiBatNgay } from "@/components/than-so/SoNoiBatNgay";
import { CuoiBaiDoc, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { VongGio } from "@/components/hoang-lich/VongGio";
import type { GioNgay } from "@/lib/hoang-lich";
import { TieuDeTrang, useChu } from "@/components/cms/DauCms";
import { ChuThichSo, MatSoNgay, type SoCuaToi } from "@/components/hom-nay/MatSoNgay";
import { DaiDanhTinh, ThanhNhip } from "@/components/hom-nay/ThanhNhip";
import { NhipCaNhan } from "@/components/than-so/NhipCaNhan";
import { useBaiDoc } from "@/lib/bai-doc";
import dynamic from "next/dynamic";
import { NEO_NHIP, buoiCuaPhut, nhipTuNeo, soTrenMat, type Nhip } from "@/lib/nhip-trang";
import { cn } from "@/lib/utils";
import { duongMoi } from "@/lib/duong-silo";
import { useChuHomNay } from "@/components/khung/chu-hom-nay";
import { useDuong } from "@/components/khung/NgonNgu";
import { dinhNgay } from "@/lib/dinh-dang";
import { tenTheo, type TenHien } from "@/lib/ten-hien";

interface NgayCN { so: number; nghia: string; tu_soi: string }
interface TheHomNay {
  /** EN-2 (P2-15): một câu ghép ngày cá nhân + tháng + lịch (engine dựng; engine cũ không có thì không hiện). */
  tom_lai?: string;
  /** BT-UI: "Ba lá của ngày" (engine mới; engine cũ không có → giữ Lá bài đầu ngày một lá). */
  ba_la?: BaLa;
  /** HN-NL: engine mới trả; engine cũ / câu khủng hoảng → không có khối. */
  nen_lam?: KhoiNenLam | null;
  loi_giai?: KhoiLoiGiai | null;
  ngay_xem: string;
  am_lich: { ngay: number; thang: number; nam: number; nhuan: boolean; can_chi_ngay: string; can_chi_thang: string; can_chi_nam: string };
  ngay_ca_nhan: NgayCN;
  thang_ca_nhan: { so: number; thang: number; chu_de: string | null; nen: string | null; tranh: string | null };
  nam_ca_nhan: { so: number; nam: number; chu_de: string | null; nen: string | null; tranh: string | null };
  ngay_mai: NgayCN & { ngay: string };
  luu_y: string;
  // HN-2
  y_dinh_hom_nay: YDinhKq[];
  y_dinh_nhan_dien: string[];
  nhan_ra?: boolean | null; nhom_chua_ho_tro?: string[];
  ho_tro: string | null;
  danh_sach_y_dinh: Record<string, { ten: string; bieu_tuong: string; cau_hoi: string }>;
  cau_hoi_noi_bat: string[];
  /** Trục 2 UX: nguyên liệu Lá bài đầu ngày (engine mới; engine cũ không có → lá dùng giờ hoàng đạo). */
  cau_hoi_them?: string | null;
  viec_nho?: { ma: string; ten: string; nhan: string | null; cach_lam: string; tu_soi: string | null } | null;
  ngay_pho_quat: { so: number; nghia: string | null };
  chaldea: {
    so: number; kep: number | null; so_ngay_sinh: number; cong_huong: boolean;
    nghia_goc: { ten: string; hanh_tinh: string } | null; nghia_kep: { bieu_tuong: string; xu_huong: string } | null;
  };
  hoang_lich?: HoangLichHomNay;
  que_ngay?: QueNgay;
  nhip_bat_tu?: { nhat_chu: string; can_chi_ngay: string; thap_than: string; nhom: string | null; y_nghia: string | null;
    tinh_cach: string | null; cau_tu_soi: string | null; cach_tinh: string };
  /** EN-ALL: tên hiển thị của trường mã (bản Anh). */
  ten_hien?: TenHien;
}
interface HoangLichHomNay {
  truc: string; truc_y: string; than: string; hoang_dao: boolean;
  gio_hoang_dao: { chi: string; khung: string; than: string }[];
  gio: GioNgay[];
  xung_tuoi: string; tuoi: { can_chi: string; quan_he: { ma: string | null; ten: string; nghia: string } } | null;
  nghi: string[]; ky: string[]; ky_dan_gian: string[];
  ngay_tot_gan: { ngay: string; con_ngay?: number; than: string; truc: string } | null;
  viec: { ma_viec: string; ten: string; danh_gia: "tot" | "binh" | "tranh"; ly_do: string[];
    ngay_tot_gan: { ngay: string; con_ngay?: number } | null }[];
}
interface QueNgay {
  so: number; ten: string; thuong: string; ha: string; hao_dong: number; bien: { so: number; ten: string } | null;
  y_chinh: string | null; loi_khuyen: string | null; cau_tu_soi: string | null; duong: string | null; cach_khoi: string;
}
const DANH_GIA_VIEC: Record<HoangLichHomNay["viec"][number]["danh_gia"], { chu: string; lop: string; khoa: "yd.hl_tot" | "yd.hl_binh" | "yd.hl_tranh" }> = {
  tot: { chu: "Sách lịch ghi nên", lop: "text-[rgb(var(--tot-chu))]", khoa: "yd.hl_tot" },
  binh: { chu: "Sách lịch không ghi riêng", lop: "text-fg-muted", khoa: "yd.hl_binh" },
  tranh: { chu: "Sách lịch khuyên chọn ngày khác", lop: "text-[rgb(var(--chuy-chu))]", khoa: "yd.hl_tranh" },
};
const dmy = (iso: string) => iso.split("-").reverse().join("/");

interface YDinhKq { ma: string; ten: string; bieu_tuong: string; nhip: "thuan" | "trung_tinh" | "can_nhac"; nhan: string; cach_lam: string; tu_soi: string }

const ICON: Record<string, LucideIcon> = { Briefcase, Handshake, BookOpen, Heart, Home, Wallet, Dumbbell, Rocket, Plane, Coffee, Palette };
const NHIP: Record<YDinhKq["nhip"], { chu: string; lop: string }> = {
  thuan: { chu: "Thuận nhịp hôm nay", lop: "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]" },
  trung_tinh: { chu: "Bình thường", lop: "border-line bg-surface text-fg-muted" },
  can_nhac: { chu: "Nên làm theo cách khác", lop: "border-[rgb(var(--chuy)/0.55)] bg-[rgb(var(--chuy)/0.1)] text-[rgb(var(--chuy-chu))]" },
};
const KHOA_NHIP = { thuan: "yd.thuan", trung_tinh: "yd.trung_tinh", can_nhac: "yd.can_nhac" } as const;
const TOI_DA_Y_DINH = 3;
const KHOA_Y_DINH = "hbt.hom_nay_y_dinh";

/** Mã ý định đã chọn hôm nay (chỉ mã, không lưu câu gõ tay); khác ngày → bỏ. */
function docYDinh(homNay: string): string[] {
  try {
    const j = JSON.parse(localStorage.getItem(KHOA_Y_DINH) ?? "null");
    return j && j.ngay === homNay && Array.isArray(j.ma) ? (j.ma as unknown[]).filter((x): x is string => typeof x === "string").slice(0, TOI_DA_Y_DINH) : [];
  } catch { return []; }
}

const KHOA_CHUOI = "hbt.hom_nay";

/** Chuỗi ngày ghé liên tiếp, tính theo ngày xem engine trả (giờ Việt Nam). */
export function capNhatChuoi(cu: { ngay: string; chuoi: number } | null, homNay: string): { ngay: string; chuoi: number } {
  if (!cu) return { ngay: homNay, chuoi: 1 };
  if (cu.ngay === homNay) return cu;
  const hom_qua = new Date(Date.parse(`${homNay}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  return { ngay: homNay, chuoi: cu.ngay === hom_qua ? cu.chuoi + 1 : 1 };
}

function docChuoi(): { ngay: string; chuoi: number } | null {
  try { const j = JSON.parse(localStorage.getItem(KHOA_CHUOI) ?? "null"); return j && typeof j.ngay === "string" && typeof j.chuoi === "number" ? j : null; }
  catch { return null; }
}

/** "Ngày cá nhân 7: hợp nghỉ…" → "Hợp nghỉ…" (bỏ tiền tố, viết hoa chữ đầu). */
const boTienTo = (s: string) => { const t = s.replace(/^Ngày cá nhân \d+:\s*/, "").replace(/^Personal Day \d+:\s*/, ""); return t.charAt(0).toUpperCase() + t.slice(1); };

const thu = (iso: string) => new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" })
  .format(new Date(`${iso}T00:00:00Z`));


/** Ngày hôm nay theo múi giờ của máy người dùng (YYYY-MM-DD); máy không có Intl hợp lệ → giờ Việt Nam. */
function ngayMay(): string {
  try { return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
  catch { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()); }
}

// HN-GOP: nhịp "Về tôi" (nội dung /ban-than cũ) chỉ tải mã khi người dùng mở nhịp ấy.
const BanThan = dynamic(() => import("@/app/ban-than/BanThan").then((m) => m.BanThan), { loading: () => <KhungTai /> });

export function HomNay() {
  const hoSo = useHoSo();
  const c = useChu();
  // EN-ALL GĐ 8: /en/today — chữ trang từ lib/chu/hom-nay.ts; phần chưa có bản Anh (chia sẻ, tài khoản, nhắc…) ẩn hẳn.
  const { c: h, en, ma } = useChuHomNay();
  const d = useDuong();
  const [the, setThe] = useState<TheHomNay | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [chuoi, setChuoi] = useState<{ so: number; batDauLai: boolean } | null>(null);
  const [ttChuoi, setTtChuoi] = useState<TrangThaiChuoi | null>(null);
  const daGhi = useRef(false);
  const [chon, setChon] = useState<string[]>([]);
  const [duDinh, setDuDinh] = useState("");
  const [cauVua, setCauVua] = useState("");   // HN-HOI: câu vừa gửi — chỉ trong bộ nhớ, để điền sẵn ở "Hỏi một quyết định"
  const [dangXem, setDangXem] = useState(false);
  const [moGio, setMoGio] = useState(false);
  // HN-GOP: ba nhịp của trang. Nhịp theo neo trên URL (#ve-toi, #tuan-nay, #huy-hieu…); nhịp chưa mở thì chưa dựng
  // (không gọi engine thừa), đã mở rồi thì giữ nguyên trạng thái khi đổi qua lại.
  const [nhip, setNhip] = useState<Nhip>("hom_nay");
  const [daMo, setDaMo] = useState<Record<Nhip, boolean>>({ hom_nay: true, tuan: false, toi: false });
  const neoCho = useRef<string | null>(null);
  const moNhip = (n: Nhip) => { setNhip(n); setDaMo((v) => (v[n] ? v : { ...v, [n]: true })); };
  const doiNhip = (n: Nhip) => {
    moNhip(n);
    try { history.replaceState(null, "", `${location.pathname}${location.search}#${NEO_NHIP[n]}`); } catch { /* bỏ qua */ }
    ghi("chart_interacted", { kind: "nhip_doi", muc: n });
  };
  useEffect(() => {
    const xet = () => {
      const n = nhipTuNeo(location.hash);
      if (!n) return;
      neoCho.current = location.hash.slice(1);
      moNhip(n);
    };
    xet();
    // MENU-HN: link trong site tới CHÍNH trang này (menu "Tuần & tháng này", "Về tôi", "Hôm nay của bạn") đi qua bộ định
    // tuyến của Next (pushState) nên KHÔNG phát hashchange → nghe cú bấm, đọc neo từ chính link. Link không neo = nhịp đầu.
    const bam = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank") return;
      let u: URL;
      try { u = new URL(a.href, location.href); } catch { return; }
      if (u.origin !== location.origin || u.pathname !== location.pathname || u.search) return;
      const n = u.hash ? nhipTuNeo(u.hash) : "hom_nay";
      if (!n) return;
      neoCho.current = u.hash ? u.hash.slice(1) : null;
      moNhip(n);
      if (!u.hash) window.scrollTo({ top: 0 });
    };
    document.addEventListener("click", bam);
    window.addEventListener("hashchange", xet);
    return () => { window.removeEventListener("hashchange", xet); document.removeEventListener("click", bam); };
  }, []);
  // Neo nằm trong nhịp vừa mở (bấm link "#tuan-nay" khi đang ở nhịp khác): chờ khối dựng xong rồi cuộn tới MỘT lần.
  useEffect(() => {
    const id = neoCho.current;
    if (!id || nhipTuNeo(id) !== nhip) return;
    let lan = 0, hen = 0;
    const thu = () => {
      const el = document.getElementById(id);
      if (el && el.offsetParent !== null) {
        neoCho.current = null;
        if (id !== NEO_NHIP[nhip]) (el.closest("section, [data-neo]") ?? el).scrollIntoView({ block: "start" });
        return;
      }
      if (++lan < 40) hen = window.setTimeout(thu, 100);
    };
    thu();
    return () => window.clearTimeout(hen);
  }, [nhip, daMo]);
  // Bốn con số của người xem (bài đọc thần số — engine tính) cho dải danh tính và mặt số.
  const { kq } = useBaiDoc(hoSo);
  // BT-UI: phút trong ngày theo đồng hồ máy (chỉ đọc ở trình duyệt, cập nhật mỗi phút) → chip "Giờ tốt sắp tới".
  const [phut, setPhut] = useState<number | null>(null);
  const ngayThe = the?.ngay_xem;
  useEffect(() => {
    if (!ngayThe) return;
    const doc = () => setPhut(phutCuaNgay(ngayThe));   // trang mở qua nửa đêm → null (không gán giờ tốt hôm qua cho hôm nay)
    doc();
    const h = window.setInterval(doc, 60_000);
    return () => window.clearInterval(h);
  }, [ngayThe]);

  /** Gọi engine; `yDinh`/`cau` rỗng = thẻ cơ bản. Ý định đã nhớ của hôm nay được gửi kèm ngay lần đầu. */
  function taiThe(yDinh: string[], cau: string) {
    if (!hoSo) return Promise.reject(new Error(h("loi.ho_so")));
    return fetch("/api/thanso/hom-nay", kemNgonNgu("/api/thanso/hom-nay", {
      method: "POST", headers: { "content-type": "application/json" },
      // QTE-2 giai đoạn 0: "hôm nay" theo đồng hồ máy người dùng (ở Mỹ 20:00 vẫn là hôm nay, dù Việt Nam đã sang ngày mai).
      body: JSON.stringify({ ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam, ngay_xem: ngayMay(), ...(en ? {} : khaiHoanCanh(hoSo)),
        ...(yDinh.length ? { y_dinh: yDinh } : {}), ...(cau.trim() ? { du_dinh: cau.trim().slice(0, 200) } : {}) }),
    })).then(async (r) => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j as { error?: string }).error ?? h("loi.the"));
      return j as TheHomNay;
    });
  }

  async function xemYDinh() {
    if (!the || dangXem) return;
    setDangXem(true);
    try {
      const t = await taiThe(chon, duDinh);
      setThe(t); setLoi(null);
      const ma = t.y_dinh_hom_nay.map((x) => x.ma);
      try { localStorage.setItem(KHOA_Y_DINH, JSON.stringify({ ngay: t.ngay_xem, ma })); } catch { /* bỏ qua */ }
      // KC-4 GĐ2: nhớ trên máy để sáng mai hỏi lại "gợi ý đó có đúng với bạn không?" (thông báo hoặc khối Hôm qua).
      void nhoYDinhHomNay(t.ngay_xem, t.ngay_ca_nhan.so, t.y_dinh_hom_nay);
      setChon(ma);
      ghi("daily_intent_set", { y_dinh: ma.join(","), go_tay: duDinh.trim() ? 1 : 0,
        ...(t.nhan_ra == null ? {} : { nhan_ra: t.nhan_ra ? 1 : 0, nhom_chua_ho_tro: (t.nhom_chua_ho_tro ?? []).join(",") }) });
      setCauVua(duDinh);
      setDuDinh("");
    } catch (e) { setLoi(e instanceof Error ? e.message : h("loi.chung")); }
    finally { setDangXem(false); }
  }

  function batTat(ma: string) {
    setChon((c) => c.includes(ma) ? c.filter((x) => x !== ma) : c.length >= TOI_DA_Y_DINH ? c : [...c, ma]);
  }

  useEffect(() => {
    if (!hoSo) return;
    let huy = false;
    const daNho = docYDinh(ngayMay());
    // KC-3: link gợi mở từ mảng khác mang ?y_dinh= (mã trong 11 ý định) → chọn sẵn.
    const q = new URLSearchParams(location.search).get("y_dinh");
    const hopLe = q && ["cong_viec", "gap_go", "hoc_tap", "tinh_cam", "gia_dinh", "chi_tieu", "van_dong", "bat_dau", "di_chuyen", "nghi_ngoi", "sang_tao"].includes(q) ? q : null;
    setChon(hopLe && !daNho.includes(hopLe) ? [...daNho, hopLe].slice(0, TOI_DA_Y_DINH) : daNho);
    taiThe(daNho, "").then((t) => {
      if (huy) return;
      setThe(t); setLoi(null);
      // App đã cài mở khi mất mạng: trang ngoại tuyến (sw.js) đọc lại thẻ hôm nay từ máy này — chỉ số + hai câu đã hiện.
      try { localStorage.setItem("hbt.ngoai_tuyen.v1", JSON.stringify({ ngay: t.ngay_xem, so: t.ngay_ca_nhan.so, nghia: boTienTo(t.ngay_ca_nhan.nghia), tu_soi: t.ngay_ca_nhan.tu_soi })); } catch { /* riêng tư */ }
      // KV-THANG: nhật ký ngày ghé trên máy (ngày xem engine, số ngày cá nhân, tháng cá nhân) — nền cho lịch + tổng kết tháng.
      ghiGhe(hoSo, t.ngay_xem, t.ngay_ca_nhan.so, t.thang_ca_nhan?.so);
      const cu = docChuoi();
      const moi = capNhatChuoi(cu, t.ngay_xem);
      try { localStorage.setItem(KHOA_CHUOI, JSON.stringify(moi)); } catch { /* chế độ riêng tư: bỏ qua chuỗi */ }
      setChuoi({ so: moi.chuoi, batDauLai: Boolean(cu && cu.ngay !== t.ngay_xem && moi.chuoi === 1) });
      if (!daGhi.current) { daGhi.current = true; ghi("daily_viewed", { chuoi: moi.chuoi }); }
    }).catch((e: Error) => { if (!huy) setLoi(e.message); });
    return () => { huy = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- taiThe chỉ đọc hoSo
  }, [hoSo]);

  useBatDauDoc("hom_nay", Boolean(the));
  const daMoGio = useRef(false);
  useEffect(() => {
    if (buoiCuaPhut(phut) !== "trua" || daMoGio.current) return;
    daMoGio.current = true;   // giữa ngày: mở sẵn bảng giờ tốt một lần; người dùng đóng lại thì thôi
    setMoGio(true);
  }, [phut]);
  const sapToi = the?.ba_la && phut !== null ? gioSapToi(the.ba_la.thoi_khac.gio, phut) : null;
  const tieuDe = <TieuDeTrang nho={c("dau.nhan_tren")} lon={h("lon")} />;
  const VT = ["duong_doi", "su_menh", "linh_hon", "nhan_cach"];
  const cacSo: SoCuaToi[] = (kq?.cac_vi_tri ?? []).filter((v) => VT.includes(v.vi_tri) && typeof v.gia_tri === "number")
    .map((v) => ({ vi_tri: v.vi_tri, gia_tri: v.gia_tri as number, ten: h(`mat.vt.${v.vi_tri}`) }));
  // Khối hợp buổi lên ngay dưới thẻ ngày: sáng = ba lá (thứ tự sẵn có), trưa = giờ tốt mở sẵn, tối = câu hỏi nhìn lại.
  const buoi = buoiCuaPhut(phut);
  const toi = buoi === "toi";
  const ten = tenTheo(the?.ten_hien, en);
  if (hoSo === undefined) return <div className="mx-auto max-w-xl">{tieuDe}<KhungTai /></div>;
  if (hoSo === null) {
    return (
      <div className="mx-auto max-w-lg">
        {tieuDe}
        <p className="mb-4 text-fg-muted">{h("chua_ho_so")}</p>
        <Card><NhapHoSo nutGui={h("nut_gui")} onXong={() => { /* useHoSo tự cập nhật */ }} /></Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl md:max-w-2xl lg:max-w-none" data-testid="hom-nay">
      {tieuDe}
      <CuonToiNeo />
      {loi && <Card><p role="alert" className="text-sm text-cinnabar">{loi}</p></Card>}
      {!the && !loi && <KhungTai />}
      {the && (
        /* BT-UI — ba tầng (docs/DE-XUAT-BAN-THAN-HOM-NAY.md mục 4), thứ tự DOM = thứ tự đọc trên điện thoại:
           Tầng 1 "trong 10 giây": dòng ngày + giờ tốt sắp tới → thẻ ngày (câu ghép là câu chính) + Ba lá của ngày.
           Tầng 2 "việc của tôi hôm nay": ý định (cột chính) + nhịp ghé, hỏi lại, nhắc, nhà (cột bên).
           Tầng 3 "đọc thêm": mục gập, mỗi mục hiện sẵn một câu tóm tắt. */
        <div className="space-y-5">
        {!en && <DaiDanhTinh ten={tenGoi(hoSo)} cacSo={cacSo} mo={() => doiNhip("toi")} dangMo={nhip === "toi"} aria={h("dai.aria", { ten: tenGoi(hoSo) })} />}
        <ThanhNhip ds={en ? ["hom_nay", "tuan"] : ["hom_nay", "tuan", "toi"]} nhip={nhip} doi={doiNhip} ten={(n) => h(`nhip.${n}`)} aria={h("nhip.aria")} />
        <div id="nhip-hom_nay" role="tabpanel" aria-labelledby="nhip-tab-hom_nay" hidden={nhip !== "hom_nay"} className="space-y-5" data-testid="hom-nay-luoi">
          <div className="space-y-4" data-tang="1">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
            <span className="inline-flex items-center gap-1.5 capitalize"><CalendarDays className="size-4" aria-hidden />{en ? dinhNgay(the.ngay_xem, ma, "day_du") : thu(the.ngay_xem)}</span>
            {en ? <span className="inline-flex items-center gap-1.5"><MoonStar className="size-4" aria-hidden />
              {h("am", { ngay: String(the.am_lich.ngay), thang: String(the.am_lich.thang), nhuan: the.am_lich.nhuan ? h("nhuan") : "", cc_ngay: the.am_lich.can_chi_ngay, cc_thang: the.am_lich.can_chi_thang, cc_nam: the.am_lich.can_chi_nam })}</span>
            : <span className="inline-flex items-center gap-1.5"><MoonStar className="size-4" aria-hidden />
              Âm lịch {the.am_lich.ngay}/{the.am_lich.thang}{the.am_lich.nhuan ? " (nhuận)" : ""} · ngày {the.am_lich.can_chi_ngay}, tháng {the.am_lich.can_chi_thang}, năm {the.am_lich.can_chi_nam}</span>}
          </p>
          {/* HN-3 (nút nhỏ) + BT-UI: nút giờ nói luôn giờ hoàng đạo SẮP TỚI (web chỉ chọn trong danh sách engine theo đồng hồ máy). */}
          {the.hoang_lich && (
            <div className="flex flex-wrap items-center gap-2" data-testid="chip-hom-nay">
              <button type="button" aria-expanded={moGio} aria-controls="gio-hoang-dao" onClick={() => setMoGio((v) => !v)} data-testid="chip-gio"
                className={`vung-cham inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.8125rem] font-medium transition-colors ${moGio || sapToi ? "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]" : "border-line bg-surface text-fg-muted hover:border-jade/50 hover:text-fg"}`}>
                <Clock className="size-4" aria-hidden />
                {sapToi ? <>{sapToi.dang ? h("gio.dang") : h("gio.sap")}: <b className="font-semibold">{ten("chi", sapToi.gio.chi)}</b> {sapToi.gio.khung}</> : h("gio.hoang_dao")}
              </button>
              {the.que_ngay && (
                <a href="#que-ngay" className="vung-cham inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[0.8125rem] text-fg-muted transition-colors hover:border-gold/60 hover:text-fg">
                  <Hexagon className="size-4" aria-hidden />{en ? h("que_chip", { ten: ten("que_ten", the.que_ngay.ten) }) : <>Quẻ ngày: {the.que_ngay.ten}</>}
                </a>
              )}
              <Link href={d("/xem-ngay-tot")} className={`vung-cham inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.8125rem] font-medium transition-colors ${the.hoang_lich.hoang_dao ? "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]" : "border-moon/50 bg-moon/10 text-moon"}`}>
                <CalendarHeart className="size-4" aria-hidden />{the.hoang_lich.hoang_dao ? h("hoang_dao") : h("hac_dao")}
              </Link>
            </div>
          )}
          {moGio && the.hoang_lich && (
            <div id="gio-hoang-dao" className="bau-troi grid items-center gap-4 p-4 sm:grid-cols-[11rem_1fr]" data-testid="gio-hoang-dao">
              {buoi === "trua" && <p className="eyebrow !text-[rgb(var(--tot-chu))] sm:col-span-2" data-testid="nhan-bay-gio">{h("bg.trua")}</p>}
              <VongGio gio={the.hoang_lich.gio} laHomNay tieuDe={the.hoang_lich.than} phuDe={h("vong_phu")} className="mx-auto w-full max-w-[11rem]" tenChi={(x) => ten("chi", x)} />
              <div>
                <ul className="grid grid-cols-2 gap-2 text-sm lg:grid-cols-3">
                  {the.hoang_lich.gio_hoang_dao.map((g) => (
                    <li key={g.chi}><b className="text-gold">{ten("chi", g.chi)}</b> <span className="text-fg-muted">{g.khung}</span>
                      <span className="block text-xs text-fg-faint">{g.than}</span></li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-fg-faint">{en ? h("vong_ghi", { cc: the.am_lich.can_chi_ngay }) : <>Sáu giờ hoàng đạo của ngày {the.am_lich.can_chi_ngay} theo lịch cổ truyền — tham khảo văn hoá, không phải lời khuyên chọn giờ.</>}</p>
              </div>
            </div>
          )}

          </div>

          {/* Hai cột độc lập ở máy tính (cột nào dài cột ấy, không để khoảng trống khi lật lá); điện thoại: `contents` +
              order → thẻ ngày · ba lá · ý định · nhịp ghé / hỏi lại / nhắc · ngày mai. */}
          <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:items-start">
          <div className="contents lg:col-span-7 lg:flex lg:flex-col lg:gap-5" data-testid="cot-chinh">
          <Card id="the-hom-nay" data-neo className="ktt-san order-1 scroll-mt-24 space-y-4" data-testid="the-hom-nay">
            <p className="text-sm text-fg-muted">{en ? h("the.chao", { ten: tenGoi(hoSo) }) : <>{tenChao(hoSo)}, hôm nay là</>}</p>
            <h2 className="sr-only">{h("the.ngay_cn")}{the.ngay_ca_nhan.so}</h2>
            <MatSoNgay so={the.ngay_ca_nhan.so} nhan={h("mat.nhan")} cacSo={cacSo} aria={h("mat.aria", { so: String(the.ngay_ca_nhan.so) })}
              vien={the.thang_ca_nhan?.so && the.nam_ca_nhan?.so ? h("mat.vien", { thang: String(the.thang_ca_nhan.so), nam: String(the.nam_ca_nhan.so) }) : undefined} />
            <p className="text-center font-serif text-2xl font-medium leading-snug text-fg" data-testid="hom-nay-nghia">{boTienTo(the.ngay_ca_nhan.nghia).replace(/\.$/, "")}</p>
            <ChuThichSo cacSo={cacSo} tieuDe={h("mat.so_cua_ban")} />
            {(() => {
              const trung = cacSo.find((x) => soTrenMat(x.gia_tri) === the.ngay_ca_nhan.so);
              return trung ? <p className="rounded-xl border border-[rgb(var(--tot)/0.45)] bg-[rgb(var(--tot)/0.07)] px-4 py-2.5 text-center text-sm font-medium text-fg" data-testid="mat-so-trung">
                {h("mat.trung", { ten: trung.ten, so: String(trung.gia_tri) })}</p> : null;
            })()}
            {/* Câu ghép (ngày cá nhân + tháng + lịch) do engine viết; engine cũ chưa có thì thôi (nghĩa ngày đã ở trên). */}
            {the.tom_lai && <p className="text-lg leading-relaxed" data-testid="hom-nay-tom-lai">{the.tom_lai}</p>}
            <div className="rounded-xl border border-moon/30 bg-moon/5 p-4">
              <p className="text-xs uppercase tracking-wider text-moon">{h("the.tu_soi")}</p>
              <p className="mt-1">{the.ngay_ca_nhan.tu_soi}</p>
            </div>
            <SoNoiBatNgay hoSo={hoSo} />
            <div className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-4">
              <NutChiaSeNgay hoSo={hoSo} soNgay={the.ngay_ca_nhan.so} chuDe={boTienTo(the.ngay_ca_nhan.nghia).replace(/\.$/, "").toLowerCase()}
                kind="hom_nay" testId="chia-se-the-hom-nay" nho />
              <a href="#y-dinh" className="vung-cham inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm text-gold hover:underline">{`${h("the.y_dinh")} `}<ArrowDown className="size-4" aria-hidden /></a>
            </div>
          </Card>

          {the.nen_lam && <NenLam khoi={the.nen_lam} className={toi ? "order-4" : "order-3"} />}

          <section id="y-dinh" aria-labelledby="y-dinh-h" className={cn(toi ? "order-4" : "order-3", "glass scroll-mt-24 space-y-4 rounded-2xl p-5")} data-testid="y-dinh">
            <div>
              <h2 id="y-dinh-h" className="text-xl">{c("y_dinh.tieu_de")}</h2>
              <p className="mt-1 text-sm text-fg-muted">{en ? h("yd.dan", { toi_da: String(TOI_DA_Y_DINH), so: String(the.ngay_ca_nhan.so) }) : <>Chọn tối đa {TOI_DA_Y_DINH} việc hoặc gõ ngắn — xem việc đó hợp nhịp ngày {the.ngay_ca_nhan.so} thế nào và nên làm theo cách nào.</>}</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={h("yd.aria")}>
              {Object.entries(the.danh_sach_y_dinh).map(([ma, y]) => {
                const Icon = ICON[y.bieu_tuong] ?? Sparkles;
                const bat = chon.includes(ma);
                return (
                  <button key={ma} type="button" aria-pressed={bat} title={y.cau_hoi} onClick={() => batTat(ma)}
                    className={`inline-flex items-center gap-1.5 vung-cham min-h-10 rounded-full border px-3 py-2 text-sm transition-colors ${bat ? "border-gold bg-gold/15 text-gold" : "border-line text-fg-muted hover:border-gold/60 hover:text-fg"}`}>
                    <Icon className="size-4" aria-hidden />{y.ten}
                  </button>
                );
              })}
            </div>
            <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); void xemYDinh(); }}>
              <label htmlFor="du-dinh" className="sr-only">{h("yd.nhan_o")}</label>
              <input id="du-dinh" value={duDinh} maxLength={200} onChange={(e) => setDuDinh(e.target.value)} autoComplete="off"
                placeholder={h("yd.goi_y")}
                className="min-w-0 flex-1 rounded-xl border border-line bg-bg/60 px-3 py-2 text-sm outline-none focus:border-gold" />
              <Button type="submit" size="sm" disabled={dangXem || (!chon.length && !duDinh.trim())}>{dangXem ? h("yd.dang") : h("yd.nut")}</Button>
            </form>
            <p className="text-xs text-fg-faint">{h("yd.rieng_tu")}</p>

            {the.ho_tro && (
              <div role="alert" className="flex gap-3 rounded-xl border border-cinnabar/40 bg-cinnabar/[0.06] p-4 text-sm" data-testid="ho-tro">
                <LifeBuoy className="mt-0.5 size-5 shrink-0 text-cinnabar" aria-hidden /><p>{the.ho_tro}</p>
              </div>
            )}
            {!the.ho_tro && the.loi_giai && <LoiGiai khoi={the.loi_giai} cau={cauVua} />}
            {the.y_dinh_hom_nay.length > 0 && (
              <ul className="space-y-3" data-testid="y-dinh-ket-qua">
                {the.y_dinh_hom_nay.map((x) => {
                  const Icon = ICON[x.bieu_tuong] ?? Sparkles;
                  return (
                    <li key={x.ma} className={`rounded-xl border p-4 ${x.nhip === "thuan" ? "the-tot" : x.nhip === "can_nhac" ? "the-chuy" : "border-line/70 bg-surface"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="inline-flex items-center gap-2 text-lg"><Icon className="size-4 text-gold" aria-hidden />{x.ten}</h3>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${NHIP[x.nhip].lop}`}>{h(KHOA_NHIP[x.nhip])}</span>
                      </div>
                      <p className="mt-2 font-medium">{x.nhan}</p>
                      <p className="mt-1 text-sm">{x.cach_lam}</p>
                      <p className="mt-2 text-sm text-moon">{en ? h("yd.tu_soi", { cau: x.tu_soi }) : <>Tự soi: {x.tu_soi}</>}</p>
                    </li>
                  );
                })}
              </ul>
            )}
            {the.hoang_lich && the.hoang_lich.viec.length > 0 && the.y_dinh_hom_nay.length > 0 && (
              <ul className="space-y-1 text-sm" data-testid="hl-viec">
                {the.hoang_lich.viec.map((v) => (
                  en ? <li key={v.ma_viec}><span className="text-fg-muted">{h("yd.hl", { ten: v.ten.toLowerCase() })}</span>{" "}
                    <b className={DANH_GIA_VIEC[v.danh_gia].lop}>{h(DANH_GIA_VIEC[v.danh_gia].khoa)}</b>
                    {v.danh_gia !== "tot" && v.ngay_tot_gan && <>{h("yd.hl_gan")}<Link href={d(`/xem-ngay-tot/${v.ngay_tot_gan.ngay}`)} className="text-gold hover:underline">{dinhNgay(v.ngay_tot_gan.ngay, ma, "dai")}</Link></>}
                  </li>
                  : <li key={v.ma_viec}><span className="text-fg-muted">Theo hoàng lịch, việc {v.ten.toLowerCase()}:</span>{" "}
                    <b className={DANH_GIA_VIEC[v.danh_gia].lop}>{DANH_GIA_VIEC[v.danh_gia].chu}</b>
                    {v.danh_gia !== "tot" && v.ngay_tot_gan && <> — ngày hợp gần nhất <Link href={`/xem-ngay-tot/${v.ngay_tot_gan.ngay}`} className="text-gold hover:underline">{dmy(v.ngay_tot_gan.ngay)}</Link></>}
                  </li>
                ))}
              </ul>
            )}
            {!the.ho_tro && duDinh === "" && chon.length > 0 && the.y_dinh_hom_nay.length === 0 && (
              <p className="text-sm text-fg-muted">{h("yd.bam")}</p>
            )}
          </section>

          <Card className="order-6 flex items-start gap-3" data-testid="ngay-mai">
            <Sunrise className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
            {en ? <p className="text-sm"><span className="text-fg-muted">{h("mai", { so: String(the.ngay_mai.so) })}</span>{" "}
              {boTienTo(the.ngay_mai.nghia)} <span className="text-fg-muted">{h("mai.lat")}</span></p>
            : <p className="text-sm"><span className="text-fg-muted">Ngày mai — Ngày cá nhân {the.ngay_mai.so}:</span>{" "}
              {boTienTo(the.ngay_mai.nghia)} <span className="text-fg-muted">Mở lại vào ngày mai để lật ba lá mới.</span></p>}
          </Card>
          </div>

          {/* Cột bên: ba lá của ngày, rồi nhịp ghé, hỏi lại, nhắc, nhà — khối nào không có gì để hiện thì tự ẩn. */}
          <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-5" data-testid="cot-ben">
            {!en && <div className={cn("empty:hidden", toi ? "order-2" : "order-4")} data-testid="khoi-nhin-lai">
              <HoiHomQua homNay={the.ngay_xem} tieuDe={c("hom_qua.tieu_de")} cau={(b) => c("hom_qua.cau", b)} camOn={c("hom_qua.cam_on")}
                tren={toi ? <p className="eyebrow !text-[rgb(var(--tot-chu))]" data-testid="nhan-bay-gio">{h("bg.toi")}</p> : undefined} />
            </div>}
            <div className={cn("empty:hidden", toi ? "order-3" : "order-2")}>
              {buoi === "sang" && the.ba_la && <p className="eyebrow mb-2 !text-[rgb(var(--tot-chu))]" data-testid="nhan-bay-gio">{h("bg.sang")}</p>}
              {the.ba_la
                ? <BaLaNgay baLa={the.ba_la} ngay={the.ngay_xem} hoSo={hoSo} tieuDe={c("ba_la.tieu_de")} tenHien={the.ten_hien} />
                /* Engine cũ (deploy lệch) chưa trả ba_la → giữ lá bài đầu ngày một lá như trước (bản Anh: không có). */
                : !en && <LaBaiDauNgay the={the} hoSo={hoSo} tieuDe={c("la_bai.tieu_de")} />}
            </div>
            {!en && <div className="order-5 flex flex-col gap-5 empty:hidden">
            <div className="empty:hidden"><HoiSau30Ngay homNay={the.ngay_xem} /></div>
            {chuoi !== null && (
              <section aria-label="Nhịp ghé của bạn" className="glass space-y-4 rounded-2xl p-5" data-testid="the-hom-nay-ben">
                <ChuoiNgay chuoiMay={chuoi.so} batDauLaiMay={chuoi.batDauLai} ngay={the.ngay_xem} onTrangThai={setTtChuoi}
                  so={the.ngay_ca_nhan.so} hoSo={hoSo}
                  ngayGheMay={thongKeThang(docNhatKy(hoSo), Number(the.ngay_xem.slice(0, 4)), Number(the.ngay_xem.slice(5, 7))).ngay} />
                {/* SAO-HH: hẹn 7/30 ngày — chờ /api/sao/chuoi trả lời để lấy đúng nguồn chuỗi (tài khoản hay máy). */}
                {ttChuoi !== null && (
                  <HenChinhMinh hoSo={hoSo} ngay={the.ngay_xem} tieuDe={c("hen.tieu_de")}
                    chuoi={ttChuoi.tai_khoan && ttChuoi.dang_nhap && ttChuoi.san_sang ? ttChuoi.chuoi : chuoi.so}
                    nguon={ttChuoi.tai_khoan && ttChuoi.dang_nhap && ttChuoi.san_sang ? "tai_khoan" : "may"} />
                )}
              </section>
            )}
            {/* KV-THANG: tổng kết tháng trước (≥ 3 ngày ghé, đóng được) + lối sang "12 tháng tới"; số máy chủ khi đã đăng nhập (0032). */}
            <div className="empty:hidden"><TongKetThang hoSo={hoSo} homNay={the.ngay_xem} noi="hom_nay" thangNay={the.thang_ca_nhan}
              mayChu={ttChuoi === null ? undefined : ttChuoi.tai_khoan && ttChuoi.dang_nhap && ttChuoi.san_sang ? ttChuoi.thang_truoc ?? null : null} /></div>
            <div className="empty:hidden"><NhacHomNay homNay={the.ngay_xem} /></div>
            {/* Nhắc có hạn (≤ 45 ngày trước Lập xuân) → ở lại nhịp Hôm nay; thẻ nhà / cửa hàng theo tháng, việc tuần ở nhịp Tuần & tháng. */}
            <div className="empty:hidden"><KhuGiuYenSapDoi /></div>
            <div className="empty:hidden"><MoiCaiApp noi="hom_nay" /></div>
            </div>}
          </div>
          </div>


          {/* Tầng 3 — đọc thêm: từng môn nói gì về hôm nay. Gập sẵn, mỗi mục một câu tóm tắt. */}
          <section aria-labelledby="doc-them" className="space-y-3" data-tang="3" data-testid="doc-them">
            <div>
              <h2 id="doc-them" className="text-xl">{h("dt.tieu_de")}</h2>
              <p className="mt-1 text-sm text-fg-muted">{h("dt.dan")}</p>
            </div>
            {/* Các mục xếp HAI CỘT độc lập (columns — mở một mục dài không để khoảng trống ở cột bên cạnh). */}
            <div className="gap-3 space-y-3 lg:columns-2 [&>*]:break-inside-avoid">
            {!en && <HaiNguoiHomNay hoSo={hoSo} ngay={the.ngay_xem} />}
            <KyMonHomNay ngay={the.ngay_xem} />

            {the.nhip_bat_tu && (en ? (
              <MucGap ma="bat_tu" testId="nhip-bat-tu" tieuDe={h("bt.tieu_de", { thap_than: ten("thap_than", the.nhip_bat_tu.thap_than) })} tomTat={the.nhip_bat_tu.y_nghia}
                phu={h("bt.phu", { nc: ten("can", the.nhip_bat_tu.nhat_chu), cc: the.nhip_bat_tu.can_chi_ngay })}>
                {the.nhip_bat_tu.y_nghia && <p className="text-sm">{the.nhip_bat_tu.y_nghia}</p>}
                {the.nhip_bat_tu.tinh_cach && <p className="text-sm"><span className="text-jade">{h("bt.nang_luong")}</span> {the.nhip_bat_tu.tinh_cach}</p>}
                {the.nhip_bat_tu.cau_tu_soi && <p className="text-sm text-moon">{h("bt.tu_soi")} {the.nhip_bat_tu.cau_tu_soi}</p>}
                <p className="text-xs text-fg-faint">{the.nhip_bat_tu.cach_tinh} <Link href={d("/bat-tu")} className="text-gold hover:underline">{h("bt.link")}</Link></p>
              </MucGap>
            ) : (
              <MucGap ma="bat_tu" testId="nhip-bat-tu" tieuDe={<>Nhịp Bát tự: ngày {the.nhip_bat_tu.thap_than}</>} tomTat={the.nhip_bat_tu.y_nghia}
                phu={<>nhật chủ {the.nhip_bat_tu.nhat_chu} · ngày {the.nhip_bat_tu.can_chi_ngay}</>}>
                {the.nhip_bat_tu.y_nghia && <p className="text-sm">{the.nhip_bat_tu.y_nghia}</p>}
                {the.nhip_bat_tu.tinh_cach && <p className="text-sm"><span className="text-jade">Năng lượng gợi ý:</span> {the.nhip_bat_tu.tinh_cach}</p>}
                {the.nhip_bat_tu.cau_tu_soi && <p className="text-sm text-moon">Tự soi: {the.nhip_bat_tu.cau_tu_soi}</p>}
                <p className="text-xs text-fg-faint">{the.nhip_bat_tu.cach_tinh} <Link href="/bat-tu" className="text-gold hover:underline">Xem lá Bát tự đầy đủ</Link></p>
              </MucGap>
            ))}
            {the.que_ngay && en && (
              <MucGap id="que-ngay" ma="que" testId="que-ngay" tieuDe={h("que.tieu_de", { ten: ten("que_ten", the.que_ngay.ten) })} tomTat={the.que_ngay.y_chinh}
                phu={h("que.phu", { so: String(the.que_ngay.so), hao: String(the.que_ngay.hao_dong), bien: the.que_ngay.bien ? ` → ${ten("que_ten", the.que_ngay.bien.ten)}` : "" })}>
                {the.que_ngay.y_chinh && <p className="text-sm">{the.que_ngay.y_chinh}</p>}
                {the.que_ngay.loi_khuyen && <p className="text-sm"><span className="text-jade">{h("que.goi_y")}</span> {the.que_ngay.loi_khuyen}</p>}
                {the.que_ngay.cau_tu_soi && <p className="text-sm text-moon">{h("bt.tu_soi")} {the.que_ngay.cau_tu_soi}</p>}
                <p className="text-xs text-fg-faint">{the.que_ngay.cach_khoi}{h("que.chung")}{" "}
                  {the.que_ngay.duong && <Link href={d(duongMoi(the.que_ngay.duong))} className="text-gold hover:underline">{h("que.doc", { ten: ten("que_ten", the.que_ngay.ten) })}</Link>}{" "}
                  · <Link href={d("/kinh-dich?cach=mai_hoa")} className="text-gold hover:underline">{h("que.mai_hoa")}</Link></p>
              </MucGap>
            )}
            {the.que_ngay && !en && (
              <MucGap id="que-ngay" ma="que" testId="que-ngay" tieuDe={<>Quẻ đầu ngày: {the.que_ngay.ten}</>} tomTat={the.que_ngay.y_chinh}
                phu={<>quẻ {the.que_ngay.so} · hào {the.que_ngay.hao_dong} động{the.que_ngay.bien ? ` → ${the.que_ngay.bien.ten}` : ""}</>}>
                {the.que_ngay.y_chinh && <p className="text-sm">{the.que_ngay.y_chinh}</p>}
                {the.que_ngay.loi_khuyen && <p className="text-sm"><span className="text-jade">Gợi ý:</span> {the.que_ngay.loi_khuyen}</p>}
                {the.que_ngay.cau_tu_soi && <p className="text-sm text-moon">Tự soi: {the.que_ngay.cau_tu_soi}</p>}
                <QueRieng homNay={the.ngay_xem} />
                <p className="text-xs text-fg-faint">{the.que_ngay.cach_khoi} Mọi người cùng một quẻ trong ngày.{" "}
                  {the.que_ngay.duong && <Link href={duongMoi(the.que_ngay.duong)} className="text-gold hover:underline">Đọc quẻ {the.que_ngay.ten}</Link>}{" "}
                  · <Link href="/kinh-dich?cach=mai_hoa" className="text-gold hover:underline">Gieo quẻ Mai Hoa theo giờ này</Link></p>
              </MucGap>
            )}
            {the.hoang_lich && en && (
              <MucGap ma="hoang_lich" testId="hoang-lich-hom-nay" tieuDe={c("hoang_lich.tieu_de")}
                phu={<>{the.hoang_lich.hoang_dao ? h("hl.hoang_dao") : h("hl.hac_dao")} · {the.hoang_lich.than}</>}
                tomTat={the.hoang_lich.nghi.length > 0 ? h("hl.nen_tom", { ds: the.hoang_lich.nghi.slice(0, 3).join(", ") }) : h("hl.truc_tom", { truc: the.hoang_lich.truc, y: the.hoang_lich.truc_y })}>
                <p className="text-sm">{h("hl.truc", { truc: the.hoang_lich.truc, y: the.hoang_lich.truc_y, xung: the.hoang_lich.xung_tuoi,
                  ky: the.hoang_lich.ky_dan_gian.length > 0 ? ` · ${the.hoang_lich.ky_dan_gian.join(", ")}` : "" })}</p>
                {the.hoang_lich.tuoi && <p className="text-sm" data-testid="hl-tuoi">{h("hl.tuoi", { cc: the.hoang_lich.tuoi.can_chi })} <b>{the.hoang_lich.tuoi.quan_he.ten}</b> — {the.hoang_lich.tuoi.quan_he.nghia}.</p>}
                {the.hoang_lich.nghi.length > 0 && <p className="text-sm"><span className="font-semibold text-[rgb(var(--tot-chu))]">{h("hl.nen")}</span> {the.hoang_lich.nghi.join(", ")}</p>}
                {the.hoang_lich.ky.length > 0 && <p className="text-sm"><span className="font-semibold text-[rgb(var(--chuy-chu))]">{h("hl.kieng")}</span> {the.hoang_lich.ky.join(", ")}</p>}
                <p className="text-sm"><Link href={d("/xem-ngay-tot")} className="text-gold hover:underline">{h("hl.link")}</Link>
                  {the.hoang_lich.ngay_tot_gan && <span className="text-fg-muted">{h("hl.gan", { ngay: dinhNgay(the.hoang_lich.ngay_tot_gan.ngay, ma, "dai") })}</span>}</p>
              </MucGap>
            )}
            {the.hoang_lich && !en && (
              <MucGap ma="hoang_lich" testId="hoang-lich-hom-nay" tieuDe={c("hoang_lich.tieu_de")}
                phu={<>{the.hoang_lich.hoang_dao ? "Hoàng đạo" : "Hắc đạo"} · {the.hoang_lich.than}</>}
                tomTat={the.hoang_lich.nghi.length > 0 ? <>Nên: {the.hoang_lich.nghi.slice(0, 3).join(", ")}</> : <>Trực {the.hoang_lich.truc} ({the.hoang_lich.truc_y})</>}>
                <p className="text-sm">Trực <b>{the.hoang_lich.truc}</b> ({the.hoang_lich.truc_y}) · xung tuổi {the.hoang_lich.xung_tuoi}
                  {the.hoang_lich.ky_dan_gian.length > 0 && ` · ${the.hoang_lich.ky_dan_gian.join(", ")}`}</p>
                {the.hoang_lich.tuoi && <p className="text-sm" data-testid="hl-tuoi">Tuổi bạn ({the.hoang_lich.tuoi.can_chi}): <b>{the.hoang_lich.tuoi.quan_he.ten}</b> — {the.hoang_lich.tuoi.quan_he.nghia}.</p>}
                {the.hoang_lich.nghi.length > 0 && <p className="text-sm"><span className="font-semibold text-[rgb(var(--tot-chu))]">Nên:</span> {the.hoang_lich.nghi.join(", ")}</p>}
                {the.hoang_lich.ky.length > 0 && <p className="text-sm"><span className="font-semibold text-[rgb(var(--chuy-chu))]">Kiêng:</span> {the.hoang_lich.ky.join(", ")}</p>}
                <p className="text-sm"><Link href="/xem-ngay-tot" className="text-gold hover:underline">Xem đủ giờ tốt, hướng xuất hành, tìm ngày đẹp →</Link>
                  {the.hoang_lich.ngay_tot_gan && <span className="text-fg-muted"> · Ngày đẹp gần nhất: {dmy(the.hoang_lich.ngay_tot_gan.ngay)}</span>}</p>
              </MucGap>
            )}

            {the.cau_hoi_noi_bat.length > 0 && (
              <MucGap ma="cau_hoi" testId="cau-hoi-noi-bat" tieuDe={c("noi_bat.tieu_de")} tomTat={the.cau_hoi_noi_bat[0]}>
                <ul className="space-y-2 text-sm">{the.cau_hoi_noi_bat.map((x) => <li key={x} className="border-l-2 border-moon/50 pl-3">{x}</li>)}</ul>
              </MucGap>
            )}
            {en && (
            <MucGap ma="phai_khac" testId="ngay-chaldea" tieuDe={h("ch.tieu_de")}
              phu={h("ch.phu", { so: String(the.ngay_pho_quat.so), ch: String(the.chaldea.so), kep: the.chaldea.kep ? h("ch.kep", { kep: String(the.chaldea.kep) }) : "" })}
              tomTat={the.ngay_pho_quat.nghia ?? h("ch.hai_cach")}>
              {the.ngay_pho_quat.nghia && (
                <p className="text-sm" data-testid="ngay-pho-quat"><span className="inline-flex items-center gap-1.5 text-fg-muted"><Globe2 className="size-4" aria-hidden />{h("ch.chung", { so: String(the.ngay_pho_quat.so) })}</span> {the.ngay_pho_quat.nghia}</p>
              )}
              <p className="text-sm"><span className="text-fg-muted">{h("ch.theo", { so: String(the.chaldea.so), kep: the.chaldea.kep ? h("ch.kep_ngan", { kep: String(the.chaldea.kep) }) : "" })}</span>{" "}
                {the.chaldea.nghia_kep ? <><b>{the.chaldea.nghia_kep.bieu_tuong}</b> — {the.chaldea.nghia_kep.xu_huong}</>
                  : the.chaldea.nghia_goc && <><b>{the.chaldea.nghia_goc.ten}</b> ({the.chaldea.nghia_goc.hanh_tinh})</>}</p>
              <p className="text-xs text-fg-muted">{the.chaldea.cong_huong ? h("ch.cong_huong", { so: String(the.chaldea.so_ngay_sinh) }) : h("ch.so_sinh", { so: String(the.chaldea.so_ngay_sinh) })}{" "}
                <Link href={d("/than-so")} className="text-gold hover:underline">{h("ch.link")}</Link></p>
            </MucGap>
            )}
            {!en && (
            <MucGap ma="phai_khac" testId="ngay-chaldea" tieuDe="Ngày chung và phái Chaldea"
              phu={<>ngày chung số {the.ngay_pho_quat.so} · Chaldea số {the.chaldea.so}{the.chaldea.kep ? ` (kép ${the.chaldea.kep})` : ""}</>}
              tomTat={the.ngay_pho_quat.nghia ?? "Hai cách tính khác cho cùng ngày này."}>
              {the.ngay_pho_quat.nghia && (
                <p className="text-sm" data-testid="ngay-pho-quat"><span className="inline-flex items-center gap-1.5 text-fg-muted"><Globe2 className="size-4" aria-hidden />Ngày chung của mọi người (số {the.ngay_pho_quat.so}):</span> {the.ngay_pho_quat.nghia}</p>
              )}
              <p className="text-sm"><span className="text-fg-muted">Theo phái Chaldea (số {the.chaldea.so}{the.chaldea.kep ? ` · kép ${the.chaldea.kep}` : ""}):</span>{" "}
                {the.chaldea.nghia_kep ? <><b>{the.chaldea.nghia_kep.bieu_tuong}</b> — {the.chaldea.nghia_kep.xu_huong}</>
                  : the.chaldea.nghia_goc && <><b>{the.chaldea.nghia_goc.ten}</b> ({the.chaldea.nghia_goc.hanh_tinh})</>}</p>
              <p className="text-xs text-fg-muted">{the.chaldea.cong_huong
                ? `Trùng số ngày sinh của bạn (${the.chaldea.so_ngay_sinh}) — phái này gọi là ngày cộng hưởng.`
                : `Số ngày sinh của bạn theo Chaldea là ${the.chaldea.so_ngay_sinh}.`} <Link href="/than-so" className="text-gold hover:underline">Xem bài đọc Chaldea</Link></p>
            </MucGap>
            )}
            </div>
          </section>

          <CuoiBaiDoc moDun="hom_nay" cauHoi={h("cuoi.hoi")} />
          <p className="text-xs text-fg-faint">{the.luu_y}</p>
        </div>
        {daMo.tuan && (
        <div id="nhip-tuan" role="tabpanel" aria-labelledby="nhip-tab-tuan" hidden={nhip !== "tuan"} className="space-y-5" data-testid="nhip-tuan">
          {/* TUAN-V2 — tuần này: khu riêng, đứng TRƯỚC "Đọc thêm về hôm nay" (không phải chuyện của riêng hôm nay). */}
          <TuanCuaToi hoSo={hoSo} ngay={the.ngay_xem} />
          <p className="text-sm"><Link href={d("/thoi-gian-toi")} className="inline-flex min-h-8 items-center text-gold hover:underline" data-testid="hn-90-ngay"
            onClick={() => ghi("cross_cta_clicked", { tu: "hom_nay_90_ngay", den: "thoi_gian" })}>{h("tn.90_ngay")}</Link></p>
          <section aria-labelledby="thang-nam-td" className="space-y-3" data-testid="thang-nam-khu">
            <h2 id="thang-nam-td" className="text-xl">{h("tt.tieu_de")}</h2>
            {(the.thang_ca_nhan.chu_de || the.nam_ca_nhan.chu_de) && en && (
              <MucGap id="thang-nam" moSan ma="thang_nam" testId="thang-nam" tieuDe={h("tn.tieu_de")}
                tomTat={<>{the.thang_ca_nhan.chu_de}{the.thang_ca_nhan.chu_de && the.nam_ca_nhan.chu_de ? " · " : ""}{the.nam_ca_nhan.chu_de}</>}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[{ nhan: h("tn.thang", { thang: dinhNgay({ nam: the.nam_ca_nhan.nam, thang: the.thang_ca_nhan.thang, ngay: 1 }, ma, "thang_nam") }), ...the.thang_ca_nhan },
                    { nhan: h("tn.nam", { nam: String(the.nam_ca_nhan.nam) }), ...the.nam_ca_nhan }].map((x) => x.chu_de && (
                    <article key={x.nhan} className="rounded-xl border border-line/70 bg-bg/40 p-4">
                      <div className="flex items-center justify-between text-sm text-fg-muted"><span>{x.nhan}</span>
                        <span className="rounded-full bg-gold/15 px-2 py-0.5 font-semibold text-gold">{h("tn.so", { so: String(x.so) })}</span></div>
                      <h3 className="mt-2 text-lg">{x.chu_de}</h3>
                      {x.nen && <p className="mt-1 text-sm"><span className="font-semibold text-[rgb(var(--tot-chu))]">{h("tn.hop")}</span> {x.nen}</p>}
                      {x.tranh && <p className="mt-1 text-sm"><span className="font-semibold text-[rgb(var(--chuy-chu))]">{h("tn.de_y")}</span> {x.tranh}</p>}
                    </article>
                  ))}
                </div>
              </MucGap>
            )}
            {(the.thang_ca_nhan.chu_de || the.nam_ca_nhan.chu_de) && !en && (
              <MucGap id="thang-nam" moSan ma="thang_nam" testId="thang-nam" tieuDe={<>Tháng {the.thang_ca_nhan.thang} và năm {the.nam_ca_nhan.nam} của bạn</>}
                tomTat={<>{the.thang_ca_nhan.chu_de}{the.thang_ca_nhan.chu_de && the.nam_ca_nhan.chu_de ? " · " : ""}{the.nam_ca_nhan.chu_de}</>}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[{ nhan: `Tháng ${the.thang_ca_nhan.thang}`, ...the.thang_ca_nhan }, { nhan: `Năm ${the.nam_ca_nhan.nam}`, ...the.nam_ca_nhan }].map((x) => x.chu_de && (
                    <article key={x.nhan} className="rounded-xl border border-line/70 bg-bg/40 p-4">
                      <div className="flex items-center justify-between text-sm text-fg-muted"><span>{x.nhan}</span>
                        <span className="rounded-full bg-gold/15 px-2 py-0.5 font-semibold text-gold">số {x.so}</span></div>
                      <h3 className="mt-2 text-lg">{x.chu_de}</h3>
                      {x.nen && <p className="mt-1 text-sm"><span className="font-semibold text-[rgb(var(--tot-chu))]">Hợp để:</span> {x.nen}</p>}
                      {x.tranh && <p className="mt-1 text-sm"><span className="font-semibold text-[rgb(var(--chuy-chu))]">Để ý:</span> {x.tranh}</p>}
                    </article>
                  ))}
                </div>
                <p className="text-xs"><Link href="/thoi-gian-toi" className="text-gold hover:underline">Xem ba tháng tới và cả năm của bạn →</Link></p>
              </MucGap>
            )}
            {!en && <NhipCaNhan hoSo={hoSo} gon />}
          </section>
          {!en && <div className="grid gap-5 lg:grid-cols-2 lg:items-start [&>*:empty]:hidden">
            <div className="empty:hidden"><ThangNayNha /></div>
            <div className="empty:hidden"><ThangNayNha cuaHang /></div>
            <div className="empty:hidden"><ViecTuanNha /></div>
          </div>}
          {!en && <div className="gap-3 space-y-3 lg:columns-2 [&>*]:break-inside-avoid">
            {!en && hoSo && <BauTroiThangNay hoSo={hoSo} />}            {!en && <TroLucNamNay hoSo={hoSo} nam={Number(the.ngay_xem.slice(0, 4))} />}          </div>}
        </div>
        )}
        {!en && daMo.toi && (
        <div id="nhip-toi" role="tabpanel" aria-labelledby="nhip-tab-toi" hidden={nhip !== "toi"} data-testid="nhip-toi">
          <BanThan veHomNay={() => doiNhip("hom_nay")} />
        </div>
        )}
        </div>
      )}
    </div>
  );
}
