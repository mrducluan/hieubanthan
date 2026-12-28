"use client";
import type { MoRong } from "@/lib/engine";
import { cn } from "@/lib/utils";
import { useChuThanSo } from "./chu-than-so";

// Lưới 3×3 (3-6-9 / 2-5-8 / 1-4-7) + lớp mũi tên SVG trực quan nối các trục kích hoạt / trục trống.
const O = [[3, 6, 9], [2, 5, 8], [1, 4, 7]];
// Toạ độ tâm từng số trên lưới 3×3 (viewBox 0 0 300 300) để vẽ mũi tên nối trực tiếp qua 3 ô.
const TAM_SO: Record<number, [number, number]> = {
  3: [50, 50], 6: [150, 50], 9: [250, 50],
  2: [50, 150], 5: [150, 150], 8: [250, 150],
  1: [50, 250], 4: [150, 250], 7: [250, 250],
};

function dauCuoiMuiTen(ma: string): [[number, number], [number, number]] | null {
  const ds = (ma.match(/[1-9]/g) ?? []).map(Number);
  if (ds.length < 2) return null;
  const a = TAM_SO[ds[0]!], b = TAM_SO[ds[ds.length - 1]!];
  if (!a || !b) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  if (len < 48) return [a, b];
  const lui = 22;
  return [
    [a[0] + (dx / len) * lui, a[1] + (dy / len) * lui],
    [b[0] - (dx / len) * lui, b[1] - (dy / len) * lui],
  ];
}

