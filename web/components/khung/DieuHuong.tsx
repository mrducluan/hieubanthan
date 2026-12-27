"use client";
// Menu đầu trang — mục cha + menu con quản lý ở CMS "Menu đầu trang" (lib/cms.ts menuDauTrangCms); CMS chưa nối / lỗi
// → MENU_DAU_TRANG trong code. Máy tính (từ lg = 1024px; hẹp hơn thì sáu mục tiếng Việt không đủ chỗ cạnh logo): thanh trên, mục có menu con mở bảng thả xuống (rê chuột, bấm mũi tên, hoặc
// Tab + Enter; Esc / bấm ra ngoài để đóng). Điện thoại + máy tính bảng: tab dưới (mục chọn "Hiện ở tab dưới", tối đa 5) + nút "Menu"
// ở góc phải mở toàn bộ menu (kể cả menu con và mục không có ở tab dưới, vd Blog).
// Bốn trung tâm Bản thân · Hợp đôi · Huyền học · Tài khoản là "nhà" dễ nhận ra (docs/THIET-KE-UI.md §5) — mặc định giữ.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/khung/Lien";
import { usePathname } from "next/navigation";
import {
  BookOpen, CalendarDays, ChevronDown, Compass, HeartHandshake, Menu, Newspaper, Sparkles, Star, UserRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { dangOMuc, mucDangO, MENU_DAU_DU_PHONG, type BieuTuong, type MucMenu } from "@/lib/menu-dau-trang";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Logo } from "./Logo";
import { NutDoiChuDe } from "./ChuDe";
import { useNgonNgu } from "./NgonNgu";
import { useDuongKhung } from "./DuongKhung";
import { DoiNgonNgu, NutChonNgonNgu, banAnhAnToan } from "./DoiNgonNgu";
import { CHU_KHUNG } from "@/lib/khung-en";
import { banVietCuaTrang, duongEnDeSo, laDuongEn } from "@/lib/duong-en";

/** Đường dẫn đang mở để so khớp mục menu: bản Việt nguyên đường dẫn (`useDuongKhung()`); bản Anh đổi về URL Anh (mục menu bản Anh đã là
 *  URL Anh; trang Việt được rewrite cũng về đúng URL Anh của nó). */
export function useDuongSo(): string {
  const path = useDuongKhung();
  const { ngonNgu } = useNgonNgu();
  return ngonNgu === "en" ? duongEnDeSo(path) : path;
}

export const ICON_MENU: Record<BieuTuong, LucideIcon> = {
  lap_lanh: Sparkles, trai_tim: HeartHandshake, la_ban: Compass, sach: BookOpen, bao: Newspaper, sao: Star,
  lich: CalendarDays, nguoi: UserRound,
};

