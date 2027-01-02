"use client";
// UI-5 — ô nhập ngày giờ sinh của bản dùng kho lời riêng (/zh-hant, /zh-hans, /ko). Không lưu gì trên máy, không gửi ngày sinh vào đo lường.
import { useEffect, useId, useState, type ComponentType, type FormEvent } from "react";
import Lien from "@/components/khung/Lien";
import { PhuThem } from "@/components/ban/PhuThem";
import { ONoiSinh } from "@/components/hoso/ONoiSinh";
import { GIO_DAI_DIEN_KHONG_BIET, NUOC_NGOAI } from "@/lib/hoso";
import type { ChuForm, MaMon } from "@/lib/ban/kieu";
import type { VaoSinh } from "@/lib/ban/cho";
import { postJson } from "@/lib/goi-api";
import { nhomNhap } from "@/lib/thu-nghiem-nhap";
import { cn } from "@/lib/utils";

const O = "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base";
const so = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const KHONG_RO = "?";
const hai = (n: number | string) => String(n).padStart(2, "0");
const x = (s: string, n: number) => s.replace("{x}", String(n));

export interface VaoForm { y: string; m: string; d: string; h: string; p: string; gt: string; tinh: string; ngoai: string; tenNoi: string; lich: "duong" | "am" | "nhuan"; mon?: MaMon }
export interface PropForm {
  chu: ChuForm; /** Trang nói về dữ liệu. */ rieng: string; nut: string;
  /** Trang chủ: chọn xem môn nào trước (nút gửi đổi theo). */ mon?: { mon: MaMon; ten: string; nut: string }[];
  /** Trả câu báo lỗi, hoặc null khi xong. */ khiGui: (v: VaoSinh, mon?: MaMon) => Promise<string | null>;
}

/** Điện thoại: mỗi màn một câu như bản Việt (tải riêng, máy tính không phải tải); máy tính: form một trang. */
export function FormBan(p: PropForm) {
  const [Buoc, setBuoc] = useState<ComponentType<PropForm & { onForm: (v: Partial<VaoForm>) => void }> | null>(null);
  const [cho, setCho] = useState(true);
  const [dien, setDien] = useState<Partial<VaoForm> | null>(null);
  useEffect(() => {
    if (nhomNhap() !== "buoc") { setCho(false); return; }
    let huy = false;
    import("@/components/ban/FormBanBuoc").then((m) => { if (!huy) setBuoc(() => m.FormBanBuoc); }, () => {}).finally(() => { if (!huy) setCho(false); });
    return () => { huy = true; };
  }, []);
  if (Buoc && !dien) return <Buoc {...p} onForm={setDien} />;
  return (
    <div className={cho ? "nb-cho" : undefined}>
      {/* Chờ mã của màn từng câu: giữ chỗ, không loé form dài (data-nhap gắn từ <head>, chỉ ở điện thoại). */}
      {cho && <style>{"[data-nhap=buoc] .nb-cho{visibility:hidden;height:22rem;overflow:hidden}"}</style>}
      <FormDay {...p} dien={dien} />
    </div>
  );
}

