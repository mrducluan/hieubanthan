"use client";
// LANG-1 — bộ đổi ngôn ngữ có CỜ ở cả bản Việt và bản Anh (thanh trên + chân trang): hai ô [cờ VI | cờ EN], ô của ngôn ngữ
// đang xem sáng lên (không phải link), ô còn lại là link tới TRANG TƯƠNG ĐƯƠNG (NutDoiNgonNgu đọc hreflang của trang nên
// trang kiến thức có slug riêng cũng tới đúng). Cờ vẽ SVG nội dòng (không ảnh ngoài, hợp CSP, sắc nét mọi cỡ) — emoji cờ
// không hiện trên Windows. Cờ Anh = Union Jack (ký hiệu quen của "English"), chữ "EN" đi kèm để không ai hiểu là "chỉ nước Anh".
// ZH-2: thanh đầu trang gom vào MỘT nút biểu tượng ngôn ngữ mở bảng chọn (`NutChonNgonNgu`); hàng chip còn ở chân trang + bảng menu.
import { useEffect, useId, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { KHOA_NGON_NGU, NutDoiNgonNgu } from "./NutDoiNgonNgu";
import { useDuongKhung } from "./DuongKhung";
import { capCuaVi, type NgonNgu } from "@/lib/duong-en";
import { capGan } from "@/lib/zh/cap";
import { cn } from "@/lib/utils";

const LANG_ZH = "zh-Hant";
const CO = "h-3.5 w-[1.3125rem] shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]";
const CHEO = "M0 0l60 40M60 0L0 40", THANG = "M30 0v40M0 20h60";

export function CoViet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 20" aria-hidden className={cn(CO, className)}>
      <rect width="30" height="20" fill="#DA251D" />
      <path fill="#FFDD00" d="M15 4l1.35 4.14h4.36l-3.53 2.56 1.35 4.15L15 12.29l-3.53 2.56 1.35-4.15-3.53-2.56h4.36z" />
    </svg>
  );
}

export function CoAnh({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" aria-hidden className={cn(CO, className)}>
      <rect width="60" height="40" fill="#012169" />
      <path d={CHEO} stroke="#fff" strokeWidth="8" />
      <path d={CHEO} stroke="#C8102E" strokeWidth="3" />
      <path d={THANG} stroke="#fff" strokeWidth="12" />
      <path d={THANG} stroke="#C8102E" strokeWidth="7" />
    </svg>
  );
}

const O = "inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide";
// Chữ mô tả viết bằng NGÔN NGỮ ĐANG XEM (trang Anh không mang thuộc tính chữ Việt — e2e/en-visual-gate).
const SANG = { vi: { en: "Chuyển sang tiếng Anh (English)", vi: "" }, en: { vi: "Switch to Vietnamese", en: "" } } as const;

const NHAN = { vi: "Ngôn ngữ", en: "Language", zh: "語言" } as const;
const TEN = { vi: "Tiếng Việt", en: "English", zh: "繁體中文" } as const;

/** Trang Anh tương đương của một đường dẫn Việt để đặt sẵn trong HTML máy chủ: chỉ khi ĐÚNG trang của bảng (không đuôi slug —
 *  slug Anh khác slug Việt, nút sẽ lấy từ hreflang của trang sau khi tải); còn lại về trang vào /en. */
export function banAnhAnToan(duongVi: string): string {
  const k = capCuaVi(duongVi);
  return k && k.cap.mo && k.duoi === "" ? k.cap.en : "/en";
}

/** Ô "繁" thay cờ: chữ phồn thể dùng ở nhiều nơi, không gắn với lá cờ nào. */
export function DauPhon({ className }: { className?: string }) {
  return <span aria-hidden className={cn("grid h-3.5 w-[1.3125rem] shrink-0 place-items-center rounded-[3px] bg-fg/10 text-[10px] font-bold leading-none", className)}>繁</span>;
}

const LINK_ZH = "doi-tieng-hoa";
const nhoZh = () => { try { localStorage.setItem(KHOA_NGON_NGU, "zh-hant"); } catch { /* trình duyệt chặn lưu trữ: bỏ qua */ } };

/** Hàng chip (chân trang + bảng menu điện thoại): [VI | EN | 繁體]. */
export function DoiNgonNgu({ ngonNgu, href, className }: {
  /** Ngôn ngữ đang xem. */ ngonNgu: NgonNgu; /** Trang tương đương ở ngôn ngữ kia. */ href: string; className?: string;
}) {
  const zh = capGan(useDuongKhung()).zh;
  const o = (nn: NgonNgu) => {
    const Co = nn === "vi" ? CoViet : CoAnh;
    if (nn === ngonNgu) {
      return (
        <span key={nn} aria-current="true" data-testid={`ngon-ngu-dang-xem-${nn}`}
          className={cn(O, "bg-jade/15 text-jade shadow-[inset_0_0_0_1px_rgb(var(--jade)/0.32)]")}>
          <Co />{nn.toUpperCase()}
        </span>
      );
    }
    return (
      <NutDoiNgonNgu key={nn} href={href} sang={nn} tieuDe={SANG[ngonNgu][nn]} className={cn(O, "text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg")}>
        <Co /><span>{nn.toUpperCase()}</span>{nn === "en" && href !== "/en" && <ChamCoBan />}
      </NutDoiNgonNgu>
    );
  };
  return (
    <div role="group" aria-label={NHAN[ngonNgu]} data-testid="doi-ngon-ngu"
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-line bg-surface-2/60 p-0.5", className)}>
      {o("vi")}{o("en")}
      <a href={zh} hrefLang={LANG_ZH} lang={LANG_ZH} onClick={nhoZh} data-testid={LINK_ZH} title="繁體中文"
        className={cn(O, "text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg")}>繁體</a>
    </div>
  );
}

