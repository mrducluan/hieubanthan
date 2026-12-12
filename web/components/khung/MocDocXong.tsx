"use client";
// Mốc "đọc xong" (Gate 1 reading_completed). Tệp riêng: trang chỉ cần mốc (bài blog) không kéo cả khối cuối bài
// (CtaCuoiBai, CuoiPhanXem, góp ý) vào lúc mở trang — BLOG-EN ý 2. CuoiBaiDoc vẫn re-export cho lối import cũ.
import { useEffect, useRef } from "react";
import { docXong } from "@/lib/do-luong";
import { dangChanDocXong, ngheChanDocXong } from "@/lib/doc-xong-cho";

/** Mốc vô hình cuối bài: reading_completed khi (1) mốc lọt vào màn hình, (2) người dùng ĐÃ CUỘN trang từ lúc bài hiện,
 *  (3) đã ở với bài ít nhất `giayToiThieu` giây — tránh đếm "đọc xong" khi trang ngắn vừa mở đã thấy cuối bài,
 *  (4) Trục 1: báo cáo chương gập phía trên (Luận giải toàn bộ) không còn "chặn" — tức đã mở và cuộn hết chương cuối
 *  được đọc (lib/doc-xong-cho). Chặn được mở khi mốc đang trong màn hình → tính ngay (vẫn cần đã cuộn + đủ giây). */
export function MocDocXong({ moDun, them, giayToiThieu = 10 }: { moDun: string; them?: Record<string, unknown>; giayToiThieu?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const thamSo = useRef(them);
  thamSo.current = them;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const t0 = Date.now();
    let thay = false, daCuon = false, xong = false, hen: ReturnType<typeof setTimeout> | undefined;
    const thu = () => {
      if (xong || !thay || !daCuon || dangChanDocXong(moDun)) return;
      const conLai = giayToiThieu * 1000 - (Date.now() - t0);
      if (conLai > 0) { clearTimeout(hen); hen = setTimeout(thu, conLai); return; }
      xong = true; docXong(moDun, thamSo.current); io.disconnect(); window.removeEventListener("scroll", cuon);
    };
    const cuon = () => { daCuon = true; thu(); };
    const io = new IntersectionObserver(([e]) => { thay = Boolean(e?.isIntersecting); thu(); }, { threshold: 0.1 });
    io.observe(el);
    window.addEventListener("scroll", cuon, { passive: true });
    const boNghe = ngheChanDocXong(thu);
    return () => { io.disconnect(); window.removeEventListener("scroll", cuon); clearTimeout(hen); boNghe(); };
  }, [moDun, giayToiThieu]);
  return <div ref={ref} aria-hidden className="h-px w-full" data-testid={`doc-xong-${moDun}`} />;
}
