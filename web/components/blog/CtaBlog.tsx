"use client";
// Chân bài blog — CTA ĐỔI THEO MẢNG của bài (lib/blog-mang.ts): bài phong thuỷ mời xem nhà, bài thần số mời xem số…
// Khâu vòng tăng trưởng: THU HÚT → công cụ (người đọc blog từ Google thành người dùng công cụ), đo `cross_cta_viewed` /
// `cross_cta_clicked` với tu="blog" (den = mảng, ca_nhan = có luận giải nhỏ cá nhân hoá).
// Có hồ sơ trên máy → gọi /api/goi-y-cheo (engine ghép "luận giải nhỏ" từ con số đã tính + KB) và hiện câu riêng của mảng
// đó; chưa có → câu chung + 3 điều sẽ nhận. Dưới cùng dùng lại CtaCuoiBai (gợi mở chéo · luận giải/Sao · rủ bạn · ủng hộ).
import { useEffect, useRef, useState } from "react";
import { KhungCtaBlog } from "@/components/blog/CtaBlogKhung";
import { CtaCuoiBai } from "@/components/khung/CtaCuoiBai";
import { THONG_TIN_MANG, type MangBlog } from "@/lib/blog-mang";
import { ghi } from "@/lib/do-luong";
import { GoiYCheo, yeuCauGoiY, type TheGoiY } from "@/lib/goi-y-cheo";
import { tenGoi, useHoSo } from "@/lib/hoso";
import { useQuyUocDD } from "@/lib/quy-uoc-dd";
import { cn } from "@/lib/utils";

/** Luận giải nhỏ cá nhân hoá cho mảng đích (engine), khi có hồ sơ trên máy. */
function useTheRieng(mang: MangBlog): { the: TheGoiY | null; coHoSo: boolean; ten: string | null } {
  const hs = useHoSo();
  const quyUoc = useQuyUocDD();
  const [the, setThe] = useState<TheGoiY | null>(null);
  const dich = THONG_TIN_MANG[mang].mangGoiY;
  useEffect(() => {
    if (!hs || !dich) { setThe(null); return; }
    let huy = false;
    // Engine trả thẻ cho MỌI mảng khác "mảng hiện tại" → khai mảng hiện tại là một mảng khác đích để chắc chắn có thẻ đích.
    const hienTai = dich === "hom_nay" ? "than_so" : "hom_nay";
    fetch("/api/goi-y-cheo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(yeuCauGoiY(hienTai, hs, quyUoc)) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (huy) return;
        const kq = GoiYCheo.safeParse(d);
        setThe(kq.success ? kq.data.the.find((t) => t.mang === dich) ?? null : null);
      })
      .catch(() => { if (!huy) setThe(null); });
    return () => { huy = true; };
  }, [hs, quyUoc, dich]);
  return { the, coHoSo: Boolean(hs), ten: hs ? tenGoi(hs) : null };
}

export function CtaBlog({ mang, className }: { mang: MangBlog; className?: string }) {
  const tt = THONG_TIN_MANG[mang];
  const { the, coHoSo, ten } = useTheRieng(mang);
  const caNhan = Boolean(the?.ca_nhan);
  const khung = useRef<HTMLElement>(null);
  const daDo = useRef(false);
  useEffect(() => {
    const el = khung.current;
    if (!el || daDo.current) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && !daDo.current) { daDo.current = true; ghi("cross_cta_viewed", { tu: "blog", den: mang, ca_nhan: caNhan ? 1 : 0 }); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [mang, caNhan]);
  const bam = (tu: string) => ghi("cross_cta_clicked", { tu, den: mang, ca_nhan: caNhan ? 1 : 0 });

  return (
    <div className={cn("space-y-6", className)} data-nosnippet="">
      <KhungCtaBlog mang={mang} the={the} ten={ten} coHoSo={coHoSo} khungRef={khung} bam={bam} />
      <CtaCuoiBai moDun={tt.moDun} />
    </div>
  );
}

