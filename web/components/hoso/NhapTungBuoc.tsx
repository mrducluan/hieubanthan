"use client";
// NHAP-BUOC — nhập ngày giờ sinh trên ĐIỆN THOẠI, bản Việt: mỗi màn một câu, chạm là qua câu sau, vuốt để tìm năm, chỉ gõ tên.
// Đã cân nhắc: (A) bánh xe quay như đối thủ — bánh xe luôn đứng sẵn ở một ngày, bấm lướt là ra lá số của người khác;
// (B) lưới chạm + vuốt thập niên — không chọn sẵn gì; (C) gõ một câu — vẫn phải gõ, dễ đọc nhầm. Chọn B.
// Cùng dữ liệu và cùng luật đồng ý (ĐY-1) với NhapHoSo: trước khi bấm nút cuối KHÔNG gửi ngày sinh đi đâu (chỉ hỏi danh sách nơi
// sinh). Web không tự đổi lịch: ngày âm, tháng nhuận do engine trả. Chạy song song với form cũ (lib/thu-nghiem-nhap.ts).
import { ArrowLeft, ArrowRight, ChevronDown, Lock, Mars, ShieldCheck, Venus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useChuChung } from "@/components/cms/ChuChung";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { GoNoiSinh, tenNoi } from "@/components/hoso/GoNoiSinh";
import { ONoiSinh, type NoiSinh } from "@/components/hoso/ONoiSinh";
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import Link from "@/components/khung/Lien";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ghi } from "@/lib/do-luong";
import { ghiDongY, useDongYDuLieu } from "@/lib/dong-y-du-lieu";
import { postJson } from "@/lib/goi-api";
import { baoHoSoMoi } from "@/lib/ho-so-moi";
import { GIO_DAI_DIEN_KHONG_BIET, luuHoSo, ngayHopLe, ngaySinhIso, NUOC_NGOAI, type HoSo } from "@/lib/hoso";
import { caoDinhTren } from "@/lib/thanh-mang";
import { CHI } from "@/lib/tuvi-hien-thi";
import { cn } from "@/lib/utils";

type Buoc = "gioi_tinh" | "ngay" | "gio" | "noi" | "ten" | "xong";
type Phan = "ngay" | "thang" | "nam";
interface TraLoi {
  gioi_tinh?: "nam" | "nu"; lich: "duong" | "am"; ngay?: number; thang?: number; nam?: number;
  gio?: string; do_tin_gio?: HoSo["do_tin_gio"]; noi_sinh: string; mui_gio: string; ten: string;
}
interface KetQuaDoi { duong: { ngay: number; thang: number; nam: number }; am: NonNullable<HoSo["am"]>; thang_nhuan_nam: number | null }

const CAU: Record<Buoc, { hoi: string; phu: string }> = {
  gioi_tinh: { hoi: "Bạn là nam hay nữ?", phu: "Cùng một giờ sinh, vận của nam và nữ đi khác chiều." },
  ngay: { hoi: "Bạn sinh ngày nào?", phu: "" },
  gio: { hoi: "Bạn sinh lúc mấy giờ?", phu: "Áng chừng cũng được. Chỉ nhớ canh thì chạm ô ghi canh đó." },
  noi: { hoi: "Bạn sinh ở đâu?", phu: "Gõ vài chữ là có gợi ý, tên huyện hay tên tỉnh cũ đều được." },
  ten: { hoi: "Bạn tên gì?", phu: "Câu cuối cùng." },
  xong: { hoi: "Đủ để lập lá số rồi", phu: "" },
};
const BUOI = ["Đêm", "Sáng", "Chiều", "Tối"];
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

