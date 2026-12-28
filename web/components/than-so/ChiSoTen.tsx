"use client";
import type { ChiSoTen as ChiSoTenKq, NghiaChiSoTen } from "@/lib/engine";
import { cn } from "@/lib/utils";
import { useChuThanSo } from "./chu-than-so";

// TS-TEN — sáu chỉ số theo tên (đam mê ẩn, cân bằng, tư duy lý trí, tiềm thức, hai số cầu nối).
// Chỉ vẽ dữ liệu engine trả; không tính lại số nào ở đây.

type The = { ma: string; ten: string; tag: string; doc: string; cach_tinh: string; phu?: string[]; ghi_chu?: string; nghia: NghiaChiSoTen | null };

function TheChiSo({ t }: { t: The }) {
  const { c } = useChuThanSo();
  const n = t.nghia;
  return (
    <article data-testid={`chi-so-ten-${t.ma}`} className="flex h-full flex-col rounded-xl border border-line/70 bg-bg/40 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="font-serif text-lg">{t.ten}</h4>
        <span className="shrink-0 text-xs text-gold">{t.tag}</span>
      </div>
      {t.phu?.map((p) => <p key={p} className="mt-0.5 text-xs text-fg-muted">{p}</p>)}
      <p className="mt-1 text-sm italic text-fg-muted">{t.doc}</p>
      {n?.xu_huong && <p className="mt-2 text-sm">{n.xu_huong}</p>}
      {n?.y_nghia && <p className="mt-2 text-sm">{n.y_nghia}</p>}
      {!n && t.ghi_chu && <p className="mt-2 text-sm">{t.ghi_chu}</p>}
      {n?.mat_toi && <p className="mt-1 text-sm text-cinnabar">{c("bd.mat_toi")} {n.mat_toi}</p>}
      {n?.goi_y && <p className="mt-1 text-sm text-jade">{c("bd.goi_y")} {n.goi_y}</p>}
      {n && t.ghi_chu && <p className="mt-2 text-xs text-fg-muted">{t.ghi_chu}</p>}
      <details className="mt-auto pt-2 text-xs text-fg-faint">
        <summary className="cursor-pointer select-none hover:text-fg-muted">{c("ten.cach_tinh")}</summary>
        <p className="mt-1">{t.cach_tinh}</p>
      </details>
    </article>
  );
}

export function ChiSoTen({ cs }: { cs: ChiSoTenKq }) {
  const { c } = useChuThanSo();
  const so = (n: number) => c("ten.so", { so: String(n) });
  const dm = cs.dam_me_an;
  const max = Math.max(1, ...cs.bang_cuong_do.map((b) => b.lan));
  const dau = new Set(dm.so);

  // Đam mê ẩn có thể có 0, 1 hoặc 2 số — mỗi số một thẻ; không có nghĩa riêng thì một thẻ mang ghi chú.
  const theDm: The[] = dm.nghia.length
    ? dm.nghia.map((ng, i) => ({ ma: `dam_me_an_${ng.so}`, ten: dm.ten, tag: so(ng.so), doc: dm.doc, cach_tinh: dm.cach_tinh,
        ghi_chu: i === 0 ? dm.ghi_chu || undefined : undefined, nghia: ng }))
    : [{ ma: "dam_me_an", ten: dm.ten, tag: dm.so.length ? c("ten.so_ds", { ds: dm.so.join(c("noi_so")) }) : "—", doc: dm.doc,
        cach_tinh: dm.cach_tinh, ghi_chu: dm.ghi_chu, nghia: null }];
  const the: The[] = [
    ...theDm,
    { ma: "can_bang", ten: cs.can_bang.ten, tag: so(cs.can_bang.so), doc: cs.can_bang.doc, cach_tinh: cs.can_bang.cach_tinh, nghia: cs.can_bang.nghia },
    { ma: "tu_duy", ten: cs.tu_duy.ten, tag: so(cs.tu_duy.so), doc: cs.tu_duy.doc, cach_tinh: cs.tu_duy.cach_tinh,
      ghi_chu: cs.tu_duy.ghi_chu, nghia: cs.tu_duy.nghia },
    { ma: "tiem_thuc", ten: cs.tiem_thuc.ten, tag: so(cs.tiem_thuc.so), doc: cs.tiem_thuc.doc, cach_tinh: cs.tiem_thuc.cach_tinh, nghia: cs.tiem_thuc.nghia },
    // Hai số cầu nối ra cùng một số → một thẻ nêu cả hai cặp (không lặp nguyên lời).
    ...cs.cau_noi.reduce<The[]>((ds, cn_, i) => {
      const giua = c("ten.giua", { giua: cn_.giua });
      const cu = ds.find((x) => x.tag === so(cn_.so));
      if (cu) { cu.phu = [...(cu.phu ?? []), giua]; return ds; }
      return [...ds, { ma: `cau_noi_${i}`, ten: cn_.ten, tag: so(cn_.so), phu: [giua], doc: cn_.doc, cach_tinh: cn_.cach_tinh, nghia: cn_.nghia }];
    }, []),
  ];

  return (
    <div className="space-y-4" data-testid="chi-so-ten">
      <p className="text-sm text-fg-muted">{c("ten.mo_dau")}</p>

      <figure className="rounded-xl border border-line/70 bg-bg/40 p-4">
        <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-serif text-lg">{c("ten.cuong_do")}</span>
          <span className="text-xs text-fg-faint">{c("ten.cuong_do_mo_ta")}</span>
        </figcaption>
        <div role="table" aria-label={c("ten.cuong_do")} className="mt-3 grid grid-cols-9 items-end gap-1.5 sm:gap-2">
          {cs.bang_cuong_do.map((b) => (
            <div role="cell" key={b.so} aria-label={`${b.so}: ${c("ten.lan", { n: String(b.lan) })}`}
              className="flex flex-col items-center gap-1">
              <span className="text-[11px] tabular-nums text-fg-faint">{b.lan}</span>
              <div className="flex h-20 w-full items-end">
                <div className={cn("w-full rounded-t-md",
                  b.lan === 0 ? "h-1 border border-dashed border-line"
                    : dau.has(b.so) ? "bg-gold/80 shadow-glow" : "bg-fg-muted/30")}
                  style={b.lan ? { height: `${Math.max(12, (b.lan / max) * 100)}%` } : undefined} />
              </div>
              <span className={cn("font-serif text-base", dau.has(b.so) ? "text-gold" : b.lan ? "text-fg" : "text-fg-faint")}>{b.so}</span>
            </div>
          ))}
        </div>
      </figure>

      <div className="grid gap-3 md:grid-cols-2">
        {the.map((t, i) => (
          <div key={t.ma} className={cn(the.length % 2 === 1 && i === the.length - 1 && "md:col-span-2")}>
            <TheChiSo t={t} />
          </div>
        ))}
      </div>
      <p className="text-xs text-fg-faint">{c("phu.nguon", { nguon: cs.trich_nguon })}</p>
    </div>
  );
}
