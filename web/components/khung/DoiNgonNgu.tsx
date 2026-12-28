"use client";
// LANG-1 + ZH-2 — đổi ngôn ngữ: thanh đầu trang có MỘT nút biểu tượng mở bảng chọn (`NutChonNgonNgu`), chân trang là hàng chip. Mọi link
// tới TRANG TƯƠNG ĐƯƠNG (NutDoiNgonNgu đọc hreflang của trang nên trang có slug riêng cũng tới đúng). Tệp này nằm trong JS của MỌI trang — giữ gọn.
import { useEffect, useRef } from "react";
import { Languages } from "lucide-react";
import { NutDoiNgonNgu } from "./NutDoiNgonNgu";
import { useDuongKhung } from "./DuongKhung";
import { capCuaVi, type NgonNgu } from "@/lib/duong-en";
import { capGan } from "@/lib/zh/cap-gan";
import { cn } from "@/lib/utils";

// Cờ là tệp SVG tĩnh (public/co/<mã>.svg), chỉ tải khi hiện → thêm ngôn ngữ không làm nặng JS của mọi trang. Cờ chỉ là dấu nhận mặt quen thuộc,
// luôn có tên ngôn ngữ đi kèm. 繁體中文 dùng quả địa cầu, KHÔNG dùng cờ (chủ dự án chốt 2026-12-27): chữ phồn thể dùng ở Đài Loan,
// Hồng Kông, Macau và cộng đồng người Hoa nhiều nước, gắn cờ một nơi vừa sai vừa dính chuyện chính trị. 简体中文 giữ cờ Trung Quốc.
export const Co = ({ ma }: { ma: string }) => ma === "zh" ? (
  // eslint-disable-next-line @next/next/no-img-element -- SVG tĩnh 4 KB: địa cầu màu tự vẽ, bờ biển Natural Earth (phạm vi công cộng), nhìn từ Đại Tây Dương
  <img src="/co/zh.svg" alt="" width={21} height={18} loading="lazy" decoding="async" className="h-[1.125rem] w-[1.3125rem] shrink-0 object-contain" data-testid="dia-cau-zh" />
) : (
  // eslint-disable-next-line @next/next/no-img-element -- SVG tĩnh vài trăm byte
  <img src={`/co/${ma}.svg`} alt="" width={21} height={14} loading="lazy" decoding="async" className="h-3.5 w-[1.3125rem] shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]" />
);

// Chữ mô tả viết bằng NGÔN NGỮ ĐANG XEM (trang Anh không mang thuộc tính chữ Việt — e2e/en-visual-gate).
const NHAN = { vi: "Ngôn ngữ", en: "Language", zh: "語言", hans: "语言", ko: "언어" } as const;
type Ma = keyof typeof NHAN;
/** Thêm ngôn ngữ mới = thêm một dòng ở đây: mã · tên đầy đủ (bảng chọn) · nhãn ngắn (chân trang) · mã hreflang; cờ ở public/co/<mã>.svg (chữ dùng ở nhiều nơi → quả địa cầu, xem `Co`). */
const DS = [["vi", "Tiếng Việt", "VI", "vi"], ["en", "English", "EN", "en"], ["zh", "繁體中文", "繁體", "zh-Hant"],
  ["hans", "简体中文", "简体", "zh-Hans"], ["ko", "한국어", "한국어", "ko"]] as const;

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
  return DS.map(([ma, ten, tat, hl]) => {
    const h = (ma === kia && href) || gan[ma], chu = <><Co ma={ma} />{ngan ? tat : ten}</>;
    return ma === dang
      ? <span key={ma} lang={hl} aria-current="true" data-testid={`ngon-ngu-dang-xem-${ma}`} className={cn(lop, "bg-jade/15 text-jade")}>{chu}</span>
      : <NutDoiNgonNgu key={ma} href={h} sang={hl} className={cn(lop, "text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg")}>{chu}
          {/* Trang Việt này CÓ đúng trang Anh tương đương (không chỉ về trang vào /en) → chấm vàng báo cho người tò mò. */}
          {ma === "en" && dang === "vi" && h !== "/en" && <span aria-hidden data-testid="co-ban-anh" className="size-1.5 rounded-full bg-gold" />}
        </NutDoiNgonNgu>;
  });
}

/** Chân trang (server component không biết đường dẫn): hàng chip [VI | EN | 繁體 | 简体 | 한국어]; bản Việt tự suy trang Anh từ URL đang mở, bản Anh nhận `banViet`. */
export function DoiNgonNguChan({ ngonNgu, banViet, ban }: { ngonNgu: NgonNgu; banViet?: string; ban?: Ma }) {
  const hien = useDuongKhung();
  return (
    <div role="group" aria-label={NHAN[ban ?? ngonNgu]} className="inline-flex flex-wrap items-center gap-0.5 rounded-3xl border border-line bg-surface-2/60 p-0.5">
      <Muc dang={ban ?? ngonNgu} ngan href={ban ? undefined : ngonNgu === "en" ? banViet ?? "/" : banAnhAnToan(hien)} lop="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide" />
    </div>
  );
}

/** ZH-2 — nút biểu tượng ngôn ngữ ở thanh đầu trang của mọi bản: bấm mở bảng chọn. `<details>` của trình duyệt lo việc đóng mở (chạy cả
 *  khi chưa hydrate, link luôn nằm trong HTML); mã chỉ thêm Esc, bấm ra ngoài và tự đóng khi sang trang khác. */
export function NutChonNgonNgu({ dang, href }: { dang: Ma; href?: string }) {
  const hien = useDuongKhung();
  const goc = useRef<HTMLDetailsElement>(null);
  const cu = useRef(hien);
  useEffect(() => {
    const d = goc.current!;
    if (cu.current !== hien) d.open = false;      // sang trang khác thì đóng; bảng người dùng mở TRƯỚC khi trang nạp xong mã thì giữ
    cu.current = hien;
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
        <Languages className="size-5" aria-hidden /><span className="max-sm:hidden"><Co ma={dang} /></span><span aria-hidden className="max-sm:hidden">{DS.find((x) => x[0] === dang)![2]}</span>
      </summary>
      <div data-testid="bang-ngon-ngu" className="absolute right-0 hidden group-open:block top-full z-50 mt-2 w-44 rounded-2xl border border-line bg-surface p-1.5 shadow-card">
        <Muc dang={dang} href={href} lop="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium" />
      </div>
    </details>
  );
}
