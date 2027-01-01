"use client";
// VZ-2 + UX-CRO — trang Tử vi theo thứ tự ưu tiên giá trị người đọc & chuyển đổi nạp Sao:
//  Tầng 1: Gương soi bản mệnh + Trục "Bây Giờ" + 2 biểu đồ trực quan (Nhịp 12 tháng & Radar 6 mảng đời sống)
//  Tầng 2: Luận giải đời thường toàn bộ 13 chương + Cổng mở khoá Sao & Upsell Hội viên Năm
//  Tầng 3: Bản đồ 12 cung tương tác & Mạng đường bay Tứ Hoá 2 chặng
//  Tầng 4: Thiên Bàn 12 cung 4×4 + Chi tiết cung & Bản đồ Trợ lực
//  Tầng 5: Lưu nguyệt 12 tháng + Sub-tab 4 công cụ chuyên sâu + Cách cục & Sách xưa
//  Tầng 6: Hỏi đáp chuyên sâu chiếm trọn chiều ngang ở cuối trang.
import { lichCuaBan, type LichLaSo } from "@/lib/ban/lich";
import { SatVoiBan } from "@/components/hoso/SatVoiBan";
import { HoiHoanCanhNhanh } from "@/components/luan-giai/HoiHoanCanhNhanh";
import { D } from "@/components/khung/cau";
import { caoDinhTren } from "@/lib/thanh-mang";
import { useChu } from "@/components/cms/DauCms";
import { useChuChung } from "@/components/cms/ChuChung";
import Link from "@/components/khung/Lien";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { XemCungDetail } from "@/components/luan-giai/XemCungLaSo";
import { CuonToiNeo } from "@/components/khung/CuonToiNeo";
import {
  BookOpenText, CalendarClock, CalendarRange, ChevronDown, ChevronLeft, ChevronRight, Clock3, Compass,
  Download, HeartHandshake, MessageCircleQuestion, Moon, Orbit, ScrollText, Wrench, SlidersHorizontal, Sparkles, Waypoints,
} from "lucide-react";
import type { ChartInputVao, LaSoOutputT, LuuNguyetOutputT, PhaiLuuNguyet, VanHanOutputT } from "@/app/api/tuvi/schema";
import { KhungChat } from "@/components/hoi/KhungChat";
import { HanhDongTrucQuan } from "@/components/hoi/TrucQuan";
import { HaiLaSo } from "@/components/chan-dung/HaiLaSo";
import { CuoiBaiDoc, MocDocXong, useBatDauDoc } from "@/components/khung/CuoiBaiDoc";
import { TruongPhai, type ThangNhuan } from "@/components/huyen-hoc/TruongPhai";
import { CachCuc } from "@/components/huyen-hoc/CachCuc";
import { SachXuaNoi } from "@/components/huyen-hoc/SachXuaNoi";
import { SachXuaGhi } from "@/components/huyen-hoc/SachXuaGhi";
import { ChiTietCung } from "@/components/huyen-hoc/ChiTietCung";
import { DaiHanNhay, DongHoaHan } from "@/components/huyen-hoc/HanLaSo";
import { DauMang } from "@/components/huyen-hoc/KhungMang";
import { NutXuongForm } from "@/components/huyen-hoc/NutXuongForm";
import { MoiLapLaSo } from "@/components/huyen-hoc/MoiLapLaSo";
import { LuanGiaiToanBo } from "@/components/huyen-hoc/LuanGiaiToanBo";
import { LuuNguyet } from "@/components/huyen-hoc/LuuNguyet";
import { GuongSoiTuVi } from "@/components/huyen-hoc/GuongSoiTuVi";
import { HopCongCuTuVi } from "@/components/huyen-hoc/HopCongCuTuVi";
import { ThanhMucLucNhanh, type MucNhanh } from "@/components/huyen-hoc/ThanhMucLucNhanh";
import { LaSoNoi } from "@/components/huyen-hoc/LaSoNoi";
import { TheMayTuVi } from "@/components/chia-se/TheMayMon";
import { PhiHoa } from "@/components/huyen-hoc/PhiHoa";
import { NhipBaThang } from "@/components/huyen-hoc/NhipBaThang";
import { DinhGioSinh } from "@/components/huyen-hoc/DinhGioSinh";
import { HopThamTuVi } from "@/components/huyen-hoc/HopThamTuVi";
import { ChonNguoiXem, XemNguoiThanCtx } from "@/components/huyen-hoc/NguoiThan";
import { ChonYDinh, XacNhanYDinh, type GoiYVec } from "@/components/huyen-hoc/XacNhanYDinh";
import { NhinLaiTuVi } from "@/components/huyen-hoc/NhinLaiTuVi";
import { BanDoTuVi } from "@/components/huyen-hoc/BanDoTuVi";
import { LaSoTuVi, type PhaiDoSang } from "@/components/huyen-hoc/LaSoTuVi";
import { KhungLaSo } from "@/components/huyen-hoc/KhungLaSo";
import { BaoLoi } from "@/components/khung/BaoLoi";
import { KhungTai } from "@/components/khung/TieuDe";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ghi } from "@/lib/do-luong";
import { useGiaoDien, type GiaoDien } from "@/lib/giao-dien-la-so";
import { usePost } from "@/lib/goi-api";
import { hoiMang, type HoiMangRes } from "@/lib/hoi-mang";
import { useGoiYDau } from "@/lib/goi-y-dau";
import { useChuHoiDap } from "@/components/luan-giai/chu-bao-cao";
import { gioHienThi, kemTinhTrang, laSoTuHoSo, tenThat, useHoSo } from "@/lib/hoso";
import { laSoNguoiThan, tenHien, useNguoiThan, type NguoiThan } from "@/lib/nguoi-than";
import { taiAnhSvg } from "@/lib/tai-anh-svg";
import type { BanDoTuVi as BanDoTuViT } from "@/lib/tuvi-ban-do";
import { cn } from "@/lib/utils";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import { TenHienProvider } from "@/components/khung/TenHien";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { gopTenHien, tenTheo } from "@/lib/ten-hien";
import { NapPhongHan } from "@/components/khung/NapPhongHan";

