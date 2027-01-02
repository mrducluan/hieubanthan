"use client";
// NHAP-BUOC — nhập ngày giờ sinh trên ĐIỆN THOẠI, cả năm bản ngôn ngữ (chữ: lib/chu/nhap-buoc*.ts): mỗi màn một câu, chạm là qua câu sau, vuốt để tìm năm, chỉ gõ tên.
// Đã cân nhắc: (A) bánh xe quay như đối thủ — bánh xe luôn đứng sẵn ở một ngày, bấm lướt là ra lá số của người khác;
// (B) lưới chạm + vuốt thập niên — không chọn sẵn gì; (C) gõ một câu — vẫn phải gõ, dễ đọc nhầm. Chọn B.
// Cùng dữ liệu và cùng luật đồng ý (ĐY-1) với NhapHoSo: trước khi bấm nút cuối KHÔNG gửi ngày sinh đi đâu (chỉ hỏi danh sách nơi
// sinh). Web không tự đổi lịch: ngày âm, tháng nhuận do engine trả. NHAP-CHUNG: dùng cho mọi mảng qua NhapHoSo; `can` quyết hỏi những câu nào.
import { ArrowLeft, ArrowRight, ChevronDown, Lock, Mars, ShieldCheck, Venus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useChuChung } from "@/components/cms/ChuChung";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { ChonHoanCanh, NHAN_KHAI, TRUONG_KHAI, type HoanCanh } from "@/components/hoso/ChonHoanCanh";
import { GoNoiSinh, tenNoi } from "@/components/hoso/GoNoiSinh";
import { BaONgay, ChonLich } from "@/components/hoso/ONgaySinh";
import { ONoiSinh, type NoiSinh } from "@/components/hoso/ONoiSinh";
import { XemTruocNhip, useBangNhip } from "@/components/hoso/XemTruocNhip";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { CHU_BUOC_EN, CHU_BUOC_VI, type ChuBuoc } from "@/lib/chu/nhap-buoc";
import Link from "@/components/khung/Lien";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ghi } from "@/lib/do-luong";
import { ghiDongY, useDongYDuLieu } from "@/lib/dong-y-du-lieu";
import { postJson } from "@/lib/goi-api";
import { baoHoSoMoi } from "@/lib/ho-so-moi";
import { hoanCanhDeLuu, KHOA_DE_SAU, tuoiNhap, tuoiTron, type TruongKhai } from "@/lib/hoi-hoan-canh";
import { GIO_DAI_DIEN_KHONG_BIET, luuHoSo, ngayHopLe, ngaySinhIso, NUOC_NGOAI, type HoSo } from "@/lib/hoso";
import { duO, type PhanNgay } from "@/lib/ngay-nhap";
import { caoDinhTren } from "@/lib/thanh-mang";
import { cn } from "@/lib/utils";

type Buoc = "mon" | "gioi_tinh" | "ngay" | "gio" | "noi" | "hoan_canh" | "ten" | "xong";
type Phan = PhanNgay;
/** Mảng cần gì: đủ giờ, nơi, giới tính (Tử vi, Bát tự…) · thêm giới tính (Phong thuỷ) · chỉ tên + ngày sinh (thần số, trang chủ). */
export type CanGi = "day_du" | "gioi_tinh" | undefined;
interface TraLoi {
  gioi_tinh?: "nam" | "nu"; lich: "duong" | "am"; ngay?: number; thang?: number; nam?: number;
  gio?: string; do_tin_gio?: HoSo["do_tin_gio"]; noi_sinh: string; mui_gio: string; ten: string;
  /** Chỉ bản Anh hỏi: ngày âm theo lịch nào. */ lich_am?: "viet" | "trung"; /** Ba bản Hàn, Hoa: môn xem trước. */ mon?: string; chinh?: boolean; hoan_canh: HoanCanh; /** Đã trả lời hoặc bỏ qua câu hoàn cảnh. */ qua_hoan_canh?: boolean;
}
interface KetQuaDoi { duong: { ngay: number; thang: number; nam: number }; am: NonNullable<HoSo["am"]>; thang_nhuan_nam: number | null }

const NAM_NAY = new Date().getFullYear();
/** Mỗi trang vuốt 20 năm. Trang mở ra đầu tiên (1980–1999) chỉ là chỗ đứng của dải, không chọn sẵn năm nào: phần lớn người dùng
 *  thấy năm sinh của mình ngay, khỏi vuốt. */
const TRANG_NAM = Array.from({ length: Math.floor((NAM_NAY - 1900) / 20) + 1 }, (_, i) => 1900 + i * 20);
const MO_DAU = 1980;
const O = "rounded-xl border text-fg transition-all active:scale-[0.97] disabled:opacity-30";
const oChon = (b: boolean) => (b ? "border-gold bg-gold/20 font-semibold" : "border-line bg-bg/60");

const duNgay = (t: TraLoi) => Boolean(t.ngay && t.thang && t.nam);
/** Ngày có thể có thật không (năm chưa chọn → coi là năm nhuận). Ngày âm: tối đa 30, engine kiểm tra tháng thiếu. */
const ngayDuoc = (lich: "duong" | "am", d: number, m: number, y = 2000) => (lich === "am" ? d <= 30 : ngayHopLe(d, m, y));

/** Ba bản Hàn, Hoa: không hỏi tên, không lưu hồ sơ; trả thẳng dữ kiện cho trang công cụ (components/ban/FormBan.tsx). */
export interface KieuBan {
  mon: { ma: string; ten: string; nut: string }[]; cauMon: string; lichAm: string;
  /** Nhãn ô chỉnh giờ theo kinh độ (chỉ bản Hàn). */ chinhGio?: string; dongY: string; riengTu: { chu: string; href: string }; loiDoi: string; loiNgay: string; dangTinh: string;
  khiGui: (v: { ngay: number; thang: number; nam: number; gio: string; khongRo: boolean; gioi_tinh: "nam" | "nu"; noi_sinh: string; mui_gio: string; tenNoi: string; chinh: boolean }, mon?: string) => Promise<string | null>;
}

