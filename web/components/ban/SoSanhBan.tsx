// UI-5 — bảng so sánh với nhóm chatbot AI đa năng ở trang chủ (cùng hình với SoSanhChatbot; không nêu tên hãng). Mỗi dòng phía Hieuban phải đúng
// với cách hệ thống đang chạy.
import { BookOpen, Calculator, CalendarDays, Check, Lock, Minus, Scale, Sparkles, Split, X } from "lucide-react";
import { HienKhiThay } from "@/components/trang-chu/HienKhiThay";
import type { TuDien } from "@/lib/ban/kieu";

const ICON = [Calculator, CalendarDays, BookOpen, Split, Scale, Lock];
export function SoSanhBan({ s }: { s: TuDien["trangChu"]["soSanh"] }) {
  const o = "block md:table-cell md:border-t md:border-line/50 md:px-5 md:py-4 md:align-top";
  const dau = "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ring-1";
  return (
    <HienKhiThay className="space-y-5" data-testid="so-sanh-chatbot">
      <div className="glass overflow-hidden rounded-3xl p-3 md:p-0">
        <table className="w-full border-separate border-spacing-0 text-left text-sm">
          <caption className="sr-only">{s.chuGiai}</caption>
          <thead className="hidden md:table-header-group"><tr>
            <th scope="col" className="w-[20%] px-5 pb-4 pt-6 align-bottom"><span className="eyebrow !text-xs !text-fg-muted">{s.cot[0]}</span></th>
            <th scope="col" className="quet-sang w-[42%] border-x border-t border-gold/40 bg-gold/[0.09] px-5 pb-4 pt-5 align-bottom">
              <span className="nhan-sang inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold"><Sparkles className="size-3" aria-hidden /> {s.huyHieu}</span>
              <span className="mt-2 block font-serif text-xl text-fg">{s.cot[1]}</span><span className="block text-xs font-normal text-fg-muted">{s.phu[0]}</span></th>
            <th scope="col" className="px-5 pb-4 pt-6 align-bottom"><span className="block font-serif text-xl text-fg-muted">{s.cot[2]}</span><span className="block text-xs font-normal text-fg-faint">{s.phu[1]}</span></th>
          </tr></thead>
          <tbody>{s.hang.map(([ten, minh, ai, tuy], i) => {
            const I = ICON[i % ICON.length]!;
            return (
              <tr key={ten} className="hien-tung group block py-3 first:pt-1 md:table-row md:py-0" style={{ "--i": i } as React.CSSProperties}>
                <th scope="row" className={`${o} pb-2 font-normal`}><span className="flex items-center gap-2 font-serif text-base text-fg"><I className="size-4 shrink-0 text-gold" aria-hidden /> {ten}</span></th>
                <td className="block rounded-xl border border-gold/35 bg-gold/[0.07] p-3 md:table-cell md:rounded-none md:border-x md:border-b-0 md:border-t md:border-t-line/50 md:bg-gold/[0.09] md:px-5 md:py-4 md:align-top md:group-last:border-b md:group-last:border-b-gold/40">
                  <span className="mb-1.5 block text-xs font-semibold text-gold md:hidden">{s.cot[1]}</span>
                  <span className="flex gap-2.5 text-fg"><span className={`dau-nay ${dau} bg-jade/15 text-jade ring-jade/40`}><Check className="size-3.5" strokeWidth={3} aria-label={s.co} /></span>{minh}</span></td>
                <td className={`${o} mt-2 rounded-xl border border-line/50 p-3 md:mt-0 md:rounded-none md:border-x-0 md:border-b-0`}>
                  <span className="mb-1.5 block text-xs font-semibold text-fg-muted md:hidden">{s.cot[2]}</span>
                  <span className="flex gap-2.5 text-fg-muted">{tuy ? <span className={`${dau} bg-fg-faint/10 text-fg-faint ring-fg-faint/30`}><Minus className="size-3.5" strokeWidth={3} aria-label={s.tuy} /></span>
                    : <span className={`${dau} bg-cinnabar/10 text-cinnabar/80 ring-cinnabar/30`}><X className="size-3.5" strokeWidth={3} aria-label={s.khong} /></span>}{ai}</span></td>
              </tr>);
          })}</tbody>
        </table>
      </div>
      <p className="max-w-3xl text-sm text-fg-muted">{s.ket}</p>
    </HienKhiThay>
  );
}
