"use client";
// UI-5 — khung (menu, chữ, phông, thẻ <html lang>) dựng một lần ở máy chủ theo ngôn ngữ của lượt tải. Bấm link sang bản ngôn ngữ khác thì phải
// tải lại cả trang, không chuyển trang trong trình duyệt (khung sẽ giữ chữ của bản cũ).
import { useEffect } from "react";

export function RoiBan({ goc }: { goc: string }) {
  useEffect(() => {
    const bam = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin || a.pathname === goc || a.pathname.startsWith(`${goc}/`)) return;
      e.preventDefault(); e.stopPropagation();
      location.assign(a.href);
    };
    document.addEventListener("click", bam, true);
    return () => document.removeEventListener("click", bam, true);
  }, [goc]);
  return null;
}
