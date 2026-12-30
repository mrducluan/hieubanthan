// UI-5 — bốn loại trang của bản dùng kho lời riêng (máy chủ): trang chủ, công cụ, cụm kiến thức, một mục kiến thức. Bố cục theo bản Việt / Anh;
// chữ giao diện ở lib/ban/<bản>.ts, lời ở engine (kb/data/ban_gon). Metadata + JSON-LD do từng trang khai.
import { ArrowRight, BookOpen, CalendarDays, CalendarRange, Compass, ListChecks, Sparkles, Sun, Zap } from "lucide-react";
import Lien from "@/components/khung/Lien";
import { ChuNhan } from "@/components/cms/ChuNhan";
import { TieuDeMuc } from "@/components/khung/TieuDe";
import { HinhBauTroi, HinhMang, type KieuMang } from "@/components/minh-hoa/TrangTri";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { CacBuoc, DauTrang, DuongDanBan, GioiThieuBan, HoiDapBan, LuoiMuc, type Cap, type MucKho } from "@/components/ban/Chung";
import { CongCuBan } from "@/components/ban/CongCuBan";
import { NutTrangBan } from "@/components/chia-se/NutTrangBan";
import { FormTrangChu } from "@/components/ban/FormTrangChu";
import { PhuThem } from "@/components/ban/PhuThem";
import { SoSanhBan } from "@/components/ban/SoSanhBan";
import type { NamChon } from "@/components/ban/BaiThat";
import type { BanGoc, ChuCongCu, HoiDap, TuDien } from "@/lib/ban/kieu";

type MucLuc = { cum: Record<string, MucKho[]> };
const NUT = "btn-primary-v2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold";

