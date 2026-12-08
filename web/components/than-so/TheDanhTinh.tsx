import type { ReactNode } from "react";
import type { LuanGiaiResult } from "@/lib/engine";
import { TEN_VI_TRI } from "@/lib/bai-doc";
import { Logo } from "@/components/khung/Logo";
import { VongLacThu } from "./VongLacThu";

const MAU_O: Record<string, { o: string; so: string; nhan: string }> = {
  duong_doi: { o: "the-tot border", so: "text-[rgb(var(--tot-chu))]", nhan: "font-semibold text-[rgb(var(--tot-chu))]" },
  su_menh: { o: "glass border-gold/40", so: "chu-sao", nhan: "text-fg-faint" },
  linh_hon: { o: "glass border-moon/40", so: "text-moon", nhan: "text-fg-faint" },
  nhan_cach: { o: "glass border-jade/35", so: "text-jade", nhan: "text-fg-faint" },
};
const MAU_TU_KHOA = [
  "the-tot border font-medium text-[rgb(var(--tot-chu))]",
  "glass border-gold/40 font-medium text-fg",
  "glass border-moon/40 font-medium text-fg",
] as const;

// Metaphysics ID — thẻ "danh tính", KHÔNG hiện ngày sinh (để chia sẻ an toàn, docs §4.5 suy luận 5).
// `chan`: dải dưới cùng trong thẻ (nút chia sẻ + QR ở /ban-than); `className` để thẻ cao bằng cột bên cạnh.
export function TheDanhTinh({ kq, tenHienThi, chan, className = "" }: { kq: LuanGiaiResult; tenHienThi: string; chan?: ReactNode; className?: string }) {
  // Hai vị trí cùng số (vd Đường đời 6 + Linh hồn 6) → một từ khoá, không lặp.
  const tuKhoa = [...new Set(kq.cac_vi_tri.map((v) => v.nghia?.tu_khoa).filter(Boolean) as string[])].slice(0, 3);
  const dd = kq.cac_vi_tri[0];
  // Chỉ mô tả tổng quát của con số Đường đời (không bao giờ hiện ngày/tháng/năm sinh).
  const tomTat = dd?.kiem_chung?.huong_lon || dd?.nghia?.phan_chung || null;
  return (
    <div className={`relative flex flex-col overflow-hidden rounded-2xl p-[1px] ${className}`} data-testid="the-danh-tinh"
      style={{ background: "linear-gradient(140deg, rgb(var(--jade) / 0.55), rgb(var(--gold) / 0.45) 50%, rgb(var(--moon) / 0.45))" }}>
      <div className="ktt-san relative flex flex-1 flex-col overflow-hidden rounded-2xl px-6 pb-6 pt-5">
        <VongLacThu className="pointer-events-none absolute -bottom-16 -right-16 size-48 opacity-25" />
        <div className="relative flex items-center justify-between gap-2">
          <span className="eyebrow">Hồ sơ bản thân</span>
          <Logo className="h-5 w-auto" />
        </div>
        <p className="relative mt-3 font-serif text-2xl font-medium text-fg sm:text-3xl">{tenHienThi}</p>
        <dl className="relative mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {kq.cac_vi_tri.map((v) => {
            const m = MAU_O[v.vi_tri] ?? MAU_O.nhan_cach!;
            return (
              <div key={v.vi_tri} className={`rounded-xl px-2 text-center ${m.o} ${chan ? "py-3.5 lg:py-4" : "py-3"}`}>
                <dd className={`font-serif font-semibold leading-none ${m.so} ${chan ? "text-3xl lg:text-4xl" : "text-3xl"}`}>{v.gia_tri}</dd>
                <dt className={`mt-1.5 text-[0.65rem] uppercase tracking-wider ${m.nhan}`}>{TEN_VI_TRI[v.vi_tri]}</dt>
              </div>
            );
          })}
        </dl>
        <ul className="relative mt-4 flex flex-wrap gap-2">
          {tuKhoa.map((t, i) => (
            <li key={t} className={`rounded-full px-3 py-1 text-xs ${MAU_TU_KHOA[i] ?? MAU_TU_KHOA[1]}`}>{t}</li>
          ))}
        </ul>
        {chan && dd && tomTat && (
          <p className="glass-read relative mt-4 rounded-xl px-3.5 py-2.5 text-sm leading-relaxed text-fg-muted">
            <b className="font-semibold text-[rgb(var(--tot-chu))]">Đường đời {dd.gia_tri}:</b> {tomTat}
          </p>
        )}
        {chan && <div className="relative mt-auto pt-5"><div className="border-t border-line/60 pt-4">{chan}</div></div>}
      </div>
    </div>
  );
}
