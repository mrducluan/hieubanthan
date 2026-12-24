"use client";
// UI-D2 — đuôi trang công cụ (cụm kiến thức, bài viết, giới thiệu, hỏi đáp chung) viết cho người CHƯA có lá số và cho máy tìm
// kiếm. Người đã có hồ sơ trên máy thì phần này gập sau một nút — trang ngắn đi ~10 màn hình điện thoại. HTML máy chủ không
// đổi (nội dung luôn nằm trong trang, chỉ ẩn bằng CSS sau khi trình duyệt đọc thấy hồ sơ); link neo trỏ vào trong thì tự mở.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { useHoSo } from "@/lib/hoso";
import { cn } from "@/lib/utils";

export function GapKhiCoHoSo({ nhan, moDun, children }: { nhan: string; moDun: string; children: ReactNode }) {
  const hoSo = useHoSo();
  const [mo, setMo] = useState(false);
  const goc = useRef<HTMLDivElement>(null);
  const gap = Boolean(hoSo) && !mo;
  useEffect(() => {
    const xet = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id && goc.current?.querySelector(`#${CSS.escape(id)}`)) setMo(true);
    };
    xet();
    window.addEventListener("hashchange", xet);
    return () => window.removeEventListener("hashchange", xet);
  }, []);
  return (
    <>
      {gap && (
        <button type="button" aria-expanded={false} data-testid="duoi-trang-mo"
          onClick={() => { setMo(true); ghi("chart_interacted", { mo_dun: moDun, kind: "duoi_trang_mo" }); }}
          className="mx-auto mt-12 flex min-h-11 w-full max-w-5xl items-center justify-between gap-3 rounded-2xl border border-line/70 px-4 py-3 text-left text-sm text-fg-muted transition-colors hover:border-gold/50 hover:text-fg print:hidden">
          {nhan}
          <ChevronDown className="size-4 shrink-0" aria-hidden />
        </button>
      )}
      <div ref={goc} data-testid="duoi-trang" data-gap={gap ? "1" : "0"} className={cn(gap && "hidden print:block")}>{children}</div>
    </>
  );
}
