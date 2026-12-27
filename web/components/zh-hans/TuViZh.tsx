"use client";
/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — công cụ Tử vi bản gọn: mệnh bàn 12 cung + lời từng cung. Chỉ vẽ dữ kiện engine trả.
import { useEffect, useRef, useState } from "react";
import Lien from "@/components/khung/Lien";
import { duongMuc } from "@/lib/zh-hans/goc";
import { FormSinh, type NoiSinhZh } from "@/components/zh-hans/FormSinh";
import { MocDocXongZh } from "@/components/zh-hans/MocDocXongZh";
import css from "@/components/zh-hans/zh.module.css";

interface Sao { ten: string; slug: string; sang: string | null; hoa: string | null; sang_loi?: string | null; hay?: string; luu?: string; viec?: string }
interface Cung { ma: string; ten: string; slug: string; can_chi: string; chi: string; la_menh: boolean; la_than: boolean; noi: string | null; than: string | null; hai_sao: string | null; an: boolean; muon: string | null; nhac: string | null; sao: Sao[]; phu_tinh: { ten: string; hoa: string | null; loi: string | null }[]; hoa: { tieu_de: string; loi: string }[]; han: [number, number] }
interface Doan { trung?: string | null; tieu_de: string; loi: string | null; slug: string; chi: string }
export interface KqTuVi {
  am_lich: { nam: number; thang: number; ngay: number; nhuan: boolean }; can_chi_nam: string; gioi_tinh: string; gio: string; cuc: string | null; cung: Cung[]; menh: string;
  chinh: { ten: string; slug: string; net?: string; manh?: string; luu_y?: string; viec?: string }[]; han: Doan[]; nam: (Doan & { nam: number })[]; nguoi: { ma: string; loi: string | null }; ghi_chu: string[];
}

export function BaDong({ hay, luu, viec }: { hay?: string; luu?: string; viec?: string }) {
  return (
    <dl className="mt-2 space-y-1.5">
      {([["长处", hay, "text-jade"], ["留意", luu, "text-[rgb(var(--chuy-chu))]"], ["试试看", viec, "text-gold"]] as const).map(([t, v, m]) => v ? <div key={t} className="grid grid-cols-[3.5rem_1fr] gap-2"><dt className={`font-semibold ${m}`}>{t}</dt><dd>{v}</dd></div> : null)}
    </dl>
  );
}

function BanCung({ kq, chon, dat }: { kq: KqTuVi; chon: string; dat: (chi: string) => void }) {
  return (
    <div className={css.ban} data-testid="ban-zh">
      <div className={`${css.giua} flex flex-col items-center justify-center rounded-xl bg-surface-2 p-2 text-center text-sm`}>
        <p className="text-base font-semibold">{kq.can_chi_nam}年　{kq.gioi_tinh}</p>
        <p className="text-fg-muted">农历 {kq.am_lich.nam} 年 {kq.am_lich.nhuan ? "闰 " : ""}{kq.am_lich.thang} 月 {kq.am_lich.ngay} 日　{kq.gio}时</p>
        {kq.cuc && <p className="text-fg-muted">{kq.cuc}</p>}
        <p className="mt-2 hidden text-fg-faint sm:block">点一个宫位看说明</p>
      </div>
      {kq.cung.map((c) => (
        <button key={c.chi} type="button" data-chi={c.chi} aria-pressed={chon === c.chi} onClick={() => dat(c.chi)}
          className={`${css.o} flex min-w-0 flex-col items-start rounded-xl border p-1.5 text-left leading-snug sm:p-2.5 ${chon === c.chi ? "border-jade bg-jade/10" : "border-line bg-surface hover:bg-surface-2"}`}>
          <span className="text-[13px] font-semibold sm:text-base">{c.muon ? <span className="font-normal text-fg-faint">空宫</span> : c.sao.map((s) => <span key={s.slug} className="block">{s.ten}{s.sang && <small className="ml-0.5 hidden font-normal text-fg-muted sm:inline">{s.sang}</small>}{s.hoa && <small className="ml-0.5 rounded bg-gold/20 px-0.5 text-gold">{s.hoa.slice(1)}</small>}</span>)}</span>
          <span className="mt-0.5 hidden text-xs text-fg-muted sm:block">{c.phu_tinh.map((s) => s.ten + (s.hoa ? `（${s.hoa}）` : "")).join("　")}</span>
          <span className="mt-auto w-full pt-1 text-xs"><span className={c.la_menh ? "font-semibold text-gold" : "text-fg-muted"}>{c.ten.replace("（交友宫）", "").replace("（事业宫）", "")}</span>{c.la_than && <span className="ml-0.5 text-jade">身</span>}<span className="hidden float-right text-fg-faint sm:inline">{c.han[0]}–{c.han[1]}</span></span>
        </button>
      ))}
    </div>
  );
}

