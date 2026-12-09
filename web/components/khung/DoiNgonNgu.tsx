"use client";
// LANG-1 — bộ đổi ngôn ngữ có CỜ ở cả bản Việt và bản Anh (thanh trên + chân trang): hai ô [cờ VI | cờ EN], ô của ngôn ngữ
// đang xem sáng lên (không phải link), ô còn lại là link tới TRANG TƯƠNG ĐƯƠNG (NutDoiNgonNgu đọc hreflang của trang nên
// trang kiến thức có slug riêng cũng tới đúng). Cờ vẽ SVG nội dòng (không ảnh ngoài, hợp CSP, sắc nét mọi cỡ) — emoji cờ
// không hiện trên Windows. Cờ Anh = Union Jack (ký hiệu quen của "English"), chữ "EN" đi kèm để không ai hiểu là "chỉ nước Anh".
// Điện thoại (thanh trên, `gon`): chỉ hiện ô của ngôn ngữ SẼ chuyển tới — đỡ chật thanh đầu trang 360px.
import { usePathname } from "next/navigation";
import { NutDoiNgonNgu } from "./NutDoiNgonNgu";
import { capCuaVi, type NgonNgu } from "@/lib/duong-en";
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

const O = "inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide";
// Điện thoại (gon): nút chỉ có cờ, vùng chạm 44px, không viền pill — tên thương hiệu không bị ép rớt dòng.
const O_GON = "max-sm:min-h-11 max-sm:min-w-11 max-sm:justify-center max-sm:gap-0 max-sm:px-0";
// Chữ mô tả viết bằng NGÔN NGỮ ĐANG XEM (trang Anh không mang thuộc tính chữ Việt — e2e/en-visual-gate).
const SANG = { vi: { en: "Chuyển sang tiếng Anh (English)", vi: "" }, en: { vi: "Switch to Vietnamese", en: "" } } as const;

/** Trang Anh tương đương của một đường dẫn Việt để đặt sẵn trong HTML máy chủ: chỉ khi ĐÚNG trang của bảng (không đuôi slug —
 *  slug Anh khác slug Việt, nút sẽ lấy từ hreflang của trang sau khi tải); còn lại về trang vào /en. */
export function banAnhAnToan(duongVi: string): string {
  const k = capCuaVi(duongVi);
  return k && k.cap.mo && k.duoi === "" ? k.cap.en : "/en";
}

export function DoiNgonNgu({ ngonNgu, href, gon = false, className }: {
  /** Ngôn ngữ đang xem. */ ngonNgu: NgonNgu; /** Trang tương đương ở ngôn ngữ kia. */ href: string; gon?: boolean; className?: string;
}) {
  const kia: NgonNgu = ngonNgu === "en" ? "vi" : "en";
  const o = (nn: NgonNgu) => {
    const Co = nn === "vi" ? CoViet : CoAnh;
    if (nn === ngonNgu) {
      return (
        <span key={nn} aria-current="true" data-testid={`ngon-ngu-dang-xem-${nn}`}
          className={cn(O, "bg-jade/15 text-jade shadow-[inset_0_0_0_1px_rgb(var(--jade)/0.32)]", gon && "hidden sm:inline-flex")}>
          <Co />{nn.toUpperCase()}
        </span>
      );
    }
    return (
      <NutDoiNgonNgu key={nn} href={href} sang={nn} tieuDe={SANG[ngonNgu][nn]}
        className={cn(O, gon && O_GON, "text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg")}>
        <Co className={gon ? "max-sm:h-[1.0625rem] max-sm:w-[1.59375rem]" : undefined} />
        <span className={gon ? "max-sm:sr-only" : undefined}>{nn.toUpperCase()}</span>
        {/* Trang Việt này CÓ đúng trang Anh tương đương (không chỉ về trang vào /en) → chấm vàng báo cho người tò mò. */}
        {nn === "en" && href !== "/en" && <span aria-hidden data-testid="co-ban-anh" className="ml-0.5 size-1.5 rounded-full bg-gold shadow-[0_0_6px_rgb(var(--gold)/0.8)]" />}
      </NutDoiNgonNgu>
    );
  };
  return (
    <div role="group" aria-label={ngonNgu === "en" ? "Language" : "Ngôn ngữ"} data-testid="doi-ngon-ngu"
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-line bg-surface-2/60 p-0.5", gon && "max-sm:border-0 max-sm:bg-transparent max-sm:p-0", className)}>
      {o("vi")}{o("en")}
    </div>
  );
}

/** Chân trang (server component không biết đường dẫn): bản Việt tự suy trang Anh từ URL đang mở; bản Anh nhận `banViet`. */
export function DoiNgonNguChan({ ngonNgu, banViet }: { ngonNgu: NgonNgu; banViet?: string }) {
  const hien = usePathname() ?? "/";
  return <DoiNgonNgu ngonNgu={ngonNgu} href={ngonNgu === "en" ? banViet ?? "/" : banAnhAnToan(hien)} />;
}
