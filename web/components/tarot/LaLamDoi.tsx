"use client";
// DOI — "Lá nào làm đổi câu trả lời?": các lá quyết định kết luận, lá nào đảo chiều thì kết luận đổi, và ô đối chiếu với đời thật.
// Mọi kết quả engine tính sẵn (`thu`); component chỉ tra, không gọi mạng, không lưu lựa chọn.
import { useState } from "react";
import { ArrowRight, Scale } from "lucide-react";
import { MatTruoc } from "./LaBai";
import { D } from "@/components/khung/cau";
import { useChuTarot } from "./chu-tarot";
import { ghi } from "@/lib/do-luong";
import type { LaBoBai, LaDoi } from "@/lib/tarot-chung";
import { cn } from "@/lib/utils";

export function LaLamDoi({ d, boLa }: { d: LaDoi; boLa: Record<string, LaBoBai> }) {
  const { c, en, la: chuLa } = useChuTarot();
  const [dao, setDao] = useState<boolean[]>(() => d.la.map(() => false));
  const [cuoi, setCuoi] = useState<number | null>(null);   // kết quả hiện ngay dưới nút vừa bấm (điện thoại: không phải cuộn tìm)
  const moi = d.thu[dao.map((x) => (x ? "1" : "0")).join("")] ?? d.ket_luan;
  const bam = (i: number) => {
    const sau = dao.map((x, k) => (k === i ? !x : x));
    setDao(sau); setCuoi(i);
    ghi("chart_interacted", { mo_dun: "tarot", kind: "la_lam_doi", muc: d.muc, doi: d.thu[sau.map((x) => (x ? "1" : "0")).join("")] !== d.ket_luan, ...(en ? { ngon_ngu: "en" } : {}) });
  };
  const ten = d.ten_ket_luan;
  return (
    <section aria-labelledby="la-lam-doi-td" className="mt-4 rounded-2xl border border-line/70 bg-bg/40 p-4 sm:p-5" data-testid="la-lam-doi" data-muc={d.muc}>
      <h3 id="la-lam-doi-td" className="flex items-center gap-2 text-lg"><Scale className="size-5 shrink-0 text-gold" aria-hidden /> {c("doi.tieu_de")}</h3>
      <p className="mt-2 leading-relaxed text-fg" data-testid="doi-loi">{d.loi}</p>
      <p className="mt-1 text-sm text-fg-muted print:hidden">{c("doi.thu")}</p>
      <ul className="mt-4 space-y-3">
        {d.la.map((x, i) => {
          const lb = boLa[x.la.id];
          return (
            <li key={x.so} className={cn("rounded-xl border p-3 sm:p-4", x.doi ? "border-gold/50 bg-gold/5" : "border-line/60")} data-testid="doi-la" data-la={x.la.id} data-doi={x.doi ? 1 : 0}>
              <div className="flex gap-3 sm:gap-4">
                {lb && <div className="w-16 shrink-0 sm:w-20"><MatTruoc la={lb} nguoc={Boolean(x.la.nguoc)} nhanNguoc={chuLa.nhan_nguoc} /></div>}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-fg-faint">{x.vi_tri}</p>
                  <h4 className="font-serif text-lg text-fg">{x.la.ten}{x.la.nguoc && !x.la.ten.includes(chuLa.nguoc.trim()) ? chuLa.nguoc : ""}</h4>
                  {x.doi && <p className="mt-0.5 text-xs font-semibold text-gold">{c("doi.nhan_doi")}</p>}
                  <p className="mt-1.5 text-sm leading-relaxed text-fg">{x.loi}</p>
                </div>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm leading-relaxed">
                <div><dt className="inline text-fg-faint">{c("doi.dang")}{D(": ")}</dt><dd className="inline text-fg">{x.dang.join(D(", "))}</dd></div>
                <div><dt className="inline text-fg-faint">{c("doi.khac")}{D(": ")}</dt><dd className="inline text-fg">{x.khi_khac}</dd></div>
              </dl>
              {x.nen && <p className="mt-2 text-sm text-fg-muted">{x.nen}</p>}
              <button type="button" aria-pressed={dao[i]} aria-label={c("doi.nut_aria", { ten: x.la.ten })} onClick={() => bam(i)} data-testid="doi-nut"
                className={cn("mt-3 min-h-11 rounded-full border px-4 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold print:hidden",
                  dao[i] ? "border-gold bg-gold/15 font-semibold text-fg" : "border-line text-fg-muted hover:border-gold/60 hover:text-fg")}>{c("doi.nut")}</button>
              <div aria-live="polite" className="print:hidden">
                {cuoi === i && dao.some(Boolean) && (
                  <div className="mt-3 rounded-xl border border-gold/40 bg-gold/5 p-3 sm:p-4" data-testid="doi-ket-qua" data-kq={moi}>
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span className={cn("rounded-full border border-line px-3 py-1", moi !== d.ket_luan && "text-fg-muted line-through")}>{ten[d.ket_luan]}</span>
                      {moi !== d.ket_luan && <><ArrowRight className="size-4 text-gold" aria-hidden /><span className="rounded-full border border-gold px-3 py-1 text-fg">{ten[moi]}</span></>}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-fg">{c(moi === d.ket_luan ? "doi.giu" : "doi.thanh", { a: ten[d.ket_luan], b: ten[moi] })}</p>
                    <p className="mt-1 text-xs text-fg-faint">{c("doi.ranh_gioi")}</p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <details className="mt-3 text-xs text-fg-faint"><summary className="vung-cham cursor-pointer select-none hover:text-fg-muted">{c("doi.cach_tinh")}</summary><p className="mt-1">{d.cach_tinh}</p></details>
    </section>
  );
}
