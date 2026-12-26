"use client";
// HN-GOP — "mặt số" của thẻ ngày: vòng 1–9 như thẻ Số chủ đạo ở /than-so, nhưng BIẾT người xem là ai — kim dừng ở số
// ngày cá nhân (engine trả), bốn con số của người xem (engine trả ở bài đọc thần số) được chấm ngay trên vòng.
// Web chỉ VẼ: số nào không phải 1–9 (11, 22, 33…) không chấm, không rút gọn (lib/nhip-trang.soTrenMat).
// Chuyển động: vòng chảy + vòng chấm quay (lớp CSS có sẵn, tự tắt khi giảm chuyển động), kim quay tới số, chấm nảy ra
// (motion, tắt khi useReducedMotion). Không màu đỏ.
import { motion, useReducedMotion } from "motion/react";
import { gocCuaSo, soTrenMat } from "@/lib/nhip-trang";

export type SoCuaToi = { vi_tri: string; ten: string; gia_tri: number };

const C = 140;
const VONG = [9, 1, 2, 3, 4, 5, 6, 7, 8] as const;
const MAU_KHAC = "rgb(var(--fg-muted))";
const MAU: Record<string, string> = { duong_doi: "rgb(var(--jade))", su_menh: "rgb(var(--gold-vien))", linh_hon: "rgb(var(--moon))", nhan_cach: MAU_KHAC };

function diem(deg: number, r: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [+(C + r * Math.cos(rad)).toFixed(2), +(C + r * Math.sin(rad)).toFixed(2)];
}
function cung(r: number, a0: number, a1: number): string {
  const [x0, y0] = diem(a0, r), [x1, y1] = diem(a1, r);
  return `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`;
}

export function MatSoNgay({ so, nhan, vien, aria, cacSo = [], className = "" }: {
  /** Số ngày cá nhân (engine). */ so: number; nhan: string; vien?: string; aria: string;
  /** Bốn con số của người xem (engine) — chỉ số 1–9 mới được chấm trên vòng. */ cacSo?: SoCuaToi[]; className?: string;
}) {
  const giam = useReducedMotion();
  const goc = gocCuaSo(so);
  const coKim = soTrenMat(so) !== null;
  // Mỗi số một chấm (hai vị trí cùng số → một chấm, màu của vị trí đứng trước); số trùng ngày hôm nay không chấm riêng — cung vàng đã chỉ.
  const cham = new Map<number, string>();
  for (const s of cacSo) { const n = soTrenMat(s.gia_tri); if (n !== null && n !== so && !cham.has(n)) cham.set(n, MAU[s.vi_tri] ?? MAU_KHAC); }
  const cuaToi = new Set(cacSo.map((s) => soTrenMat(s.gia_tri)).filter((n): n is number => n !== null));
  return (
    <div role="img" aria-label={aria} className={`relative mx-auto aspect-square w-full max-w-[17.5rem] ${className}`} data-testid="mat-so-ngay" data-so={so}>
      <span className="pointer-events-none absolute left-1/2 top-1/2 size-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden
        style={{ background: "radial-gradient(circle, rgb(var(--gold) / 0.3) 0%, rgb(var(--gold) / 0) 70%)" }} />
      <svg viewBox="0 0 280 280" className="absolute inset-0 size-full select-none" aria-hidden>
        <circle cx={C} cy={C} r="112" fill="none" stroke="rgb(var(--line))" strokeWidth="1.2" />
        <circle cx={C} cy={C} r="93" fill="none" stroke="rgb(var(--jade) / 0.4)" strokeWidth="1.1" strokeDasharray="2 7" className="svg-tam quay-nguoc" />
        <circle cx={C} cy={C} r="93" pathLength={1} fill="none" stroke="rgb(var(--jade) / 0.6)" strokeWidth="1.4" strokeLinecap="round" className="dong-chay" />
        {VONG.map((n) => {
          const a = gocCuaSo(n), [x0, y0] = diem(a, 112), [x1, y1] = diem(a, 118), [tx, ty] = diem(a, 131);
          const homNay = n === so, toi = cuaToi.has(n);
          return (
            <g key={n}>
              <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="rgb(var(--fg-faint) / 0.6)" strokeWidth="1" />
              <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize={homNay ? 14 : 12} fontWeight={homNay || toi ? 700 : 500}
                fill={homNay ? "rgb(var(--gold-chu))" : toi ? "rgb(var(--fg))" : "rgb(var(--fg-muted))"}>{n}</text>
            </g>
          );
        })}
        {coKim && <path d={cung(112, goc - 15, goc + 15)} fill="none" stroke="rgb(var(--gold))" strokeWidth="5" strokeLinecap="round" data-testid="mat-so-cung" />}
        {[...cham].map(([n, mau], i) => {
          const [x, y] = diem(gocCuaSo(n), 112);
          return <motion.circle key={n} cx={x} cy={y} r="5.5" fill={mau} stroke="rgb(var(--surface))" strokeWidth="2" className="svg-tam" data-testid="mat-so-cham" data-so={n}
            initial={giam ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9 + i * 0.12, duration: 0.35, ease: "backOut" }} />;
        })}
      </svg>
      {/* Kim: dải hẹp cao bằng mặt số, quay quanh tâm từ đỉnh (số 9) tới số hôm nay. KHÔNG dùng lớp phủ vuông: quay chéo thì góc
          vuông thò ra ngoài mặt số, làm trang cuộn ngang ở 390px vào những ngày số 1, 2, 4… */}
      {coKim && (
        <motion.div className="pointer-events-none absolute inset-y-0 left-1/2 -ml-[5px] w-[10px]" aria-hidden data-testid="mat-so-kim" data-goc={goc}
          initial={giam ? false : { rotate: 0 }} animate={{ rotate: goc }} transition={{ duration: 1.5, ease: [0.2, 0.8, 0.2, 1] }}>
          <span className="absolute left-1/2 top-[13.5%] -translate-x-1/2 border-x-[5px] border-b-[10px] border-x-transparent border-b-[rgb(var(--gold-vien))]" />
        </motion.div>
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="eyebrow !text-[rgb(var(--tot-chu))]">{nhan}</span>
        <motion.span className="chu-sao mt-0.5 font-serif text-8xl font-semibold leading-none tracking-tight" data-testid="so-ngay-ca-nhan"
          initial={giam ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: "easeOut" }}>{so}</motion.span>
        {vien && <span className="nhan-sao mt-2 inline-flex rounded-full px-3 py-0.5 text-xs font-semibold tracking-wide">{vien}</span>}
      </div>
    </div>
  );
}

/** Dòng chú thích dưới mặt số: bốn con số của người xem, cùng màu chấm trên vòng. */
export function ChuThichSo({ cacSo, tieuDe }: { cacSo: SoCuaToi[]; tieuDe: string }) {
  if (!cacSo.length) return null;
  return (
    <ul aria-label={tieuDe} className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-fg-muted" data-testid="mat-so-chu-thich">
      {cacSo.map((s) => (
        <li key={s.vi_tri} className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: MAU[s.vi_tri] ?? MAU_KHAC }} aria-hidden />
          <b className="font-semibold text-fg">{s.gia_tri}</b> {s.ten}
        </li>
      ))}
    </ul>
  );
}
