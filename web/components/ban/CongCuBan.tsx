"use client";
// UI-5 — công cụ Tử vi / Bát tự của bản dùng kho lời riêng: khối mời + form (cùng bố cục MoiLapLaSo của bản Việt / Anh) → kết quả.
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Check, Clock, MessageCircleQuestion, RotateCcw } from "lucide-react";
import Lien from "@/components/khung/Lien";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { FormBan } from "@/components/ban/FormBan";
import { MinhHoaBatTu, MinhHoaTuVi } from "@/components/huyen-hoc/MinhHoaMoi";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import type { LopPhu, NamChon } from "@/components/ban/BaiThat";
import type { BanGoc, ChuCongCu, ChuForm, MaMon } from "@/lib/ban/kieu";
import { TAI_PHU } from "@/lib/ban/tai-phu";
import { layCho, type VaoSinh } from "@/lib/ban/cho";
import { dinhNgay } from "@/lib/dinh-dang";
import { datHoSoTam } from "@/lib/hoso";

type Cc = Pick<ChuCongCu, "mon" | "duong" | "ten" | "moi" | "nut">;
type P = { cc: Cc; form: ChuForm; doiNgay: string; goc: BanGoc; nam?: NamChon };
const napBai = () => import("@/components/ban/BaiThat");

export function CongCuBan({ cc, form, doiNgay, goc, nam }: P) {
  const { ma } = useNgonNgu();
  const [ra, setRa] = useState<{ vao: VaoSinh; phu: LopPhu; Bai: ComponentType<{ mon: MaMon; phu: LopPhu; nam?: NamChon }>; lan: number } | null>(null);
  const [dang, setDang] = useState(false);
  const dau = useRef<HTMLDivElement>(null);
  const chay = useRef(async (vao: VaoSinh): Promise<string | null> => {
    try {
      const { default: Bai } = await napBai();
      const { default: phu } = await TAI_PHU[goc.ma]!();
      const [nam, thang, ngay] = vao.ngay_sinh.split("-").map(Number);
      // Hồ sơ CHỈ trong bộ nhớ của trang (không ghi xuống máy): mọi khối của trang thật đọc như hồ sơ thường.
      datHoSoTam({ ho_ten: "-", ngay: ngay!, thang: thang!, nam: nam!, gio: vao.gio_sinh, gioi_tinh: vao.gioi_tinh, noi_sinh: vao.noi_sinh, ...(vao.mui_gio ? { mui_gio: vao.mui_gio } : {}), lich_am: form.lichAm, ...(vao.khong_ro_gio ? { do_tin_gio: "unknown" as const } : {}),
        ...(vao.gio === "noi_sinh" ? { chinh_kinh_do: true } : {}) });
      setRa((c) => ({ vao, phu, Bai, lan: (c?.lan ?? 0) + 1 }));
      return null;
    } catch { return form.loiChung; }
  });
  // Dữ kiện vừa gõ ở trang chủ (bộ nhớ của trang, không lưu) → tự lập lá số.
  useEffect(() => {
    const v = layCho(cc.mon);
    if (!v) return;
    setDang(true);
    void chay.current(v).finally(() => setDang(false));
  }, [cc.mon]);
  useEffect(() => () => datHoSoTam(null), []);          // rời trang là quên ngày sinh
  const lan = ra?.lan;
  useEffect(() => { if (lan) dau.current?.scrollIntoView({ block: "start" }); }, [lan]);
  const m = cc.moi;
  if (ra) return (
    <div ref={dau} className="scroll-mt-28 space-y-4">
      <button type="button" onClick={() => { datHoSoTam(null); setRa(null); }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-fg-muted hover:border-gold/60 hover:text-fg"><RotateCcw className="size-4" aria-hidden />{doiNgay}</button>
      <span className="ml-3 text-sm text-fg-muted" data-testid="sinh-da-nhap">{dinhNgay(ra.vao.ngay_sinh, ma, "ngan")} {ra.vao.khong_ro_gio ? form.khongRoGio : ra.vao.gio_sinh} · {ra.vao.gioi_tinh === "nu" ? form.nu : form.nam_} · {ra.vao.ten_noi}</span>
      <ra.Bai key={ra.lan} mon={cc.mon} phu={ra.phu} nam={nam} />
    </div>
  );
  return (
    <section aria-label={cc.ten} data-testid="moi-ban" aria-busy={dang || undefined}
      className="relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-5 shadow-[0_0_60px_-24px_rgb(var(--gold)/0.55)] sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/10 blur-3xl" aria-hidden />
      <div className="relative grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <div className="nb-loi lg:col-start-1">
          <p className="eyebrow text-gold">{m.nhanTren}</p>
          <h2 className="mt-2 text-2xl leading-snug sm:text-3xl"><ChuNhan chu={m.tieuDe} /></h2>
          <p className="mt-2 max-w-xl leading-relaxed text-fg-muted">{m.cauPhu}</p>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="nb-khung rounded-2xl border border-line/70 bg-bg/70 p-4 shadow-card sm:p-5">
            {dang ? <p role="status" className="grid min-h-64 place-items-center text-fg-muted">{form.dangTinh}</p>
              : <FormBan chu={form} rieng={`${goc.goc}/privacy`} nut={cc.nut} khiGui={(v) => chay.current(v)} />}
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-fg-faint"><Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />{m.tranAn}</p>
          </div>
        </div>
        <div className="nb-kem space-y-5 lg:col-start-1 lg:row-start-2">
          <div>
            <p className="text-sm font-semibold">{m.nhanTieuDe}</p>
            <ul className="mt-2 space-y-2">{m.nhan.map((t) => <li key={t} className="flex items-start gap-2 text-[0.95rem] text-fg-muted"><Check className="mt-1 size-4 shrink-0 text-gold" aria-hidden /><span><ChuNhan chu={t} lopNhan="text-fg" /></span></li>)}</ul>
          </div>
          <figure className="hidden sm:block">{cc.mon === "tu-vi" ? <MinhHoaTuVi /> : <MinhHoaBatTu />}<figcaption className="mt-1.5 text-xs text-fg-faint">{m.minhHoa}</figcaption></figure>
          <p className="flex items-start gap-1.5 text-sm text-fg-faint"><MessageCircleQuestion className="mt-0.5 size-4 shrink-0" aria-hidden /><span>{m.docTruoc[0]} <Lien href={m.docTruoc[2]} className="text-gold underline underline-offset-2">{m.docTruoc[1]}</Lien></span></p>
        </div>
      </div>
    </section>
  );
}