export function KetQuaTuVi({ kq }: { kq: KqTuVi }) {
  const [chon, setChon] = useState(kq.nam[0]?.chi ?? kq.cung.find((x) => x.ma === "Phúc Đức")?.chi ?? kq.menh);
  const chiTiet = useRef<HTMLDivElement>(null);
  const c = kq.cung.find((x) => x.chi === chon)!;
  const ai = kq.nguoi.ma === "cha_me" ? "孩子" : "你";
  function dat(chi: string) {
    setChon(chi);
    if (window.matchMedia("(max-width: 767px)").matches) requestAnimationFrame(() => chiTiet.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }
  return (
    <div className="mt-8 space-y-8" data-testid="kq-tuvi-zh">
      {kq.nguoi.loi && <p className="rounded-2xl border border-line bg-surface p-4">{kq.nguoi.loi}</p>}
      <section><h2 className="text-2xl">{kq.cung.some((x) => x.la_menh && x.muon) ? `${ai}的命宫是空宫，借对宫的` : `${ai}的命宫：`}{kq.chinh.map((s) => s.ten).join("、")}</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">{kq.chinh.map((s) => (
          <article key={s.slug} className="glass rounded-2xl p-5"><h3 className="text-lg">{s.ten}</h3>{s.net && <p className="mt-1">{s.net}</p>}<BaDong hay={s.manh} luu={s.luu_y} viec={s.viec} />
            <p className="mt-3"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc("sao", s.slug)}>{s.ten}的完整说明</Lien></p></article>))}</div>
      </section>
      <section><h2 className="text-2xl">十二宫命盘</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-[1.5fr_1fr]">
          <BanCung kq={kq} chon={chon} dat={dat} />
          <div ref={chiTiet} className="glass scroll-mt-20 rounded-2xl p-5" aria-live="polite" data-testid="chi-tiet-cung">
            <h3 className="text-lg">{c.ten} <span className="text-sm font-normal text-fg-muted">{c.can_chi}　大限虚岁 {c.han[0]}–{c.han[1]}</span></h3>
            {c.noi && <p className="mt-1 text-fg-muted">{c.noi}</p>}
            {c.than && <p className="mt-2 text-sm">{c.than}</p>}
            {c.an ? <p className="mt-3">{kq.nguoi.loi}</p> : <>
              {c.muon && <p className="mt-3 text-sm">{c.muon}</p>}
              {c.hai_sao && <p className="mt-3 text-sm">{c.hai_sao}</p>}
              {c.sao.map((s) => <div key={s.slug} className="mt-4"><h4 className="font-semibold">{s.ten}{s.sang && <span className="ml-1 text-sm font-normal text-fg-muted">{s.sang}</span>}</h4>{s.sang_loi && <p className="mt-1 text-sm text-fg-muted">{s.sang_loi}</p>}<BaDong hay={s.hay} luu={s.luu} viec={s.viec} /></div>)}
              {c.hoa.map((h) => <div key={h.tieu_de} className="mt-4"><h4 className="font-semibold">{h.tieu_de}</h4><p className="mt-1">{h.loi}</p></div>)}
              {c.phu_tinh.length > 0 && <div className="mt-4"><h4 className="font-semibold">同宫的辅星与煞星</h4><ul className="mt-1 space-y-1">{c.phu_tinh.map((s) => <li key={s.ten}><b>{s.ten}</b>　{s.loi}</li>)}</ul></div>}
              {c.nhac && <p className="mt-4 text-sm text-fg-muted">{c.nhac}</p>}
            </>}
            <p className="mt-4"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc("cung", c.slug)}>认识{c.ten}</Lien></p>
          </div>
        </div>
      </section>
      {(kq.han.length > 0 || kq.nam.length > 0) && <section><h2 className="text-2xl">现在走到哪里</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">{[...kq.han, ...kq.nam].map((d) => (
          <article key={d.tieu_de} className="glass rounded-2xl p-5"><h3 className="text-base">{d.tieu_de}</h3>{d.trung && <p className="mt-2 font-medium">{d.trung}</p>}{d.loi && <p className="mt-2">{d.loi}</p>}</article>))}</div>
      </section>}
      <MocDocXongZh moDun="tuvi" />
      <details className="text-sm text-fg-muted"><summary className="flex min-h-11 cursor-pointer items-center">这张命盘怎么排的</summary>
        <ul className="list-disc space-y-1 pb-2 pl-5">{kq.ghi_chu.map((g) => <li key={g}>{g}</li>)}<li>依农历排盘，四化照年干：戊年化科用右弼，庚年用太阳、武曲、太阴、天同，壬年化科用左辅；火星、铃星依年支与出生时辰起；闰月十六日起算下个月。</li></ul></details>
    </div>
  );
}

export function TuViZh({ noiSinh }: { noiSinh: NoiSinhZh[] }) {
  const [kq, setKq] = useState<KqTuVi | null>(null);
  const cho = useRef<HTMLDivElement>(null);
  useEffect(() => { if (kq) cho.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [kq]);
  return <><FormSinh<KqTuVi> mon="tu-vi" noiSinh={noiSinh} nut="排紫微命盘" khiXong={setKq} /><div ref={cho} className="scroll-mt-16">{kq && <KetQuaTuVi key={JSON.stringify(kq.am_lich) + kq.gio + kq.gioi_tinh} kq={kq} />}</div></>;
}
