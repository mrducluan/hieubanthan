"use client";
// KO-1 — công cụ 사주: form + kết quả. Chỉ vẽ dữ kiện engine trả; không lưu gì trên máy, không gửi ngày sinh vào đo lường.
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Lien from "@/components/khung/Lien";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { batDauDoc, docXong } from "@/lib/do-luong";
import { duongMucKo, GOC_KO } from "@/lib/ko/goc";

export interface KqKo {
  tru: { vi_tri: string; can: string; chi: string; can_han: string; chi_han: string; hanh_can: string; thap_than: string; tang: { can: string; thap_than: string }[] }[];
  nhat_chu: { ten: string; slug: string; net?: string; manh?: string; luu_y?: string; viec?: string };
  suc: { ten: string; loi: string; rieng?: string | null; can_cu: string }; hanh: { ma: string; ten: string; pt: number }[];
  can_bu: { ten: string; loi: string }[]; can_bu_chung: string; viec: { hanh: string; loi: string; tu: string }[];
  noi_bat: { tieu_de: string; loi: string; slug: string; ten: string }[];
  van: { ds: { can_chi: string; thap_than: string; tu: number; den: number; dang: boolean }[]; cau?: string; loi?: string | null };
  nam: { nam: number; tieu_de: string; loi: string | null }[]; nguoi: { ma: string; loi: string | null }; ghi_chu: string[];
}
const MAU: Record<string, string> = { Mộc: "var(--hanh-moc)", Hỏa: "var(--hanh-hoa)", Thổ: "var(--hanh-tho)", Kim: "var(--hanh-kim)", Thủy: "var(--hanh-thuy)" };
const LOI = "입력한 내용에 문제가 있거나 서버가 바빠요. 확인한 뒤 다시 시도해 주세요.";
const O = "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base";
const so = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const hai = (n: number | string) => String(n).padStart(2, "0");

