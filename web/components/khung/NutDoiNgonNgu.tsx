"use client";
// EN-ALL mục 3.1 — nút đổi ngôn ngữ trỏ tới TRANG TƯƠNG ĐƯƠNG (không về trang chủ). Máy chủ đặt `href` theo bảng đường dẫn;
// khi trang tự khai hreflang (trang kiến thức có slug do engine sinh) thì trình duyệt lấy đúng link `<link rel="alternate"
// hreflang>` của trang — một nguồn với thẻ SEO. Giữ #neo và query an toàn (?cach=…).
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const QUERY_GIU = ["cach", "so"];
/** Lựa chọn ngôn ngữ được nhớ TRÊN MÁY (localStorage, không cookie → không đụng cache CDN của trang công khai). */
export const KHOA_NGON_NGU = "hbt.ngon_ngu";

export type NgonNguDich = "vi" | "en" | "zh-Hant" | "zh-Hans" | "ko";
const TESTID = { vi: "doi-tieng-viet", en: "doi-tieng-anh", "zh-Hant": "doi-tieng-hoa", "zh-Hans": "doi-gian-the", ko: "doi-tieng-han" } as const;

/** Trang tương đương ở ngôn ngữ `sang` theo hreflang của ĐÚNG trang đang mở. Bấm link trước khi trang hydrate xong thì thẻ hreflang
 *  của trang cũ còn sót trong <head>, đứng TRƯỚC thẻ của trang mới → tìm thẻ tự trỏ về URL đang mở rồi lấy thẻ `sang` cùng nhóm
 *  (mọi trang khai liền nhau: chính nó, bản kia, x-default). Trang không khai hreflang → null (dùng href theo bảng). */
function banDichCuaTrang(sang: NgonNguDich): string | null {
  const ds = [...document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')];
  const duong = (l: HTMLLinkElement) => { try { return new URL(l.href).pathname; } catch { return ""; } };
  const i = ds.findIndex((l) => l.hreflang !== sang && l.hreflang !== "x-default" && duong(l) === location.pathname);
  if (i < 0) return null;
  const day = ds[i]!.hreflang;
  for (const l of ds.slice(i + 1)) {
    if (l.hreflang === sang) return duong(l) || null;
    if (l.hreflang === day) break;   // sang nhóm của trang khác
  }
  return null;
}

export function NutDoiNgonNgu({ href, sang, children, className }: { href: string; sang: NgonNguDich; children: React.ReactNode; className?: string }) {
  const [dich, setDich] = useState(href);
  const duong = usePathname();
  useEffect(() => {
    const doc = () => {
      const d = banDichCuaTrang(sang) ?? href;
      const q = new URLSearchParams();
      const hien = new URLSearchParams(location.search);
      QUERY_GIU.forEach((k) => { const v = hien.get(k); if (v && /^[\w,.-]{1,40}$/.test(v)) q.set(k, v); });
      setDich(d.split(/[?#]/)[0] + (q.size ? `?${q}` : "") + (/^#[\w-]{1,60}$/.test(location.hash) ? location.hash : ""));
    };
    doc();
    // Chuyển trang phía trình duyệt: metadata của trang mới (có thẻ hreflang) vào <head> SAU khi đường dẫn đã đổi → đọc lại.
    const theo = new MutationObserver(doc);
    theo.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "hreflang"] });
    return () => theo.disconnect();
  }, [href, sang, duong]);
  // <a> thường (không next/link): đổi ngôn ngữ là tải lại cả khung trang (html lang, khung, catalog đều đổi).
  const nho = () => { try { localStorage.setItem(KHOA_NGON_NGU, sang.toLowerCase()); sessionStorage.removeItem("hbt.goi_y_ngon_ngu.an"); } catch { /* trình duyệt chặn lưu trữ: bỏ qua */ } };
  return <a href={dich} onClick={nho} lang={sang} hrefLang={sang} className={className} data-testid={TESTID[sang]}>{children}</a>;
}