export function TrangChuBan({ td, goc, ml }: { td: TuDien; goc: BanGoc; ml: MucLuc }) {
  const t = td.trangChu;
  return (
    <div className="space-y-14 md:space-y-20">
      <section className="relative grid items-center gap-8 rounded-3xl sm:p-6 md:pt-6 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-10 lg:p-8 xl:grid-cols-[minmax(0,33rem)_minmax(0,1fr)] xl:gap-14" data-testid="hero">
        <div className="star-field-hero" aria-hidden />
        <div className="relative z-10">
          <p className="eyebrow flex items-center gap-2 !text-fg-muted"><Sparkles className="size-3.5 shrink-0 text-gold" aria-hidden /> {t.nhanTren}</p>
          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl"><ChuNhan chu={t.h1} lopNhan="text-gradient-gold box-decoration-clone py-[0.18em]" /></h1>
          <div className="mt-4 flex items-start gap-3" data-testid="diem-mu-luot">
            <span className="mt-0.5 shrink-0 rounded-full border border-cinnabar/40 bg-cinnabar/10 px-2.5 py-0.5 text-xs font-semibold text-cinnabar">{t.quenNhan}</span>
            <ul className="diem-mu-luot relative flex-1">{Array.from({ length: 9 }, (_, i) => t.quen[i % t.quen.length]!).map((c, i) => <li key={i} aria-hidden={i >= t.quen.length || undefined} className="leading-snug text-fg" style={{ animationDelay: `${i * 3}s` }}>{c}</li>)}</ul>
          </div>
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg"><ChuNhan chu={t.loiDan} /></p>
          <div className="mt-5 rounded-2xl border border-line/70 bg-bg/70 p-4 shadow-card sm:p-5">
            <p className="mb-3 font-serif text-xl">{t.tieuDeForm}</p>
            <FormTrangChu chu={td.form} rieng={`${goc.goc}/privacy`} mon={td.congCu.map((c) => ({ mon: c.mon, ten: c.ten, nut: c.nut, duong: c.duong }))} />
          </div>
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="pointer-events-none absolute inset-[8%] rounded-full bg-jade/12 blur-3xl" aria-hidden />
          <HinhBauTroi nhan={t.altHinh} chu={[...t.vong[0]]} buoc={t.vong[1]} className="relative mx-auto max-w-[19rem] sm:max-w-[24rem] lg:max-w-[34rem] lg:scale-[1.04] xl:scale-[1.15]" />
          <ul className="relative mt-3 flex flex-wrap justify-center gap-2 text-sm text-fg-muted xl:mt-6">{([[Zap, "text-jade"], [ListChecks, "text-gold"]] as const).map(([I, mau], i) => <li key={mau} className="inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-surface/50 px-3 py-1 backdrop-blur"><I className={`size-3.5 ${mau}`} aria-hidden />{t.chip[i]}</li>)}</ul>
        </div>
      </section>
      <section aria-labelledby="vi-sao"><TieuDeMuc id="vi-sao" nho={t.soSanh.nho} lon={t.soSanh.lon} mo_ta={t.soSanh.moTa} /><SoSanhBan s={t.soSanh} /></section>
      <section aria-labelledby="cac-mon"><TieuDeMuc id="cac-mon" nho={t.mon.nho} lon={t.mon.lon} mo_ta={t.mon.moTa} />
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">{t.mon.the.map((m) => (
          <Lien key={m.href} href={m.href} hrefLang={m.en ? "en" : undefined} className="glass group flex flex-col rounded-3xl p-4 hover:border-jade/55 sm:p-5">
            {m.kieu === "lich" || m.kieu === "nam" ? <span className="grid h-14 place-items-center self-start sm:h-16">{m.kieu === "nam" ? <CalendarRange className="size-11 text-gold sm:size-12" strokeWidth={1.3} aria-hidden /> : <CalendarDays className="size-11 text-gold sm:size-12" strokeWidth={1.3} aria-hidden />}</span>
              : <HinhMang kieu={m.kieu as KieuMang} className="h-14 origin-left self-start transition-transform duration-300 group-hover:scale-105 sm:h-16" />}
            <p className="mt-3 font-serif text-lg sm:mt-4 sm:text-xl">{m.ten}{m.en && <span className="ml-1.5 whitespace-nowrap rounded-full border border-line px-1.5 py-px align-middle font-sans text-[0.7rem] text-fg-muted">{t.mon.nhanEn}</span>}</p>
            <p className="mt-1 text-sm text-fg-muted">{m.mo}</p>
            <span className="mt-auto block pt-4"><ArrowRight className="size-4 text-fg-faint transition-transform group-hover:translate-x-1 group-hover:text-jade" aria-hidden /></span>
          </Lien>))}</div>
      </section>
      <section aria-labelledby="cum"><TieuDeMuc id="cum" nho={t.cum.nho} lon={t.cum.lon} mo_ta={t.cum.moTa} />
        <ul className="grid gap-3.5 md:grid-cols-2">{Object.entries(goc.cum).map(([k, c]) => (
          <li key={k}><Lien href={c.duong} className="glass group flex h-full items-start gap-3 rounded-3xl p-4 hover:border-jade/55 sm:p-5"><BookOpen className="mt-1 size-5 shrink-0 text-jade" aria-hidden />
            <span className="min-w-0 flex-1"><span className="block font-serif text-lg">{c.ten}<span className="ml-2 font-sans text-sm text-fg-faint">{ml.cum[k]!.length}</span></span><span className="mt-1 block text-sm text-fg-muted">{c.dan}</span></span>
            <ArrowRight className="mt-1 size-4 shrink-0 text-fg-faint transition-transform group-hover:translate-x-1 group-hover:text-jade" aria-hidden /></Lien></li>))}</ul>
      </section>
      <div className="grid gap-10 lg:grid-cols-2"><section><TieuDeMuc nho={t.cachLam.nho} lon={t.cachLam.lon} /><CacBuoc ds={t.cachLam.buoc} /></section><HoiDapBan ds={t.hoi} nho={t.hoiNho} lon={t.hoiLon} /></div>
      <section className="glass flex items-start gap-4 rounded-2xl p-5 sm:items-center sm:p-6"><Sun className="size-7 shrink-0 text-gold" aria-hidden /><p className="text-sm text-fg-muted"><b className="text-fg">{t.rieng[0]}</b> {t.rieng[1]}</p></section>
    </div>
  );
}

