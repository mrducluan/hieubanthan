"use client";
// LA-UI (2026-11-16, chủ dự án yêu cầu) — lịch của MỘT NĂM ÂM: xem từng tháng âm (lưới 7 cột theo thứ, số lớn là ngày âm,
// số nhỏ là ngày dương) hoặc cả năm (12–13 thẻ tháng, mỗi thẻ một dải 29 / 30 vạch từ mùng 1 tới cuối tháng). Chọn trong 3
// phương án agent dựng: A "tờ lịch tháng âm" (chọn) · B "bảng trăng 30 cột" (ô 18px, điện thoại không bấm được ngày, không
// có thứ) · C "lịch treo tường dương – âm" (trùng lịch tháng của /xem-ngay-tot, tháng dương bị cắt ở hai đầu năm âm).
// Mượn của B dải vạch theo ngày âm cho thẻ năm, của C ô tra theo ngày dương. Mọi dữ kiện do engine tính
// (`/v1/lich/nam-ngay/{năm}`): web chỉ vẽ, không tự đổi lịch. `homNay` do máy chủ truyền (giờ Việt Nam) → không lệch hydrate.
// Đo: chart_interacted{mo_dun: "lich_am", kind: chon_thang | xem_nam | chon_ngay | tra_ngay | hom_nay | mo_ngay}.
import { useMemo, useRef, useState, type ReactNode } from "react";
import { D, keNgang, maHien } from "@/components/khung/cau";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/khung/Lien";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { dinhNgay } from "@/lib/dinh-dang";
import { ghi } from "@/lib/do-luong";
import { useLinkLich } from "@/components/hoang-lich/chu-lich";
import type { LichNgay, NgayAm, ThangAmNgay } from "@/lib/lich-am";

const THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const THU_DAI = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"];
/** Tên thứ theo ngôn ngữ trang (0 = thứ Hai) — chỉ bản khác tiếng Việt. */
const tenThu = (i: number, kieu: "short" | "long") => new Intl.DateTimeFormat(maHien() === "en" ? "en-US" : maHien(), { weekday: kieu, timeZone: "UTC" }).format(Date.UTC(2024, 0, 1 + i));
const BAY = [0, 1, 2, 3, 4, 5, 6];
const dmy = (iso: string, en = false) => {
  return en ? dinhNgay(iso, maHien(), "ngan") : iso.split("-").reverse().join("/");
};
const dm = (iso: string, en = false) => {
  const m = Number(iso.slice(5, 7)), dd = Number(iso.slice(8));
  return en ? dinhNgay(iso, maHien(), "ngay_thang_ngan") : `${dd}/${m}`;
};
const tenNgan = (t: ThangAmNgay, en = false) => (en ? D("M{0}", t.thang) : t.thang === 1 ? "Giêng" : t.thang === 12 ? "Chạp" : String(t.thang));
const ngayAmChu = (a: number, en = false) => (en ? D("Day {0}", a) : a <= 10 ? `Mùng ${a}` : a === 15 ? "Rằm" : `Ngày ${a}`);
const tenThangEn = (t: ThangAmNgay) => (t.nhuan ? D("Leap Lunar Month {0}", t.thang) : D("Lunar Month {0}", t.thang));
/** Tên lễ gọn cho chip / thẻ năm: bỏ phần trong ngoặc ("Tết Nguyên đán (mùng 1 Tết)" → "Tết Nguyên đán"). */
const leGon = (s: string) => s.replace(/\s*\(.*\)$/, "");
const ghiDo = (kind: string, them: Record<string, unknown> = {}) => ghi("chart_interacted", { mo_dun: "lich_am", kind, ...them });

type Vi = { t: number; n: number };   // chỉ số tháng trong d.thang, chỉ số ngày trong tháng

/** `chon`: ngày mở sẵn (mặc định hôm nay). `dangXem`: ngày của trang đang đọc (Xem ngày tốt) — thẻ ngày không link lại chính
 *  nó. `lienKet`: ô ngày là link tới trang ngày (giữ liên kết nội bộ tháng → ngày của lịch cũ; bấm thường vẫn chọn tại chỗ). */
