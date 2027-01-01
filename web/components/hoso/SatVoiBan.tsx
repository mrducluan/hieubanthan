"use client";
// SAT-BAN — khối "Sát với bạn lúc này": điều người dùng tự khai chọn việc, lá số chọn tháng. Mỗi thẻ một việc: tháng nào nhiều cách xem
// cùng nói thuận, ngày nào đặt việc chính, làm gì trước. Dưới cùng nói rõ máy đang dùng dữ liệu nào và thêm gì thì được gì.
// Web chỉ hiện dữ liệu engine. Đo lường không gửi việc nào đang hiện (việc suy ra được điều đã khai).
import { useCallback, useRef, useState } from "react";
import Link from "@/components/khung/Lien";
import { ArrowRight, Check, ChevronDown, Plus, Sparkles } from "lucide-react";
import { useGan } from "@/components/blog/TaiKhiGan";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { Button } from "@/components/ui/button";
import { ChonHoanCanh, TRUONG_KHAI, type HoanCanh } from "@/components/hoso/ChonHoanCanh";
import { ghi } from "@/lib/do-luong";
import { tuoiTron, type TruongKhai } from "@/lib/hoi-hoan-canh";
import { capNhatHoSo, khaiHoanCanh, useHoSo, type HoSo } from "@/lib/hoso";
import { KHOA_KE_HOACH, ngayHien } from "@/lib/ke-hoach";
import { useSatBan, type ViecSatBan } from "@/lib/sat-ban";
import { cn } from "@/lib/utils";

const laKhai = (ma: string): ma is TruongKhai => (TRUONG_KHAI as string[]).includes(ma);

