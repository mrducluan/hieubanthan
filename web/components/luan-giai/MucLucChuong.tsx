"use client";
// Trục 1 "Bài đọc dài dễ đi" (2026-10-26) — mục lục DÍNH của báo cáo Luận giải toàn bộ (chương gập), cùng phong cách mục
// lục blog (components/blog/MucLucBai, BLOG-4/4b):
// · Điện thoại / máy tính bảng (< lg): thanh mảnh dính ngay dưới thanh đầu trang — "Chương x/N" + tên chương đang đọc +
//   dải vạch từng chương; chạm → danh sách chương thả xuống (chương khoá có ổ khoá, trỏ tới phần mời mở).
// · Máy tính (≥ lg): cột bên dính — danh sách chương, chương đang đọc sáng lên, chấm màu mức.
// Chỉ đọc DOM để biết chương đang đọc — không gọi mạng, không lưu gì. Tôn trọng prefers-reduced-motion.
// UX v3 (vòng thử người dùng mới 2, M2): chấm màu mức luôn có chú thích (`ChuThichMuc`, + tên mức cho trình đọc màn hình);
// thanh dính điện thoại chỉ hiện khi đã cuộn QUA mục lục đầu báo cáo (IntersectionObserver một mốc ngay trên phần chương)
// — không để hai mục lục cùng một màn hình.
import { useChuBaoCao } from "./chu-bao-cao";
import { type RefObject, useEffect, useRef, useState } from "react";
import { ChevronDown, ListTree, LockKeyhole } from "lucide-react";
import { cn } from "@/lib/utils";
import { type Muc } from "./kieu";

export interface MucChuong { ma: string; tieu_de: string; khoa: boolean; muc?: Muc | null; mo: boolean }

/** Điện thoại: tiêu đề chương lọt xuống dưới thanh đầu trang (64px) + thanh mục lục (48px) là đang đọc chương đó. */
const MOC_GON = 150;
const MOC_CANH = 120;

export function giamChuyenDong(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/** Chương đang đọc = chương cuối cùng có đầu mục đã vượt mốc (chỉ xét chương có trên trang — chương khoá không có). */
export function useChuongDangDoc(ds: MucChuong[]): string | null {
  const [dang, setDang] = useState<string | null>(null);
  const khoa = ds.map((c) => c.ma).join(",");
  useEffect(() => {
    let khung = 0;
    const tinh = () => {
      khung = 0;
      // TM-1: trang có thanh mảng (44px, cộng vào scroll-padding-top) → bấm mục lục đưa đầu chương xuống thấp hơn mốc cũ
      // 44px và chương TRƯỚC vẫn sáng. Cộng chiều cao thanh mảng vào mốc — kể cả lúc nó đang tự ẩn trên điện thoại
      // (điểm dừng của lượt cuộn tính theo lúc thanh còn hiện).
      const tm = document.querySelector<HTMLElement>("[data-thanh-mang]")?.offsetHeight ?? 0;
      // NEO-2: máy tính có thêm thanh mục lục nhanh (/tu-vi, /bat-tu) → đầu chương dừng thấp hơn đúng chiều cao thanh ấy.
      const ml = document.querySelector<HTMLElement>("[data-muc-luc-dinh]")?.offsetHeight ?? 0;
      const moc = (window.matchMedia("(min-width: 1024px)").matches ? MOC_CANH + ml : MOC_GON) + tm;
      let d: string | null = null;
      for (const c of ds) {
        const el = document.getElementById(`lg-${c.ma}`);
        if (el && el.getBoundingClientRect().top <= moc) d = c.ma;
      }
      setDang(d);
    };
    const len = () => { if (!khung) khung = requestAnimationFrame(tinh); };
    tinh();
    window.addEventListener("scroll", len, { passive: true });
    window.addEventListener("resize", len);
    return () => { window.removeEventListener("scroll", len); window.removeEventListener("resize", len); if (khung) cancelAnimationFrame(khung); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ theo danh sách mã chương
  }, [khoa]);
  return dang;
}

function DaiVachChuong({ ds, viTri, className }: { ds: MucChuong[]; viTri: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5", className)} aria-hidden>
      {ds.map((c, i) => (
        <span key={c.ma} className={cn("h-1 min-w-1 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
          c.khoa ? "bg-line/40" : i < viTri ? "bg-jade/75" : i === viTri ? "bg-[rgb(var(--tot))]" : "bg-line/80")} />
      ))}
    </div>
  );
}

/** Chấm màu mức của một chương — kèm tên mức (tooltip + trình đọc màn hình). */
export function ChamMuc({ muc, className }: { muc: Muc; className?: string }) {
  const { nhanMuc } = useChuBaoCao();
  return (
    <span data-muc={muc} title={nhanMuc[muc]} className={cn("cham-muc size-2 shrink-0 rounded-full", className)}>
      <span className="sr-only">{nhanMuc[muc]}</span>
    </span>
  );
}

/** Một dòng chú thích chấm màu — chỉ các mức có trong báo cáo; có chương không chấm thì nói rõ vì sao. */
export function ChuThichMuc({ ds, className }: { ds: Pick<MucChuong, "muc" | "khoa">[]; className?: string }) {
  const { c: chu, nhanMuc } = useChuBaoCao();
  const co = new Set(ds.filter((c) => !c.khoa && c.muc).map((c) => c.muc as Muc));
  if (!co.size) return null;
  const khongCham = ds.some((c) => !c.khoa && !c.muc);
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fg-faint", className)} data-testid="lg-chu-thich-muc">
      <span>{chu("chu_thich_muc")}</span>
      {(["thuan", "can_bang", "can_chu_dong"] as const).filter((m) => co.has(m)).map((m) => (
        <span key={m} className="inline-flex items-center gap-1">
          <span data-muc={m} aria-hidden className="cham-muc size-2 rounded-full" /> {nhanMuc[m]}
        </span>
      ))}
      {khongCham && <span>{chu("khong_cham")}</span>}
    </p>
  );
}

function DongChuong({ c, i, dang, onChon, gon }: { c: MucChuong; i: number; dang: boolean; onChon: (ma: string) => void; gon: boolean }) {
  const { c: chu } = useChuBaoCao();
  return (
    <a href={c.khoa ? "#lg-khoa" : `#lg-${c.ma}`} aria-current={dang ? "location" : undefined}
      onClick={(e) => { if (!c.khoa) { e.preventDefault(); onChon(c.ma); } }}
      className={cn("flex items-center gap-2.5 rounded-lg leading-snug transition-colors",
        gon ? "min-h-11 px-2 py-2 text-[0.9375rem] active:bg-surface" : "px-2 py-1.5 text-[0.8125rem] hover:text-fg",
        dang ? "bg-gold/10 font-medium text-gold" : "text-fg-muted")}>
      <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center rounded-full border font-mono text-[0.625rem] tabular-nums",
        dang ? "border-gold bg-gold text-[rgb(var(--gold-fg))]" : c.mo ? "border-gold/60 text-gold" : "border-line text-fg-faint")}>{i + 1}</span>
      <span className="min-w-0 flex-1">{c.tieu_de}</span>
      {c.khoa ? <LockKeyhole className="size-3.5 shrink-0 text-gold" aria-label={chu("dang_khoa")} />
        : c.muc ? <ChamMuc muc={c.muc} /> : null}
    </a>
  );
}

