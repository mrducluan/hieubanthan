"use client";
/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — cuộn tới đây = đọc xong (reading_completed, nguồn zh-hans).
import { useEffect, useRef } from "react";
import { docXong } from "@/lib/do-luong";

export function MocDocXongZh({ moDun }: { moDun: string }) {
  const r = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!r.current) return;
    const io = new IntersectionObserver((ds) => { if (ds.some((d) => d.isIntersecting)) { docXong(moDun, { nguon: "zh-hans" }); io.disconnect(); } });
    io.observe(r.current);
    return () => io.disconnect();
  }, [moDun]);
  return <span ref={r} aria-hidden className="block h-px" />;
}