export function NhapTungBuoc({ macDinh, moDun, bienThe, nutGui, onXong, onFormDayDu }: {
  macDinh: HoSo | null; moDun: "tuvi" | "battu"; bienThe?: string; nutGui: string;
  onXong: (h: HoSo) => void; /** Sang form đầy đủ, mang theo câu đã trả lời. */ onFormDayDu: (dien: Partial<HoSo>) => void;
}) {
  const c = useChuChung();
  const { c: g } = useChuGiaoDien();
  const coDongY = Boolean(useDongYDuLieu());
  const [t, setT] = useState<TraLoi>(() => ({
    gioi_tinh: macDinh?.gioi_tinh, lich: "duong", ngay: macDinh?.ngay, thang: macDinh?.thang, nam: macDinh?.nam,
    gio: macDinh?.gio, do_tin_gio: macDinh?.do_tin_gio, noi_sinh: macDinh?.noi_sinh ?? "", mui_gio: macDinh?.mui_gio ?? "", ten: macDinh?.ho_ten ?? "",
  }));
  // Chỉ hỏi phần còn thiếu; danh sách câu cố định từ lúc mở.
  const [cac] = useState<Buoc[]>(() => {
    const ds: Buoc[] = [];
    if (!macDinh?.gioi_tinh) ds.push("gioi_tinh");
    if (!macDinh) ds.push("ngay");
    if (!macDinh?.gio) ds.push("gio");
    if (!macDinh?.noi_sinh) ds.push("noi");
    ds.push(macDinh ? "xong" : "ten");
    return ds;
  });
  const [i, setI] = useState(0);
  const [phan, setPhan] = useState<Phan>("ngay");
  const [noi, setNoi] = useState<NoiSinh | null>(null);
  const [goiY, setGoiY] = useState<NoiSinh[]>([]);
  const [goNoi, setGoNoi] = useState(false);
  const [dangGo, setDangGo] = useState(false);      // đang gõ nơi sinh: bỏ dòng phụ, thêm chỗ cho gợi ý
  const [moPhut, setMoPhut] = useState(false);
  const [hoi, setHoi] = useState<"nhuan" | "vung" | null>(null);
  const [nhuan, setNhuan] = useState<boolean | undefined>();
  const [loi, setLoi] = useState<string | null>(null);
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

  const daXong = (b: Buoc, x: TraLoi) => (b === "gioi_tinh" ? Boolean(x.gioi_tinh) : b === "ngay" ? duNgay(x) : b === "gio" ? Boolean(x.gio)
    : b === "noi" ? Boolean(x.noi_sinh && (x.noi_sinh !== NUOC_NGOAI || x.mui_gio)) : false);
  const ghiBuoc = (b: Buoc) => {
    if (daGhi.current.has(b)) return;
    daGhi.current.add(b);
    ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_buoc_xong", muc: b, bien_the: bienThe });
  };
  function toi(j: number) {
    daTuongTac.current = true;
    lui.current = j < i; setLoi(null); setHoi(null); setI(j);
    if (cac[j] === "ngay") setPhan(!t.ngay ? "ngay" : !t.thang ? "thang" : "nam");
  }
  /** Trả lời xong câu này → sang câu chưa trả lời kế tiếp (sửa một câu cũ thì về thẳng chỗ đang dở). */
  function traLoi(moi: Partial<TraLoi>, noiMoi?: NoiSinh | null) {
    const x = { ...t, ...moi };
    setT(x);
    ghiBuoc(buoc);
    const j = cac.findIndex((b) => !daXong(b, x));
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
    const dat = datKhoi.current = () => window.scrollBy({ top: (khoi.current?.getBoundingClientRect().top ?? 0) - caoDinhTren() - 18, behavior: "instant" as ScrollBehavior });
    dat();
    const hen = window.setTimeout(dat, 260);   // thanh mảng tự ẩn khi trang cuộn xuống → đặt lại theo chiều cao mới
    return () => window.clearTimeout(hen);
  }, [i, hoi]);

  // Danh sách nơi hay chọn (không gửi gì của người dùng) — lấy khi bắt đầu trả lời để câu "sinh ở đâu" hiện ra là chạm được ngay.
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
    if (!macDinh && (x.ten.trim().length < 2 || !/\p{L}/u.test(x.ten))) return setLoi(g("hs.loi_ten"));
    setLoi(null);
    if (!coDongY) ghiDongY();   // bấm "Đồng ý và xem…" = đồng ý rõ ràng; ghi TRƯỚC lượt gửi đầu tiên
    let ngaySinh = macDinh ? { ngay: macDinh.ngay, thang: macDinh.thang, nam: macDinh.nam } : { ngay: x.ngay!, thang: x.thang!, nam: x.nam! };
    let am = macDinh?.am;
    if (!macDinh) {
      setDang(true);
      try {
        const kq = await postJson<KetQuaDoi>("/api/lich/doi", {
          chieu: x.lich === "am" ? "am_sang_duong" : "duong_sang_am", ...ngaySinh, ...(nh ? { nhuan: true } : {}), noi_sinh: x.noi_sinh });
        if (x.lich === "am" && nh === undefined && kq.thang_nhuan_nam === x.thang) { setDang(false); setHoi("nhuan"); return; }
        am = kq.am;
        if (x.lich === "am") ngaySinh = kq.duong;
      } catch (e) {
        // Ngày dương vẫn lưu được khi chưa đổi được sang âm; ngày âm thì bắt buộc phải đổi.
        if (x.lich === "am") { setDang(false); setHoi(null); return setLoi(e instanceof Error ? e.message : g("hs.loi_doi_am")); }
      }
      setDang(false);
      if (Date.UTC(ngaySinh.nam, ngaySinh.thang - 1, ngaySinh.ngay) > Date.now()) return setLoi(g("hs.loi_chua_toi"));
    }
    // Quảng Trị trước 13/6/1975 nằm hai bên vĩ tuyến 17: hai bờ dùng hai lịch.
    if (n?.tinh && n.vung === null && ngaySinhIso(ngaySinh) < "1975-06-13" && !vung) { setHoi("vung"); return; }
    ghiBuoc(cac[cac.length - 1]!);
    const h = luuHoSo({
      ...(macDinh ?? { lich_nhap: x.lich }), ho_ten: x.ten.trim(), ...ngaySinh, ...(am ? { am } : {}),
      gio: x.gio, do_tin_gio: x.do_tin_gio, gioi_tinh: x.gioi_tinh, noi_sinh: x.noi_sinh,
      ...(x.noi_sinh === NUOC_NGOAI && x.mui_gio ? { mui_gio: x.mui_gio } : {}), ...(vung ? { vung } : {}),
    });
    if (!macDinh) baoHoSoMoi(x.noi_sinh === NUOC_NGOAI);
    onXong(h);
  }

  function chonPhan(p: Phan, v: number) {
    const x: TraLoi = { ...t, [p]: v };
    // Sửa ngày / tháng làm ngày cũ không còn tồn tại (31 → tháng 2…) thì bỏ phần sau, hỏi lại.
    if (x.thang && x.ngay && !ngayDuoc(x.lich, x.ngay, x.thang)) x.thang = undefined;
    if (x.nam && x.thang && x.ngay && !ngayDuoc(x.lich, x.ngay, x.thang, x.nam)) x.nam = undefined;
    setNhuan(undefined);
    if (duNgay(x)) { traLoi(x); return; }
    setT(x);
    setPhan(!x.ngay ? "ngay" : !x.thang ? "thang" : "nam");
  }
  function doiLich(l: "duong" | "am") {
    setNhuan(undefined);
    setT({ ...t, lich: l, ...(l === "am" && t.ngay === 31 ? { ngay: undefined } : {}) });
    if (l === "am" && t.ngay === 31) setPhan("ngay");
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
  function quayLai() { if (hoi) setHoi(null); else if (i > 0) toi(i - 1); }

  const chuGio = t.do_tin_gio === "unknown" ? "không rõ giờ" : t.do_tin_gio === "approx" ? `khoảng ${Number(t.gio?.slice(0, 2))} giờ` : t.gio;
  const tomTat: Partial<Record<Buoc, string>> = {
    gioi_tinh: t.gioi_tinh === "nu" ? "Nữ" : "Nam", ngay: `${t.ngay}/${t.thang}/${t.nam}${t.lich === "am" ? " âm lịch" : ""}`,
    gio: chuGio, noi: noi ? tenNoi(noi) : "nơi sinh",
  };
  const cauHoi = hoi === "nhuan" ? `Năm ${t.nam} có hai tháng ${t.thang} âm. Bạn sinh tháng nào?` : hoi === "vung" ? g("hs.vung") : CAU[buoc].hoi;
  const cauPhu = hoi === "nhuan" ? "Giấy tờ không ghi chữ nhuận thì chọn tháng thường." : hoi ? "" : buoc === "ngay"
    ? (phan === "ngay" ? "Chạm ngày sinh." : phan === "thang" ? "Chạm tháng sinh." : "Chạm năm sinh, vuốt ngang để đổi.") : buoc === "noi" && dangGo ? "" : CAU[buoc].phu;

  return (
    <div ref={khoi} data-testid="nhap-tung-buoc" onTouchStart={batDauVuot} onTouchEnd={xongVuot} style={{ touchAction: "pan-y" }}>
      {/* Điện thoại, từ câu thứ hai: cất thanh tab dưới và danh sách "Bạn nhận được", đẩy phần sau xuống để màn hình chỉ còn câu hỏi. */}
      {(i > 0 || hoi) && <style>{"@media(max-width:1023px){[data-thanh-duoi],.nb-kem{display:none!important}[data-testid=moi-lap-la-so]{margin-bottom:60svh}}"}</style>}
      <div className="flex h-9 items-center gap-2">
        {(i > 0 || hoi) && (
          <button type="button" onClick={quayLai} aria-label="Quay lại câu trước" style={{ marginLeft: -8 }} className="grid size-9 shrink-0 place-items-center rounded-full text-fg-muted">
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        )}
        <div className="flex flex-1 gap-1" aria-hidden>
          {cac.map((b, j) => <span key={b} className={cn("h-1 flex-1 rounded-full transition-colors", j <= i ? "bg-gold" : "bg-line")} />)}
        </div>
        <span className="text-xs tabular-nums text-fg-muted">Câu {i + 1}/{cac.length}</span>
      </div>

      <div key={`${buoc}-${hoi}`} ref={than}>
        <h2 ref={tieuDe} tabIndex={-1} className="mt-1 font-serif text-2xl leading-tight outline-none">{cauHoi}</h2>
        <div className="mt-1 flex items-center justify-between gap-2">
          {cauPhu && <p className="text-sm text-fg-muted">{cauPhu}</p>}
          {!hoi && buoc === "ngay" && (
            <span role="group" aria-label="Loại lịch" className="flex shrink-0 rounded-full border border-line p-0.5 text-sm">
              {(["duong", "am"] as const).map((l) => (
                <button key={l} type="button" aria-label={l === "duong" ? "Dương lịch" : "Âm lịch"} aria-pressed={t.lich === l} onClick={() => doiLich(l)}
                  className={cn("min-h-9 rounded-full px-3", t.lich === l ? "bg-gold/20 font-semibold text-fg" : "text-fg-muted")}>{l === "duong" ? "Dương" : "Âm"}</button>
              ))}
            </span>
          )}
        </div>

        <div className="mt-3">
          {hoi === "nhuan" && (
            <div className="grid grid-cols-2 gap-2">
              {[false, true].map((b) => (
                <button key={String(b)} type="button" disabled={dang} onClick={() => { setNhuan(b); void gui({ nh: b }); }} className={cn(O, oChon(false), "min-h-14 px-2 text-base")}>
                  Tháng {t.thang} {b ? "nhuận" : "thường"}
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

          {!hoi && buoc === "gioi_tinh" && (
            <div className="grid grid-cols-2 gap-3">
              {([["nu", "Nữ", Venus], ["nam", "Nam", Mars]] as const).map(([v, chu, Hinh]) => (
                <button key={v} type="button" aria-pressed={t.gioi_tinh === v} onClick={() => traLoi({ gioi_tinh: v })}
                  className={cn(O, oChon(t.gioi_tinh === v), "flex min-h-24 flex-col items-center justify-center gap-1.5 text-lg font-medium")}>
                  <Hinh className="size-7 text-gold" aria-hidden />{chu}
                </button>
              ))}
            </div>
          )}

          {!hoi && buoc === "ngay" && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5">
                {(["ngay", "thang", "nam"] as const).map((p) => {
                  const ten = p === "ngay" ? "ngày" : p === "thang" ? "tháng" : "năm";
                  return (
                    <button key={p} type="button" aria-label={t[p] ? `Sửa ${ten}: ${t[p]}` : `Chưa chọn ${ten}`} disabled={!t[p] && phan !== p} onClick={() => setPhan(p)}
                      className={cn("min-h-10 flex-1 rounded-lg border px-1 text-center tabular-nums", phan === p ? "border-gold bg-gold/10" : "border-line/70", t[p] ? "text-lg font-semibold text-fg" : "text-sm text-fg-faint")}>
                      {t[p] ?? ten}
                    </button>
                  );
                })}
              </div>
              {phan === "ngay" && (
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: t.lich === "am" ? 30 : 31 }, (_, k) => k + 1).map((d) => (
                    <button key={d} type="button" aria-label={`Ngày ${d}`} aria-pressed={t.ngay === d} onClick={() => chonPhan("ngay", d)}
                      className={cn(O, oChon(t.ngay === d), "h-11 text-base tabular-nums")}>{d}</button>
                  ))}
                </div>
              )}
              {phan === "thang" && (
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 12 }, (_, k) => k + 1).map((m) => (
                    <button key={m} type="button" aria-label={`Tháng ${m}`} aria-pressed={t.thang === m} disabled={!ngayDuoc(t.lich, t.ngay ?? 1, m)} onClick={() => chonPhan("thang", m)}
                      className={cn(O, oChon(t.thang === m), "h-14 text-lg tabular-nums")}>{m}</button>
                  ))}
                </div>
              )}
              {phan === "nam" && <DaiNam t={t} onChon={(y) => chonPhan("nam", y)} />}
              {duNgay(t) && <Button type="button" variant="secondary" className="w-full" onClick={() => traLoi({})}>Giữ ngày này <ArrowRight aria-hidden /></Button>}
            </div>
          )}

          {!hoi && buoc === "gio" && (
            <div className="space-y-2">
              {BUOI.map((b, k) => (
                <div key={b}>
                  <p className="mb-1 text-xs font-medium text-fg-muted">{b}</p>
                  <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}>
                    {Array.from({ length: 6 }, (_, j) => k * 6 + j).map((h) => {
                      const canh = CHI[Math.floor(((h + 1) % 24) / 2)], gt = `${String(h).padStart(2, "0")}:30`;   // giữa giờ: không sát ranh giới canh
                      const chon = t.do_tin_gio === "approx" && t.gio === gt;
                      return (
                        <button key={h} type="button" aria-label={`${h} giờ, canh ${canh}`} aria-pressed={chon} onClick={() => traLoi({ gio: gt, do_tin_gio: "approx" })}
                          className={cn(O, oChon(chon), "h-12 leading-tight")}>
                          <span className="block text-base tabular-nums">{h}h</span><span className="block text-[0.6875rem] font-normal text-fg-muted">{canh}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" onClick={() => traLoi({ gio: GIO_DAI_DIEN_KHONG_BIET, do_tin_gio: "unknown" })} aria-pressed={t.do_tin_gio === "unknown"}
                  className={cn(O, oChon(t.do_tin_gio === "unknown"), "min-h-11 flex-1 px-3 text-sm")}>Không biết giờ</button>
                <button type="button" onClick={() => setMoPhut((v) => !v)} aria-expanded={moPhut} className={cn(O, oChon(moPhut), "min-h-11 flex-1 px-3 text-sm")}>Biết cả phút</button>
              </div>
              {moPhut && <GioPhut dau={t.do_tin_gio === "exact" ? t.gio ?? "" : ""} onXong={(v) => traLoi({ gio: v, do_tin_gio: "exact" })} />}
            </div>
          )}

          {!hoi && buoc === "noi" && (
            <div className="space-y-3">
              {goNoi
                ? <ONoiSinh id="buoc" lopO="h-12" nhan="Gõ tỉnh, thành phố hoặc nước ngoài" tinh={t.noi_sinh} ngoai={t.mui_gio} tenDau={noi?.ten}
                    doi={(ti, ng) => { if (ti && (ti !== NUOC_NGOAI || ng)) { if (ng.includes("/")) { setNoi(null); traLoi({ noi_sinh: ti, mui_gio: ng }, null); } } else setT((x) => ({ ...x, noi_sinh: ti, mui_gio: ng })); }}
                    onNoi={(n) => { if (n && n.ma !== noi?.ma) chonNoi(n); }} />
                : <GoNoiSinh hayChon={goiY} dangChon={t.noi_sinh} onChon={chonNoi} onMoGo={moGo}
                    onKhongThay={() => { flushSync(() => setGoNoi(true)); khoi.current?.querySelector<HTMLInputElement>("#buoc-noi-sinh")?.focus(); }} />}
            </div>
          )}

          {!hoi && (buoc === "ten" || buoc === "xong") && (
            <form noValidate className="space-y-3" onSubmit={(e) => { e.preventDefault(); void gui(); }}>
              {buoc === "ten" && (
                <>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Bạn đã chọn, chạm để sửa">
                    {cac.slice(0, -1).map((b, j) => (
                      <li key={b}><button type="button" aria-label={`Sửa: ${tomTat[b]}`} onClick={() => toi(j)} className="min-h-9 rounded-full border border-line bg-bg/60 px-3 text-sm text-fg">{tomTat[b]}</button></li>
                    ))}
                  </ul>
                  <div className="space-y-1.5">
                    <Label htmlFor="buoc-ho-ten">{c("ho_so.ho_ten")}</Label>
                    <Input id="buoc-ho-ten" name="ho-ten" autoComplete="name" autoCapitalize="words" enterKeyHint="go" value={t.ten} maxLength={80} placeholder={c("ho_so.ho_ten_vi_du")}
                      onChange={(e) => setT({ ...t, ten: e.target.value })} />
                  </div>
                </>
              )}
              {!coDongY && (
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
              <Button type="submit" size="lg" className="w-full" disabled={dang}>{coDongY ? nutGui : c("ho_so.nut_dong_y")} <ArrowRight aria-hidden /></Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-fg-faint"><Lock className="size-3.5" aria-hidden />{g("hs.luu_may")}</p>
            </form>
          )}
        </div>
      </div>

      {loi && <p role="alert" className="mt-3 rounded-xl bg-cinnabar/10 px-4 py-3 text-sm text-cinnabar">{loi}</p>}
      <button type="button" data-testid="nhap-sang-form" className="mx-auto mt-3 block min-h-9 text-xs text-fg-muted underline underline-offset-2"
        onClick={() => {
          ghi("chart_interacted", { mo_dun: moDun, kind: "nhap_sang_form", muc: buoc, bien_the: bienThe });
          onFormDayDu({
            ho_ten: t.ten, ngay: t.ngay, thang: t.thang, nam: t.nam, gioi_tinh: t.gioi_tinh, gio: t.gio, do_tin_gio: t.do_tin_gio,
            noi_sinh: t.noi_sinh || undefined, mui_gio: t.mui_gio || undefined, lich_nhap: t.lich,
          });
        }}>Nhập bằng form đầy đủ</button>
    </div>
  );
}

/** Dải năm: mỗi trang 20 năm, vuốt ngang; hàng khoảng năm ở trên để nhảy xa. */
function DaiNam({ t, onChon }: { t: TraLoi; onChon: (nam: number) => void }) {
  const dai = useRef<HTMLDivElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const [dang, setDang] = useState(() => TRANG_NAM.indexOf(t.nam ? t.nam - (t.nam % 20) : MO_DAU));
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
    <div data-cuon-ngang>
      <div ref={hang} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2" style={{ scrollbarWidth: "none" }}>
        {TRANG_NAM.map((tn, k) => (
          <button key={tn} type="button" aria-label={`Năm ${tn} đến ${tn + 19}`} aria-current={k === dang ? "true" : undefined} onClick={() => toi(k, true)}
            className={cn("min-h-9 shrink-0 rounded-full border px-3 text-sm tabular-nums", k === dang ? "border-gold bg-gold/15 font-semibold text-fg" : "border-line text-fg-muted")}>{tn}–{String(tn + 19).slice(2)}</button>
        ))}
      </div>
      <div ref={dai} data-testid="dai-nam" onScroll={cuon} className="flex gap-3 overflow-x-auto" style={{ scrollbarWidth: "none", overscrollBehaviorX: "contain", scrollSnapType: "x mandatory" }}>
        {TRANG_NAM.map((tn) => (
          <div key={tn} className="grid shrink-0 snap-start grid-cols-5 content-start gap-1.5" style={{ width: "92%" }}>
            {Array.from({ length: 20 }, (_, k) => tn + k).filter((y) => y <= NAM_NAY).map((y) => (
              <button key={y} type="button" aria-label={`Năm ${y}`} aria-pressed={t.nam === y} disabled={!ngayDuoc(t.lich, t.ngay ?? 1, t.thang ?? 1, y)} onClick={() => onChon(y)}
                className={cn(O, oChon(t.nam === y), "h-12 text-base tabular-nums")}>{y}</button>
            ))}
          </div>
        ))}
        <span className="shrink-0" style={{ width: "8%" }} aria-hidden />
      </div>
    </div>
  );
}

function GioPhut({ dau, onXong }: { dau: string; onXong: (v: string) => void }) {
  const [v, setV] = useState(dau);
  return (
    <div className="flex items-end gap-2">
      <div className="flex-1 space-y-1.5"><Label htmlFor="buoc-gio">Giờ và phút trên giấy khai sinh</Label>
        <Input id="buoc-gio" type="time" value={v} onChange={(e) => setV(e.target.value)} /></div>
      <Button type="button" disabled={!v} onClick={() => onXong(v)}>Xong</Button>
    </div>
  );
}