export function BieuDoNgaySinh({ mo }: { mo: MoRong }) {
  const bd = mo.bieu_do;
  const { c } = useChuThanSo();
  return (
    <div className="grid gap-6 md:grid-cols-[16rem_1fr]" data-testid="bieu-do">
      <div className="self-start">
        <div className="relative rounded-2xl border border-line/75 bg-surface/75 p-2.5 shadow-sm">
          <div role="table" aria-label={c("bd.aria")} className="relative z-10 grid gap-2">
            {O.map((hang, i) => (
              <div role="row" key={i} className="grid grid-cols-3 gap-2">
                {hang.map((so, j) => {
                  const n = bd.luoi[i]?.[j] ?? 0;
                  return (
                    <div role="cell" key={so} aria-label={c("bd.o", { so: String(so), n: String(n) })}
                      className={cn(
                        "grid aspect-square place-items-center rounded-xl text-center font-serif text-lg font-semibold transition-all",
                        n
                          ? "border border-jade/55 bg-jade/12 text-jade shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]"
                          : "border border-dashed border-line/80 bg-surface-2/40 text-fg-faint",
                      )}>
                      {n ? String(so).repeat(n) : so}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {bd.mui_ten.length > 0 && (
            <svg viewBox="0 0 300 300" className="pointer-events-none absolute inset-2.5 z-0 size-[calc(100%-1.25rem)]" aria-hidden>
              {bd.mui_ten.map((m) => {
                const cap = dauCuoiMuiTen(m.ma);
                if (!cap) return null;
                const [[x1, y1], [x2, y2]] = cap;
                return (
                  <line key={`${m.ma}-${m.trong}`} x1={x1} y1={y1} x2={x2} y2={y2}
                    stroke={m.trong ? "rgb(var(--chuy))" : "rgb(var(--tot))"}
                    strokeWidth={m.trong ? 2.5 : 3.2}
                    strokeDasharray={m.trong ? "6 6" : undefined}
                    strokeLinecap="round"
                    opacity={m.trong ? 0.6 : 0.72} />
                );
              })}
            </svg>
          )}
        </div>
        {bd.so_thieu.length > 0 && <p className="mt-2.5 text-sm text-fg-muted">{c("bd.vang", { ds: bd.so_thieu.join(c("noi_so")) })}</p>}
      </div>
      <div className="space-y-3">
        {bd.mui_ten.length === 0 && <p className="text-sm text-fg-muted">{c("bd.khong_mui_ten")}</p>}
        {bd.mui_ten.map((m) => (
          <article key={`${m.ma}-${m.trong}`} className="glass-read rounded-2xl p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h4 className="font-serif text-lg">{m.ten ?? m.ma}</h4>
              <span className={cn("rounded-full border px-2 py-0.5 text-xs font-semibold", m.trong ? "border-[rgb(var(--chuy)/0.55)] bg-[rgb(var(--chuy)/0.1)] text-[rgb(var(--chuy-chu))]" : "border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] text-[rgb(var(--tot-chu))]")}>{m.ma}</span>
            </div>
            {m.y_nghia && <p className="mt-1 text-sm text-fg-muted">{m.y_nghia}</p>}
            {m.trong
              ? m.goi_y && <p className="mt-1.5 text-sm font-medium text-[rgb(var(--tot-chu))]">{c("bd.goi_y")} {m.goi_y}</p>
              : m.mat_toi && <p className="mt-1.5 text-sm font-medium text-[rgb(var(--chuy-chu))]">{c("bd.mat_toi")} {m.mat_toi}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}

const VI_TRI_NO = new Set(["ngay_sinh", "duong_doi", "su_menh", "linh_hon", "nhan_cach"]);

export function ChiSoPhu({ mo }: { mo: MoRong }) {
  const { c } = useChuThanSo();
  const so = (n: number) => c("phu.so", { so: String(n) });
  const tcn = mo.thang_ca_nhan;
  const muc = [
    tcn?.nghia && { ten: c("phu.thang", { thang: String(tcn.thang), nam: String(tcn.nam) }), tag: so(tcn.so),
      noi: tcn.nghia.chu_de, nen: tcn.nghia.nen, tranh: tcn.nghia.tranh },
    mo.so_ngay_sinh.nghia && { ten: c("phu.ngay_sinh"), tag: so(mo.so_ngay_sinh.so), noi: mo.so_ngay_sinh.nghia },
    mo.so_thai_do.nghia && { ten: c("phu.thai_do"), tag: so(mo.so_thai_do.so), noi: mo.so_thai_do.nghia },
    mo.so_truong_thanh.nghia && { ten: c("phu.truong_thanh"), tag: so(mo.so_truong_thanh.so), noi: mo.so_truong_thanh.nghia },
    ...mo.no_nghiep.map((n) => n.nghia && { ten: n.nghia.ten, tag: c("phu.o", { vt: VI_TRI_NO.has(n.vi_tri) ? c(`no.${n.vi_tri}`) : n.vi_tri }), noi: n.nghia.y_nghia, goi_y: n.nghia.goi_y }),
    mo.bai_hoc_nghiep.length > 0 && {
      ten: c("phu.bai_hoc"), tag: c("phu.so_vang", { ds: mo.bai_hoc_nghiep.map((b) => b.so).join(c("noi_so")) }),
      noi: mo.bai_hoc_nghiep.map((b) => b.nghia).filter(Boolean).join(" "),
    },
  ].filter(Boolean) as { ten: string; tag: string; noi: string; goi_y?: string; nen?: string; tranh?: string }[];
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {muc.map((m, i) => (
        <article key={m.ten + m.tag} className={cn("rounded-xl border border-line/70 bg-bg/40 p-4",
          muc.length % 2 === 1 && i === muc.length - 1 && "md:col-span-2")}>
          <div className="flex items-baseline justify-between gap-3">
            <h4 className="font-serif text-lg">{m.ten}</h4>
            <span className="shrink-0 text-xs text-gold">{m.tag}</span>
          </div>
          <p className="mt-1 text-sm">{m.noi}</p>
          {m.goi_y && <p className="mt-1 text-sm text-jade">{c("bd.goi_y")} {m.goi_y}</p>}
          {m.nen && <p className="mt-1 text-sm"><span className="text-jade">{c("nam.nen")}</span> {m.nen}{m.tranh && <> · <span className="text-cinnabar">{c("nam.tranh")}</span> {m.tranh}</>}</p>}
        </article>
      ))}
      <p className="text-xs text-fg-faint md:col-span-2">
        {c("phu.nguon", { nguon: mo.trich_nguon })}
      </p>
    </div>
  );
}