function FormDay({ chu, rieng, nut, mon = [], khiGui, dien }: PropForm & { dien: Partial<VaoForm> | null }) {
  const id = useId();
  const [v, setV] = useState({ y: "", m: "", d: "", h: "", p: "0", gt: "", tinh: NUOC_NGOAI, ngoai: chu.noiDau.ma, tenNoi: chu.noiDau.ten, chinh: true, lich: "duong" as "duong" | "am" | "nhuan", mon: mon[0]?.mon, ...dien });
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const dat = (o: Partial<typeof v>) => setV((c) => ({ ...c, ...o }));

  async function gui(e: FormEvent) {
    e.preventDefault();
    let [y, m, d] = [Number(v.y), Number(v.m), Number(v.d)];
    const that = new Date(Date.UTC(y, m - 1, d)), am = v.lich !== "duong";
    if (!y || y < 1920 || !m || !d || (am ? d > 30 : that.getUTCMonth() !== m - 1 || that.getUTCDate() !== d)) return setLoi(chu.loiNgay);
    if (v.h === "" || !v.gt) return setLoi(chu.loiThieu);
    if (!v.tinh || (v.tinh === NUOC_NGOAI && !v.ngoai)) return setLoi(chu.loiNoi);
    setDang(true); setLoi(null);
    if (am) {                         // ngày âm: máy tính đổi sang dương, web không tự đổi
      const k = await postJson<{ duong: { ngay: number; thang: number; nam: number } }>("/api/lich/doi", { chieu: "am_sang_duong", ngay: d, thang: m, nam: y, nhuan: v.lich === "nhuan", lich: chu.lichAm })
        .then((r) => r.duong, () => null);
      if (!k) { setDang(false); return setLoi(chu.lich.loi); }
      ({ nam: y, thang: m, ngay: d } = k);
    }
    setLoi(await khiGui({ ngay_sinh: `${y}-${hai(m)}-${hai(d)}`, ...(v.h === KHONG_RO ? { gio_sinh: GIO_DAI_DIEN_KHONG_BIET, khong_ro_gio: true as const } : { gio_sinh: `${hai(v.h)}:${hai(v.p)}` }), gioi_tinh: v.gt as "nam" | "nu", noi_sinh: v.tinh, ...(v.ngoai ? { mui_gio: v.ngoai } : {}), ten_noi: v.tenNoi, ...(chu.chinhGio && v.h !== KHONG_RO ? { gio: v.chinh ? "noi_sinh" : "dong_ho" } as const : {}) }, v.mon));
    setDang(false);
  }
  const nhan = "mb-1 block text-sm font-medium";
  return (
    <form onSubmit={gui} data-testid="form-ban" noValidate>
      <div className="grid gap-3.5">
        {mon.length > 1 && (
          <fieldset><legend className={nhan}>{chu.mon}</legend>
            <div className="grid grid-cols-2 gap-2">{mon.map((k) => (
              <label key={k.mon} className={cn("flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-sm", v.mon === k.mon ? "border-gold bg-gold/15 font-semibold" : "border-line bg-surface")}>
                <input type="radio" name={`${id}-mon`} value={k.mon} checked={v.mon === k.mon} onChange={() => dat({ mon: k.mon })} className="sr-only" />{k.ten}</label>))}</div>
          </fieldset>
        )}
        <fieldset><legend className={nhan}>{chu.ngay}</legend>
          <div className="mb-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={chu.lich.nhan}>{([["duong", chu.lich.duong], ["am", chu.lich.am], ["nhuan", chu.lich.nhuan]] as const).map(([k, t]) => (
            <label key={k} className={cn("flex min-h-10 cursor-pointer items-center justify-center rounded-xl border px-1 text-center text-sm", v.lich === k ? "border-jade bg-jade/10 font-semibold" : "border-line bg-surface")}>
              <input type="radio" name={`${id}-lich`} value={k} checked={v.lich === k} onChange={() => dat({ lich: k })} className="sr-only" />{t}</label>))}</div>
          <div className="grid grid-cols-3 gap-2">
            <input aria-label={chu.nam} inputMode="numeric" maxLength={4} placeholder={chu.namGoiY} className={O} value={v.y} onChange={(e) => dat({ y: e.target.value.replace(/\D/g, "") })} />
            <select aria-label={chu.thang} className={O} value={v.m} onChange={(e) => dat({ m: e.target.value })}><option value="">{chu.thang}</option>{so(1, 12).map((n) => <option key={n} value={n}>{x(chu.thangX, n)}</option>)}</select>
            <select aria-label={chu.ngayO} className={O} value={v.d} onChange={(e) => dat({ d: e.target.value })}><option value="">{chu.ngayO}</option>{so(1, 31).map((n) => <option key={n} value={n}>{x(chu.ngayX, n)}</option>)}</select>
          </div>
        </fieldset>
        <fieldset><legend className={nhan}>{chu.gio}</legend>
          <div className="grid grid-cols-2 gap-2">
            <select aria-label={chu.gioO} className={O} value={v.h} onChange={(e) => dat({ h: e.target.value })}><option value="">{chu.gioO}</option><option value={KHONG_RO}>{chu.khongRoGio}</option>{chu.gioDs.map((t, n) => <option key={t} value={n}>{t}</option>)}</select>
            <select aria-label={chu.phut} className={cn(O, "disabled:opacity-50")} disabled={v.h === KHONG_RO} value={v.p} onChange={(e) => dat({ p: e.target.value })}>{so(0, 59).map((n) => <option key={n} value={n}>{x(chu.phutX, n)}</option>)}</select>
          </div>
          {v.h === KHONG_RO && <p className="mt-2 text-sm leading-relaxed text-fg-muted" data-testid="khong-ro-gio">{chu.khongRoGioGhi}</p>}
        </fieldset>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <fieldset><legend className={nhan}>{chu.gioiTinh}</legend>
            <div className="grid grid-cols-2 gap-2">{([["nu", chu.nu], ["nam", chu.nam_]] as const).map(([k, t]) => (
              <label key={k} className={cn("flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-surface", v.gt === k ? "border-jade font-semibold" : "border-line")}>
                <input type="radio" name={`${id}-gt`} value={k} checked={v.gt === k} onChange={() => dat({ gt: k })} className="accent-[rgb(var(--jade))]" />{t}</label>))}</div>
          </fieldset>
          <PhuThem phu={chu.phuNoi}><ONoiSinh id="ban" oId={`${id}-noi`} nhan={chu.noi} tinh={v.tinh} ngoai={v.ngoai} tenDau={v.tenNoi} lopNhan="block text-sm font-medium"
            doi={(tinh, ngoai) => dat({ tinh, ngoai, tenNoi: ngoai.split("/").pop()!.replace(/_/g, " ") })} onNoi={(n) => n && dat({ tenNoi: n.ten })} /></PhuThem>
        </div>
        {chu.chinhGio && v.h !== KHONG_RO && <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={v.chinh} onChange={(e) => dat({ chinh: e.target.checked })} className="size-5 shrink-0 accent-[rgb(var(--jade))]" />{chu.chinhGio}</label>}
      </div>
      {loi && <p role="alert" className="mt-3 text-cinnabar">{loi}</p>}
      <button type="submit" disabled={dang} className="btn-primary-v2 mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-base font-semibold">{dang ? chu.dangTinh : mon.find((k) => k.mon === v.mon)?.nut ?? nut}</button>
      <p className="mt-3 text-xs leading-relaxed text-fg-muted">{chu.dongY} <Lien href={rieng} className="underline underline-offset-2">{chu.riengTu}</Lien></p>
    </form>
  );
}