function Form({ noiSinh, khiXong }: { noiSinh: { ma: string; ten: string }[]; khiXong: (kq: KqKo) => void }) {
  const id = useId();
  const [v, setV] = useState({ y: "", m: "", d: "", h: "", p: "0", gt: "", noi: noiSinh[0]?.ma ?? "", chinh: true });
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);
  const dat = (x: Partial<typeof v>) => setV({ ...v, ...x });

  async function gui(e: FormEvent) {
    e.preventDefault();
    const [y, m, d] = [Number(v.y), Number(v.m), Number(v.d)], that = new Date(Date.UTC(y, m - 1, d));
    if (!y || y < 1920 || that.getUTCMonth() !== m - 1 || that.getUTCDate() !== d) return setLoi("생년월일을 확인해 주세요. 양력, 1920년 이후만 볼 수 있어요.");
    if (v.h === "" || !v.gt) return setLoi("태어난 시각과 성별을 골라 주세요.");
    setDang(true); setLoi(null);
    try {
      const r = await fetch("/api/ban-gon/ko/bat-tu", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ngay_sinh: `${y}-${hai(m)}-${hai(d)}`, gio_sinh: `${hai(v.h)}:${hai(v.p)}`, gioi_tinh: v.gt, noi_sinh: v.noi, gio: v.chinh ? "noi_sinh" : "dong_ho" }) });
      const b = (await r.json().catch(() => null)) as (KqKo & { error?: string }) | null;
      // Lời lỗi chung của web là chữ Việt → chỉ hiện khi engine trả câu tiếng Hàn.
      if (!r.ok || !b) return setLoi(b?.error && /[가-힣]/.test(b.error) ? b.error : LOI);
      batDauDoc("battu", { nguon: "ko" });
      khiXong(b);
    } catch { setLoi(LOI); } finally { setDang(false); }
  }
  return (
    <form onSubmit={gui} className="glass rounded-3xl p-5 sm:p-6" data-testid="form-ko" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset><legend className="mb-1 text-sm font-medium">생년월일(양력)</legend>
          <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2">
            <input aria-label="년" inputMode="numeric" maxLength={4} placeholder="예: 1992" className={O} value={v.y} onChange={(e) => dat({ y: e.target.value.replace(/\D/g, "") })} />
            <select aria-label="월" className={O} value={v.m} onChange={(e) => dat({ m: e.target.value })}><option value="">월</option>{so(1, 12).map((n) => <option key={n} value={n}>{n}월</option>)}</select>
            <select aria-label="일" className={O} value={v.d} onChange={(e) => dat({ d: e.target.value })}><option value="">일</option>{so(1, 31).map((n) => <option key={n} value={n}>{n}일</option>)}</select>
          </div>
        </fieldset>
        <fieldset><legend className="mb-1 text-sm font-medium">태어난 시각</legend>
          <div className="grid grid-cols-2 gap-2">
            <select aria-label="시" className={O} value={v.h} onChange={(e) => dat({ h: e.target.value })}><option value="">시</option>{so(0, 23).map((n) => <option key={n} value={n}>{n === 0 ? "밤 12시(0시)" : n === 12 ? "낮 12시" : `${n < 12 ? "오전" : "오후"} ${n % 12}시`}</option>)}</select>
            <select aria-label="분" className={O} value={v.p} onChange={(e) => dat({ p: e.target.value })}>{so(0, 59).map((n) => <option key={n} value={n}>{n}분</option>)}</select>
          </div>
        </fieldset>
        <fieldset><legend className="mb-1 text-sm font-medium">성별</legend>
          <div className="grid grid-cols-2 gap-2">{[["nu", "여자"], ["nam", "남자"]].map(([x, t]) => (
            <label key={x} className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-surface ${v.gt === x ? "border-jade font-semibold" : "border-line"}`}>
              <input type="radio" name={`${id}-gt`} value={x} checked={v.gt === x} onChange={() => dat({ gt: x! })} className="accent-[rgb(var(--jade))]" />{t}</label>))}</div>
        </fieldset>
        <div><label htmlFor={`${id}-noi`} className="mb-1 block text-sm font-medium">태어난 곳</label>
          <select id={`${id}-noi`} className={O} value={v.noi} onChange={(e) => dat({ noi: e.target.value })}>{noiSinh.map((n) => <option key={n.ma} value={n.ma}>{n.ten}</option>)}</select></div>
      </div>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={v.chinh} onChange={(e) => dat({ chinh: e.target.checked })} className="size-5 accent-[rgb(var(--jade))]" />태어난 곳의 경도에 맞춰 시각 보정하기(서울은 약 32분)</label>
      {loi && <p role="alert" className="mt-3 text-cinnabar">{loi}</p>}
      <button type="submit" disabled={dang} className="btn-primary-v2 mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full px-8 text-base font-semibold sm:w-auto">{dang ? "사주를 뽑는 중…" : "무료로 사주 보기"}</button>
      <p className="mt-3 text-sm text-fg-muted">버튼을 누르면 결과 계산에 이 정보를 쓰는 데 동의한 것으로 봐요. 저장하지 않고, 이름이나 회원가입도 필요 없어요. <Lien href={`${GOC_KO}/privacy`} className="underline">개인정보 안내</Lien></p>
    </form>
  );
}

function BaDong({ hay, luu, viec }: { hay?: string; luu?: string; viec?: string }) {
  return (
    <dl className="mt-2 space-y-1.5">
      {([["장점", hay, "text-jade"], ["살필 점", luu, "text-[rgb(var(--chuy-chu))]"], ["해 볼 일", viec, "text-gold"]] as const).map(([t, x, m]) => x ? <div key={t} className="grid grid-cols-[4rem_1fr] gap-2"><dt className={`font-semibold ${m}`}>{t}</dt><dd>{x}</dd></div> : null)}
    </dl>
  );
}

function KetQua({ kq }: { kq: KqKo }) {
  const nc = kq.nhat_chu, moc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((ds) => { if (ds.some((d) => d.isIntersecting)) { docXong("battu", { nguon: "ko" }); io.disconnect(); } });
    if (moc.current) io.observe(moc.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="mt-8 space-y-8" data-testid="kq-ko">
      {kq.nguoi.loi && <p className="rounded-2xl border border-line bg-surface p-4">{kq.nguoi.loi}</p>}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="glass rounded-2xl p-5"><h2 className="text-2xl">{kq.nguoi.ma === "cha_me" ? "아이의" : "내"} 일간은 {nc.ten}</h2>{nc.net && <p className="mt-2">{nc.net}</p>}<BaDong hay={nc.manh} luu={nc.luu_y} viec={nc.viec} />
          <p className="mt-3"><Lien className="inline-flex min-h-9 items-center underline" href={duongMucKo("nhat_chu", nc.slug)}>{nc.ten} 일간 자세히 보기</Lien></p></article>
        <div className="glass rounded-2xl p-5"><h2 className="text-lg">사주팔자</h2>
          <div className="mt-3 grid grid-cols-4 gap-1.5 text-center" data-testid="tru-ko">{[...kq.tru].reverse().map((t) => (
            <div key={t.vi_tri} className={`rounded-xl border p-2 ${t.vi_tri === "일주" ? "border-gold bg-gold/10" : "border-line bg-surface"}`}>
              <p className="text-xs text-fg-muted">{t.vi_tri}</p><p className="text-xs">{t.thap_than}</p>
              <p className="text-3xl font-semibold leading-snug" style={{ color: MAU[t.hanh_can] }}><ChuHan>{t.can_han}</ChuHan></p><p className="text-3xl font-semibold leading-snug"><ChuHan>{t.chi_han}</ChuHan></p><p className="text-sm">{t.can}{t.chi}</p>
              {t.tang.map((x) => <p key={x.can} className="text-xs text-fg-muted">{x.can} {x.thap_than}</p>)}</div>))}</div></div>
      </section>
      <section><h2 className="text-2xl">오행과 강약: {kq.suc.ten}</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="glass rounded-2xl p-5"><p>{kq.suc.rieng ?? kq.suc.loi}</p>
            <ul className="mt-4 space-y-2">{[...kq.hanh].sort((a, b) => "목화토금수".indexOf(a.ten) - "목화토금수".indexOf(b.ten)).map((h) => <li key={h.ma} className="grid grid-cols-[1.5rem_1fr_3rem] items-center gap-2"><span>{h.ten}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full" style={{ width: `${h.pt}%`, background: MAU[h.ma] }} /></span><span className="text-right text-sm">{h.pt}%</span></li>)}</ul></div>
          <div className="glass rounded-2xl p-5"><h3 className="text-lg">어떤 오행을 채우면 좋을까요?</h3>
            {kq.can_bu.map((x) => <p key={x.ten} className="mt-2"><b>{x.ten}</b> {x.loi}</p>)}<p className="mt-2 text-sm text-fg-muted">{kq.can_bu_chung}</p>
            <ul className="mt-3 space-y-1">{kq.viec.map((x) => <li key={x.hanh}><b>{x.hanh}</b>({x.tu}) {x.loi}</li>)}</ul></div></div>
      </section>
      {kq.noi_bat.length > 0 && <section><h2 className="text-2xl">가장 눈에 띄는 십성</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">{kq.noi_bat.map((x) => <article key={x.tieu_de} className="glass rounded-2xl p-5"><h3 className="text-lg">{x.tieu_de}</h3><p className="mt-2">{x.loi}</p>
          <p className="mt-3"><Lien className="inline-flex min-h-9 items-center underline" href={duongMucKo("thap_than", x.slug)}>{x.ten} 알아보기</Lien></p></article>)}</div></section>}
      <section><h2 className="text-2xl">대운과 세운</h2>
        {kq.van.cau && <div className="glass mt-3 rounded-2xl p-5"><h3 className="text-lg">{kq.van.cau}</h3>{kq.van.loi && <p className="mt-2">{kq.van.loi}</p>}</div>}
        <ol className="mt-3 flex gap-2 overflow-x-auto pb-2" tabIndex={0} aria-label="대운 흐름">{kq.van.ds.map((x) => <li key={x.tu} aria-current={x.dang || undefined} className={`min-w-[5.5rem] shrink-0 rounded-xl border p-2 text-center ${x.dang ? "border-gold bg-gold/10" : "border-line bg-surface"}`}>
          <p className="text-lg font-semibold">{x.can_chi}</p><p className="text-xs">{x.thap_than}</p><p className="text-xs text-fg-muted">{x.tu}–{x.den}</p></li>)}</ol>
        {kq.nam.length > 0 && <div className="mt-3 grid gap-4 md:grid-cols-2">{kq.nam.map((n) => <article key={n.nam} className="glass rounded-2xl p-5"><h3 className="text-lg">{n.tieu_de}</h3>{n.loi && <p className="mt-2">{n.loi}</p>}</article>)}</div>}
      </section>
      <span ref={moc} aria-hidden className="block h-px" />
      <details className="text-sm text-fg-muted"><summary className="flex min-h-11 cursor-pointer items-center">이 사주는 이렇게 계산했어요</summary>
        <ul className="list-disc space-y-1 pb-2 pl-5"><li>{kq.suc.can_cu}</li>{kq.ghi_chu.map((g) => <li key={g}>{g}</li>)}<li>월주는 절기가 바뀌는 시각을 태어난 곳의 시간대로 맞춰 정했어요.</li></ul></details>
    </div>
  );
}

export function SajuKo({ noiSinh }: { noiSinh: { ma: string; ten: string }[] }) {
  const [kq, setKq] = useState<KqKo | null>(null);
  const cho = useRef<HTMLDivElement>(null);
  useEffect(() => { if (kq) cho.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }, [kq]);
  return <><Form noiSinh={noiSinh} khiXong={setKq} /><div ref={cho} className="scroll-mt-16">{kq && <KetQua kq={kq} />}</div></>;
}