export function TrangCongCuBan({ td, goc, cc, ml, nam }: { td: TuDien; goc: BanGoc; cc: ChuCongCu; ml: MucLuc; /** Vận năm tới: các năm chọn được (engine). */ nam?: NamChon }) {
  const laTv = cc.mon === "tu-vi", tg = cc.mon === "thoi-gian";
  return (
    <div className="space-y-12 md:space-y-20">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: cc.ten, duong: cc.duong }]} />
        <DauTrang Icon={tg ? CalendarRange : laTv ? Compass : Sparkles} nhan={cc.nhanTren} h1={cc.h1} loiDan={cc.loiDan} traLoi={cc.traLoi} nhanTraLoi={td.trang.traLoi} nhanChiaSe={td.trang.chiaSe} nhan_the={td.trang.nhanThe} hinh={cc.mon === "thoi-gian" ? "bat-tu" : cc.mon} alt={cc.altHinh} />
        <PhuThem phu={td.phuCongCu as Record<string, Record<string, string>>}><CongCuBan cc={{ mon: cc.mon, duong: cc.duong, ten: cc.ten, moi: cc.moi, nut: cc.nut }} form={td.form} doiNgay={td.kq.doiNgay} goc={goc} nam={nam} /></PhuThem>
      </div>
      {cc.cum.map((k) => <section key={k}><TieuDeMuc nho={td.trangChu.cum.nho} lon={goc.cum[k]!.ten} mo_ta={goc.cum[k]!.dan} /><LuoiMuc goc={goc} cum={k} ds={ml.cum[k]!} /></section>)}
      <GioiThieuBan g={cc.gioiThieu} />
      <HoiDapBan ds={cc.hoi} nho={td.trang.hoiDapNho} lon={td.trang.hoiDap} />
    </div>
  );
}

/** Lời mời mở công cụ ở cuối trang kiến thức. */
const MoiMo = ({ td, cc }: { td: TuDien; cc: ChuCongCu }) => (
  <section className="relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-6 text-center sm:p-8">
    <p className="eyebrow text-gold">{td.trang.tiepTheo}</p><p className="mx-auto mt-2 max-w-xl font-serif text-2xl leading-snug"><ChuNhan chu={cc.moi.tieuDe} /></p>
    <p className="mt-5"><Lien href={cc.duong} className={NUT}>{cc.nut}<ArrowRight className="size-4" aria-hidden /></Lien></p>
  </section>
);

export function TrangCumBan({ td, goc, cc, cum, h1, ds }: { td: TuDien; goc: BanGoc; cc: ChuCongCu; cum: string; h1: string; ds: MucKho[] }) {
  const c = goc.cum[cum]!;
  return (
    <div className="space-y-12">
      <div>
        <DuongDanBan td={td} goc={goc} cap={[{ ten: cc.ten, duong: cc.duong }, { ten: c.ten, duong: c.duong }]} />
        <DauTrang Icon={BookOpen} nhan={`${cc.ten} · ${c.ten}`} h1={h1} loiDan={c.dan} hinh={cc.mon as KieuMang} alt={cc.altHinh} />
        <LuoiMuc goc={goc} cum={cum} ds={ds} />
      </div>
      <MoiMo td={td} cc={cc} />
    </div>
  );
}

