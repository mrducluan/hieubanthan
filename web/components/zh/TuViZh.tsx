"use client";
// ZH-1 — công cụ Tử vi bản gọn: mệnh bàn 12 cung + lời từng cung. Chỉ vẽ dữ kiện engine trả.
import { useEffect, useRef, useState } from "react";
import Lien from "@/components/khung/Lien";
import { duongMuc } from "@/lib/zh/goc";
import { FormSinh, type NoiSinhZh } from "@/components/zh/FormSinh";
import { MocDocXongZh } from "@/components/zh/MocDocXongZh";
import css from "@/components/zh/zh.module.css";

interface Sao { ten: string; slug: string; sang: string | null; hoa: string | null; hay?: string; luu?: string; viec?: string }
interface Cung { ma: string; ten: string; slug: string; can_chi: string; chi: string; la_menh: boolean; la_than: boolean; noi: string; an: boolean; muon: string | null; nhac: string | null; sao: Sao[]; phu_tinh: { ten: string; hoa: string | null }[]; hoa: { tieu_de: string; loi: string }[]; han: [number, number] }
interface Doan { tieu_de: string; loi: string | null; slug: string; chi: string }
export interface KqTuVi {
  am_lich: { nam: number; thang: number; ngay: number; nhuan: boolean }; can_chi_nam: string; gioi_tinh: string; gio: string; cuc: string | null; cung: Cung[]; menh: string;
  chinh: { ten: string; slug: string; net: string; manh: string; luu_y: string; viec: string }[]; han: Doan[]; nam: (Doan & { nam: number })[]; nguoi: { ma: string; loi: string | null }; ghi_chu: string[];
}

export function BaDong({ hay, luu, viec }: { hay?: string; luu?: string; viec?: string }) {
  return (
    <dl className="mt-2 space-y-1.5">
      {([["長處", hay, "text-jade"], ["留意", luu, "text-[rgb(var(--chuy-chu))]"], ["試試看", viec, "text-gold"]] as const).map(([t, v, m]) => v ? <div key={t} className="grid grid-cols-[3.5rem_1fr] gap-2"><dt className={`font-semibold ${m}`}>{t}</dt><dd>{v}</dd></div> : null)}
    </dl>
  );
}

function BanCung({ kq, chon, dat }: { kq: KqTuVi; chon: string; dat: (chi: string) => void }) {
  return (
    <div className={css.ban} data-testid="ban-zh">
      <div className={`${css.giua} flex flex-col items-center justify-center rounded-xl bg-surface-2 p-2 text-center text-sm`}>
        <p className="text-base font-semibold">{kq.can_chi_nam}年　{kq.gioi_tinh}</p>
        <p className="text-fg-muted">農曆 {kq.am_lich.nam} 年{kq.am_lich.nhuan ? "閏" : ""}{kq.am_lich.thang} 月 {kq.am_lich.ngay} 日　{kq.gio}時</p>
        {kq.cuc && <p className="text-fg-muted">{kq.cuc}</p>}
        <p className="mt-2 hidden text-fg-faint sm:block">點一個宮位看說明</p>
      </div>
      {kq.cung.map((c) => (
        <button key={c.chi} type="button" data-chi={c.chi} aria-pressed={chon === c.chi} onClick={() => dat(c.chi)}
          className={`${css.o} flex min-w-0 flex-col items-start rounded-xl border p-1.5 text-left leading-snug sm:p-2.5 ${chon === c.chi ? "border-jade bg-jade/10" : "border-line bg-surface hover:bg-surface-2"}`}>
          <span className="text-[13px] font-semibold sm:text-base">{c.muon ? <span className="font-normal text-fg-faint">空宮</span> : c.sao.map((s) => <span key={s.slug} className="block">{s.ten}{s.sang && <small className="ml-0.5 hidden font-normal text-fg-muted sm:inline">{s.sang}</small>}{s.hoa && <small className="ml-0.5 rounded bg-gold/20 px-0.5 text-gold">{s.hoa.slice(1)}</small>}</span>)}</span>
          <span className="mt-0.5 hidden text-xs text-fg-muted sm:block">{c.phu_tinh.map((s) => s.ten + (s.hoa ? `（${s.hoa}）` : "")).join("　")}</span>
          <span className="mt-auto w-full pt-1 text-xs"><span className={c.la_menh ? "font-semibold text-gold" : "text-fg-muted"}>{c.ten.replace("（交友宮）", "").replace("（事業宮）", "")}</span>{c.la_than && <span className="ml-0.5 text-jade">身</span>}<span className="hidden float-right text-fg-faint sm:inline">{c.han[0]}–{c.han[1]}</span></span>
        </button>
      ))}
    </div>
  );
}

