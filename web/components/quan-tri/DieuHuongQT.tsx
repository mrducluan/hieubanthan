"use client";
// CMS-12 — khung riêng của khu quản trị: menu, chân trang và thanh tab dành cho khách ẩn đi (globals.css, [data-khu-qt]), thay bằng một hàng
// nối sang web và CMS. Tab đang mở luôn được cuộn vào tầm mắt (điện thoại: trước nằm ngoài mép phải).
import Link from "@/components/khung/Lien";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const MUC: [string, string][] = [
  ["/quan-tri", "Tổng quan"], ["/quan-tri/tang-truong", "Tăng trưởng"], ["/quan-tri/doanh-thu", "Doanh thu & Sao"], ["/quan-tri/tri-thuc", "Kho tri thức"],
  ["/quan-tri/hoi-dap", "Hỏi đáp"], ["/quan-tri/chuyen-gia", "Hỏi chuyên gia"], ["/quan-tri/hoc", "Học từ góp ý"], ["/quan-tri/nguoi-dung", "Người dùng & Sao"], ["/quan-tri/cai-dat", "Cài đặt"],
];

export function DieuHuongQT({ cms }: { cms: string | null }) {
  const p = usePathname();
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const x = nav.current, dang = x?.querySelector<HTMLElement>("[aria-current=page]");
    if (x && dang) x.scrollLeft = dang.offsetLeft - x.offsetLeft - (x.clientWidth - dang.offsetWidth) / 2;
  }, [p]);
  return (
    <div data-khu-qt className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
        <Link href="/quan-tri" className="inline-flex min-h-10 items-center font-serif text-lg">Quản trị Hiểu Bản Thân</Link>
        <span className="flex gap-5">
          <Link href="/" className="inline-flex min-h-10 items-center text-fg-muted hover:text-fg">Xem web</Link>
          {cms && <a href={cms} className="inline-flex min-h-10 items-center text-fg-muted hover:text-fg" data-testid="qt-mo-cms">Bài viết và trang (CMS)</a>}
        </span>
      </div>
      {p !== "/quan-tri/xac-thuc" && (
        <nav ref={nav} aria-label="Quản trị" className="flex gap-1 overflow-x-auto whitespace-nowrap border-b border-line/60 text-sm">
          {MUC.map(([href, ten]) => {
            const dang = href === "/quan-tri" ? p === href : p.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={dang ? "page" : undefined}
                className={cn("-mb-px border-b-2 px-3 py-2.5", dang ? "border-gold text-fg" : "border-transparent text-fg-muted hover:text-fg")}>
                {ten}
              </Link>
            );
          })}
        </nav>)}
    </div>
  );
}
