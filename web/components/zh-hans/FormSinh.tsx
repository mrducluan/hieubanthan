"use client";
/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — form ngày giờ sinh của hai công cụ. Không lưu gì trên máy, không gửi ngày sinh vào đo lường.
import { useId, useState, type FormEvent } from "react";
import Lien from "@/components/khung/Lien";
import { batDauDoc } from "@/lib/do-luong";

export interface NoiSinhZh { ma: string; ten: string }
const LOI = "资料有误或服务器忙碌，请检查后再试一次。";

export function FormSinh<T>({ mon, noiSinh, nut, khiXong }: { mon: "tu-vi" | "bat-tu"; noiSinh: NoiSinhZh[]; nut: string; khiXong: (kq: T) => void }) {
  const id = useId();
  const [ngay, setNgay] = useState({ y: "", m: "", d: "" });
  const [gio, setGio] = useState({ h: "", p: "0" });
  const [gt, setGt] = useState("");
  const [noi, setNoi] = useState(noiSinh[0]?.ma ?? "");
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState<string | null>(null);

  async function gui(e: FormEvent) {
    e.preventDefault();
    const [y, m, d] = [Number(ngay.y), Number(ngay.m), Number(ngay.d)];
    const that = new Date(Date.UTC(y, m - 1, d));
    if (!y || y < 1920 || that.getUTCMonth() !== m - 1 || that.getUTCDate() !== d) return setLoi("请确认出生日期（公历，1920 年以后）。");
    if (gio.h === "" || !gt) return setLoi("请选择出生时间和性别。");
    setDang(true); setLoi(null);
    try {
      const hai = (n: number | string) => String(n).padStart(2, "0");
      const r = await fetch(`/api/ban-gon/zh-hans/${mon}`, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ngay_sinh: `${y}-${hai(m)}-${hai(d)}`, gio_sinh: `${hai(gio.h)}:${hai(gio.p)}`, gioi_tinh: gt, noi_sinh: noi }) });
      const b = (await r.json().catch(() => null)) as (T & { error?: string }) | null;
      // Lời lỗi chung của web là chữ Việt → chỉ hiện khi máy tính toán trả câu chữ Hán.
      if (!r.ok || !b) return setLoi(b?.error && /^[\u3000-\u9fff\uff00-\uffef0-9 ]+$/.test(b.error) ? b.error : LOI);
      batDauDoc(mon === "tu-vi" ? "tuvi" : "battu", { nguon: "zh-hans" });
      khiXong(b);
    } catch { setLoi(LOI); } finally { setDang(false); }
  }
  const o = "min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-base";
  const so = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  return (
    <form onSubmit={gui} className="glass rounded-3xl p-5 sm:p-6" data-testid="form-zh" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset><legend className="mb-1 text-sm font-medium">出生日期（公历）</legend>
          <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
            <input aria-label="年（公元）" inputMode="numeric" maxLength={4} placeholder="公元年" className={o} value={ngay.y} onChange={(e) => setNgay({ ...ngay, y: e.target.value.replace(/\D/g, "") })} />
            <select aria-label="月" className={o} value={ngay.m} onChange={(e) => setNgay({ ...ngay, m: e.target.value })}><option value="">月</option>{so(1, 12).map((n) => <option key={n} value={n}>{n} 月</option>)}</select>
            <select aria-label="日" className={o} value={ngay.d} onChange={(e) => setNgay({ ...ngay, d: e.target.value })}><option value="">日</option>{so(1, 31).map((n) => <option key={n} value={n}>{n} 日</option>)}</select>
          </div>
        </fieldset>
        <fieldset><legend className="mb-1 text-sm font-medium">出生时间</legend>
          <div className="grid grid-cols-2 gap-2">
            <select aria-label="时" className={o} value={gio.h} onChange={(e) => setGio({ ...gio, h: e.target.value })}><option value="">时（24 小时制）</option>{so(0, 23).map((n) => <option key={n} value={n}>{n} 时</option>)}</select>
            <select aria-label="分" className={o} value={gio.p} onChange={(e) => setGio({ ...gio, p: e.target.value })}>{so(0, 59).map((n) => <option key={n} value={n}>{n} 分</option>)}</select>
          </div>
        </fieldset>
        <fieldset><legend className="mb-1 text-sm font-medium">性别</legend>
          <div className="grid grid-cols-2 gap-2">{[["nu", "女"], ["nam", "男"]].map(([v, t]) => (
            <label key={v} className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-surface ${gt === v ? "border-jade font-semibold" : "border-line"}`}>
              <input type="radio" name={`${id}-gt`} value={v} checked={gt === v} onChange={() => setGt(v!)} className="accent-[rgb(var(--jade))]" />{t}</label>))}</div>
        </fieldset>
        <div><label htmlFor={`${id}-noi`} className="mb-1 block text-sm font-medium">出生地</label>
          <select id={`${id}-noi`} className={o} value={noi} onChange={(e) => setNoi(e.target.value)}>{noiSinh.map((n) => <option key={n.ma} value={n.ma}>{n.ten}</option>)}</select></div>
      </div>
      {loi && <p role="alert" className="mt-4 text-cinnabar">{loi}</p>}
      <button type="submit" disabled={dang} className="btn-primary-v2 mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full px-8 text-base font-semibold sm:w-auto">{dang ? "排盘中…" : nut}</button>
      <p className="mt-3 text-sm text-fg-muted">按下按钮，即表示你同意我们用这些资料计算这一次的结果。资料不会保存，也不需要姓名或注册。<Lien href="/zh-hans/privacy" className="underline">隐私说明</Lien></p>
    </form>
  );
}