export function KetQuaTuVi({ kq }: { kq: KqTuVi }) {
  const [chon, setChon] = useState(kq.menh);
  const chiTiet = useRef<HTMLDivElement>(null);
  const c = kq.cung.find((x) => x.chi === chon)!;
  function dat(chi: string) {
    setChon(chi);
    if (window.matchMedia("(max-width: 767px)").matches) requestAnimationFrame(() => chiTiet.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }
  return (
    <div className="mt-8 space-y-8" data-testid="kq-tuvi-zh">
      {kq.nguoi.loi && <p className="rounded-2xl border border-line bg-surface p-4">{kq.nguoi.loi}</p>}
      <section><h2 className="text-2xl">你的命宮：{kq.chinh.map((s) => s.ten).join("、")}</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">{kq.chinh.map((s) => (
          <article key={s.slug} className="glass rounded-2xl p-5"><h3 className="text-lg">{s.ten}</h3><p className="mt-1">{s.net}</p><BaDong hay={s.manh} luu={s.luu_y} viec={s.viec} />
            <p className="mt-3"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc("sao", s.slug)}>{s.ten}的完整說明</Lien></p></article>))}</div>
      </section>
      <section><h2 className="text-2xl">十二宮命盤</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-[1.5fr_1fr]">
          <BanCung kq={kq} chon={chon} dat={dat} />
          <div ref={chiTiet} className="glass scroll-mt-20 rounded-2xl p-5" aria-live="polite" data-testid="chi-tiet-cung">
            <h3 className="text-lg">{c.ten} <span className="text-sm font-normal text-fg-muted">{c.can_chi}　大限 {c.han[0]}–{c.han[1]} 歲</span></h3>
            <p className="mt-1 text-fg-muted">{c.noi}</p>
            {c.phu_tinh.length > 0 && <p className="mt-1 text-sm text-fg-muted sm:hidden">輔星：{c.phu_tinh.map((s) => s.ten).join("、")}</p>}
            {c.an ? <p className="mt-3">{kq.nguoi.loi}</p> : <>
              {c.muon && <p className="mt-3 text-sm">{c.muon}</p>}
              {c.sao.map((s) => <div key={s.slug} className="mt-4"><h4 className="font-semibold">{s.ten}{s.sang && <span className="ml-1 text-sm font-normal text-fg-muted">{s.sang}</span>}</h4><BaDong hay={s.hay} luu={s.luu} viec={s.viec} /></div>)}
              {c.hoa.map((h) => <div key={h.tieu_de} className="mt-4"><h4 className="font-semibold">{h.tieu_de}</h4><p className="mt-1">{h.loi}</p></div>)}
              {c.nhac && <p className="mt-4 text-sm text-fg-muted">{c.nhac}</p>}
            </>}
            <p className="mt-4"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc("cung", c.slug)}>認識{c.ten}</Lien></p>
          </div>
        </div>
      </section>
      {(kq.han.length > 0 || kq.nam.length > 0) && <section><h2 className="text-2xl">現在走到哪裡</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">{[...kq.han, ...kq.nam].map((d) => (
          <article key={d.tieu_de} className="glass rounded-2xl p-5"><h3 className="text-base">{d.tieu_de}</h3>{d.loi && <p className="mt-2">{d.loi}</p>}</article>))}</div>
      </section>}
      <MocDocXongZh moDun="tuvi" />
      <details className="text-sm text-fg-muted"><summary className="flex min-h-11 cursor-pointer items-center">這張命盤怎麼排的</summary>
        <ul className="list-disc space-y-1 pb-2 pl-5">{kq.ghi_chu.map((g) => <li key={g}>{g}</li>)}<li>依農曆排盤，四化照年干，火星、鈴星照中州派常用排法；閏月十五日以後算下個月。</li></ul></details>
    </div>
  );
}

export function TuViZh({ noiSinh }: { noiSinh: NoiSinhZh[] }) {
  const [kq, setKq] = useState<KqTuVi | null>(null);
  const cho = useRef<HTMLDivElement>(null);
  useEffect(() => { if (kq) cho.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [kq]);
  return <><FormSinh<KqTuVi> mon="tu-vi" noiSinh={noiSinh} nut="排紫微命盤" khiXong={setKq} /><div ref={cho} className="scroll-mt-16">{kq && <KetQuaTuVi key={JSON.stringify(kq.am_lich) + kq.gio + kq.gioi_tinh} kq={kq} />}</div></>;
}