const CO_CO_LOI = new Set(["ty_conflict", "nam_phai"]);

const GOI_Y_KHOA = [
  { nhom: "hoi.nhom_la_so", cau: ["hoi.la_so_1", "hoi.la_so_2", "hoi.la_so_3"] },
  { nhom: "hoi.nhom_han", cau: ["hoi.han_1", "hoi.han_2", "hoi.han_3"] },
  { nhom: "hoi.nhom_kien_thuc", cau: ["hoi.kien_thuc_1", "hoi.kien_thuc_2"] },
];

const TEN_CUNG_THEO_MA: Record<string, string> = {
  menh: "Mệnh", phu_mau: "Phụ Mẫu", phuc_duc: "Phúc Đức", dien_trach: "Điền Trạch", quan_loc: "Quan Lộc", no_boc: "Nô Bộc",
  thien_di: "Thiên Di", tat_ach: "Tật Ách", tai_bach: "Tài Bạch", tu_nu: "Tử Nữ", phu_the: "Phu Thê", huynh_de: "Huynh Đệ",
};

const namNayVN = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric" }).format(new Date()));

export function TuVi() {
  const hoSo = useHoSo();
  const c = useChu();
  const { c: ct, en, ten: tenTv } = useChuTuVi();
  const d = useDuong();
  // Bản tiếng Hoa / Hàn: người đọc quen phái Trung (âm lịch Trung Quốc, bảng độ sáng và Hoả – Linh lối Trung Châu) → mặc định của bản ấy.
  const { ban } = useNgonNgu();
  const macDinh = ban ? { lich: lichCuaBan(ban.ma), sang: "trung", hoaLinh: "trung" } as const : { lich: "viet", sang: "nam", hoaLinh: "viet" } as const;
  const GOI_Y = useGoiYDau("tuvi", en, GOI_Y_KHOA.map((g) => ({ nhom: ct(g.nhom), cau: g.cau.map((k) => ct(k)) })), useChuHoiDap().c("goi_y"));
  const [hoaLinh, setHoaLinh] = useState<"viet" | "trung">(macDinh.hoaLinh);
  const [gioSinh, setGioSinh] = useState<"dong_ho" | "mat_troi">("dong_ho");
  const [thangNhuan, setThangNhuan] = useState<ThangNhuan>("thang_sau");
  const [lich, setLich] = useState<LichLaSo>(macDinh.lich);
  const [moPhai, setMoPhai] = useState(false);
  useEffect(() => { if (location.hash === "#truong-phai") setMoPhai(true); }, []);
  const nutHienThi = useRef<HTMLButtonElement>(null);
  const dsNguoiThan = useNguoiThan();
  const [xemId, setXemId] = useState<string | null>(null);
  const nt = (xemId && dsNguoiThan?.find((x) => x.id === xemId)) || null;
  const lichHoSo = hoSo?.lich_am;
  useEffect(() => { if (lichHoSo && lichHoSo !== "viet") setLich(lichHoSo); }, [lichHoSo]);
  const [luuNguyet, setLuuNguyet] = useState<PhaiLuuNguyet>("dau_quan_thai_tue");
  const laSoBan = laSoTuHoSo(hoSo);
  const goc: ChartInputVao | null = nt ? laSoNguoiThan(nt) : laSoBan;
  const laSoGoc = goc ? { ...goc, ...(hoaLinh === "trung" ? { hoa_linh: hoaLinh } : {}), ...(thangNhuan !== "thang_sau" ? { thangNhuan } : {}), ...(lich !== "viet" ? { lich } : {}), ...(gioSinh === "mat_troi" ? { gio_sinh: gioSinh } : {}) } : null;
  // Giữ đúng khoá thang_nhuan của API gốc
  const laSoGocChuan = goc ? { ...goc, ...(hoaLinh === "trung" ? { hoa_linh: hoaLinh } : {}), ...(thangNhuan !== "thang_sau" ? { thang_nhuan: thangNhuan } : {}), ...(lich !== "viet" ? { lich } : {}), ...(gioSinh === "mat_troi" ? { gio_sinh: gioSinh } : {}) } : null;
  const laSo = laSoGocChuan ? { ...laSoGocChuan, ...(luuNguyet !== "dau_quan_thai_tue" ? { luu_nguyet: luuNguyet } : {}) } : null;
  // SAT-BAN: bản đồ, đường bay, nhịp 3 tháng, nhìn lại gọi đúng người, đúng nơi của người đọc; lá số người thân không mang điều chủ máy khai.
  const kem = <T extends object>(x: T): T => (nt || en ? x : kemTinhTrang(x, hoSo) ?? x);
  const { data: ls, loi, thuLai } = usePost<LaSoOutputT>("/api/tuvi/la-so", laSoGocChuan);
  // GIAO-NAM: chưa chọn năm thì để engine lấy năm âm lịch đang đi (đổi ở Tết, không ở 1/1) — web không tự tính.
  const [namChon, datNamChon] = useState<number | null>(null);
  const { data: vh } = usePost<VanHanOutputT>("/api/tuvi/van-han", laSoGocChuan ? { la_so: laSoGocChuan, ...(namChon ? { nam_xem: namChon } : {}) } : null);
  const namXem = namChon ?? vh?.nam_xem ?? namNayVN();
  const setNamXem = (f: number | ((n: number) => number)) => datNamChon((cu) => (typeof f === "function" ? f(cu ?? namXem) : f));
  const { data: lnm } = usePost<LuuNguyetOutputT>("/api/tuvi/luu-nguyet", laSo ? { la_so: laSo, ...(namChon ? { nam_am: namChon } : {}) } : null);
  const khongBietGio = !nt && hoSo?.do_tin_gio === "unknown";
  // Một lượt gọi /api/tuvi/ban-do dùng chung cho Radar 6 mảng (GuongSoiTuVi) và Bánh xe 12 cung (BanDoTuVi).
  const { data: bd } = usePost<BanDoTuViT>("/api/tuvi/ban-do", !khongBietGio && laSoGocChuan ? { la_so: kem(laSoGocChuan) } : null);
  // Giai đoạn 10 năm ĐANG ĐI do engine báo (đổi năm ở Tết) — web không so năm dương lịch của máy.
  const oDangDi = bd?.o?.find((o) => o.dai_han?.dang_di);
  const dangDi = oDangDi && typeof bd?.thoi_gian?.nam_xem === "number" ? { chi: oDangDi.chi, nam: bd.thoi_gian.nam_xem } : null;
  const [lop, setLop] = useState({ dai_han: false, luu_nien: true });
  const [giaoDien, doiGiaoDien] = useGiaoDien("tuvi");
  const [phaiDoSang, setPhaiDoSang] = useState<PhaiDoSang>(macDinh.sang);
  const [chon, setChon] = useState<string | null>(null);
  const [chonThangNgoai, setChonThangNgoai] = useState<{ chiSo: number; lan: number } | null>(null);
  const [cheDo, setCheDo] = useState<"tham_khao" | "chi_tiet">("tham_khao");
  const [cauNgoai, setCauNgoai] = useState<{ cau: string; lan: number } | null>(null);
  const [cauDienSan, setCauDienSan] = useState<{ cau: string; lan: number } | null>(null);
  const [dangTai, setDangTai] = useState(false);
  const cc = useChuChung();
  const [loiAnh, setLoiAnh] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const chiTietRef = useRef<HTMLDivElement>(null);
  const luuNguyetRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLElement>(null);
  void laSoGoc;

  const chiMenh = ls?.cung.find((c) => c.la_menh)?.chi ?? ls?.chi_cung_menh ?? "Dần";
  const phaiKhac = lich !== macDinh.lich || phaiDoSang !== macDinh.sang || hoaLinh !== macDinh.hoaLinh || luuNguyet !== "dau_quan_thai_tue" || thangNhuan !== "thang_sau" || gioSinh !== "dong_ho";
  const coNhuan = !!ls?.phai?.co_the_doi_thang_nhuan || !!ls?.phai?.sinh_thang_nhuan || thangNhuan !== "thang_sau";
  const nhacPhai = [
    ls?.phai?.lich_khac && ct("nhac.lich_khac"),
    coNhuan && ct("nhac.nhuan"),
  ].filter(Boolean).join(" ");
  const chiChon = chon ?? chiMenh;

  // GD-FORM: "Xem lá số" ở Nhà Tôi → /tu-vi?nguoi=<id lá số người thân> mở thẳng lá số người đó (chỉ id trên máy này).
  const daChonNguoiUrl = useRef(false);
  useEffect(() => {
    if (!dsNguoiThan || daChonNguoiUrl.current) return;
    daChonNguoiUrl.current = true;
    const id = new URLSearchParams(window.location.search).get("nguoi");
    const x = id ? dsNguoiThan.find((n) => n.id === id) : undefined;
    if (x) chonNguoi(x);
  }, [dsNguoiThan]);   // eslint-disable-line react-hooks/exhaustive-deps

  const daChonTuUrl = useRef(false);
  useEffect(() => {
    if (!ls || nt || daChonTuUrl.current) return;
    daChonTuUrl.current = true;
    const ma = new URLSearchParams(window.location.search).get("cung");
    const ten = ma ? TEN_CUNG_THEO_MA[ma] : undefined;
    const o = ten ? ls.cung.find((x) => x.ten === ten) : undefined;
    if (o) xemCung(o.chi);
  }, [ls, nt]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const nghe = (e: Event) => {
      const d = (e as CustomEvent<XemCungDetail>).detail;
      const ten = d ? TEN_CUNG_THEO_MA[d.ma] : undefined;
      const o = ten ? ls?.cung.find((x) => x.ten === ten) : undefined;
      if (!o) return;
      d.daXuLy = true;
      xemCung(o.chi);
    };
    window.addEventListener("hbt:xem-cung", nghe);
    return () => window.removeEventListener("hbt:xem-cung", nghe);
  }, [ls]);   // eslint-disable-line react-hooks/exhaustive-deps

  const xemCung = (c: string) => {
    setChon(c);
    requestAnimationFrame(() => chiTietRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const xemTrenLaSo = (c: string) => {
    setChon(c);
    ghi("chart_interacted", { mo_dun: "tuvi", kind: "xem_tren_la_so" });
    requestAnimationFrame(() => {
      const el = svgRef.current;
      if (!el) return;
      const dau = caoDinhTren();
      const giam = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - dau - 8, behavior: giam ? "auto" : "smooth" });
    });
  };

  const xemThangLuuNguyet = (chiSo: number) => {
    setChonThangNgoai({ chiSo, lan: Date.now() });
    requestAnimationFrame(() => luuNguyetRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const hoi = (cau: string) => {
    setCauNgoai({ cau, lan: Date.now() });
    chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const dienCau = (cau: string) => setCauDienSan({ cau, lan: Date.now() });

  const nhayDaiHan = (nam: number) => {
    setNamXem(Math.min(2100, Math.max(1900, nam)));
    setLop((l) => ({ ...l, dai_han: true }));
    ghi("chart_interacted", { mo_dun: "tuvi", kind: "nhay_dai_han" });
  };

  const chonNguoi = (moi: NguoiThan | null) => {
    setXemId(moi?.id ?? null); setChon(null);
    setLich((moi ? moi.lich_am : lichHoSo) ?? macDinh.lich);
  };

  useBatDauDoc("tuvi", Boolean(ls) && !nt);
  const tenMa = tenTheo(gopTenHien(ls?.ten_hien, vh?.ten_hien), en);
  const dau = ban ? null : <DauMang Icon={Orbit} hinh="tu-vi" gon={Boolean(ls)} gonKhiNhapBuoc ten={ct("dau.ten")} mo_ta={ct("dau.mo_ta")}><NutXuongForm moDun="tuvi" /></DauMang>;
  const khoaLsLg = JSON.stringify(laSo);
  const laSoLuanGiai = useMemo(() => kemTinhTrang(laSo, hoSo), [khoaLsLg, hoSo]);
  const sinhSatGio = Boolean(goc?.birth_time && /^(00|01|03|05|07|09|11|13|15|17|19|21|23):/.test(goc.birth_time));

  const coCachCuc = Boolean(ls?.cach_cuc?.length);
  const coSachXua = Boolean(ls && !nt && (ls.sach_xua?.length || ls.sach_ghi));
  const mucLucNhanh: MucNhanh[] = ls ? [
    { id: "guong-soi-dau", nhan: ct("gs.muc_luc.guong_soi"), Icon: Sparkles, noiBat: true },
    ...(!nt ? [{ id: "luan-giai", nhan: ct("gs.muc_luc.luan_giai"), Icon: BookOpenText, noiBat: true }] : []),
    ...(!khongBietGio ? [{ id: "ban-do-12-cung", nhan: ct("gs.muc_luc.ban_do"), Icon: Compass }] : []),
    { id: "la-so-chuyen-sau", nhan: ct("gs.muc_luc.la_so"), Icon: Orbit },
    { id: "luu-nguyet-anchor", nhan: ct("gs.muc_luc.luu_nguyet"), Icon: CalendarRange },
    // TB-2: nhóm công cụ mở bảng chọn — tới thẳng từng công cụ (khối công cụ tự mở theo #id).
    ...(laSoGocChuan && laSo ? [{
      id: "cong-cu-chuyen-sau", nhan: ct("gs.muc_luc.cong_cu"), Icon: Wrench, nhanTatCa: ct("gs.muc_luc.cong_cu_tat_ca"),
      con: [
        { id: "phi-hoa", nhan: ct("khoi.phi_hoa.tieu_de"), Icon: Waypoints },
        { id: "nhip-3-thang", nhan: ct("khoi.nhip.tieu_de"), Icon: CalendarClock },
        ...(!nt ? [
          { id: "dinh-gio", nhan: ct("khoi.dinh_gio.tieu_de"), Icon: Clock3 },
          { id: "hop-tham", nhan: ct("khoi.hop_tham.tieu_de"), Icon: HeartHandshake },
        ] : []),
      ],
    }] : []),
    ...(coCachCuc || coSachXua ? [{
      id: coCachCuc ? "cach-cuc" : "sach-xua",
      nhan: ct(coCachCuc && coSachXua ? "gs.muc_luc.cach_cuc_sach" : coCachCuc ? "gs.muc_luc.cach_cuc" : "gs.muc_luc.sach_xua"),
      Icon: ScrollText,
    }] : []),
    { id: "hoi-tu-vi", nhan: ct("gs.muc_luc.hoi"), Icon: MessageCircleQuestion },
  ] : [];

  if (hoSo === undefined) return <div>{dau}<KhungTai /></div>;
  return (
    <TenHienProvider ten={[ls?.ten_hien, vh?.ten_hien, lnm?.ten_hien]}>
    <div className="space-y-8">
      <CuonToiNeo giu />
      <div>
        {dau}
        <XemNguoiThanCtx.Provider value={Boolean(nt)}>
        <div className="space-y-4">
          {!ban && (laSoBan || (dsNguoiThan?.length ?? 0) > 0) && <ChonNguoiXem dangXem={nt} onChon={chonNguoi} coBan={Boolean(laSoBan)} />}
          {!laSo && <MoiLapLaSo moDun="tuvi" hoSo={hoSo} />}
          {/* Đã có lá số: điện thoại ẩn dòng mời xem lá số mẫu (lối này có ở thanh mảng) để Gương soi + lối tắt mảng vào màn đầu. */}
          {laSo && !ban && <p className={cn("text-sm text-fg-faint", ls && "max-sm:hidden")}>
            {ct("la_so_mau.moi")} <Link href={d("/tu-vi/la-so-mau")} className="text-gold underline">{ct("la_so_mau.link")}</Link>{ct("la_so_mau.sau")}
          </p>}
          {laSo && !ls && !loi && <KhungTai dong={6} />}
          {loi && <BaoLoi loi={loi} thuLai={thuLai} />}

          {ls && (
            <>
              <ThanhMucLucNhanh
                moDun="tuvi"
                muc={mucLucNhanh}
                ariaLabel={ct("gs.muc_luc.aria")}
              />

              {/* UX-GS2: nút tròn nổi — xem lại lá số ở bất cứ đâu trên trang, không mất chỗ đang đọc. */}
              <LaSoNoi moDun="tuvi" Icon={Orbit} anTheoId="la-so-chuyen-sau"
                chu={{ nut: ct("noi.nut"), tieuDe: ct("noi.tieu_de"), phong: ct("noi.phong"), thu: ct("noi.thu"), an: ct("noi.an") }}
                chan={(dong) => (
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" data-testid="la-so-noi-chi-tiet"
                      onClick={() => { dong(); ghi("chart_interacted", { mo_dun: "tuvi", kind: "la_so_noi_chi_tiet" }); xemCung(chiChon); }}
                      className="inline-flex min-h-10 items-center rounded-full border border-gold/50 bg-gold/10 px-4 text-sm font-medium text-fg transition-colors hover:bg-gold/20">
                      {ct("noi.chi_tiet", { cung: tenTv("cung", ls.cung.find((x) => x.chi === chiChon)?.ten ?? "") })}
                    </button>
                    <p className="text-xs text-fg-faint">{ct("noi.goi_y")}</p>
                  </div>
                )}>
                {(to) => (
                  <div className="group/ls" data-gon={to ? "0" : "1"} data-noi={to ? "0" : "1"}>
                    <div className={cn(to && "overflow-x-auto overscroll-x-contain")}>
                      <div className={cn("overflow-hidden rounded-2xl", to && "min-w-[760px] sm:min-w-0")}>
                        <LaSoTuVi ls={ls} vanHan={vh} lop={lop} giaoDien={giaoDien} qrDuong={d("/tu-vi")}
                          ten={nt ? (en ? nt.ten_goi || `${ct(`qh.${nt.quan_he}`)} · ${nt.nam}` : tenHien(nt)) : tenThat(hoSo)}
                          gioSinh={nt ? gioHienThi(nt) : gioHienThi(hoSo)} chon={chiChon} phaiDoSang={phaiDoSang}
                          onChon={(c) => { setChon(c); ghi("chart_interacted", { mo_dun: "tuvi", kind: "chon_cung", noi: 1 }); }} />
                      </div>
                    </div>
                  </div>
                )}
              </LaSoNoi>

              {/* TẦNG 1: Gương soi Bản mệnh + Trục Bây Giờ + 2 Biểu đồ Trực quan */}
              <div id="guong-soi-dau" className="scroll-mt-24">
                <GuongSoiTuVi
                  ls={ls}
                  vh={vh}
                  lnm={lnm && lnm.nam_am === namXem ? lnm : null}
                  bd={bd}
                  namXem={namXem}
                  setNamXem={setNamXem}
                  laNguoiThan={Boolean(nt)}
                  onChonCung={xemCung}
                  onChonThang={xemThangLuuNguyet}
                />
              </div>

              {/* UI-D2: hỏi hoàn cảnh ngay sau khối tổng quan, trước mọi chương (bài tự đọc lại khi lưu) — không hỏi khi đang
                  xem lá số người thân. Đặt sau Gương soi để lối tắt mảng vẫn nằm trong màn đầu điện thoại. */}
              {/* CS-BAN: thẻ chính tinh cung Mệnh (ba bản Hàn / Hoa) — không biết giờ sinh thì cung Mệnh chưa chắc, không có thẻ. */}
              {ban && !nt && !khongBietGio && <TheMayTuVi sao={(ls.cung.find((c) => c.la_menh)?.chinh_tinh ?? []).map((s) => tenMa("sao", s.ten))} />}
              {laSo && !nt && <HoiHoanCanhNhanh moDun="tuvi" />}
              {laSo && !nt && <SatVoiBan moDun="tuvi" coHoi />}

              {/* TẦNG 2: Luận giải đời thường trọn bộ 13 chương + Cổng Mở Khoá 69 Sao & Hội Viên Năm */}
              {laSo && !nt && (
                <section id="luan-giai" aria-label={ct("aria.luan_giai")} className="scroll-mt-24 pt-2">
                  <LuanGiaiToanBo duongDan="/api/tuvi/luan-giai" laSo={laSoLuanGiai} ten={ct("luan_giai.ten")} moDun="tuvi" tuMo />
                  {/* TV-UI3: mốc "đọc xong" (Gate 1) ở ngay cuối bài luận; góp ý + "Đọc tiếp về bạn" xuống cuối trang, sau hỏi đáp. */}
                  <MocDocXong moDun="tuvi" />
                  {/* D3: hai lá số của cùng người đặt cạnh nhau (chỉ mức engine đã chấm) — ngay sau bài luận. */}
                  <HaiLaSo moDun="tuvi" />
                </section>
              )}

              {/* TẦNG 3: Bản đồ 12 cung tương tác & Mạng đường bay Tứ Hoá 2 chặng */}
              {laSoGocChuan && !khongBietGio && (
                <div id="ban-do-12-cung" className="scroll-mt-24 pt-2">
                  <BanDoTuVi laSo={laSoGocChuan} duLieu={bd} coBaoCao={!nt} onChonCung={xemCung} />
                </div>
              )}

              {/* NLTV: người xem tự đối chiếu những năm đã qua — chỉ lá số của chính mình (người thân thì không biết hỏi ai). */}
              {laSoGocChuan && !khongBietGio && !nt && <NhinLaiTuVi laSo={kem(laSoGocChuan)} />}

              {/* TẦNG 4: Thiên Bàn 12 Cung Truyền Thống + Chi Tiết Cung & Trợ Lực */}
              <section id="la-so-chuyen-sau" aria-label={ct("aria.la_so")} className="scroll-mt-24 space-y-4 pt-2">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <Tabs value={giaoDien} onValueChange={(v) => doiGiaoDien(v as GiaoDien)}>
                    <TabsList aria-label={ct("giao_dien")}>
                      <TabsTrigger value="dem"><Moon className="mr-1.5 inline size-3.5" aria-hidden />{ct("giao_dien.dem")}</TabsTrigger>
                      <TabsTrigger value="giay"><ScrollText className="mr-1.5 inline size-3.5" aria-hidden />{ct("giao_dien.giay")}</TabsTrigger>
                    </TabsList>
                  </Tabs>
                  <div className="order-2 flex items-center rounded-full border border-line bg-surface/60 p-1 sm:order-none" role="group" aria-label={ct("nam_xem")}>
                    <button type="button" className="vung-cham grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg" aria-label={ct("nam_truoc")} onClick={() => setNamXem((n) => Math.max(1900, n - 1))}><ChevronLeft className="size-4" /></button>
                    <span className="min-w-[5.5rem] text-center text-sm sm:min-w-[7.5rem]" aria-live="polite">
                      {ct("nam")} <b className="text-fg">{namXem}</b>{vh && vh.nam_xem === namXem ? <span className="hidden text-fg-faint sm:inline"> · {vh.can_chi_nam_xem}</span> : null}
                    </span>
                    <button type="button" className="vung-cham grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg" aria-label={ct("nam_sau")} onClick={() => setNamXem((n) => Math.min(2100, n + 1))}><ChevronRight className="size-4" /></button>
                  </div>
                  <button type="button" ref={nutHienThi} aria-expanded={moPhai} aria-controls={moPhai ? "tv-hien-thi" : undefined} data-testid="tv-hien-thi-mo"
                    onClick={() => { setMoPhai(!moPhai); if (!moPhai) ghi("chart_interacted", { mo_dun: "tuvi", kind: "mo_truong_phai" }); }}
                    className={cn("order-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors sm:order-none",
                      moPhai ? "border-gold bg-gold/15 text-fg" : "border-line text-fg-muted hover:text-fg")}>
                    <SlidersHorizontal className="size-4" aria-hidden />
                    {ct("hien_thi")}
                    <span className="hidden text-fg-faint sm:inline">· {lop.dai_han && lop.luu_nien ? ct("hien_thi.ca_hai") : lop.dai_han ? ct("hien_thi.dai_han") : lop.luu_nien ? ct("hien_thi.luu_nien") : ct("hien_thi.khong")}</span>
                    {(phaiKhac || nhacPhai) && <><span className="size-1.5 rounded-full bg-moon" aria-hidden /><span className="sr-only">{ct("hien_thi.cham")}</span></>}
                    <ChevronDown className={cn("size-4 transition-transform motion-reduce:transition-none", moPhai && "rotate-180")} aria-hidden />
                  </button>
                  <Button variant="ghost" size="sm" className="order-1 ml-auto sm:order-none" disabled={dangTai} onClick={async () => {
                    if (!svgRef.current) return;
                    setDangTai(true);
                    setLoiAnh(null);
                    try { await taiAnhSvg(svgRef.current, en ? `${ct("anh.ten_tep")}.png` : `la-so-tu-vi-${ls.can_chi_nam.can}-${ls.can_chi_nam.chi}.png`); ghi("chart_interacted", { mo_dun: "tuvi", kind: "tai_anh" }); }
                    catch (e) { setLoiAnh(e instanceof Error ? e.message : ct("loi_anh")); }
                    finally { setDangTai(false); }
                  }} aria-label={cc("doc.tai_anh")}><Download aria-hidden /> <span className="hidden sm:inline">{cc("doc.tai_anh")}</span></Button>
                </div>

                {!moPhai && nhacPhai && (
                  <p className="flex items-start gap-1.5 text-xs leading-relaxed text-moon" data-testid="truong-phai-nhac">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-moon" aria-hidden />
                    <span>{nhacPhai} <button type="button" className="underline underline-offset-2" onClick={() => setMoPhai(true)}>{ct("nhac.xem_phai")}</button></span>
                  </p>
                )}

                {loiAnh && <p role="alert" className="text-sm text-cinnabar">{loiAnh}</p>}
                {khongBietGio && (
                  <p className="rounded-xl bg-moon/10 px-4 py-3 text-sm text-fg" data-testid="nhac-khong-biet-gio-tuvi">
                    {ct("khong_gio.1")}<b>{ct("khong_gio.2")}</b>{ct("khong_gio.3")}
                  </p>
                )}
                {moPhai && (
                  <div id="tv-hien-thi" className="space-y-3" data-testid="tv-hien-thi">
                    <div className="rounded-2xl border border-line/70 bg-surface/40 px-4 py-3 sm:px-5" role="group" aria-labelledby="tv-lop-han">
                      <p id="tv-lop-han" className="text-sm font-semibold text-fg">{ct("lop.tieu_de")}</p>
                      <p className="mt-1 text-xs leading-relaxed text-fg-muted">{ct("lop.mo_ta")}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(["dai_han", "luu_nien"] as const).map((k) => (
                          <button key={k} type="button" aria-pressed={lop[k]} onClick={() => setLop((l) => ({ ...l, [k]: !l[k] }))}
                            className={cn("min-h-10 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                              lop[k] ? (k === "dai_han" ? "border-moon bg-moon/15 text-fg" : "border-gold bg-gold/15 text-fg") : "border-line text-fg-muted hover:text-fg")}>
                            {k === "dai_han" ? ct("lop.dai_han") : ct("lop.luu_nien")}
                          </button>
                        ))}
                      </div>
                    </div>
                    <TruongPhai gon={Boolean(ban)}
                      lich={lich} setLich={setLich} lichKhac={!!ls.phai?.lich_khac}
                      phaiDoSang={phaiDoSang} setPhaiDoSang={setPhaiDoSang}
                      hoaLinh={hoaLinh} setHoaLinh={setHoaLinh}
                      gioSinh={gioSinh} setGioSinh={(v) => { setGioSinh(v); ghi("chart_interacted", { mo_dun: "tuvi", kind: "phai_gio_sinh", gio_sinh: v }); }}
                      coKinhDo={!!goc?.noi_sinh && (goc.noi_sinh !== "nuoc_ngoai" || /^[a-z]{2}-(?!khac$)[a-z0-9_]+$/.test(goc.mui_gio ?? ""))}
                      thangNhuan={thangNhuan} setThangNhuan={setThangNhuan}
                      coNhuan={coNhuan}
                      luuNguyet={luuNguyet} setLuuNguyet={(v) => { setLuuNguyet(v); ghi("chart_interacted", { mo_dun: "tuvi", kind: "phai_luu_nguyet" }); }}
                      mo doiMo={(v) => { if (!v) { setMoPhai(false); requestAnimationFrame(() => nutHienThi.current?.focus()); } }} />
                  </div>
                )}

                <KhungLaSo chon={chiChon}>
                  <NapPhongHan />
                  <LaSoTuVi ref={svgRef} ls={ls} vanHan={vh} lop={lop} giaoDien={giaoDien} qrDuong={d("/tu-vi")} ten={nt ? (en ? nt.ten_goi || `${ct(`qh.${nt.quan_he}`)} · ${nt.nam}` : tenHien(nt)) : tenThat(hoSo)} gioSinh={nt ? gioHienThi(nt) : gioHienThi(hoSo)}
                    chon={chiChon} phaiDoSang={phaiDoSang} onChon={(c) => {
                      setChon(c); ghi("chart_interacted", { mo_dun: "tuvi", kind: "chon_cung" });
                      if (window.matchMedia("(max-width: 639px)").matches) requestAnimationFrame(() => chiTietRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
                    }} />
                </KhungLaSo>
                <DongHoaHan vh={vh} lop={lop} namXem={namXem} />
                <DaiHanNhay ls={ls} vh={vh} namXem={namXem} tieuDe={c("dai_han.tieu_de")} onNhay={nhayDaiHan} dangDi={dangDi} />

                <div ref={chiTietRef} id="chi-tiet-cung" className="scroll-mt-20">
                  <ChiTietCung ls={ls} chi={chiChon} phai={phaiDoSang} vanHan={lop.dai_han || lop.luu_nien ? vh : null} lop={lop}
                    hanSao={vh && vh.nam_xem === namXem ? vh : null} onHoi={hoi} onDienCau={dienCau} onChonCung={xemCung} chiDangDi={dangDi?.chi}
                    laSo={!khongBietGio ? laSoGocChuan : null} namXem={namXem} hienSach={!nt} />
                </div>

                {/* TẦNG 5: Lưu Nguyệt 12 Tháng & Sub-Tab 4 Công Cụ Chuyên Sâu */}
                <div ref={luuNguyetRef} id="luu-nguyet-anchor" className="scroll-mt-24 pt-2">
                  {lnm && lnm.nam_am === namXem ? (
                    <LuuNguyet d={lnm} onHoi={hoi} onChonCung={xemCung} chonNgoai={chonThangNgoai} />
                  ) : <KhungTai dong={3} />}
                </div>

                {laSoGocChuan && laSo && (
                  <HopCongCuTuVi
                    tieuDeNhom={ct("gs.cong_cu.tieu_de")}
                    moTaNhom={ct("gs.cong_cu.mo_ta")}
                    muc={[
                      {
                        id: "phi-hoa",
                        Icon: Waypoints,
                        tieuDe: ct("khoi.phi_hoa.tieu_de"),
                        moTa: ct("khoi.phi_hoa.mo_ta"),
                        onMoLanDau: () => ghi("chart_interacted", { mo_dun: "tuvi", kind: "phi_hoa" }),
                        noiDung: <PhiHoa laSo={kem(laSoGocChuan)} namXem={namXem} onChonCung={xemCung} onHoi={hoi} />,
                      },
                      {
                        id: "nhip-3-thang",
                        Icon: CalendarClock,
                        tieuDe: ct("khoi.nhip.tieu_de"),
                        moTa: ct("khoi.nhip.mo_ta"),
                        onMoLanDau: () => ghi("chart_interacted", { mo_dun: "tuvi", kind: "nhip_3_thang" }),
                        noiDung: <NhipBaThang laSo={kem(laSo)} onHoi={hoi} onChonCungTen={(ten) => { const k = ls.cung.find((x) => x.ten === ten); if (k) xemCung(k.chi); }} />,
                      },
                      ...(!nt ? [
                        {
                          id: "dinh-gio",
                          Icon: Clock3,
                          tieuDe: ct("khoi.dinh_gio.tieu_de"),
                          moTa: khongBietGio ? ct("khoi.dinh_gio.mo_ta_khong") : ct("khoi.dinh_gio.mo_ta"),
                          nhac: khongBietGio || sinhSatGio,
                          onMoLanDau: () => ghi("chart_interacted", { mo_dun: "tuvi", kind: "dinh_gio_mo" }),
                          noiDung: <DinhGioSinh laSo={laSoGocChuan} hoSo={hoSo} khongBietGio={khongBietGio} />,
                        },
                        {
                          id: "hop-tham",
                          Icon: HeartHandshake,
                          tieuDe: ct("khoi.hop_tham.tieu_de"),
                          moTa: ct("khoi.hop_tham.mo_ta"),
                          onMoLanDau: () => ghi("chart_interacted", { mo_dun: "tuvi", kind: "hop_tham" }),
                          noiDung: <HopThamTuVi laSo={laSoGocChuan} onHoi={hoi} />,
                        },
                      ] : []),
                    ]}
                  />
                )}

                <ChuGiai />
                {ls.cach_cuc && <div id="cach-cuc" className="scroll-mt-24"><CachCuc ds={ls.cach_cuc} luuY={ls.cach_cuc_luu_y} onHoi={hoi} /></div>}
                {ls.co_canh_bao.length > 0 && (
                  <p className="text-xs text-fg-faint">{ls.co_canh_bao.map((c) => (CO_CO_LOI.has(c.loai) ? ct(`co.${c.loai}`) : c.chi_tiet)).join(" ")}</p>
                )}
              </section>
            </>
          )}

          {ls && !nt && (ls.sach_xua?.length || ls.sach_ghi) ? (
            <section id="sach-xua" aria-label={en ? D("Classical texts") : "Sách xưa"} className="mt-8 scroll-mt-24 space-y-4">
              <SachXuaNoi ds={ls.sach_xua} moDun="tuvi" />
              <SachXuaGhi khoi={ls.sach_ghi} moDun="tuvi" tieuDe="Sách xưa ghi gì về từng cung của bạn" />
            </section>
          ) : null}

          <section ref={chatRef} id="hoi-tu-vi" aria-label={ct("aria.hoi")} className="mt-8 scroll-mt-24">
            <h2 className="mb-4 text-2xl sm:text-3xl">{c("hoi.tieu_de") || ct("hoi.tieu_de")}</h2>
            <HanhDongTrucQuan.Provider value={laSo && ls ? { xemCung: xemTrenLaSo } : {}}>
            <KhungChat
              key={nt?.id ?? "ban"}
              moDun="tuvi"
              theoHoanCanh={!nt}
              loiChao={laSo ? ct("hoi.loi_chao_co") : ct("hoi.loi_chao_khong")}
              goiY={GOI_Y}
              cauNgoai={cauNgoai}
              cauDienSan={cauDienSan}
              nhanO={ct("hoi.nhan_o")}
              dieuKhien={
                <Tabs value={cheDo} onValueChange={(v) => setCheDo(v as "tham_khao" | "chi_tiet")}>
                  <TabsList aria-label={ct("hoi.che_do")}>
                    <TabsTrigger value="tham_khao">{ct("hoi.tham_khao")}</TabsTrigger>
                    <TabsTrigger value="chi_tiet">{ct("hoi.chi_tiet")}</TabsTrigger>
                  </TabsList>
                </Tabs>
              }
              gui={(cau) => { let sauTraLoi: ReactNode = null; return hoiMang<HoiMangRes & {
                phan_loai?: { cung?: string[]; xu_ly?: string }; goi_y_vec?: GoiYVec | null; co_the_goi_y?: boolean; nhan_ra_y_dinh?: boolean;
              }>(
                "/api/tuvi/hoi",
                { cau_hoi: cau, che_do: cheDo, ...(laSo ? { la_so: nt ? laSo : kemTinhTrang(laSo, hoSo) } : {}), ...(nt ? { nguoi_than: true } : {}) },
                (d) => {
                  sauTraLoi = en ? null : d.goi_y_vec?.y_dinh ? <XacNhanYDinh cau={cau} goi={d.goi_y_vec} />
                    : d.co_the_goi_y && !d.nhan_ra_y_dinh && !["an_toan", "tu_choi_nhe", "dan_huong"].includes(d.phan_loai?.xu_ly ?? "")
                      ? <ChonYDinh cau={cau} /> : null;
                  return d.phan_loai?.cung?.length ? <p className="text-xs text-moon">{ct("hoi.cung_xem", { ds: d.phan_loai.cung.map((x) => tenMa("cung", x)).join(", ") })}</p> : null;
                },
              ).then((kq) => (sauTraLoi ? { ...kq, sau: sauTraLoi, hoiLai: null } : kq)); }}
            />
            </HanhDongTrucQuan.Provider>
          </section>

          {/* TV-UI3: góp ý + "Đọc tiếp về bạn" ở CUỐI trang (trước nằm chen giữa bài luận và bản đồ 12 cung). */}
          {laSo && ls && !nt && <CuoiBaiDoc moDun="tuvi" cauHoi={ct("luan_giai.cau_hoi")} khongMoc />}

        </div>
        </XemNguoiThanCtx.Provider>
      </div>
    </div>
    </TenHienProvider>
  );
}

function ChuGiai() {
  const { c, ten } = useChuTuVi();
  const hanh = [["Kim", "bg-[var(--hanh-kim)]"], ["Mộc", "bg-jade"], ["Thủy", "bg-[var(--hanh-thuy)]"], ["Hỏa", "bg-cinnabar"], ["Thổ", "bg-gold"]];
  return (
    <details className="group rounded-2xl border border-line/70 bg-surface/40 px-4 py-3 text-sm">
      <summary className="cursor-pointer text-fg-muted hover:text-fg">{c("chu_giai.tieu_de")}</summary>
      <div className="mt-3 grid gap-3 text-fg-muted sm:grid-cols-2">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-fg">{c("chu_giai.mau")}</span>
          {hanh.map(([t, m]) => <span key={t} className="inline-flex items-center gap-1.5"><span className={cn("size-2.5 rounded-full", m)} />{ten("hanh", t)}</span>)}
        </p>
        <p><span className="text-fg">{c("chu_giai.do_sang")}</span>{c("chu_giai.do_sang_chu")}</p>
        <p><span className="text-fg">{c("chu_giai.cot")}</span>{c("chu_giai.cot_chu")}</p>
        <p><span className="text-fg">{c("chu_giai.tam_phuong")}</span>{c("chu_giai.tam_phuong_chu")}</p>
        <p><span className="text-fg">{c("chu_giai.day")}</span>{c("chu_giai.day_chu")}</p>
        <p><span className="text-fg">{c("chu_giai.tt")}</span>{c("chu_giai.tt_chu")}</p>
      </div>
    </details>
  );
}