export function LichAmNam({ d, homNay, className, chon: ngayMo, dangXem, lienKet, cheBanDau = "thang", anNutChe }: {
  d: LichNgay; homNay: string; className?: string; chon?: string; dangXem?: string; lienKet?: boolean;
  /** Cách xem lúc mở (mặc định từng tháng). */ cheBanDau?: "thang" | "nam";
  /** Ẩn nút "Tháng | Cả năm" (khi bên ngoài đã có tab chọn năm; trong cách xem tháng có nút "← Cả năm" quay lại). */ anNutChe?: boolean;
}) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en";
  const thuNgan = en ? BAY.map((i) => tenThu(i, "short")) : THU;
  const viTri = useMemo(() => {
    const m = new Map<string, Vi>();
    d.thang.forEach((t, i) => t.ngay.forEach((n, j) => m.set(n.d, { t: i, n: j })));
    return m;
  }, [d]);
  const coHomNay = viTri.has(homNay);
  const [vi, setVi] = useState<Vi>(() => (ngayMo ? viTri.get(ngayMo) : undefined) ?? viTri.get(homNay) ?? { t: 0, n: 0 });
  const [che, setChe] = useState<"thang" | "nam">(cheBanDau);
  const dai = useRef<HTMLDivElement>(null);
  const thang = d.thang[vi.t]!, ngay = thang.ngay[vi.n]!;
  const tiet = useMemo(() => new Map(d.tiet_khi.map((x) => [x.ngay, x])), [d]);

  const chon = (v: Vi, kind?: string) => { setVi(v); setChe("thang"); if (kind) ghiDo(kind, { thang: d.thang[v.t]!.thang }); };
  const chonThang = (i: number, kind = "chon_thang") => {
    const t = d.thang[i]!;
    const j = t.ngay.findIndex((n) => n.d === homNay);
    chon({ t: i, n: j >= 0 ? j : 0 }, kind);
    requestAnimationFrame(() => dai.current?.querySelector<HTMLElement>(`[data-thang="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "center" }));
  };
  const buoc = (k: number) => {
    let { t, n } = vi;
    n += k;
    if (n < 0) { if (t === 0) return; t -= 1; n = d.thang[t]!.ngay.length - 1; }
    else if (n >= thang.ngay.length) { if (t === d.thang.length - 1) return; t += 1; n = 0; }
    chon({ t, n });
  };
  const suKien = thang.ngay.filter((n) => n.le?.length || n.tiet);
  const dau = thang.ngay[0]!.thu;   // ô trống trước mùng 1

  return (
    <section aria-labelledby="lich-am-nam" data-testid="lich-am-nam"
      className={`glass relative overflow-hidden rounded-3xl p-3 sm:p-6 ${className ?? ""}`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" aria-hidden />
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 id="lich-am-nam" className="font-serif text-2xl leading-tight">{en ? D("Lunar Calendar {0} ({1})", d.nam, d.can_chi) : `Lịch âm năm ${d.can_chi} ${d.nam}`}</h2>
          <p className="mt-1 text-xs tabular-nums text-fg-faint">
            {dmy(d.tet, en)} → {dmy(d.thang[d.thang.length - 1]!.cuoi, en)} · {en ? D("{0} days · {1} lunar months", d.so_ngay, d.thang.length) : `${d.so_ngay} ngày · ${d.thang.length} tháng âm`}
            {d.thang_nhuan ? (en ? D(" · leap month {0}", d.thang_nhuan) : ` · nhuận tháng ${d.thang_nhuan}`) : ""}
          </p>
        </div>
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
          {anNutChe ? (che === "thang" && cheBanDau === "nam" && (
            <button type="button" onClick={() => { setChe("nam"); ghiDo("xem_nam"); }} data-testid="lich-am-ve-ca-nam"
              className="min-h-11 whitespace-nowrap rounded-full border border-line px-4 text-sm text-fg-muted hover:text-fg">{en ? D("← Full year") : "← Cả năm"}</button>
          )) : (
          <div className="inline-flex rounded-full border border-line bg-bg/60 p-[3px]" role="group" aria-label={en ? D("Calendar view") : "Cách xem lịch"}>
            {([[ "thang", en ? D("Month") : "Tháng" ], [ "nam", en ? D("Year") : "Cả năm" ]] as const).map(([k, ten]) => (
              <button key={k} type="button" aria-pressed={che === k} data-testid={`lich-am-che-${k}`}
                onClick={() => { setChe(k); if (k === "nam") ghiDo("xem_nam"); }}
                className={`min-h-11 rounded-full px-4 text-sm sm:min-h-9 ${che === k ? "bg-surface-2 text-fg shadow-[inset_0_0_0_1px_rgb(var(--gold)/0.45)]" : "text-fg-muted hover:text-fg"}`}>{ten}</button>
            ))}
          </div>
          )}
          {coHomNay && (
            <button type="button" onClick={() => { const v = viTri.get(homNay)!; chon(v, "hom_nay"); }} data-testid="lich-am-hom-nay"
              className="min-h-11 whitespace-nowrap rounded-full border border-gold/50 px-4 text-sm text-gold hover:bg-gold/10">{en ? D("Today") : "Hôm nay"}</button>
          )}
        </div>
      </div>

      {/* Thanh tháng âm: Giêng … Chạp (đủ / thiếu / nhuận) — có ở cả hai cách xem. */}
      <div ref={dai} className="-mx-3 mt-3 flex gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:thin] sm:-mx-6 sm:px-6" role="group" aria-label={en ? D("Select lunar month") : "Chọn tháng âm"}>
        {d.thang.map((t, i) => {
          const dang = che === "thang" && i === vi.t, nay = coHomNay && viTri.get(homNay)!.t === i;
          const tenT = en ? tenThangEn(t) : t.ten;
          return (
            <button key={`${t.thang}${t.nhuan ? "n" : ""}`} type="button" data-thang={i} aria-pressed={dang} onClick={() => chonThang(i)}
              aria-label={en ? D("{0}, {1}-day month, starts {2}{3}", tenT, t.so_ngay, dmy(t.mung_mot, true), nay ? D(", current month") : "") : `${t.ten}, ${t.so_ngay === 30 ? "tháng đủ" : "tháng thiếu"}, từ ${dmy(t.mung_mot)}${nay ? ", tháng này" : ""}`}
              className={`flex min-h-[3.1rem] min-w-[3.1rem] shrink-0 flex-col items-center justify-center rounded-2xl border px-2 ${dang ? "border-gold/55 bg-surface-2 text-gold" : "border-transparent text-fg-muted hover:border-line"}`}>
              <span className="font-serif text-base leading-tight">{tenNgan(t, en)}{nay && <span className="ml-1 inline-block size-[5px] rounded-full bg-gold align-middle" aria-hidden />}</span>
              <span className={`text-[11px] leading-tight ${t.nhuan ? "text-moon" : "text-fg-faint"}`}>
                {en ? (t.nhuan ? D("leap") : D("{0}d", t.so_ngay)) : (t.nhuan ? "nhuận" : t.so_ngay === 30 ? "đủ" : "thiếu")}
              </span>
            </button>
          );
        })}
      </div>

      {che === "thang" ? (
        <div data-testid="lich-am-thang">
          <div className="mt-2 flex items-start gap-2.5">
            <button type="button" onClick={() => chonThang(vi.t - 1)} disabled={vi.t === 0} aria-label={en ? D("Previous lunar month") : "Tháng âm trước"}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-fg-muted enabled:hover:border-gold/50 enabled:hover:text-gold disabled:opacity-30"><ChevronLeft className="size-5" aria-hidden /></button>
            <div className="min-w-0 flex-1 text-center">
              <h3 className="font-serif text-[1.6rem] leading-tight" aria-live="polite">{en ? tenThangEn(thang) : thang.ten} <span className="text-gold">· {thang.can_chi}</span></h3>
              <p className="mt-1 text-[13px] tabular-nums text-fg-muted">{en ? D("Solar {0} – {1}", dmy(thang.mung_mot, true), dmy(thang.cuoi, true)) : `Dương lịch ${dmy(thang.mung_mot)} – ${dmy(thang.cuoi)}`}</p>
            </div>
            <button type="button" onClick={() => chonThang(vi.t + 1)} disabled={vi.t === d.thang.length - 1} aria-label={en ? D("Next lunar month") : "Tháng âm sau"}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-fg-muted enabled:hover:border-gold/50 enabled:hover:text-gold disabled:opacity-30"><ChevronRight className="size-5" aria-hidden /></button>
          </div>
          <p className="mt-3 flex flex-wrap justify-center gap-1.5 text-xs">
            <span className={`rounded-full border px-2.5 py-0.5 ${thang.so_ngay === 30 ? "border-gold/40 text-gold" : "border-line text-fg-muted"}`}>
              {en ? D("{0} · {1} days", thang.so_ngay === 30 ? D("Full month") : D("Short month"), thang.so_ngay) : (thang.so_ngay === 30 ? "Tháng đủ · 30 ngày" : "Tháng thiếu · 29 ngày")}
            </span>
            {thang.nhuan && <span className="rounded-full border border-moon/45 px-2.5 py-0.5 text-moon">{en ? D("Leap month") : "Tháng nhuận"}</span>}
            <span className="rounded-full border border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] px-2.5 py-0.5 text-fg-muted"><b className="text-[rgb(var(--tot-chu))]">{thang.so_hoang_dao}</b> {en ? D("Yellow Path days") : "ngày hoàng đạo"}</span>
            {thang.so_dep > 0 && <span className="rounded-full border border-gold/45 bg-gold/10 px-2.5 py-0.5 font-medium text-gold">✦ {en ? D("{0} auspicious days", thang.so_dep) : `${thang.so_dep} ngày đẹp`}</span>}
          </p>
          {suKien.length > 0 && (
            <ul className="-mx-3 mt-3 flex gap-1.5 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
              aria-label={en ? D("Holidays and solar terms in {0}", tenThangEn(thang)) : `Ngày lễ và tiết khí trong ${thang.ten.replace(/^Tháng/, "tháng")}`}>
              {suKien.map((n) => (
                <li key={n.d} className="shrink-0">
                  <button type="button" onClick={() => chon({ t: vi.t, n: n.a - 1 }, "chon_ngay")}
                    className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl border border-line bg-surface-2/70 px-3 text-[13px] hover:border-gold/50 sm:min-h-8">
                    <span className={`tabular-nums ${n.le?.length ? "text-gold" : "text-moon"}`}>{en ? D("Day {0}", n.a) : (n.a <= 10 ? `Mùng ${n.a}` : `Ngày ${n.a}`)}</span>
                    <span>{[...(n.le ?? []).map(leGon), ...(n.tiet ? [en ? n.tiet : `tiết ${n.tiet}`] : [])].join(" · ")}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_15.5rem] md:items-start md:gap-5">
            <div>
              <div className="grid grid-cols-7 gap-[3px] text-center text-[11px] uppercase tracking-wider text-fg-faint sm:gap-[5px]" aria-hidden>
                {thuNgan.map((x) => <span key={x} className="pb-1.5">{x}</span>)}
              </div>
              <ol className="grid grid-cols-7 gap-[3px] sm:gap-[5px]" data-testid="lich-am-luoi">
                {Array.from({ length: dau }, (_, i) => <li key={`r${i}`} aria-hidden />)}
                {thang.ngay.map((n, j) => <ONgay key={n.d} n={n} ks={d.khong_son} en={en} chon={j === vi.n} nay={n.d === homNay} lienKet={lienKet} onClick={() => chon({ t: vi.t, n: j }, "chon_ngay")} />)}
              </ol>
            </div>
            <TheNgayAm n={ngay} thang={thang} nam={d} en={en} nay={ngay.d === homNay} dangXem={ngay.d === dangXem} tiet={tiet.get(ngay.d)} truoc={() => buoc(-1)} sau={() => buoc(1)}
              dauNam={vi.t === 0 && vi.n === 0} cuoiNam={vi.t === d.thang.length - 1 && vi.n === thang.ngay.length - 1} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line/60 pt-3 text-xs text-fg-muted">
            <label htmlFor="lich-am-tra" className="text-fg-muted">{en ? D("Look up by solar date:") : "Tra theo ngày dương lịch:"}</label>
            <input id="lich-am-tra" type="date" min={d.tet} max={d.thang[d.thang.length - 1]!.cuoi} value={ngay.d} data-testid="lich-am-tra"
              onChange={(e) => { const v = viTri.get(e.target.value); if (v) chon(v, "tra_ngay"); }}
              className="min-h-11 rounded-lg border border-line bg-bg/60 px-2 text-sm text-fg sm:min-h-9" />
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1.5 text-xs text-fg-muted" aria-label={en ? D("Legend") : "Chú thích"}>
            <li className="inline-flex items-center gap-1.5"><span className="font-serif text-[15px] font-semibold text-[rgb(var(--tot-chu))]" aria-hidden>7</span>{en ? D("Gold number: Yellow Path") : "Số xanh: hoàng đạo"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="text-gold" aria-hidden>✦</span>{en ? D("Auspicious day") : "Ngày đẹp"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-[9px] rounded-full border-[1.5px] border-moon" aria-hidden />{en ? D("1st lunar day") : "Mùng 1"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-[9px] rounded-full bg-moon" aria-hidden />{en ? D("Full moon (15th)") : "Rằm"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-[3px] w-[11px] rounded bg-gold" aria-hidden />{en ? D("Festival") : "Ngày lễ"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-[3px] w-[11px] rounded bg-moon" aria-hidden />{en ? D("Solar term") : "Tiết khí"}</li>
            {coHomNay && <li className="inline-flex items-center gap-1.5"><span className="size-[13px] rounded shadow-[inset_0_0_0_1.5px_rgb(var(--gold))]" aria-hidden />{en ? D("Today") : "Hôm nay"}</li>}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-fg-faint">{d.chu_thich}</p>
        </div>
      ) : (
        <div data-testid="lich-am-ca-nam">
          <ul className="mt-2 grid grid-cols-2 gap-2.5 md:grid-cols-3">
            {d.thang.map((t, i) => <TheThang key={`${t.thang}${t.nhuan ? "n" : ""}`} t={t} en={en} homNay={homNay} onClick={() => chonThang(i, "chon_thang")} />)}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-x-3.5 gap-y-1.5 border-t border-line/60 pt-3 text-xs text-fg-muted" aria-label={en ? D("Legend") : "Chú thích"}>
            <li className="inline-flex items-center gap-1.5"><span className="h-3 w-[5px] rounded-sm bg-[rgb(var(--tot))]" aria-hidden />{en ? D("Yellow Path") : "Hoàng đạo"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-3 w-[5px] rounded-sm bg-gold" aria-hidden />{en ? D("Auspicious") : "Ngày đẹp"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-3 w-[5px] rounded-sm bg-fg-faint/30" aria-hidden />{en ? D("Regular day") : "Ngày thường"}</li>
            <li className="inline-flex items-center gap-1.5"><span className="size-[7px] rounded-full bg-moon" aria-hidden />{en ? D("Full moon") : "Rằm"}</li>
            <li>{en ? D("Each bar is one lunar day from day 1 to month-end. Click any month to open its grid.") : "Mỗi vạch là một ngày âm, từ mùng 1 tới cuối tháng. Bấm một tháng để mở tờ lịch."}</li>
          </ul>
        </div>
      )}
    </section>
  );
}

function ONgay({ n, ks, en, chon, nay, lienKet, onClick }: { n: NgayAm; /** Tên tập quán ngày âm đuôi 9, 0 (chỉ bản có tục này). */ ks?: string; en: boolean; chon: boolean; nay: boolean; lienKet?: boolean; onClick: () => void }) {
  const dauThangDuong = n.d.endsWith("-01");
  // Người Hàn sống theo ngày dương: số lớn là ngày dương, số nhỏ là ngày âm.
  const duongTruoc = useNgonNgu().ban?.ma === "ko";
  const ngayUrl = useLinkLich().ngay(n.d);
  const nhan = en
    ? D("Lunar {0}, {1} {2}, {3}{4}{5}{6}{7}", ngayAmChu(n.a, true), tenThu(n.thu, "long"), dmy(n.d, true), n.hd ? D("Yellow Path") : D("Black Path"), n.dep ? D(", auspicious") : "", n.le?.length ? ", " + keNgang(n.le) : "", n.tiet ? D(", solar term {0}", n.tiet) : "", nay ? D(", today") : "") + (n.ks && ks ? `, ${ks}` : "")
    : `${ngayAmChu(n.a)} âm lịch, ${THU_DAI[n.thu]} ${dmy(n.d)}, ${n.hd ? "hoàng đạo" : "hắc đạo"}${n.dep ? ", ngày đẹp" : ""}`
      + `${n.le?.length ? ", " + keNgang(n.le) : ""}${n.tiet ? `, tiết ${n.tiet}` : ""}${nay ? ", hôm nay" : ""}`;
  return (
    <li>
      <Nut lienKet={lienKet} href={ngayUrl} onClick={onClick} chon={chon} nay={nay} nhan={nhan} d={n.d}
        className={`relative flex min-h-[3.75rem] w-full flex-col items-center justify-center rounded-xl border px-0.5 pb-3 pt-4 transition-colors sm:min-h-[4.25rem]
          ${chon ? "border-fg bg-surface-2" : n.le?.length ? "border-gold/40 bg-gold/[0.06] hover:border-gold/70" : "border-line/55 bg-bg/30 hover:border-fg-muted/50"}
          ${nay ? "shadow-[inset_0_0_0_1.5px_rgb(var(--gold))]" : ""}`}>
        {nay && <span className="absolute -top-[7px] left-1 rounded-md bg-gold px-1 text-[11px] font-semibold leading-[1.15] text-[rgb(var(--gold-fg))]" aria-hidden>{en ? D("Today") : "Nay"}</span>}
        {(n.a === 1 || n.a === 15) && <span className={`absolute left-[5px] size-[9px] rounded-full border-[1.5px] border-moon ${nay ? "top-[9px]" : "top-1"} ${n.a === 15 ? "bg-moon shadow-[0_0_8px_rgb(var(--moon)/0.7)]" : ""}`} aria-hidden />}
        <span className="absolute right-[5px] top-1 text-[11px] leading-none tabular-nums text-fg-faint" aria-hidden>
          {duongTruoc ? <span className="text-moon">{n.a}</span> : en ? (dauThangDuong ? dm(n.d, true) : Number(n.d.slice(8)))
            : <>{Number(n.d.slice(8))}<span className={dauThangDuong ? "" : "hidden sm:inline"}>/{Number(n.d.slice(5, 7))}</span></>}
        </span>
        <span className={`font-serif text-[1.3rem] leading-none sm:text-2xl ${n.hd ? "font-semibold text-[rgb(var(--tot-chu))]" : "text-fg"}`} aria-hidden>{duongTruoc ? (dauThangDuong ? <span className="text-lg">{dm(n.d, true)}</span> : Number(n.d.slice(8))) : n.a}</span>
        <span className="absolute bottom-1 left-[5px] flex gap-[3px]" aria-hidden>
          {n.le?.length ? <span className="h-[3px] w-2.5 rounded bg-gold" /> : null}
          {n.tiet ? <span className="h-[3px] w-2.5 rounded bg-moon" /> : null}
          {n.ks && ks ? <span className="size-1.5 rounded-full border border-jade bg-jade" /> : null}
        </span>
        {n.dep && <span className="absolute bottom-0.5 right-1 text-[11px] leading-none text-gold" aria-hidden>✦</span>}
      </Nut>
    </li>
  );
}

/** Ô ngày: nút (mặc định) hoặc link tới trang ngày — bấm thường vẫn chọn tại chỗ, bấm kèm Ctrl/Cmd/giữa mở trang ngày. */
function Nut({ lienKet, href, onClick, chon, nay, nhan, d, className, children }: {
  lienKet?: boolean; href: string; onClick: () => void; chon: boolean; nay: boolean; nhan: string; d: string; className: string; children: ReactNode;
}) {
  if (!lienKet) {
    return <button type="button" onClick={onClick} aria-pressed={chon} aria-current={nay ? "date" : undefined} aria-label={nhan} data-ngay={d} className={className}>{children}</button>;
  }
  return (
    <Link href={href} aria-label={nhan} aria-current={nay ? "date" : undefined} data-ngay={d} data-chon={chon ? "1" : undefined} className={className}
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); onClick(); }}>{children}</Link>
  );
}

function TheNgayAm({ n, thang, nam, en, nay, dangXem, tiet, truoc, sau, dauNam, cuoiNam }: {
  n: NgayAm; thang: ThangAmNgay; nam: LichNgay; en: boolean; nay: boolean; dangXem?: boolean; tiet?: { ten: string; nghia: string; gio: string };
  truoc: () => void; sau: () => void; dauNam: boolean; cuoiNam: boolean;
}) {
  const ngayUrl = useLinkLich().ngay(n.d);
  return (
    <div className="rounded-2xl border border-line/80 bg-surface-2/55 p-4" data-testid="lich-am-the-ngay" aria-live="polite">
      <p className="text-[13px] tabular-nums text-fg-muted">{en ? dinhNgay(n.d, maHien(), "day_du") : `${THU_DAI[n.thu]}, ${dmy(n.d, en)}`}{nay && <b className="text-gold">{en ? D(" · Today") : " · Hôm nay"}</b>}</p>
      <p className="mt-1 font-serif text-[1.55rem] leading-tight">
        {en ? <><span className="text-gold">{ngayAmChu(n.a, true)}</span>, {tenThangEn(thang)}</> : <><span className="text-gold">{ngayAmChu(n.a)}</span> {thang.ten.replace(/^Tháng/, "tháng")}</>}
      </p>
      <p className="mt-0.5 text-[13px] text-fg-muted">
        {en ? D("{0} day · {1} month · {2} year", n.cc, thang.can_chi, nam.can_chi) : `Ngày ${n.cc} · tháng ${thang.can_chi} · năm ${nam.can_chi}`}
      </p>
      <p className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
        <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${n.hd ? "the-tot text-[rgb(var(--tot-chu))]" : "the-chuy text-[rgb(var(--chuy-chu))]"}`}>{en ? (n.hd ? D("Yellow Path") : D("Black Path")) : (n.hd ? "Hoàng đạo" : "Hắc đạo")} · {n.th}</span>
        {n.dep && <span className="rounded-full border border-gold/45 bg-gold/10 px-2.5 py-0.5 font-medium text-gold">{en ? D("✦ Auspicious day") : "✦ Ngày đẹp"}</span>}
        {n.ks && nam.khong_son && <span className="rounded-full border border-jade px-2.5 py-0.5 font-medium text-jade">{nam.khong_son}</span>}
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13.5px]">
        {n.le?.length ? <><dt className="text-fg-faint">{en ? D("Festival") : "Ngày lễ"}</dt><dd className="text-gold">{n.le.join(" · ")}</dd></> : null}
        {tiet ? <><dt className="text-fg-faint">{en ? D("Solar term") : "Tiết khí"}</dt><dd><span className="text-moon">{tiet.ten}</span> <span className="tabular-nums text-fg-muted">({tiet.gio})</span>
          <span className="block text-xs text-fg-muted">{tiet.nghia}</span></dd></> : null}
        <dt className="text-fg-faint">{en ? D("Officer") : "Trực"}</dt><dd>{n.tr}</dd>
        {n.ky?.length ? <><dt className="text-fg-faint">{en ? D("Folk caution") : "Dân gian kiêng"}</dt><dd className="text-[rgb(var(--chuy-chu))]">{keNgang(n.ky)}<span className="block text-xs text-fg-muted">{en ? D("Traditional custom, for reference.") : "Tập quán, để tham khảo."}</span></dd></> : null}
      </dl>
      {dangXem ? (
        <p className="mt-3.5 flex min-h-11 items-center justify-center rounded-full border border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] px-4 text-sm font-medium text-[rgb(var(--tot-chu))]" data-testid="lich-am-dang-xem">{en ? D("Viewing this date") : "Bạn đang xem ngày này"}</p>
      ) : (
        <Link href={ngayUrl} onClick={() => ghiDo("mo_ngay")} data-testid="lich-am-mo-ngay"
          className="btn-primary-v2 mt-3.5 flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold">{en ? D("Hours & activities") : "Giờ tốt, việc nên làm"} <ArrowRight className="size-4" aria-hidden /></Link>
      )}
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={truoc} disabled={dauNam} className="min-h-11 flex-1 rounded-full border border-line text-[13px] text-fg-muted enabled:hover:text-fg disabled:opacity-35">{en ? D("‹ Prev day") : "‹ Ngày trước"}</button>
        <button type="button" onClick={sau} disabled={cuoiNam} className="min-h-11 flex-1 rounded-full border border-line text-[13px] text-fg-muted enabled:hover:text-fg disabled:opacity-35">{en ? D("Next day ›") : "Ngày sau ›"}</button>
      </div>
    </div>
  );
}

