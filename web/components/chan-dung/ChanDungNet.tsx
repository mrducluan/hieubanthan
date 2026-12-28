"use client";
// CD-3 — khối đầu bài Chân dung tổng hợp: câu chân dung + "bản đồ nét" (sáu cặp nét đối nhau, mỗi cách xem đứng về phía nào).
// Web CHỈ VẼ khối `chan_dung_net` engine trả (đếm cách xem, tỉ lệ người có nét đều do engine tính). Không điểm số, không màu đỏ;
// bên nhiều cách nhắc hơn tô đậm, mỗi ô ghi tên tắt của cách xem nên không phải đoán theo màu.
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { ghi } from "@/lib/do-luong";
import { useChuChanDung } from "./chu-chan-dung";

type Ben = { ma: string; ten: string; mon: string[] };
export interface ChanDungNetDL {
  cau: string[]; cach: { ma: string; ten: string }[];
  net: { ma: string; ten: string; mon: string[]; so_cach: number; phan_tram: number | null }[];
  truc: { ma: string; trai: Ben; phai: Ben }[]; hai_mat: string[];
}

export function ChanDungNet({ d, ten, className }: { d: ChanDungNetDL; ten?: string | null; className?: string }) {
  const { t } = useChuChanDung();
  const daGhi = useRef(false);
  useEffect(() => {
    if (daGhi.current) return;
    daGhi.current = true;
    ghi("chart_interacted", { mo_dun: "chan_dung", kind: "chan_dung_net_xem", muc: `${d.cach.length}.${d.net.length}` });
  }, [d]);
  const tat = (m: string) => t(`net.tat_${m}` as Parameters<typeof t>[0]);
  const tenCach = (m: string) => d.cach.find((c) => c.ma === m)?.ten ?? m;
  return (
    <section aria-labelledby="chan-dung-net" data-testid="chan-dung-net"
      className={cn("relative overflow-hidden rounded-3xl border border-gold/45 bg-gradient-to-br from-gold/[0.09] via-surface/70 to-bg/40 p-5 sm:p-8", className)}>
      <h2 id="chan-dung-net" className="eyebrow text-gold">{ten ? t("net.cua", { ten }) : t("net.cua_ban")}</h2>
      <p className="mt-2 max-w-3xl font-serif text-2xl leading-snug text-fg sm:text-3xl" data-testid="cdn-cau">{d.cau[0]}</p>
      {d.cau.length > 1 && <p className="mt-2 max-w-3xl text-base leading-relaxed text-fg-muted sm:text-lg">{d.cau.slice(1).join(" ")}</p>}
      {d.net.some((n) => n.phan_tram !== null) && (
        <ul className="mt-4 flex flex-wrap gap-2" data-testid="cdn-net">
          {d.net.filter((n) => n.phan_tram !== null).map((n) => (
            <li key={n.ma} className="rounded-2xl border border-line/70 bg-bg/60 px-3.5 py-2">
              <span className="block font-medium text-fg">{n.ten}</span>
              <span className="block text-sm text-fg-muted">{t("net.hiem", { so: String(n.so_cach), pt: String(n.phan_tram) })}</span>
            </li>
          ))}
        </ul>
      )}
      <h3 className="mt-6 font-serif text-lg text-fg">{t("net.ban_do")}</h3>
      <p className="mt-0.5 max-w-2xl text-sm text-fg-muted">{t("net.ban_do_mo_ta")}</p>
      <ul className="mt-3 divide-y divide-line/50 rounded-2xl border border-line/60 bg-bg/50 px-3.5 sm:px-5" data-testid="cdn-ban-do">
        {d.truc.map((x) => {
          const a = x.trai.mon.length, b = x.phai.mon.length;
          return (
            <li key={x.ma} data-truc={x.ma} className="grid grid-cols-2 items-center gap-y-1.5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <Nhan b={x.trai} dam={a > b} className="pr-2" doc={x.trai.mon.map(tenCach)} />
              <Nhan b={x.phai} dam={b > a} className="pl-2 text-right sm:order-last" doc={x.phai.mon.map(tenCach)} />
              <O mon={x.trai.mon} dam={a >= b} tat={tat} className="justify-end border-r-2 border-gold/50 pr-2" />
              <O mon={x.phai.mon} dam={b >= a} tat={tat} className="pl-2" />
            </li>
          );
        })}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted" data-testid="cdn-chu-thich">
        {d.cach.map((c) => <span key={c.ma}><b className="font-semibold text-fg">{tat(c.ma)}</b> {c.ten}</span>)}
      </p>
    </section>
  );
}

function Nhan({ b, dam, doc, className }: { b: Ben; dam: boolean; doc: string[]; className?: string }) {
  return (
    <span className={cn("text-sm leading-snug sm:text-base", dam ? "font-semibold text-fg" : "text-fg-muted", className)}>
      {b.ten}<span className="sr-only">: {doc.length ? doc.join(", ") : "0"}</span>
    </span>
  );
}

function O({ mon, dam, tat, className }: { mon: string[]; dam: boolean; tat: (m: string) => string; className?: string }) {
  return (
    <span aria-hidden className={cn("flex min-h-7 items-center gap-1", className)}>
      {mon.map((m) => (
        <span key={m} data-mon={m} className={cn("inline-flex h-6 min-w-6 items-center justify-center rounded-md border px-0.5 text-[0.7rem] font-semibold sm:min-w-8",
          dam ? "border-gold bg-gold/25 text-fg" : "border-line bg-surface/70 text-fg-muted")}>{tat(m)}</span>
      ))}
    </span>
  );
}
