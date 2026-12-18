"use client";
import { motion, useReducedMotion } from "motion/react";
import { VongLacThu } from "./VongLacThu";
import { EASE } from "@/lib/chuyen-dong";
import { cn } from "@/lib/utils";

/** Dữ liệu một "số lớn" — đã chọn theo PHÁI ĐANG XEM (UI-TS: trước luôn lấy số Pitago, dưới lại đọc Phillips → 33 trên, 6
 *  dưới). `theo` nói số này của phái nào; `khac` (nếu có) là phái kia ra số khác — một dòng, không giấu, không lặp. */
export interface SoLonDl {
  so: string; /** Dạng đầy đủ khi khác `so` (vd Phillips 33/6). */ dayDu?: string;
  tieuDe?: string; nhan?: string; cau?: string; theo: string; khac?: string;
  /** Luận giải ngắn của số (hướng lớn + mặt tối, từ bài đọc engine) — hiện ngay dưới số, khỏi cuộn qua nhiều màn hình mới thấy lời đọc. */ luan?: { huong?: string; matToi?: string; matToiNhan: string; docTiep: string };
}

// Khoảnh khắc "được hiểu": một con số lớn + từ khoá + một câu (docs/THIET-KE-UI.md §4.1).
/** `cap`: thẻ tiêu đề của từ khoá — "h2" khi trang đã có <h1> riêng (bài đọc /than-so). */
export function SoLon({ dl, dan, cap = "h1" }: { dl: SoLonDl; dan: string; cap?: "h1" | "h2" }) {
  const TieuDe = cap === "h1" ? motion.h1 : motion.h2;
  const giam = useReducedMotion();
  const vao = (tre: number) =>
    giam ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: tre, duration: 0.6, ease: EASE } };
  return (
    <section className="flex flex-col items-center text-center" aria-labelledby="so-chu-dao">
      <motion.p {...vao(0)} className="eyebrow">{dan}</motion.p>
      <div className="relative my-4 grid size-56 place-items-center sm:size-64">
        <VongLacThu className="absolute inset-0 size-full" quay />
        <div className="absolute inset-[22%] rounded-full bg-gold/10 blur-2xl" aria-hidden />
        <motion.span
          id="so-chu-dao"
          data-testid="so-duong-doi"
          {...(giam ? {} : { initial: { opacity: 0, scale: 0.6, filter: "blur(12px)" }, animate: { opacity: 1, scale: 1, filter: "blur(0px)" }, transition: { delay: 0.15, duration: 0.9, ease: EASE } })}
          className={cn("text-gradient-gold relative font-serif leading-none", dl.so.length > 2 ? "text-[4.5rem] sm:text-[5.5rem]" : "text-[7rem] sm:text-[8.5rem]")}
        >
          {dl.so}
        </motion.span>
      </div>
      {dl.dayDu && <motion.p {...vao(0.4)} className="-mt-2 mb-2 font-mono text-sm text-fg-faint">{dl.dayDu}</motion.p>}
      {dl.tieuDe && <TieuDe {...vao(0.5)} className="text-3xl sm:text-4xl">{dl.tieuDe}</TieuDe>}
      {dl.nhan && <motion.p {...vao(0.6)} className="mt-2 text-xs font-semibold uppercase tracking-widest text-gold">{dl.nhan}</motion.p>}
      {dl.cau && <motion.p {...vao(0.7)} className="mt-3 max-w-md text-fg-muted">{dl.cau}</motion.p>}
      {dl.luan && (dl.luan.huong || dl.luan.matToi) && (
        <motion.div {...vao(0.75)} className="mt-4 w-full max-w-md rounded-xl border border-gold/25 bg-gold/5 p-3 text-left text-sm leading-relaxed" data-testid="so-lon-luan">
          {dl.luan.huong && <p>{dl.luan.huong}</p>}
          {dl.luan.matToi && <p className={dl.luan.huong ? "mt-2" : undefined}><span className="font-semibold text-[rgb(var(--chuy-chu))]">{dl.luan.matToiNhan}</span> {dl.luan.matToi}</p>}
          <a href="#bon-so" className="mt-2 inline-block text-xs font-medium text-gold hover:underline">{dl.luan.docTiep} ↓</a>
        </motion.div>
      )}
      <motion.p {...vao(0.8)} className="mt-4 text-xs text-fg-faint" data-testid="so-lon-theo">
        {dl.theo}{dl.khac && <> · <span className="text-moon">{dl.khac}</span></>}
      </motion.p>
    </section>
  );
}
