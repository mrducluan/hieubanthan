"use client";
/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — công cụ Bát tự bản gọn. Chỉ vẽ dữ kiện engine trả.
import { useEffect, useRef, useState } from "react";
import Lien from "@/components/khung/Lien";
import { duongMuc } from "@/lib/zh-hans/goc";
import { FormSinh, type NoiSinhZh } from "@/components/zh-hans/FormSinh";
import { MocDocXongZh } from "@/components/zh-hans/MocDocXongZh";
import { BaDong } from "@/components/zh-hans/TuViZh";

export interface KqBatTu {
  tru: { vi_tri: string; can: string; chi: string; hanh_can: string; thap_than: string; tang: { can: string; thap_than: string }[] }[];
  nhat_chu: { ten: string; slug: string; net?: string; manh?: string; luu_y?: string; viec?: string };
  suc: { ten: string; loi: string; rieng?: string | null; can_cu: string }; hanh: { ma: string; ten: string; pt: number }[];
  can_bu: { ten: string; loi: string }[]; can_bu_chung: string; viec: { hanh: string; loi: string; tu: string }[];
  noi_bat: { tieu_de: string; loi: string; slug: string; ten: string }[];
  van: { ds: { can_chi: string; thap_than: string; tu: number; den: number; tuoi: number; dang: boolean }[]; cau?: string; loi?: string | null; slug?: string };
  nam: { nam: number; tieu_de: string; loi: string | null; slug: string }[]; nguoi: { ma: string; loi: string | null }; ghi_chu: string[];
}
const MAU: Record<string, string> = { Mộc: "var(--hanh-moc)", Hỏa: "var(--hanh-hoa)", Thổ: "var(--hanh-tho)", Kim: "var(--hanh-kim)", Thủy: "var(--hanh-thuy)" };

export function KetQuaBatTu({ kq }: { kq: KqBatTu }) {
  const nc = kq.nhat_chu;
  return (
    <div className="mt-8 space-y-8" data-testid="kq-battu-zh">
      {kq.nguoi.loi && <p className="rounded-2xl border border-line bg-surface p-4">{kq.nguoi.loi}</p>}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="glass rounded-2xl p-5"><h2 className="text-2xl">{kq.nguoi.ma === "cha_me" ? "孩子" : "你"}的日主是{nc.ten}</h2>{nc.net && <p className="mt-2">{nc.net}</p>}<BaDong hay={nc.manh} luu={nc.luu_y} viec={nc.viec} />
          <p className="mt-3"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc("nhat_chu", nc.slug)}>{nc.ten}日主的完整说明</Lien></p></article>
        <div className="glass rounded-2xl p-5"><h2 className="text-lg">四柱</h2>
          {/* 日柱标示：这一栏的天干就是日主 */}
          <div className="mt-3 grid grid-cols-4 gap-1.5 text-center" data-testid="tru-zh">{kq.tru.map((t, i) => (
            <div key={t.vi_tri} className={`rounded-xl border p-2 ${i === 2 ? "border-gold bg-gold/10" : "border-line bg-surface"}`}>
              <p className="text-xs text-fg-muted">{t.vi_tri}</p><p className="text-xs">{t.thap_than}</p>
              <p className="text-3xl font-semibold leading-snug" style={{ color: MAU[t.hanh_can] }}>{t.can}</p><p className="text-3xl font-semibold leading-snug">{t.chi}</p>
              {t.tang.map((x) => <p key={x.can} className="text-xs text-fg-muted">{x.can} {x.thap_than}</p>)}</div>))}</div></div>
      </section>
      <section><h2 className="text-2xl">五行与强弱：{kq.suc.ten}</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="glass rounded-2xl p-5"><p>{kq.suc.rieng ?? kq.suc.loi}</p>
            <ul className="mt-4 space-y-2">{kq.hanh.map((h) => <li key={h.ma} className="grid grid-cols-[1.5rem_1fr_3rem] items-center gap-2"><span>{h.ten}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full" style={{ width: `${h.pt}%`, background: MAU[h.ma] }} /></span><span className="text-right text-sm">{h.pt}%</span></li>)}</ul></div>
          <div className="glass rounded-2xl p-5"><h3 className="text-lg">可以多补哪一行</h3>
            {kq.can_bu.map((x) => <p key={x.ten} className="mt-2"><b>{x.ten}：</b>{x.loi}</p>)}<p className="mt-2 text-sm text-fg-muted">{kq.can_bu_chung}</p>
            <ul className="mt-3 space-y-1">{kq.viec.map((v) => <li key={v.hanh}><b>{v.hanh}</b>（{v.tu}）　{v.loi}</li>)}</ul></div></div>
      </section>
      {kq.noi_bat.length > 0 && <section><h2 className="text-2xl">你最明显的十神</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">{kq.noi_bat.map((x) => <article key={x.tieu_de} className="glass rounded-2xl p-5"><h3 className="text-lg">{x.tieu_de}</h3><p className="mt-2">{x.loi}</p>
          <p className="mt-3"><Lien className="inline-flex min-h-9 items-center underline" href={duongMuc("thap_than", x.slug)}>认识{x.ten}</Lien></p></article>)}</div></section>}
      <section><h2 className="text-2xl">大运与流年</h2>
        {kq.van.cau && <div className="glass mt-3 rounded-2xl p-5"><h3 className="text-lg">{kq.van.cau}</h3>{kq.van.loi && <p className="mt-2">{kq.van.loi}</p>}</div>}
        <ol className="mt-3 flex gap-2 overflow-x-auto pb-2" tabIndex={0} aria-label="各步大运">{kq.van.ds.map((v) => <li key={v.tu} aria-current={v.dang || undefined} className={`min-w-[5.5rem] shrink-0 rounded-xl border p-2 text-center ${v.dang ? "border-gold bg-gold/10" : "border-line bg-surface"}`}>
          <p className="text-lg font-semibold">{v.can_chi}</p><p className="text-xs">{v.thap_than}</p><p className="text-xs text-fg-muted">{v.tu}–{v.den}</p></li>)}</ol>
        {kq.nam.length > 0 && <div className="mt-3 grid gap-4 md:grid-cols-2">{kq.nam.map((n) => <article key={n.nam} className="glass rounded-2xl p-5"><h3 className="text-lg">{n.tieu_de}</h3>{n.loi && <p className="mt-2">{n.loi}</p>}</article>)}</div>}
      </section>
      <MocDocXongZh moDun="battu" />
      <details className="text-sm text-fg-muted"><summary className="flex min-h-11 cursor-pointer items-center">这张命盘怎么算的</summary>
        <ul className="list-disc space-y-1 pb-2 pl-5"><li>{kq.suc.can_cu}</li>{kq.ghi_chu.map((g) => <li key={g}>{g}</li>)}<li>月柱以节气交接的时刻为准，依出生地的时区换算。</li></ul></details>
    </div>
  );
}

export function BatTuZh({ noiSinh }: { noiSinh: NoiSinhZh[] }) {
  const [kq, setKq] = useState<KqBatTu | null>(null);
  const cho = useRef<HTMLDivElement>(null);
  useEffect(() => { if (kq) cho.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [kq]);
  return <><FormSinh<KqBatTu> mon="bat-tu" noiSinh={noiSinh} nut="排八字命盘" khiXong={setKq} /><div ref={cho} className="scroll-mt-16">{kq && <KetQuaBatTu kq={kq} />}</div></>;
}
