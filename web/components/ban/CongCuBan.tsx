"use client";
// UI-5 — công cụ Tử vi / Bát tự của bản dùng kho lời riêng: khối mời + form (cùng bố cục MoiLapLaSo của bản Việt / Anh) → kết quả.
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock, MessageCircleQuestion, RotateCcw } from "lucide-react";
import Lien from "@/components/khung/Lien";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { FormBan } from "@/components/ban/FormBan";
import { KetQuaBatTu, type KqBatTu } from "@/components/ban/KetQuaBatTu";
import { KetQuaTuVi, type KqTuVi } from "@/components/ban/KetQuaTuVi";
import { MinhHoaBatTu, MinhHoaTuVi } from "@/components/huyen-hoc/MinhHoaMoi";
import { NgonNguProvider, useNgonNgu } from "@/components/khung/NgonNgu";
import type { BanGoc, BanPhu, ChuCongCu, ChuForm, ChuKetQua, NoiSinh } from "@/lib/ban/kieu";
import { goiBan, layCho, type VaoSinh } from "@/lib/ban/cho";
import { dinhNgay } from "@/lib/dinh-dang";
import { batDauDoc } from "@/lib/do-luong";

type Cc = Pick<ChuCongCu, "mon" | "duong" | "ten" | "moi" | "nut">;
type P = { cc: Cc; form: ChuForm; chu: ChuKetQua; goc: BanGoc; noiSinh: NoiSinh[]; phu: BanPhu["phu"] };

export function CongCuBan(p: P) {
  const { ngonNgu, ma, ban } = useNgonNgu();
  const them = useMemo(() => ban && { ...ban, phu: { ...ban.phu, ...p.phu } }, [ban, p.phu]);
  return <NgonNguProvider ngonNgu={ngonNgu} ma={ma} ban={them}><Trong {...p} /></NgonNguProvider>;
}

function Trong({ cc, form, chu, goc, noiSinh }: P) {
  const { ma } = useNgonNgu();
  const [ra, setRa] = useState<{ vao: VaoSinh; kq: KqBatTu | KqTuVi; lan: number } | null>(null);
  const [dang, setDang] = useState(false);
  const dau = useRef<HTMLDivElement>(null);
  const chay = useRef(async (vao: VaoSinh): Promise<string | null> => {
    const r = await goiBan<KqBatTu | KqTuVi>(goc.ma, cc.mon, vao, form.loiChung);
    if ("loi" in r) return r.loi;
    batDauDoc(cc.mon === "tu-vi" ? "tuvi" : "battu", { nguon: goc.ma });
    setRa((c) => ({ vao, kq: r.kq, lan: (c?.lan ?? 0) + 1 }));
    return null;
  });
  // Dữ kiện vừa gõ ở trang chủ (bộ nhớ của trang, không lưu) → tự lập lá số.
  useEffect(() => {
    const v = layCho(cc.mon);
    if (!v) return;
    setDang(true);
    void chay.current(v).finally(() => setDang(false));
  }, [cc.mon]);
  const lan = ra?.lan;
  useEffect(() => { if (lan) dau.current?.scrollIntoView({ block: "start" }); }, [lan]);
  const m = cc.moi;
  if (ra) return (
    <div ref={dau} className="scroll-mt-28 space-y-4">
      <button type="button" onClick={() => setRa(null)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm text-fg-muted hover:border-gold/60 hover:text-fg"><RotateCcw className="size-4" aria-hidden />{chu.doiNgay}</button>
      <span className="ml-3 text-sm text-fg-muted" data-testid="sinh-da-nhap">{dinhNgay(ra.vao.ngay_sinh, ma, "ngan")} {ra.vao.gio_sinh} · {ra.vao.gioi_tinh === "nu" ? form.nu : form.nam_} · {noiSinh.find((n) => n.ma === ra.vao.noi_sinh)?.ten}</span>
      {cc.mon === "tu-vi" ? <KetQuaTuVi key={ra.lan} kq={ra.kq as KqTuVi} vao={ra.vao} chu={chu} goc={goc} duong={cc.duong} /> : <KetQuaBatTu key={ra.lan} kq={ra.kq as KqBatTu} vao={ra.vao} chu={chu} goc={goc} />}
    </div>
  );
  return (
    <section aria-label={cc.ten} data-testid="moi-ban" aria-busy={dang || undefined}
      className="relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-5 shadow-[0_0_60px_-24px_rgb(var(--gold)/0.55)] sm:p-8">
      <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gold/10 blur-3xl" aria-hidden />
      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <div className="lg:col-start-1">
          <p className="eyebrow text-gold">{m.nhanTren}</p>
          <h2 className="mt-2 text-2xl leading-snug sm:text-3xl"><ChuNhan chu={m.tieuDe} /></h2>
          <p className="mt-2 max-w-xl leading-relaxed text-fg-muted">{m.cauPhu}</p>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="rounded-2xl border border-line/70 bg-bg/70 p-4 shadow-card sm:p-5">
            {dang ? <p role="status" className="grid min-h-64 place-items-center text-fg-muted">{form.dangTinh}</p>
              : <FormBan chu={form} noiSinh={noiSinh} rieng={`${goc.goc}/privacy`} nut={cc.nut} khiGui={(v) => chay.current(v)} />}
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-fg-faint"><Clock className="mt-0.5 size-3.5 shrink-0" aria-hidden />{m.tranAn}</p>
          </div>
        </div>
        <div className="space-y-5 lg:col-start-1 lg:row-start-2">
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