function TheViec({ v, moDun }: { v: ViecSatBan; moDun: string }) {
  const [chon, setChon] = useState(0);
  const t = v.tot[Math.min(chon, v.tot.length - 1)];
  return (
    <li className="glass flex w-4/5 shrink-0 snap-start flex-col rounded-2xl p-4 sm:w-auto" data-testid="sat-ban-the">
      <p className="text-xs text-fg-muted">{v.vi_sao}</p>
      <h3 className="mt-0.5 text-lg leading-snug">{v.ten}</h3>
      {t ? (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`Tháng hợp: ${v.ten}`}>
            {v.tot.length === 1 ? <p className="text-xl font-semibold text-[rgb(var(--tot-chu))]">Tháng {t.thang}</p> : v.tot.map((x, i) => (
              <button key={x.thang} type="button" aria-pressed={x === t} onClick={() => { setChon(i); ghi("chart_interacted", { mo_dun: moDun, kind: "sat_ban_thang" }); }}
                className={cn("min-h-10 rounded-full border px-3 text-sm font-semibold transition-colors", x === t ? "btn-primary-v2 border-transparent" : "border-line text-fg-muted hover:text-fg")}>
                Tháng {x.thang}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm"><b className="text-[rgb(var(--tot-chu))]">{t.loi}</b><span className="text-fg-muted">: {t.dau.join("; ")}.</span></p>
          {t.ngay.length > 0 && <p className="mt-1.5 text-sm text-fg-muted">Ngày hợp: <b className="font-medium text-fg">{t.ngay.map((n, i) => <span key={n.ngay} className="whitespace-nowrap">{i > 0 && "· "}{ngayHien(n.ngay)} </span>)}</b></p>}
        </>
      ) : <p className="mt-3 text-sm text-fg-muted">{v.loi}</p>}
      {v.nen_lui.length > 0 && <p className="mt-1.5 text-sm text-fg-muted">Nên lùi: tháng {v.nen_lui.map((x) => x.split("/")[0]).join(", ")}</p>}
      {v.viec_lam[0] && <p className="mt-3 border-t border-line/60 pt-3 text-sm"><span className="text-fg-muted">Làm trước:</span> {v.viec_lam[0]}</p>}
      {v.ranh_gioi && <p className="mt-1.5 text-xs text-fg-faint">{v.ranh_gioi}</p>}
      <Link href="/thoi-gian-toi#ke-hoach-thang" className="mt-auto inline-flex min-h-10 items-center gap-1 pt-3 text-sm text-gold hover:underline"
        onClick={() => { try { localStorage.setItem(KHOA_KE_HOACH, v.ma); } catch { /* chế độ riêng tư */ } ghi("cross_cta_clicked", { tu: moDun, den: "thoi_gian_toi", nguon: "sat_ban" }); }}>
        Xem đủ 12 tháng <ArrowRight className="size-4" aria-hidden />
      </Link>
    </li>
  );
}

/** `coHoi` = trang đã có ô hỏi hoàn cảnh riêng ngay phía trên (chưa khai thì không mời lần hai). */
type Props = { moDun: string; coHoi?: boolean; onSua?: () => void; className?: string };
export function SatVoiBan(p: Props) {
  const hoSo = useHoSo();
  const { ngonNgu, ban } = useNgonNgu();
  return hoSo && ngonNgu === "vi" && !ban ? <Khoi {...p} hoSo={hoSo} /> : null;
}

function Khoi({ moDun, coHoi, onSua, className, hoSo }: Props & { hoSo: HoSo }) {
  // Khối nằm dưới lời mở đầu: cuộn gần tới mới gọi engine — người chỉ xem đầu trang không tốn một lượt tính (hạn mức 120 lượt/phút/người).
  const cho = useRef<HTMLDivElement>(null);
  const gan = useGan(useCallback(() => cho.current, []), 600);
  const d = useSatBan(gan);
  const [chon, setChon] = useState<HoanCanh | null>(null);
  if (gan && d === null) return null;
  if (!d) return <div ref={cho} className={cn("glass h-80 animate-pulse rounded-3xl motion-reduce:animate-none print:hidden", className)} data-testid="sat-ban-cho" aria-hidden />;
  const dang = d.du_lieu.filter((x) => x.co);
  // Ba điều hoàn cảnh mở cùng một bảng chọn → một nút, không ba nút giống nhau.
  const thieuKhai = !coHoi || d.da_khai ? d.du_lieu.filter((x) => !x.co && laKhai(x.ma)) : [];
  const thieu = [
    ...(thieuKhai.length ? [{ ma: "hoan_canh", ten: thieuKhai.map((x) => x.ten.toLowerCase()).join(", "), dung: "đúng việc, đúng câu hỏi, đúng lời cho hoàn cảnh của bạn" }] : []),
    ...(onSua ? d.du_lieu.filter((x) => !x.co && !laKhai(x.ma)).map((x) => ({ ma: x.ma, ten: x.ten.toLowerCase(), dung: x.dung })) : []),
  ];
  const them = (ma: string) => {
    if (ma === "hoan_canh" || laKhai(ma)) setChon(khaiHoanCanh(hoSo)); else onSua?.();
    ghi("chart_interacted", { mo_dun: moDun, kind: "sat_ban_them" });
  };
  return (
    <section aria-labelledby="sat-ban-td" className={cn("rounded-3xl border border-gold/40 bg-gold/5 p-4 sm:p-6 print:hidden", className)} data-testid="sat-voi-ban">
      <p className="eyebrow flex items-center gap-1.5"><Sparkles className="size-4 text-gold" aria-hidden />Riêng cho bạn · miễn phí</p>
      <h2 id="sat-ban-td" className="mt-1 text-xl sm:text-2xl">Sát với bạn lúc này</h2>
      <p className="mt-1 text-sm text-fg-muted">{d.so_cach === d.tong_cach ? "Năm cách xem (thần số, con giáp, sách lịch, Tử vi, Bát tự) cùng chọn tháng cho việc hợp với bạn."
        : "Ba cách xem (thần số, con giáp, sách lịch) cùng chọn tháng. Thêm giờ sinh, giới tính, nơi sinh để có thêm Tử vi và Bát tự."}</p>
      <ul className={cn("mt-4 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] sm:grid sm:overflow-visible", d.viec.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {d.viec.map((v) => <TheViec key={`${v.ma}-${v.vi_sao}`} v={v} moDun={moDun} />)}
      </ul>
      {chon ? (
        <div className="mt-4 border-t border-line/60 pt-4" data-testid="sat-ban-khai">
          <ChonHoanCanh tuoi={tuoiTron(hoSo, new Date())} gia={chon} doi={setChon} />
          <div className="mt-3 flex gap-2">
            <Button size="sm" data-testid="sat-ban-luu" onClick={() => {
              capNhatHoSo({ tinh_trang: undefined, con_cai: undefined, cong_viec: undefined, ...chon } as Parameters<typeof capNhatHoSo>[0]); setChon(null);
            }}>Cập nhật</Button>
            <Button size="sm" variant="ghost" onClick={() => setChon(null)}>Để sau</Button>
          </div>
        </div>
      ) : (
        <>
          <details className="group mt-4 border-t border-line/60 pt-3 text-sm" data-testid="sat-ban-du-lieu">
            <summary className="flex min-h-10 cursor-pointer items-center text-fg-muted hover:text-fg">Bạn đã nhập {dang.length}/{d.du_lieu.length} điều, dùng vào đâu? <ChevronDown className="ml-1 size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
            <ul className="mt-1 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {dang.map((x) => <li key={x.ma} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[rgb(var(--tot-chu))]" aria-hidden /><span><b className="font-medium">{x.ten}</b> <span className="text-fg-muted">→ {x.dung}</span></span></li>)}
            </ul>
            {dang.some((x) => laKhai(x.ma)) && <button type="button" onClick={() => them("cong_viec")} data-testid="sat-ban-doi" className="mt-1 min-h-10 text-gold hover:underline">Đổi tình cảm, con cái, công việc</button>}
          </details>
          {thieu.length > 0 && (
            <ul className="mt-2 grid gap-2 sm:grid-cols-2" aria-label="Thêm để đọc sát hơn">
              {thieu.map((x) => (
                <li key={x.ma}>
                  <button type="button" onClick={() => them(x.ma)} data-testid={`sat-ban-them-${x.ma}`}
                    className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-dashed border-gold/50 px-3 py-2 text-left text-sm hover:border-gold">
                    <Plus className="size-4 shrink-0 text-gold" aria-hidden /><span><b className="font-medium">Thêm {x.ten}</b> <span className="text-fg-muted">để có {x.dung}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