/** Trang Việt này CÓ đúng trang Anh tương đương (không chỉ về trang vào /en) → chấm vàng báo cho người tò mò. */
const ChamCoBan = () => <span aria-hidden data-testid="co-ban-anh" className="ml-0.5 size-1.5 rounded-full bg-gold shadow-[0_0_6px_rgb(var(--gold)/0.8)]" />;

/** ZH-2 — nút biểu tượng ngôn ngữ ở thanh đầu trang: bấm mở bảng chọn mọi ngôn ngữ, thêm ngôn ngữ mới chỉ thêm một dòng. Bảng luôn nằm
 *  trong HTML (thuộc tính `hidden`) nên bot vẫn thấy link; Esc / bấm ngoài / Tab ra ngoài thì đóng. Dùng cho cả ba bản. */
export function NutChonNgonNgu({ dang, hrefVi, hrefEn }: { dang: "vi" | "en" | "zh"; hrefVi?: string; hrefEn?: string }) {
  const hien = useDuongKhung();
  const gan = capGan(hien);
  const [mo, setMo] = useState(false);
  const goc = useRef<HTMLDivElement>(null), nut = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => setMo(false), [hien]);
  useEffect(() => {
    if (!mo) return;
    const ngoai = (e: PointerEvent) => { if (!goc.current?.contains(e.target as Node)) setMo(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setMo(false); nut.current?.focus(); } };
    document.addEventListener("pointerdown", ngoai);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", ngoai); document.removeEventListener("keydown", esc); };
  }, [mo]);
  const dong = "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium";
  const link = cn(dong, "text-fg transition-colors hover:bg-surface-2/70 focus-visible:bg-surface-2/70");
  const chon = (ma: "vi" | "en" | "zh", ten: string, Dau: typeof CoViet, lang: string, href: string) => {
    if (ma === dang) return <span lang={lang} aria-current="true" data-testid={`ngon-ngu-dang-xem-${ma}`} className={cn(dong, "bg-jade/15 text-jade")}><Dau />{ten}<Check className="ml-auto size-4" aria-hidden /></span>;
    if (ma === "zh") return <a href={href} hrefLang={lang} lang={lang} onClick={nhoZh} data-testid={LINK_ZH} className={link}><Dau />{ten}</a>;
    return <NutDoiNgonNgu href={href} sang={ma} className={link}><Dau />{ten}{ma === "en" && dang === "vi" && href !== "/en" && <ChamCoBan />}</NutDoiNgonNgu>;
  };
  return (
    <div ref={goc} className="relative" data-testid="chon-ngon-ngu" onBlur={(e) => { if (e.relatedTarget && !goc.current?.contains(e.relatedTarget as Node)) setMo(false); }}>
      <button ref={nut} type="button" aria-label={`${NHAN[dang]}: ${TEN[dang]}`} aria-expanded={mo} aria-controls={id} onClick={() => setMo(!mo)} data-testid="nut-ngon-ngu"
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold tracking-wide text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg">
        <Languages className="size-5" aria-hidden /><span aria-hidden className="max-sm:hidden">{{ vi: "VI", en: "EN", zh: "繁" }[dang]}</span>
      </button>
      <div id={id} hidden={!mo} className="absolute right-0 top-full z-50 w-48 pt-2">
        <ul data-testid="bang-ngon-ngu" className="rounded-2xl border border-line bg-surface p-1.5 shadow-card">
          <li>{chon("vi", TEN.vi, CoViet, "vi", hrefVi ?? gan.vi)}</li>
          <li>{chon("en", TEN.en, CoAnh, "en", hrefEn ?? gan.en)}</li>
          <li>{chon("zh", TEN.zh, DauPhon, LANG_ZH, gan.zh)}</li>
        </ul>
      </div>
    </div>
  );
}

/** Chân trang (server component không biết đường dẫn): bản Việt tự suy trang Anh từ URL đang mở; bản Anh nhận `banViet`. */
export function DoiNgonNguChan({ ngonNgu, banViet }: { ngonNgu: NgonNgu; banViet?: string }) {
  const hien = useDuongKhung();
  return <DoiNgonNgu ngonNgu={ngonNgu} href={ngonNgu === "en" ? banViet ?? "/" : banAnhAnToan(hien)} />;
}