export interface TrangKho {
  slug: string; ten: string; h1: string; tra_loi: string; muc: { h2: string; doan: string[] }[]; hoi_dap: HoiDap[]; sach: { han: string; ten_sach: string; y: string } | null;
  nhac?: string | null; bang?: { ten: string; slug: string; hay: string; luu: string; viec: string }[]; ke: { slug: string; ten: string }[];
}
export function TrangMucBan({ td, goc, cc, cum, t, cumKia, ds, nhac = t.nhac }: { td: TuDien; goc: BanGoc; cc: ChuCongCu; cum: string; t: TrangKho; /** Cụm mà bảng của trang trỏ sang. */ cumKia?: string; ds: MucKho[]; nhac?: string | null }) {
  const c = goc.cum[cum]!, k = td.trang, q = td.kq;
  const cap: Cap = [{ ten: cc.ten, duong: cc.duong }, { ten: c.ten, duong: c.duong }, { ten: t.ten, duong: `${c.duong}/${t.slug}` }];
  const i = ds.findIndex((x) => x.slug === t.slug), gan = [1, 2, 3, 4].map((n) => ds[(i + n) % ds.length]!).filter((x) => x.slug !== t.slug);
  const muc = [...t.muc.map((m) => m.h2), ...(t.bang ? [(cum === "sao" ? k.bangSao : k.bangCung).replace("{x}", t.ten)] : []), k.hoiDap];
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-10">
      <article className="min-w-0 max-w-3xl">
        <DuongDanBan td={td} goc={goc} cap={cap} />
        <p className="eyebrow">{c.ten}</p>
        <h1 className="mt-2 text-3xl leading-snug sm:text-4xl">{t.h1}</h1>
        <div className="mt-6 rounded-2xl border border-jade/40 bg-jade/[0.07] p-5" data-testid="tra-loi-ban"><p className="eyebrow !text-jade-chu">{k.traLoi}</p><p className="mt-1.5 text-lg leading-relaxed">{t.tra_loi}</p><NutTrangBan nhan={k.chiaSe} mon={c.ten} tieuDe={t.h1} traLoi={t.tra_loi} className="mt-4" /></div>
        {t.muc.map((m, n) => (
          <section key={m.h2} id={`muc-${n}`} className="mt-10 scroll-mt-28"><h2 className="border-l-2 border-gold pl-3 text-2xl">{m.h2}</h2>{m.doan.map((d) => <p key={d} className="mt-3 text-[1.05rem] leading-relaxed text-fg-muted">{d}</p>)}
            {n === 1 && <p className="mt-6"><Lien href={cc.duong} className="glass inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-medium text-jade hover:border-jade/55">{k.tiepTheo}<ArrowRight className="size-4" aria-hidden /></Lien></p>}
          </section>))}
        {t.sach && <figure className="mt-10 rounded-2xl border border-gold/35 bg-gold/[0.06] p-5"><blockquote className="break-normal font-serif text-xl leading-relaxed"><ChuHan>{`${td.ngoac[0]}${t.sach.han}${td.ngoac[1]}`}</ChuHan></blockquote><figcaption className="mt-2 text-fg-muted"><b className="text-fg">{t.sach.ten_sach}</b> · {t.sach.y}</figcaption></figure>}
        {t.bang && cumKia && (
          <section id={`muc-${t.muc.length}`} className="mt-10 scroll-mt-28"><h2 className="border-l-2 border-gold pl-3 text-2xl">{muc[t.muc.length]}</h2>
            <ul className="mt-4 space-y-3">{t.bang.map((b) => (
              <li key={b.slug} className="glass rounded-2xl p-4 sm:p-5"><h3 className="text-lg"><Lien className="inline-flex min-h-9 items-center underline-offset-4 hover:underline" href={`${goc.cum[cumKia]!.duong}/${b.slug}`}>{b.ten}</Lien></h3>
                <dl className="mt-1 space-y-1.5 leading-relaxed">{([[q.hay, b.hay, "text-jade"], [q.luu, b.luu, "text-[rgb(var(--chuy-chu))]"], [q.viec, b.viec, "text-gold"]] as const).map(([ten, loi, mau]) => <div key={ten} className="grid grid-cols-[4rem_1fr] gap-2"><dt className={`font-semibold ${mau}`}>{ten}</dt><dd>{loi}</dd></div>)}</dl></li>))}</ul>
          </section>)}
        {nhac && <p className="mt-4 text-sm text-fg-muted">{nhac}</p>}
        <div id={`muc-${muc.length - 1}`} className="mt-12 scroll-mt-28"><HoiDapBan ds={t.hoi_dap} nho={k.hoiDapNho} lon={k.hoiDap} /></div>
        <div className="mt-12"><MoiMo td={td} cc={cc} /></div>
        <section className="mt-12"><TieuDeMuc nho={k.docTiepNho} lon={k.ke} /><LuoiMuc goc={goc} cum={cum} ds={gan} hep /></section>
        <p className="mt-8 border-t border-line/60 pt-4 text-sm text-fg-faint">{k.banBienTap} · {k.mienTru}</p>
      </article>
      <nav aria-label={q.mucLuc} className="hidden lg:block"><div className="sticky top-28"><p className="eyebrow">{q.mucLuc}</p>
        <ol className="mt-2 space-y-0.5 border-l border-line">{muc.map((m, n) => <li key={m}><a href={`#muc-${n}`} className="block border-l-2 border-transparent py-1.5 pl-3 text-sm leading-snug text-fg-muted hover:border-gold hover:text-fg">{m}</a></li>)}</ol></div></nav>
    </div>
  );
}
