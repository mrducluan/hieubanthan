"use client";
// BLOG-EN ý 2 — phần phụ của bài đọc (khối mời chân bài, ô tra giữa bài) KHÔNG tải JS lúc mở trang: máy chủ vẽ sẵn bản
// tĩnh (chữ + link đủ cho Google), trình duyệt chỉ tải bản tương tác khi người đọc cuộn tới gần (cách ~1 màn hình).
// Điện thoại bớt việc ở luồng chính đúng lúc trang đang hiện (TBT, LCP).
import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

/** true khi phần tử (hoặc phần tử khớp `chon`) cách màn hình ≤ `le` px; không có IntersectionObserver → true ngay. */
export function useGan(el: () => Element | null, le = 900): boolean {
  const [gan, setGan] = useState(false);
  useEffect(() => {
    if (gan) return;
    const e = el();
    if (!e || typeof IntersectionObserver === "undefined") { setGan(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setGan(true); io.disconnect(); } },
      { rootMargin: `${le}px 0px` });
    io.observe(e);
    return () => io.disconnect();
  }, [gan, el, le]);
  return gan;
}

/** Bọc bản tĩnh `children`; gần tới thì nạp `nap()` rồi thay bằng bản tương tác với `props`. Nạp lỗi → giữ bản tĩnh. */
export function TaiKhiGan<P extends object>({ nap, props, children, className }: {
  nap: () => Promise<ComponentType<P>>; props: P; children: ReactNode; className?: string;
}) {
  const boc = useRef<HTMLDivElement>(null);
  const lay = useCallback(() => boc.current, []);
  const gan = useGan(lay);
  const [C, setC] = useState<ComponentType<P> | null>(null);
  useEffect(() => {
    if (!gan || C) return;
    let huy = false;
    nap().then((m) => { if (!huy) setC(() => m); }).catch(() => {});
    return () => { huy = true; };
  }, [gan, C, nap]);
  return <div ref={boc} className={className}>{C ? <C {...props} /> : children}</div>;
}
