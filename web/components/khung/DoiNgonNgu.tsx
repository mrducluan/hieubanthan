"use client";
// LANG-1 + ZH-2 — đổi ngôn ngữ: thanh đầu trang có MỘT nút biểu tượng mở bảng chọn (`NutChonNgonNgu`), chân trang là hàng chip. Mọi link
// tới TRANG TƯƠNG ĐƯƠNG (NutDoiNgonNgu đọc hreflang của trang nên trang có slug riêng cũng tới đúng). Cờ vẽ SVG nội dòng (hợp CSP, emoji
// cờ không hiện trên Windows); Union Jack là ký hiệu quen của "English", luôn có chữ đi kèm. Tệp này nằm trong JS của MỌI trang — giữ gọn.
import { useEffect, useRef } from "react";
import { Languages } from "lucide-react";
import { NutDoiNgonNgu } from "./NutDoiNgonNgu";
import { useDuongKhung } from "./DuongKhung";
import { capCuaVi, type NgonNgu } from "@/lib/duong-en";
import { capGan } from "@/lib/zh/cap-gan";
import { cn } from "@/lib/utils";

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

/** Ô chữ "繁" / "简" / "한" thay cờ. */
const dauHan = (chu: string) => () => <span aria-hidden className="grid h-3.5 w-[1.3125rem] shrink-0 place-items-center rounded-[3px] bg-fg/10 text-[10px] font-bold leading-none">{chu}</span>;

// Chữ mô tả viết bằng NGÔN NGỮ ĐANG XEM (trang Anh không mang thuộc tính chữ Việt — e2e/en-visual-gate).
const NHAN = { vi: "Ngôn ngữ", en: "Language", zh: "語言", hans: "语言", ko: "언어" } as const;
type Ma = keyof typeof NHAN;
/** Thêm ngôn ngữ mới = thêm một dòng ở đây: mã · tên đầy đủ (bảng chọn) · nhãn ngắn (chân trang) · dấu · mã hreflang. */
const DS = [["vi", "Tiếng Việt", "VI", CoViet, "vi"], ["en", "English", "EN", CoAnh, "en"], ["zh", "繁體中文", "繁體", dauHan("繁"), "zh-Hant"],
  ["hans", "简体中文", "简体", dauHan("简"), "zh-Hans"],
  ["ko", "한국어", "한국어", dauHan("한"), "ko"]] as const;

/** Trang Anh tương đương của một đường dẫn Việt để đặt sẵn trong HTML máy chủ: chỉ khi ĐÚNG trang của bảng (không đuôi slug —
 *  slug Anh khác slug Việt, nút sẽ lấy từ hreflang của trang sau khi tải); còn lại về trang vào /en. */
export function banAnhAnToan(duongVi: string): string {
  const k = capCuaVi(duongVi);
  return k && k.cap.mo && k.duoi === "" ? k.cap.en : "/en";
}

/** Các mục ngôn ngữ (ngôn ngữ đang xem là chữ, còn lại là link tới trang tương đương). `href` = trang đã biết chắc của ngôn ngữ kia. */
function Muc({ dang, href, ngan, lop }: { dang: Ma; href?: string; ngan?: boolean; lop: string }) {
  const gan = capGan(useDuongKhung());
  const kia = dang === "vi" ? "en" : dang === "en" ? "vi" : null;
  return DS.map(([ma, ten, tat, Dau, hl]) => {
    const h = (ma === kia && href) || gan[ma], chu = <><Dau />{ngan ? tat : ten}</>;
    return ma === dang
      ? <span key={ma} lang={hl} aria-current="true" data-testid={`ngon-ngu-dang-xem-${ma}`} className={cn(lop, "bg-jade/15 text-jade")}>{chu}</span>
      : <NutDoiNgonNgu key={ma} href={h} sang={hl} className={cn(lop, "text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg")}>{chu}
          {/* Trang Việt này CÓ đúng trang Anh tương đương (không chỉ về trang vào /en) → chấm vàng báo cho người tò mò. */}
          {ma === "en" && dang === "vi" && h !== "/en" && <span aria-hidden data-testid="co-ban-anh" className="size-1.5 rounded-full bg-gold" />}
        </NutDoiNgonNgu>;
  });
}

/** Chân trang (server component không biết đường dẫn): hàng chip [VI | EN | 繁體 | 简体 | 한국어]; bản Việt tự suy trang Anh từ URL đang mở, bản Anh nhận `banViet`. */
export function DoiNgonNguChan({ ngonNgu, banViet }: { ngonNgu: NgonNgu; banViet?: string }) {
  const hien = useDuongKhung();
  return (
    <div role="group" aria-label={NHAN[ngonNgu]} className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface-2/60 p-0.5">
      <Muc dang={ngonNgu} ngan href={ngonNgu === "en" ? banViet ?? "/" : banAnhAnToan(hien)} lop="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide" />
    </div>
  );
}

/** ZH-2 — nút biểu tượng ngôn ngữ ở thanh đầu trang của mọi bản: bấm mở bảng chọn. `<details>` của trình duyệt lo việc đóng mở (chạy cả
 *  khi chưa hydrate, link luôn nằm trong HTML); mã chỉ thêm Esc, bấm ra ngoài và tự đóng khi sang trang khác. */
export function NutChonNgonNgu({ dang, href }: { dang: Ma; href?: string }) {
  const hien = useDuongKhung();
  const goc = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const d = goc.current!;
    d.open = false;
    const dong = (e: Event) => {
      const esc = (e as KeyboardEvent).key === "Escape";
      if (!d.open || (esc ? false : e.type === "keydown" || d.contains(e.target as Node))) return;
      d.open = false;
      if (esc) d.querySelector("summary")!.focus();
    };
    const su = ["pointerdown", "keydown", "focusin"];
    su.forEach((x) => document.addEventListener(x, dong));
    return () => su.forEach((x) => document.removeEventListener(x, dong));
  }, [hien]);
  return (
    <details ref={goc} className="group relative" data-testid="chon-ngon-ngu">
      <summary aria-label={NHAN[dang]} data-testid="nut-ngon-ngu"
        className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-1.5 rounded-full px-2 text-xs font-semibold text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg [&::-webkit-details-marker]:hidden">
        <Languages className="size-5" aria-hidden /><span aria-hidden className="max-sm:hidden">{DS.find((x) => x[0] === dang)![2]}</span>
      </summary>
      <div data-testid="bang-ngon-ngu" className="absolute right-0 hidden group-open:block top-full z-50 mt-2 w-44 rounded-2xl border border-line bg-surface p-1.5 shadow-card">
        <Muc dang={dang} href={href} lop="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium" />
      </div>
    </details>
  );
}
