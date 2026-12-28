"use client";
// NLTV — "Nhìn lại những năm đã qua" (Tử vi, vi + en). Hai chặng: (1) người xem kể các năm, chưa thấy lá số nói gì; (2) bấm mở →
// lá số nói một lượt, câu trả lời khoá lại, nói thật khớp tới đâu rồi dẫn tới chỗ có ích. Câu trả lời từng năm chỉ ở trên máy.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, History, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePost } from "@/lib/goi-api";
import { cuonToiLuanGiai, useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import { laHoSoTam } from "@/lib/ho-so-tam";
import { docKe, ghiKe, soNam, tongKet, type BanKe, type KeNam, type MucNam, type NhinLai } from "@/lib/nhin-lai-tuvi";
import { cn } from "@/lib/utils";
import { useChuTuVi } from "./chu-tu-vi";

/** Dấu mức: đặc = thuận / vất vả, RỖNG = bình thường (phân biệt được cả khi không thấy màu). */
const LOP: Record<MucNam, string> = { thuan: "border-[rgb(var(--tot-chu))] bg-[rgb(var(--tot-chu))]", can_bang: "border-fg-muted", can_chu_dong: "border-[rgb(var(--chuy-chu))] bg-[rgb(var(--chuy-chu))]" };
const Cham = ({ muc }: { muc: MucNam }) => <span aria-hidden className={cn("inline-block size-2.5 shrink-0 rounded-full border-2", LOP[muc])} />;
const TRONG: BanKe = { ke: {}, xong: false };

export function NhinLaiTuVi({ laSo }: { laSo: { birth_date: string; gender: string } & object }) {
  const { c, en } = useChuTuVi();
  // Theo NGƯỜI, không theo giờ sinh / trường phái: sửa giờ sinh xong thì những năm đã kể được so lại với lá số mới.
  const khoa = `${laSo.birth_date}|${laSo.gender}`;
  const refKhung = useRef<HTMLElement>(null);
  const refKq = useRef<HTMLDivElement>(null);
  const cua = useCuaLuanGiai();
  const [gan, setGan] = useState(false);       // chỉ gọi engine khi khối sắp vào màn hình
  useEffect(() => {
    const el = refKhung.current;
    if (!el || gan) return;
    const io = new IntersectionObserver((ds) => { if (ds.some((x) => x.isIntersecting)) setGan(true); }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [gan]);
  const { data: d, loi, thuLai } = usePost<NhinLai>("/api/tuvi/nhin-lai", gan ? { la_so: laSo } : null);
  const [ban, setBan] = useState<BanKe>(TRONG);
  const [xem, setXem] = useState<number | null>(null);
  useEffect(() => { setBan(docKe(khoa)); setXem(null); }, [khoa]);
  const { ke, xong } = ban;
  const kq = useMemo(() => (d ? tongKet(d, ke) : null), [d, ke]);
  const luu = (moi: BanKe) => { setBan(moi); if (!laHoSoTam()) ghiKe(khoa, moi); };   // khoá mang ngày sinh: hồ sơ tạm chỉ nhớ trong trang
  const chua = d?.cau.find((x) => !ke[x.nam])?.nam ?? null;
  const dang = d?.cau.find((x) => x.nam === (xem ?? chua)) ?? d?.cau[0] ?? null;
  const tra = (t: KeNam) => {
    if (!d || !dang) return;
    const moi: Record<string, KeNam> = { ...ke, [dang.nam]: t };
    luu({ ke: moi, xong: false });
    setXem(d.cau.find((x) => !moi[x.nam])?.nam ?? dang.nam);     // tự sang năm chưa kể
  };
  const mo = () => {
    luu({ ke, xong: true });
    if (kq) ghi("chart_interacted", { mo_dun: "tuvi", kind: "nhin_lai", so_nam: kq.n, khop: kq.khop, muc: kq.ma ?? "chua_du", ...(en ? { ngon_ngu: "en" } : {}) });
    requestAnimationFrame(() => refKq.current?.focus({ preventScroll: false }));
  };
  // Bài luận chưa tải xong (hoặc tải lỗi) → xin tải rồi bài tự tới đúng chương theo #lg-…, như Bản đồ 12 cung; nút không bao giờ im.
  const docMuoiNam = () => {
    if (cua && cua.moDun === "tuvi" && !cua.daTai) {
      history.replaceState(null, "", "#lg-van_han");
      cua.doc();
      requestAnimationFrame(() => cuonToiLuanGiai());
    } else window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "tuvi", ma: "van_han" } }));
  };
  const nhan = (m: string) => d?.lua_chon.find((x) => x.ma === m)?.nhan ?? m;
  const conThieu = d && kq ? d.luat.toi_thieu - kq.n : 0;

  return (
    <section ref={refKhung} id="nhin-lai" aria-labelledby="nhin-lai-td" data-testid="nhin-lai" data-che-noi data-ne-uu-dai className="glass scroll-mt-28 rounded-3xl p-4 sm:p-6 print:hidden">
      <h2 id="nhin-lai-td" className="flex items-center gap-2 font-serif text-2xl"><History className="size-6 shrink-0 text-gold" aria-hidden /> {c("nl.tieu_de")}</h2>
      <p className="mt-1.5 text-sm text-fg-muted">{c("nl.dan")}</p>
      {!d && (loi
        ? <p role="alert" className="mt-4 text-sm text-fg">{loi} <button type="button" onClick={thuLai} className="vung-cham font-semibold text-gold underline-offset-4 hover:underline">{c("nl.thu_lai")}</button></p>
        : <div aria-hidden className="mt-4 h-52 animate-pulse rounded-2xl bg-line/20 motion-reduce:animate-none" />)}
      {d && !d.co_cau_hoi && <p className="mt-4 text-sm text-fg" data-testid="nl-khong-hoi">{d.loi_ly_do}</p>}

      {d?.co_cau_hoi && !xong && dang && (
        <div className="mt-4 max-w-2xl" data-testid="nl-ke">
          <ol className="flex flex-wrap gap-2" aria-label={c("nl.cac_nam")}>
            {d.cau.map((x) => (
              <li key={x.nam}>
                <button type="button" onClick={() => setXem(x.nam)} aria-current={dang.nam === x.nam ? "step" : undefined} data-testid="nl-nam"
                  className={cn("inline-flex min-h-11 items-center gap-1 rounded-full border px-3.5 text-sm tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold",
                    dang.nam === x.nam ? "border-gold bg-gold/15 font-semibold text-fg" : ke[x.nam] ? "border-line text-fg" : "border-dashed border-line text-fg-muted hover:border-gold/60")}>
                  {x.nam}{ke[x.nam] && <Check className="size-3.5" aria-hidden />}
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-3 rounded-2xl border border-line/70 bg-bg/40 p-4" data-testid="nl-cau">
            <p id="nl-hoi" aria-live="polite" className="text-base text-fg">{dang.hoi}</p>
            <div role="group" aria-labelledby="nl-hoi" className="mt-3 grid grid-cols-2 gap-2">
              {d.lua_chon.map((x) => (
                <button key={x.ma} type="button" aria-pressed={ke[dang.nam] === x.ma} onClick={() => tra(x.ma)} data-testid={`nl-tra-${x.ma}`}
                  className={cn("min-h-11 rounded-xl border px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold",
                    ke[dang.nam] === x.ma ? "border-gold bg-gold/15 font-semibold text-fg" : "border-line/70 text-fg-muted hover:border-gold/50 hover:text-fg")}>{x.nhan}</button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {conThieu > 0
              ? <p className="text-sm text-fg-muted" data-testid="nl-con">{chua === null ? c("nl.thieu", { n: String(d.luat.toi_thieu) }) : c("nl.con", { n: String(conThieu) })}</p>
              : <><Button onClick={mo} data-testid="nl-mo">{c("nl.mo")}</Button><span className="text-xs text-fg-faint">{c("nl.mo_dan")}</span></>}
          </div>
        </div>
      )}

      {d?.co_cau_hoi && xong && kq && (
        <div ref={refKq} tabIndex={-1} className="mt-4 scroll-mt-28 space-y-4 outline-none" data-testid="nl-tong" data-ma={kq.ma ?? ""}>
          <div className="min-w-0 rounded-2xl border border-gold/40 bg-gold/[0.06] p-4 sm:p-5">
            {kq.ma && kq.ma !== "mot_kieu" && <p className="font-serif text-xl text-fg" data-testid="nl-diem">{c("nl.khop_so", { khop: String(kq.khop), n: String(kq.n) })}</p>}
            <p className="mt-1 max-w-prose leading-relaxed text-fg" data-testid="nl-ket-luan">{kq.ma ? d.ket_luan[kq.ma] : c("nl.thieu", { n: String(d.luat.toi_thieu) })}</p>
            {kq.ma === "lech" && <a href="#dinh-gio" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold underline-offset-4 hover:underline" data-testid="nl-dinh-gio">{c("nl.dinh_gio")} <ArrowRight className="size-4" aria-hidden /></a>}
            {(kq.ma === "khop" || kq.ma === "nua_nua") && (
              <button type="button" data-testid="nl-muoi-nam" onClick={docMuoiNam}
                className="mt-2 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold underline-offset-4 hover:underline">{c("nl.muoi_nam")} <ArrowRight className="size-4" aria-hidden /></button>
            )}
            <button type="button" data-testid="nl-lam-lai" onClick={() => { luu(TRONG); setXem(null); }}
              className="flex min-h-11 items-center gap-1.5 text-xs text-fg-muted hover:text-fg"><RotateCcw className="size-3.5" aria-hidden /> {c("nl.lam_lai")}</button>
            <details className="text-xs text-fg-muted"><summary className="vung-cham cursor-pointer select-none hover:text-fg">{c("nl.cach_tinh")}</summary><p className="mt-1 max-w-prose leading-relaxed">{d.cach_tinh}</p></details>
          </div>
          <div className="min-w-0">
            <ul className="grid gap-2 md:grid-cols-2">
              {d.cau.map((x) => {
                const k = ke[x.nam], trung = soNam(k, x.muc) === "khop";
                return (
                  <li key={x.nam} data-testid="nl-dong" data-so={soNam(k, x.muc) ?? "bo"} className={cn("rounded-xl border p-3", trung ? "border-jade/50 bg-jade/10" : "border-line/60 bg-bg/40")}>
                    <p className="flex items-center justify-between gap-2"><b className="font-serif text-lg font-normal tabular-nums text-fg">{x.nam}</b>
                      {trung && <span className="inline-flex items-center gap-1 text-xs font-semibold text-jade"><Check className="size-3.5" aria-hidden /> {c("nl.trung")}</span>}</p>
                    <p className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-fg-muted">
                      <span className="inline-flex items-center gap-1.5">{c("nl.ban_ke")}: {k && k !== "khong_nho" && <Cham muc={k} />} <span className="text-fg">{k ? nhan(k) : "–"}</span></span>
                      <span className="inline-flex items-center gap-1.5">{c("nl.la_so")}: <Cham muc={x.muc} /> <span className="text-fg">{nhan(x.muc)}</span></span>
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-fg">{x.loi}</p>
                  </li>
                );
              })}
            </ul>
            <details className="mt-2 text-xs text-fg-muted"><summary className="vung-cham cursor-pointer select-none hover:text-fg">{c("nl.vi_sao")}</summary>
              <p className="mt-1">{c("nl.vi_sao_dan")}</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">{d.cau.flatMap((x) => x.can_cu.slice(0, 1).map((t) => <li key={`${x.nam}${t}`}>{t}</li>))}</ul></details>
          </div>
        </div>
      )}
      {d?.co_cau_hoi && <p className="mt-3 text-xs text-fg-faint">{c("nl.rieng_tu")}</p>}
    </section>
  );
}