function MucCoCon({ m, on, i }: { m: MucMenu; on: boolean; i: number }) {
  // Rê chuột và bấm giữ trạng thái riêng: rê vào (đã mở) rồi bấm mũi tên không làm bảng đóng lại.
  const [re, setRe] = useState(false);
  const [bam, setBam] = useState(false);
  const mo = re || bam;
  const setMo = (v: boolean) => { setRe(v); setBam(v); };
  const goc = useRef<HTMLDivElement>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => setMo(false), [path]);
  useEffect(() => {
    if (!mo) return;
    const ngoai = (e: PointerEvent) => { if (!goc.current?.contains(e.target as Node)) setMo(false); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (goc.current?.contains(document.activeElement)) nut.current?.focus();   // không để con trỏ bàn phím rơi về đầu trang
      setMo(false);
    };
    document.addEventListener("pointerdown", ngoai);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", ngoai); document.removeEventListener("keydown", esc); };
  }, [mo]);
  const id = `menu-con-${i}`;
  const k = CHU_KHUNG[useNgonNgu().ngonNgu];
  return (
    <div ref={goc} className="relative" onMouseEnter={() => setRe(true)} onMouseLeave={() => setRe(false)}
      onBlur={(e) => { if (!goc.current?.contains(e.relatedTarget as Node | null)) setMo(false); }}>
      <div className={cn(
        "flex items-center whitespace-nowrap rounded-full text-sm font-medium text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg",
        on && "bg-jade/15 text-jade shadow-[inset_0_0_0_1px_rgb(var(--jade)/0.32)] hover:text-jade",
      )}>
        <Link href={m.href} aria-current={on ? "page" : undefined} className="py-2.5 pl-2.5 xl:pl-4 xl:pr-1">{m.ten}</Link>
        <button ref={nut} type="button" aria-expanded={mo} aria-controls={id} aria-label={k.mo_menu_con(m.ten)}
          onClick={() => (bam ? setMo(false) : setBam(true))} className="grid min-h-10 place-items-center rounded-full pl-0.5 pr-2 xl:pr-3">
          <ChevronDown className={cn("size-3.5 transition-transform", mo && "rotate-180")} aria-hidden />
        </button>
      </div>
      {/* pt-2 nối khoảng trống giữa nút và bảng để rê chuột xuống không bị đóng */}
      {/* > 6 menu con (vd "Năm 2027", "Huyền học") → hai cột, bảng không cao quá màn hình */}
      <div id={id} hidden={!mo} className={cn("absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2", m.con.length > 6 ? "w-[36rem]" : "w-72")}>
        <ul className={cn("rounded-2xl border border-line bg-surface/95 p-2 shadow-card backdrop-blur-lg", m.con.length > 6 && "grid grid-cols-2 gap-x-1")} data-testid="menu-con">
          {m.con.map((c) => (
            <li key={c.href + c.ten}>
              <Link href={c.href} onClick={() => setMo(false)} className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-2/70 focus-visible:bg-surface-2/70">
                <span className="block text-sm font-medium text-fg">{c.ten}</span>
                {c.mo_ta ? <span className="mt-0.5 block text-xs leading-snug text-fg-muted">{c.mo_ta}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MenuDiDong({ muc, hrefNgonNgu }: { muc: MucMenu[]; hrefNgonNgu: string }) {
  const [mo, setMo] = useState(false);
  const path = usePathname();
  const so = useDuongSo();
  const { ngonNgu } = useNgonNgu();
  const k = CHU_KHUNG[ngonNgu];
  useEffect(() => setMo(false), [path]);
  return (
    <>
      <button type="button" onClick={() => setMo(true)} aria-label={k.mo_menu} aria-haspopup="dialog" aria-expanded={mo} data-testid="nut-menu"
        className="grid size-11 place-items-center rounded-full text-fg-muted hover:bg-surface-2/60 hover:text-fg lg:hidden">
        <Menu className="size-5" aria-hidden />
      </button>
      <Sheet open={mo} onOpenChange={setMo}>
        <SheetContent title={k.menu}>
          {/* Ngôn ngữ + giao diện: tiện ích ít đổi nên nằm đầu bảng menu, thanh trên điện thoại chỉ còn logo · tên · ngôn ngữ · menu. */}
          <div className="mb-3 border-b border-line pb-2" data-testid="menu-tien-ich">
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="text-sm text-fg-muted">{k.menu_ngon_ngu}</span>
              <DoiNgonNgu ngonNgu={ngonNgu} href={hrefNgonNgu} />
            </div>
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="text-sm text-fg-muted">{k.menu_giao_dien}</span>
              <NutDoiChuDe en={ngonNgu === "en"} />
            </div>
          </div>
          <nav aria-label={k.menu_day_du} data-testid="menu-di-dong">
            <ul className="space-y-4">
              {muc.map((m) => {
                const Icon = ICON_MENU[m.bieu_tuong] ?? Compass;
                return (
                  <li key={m.href + m.ten}>
                    <Link href={m.href} onClick={() => setMo(false)} className={cn("flex min-h-11 items-center gap-3 rounded-xl px-2 font-medium",
                      dangOMuc(so, m) ? "text-gold" : "text-fg")}>
                      <Icon className="size-5" aria-hidden />{m.ten}
                    </Link>
                    {m.con.length ? (
                      <ul className="ml-10 mt-1 grid grid-cols-2 gap-x-3">
                        {m.con.map((c) => (
                          <li key={c.href + c.ten}>
                            <Link href={c.href} onClick={() => setMo(false)} className="flex min-h-11 flex-col justify-center py-1 text-sm text-fg-muted hover:text-fg">
                              <span>{c.ten}</span>
                              {c.mo_ta && <span className="line-clamp-2 text-[11px] leading-snug text-fg-faint">{c.mo_ta}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** `banViet` (bản Anh): trang Việt tương đương máy chủ đã tra cho URL `cho` (trang con cụm kiến thức có slug Anh ≠ slug Việt);
 *  chỉ dùng khi đúng trang đang mở — chuyển trang phía trình duyệt thì quay về suy theo bảng (nút còn đọc hreflang của trang). */
export function ThanhTren({ muc = MENU_DAU_DU_PHONG, banViet }: { muc?: MucMenu[]; banViet?: { cho: string; ve: string } }) {
  const so = useDuongSo();
  const hien = useDuongKhung();
  const { ngonNgu } = useNgonNgu();
  const k = CHU_KHUNG[ngonNgu];
  const sang = mucDangO(so, muc);
  const hrefNgonNgu = ngonNgu === "en" ? (banViet?.cho === hien ? banViet.ve : laDuongEn(hien) ? banVietCuaTrang(hien) : hien) : banAnhAnToan(hien);
  return (
    <header data-thanh-dau className="glass-chrome vach-sang sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6">
        <Link href={ngonNgu === "en" ? "/en" : "/"} className="group flex min-h-11 min-w-0 items-center gap-2 sm:gap-2.5 lg:shrink-0" aria-label={k.ve_trang_chu}>
          <Logo className="h-7 w-auto transition-transform duration-500 group-hover:scale-105" />
          <span className="whitespace-nowrap font-serif text-xl tracking-tight">{k.ten_site}</span>
        </Link>
        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1" aria-label={k.dieu_huong} data-testid="menu-dau-trang">
          {muc.map((m, i) => {
            const on = i === sang;
            return m.con.length ? <MucCoCon key={i} m={m} on={on} i={i} /> : (
              <Link
                key={i}
                href={m.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-full px-2.5 py-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-surface-2/70 hover:text-fg xl:px-4",
                  on && "bg-jade/15 text-jade shadow-[inset_0_0_0_1px_rgb(var(--jade)/0.32)] hover:text-jade",
                )}
              >
                {m.ten}
              </Link>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* ZH-2: một nút biểu tượng ngôn ngữ, bấm mở bảng chọn; đích = trang tương đương. */}
          <NutChonNgonNgu dang={ngonNgu} {...(ngonNgu === "en" ? { hrefVi: hrefNgonNgu } : { hrefEn: hrefNgonNgu })} />
          {/* Sáng/tối: từ lg ở thanh trên; hẹp hơn thì nằm trong bảng menu. */}
          <NutDoiChuDe en={ngonNgu === "en"} className="max-lg:hidden" />
          <MenuDiDong muc={muc} hrefNgonNgu={hrefNgonNgu} />
        </div>
      </div>
    </header>
  );
}

export function TabDuoi({ muc = MENU_DAU_DU_PHONG }: { muc?: MucMenu[] }) {
  const path = useDuongSo();
  const k = CHU_KHUNG[useNgonNgu().ngonNgu];
  const tab = muc.filter((m) => m.di_dong).slice(0, 5);
  const sang = mucDangO(path, tab);
  if (!tab.length) return null;
  return (
    <nav
      data-thanh-duoi
      className="fixed inset-x-0 bottom-0 z-40 px-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-1 lg:hidden"
      aria-label={k.dieu_huong}
    >
      <ul
        className="glass-chrome grid rounded-full border px-1.5"
        style={{ gridTemplateColumns: `repeat(${Math.max(tab.length, 1)}, minmax(0, 1fr))` }}
      >
        {tab.map((m, i) => {
          const on = i === sang;
          const Icon = ICON_MENU[m.bieu_tuong] ?? Compass;
          return (
            <li key={i}>
              <Link
                href={m.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium text-fg-muted transition-[color,transform] active:scale-95",
                  on && "text-jade before:absolute before:inset-x-5 before:top-0 before:h-0.5 before:rounded-full before:bg-jade before:shadow-[0_0_10px_rgb(var(--jade)/0.75)]",
                )}
              >
                <Icon className={cn("size-[1.15rem]", on && "drop-shadow-[0_0_6px_rgb(var(--jade)/0.5)]")} aria-hidden />
                {m.ten_di_dong ?? m.ten}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