/** Đã cuộn qua mốc `ref` (mốc đi lên trên mép dưới thanh đầu trang 64px)? — IntersectionObserver, không nghe cuộn. */
function useDaCuonQua(ref: RefObject<HTMLElement | null>): boolean {
  const [qua, setQua] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setQua(true); return; }
    // Cuộn nhanh: một lượt báo có thể mang NHIỀU mục (vào rồi ra) — trạng thái hiện tại là mục CUỐI (đọc mục đầu thì thanh ẩn nhầm).
    const io = new IntersectionObserver((ds) => {
      const e = ds.at(-1);
      if (e) setQua(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 64));
    }, { rootMargin: "-64px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return qua;
}

/** Thanh dính cho màn hình nhỏ. Đặt làm con đầu của khối chứa các chương → dính suốt phần chương. Chỉ hiện sau khi đã
 * cuộn qua mục lục đầu báo cáo (mốc ngay trên chương đầu); khung dính cao 0 → ẩn/hiện không xô lệch chữ bên dưới. */
export function ThanhChuongGon({ ds, dang, onChon }: { ds: MucChuong[]; dang: string | null; onChon: (ma: string) => void }) {
  const [mo, setMo] = useState(false);
  const { c: chu } = useChuBaoCao();
  const goc = useRef<HTMLDivElement>(null);
  const moc = useRef<HTMLDivElement>(null);
  const bang = useRef<HTMLOListElement>(null);
  const daQua = useDaCuonQua(moc);
  const viTri = Math.max(0, ds.findIndex((c) => c.ma === dang));
  const hien = ds[viTri];
  useEffect(() => { if (!daQua) setMo(false); }, [daQua]);
  useEffect(() => {
    if (!mo) return;
    const ol = bang.current, a = ol?.querySelector<HTMLElement>("[aria-current=location]");
    if (ol && a) ol.scrollTop = a.offsetTop - ol.clientHeight / 2 + a.offsetHeight / 2;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMo(false); };
    const ngoai = (e: PointerEvent) => { if (goc.current && !goc.current.contains(e.target as Node)) setMo(false); };
    window.addEventListener("keydown", esc);
    window.addEventListener("pointerdown", ngoai);
    return () => { window.removeEventListener("keydown", esc); window.removeEventListener("pointerdown", ngoai); };
  }, [mo]);
  return (
    <>
    <div ref={moc} aria-hidden className="h-px lg:hidden" />
    <div className="sticky top-[calc(4rem+var(--tm-h,0px))] z-20 -mx-5 h-0 transition-[top] duration-200 motion-reduce:transition-none sm:-mx-8 lg:hidden print:hidden">
    <div ref={goc} data-testid="lg-thanh-chuong" data-mo={mo ? "1" : "0"} data-hien={daQua ? "1" : "0"}
      className={cn("absolute inset-x-0 top-0 transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none",
        daQua ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0")}>
      <button type="button" onClick={() => setMo((x) => !x)} aria-expanded={mo} aria-controls="lg-thanh-chuong-bang"
        aria-label={chu("thanh_chuong", { so: String(viTri + 1), tong: String(ds.length), ten: hien?.tieu_de ?? "" })}
        className="glass-chrome relative flex h-12 w-full items-center gap-2.5 border-y px-4 text-left sm:px-6">
        <ListTree className="size-[1.125rem] shrink-0 text-gold" aria-hidden />
        <span className="shrink-0 font-mono text-xs tabular-nums text-gold" data-testid="lg-chuong-x">{chu("chuong_x", { so: String(viTri + 1), tong: String(ds.length) })}</span>
        <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-medium text-fg">
          <span key={hien?.ma} className="inline animate-[muc-hien_220ms_ease-out] motion-reduce:animate-none">{hien?.tieu_de}</span>
        </span>
        <DaiVachChuong ds={ds} viTri={viTri} className="hidden w-16 shrink-0 min-[400px]:flex sm:w-28" />
        <ChevronDown className={cn("size-4 shrink-0 text-fg-faint transition-transform duration-200 motion-reduce:transition-none", mo && "rotate-180")} aria-hidden />
      </button>
      <div id="lg-thanh-chuong-bang" role="region" aria-label={chu("ds_chuong")} hidden={!mo}
        className="glass-chrome absolute inset-x-0 top-full origin-top border-b animate-[muc-mo_180ms_ease-out] motion-reduce:animate-none">
        <ol ref={bang} className="max-h-[min(60vh,28rem)] overflow-y-auto overscroll-contain px-2 py-2">
          {ds.map((c, i) => (
            <li key={c.ma}><DongChuong c={c} i={i} dang={c.ma === dang} gon onChon={(ma) => { setMo(false); onChon(ma); }} /></li>
          ))}
        </ol>
        <ChuThichMuc ds={ds} className="border-t border-line/60 px-4 py-2.5" />
      </div>
    </div>
    </div>
    </>
  );
}

/** Cột bên dính cho máy tính. */
export function CotChuong({ ds, dang, onChon, moTatCa }: {
  ds: MucChuong[]; dang: string | null; onChon: (ma: string) => void; moTatCa: () => void;
}) {
  const viTri = Math.max(0, ds.findIndex((c) => c.ma === dang));
  const { c: chu } = useChuBaoCao();
  const daMo = ds.filter((c) => c.mo).length, coThe = ds.filter((c) => !c.khoa).length;
  return (
    <nav aria-label={chu("cac_chuong")} className="sticky top-[calc(6rem+var(--tm-h,0px)+var(--ml-h,0px))] hidden self-start text-sm lg:block print:hidden" data-testid="lg-cot-chuong">
      <div className="rounded-2xl border border-line/70 bg-surface/50 p-3">
        <div className="flex items-center justify-between px-2">
          <span className="eyebrow">{chu("chuong_x", { so: String(viTri + 1), tong: String(ds.length) })}</span>
          {daMo < coThe && (
            <button type="button" onClick={moTatCa} className="text-xs text-fg-faint underline-offset-4 hover:text-fg hover:underline">{chu("mo_het")}</button>
          )}
        </div>
        <DaiVachChuong ds={ds} viTri={viTri} className="mx-2 mt-2" />
        <ol className="mt-2 max-h-[calc(100vh-10rem)] overflow-y-auto overscroll-contain">
          {ds.map((c, i) => <li key={c.ma}><DongChuong c={c} i={i} dang={c.ma === dang} gon={false} onChon={onChon} /></li>)}
        </ol>
        <ChuThichMuc ds={ds} className="mt-2 border-t border-line/60 px-2 pt-2" />
      </div>
    </nav>
  );
}