/** Thẻ tháng trong "Cả năm": dải vạch theo ngày âm (mùng 1 → 29 / 30), rằm có chấm trăng, hôm nay viền vàng. */
function TheThang({ t, en, homNay, onClick }: { t: ThangAmNgay; en: boolean; homNay: string; onClick: () => void }) {
  const le = t.ngay.filter((n) => n.le?.length), tiet = t.ngay.filter((n) => n.tiet);
  const coNay = t.ngay.some((n) => n.d === homNay);
  const thu = en ? BAY.map((i) => tenThu(i, "short")) : THU;
  return (
    <li>
      <button type="button" onClick={onClick} data-testid="lich-am-the-thang"
        className={`block h-full w-full rounded-2xl border bg-bg/35 p-3 text-left transition-colors hover:border-gold/55 hover:bg-surface-2/50 ${coNay ? "border-gold/50" : "border-line/80"}`}>
        <span className="flex items-center justify-between gap-1.5">
          <span className="whitespace-nowrap font-serif text-lg leading-tight text-fg">{en ? tenThangEn(t) : t.ten}</span>
          <span className={`whitespace-nowrap rounded-full border px-1.5 text-[11px] ${t.nhuan ? "border-moon/45 text-moon" : t.so_ngay === 30 ? "border-gold/40 text-gold" : "border-line text-fg-muted"}`}>
            {en ? (t.nhuan ? D("leap") : D("{0}d", t.so_ngay)) : (t.so_ngay === 30 ? "đủ" : "thiếu")}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-[11.5px] tabular-nums text-fg-faint">{t.can_chi} · {dm(t.mung_mot, en)} – {dm(t.cuoi, en)}</span>
        <span className="mt-2.5 flex items-end gap-px" aria-hidden>
          {t.ngay.map((n) => (
            <span key={n.d} className="relative flex-1">
              {n.a === 15 && <span className="absolute -top-2 left-1/2 size-[5px] -translate-x-1/2 rounded-full bg-moon" />}
              <span className={`block h-3.5 rounded-[2px] ${n.dep ? "bg-gold" : n.hd ? "bg-[rgb(var(--tot))]" : "bg-fg-faint/25"} ${n.d === homNay ? "outline outline-[1.5px] outline-offset-1 outline-fg" : ""}`} />
              {n.le?.length ? <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded bg-gold" /> : n.tiet ? <span className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded bg-moon" /> : null}
            </span>
          ))}
        </span>
        <span className="mt-3 block min-h-[2.1rem] text-[11.5px] leading-snug text-fg-muted">
          {le.slice(0, 2).map((n) => <span key={n.d} className="block truncate"><span className="tabular-nums text-gold">{n.a}</span> · {leGon(n.le![0]!)} <span className="text-fg-faint">({thu[n.thu]} {dm(n.d, en)})</span></span>)}
          {le.length < 2 && tiet.slice(0, 2 - le.length).map((n) => <span key={n.d} className="block truncate"><span className="tabular-nums text-moon">{n.a}</span> · {en ? n.tiet : `tiết ${n.tiet}`} <span className="text-fg-faint">({dm(n.d, en)})</span></span>)}
        </span>
        <span className="mt-1 block text-[11px] text-fg-faint"><b className="font-semibold text-[rgb(var(--tot-chu))]">{t.so_hoang_dao}</b> {en ? D("Yellow Path") : "hoàng đạo"}{t.so_dep ? <> · <span className="text-gold">{en ? D("{0} auspicious", t.so_dep) : `${t.so_dep} đẹp`}</span></> : null}{coNay ? (en ? D(" · current") : " · tháng này") : ""}</span>
      </button>
    </li>
  );
}