/** Hồ sơ này còn thiếu gì cho mảng đang mở không (đủ rồi = đang sửa → form đầy đủ hợp hơn). */
export const conThieuCho = (h: HoSo | null | undefined, can: CanGi) => !h || (can === "day_du" && (!h.gio || !h.gioi_tinh || !h.noi_sinh)) || (can === "gioi_tinh" && !h.gioi_tinh);

export function NhapTungBuoc({ macDinh, can, moDun, bienThe, nutGui, onXong, onFormDayDu, chuBan, kieuBan }: {
  /** Chữ + cách chạy riêng của ba bản Hàn, Hoa. */ chuBan?: ChuBuoc; kieuBan?: KieuBan;
  macDinh: HoSo | null; can: CanGi; moDun: string; bienThe?: string; nutGui: string;
  onXong: (h: HoSo) => void; /** Sang form đầy đủ, mang theo câu đã trả lời. */ onFormDayDu: (dien: Partial<HoSo>) => void;
}) {
  const c = useChuChung();
  const { c: g, en } = useChuGiaoDien();
  const u = chuBan ?? (en ? CHU_BUOC_EN : CHU_BUOC_VI);
  const thuTu = u.thuTu, cuoi = thuTu[2]!;
  const coDongY = Boolean(useDongYDuLieu());
  const [t, setT] = useState<TraLoi>(() => ({
    gioi_tinh: macDinh?.gioi_tinh, lich: "duong", ngay: macDinh?.ngay, thang: macDinh?.thang, nam: macDinh?.nam,
    gio: macDinh?.gio, do_tin_gio: macDinh?.do_tin_gio, noi_sinh: macDinh?.noi_sinh ?? "", mui_gio: macDinh?.mui_gio ?? "", ten: macDinh?.ho_ten ?? "", hoan_canh: {},
  }));
  // Chỉ hỏi phần còn thiếu; danh sách câu cố định từ lúc mở.
  const [cauGoc] = useState<Buoc[]>(() => {
    const ds: Buoc[] = [];
    if (kieuBan) return [...(kieuBan.mon.length > 1 ? ["mon" as const] : []), "gioi_tinh", "ngay", "gio", "noi", "xong"];
    if (can && !macDinh?.gioi_tinh) ds.push("gioi_tinh");
    if (!macDinh) ds.push("ngay");
    if (can === "day_du" && !macDinh?.gio) ds.push("gio");
    if (can === "day_du" && !macDinh?.noi_sinh) ds.push("noi");
    if (can === "day_du" && !TRUONG_KHAI.some((k) => macDinh?.[k])) ds.push("hoan_canh");
    ds.push(macDinh ? "xong" : "ten");
    return ds;
  });
  // TUOI-16: chưa đủ 16 tuổi thì không có câu hoàn cảnh (câu này luôn đứng sau ngày sinh nên thứ tự các câu trước không đổi).
  const tuoi = tuoiNhap(t.lich, t.ngay ?? 0, t.thang ?? 0, t.nam ?? 0, new Date());
  const cac = useMemo(() => cauGoc.filter((b) => b !== "hoan_canh" || tuoi < 0 || tuoi >= 16), [cauGoc, tuoi]);
  // Chữ đang gõ ở ba ô (có thể dở dang: "1" của 15); `t` chỉ giữ số đã hợp lệ.
  const [go, setGo] = useState<Record<Phan, string>>({ ngay: "", thang: "", nam: "" });
  const [i, setI] = useState(0);
  const [phan, setPhan] = useState<Phan>(thuTu[0]!);
  const [noi, setNoi] = useState<NoiSinh | null>(null);
  const [goiY, setGoiY] = useState<NoiSinh[]>([]);
  const [goNoi, setGoNoi] = useState(false);
  const [dangGo, setDangGo] = useState(false);      // đang gõ nơi sinh: bỏ dòng phụ, thêm chỗ cho gợi ý
  const canPhut = moDun === "chiem_tinh";   // Cung Mọc và 12 nhà đổi theo từng phút: ô giờ phút đứng trước lưới giờ
  const [moPhut, setMoPhut] = useState(canPhut);
  const [hoi, setHoi] = useState<"nhuan" | "vung" | null>(null);
  const [nhuan, setNhuan] = useState<boolean | undefined>();
  const [loi, setLoi] = useState<string | null>(null);
  const [muc, setMuc] = useState<TruongKhai>("tinh_trang");   // câu hoàn cảnh: ba ý, mỗi lần một ý như Ngày · Tháng · Năm
  const [dang, setDang] = useState(false);
  const [moDongY, setMoDongY] = useState(false);
  const khoi = useRef<HTMLDivElement>(null);
  const tieuDe = useRef<HTMLHeadingElement>(null);
  const cham = useRef<{ x: number; y: number } | null>(null);
  const datKhoi = useRef<() => void>(() => {});
  const daGhi = useRef(new Set<Buoc>());
  const daTuongTac = useRef(false);
  const than = useRef<HTMLDivElement>(null);
  const lui = useRef(false);
  const buoc = cac[i]!;

  const daXong = (b: Buoc, x: TraLoi) => (b === "mon" ? Boolean(x.mon) : b === "gioi_tinh" ? Boolean(x.gioi_tinh) : b === "ngay" ? duNgay(x) : b === "gio" ? Boolean(x.gio)
    : b === "noi" ? Boolean(x.noi_sinh && (x.noi_sinh !== NUOC_NGOAI || x.mui_gio)) : b === "hoan_canh" ? Boolean(x.qua_hoan_canh) : false);
  const thieuDau = (x: TraLoi): Phan => thuTu.find((p) => !x[p]) ?? cuoi;
  const ghiBuoc = (b: Buoc) => {
    if (daGhi.current.has(b)) return;
    daGhi.current.add(b);
    ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_buoc_xong", muc: b, bien_the: bienThe });
  };
  function toi(j: number) {
    daTuongTac.current = true;
    lui.current = j < i; setLoi(null); setHoi(null); setI(j);
    if (cac[j] === "hoan_canh") setMuc("tinh_trang");
    if (cac[j] === "ngay") setPhan(thieuDau(t));
  }
  /** Trả lời xong câu này → sang câu chưa trả lời kế tiếp (sửa một câu cũ thì về thẳng chỗ đang dở). */
  function traLoi(moi: Partial<TraLoi>, noiMoi?: NoiSinh | null) {
    const x = { ...t, ...moi };
    setT(x);
    ghiBuoc(buoc);
    const tu = tuoiNhap(x.lich, x.ngay ?? 0, x.thang ?? 0, x.nam ?? 0, new Date());
    const j = cauGoc.filter((b) => b !== "hoan_canh" || tu < 0 || tu >= 16).findIndex((b) => !daXong(b, x));
    if (cac[j] === "xong" && coDongY) { void gui({ x, n: noiMoi }); return; }   // chỉ còn thiếu vài câu, đã đồng ý từ trước → lập luôn
    toi(j);
  }

  // Đổi câu: đưa tiêu đề câu mới vào tầm mắt + trình đọc màn hình; không giật trang lúc mới mở.
  useEffect(() => {
    if (!daTuongTac.current) return;
    tieuDe.current?.focus({ preventScroll: true });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      than.current?.animate?.([{ opacity: 0, transform: `translateX(${lui.current ? -32 : 32}px)` }, { opacity: 1, transform: "none" }], { duration: 180, easing: "ease-out" });
    // Từ câu thứ hai, khối đứng sát dưới thanh đầu trang: máy nhỏ cũng thấy trọn lưới ngày mà không phải cuộn.
    const dat = datKhoi.current = () => khoi.current?.closest("[role=dialog]") ? khoi.current.scrollIntoView({ block: "start" }) : window.scrollBy({ top: (khoi.current?.getBoundingClientRect().top ?? 0) - caoDinhTren() - 18, behavior: "instant" as ScrollBehavior });
    dat();
    const hen = window.setTimeout(dat, 260);   // thanh mảng tự ẩn khi trang cuộn xuống → đặt lại theo chiều cao mới
    return () => window.clearTimeout(hen);
  }, [i, hoi, muc]);

  // Danh sách nơi hay chọn (không gửi gì của người dùng) — lấy khi bắt đầu trả lời để câu "sinh ở đâu" hiện ra là chạm được ngay.
  const bang = useBangNhip(!macDinh && (i > 0 || Boolean(t.gioi_tinh || t.ngay || t.thang || t.nam || t.mon)));
  const daMoNhip = useRef(false);
  const canNoi = cac.includes("noi") && (i > 0 || buoc === "noi" || Boolean(t.gioi_tinh));
  useEffect(() => {
    if (!canNoi) return;
    let huy = false;
    postJson<{ ket_qua: NoiSinh[] }>("/api/dia-ly/tim", { q: "", vn: true, gh: 6 })
      .then((r) => { if (!huy) setGoiY(r.ket_qua ?? []); })
      .catch(() => { /* engine bận: còn ô gõ */ });
    return () => { huy = true; };
  }, [canNoi]);

  async function gui({ x = t, n = noi, nh = nhuan, vung }: { x?: TraLoi; n?: NoiSinh | null; nh?: boolean; vung?: "north" | "south" } = {}) {
    if (kieuBan) return guiBan(x, nh);
    if (!macDinh && (x.ten.trim().length < 2 || !/\p{L}/u.test(x.ten))) return setLoi(g("hs.loi_ten"));
    setLoi(null);
    if (!coDongY) ghiDongY();   // bấm "Đồng ý và xem…" = đồng ý rõ ràng; ghi TRƯỚC lượt gửi đầu tiên
    let ngaySinh = macDinh ? { ngay: macDinh.ngay, thang: macDinh.thang, nam: macDinh.nam } : { ngay: x.ngay!, thang: x.thang!, nam: x.nam! };
    let am = macDinh?.am;
    if (!macDinh) {
      setDang(true);
      try {
        const kq = await postJson<KetQuaDoi>("/api/lich/doi", {
          chieu: x.lich === "am" ? "am_sang_duong" : "duong_sang_am", ...ngaySinh, ...(nh ? { nhuan: true } : {}), ...(x.lich === "am" && x.lich_am === "trung" ? { lich: "trung" } : {}), ...(x.noi_sinh ? { noi_sinh: x.noi_sinh } : {}) });
        if (x.lich === "am" && nh === undefined && kq.thang_nhuan_nam === x.thang) { setDang(false); setHoi("nhuan"); return; }
        am = kq.am;
        if (x.lich === "am") ngaySinh = kq.duong;
      } catch (e) {
        // Ngày dương vẫn lưu được khi chưa đổi được sang âm; ngày âm thì bắt buộc phải đổi.
        if (x.lich === "am") { setDang(false); setHoi(null); return setLoi(e instanceof Error && !en ? e.message : g("hs.loi_doi_am")); }
      }
      setDang(false);
      if (Date.UTC(ngaySinh.nam, ngaySinh.thang - 1, ngaySinh.ngay) > Date.now()) return setLoi(g("hs.loi_chua_toi"));
    }
    // Quảng Trị trước 13/6/1975 nằm hai bên vĩ tuyến 17: hai bờ dùng hai lịch.
    if (n?.tinh && n.vung === null && ngaySinhIso(ngaySinh) < "1975-06-13" && !vung) { setHoi("vung"); return; }
    ghiBuoc(cac[cac.length - 1]!);
    const h = luuHoSo({
      ...(macDinh ?? { lich_nhap: x.lich, ...(x.lich === "am" && x.lich_am === "trung" ? { lich_am: "trung" as const } : {}) }), ho_ten: x.ten.trim(), ...ngaySinh, ...(am ? { am } : {}),
      ...(x.gio ? { gio: x.gio, do_tin_gio: x.do_tin_gio } : {}), ...(x.gioi_tinh ? { gioi_tinh: x.gioi_tinh } : {}), ...(x.noi_sinh ? { noi_sinh: x.noi_sinh } : {}),
      ...(hoanCanhDeLuu(x.hoan_canh, tuoiTron(ngaySinh, new Date())) as Partial<HoSo>),
      ...(x.noi_sinh === NUOC_NGOAI && x.mui_gio ? { mui_gio: x.mui_gio } : {}), ...(vung ? { vung } : {}),
    });
    if (!macDinh) baoHoSoMoi(x.noi_sinh === NUOC_NGOAI);
    onXong(h);
  }

  /** Ba bản Hàn, Hoa: đổi ngày âm (engine) rồi giao cho trang công cụ. Không lưu gì trên máy. */
  async function guiBan(x: TraLoi, nh?: boolean) {
    const k = kieuBan!;
    setLoi(null); setDang(true);
    let d = { ngay: x.ngay!, thang: x.thang!, nam: x.nam! };
    try {
      if (x.lich === "am") {
        const kq = await postJson<KetQuaDoi>("/api/lich/doi", { chieu: "am_sang_duong", ...d, ...(nh ? { nhuan: true } : {}), lich: k.lichAm }).catch(() => null);
        if (!kq) { setHoi(null); return setLoi(k.loiDoi); }
        if (nh === undefined && kq.thang_nhuan_nam === x.thang) return setHoi("nhuan");
        d = kq.duong;
      }
      if (d.nam < 1920 || Date.UTC(d.nam, d.thang - 1, d.ngay) > Date.now()) return setLoi(k.loiNgay);
      ghiBuoc("xong");
      const ngoai = x.noi_sinh === NUOC_NGOAI;
      setLoi(await k.khiGui({ ...d, gio: x.gio!, khongRo: x.do_tin_gio === "unknown", gioi_tinh: x.gioi_tinh!, noi_sinh: x.noi_sinh, mui_gio: ngoai ? x.mui_gio : "", tenNoi: noi?.ten ?? x.mui_gio.split("/").pop()!.replace(/_/g, " "), chinh: x.chinh !== false }, x.mon));
    } finally { setDang(false); }
  }

  /** Phần đứng sau trong thứ tự hỏi, trừ phần vừa sửa: chỗ bỏ đi khi ngày cũ không còn tồn tại. */
  const boSau = (a: Phan, b: Phan, vua: Phan) => [...thuTu].reverse().find((q) => (q === a || q === b) && q !== vua)!;
  /** Ô `v` của phần `p` có hợp với các phần đã trả lời TRƯỚC nó không. */
  const duocVoi = (p: Phan, v: number) => {
    const x: Partial<Record<Phan, number>> = Object.fromEntries(thuTu.slice(0, thuTu.indexOf(p)).map((q) => [q, t[q]]));
    x[p] = v;
    return ngayDuoc(t.lich, x.ngay ?? 1, x.thang ?? 1, x.nam ?? 2000);
  };
  function chonPhan(p: Phan, v: number) {
    const x: TraLoi = { ...t, [p]: v };
    // Sửa ngày / tháng làm ngày cũ không còn tồn tại (31 → tháng 2…) thì bỏ phần sau, hỏi lại.
    if (x.thang && x.ngay && !ngayDuoc(x.lich, x.ngay, x.thang)) x[boSau("ngay", "thang", p)] = undefined;
    if (x.nam && x.thang && x.ngay && !ngayDuoc(x.lich, x.ngay, x.thang, x.nam)) x[boSau("ngay", "nam", p)] = undefined;
    setNhuan(undefined); setLoi(null);
    setGo({ ngay: String(x.ngay ?? ""), thang: String(x.thang ?? ""), nam: String(x.nam ?? "") });
    if (duNgay(x)) { traLoi(x); return; }
    setT(x);
    setPhan(thieuDau(x));
  }
  /** Gõ thẳng vào ô: số hợp lệ thì bảng chạm bên dưới sáng theo; gõ xong ô cuối mà đủ ngày thì qua câu sau như khi chạm. */
  function goNgay(v: Record<Phan, string>, p: Phan) {
    setGo(v); setLoi(null); setNhuan(undefined); daTuongTac.current = true;
    const d = Number(v.ngay), m = Number(v.thang), y = Number(v.nam);
    const toiDa = t.lich === "am" ? 30 : 31;
    const x: TraLoi = { ...t, ngay: d >= 1 && d <= toiDa ? d : undefined, thang: m >= 1 && m <= 12 ? m : undefined, nam: v.nam.length === 4 && y >= 1900 && y <= NAM_NAY ? y : undefined };
    setT(x);
    if (d > toiDa) setLoi(u.loiToiDa(t.lich === "am", toiDa));
    else if (m > 12) setLoi(u.loiThang);
    else if (p === cuoi && duO(cuoi, v[cuoi])) xongNgay(x, v);
  }
  function xongNgay(x = t, v = go) {
    if (duNgay(x) && ngayDuoc(x.lich, x.ngay!, x.thang!, x.nam!)) return traLoi(x);
    setLoi(v.ngay && v.thang && v.nam ? u.loiKhongCo(v.ngay, v.thang, v.nam, x.lich === "am") : u.loiThieu);
  }
  function doiLich(l: "duong" | "am") {
    setNhuan(undefined); setLoi(null);
    setT({ ...t, lich: l, ...(l === "am" && t.ngay === 31 ? { ngay: undefined } : {}) });
    if (l === "am" && t.ngay === 31) { setPhan("ngay"); setGo({ ...go, ngay: "" }); }
  }
  const chonNoi = (n: NoiSinh) => { setNoi(n); traLoi(n.tinh ? { noi_sinh: n.ma, mui_gio: "" } : { noi_sinh: NUOC_NGOAI, mui_gio: n.ma }, n); };

  // Vuốt phải = quay lại, vuốt trái = tới câu đã trả lời. Bỏ qua dải năm (có cuộn ngang riêng) và mép màn hình (cử chỉ của máy).
  const batDauVuot = (e: React.TouchEvent) => {
    const p = e.changedTouches[0]!;
    cham.current = e.touches.length === 1 && p.clientX > 24 && !(e.target as HTMLElement).closest("[data-cuon-ngang],input") ? { x: p.clientX, y: p.clientY } : null;
  };
  const xongVuot = (e: React.TouchEvent) => {
    const s = cham.current, p = e.changedTouches[0]!;
    cham.current = null;
    if (!s || dang) return;
    const dx = p.clientX - s.x, dy = p.clientY - s.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
    if (dx > 0) quayLai(); else if (i < cac.length - 1 && daXong(buoc, t)) toi(i + 1);
  };
  /** Bàn phím mở ra chiếm nửa màn: đưa khối lên sát đầu trang để gợi ý nằm trọn phía trên bàn phím. */
  function moGo() { setDangGo(true); daTuongTac.current = true; datKhoi.current(); window.setTimeout(() => datKhoi.current(), 320); }
  function quayLai() {
    if (hoi) setHoi(null);
    else if (buoc === "hoan_canh" && muc !== "tinh_trang") { lui.current = true; setMuc(TRUONG_KHAI[TRUONG_KHAI.indexOf(muc) - 1]!); }
    else if (i > 0) toi(i - 1);
  }
  /** Chạm một điều → sang ý kế tiếp; hết ba ý → câu sau. Chạm lại điều đang chọn = bỏ, đứng yên. */
  function chonHoanCanh(v: HoanCanh) {
    const sau = TRUONG_KHAI[TRUONG_KHAI.indexOf(muc) + 1];
    if (!v[muc]) setT({ ...t, hoan_canh: v });
    else if (sau) { lui.current = false; daTuongTac.current = true; setT({ ...t, hoan_canh: v }); setMuc(sau); }
    else traLoi({ hoan_canh: v, qua_hoan_canh: true });
  }

  const chuGio = t.do_tin_gio === "unknown" ? u.khongRo : t.do_tin_gio === "approx" ? u.khoangGio(Number(t.gio?.slice(0, 2))) : t.gio;
  const soKe = Object.keys(t.hoan_canh).length;
  const tomTat: Partial<Record<Buoc, string>> = {
    mon: kieuBan?.mon.find((k) => k.ma === t.mon)?.ten, gioi_tinh: t.gioi_tinh === "nu" ? u.nu : u.nam, ngay: u.ngayTat(t, t.lich === "am"),
    gio: chuGio, noi: noi ? tenNoi(noi) : u.noiSinh,
    hoan_canh: soKe ? `${g(NHAN_KHAI[Object.values(t.hoan_canh)[0]!] ?? "").replace(/ \(.*/, "")}${soKe > 1 ? ` +${soKe - 1}` : ""}` : u.chuaKe,
  };
  const CAU: Record<Buoc, { hoi: string; phu: string }> = { mon: { hoi: kieuBan?.cauMon ?? "", phu: "" }, gioi_tinh: u.gioiTinh, ngay: u.ngay, gio: u.gio, noi: u.noi, hoan_canh: { hoi: u.hoanCanh[muc].hoi, phu: u.hoanCanhPhu }, ten: u.ten, xong: u.xong };
  const cauHoi = hoi === "nhuan" ? u.nhuan(t.nam!, t.thang!) : hoi === "vung" ? g("hs.vung") : CAU[buoc].hoi;
  const cauPhu = hoi === "nhuan" ? u.nhuanPhu : hoi ? "" : buoc === "noi" && dangGo ? "" : buoc === "gioi_tinh" && can === "gioi_tinh" ? u.phuGioiTinhPt : buoc === "gio" && canPhut ? u.phuGioPhut : CAU[buoc].phu;
  // XEM-TRUOC: có ngày dương và đủ 16 tuổi → hé nhịp 9 năm. Giữa form: một dòng; đi thẳng từ ngày sinh tới câu cuối (trang chủ, Thần số): cả thẻ. Đang gõ nơi sinh thì nhường chỗ cho gợi ý.
  const coNhip = bang && !hoi && !macDinh && duNgay(t) && t.lich === "duong" && tuoi >= 16 && !["mon", "gioi_tinh", "ngay"].includes(buoc) && !(buoc === "noi" && dangGo);
  const nhip = (gon: boolean) => <XemTruocNhip key={`${t.ngay}-${t.thang}-${gon}`} gon={gon} bang={bang!} ngay={t.ngay!} thang={t.thang!} tuoi={tuoi} chu={u.xt}
    khiMo={() => { if (!daMoNhip.current) { daMoNhip.current = true; ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_xem_truoc", muc: buoc, bien_the: bienThe }); } }} />;
  const cuoiForm = buoc === "ten" || buoc === "xong";

  // Lỗi ngày hiện ngay dưới ba ô (bàn phím đang mở che phần dưới); câu khác hiện cuối khối.
  const baoLoi = <p id="buoc-loi" role="alert" className="mt-3 rounded-xl bg-cinnabar/10 px-4 py-3 text-sm text-cinnabar">{loi}</p>;
  return (
    <div ref={khoi} data-testid="nhap-tung-buoc" onTouchStart={batDauVuot} onTouchEnd={xongVuot} style={{ touchAction: "pan-y" }}>
      {/* Điện thoại, từ câu thứ hai: cất danh sách "Bạn nhận được", đẩy phần sau xuống để màn hình chỉ còn câu hỏi. */}
      {(i > 0 || hoi) && <style>{"@media(max-width:1023px){.nb-kem{display:none!important}[data-testid=moi-lap-la-so],[data-testid=moi-ban]{margin-bottom:60svh}}"}</style>}
      {/* Bắt đầu trả lời là cất thanh tab dưới và thẻ nổi "Continue in English": chúng đè lên hàng năm, hàng nút ở đáy khối. */}
      {(i > 0 || hoi || go.ngay || go.thang || go.nam) && <style>{"@media(max-width:1023px){[data-thanh-duoi],[data-testid=goi-y-ngon-ngu-nho]{display:none!important}}"}</style>}
      <div className="flex h-9 items-center gap-2">
        {(i > 0 || hoi) && (
          <button type="button" onClick={quayLai} aria-label={u.quayLai} style={{ marginLeft: -8 }} className="grid size-9 shrink-0 place-items-center rounded-full text-fg-muted">
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        )}
        <div className="flex flex-1 gap-1" aria-hidden>
          {cac.map((b, j) => <span key={b} className={cn("h-1 flex-1 rounded-full transition-colors", j <= i ? "bg-gold" : "bg-line")} />)}
        </div>
        <span className="text-xs tabular-nums text-fg-muted">{u.cau(i + 1, cac.length)}</span>
      </div>

      <div key={`${buoc}-${hoi}-${muc}`} ref={than}>
        <h2 ref={tieuDe} tabIndex={-1} className="mt-1 font-serif text-2xl leading-tight outline-none">{cauHoi}</h2>
        {cauPhu && <p className="mt-1 text-sm text-fg-muted">{cauPhu}</p>}
        {coNhip && nhip(!(cuoiForm && cac[i - 1] === "ngay"))}

        <div className="mt-3">
          {hoi === "nhuan" && (
            <div className="grid grid-cols-2 gap-2">
              {[false, true].map((b) => (
                <button key={String(b)} type="button" disabled={dang} onClick={() => { setNhuan(b); void gui({ nh: b }); }} className={cn(O, oChon(false), "min-h-14 px-2 text-base")}>
                  {u.thangNhuan(t.thang!, b)}
                </button>
              ))}
            </div>
          )}
          {hoi === "vung" && (
            <div className="grid gap-2">
              {(["north", "south"] as const).map((v) => (
                <button key={v} type="button" disabled={dang} onClick={() => void gui({ vung: v })} className={cn(O, oChon(false), "min-h-14 px-4 text-left text-base")}>{g(v === "north" ? "hs.vung_bac" : "hs.vung_nam")}</button>
              ))}
            </div>
          )}

          {!hoi && buoc === "mon" && (
            <div className="grid grid-cols-2 gap-3">
              {kieuBan!.mon.map((k) => <button key={k.ma} type="button" aria-pressed={t.mon === k.ma} onClick={() => traLoi({ mon: k.ma })} className={cn(O, oChon(t.mon === k.ma), "min-h-24 px-2 text-lg font-medium")}>{k.ten}</button>)}
            </div>
          )}

          {!hoi && buoc === "gioi_tinh" && (
            <div className="grid grid-cols-2 gap-3">
              {([["nu", u.nu, Venus], ["nam", u.nam, Mars]] as const).map(([v, chu, Hinh]) => (
                <button key={v} type="button" aria-pressed={t.gioi_tinh === v} onClick={() => traLoi({ gioi_tinh: v })}
                  className={cn(O, oChon(t.gioi_tinh === v), "flex min-h-24 flex-col items-center justify-center gap-1.5 text-lg font-medium")}>
                  <Hinh className="size-7 text-gold" aria-hidden />{chu}
                </button>
              ))}
            </div>
          )}

          {!hoi && buoc === "ngay" && (
            <div className="space-y-3">
              <ChonLich rong lich={t.lich} doi={doiLich} chu={{ duong: u.duong, am: u.am }} nhan={u.loaiLich} />
              {en && !kieuBan && t.lich === "am" && (
                <div role="radiogroup" aria-label={g("hs.am_theo")} className="flex flex-wrap gap-2">
                  {([["viet", "hs.am_viet"], ["trung", "hs.am_trung"]] as const).map(([v, k]) => (
                    <button key={v} type="button" role="radio" aria-checked={(t.lich_am ?? "viet") === v} onClick={() => setT({ ...t, lich_am: v })} className={cn("min-h-10 rounded-full border px-3 text-sm", (t.lich_am ?? "viet") === v ? "border-gold bg-gold/15 font-semibold" : "border-line text-fg-muted")}>{g(k)}</button>
                  ))}
                </div>
              )}
              {u === CHU_BUOC_EN && <div aria-hidden className="grid gap-2 text-center text-xs text-fg-muted" style={{ gridTemplateColumns: "1fr 1fr 1.35fr", marginBottom: -8 }}>{thuTu.map((p) => <span key={p}>{u.o[p]}</span>)}</div>}
              <BaONgay gia={go} doi={goNgay} thuTu={thuTu} nhan={u.goO} goiY={u.mo ?? u.o} dang={phan} onVao={setPhan} onDu={() => xongNgay()} lopO="text-lg font-semibold"
                tuDien={{ ten: "ngay-sinh", bat: t.lich === "duong" }} loi={loi ? "buoc-loi" : undefined} />
              {loi && baoLoi}
              {phan === "ngay" && (
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: t.lich === "am" ? 30 : 31 }, (_, k) => k + 1).map((d) => (
                    <button key={d} type="button" aria-label={u.ngayAria(d)} aria-pressed={t.ngay === d} disabled={!duocVoi("ngay", d)} onClick={() => chonPhan("ngay", d)}
                      className={cn(O, oChon(t.ngay === d), "h-11 text-base tabular-nums")}>{d}</button>
                  ))}
                </div>
              )}
              {phan === "thang" && (
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 12 }, (_, k) => k + 1).map((m) => (
                    <button key={m} type="button" aria-label={u.thangAria(m)} aria-pressed={t.thang === m} disabled={!duocVoi("thang", m)} onClick={() => chonPhan("thang", m)}
                      className={cn(O, oChon(t.thang === m), "h-14 text-lg tabular-nums")}>{u.thangO(m)}</button>
                  ))}
                </div>
              )}
              {phan === "nam" && <DaiNam nam={t.nam} duoc={(y) => duocVoi("nam", y)} u={u} onChon={(y) => chonPhan("nam", y)} />}
              {duNgay(t) && <Button type="button" variant="secondary" className="w-full" onClick={() => xongNgay()}>{u.tiepTuc} <ArrowRight aria-hidden /></Button>}
            </div>
          )}

          {!hoi && buoc === "gio" && (
            <div className="space-y-2">
              {canPhut && <GioPhut u={u} dau={t.do_tin_gio === "exact" ? t.gio ?? "" : ""} onXong={(v) => traLoi({ gio: v, do_tin_gio: "exact" })} />}
              {u.buoi.map((b, k) => (
                <div key={b}>
                  <p className="mb-1 text-xs font-medium text-fg-muted">{b}</p>
                  <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}>
                    {Array.from({ length: 6 }, (_, j) => k * 6 + j).map((h) => {
                      const canh = u.canh[Math.floor(((h + 1) % 24) / 2)]!, gt = `${String(h).padStart(2, "0")}:30`;   // giữa giờ: không sát ranh giới canh
                      const chon = t.do_tin_gio === "approx" && t.gio === gt;
                      return (
                        <button key={h} type="button" aria-label={u.gioAria(h, canh)} aria-pressed={chon} onClick={() => traLoi({ gio: gt, do_tin_gio: "approx" })}
                          className={cn(O, oChon(chon), "h-12 leading-tight")}>
                          <span className={cn("block whitespace-nowrap tabular-nums", u === CHU_BUOC_EN ? "text-sm" : "text-base")}>{u.gioO(h)}</span><span className="block text-[0.6875rem] font-normal text-fg-muted">{canh}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {/* Canh Tý nằm hai bên nửa đêm, Tử vi tính hai ngày âm khác nhau: chỉ nhớ "giờ Tý" thì phải biết chạm ô nào. */}
              <p className="text-xs text-fg-muted">{u.gioTy}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" onClick={() => traLoi({ gio: GIO_DAI_DIEN_KHONG_BIET, do_tin_gio: "unknown" })} aria-pressed={t.do_tin_gio === "unknown"}
                  className={cn(O, oChon(t.do_tin_gio === "unknown"), "min-h-11 flex-1 px-3 text-sm")}>{u.khongBietGio}</button>
                {!canPhut && <button type="button" onClick={() => setMoPhut((v) => !v)} aria-expanded={moPhut} className={cn(O, oChon(moPhut), "min-h-11 flex-1 px-3 text-sm")}>{u.bietPhut}</button>}
              </div>
              {moPhut && !canPhut && <GioPhut u={u} dau={t.do_tin_gio === "exact" ? t.gio ?? "" : ""} onXong={(v) => traLoi({ gio: v, do_tin_gio: "exact" })} />}
            </div>
          )}

          {!hoi && buoc === "noi" && (
            <div className="space-y-3">
              {goNoi
                ? <ONoiSinh id="buoc" lopO="h-12" nhan={u.noiDayDu} tinh={t.noi_sinh} ngoai={t.mui_gio} tenDau={noi?.ten}
                    doi={(ti, ng) => { if (ti && (ti !== NUOC_NGOAI || ng)) { if (ng.includes("/")) { setNoi(null); traLoi({ noi_sinh: ti, mui_gio: ng }, null); } } else setT((x) => ({ ...x, noi_sinh: ti, mui_gio: ng })); }}
                    onNoi={(n) => { if (n && n.ma !== noi?.ma) chonNoi(n); }} />
                : <GoNoiSinh u={u} hayChon={goiY} dangChon={t.noi_sinh === NUOC_NGOAI ? t.mui_gio : t.noi_sinh} onChon={chonNoi} onMoGo={moGo}
                    onKhongThay={() => { flushSync(() => setGoNoi(true)); khoi.current?.querySelector<HTMLInputElement>("#buoc-noi-sinh")?.focus(); }} />}
            </div>
          )}

          {!hoi && buoc === "hoan_canh" && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {TRUONG_KHAI.map((k) => (
                  <button key={k} type="button" aria-current={k === muc} onClick={() => { lui.current = TRUONG_KHAI.indexOf(k) < TRUONG_KHAI.indexOf(muc); setMuc(k); }}
                    className={cn("min-h-10 rounded-full border text-sm", k === muc ? "border-gold bg-gold/10 font-semibold text-fg" : "border-line text-fg-muted")}>{t.hoan_canh[k] ? "✓ " : ""}{u.hoanCanh[k].ten}</button>
                ))}
              </div>
              <ChonHoanCanh mot={muc} tuoi={tuoi} gia={t.hoan_canh} doi={chonHoanCanh} />
              <Button type="button" size="lg" className="w-full" variant={Object.keys(t.hoan_canh).length ? "primary" : "secondary"} onClick={() => {
                // Bỏ qua ở đây thì trang kết quả không hỏi lại ngay (cùng mốc "Để sau" của khối hỏi ở màn đầu).
                if (!Object.keys(t.hoan_canh).length) try { localStorage.setItem(KHOA_DE_SAU, new Date().toISOString()); } catch { /* chế độ riêng tư */ }
                traLoi({ qua_hoan_canh: true });
              }}>{Object.keys(t.hoan_canh).length ? u.tiepTuc : u.boQua} <ArrowRight aria-hidden /></Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-fg-faint"><Lock className="size-3.5" aria-hidden />{u.rieng}</p>
            </div>
          )}

          {!hoi && cuoiForm && (
            <form noValidate className="space-y-3" onSubmit={(e) => { e.preventDefault(); void gui(); }}>
              {(buoc === "ten" || kieuBan) && (
                <>
                  <ul className="flex flex-wrap gap-1.5" aria-label={u.daChon}>
                    {cac.slice(0, -1).map((b, j) => (
                      <li key={b}><button type="button" aria-label={u.sua(tomTat[b] ?? "")} onClick={() => toi(j)} className="min-h-9 rounded-full border border-line bg-bg/60 px-3 text-sm text-fg">{tomTat[b]}</button></li>
                    ))}
                  </ul>
                  {buoc === "ten" && <div className="space-y-1.5">
                    <Label htmlFor="buoc-ho-ten">{c("ho_so.ho_ten")}</Label>
                    <Input id="buoc-ho-ten" name="ho-ten" autoComplete="name" autoCapitalize="words" enterKeyHint="go" value={t.ten} maxLength={80} placeholder={c("ho_so.ho_ten_vi_du")}
                      onChange={(e) => setT({ ...t, ten: e.target.value })} />
                  </div>}
                  {!kieuBan && t.do_tin_gio === "unknown" && <p className="text-xs text-fg-muted" data-testid="nhac-khong-biet-gio">{g("hs.khong_biet_gio")}</p>}
                  {!kieuBan && t.do_tin_gio !== "unknown" && (t.gio ?? "") >= "23:00" && <p className="text-xs text-fg-muted" data-testid="nhac-gio-ty">{g("hs.gio_ty")}</p>}
                </>
              )}
              {kieuBan?.chinhGio && t.do_tin_gio !== "unknown" && (
                <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={t.chinh !== false} onChange={(e) => setT({ ...t, chinh: e.target.checked })} className="size-5 shrink-0" />{kieuBan.chinhGio}</label>
              )}
              {kieuBan && <p className="text-xs leading-relaxed text-fg-muted">{kieuBan.dongY} <Link href={kieuBan.riengTu.href} className="underline underline-offset-2">{kieuBan.riengTu.chu}</Link></p>}
              {!coDongY && !kieuBan && (
                <div className="text-xs leading-relaxed text-fg-muted" data-testid="dong-y-du-lieu">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                    <span><ChuNhan lopNhan="font-bold text-fg" chu={g("hs.dong_y_ngan")} />{" "}
                      <button type="button" onClick={() => setMoDongY((v) => !v)} aria-expanded={moDongY} className="vung-cham inline-flex items-center gap-0.5 text-gold underline underline-offset-2">
                        {g("hs.chi_tiet")}<ChevronDown className={cn("size-3.5 transition-transform", moDongY && "rotate-180")} aria-hidden />
                      </button></span>
                  </p>
                  {moDongY && (
                    <p className="mt-2 rounded-xl border border-gold/30 bg-gold/[0.05] p-3">
                      <b className="text-fg">{c("ho_so.dong_y_tieu_de")}:</b> <ChuNhan lopNhan="font-bold text-fg" chu={g("hs.dong_y_day_du")} />{" "}
                      <Link href="/chinh-sach-rieng-tu#dong-y" className="text-gold underline">{c("ho_so.chinh_sach")}</Link>
                    </p>
                  )}
                </div>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={dang}>{kieuBan ? (dang ? kieuBan.dangTinh : kieuBan.mon.find((k) => k.ma === t.mon)?.nut ?? nutGui) : coDongY ? nutGui : c("ho_so.nut_dong_y")} <ArrowRight aria-hidden /></Button>
              {!kieuBan && <p className="flex items-center justify-center gap-1.5 text-xs text-fg-faint"><Lock className="size-3.5" aria-hidden />{g("hs.luu_may")}</p>}
            </form>
          )}
        </div>
      </div>

      {loi && (buoc !== "ngay" || hoi) && baoLoi}
      <button type="button" data-testid="nhap-sang-form" className="mx-auto mt-3 block min-h-9 text-xs text-fg-muted underline underline-offset-2"
        onClick={() => {
          ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_sang_form", muc: buoc, bien_the: bienThe });
          onFormDayDu({
            ho_ten: t.ten, ngay: t.ngay, thang: t.thang, nam: t.nam, gioi_tinh: t.gioi_tinh, gio: t.gio, do_tin_gio: t.do_tin_gio,
            noi_sinh: t.noi_sinh || undefined, mui_gio: t.mui_gio || undefined, lich_nhap: t.lich, ...(t.hoan_canh as Partial<HoSo>),
          });
        }}>{u.sangForm}</button>
    </div>
  );
}

/** Dải năm: mỗi trang 20 năm, vuốt ngang; hàng khoảng năm ở trên để nhảy xa. */
function DaiNam({ nam, duoc, u, onChon }: { nam?: number; duoc: (y: number) => boolean; u: ChuBuoc; onChon: (nam: number) => void }) {
  const dai = useRef<HTMLDivElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const [dang, setDang] = useState(() => TRANG_NAM.indexOf(nam ? nam - (nam % 20) : MO_DAU));
  const toi = (k: number, muot: boolean) => {
    const e = dai.current, trang = e?.children[k] as HTMLElement | undefined;
    if (e && trang) e.scrollTo({ left: trang.offsetLeft - e.offsetLeft, behavior: (muot && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant") as ScrollBehavior });
  };
  const giuaHang = (k: number) => {
    const h = hang.current, n = h?.children[k] as HTMLElement | undefined;
    if (h && n) h.scrollTo({ left: n.offsetLeft - h.offsetLeft - (h.clientWidth - n.clientWidth) / 2, behavior: "instant" as ScrollBehavior });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { toi(dang, false); giuaHang(dang); }, []);
  const cuon = () => {
    const e = dai.current;
    if (!e) return;
    const rong = (e.children[1] as HTMLElement).offsetLeft - (e.children[0] as HTMLElement).offsetLeft;
    const k = Math.max(0, Math.min(TRANG_NAM.length - 1, Math.round(e.scrollLeft / rong)));
    if (k !== dang) { setDang(k); giuaHang(k); }
  };
  return (
    // Rộng 0 + tối thiểu 100%: dải cuộn không được tính vào bề rộng tối thiểu, nên khung cha (lưới, flex) nào cũng không bị nó đẩy tràn màn hình.
    <div data-cuon-ngang style={{ width: 0, minWidth: "100%" }}>
      <div ref={hang} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2" style={{ scrollbarWidth: "none" }}>
        {TRANG_NAM.map((tn, k) => (
          <button key={tn} type="button" aria-label={u.khoang(tn, tn + 19)} aria-current={k === dang ? "true" : undefined} onClick={() => toi(k, true)}
            className={cn("min-h-9 shrink-0 rounded-full border px-3 text-sm tabular-nums", k === dang ? "border-gold bg-gold/15 font-semibold text-fg" : "border-line text-fg-muted")}>{tn}–{String(tn + 19).slice(2)}</button>
        ))}
      </div>
      <div ref={dai} data-testid="dai-nam" onScroll={cuon} className="flex gap-3 overflow-x-auto" style={{ scrollbarWidth: "none", overscrollBehaviorX: "contain", scrollSnapType: "x mandatory" }}>
        {TRANG_NAM.map((tn) => (
          <div key={tn} className="grid shrink-0 snap-start grid-cols-5 content-start gap-1.5" style={{ width: "92%" }}>
            {Array.from({ length: 20 }, (_, k) => tn + k).filter((y) => y <= NAM_NAY).map((y) => (
              <button key={y} type="button" aria-label={u.namAria(y)} aria-pressed={nam === y} disabled={!duoc(y)} onClick={() => onChon(y)}
                className={cn(O, oChon(nam === y), "h-12 text-base tabular-nums")}>{y}</button>
            ))}
          </div>
        ))}
        <span className="shrink-0" style={{ width: "8%" }} aria-hidden />
      </div>
    </div>
  );
}

function GioPhut({ dau, onXong, u }: { u: ChuBuoc; dau: string; onXong: (v: string) => void }) {
  const [v, setV] = useState(dau);
  return (
    <div className="flex items-end gap-2">
      <div className="flex-1 space-y-1.5"><Label htmlFor="buoc-gio">{u.nhanPhut}</Label>
        <Input id="buoc-gio" type="time" value={v} onChange={(e) => setV(e.target.value)} /></div>
      <Button type="button" disabled={!v} onClick={() => onXong(v)}>{u.xongPhut}</Button>
    </div>
  );
}
