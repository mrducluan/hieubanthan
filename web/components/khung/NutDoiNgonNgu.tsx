"use client";
// EN-ALL mục 3.1 — nút đổi ngôn ngữ trỏ tới TRANG TƯƠNG ĐƯƠNG (không về trang chủ). Máy chủ đặt `href` hoặc `banGoc` theo
// bảng đường dẫn; khi chuyển trang phía trình duyệt, đọc `usePathname()` + `<link rel="alternate" hreflang>` của trang
// hiện tại — một nguồn với thẻ SEO. Giữ #neo và query an toàn (?cach=…, ?so=…).
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { banAnhCuaTrang, banVietCuaTrang, laDuongEn } from "@/lib/duong-en";
import { CoNgonNgu } from "@/components/khung/CoNgonNgu";

const QUERY_GIU = ["cach", "so"];

export function NutDoiNgonNgu({ href, banGoc, sang, children, className, title, ariaLabel }: {
  href?: string;
  banGoc?: { cho: string; ve: string };
  sang: "vi" | "en";
  children?: React.ReactNode;
  className?: string;
  title?: string;
  ariaLabel?: string;
}) {
  const duong = usePathname() ?? "/";
  const macDinh = banGoc && (banGoc.cho === duong || (sang === "vi" && !laDuongEn(duong)))
    ? banGoc.ve
    : sang === "vi"
      ? (laDuongEn(duong) ? banVietCuaTrang(duong) : duong)
      : banAnhCuaTrang(duong);
  const [dich, setDich] = useState(href ?? macDinh);
  useEffect(() => {
    let d = macDinh;
    const l = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${sang}"]`);
    if (l?.href) {
      try {
        const u = new URL(l.href);
        if ((u.origin === location.origin || u.pathname.startsWith("/")) && (sang === "en") === laDuongEn(u.pathname)) {
          d = u.pathname;
        }
      } catch { /* giữ mặc định */ }
    }
    const q = new URLSearchParams();
    const hien = new URLSearchParams(location.search);
    QUERY_GIU.forEach((k) => { const v = hien.get(k); if (v && /^[\w,.-]{1,40}$/.test(v)) q.set(k, v); });
    setDich(d.split(/[?#]/)[0] + (q.size ? `?${q}` : "") + (/^#[\w-]{1,60}$/.test(location.hash) ? location.hash : ""));
  }, [macDinh, sang, duong]);
  const noiDung = children ?? (
    <>
      <CoNgonNgu sang={sang} />
      <span className="sr-only">{sang === "vi" ? "Switch to Vietnamese" : "Switch to English"}</span>
    </>
  );
  const nhan = ariaLabel ?? (sang === "vi" ? "Switch to Vietnamese (Tiếng Việt)" : "Chuyển sang tiếng Anh (English)");
  const chuTitle = title ?? (sang === "vi" ? "Tiếng Việt" : "English");
  // <a> thường (không next/link): đổi ngôn ngữ là tải lại cả khung trang (html lang, khung, catalog đều đổi).
  return (
    <a href={dich} lang={sang} hrefLang={sang} title={chuTitle} aria-label={nhan}
      className={className} data-testid={sang === "vi" ? "doi-tieng-viet" : "doi-tieng-anh"}>
      {noiDung}
    </a>
  );
}
