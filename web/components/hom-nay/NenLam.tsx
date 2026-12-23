"use client";
// HN-NL — khối "Hôm nay nên làm, nên cân nhắc". CHỈ VẼ danh sách engine trả (`the.nen_lam`): mỗi dòng một việc + lời +
// nguồn (Thần số / Lịch). Web không xếp loại, không ghép lời; ba dòng đầu mỗi cột hiện sẵn, phần còn lại gập.
import Link from "@/components/khung/Lien";
import { useChuHomNay } from "@/components/khung/chu-hom-nay";
import { ghi } from "@/lib/do-luong";
import { useDuong } from "@/components/khung/NgonNgu";
import { cn } from "@/lib/utils";

export interface MucNenLam {
  ma: string; ten: string; loi: string; nguon: "than_so" | "lich"; nhan_nguon: string;
  kem_lich?: string | null; chon?: boolean; slug?: string;
}
export interface KhoiNenLam { nen: MucNenLam[]; can_nhac: MucNenLam[]; luu_y: string }

const HIEN_SAN = 3;

function Dong({ x }: { x: MucNenLam }) {
  const { c } = useChuHomNay();
  const d = useDuong();
  return (
    <li className="flex items-start gap-3 border-t border-line/60 py-3 first:border-t-0" data-testid="nen-lam-dong" data-nguon={x.nguon} data-ma={x.ma}>
      <div className="min-w-0 flex-1 text-[0.9375rem] leading-relaxed">
        <p><b className="font-semibold text-fg">{x.ten}</b>
          {x.chon && <span className="ml-2 rounded-full border border-gold/50 px-2 py-0.5 text-xs text-gold" data-testid="nen-lam-chon">{c("nl.chon")}</span>}
        </p>
        <p className="text-fg-muted">{x.loi}</p>
        {x.kem_lich && <p className="mt-1 text-sm text-[rgb(var(--chuy-chu))]" data-testid="nen-lam-kem-lich">{x.kem_lich}</p>}
        {x.nguon === "lich" && (
          <Link href={d("/xem-ngay-tot")} className="vung-cham mt-1 inline-block text-sm text-gold hover:underline">{c("nl.lich")}</Link>
        )}
      </div>
      <span className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-fg-muted">{x.nhan_nguon}</span>
    </li>
  );
}

function Cot({ ten, ds, loai }: { ten: string; ds: MucNenLam[]; loai: "nen" | "can_nhac" }) {
  const { c } = useChuHomNay();
  if (!ds.length) return null;
  const them = ds.slice(HIEN_SAN);
  return (
    <div data-testid={`nen-lam-${loai}`}>
      <p className={cn("eyebrow", loai === "nen" ? "!text-[rgb(var(--tot-chu))]" : "!text-[rgb(var(--chuy-chu))]")}>{ten}</p>
      <ul className="mt-1">{ds.slice(0, HIEN_SAN).map((x) => <Dong key={`${x.nguon}.${x.ma}`} x={x} />)}</ul>
      {them.length > 0 && (
        <details className="border-t border-line/60" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) ghi("chart_interacted", { kind: "nen_lam_them", muc: loai }); }}>
          <summary className="vung-cham cursor-pointer py-3 text-sm font-medium text-gold" data-testid={`nen-lam-them-${loai}`}>{c("nl.them", { so: String(them.length) })}</summary>
          <ul>{them.map((x) => <Dong key={`${x.nguon}.${x.ma}`} x={x} />)}</ul>
        </details>
      )}
    </div>
  );
}

export function NenLam({ khoi, className }: { khoi: KhoiNenLam; className?: string }) {
  const { c } = useChuHomNay();
  if (!khoi.nen.length && !khoi.can_nhac.length) return null;
  return (
    <section id="nen-lam" aria-labelledby="nen-lam-h" className={cn("glass scroll-mt-24 space-y-4 rounded-2xl p-5", className)} data-testid="nen-lam">
      <h2 id="nen-lam-h" className="text-xl">{c("nl.tieu_de")}</h2>
      <Cot ten={c("nl.nen")} ds={khoi.nen} loai="nen" />
      <Cot ten={c("nl.can_nhac")} ds={khoi.can_nhac} loai="can_nhac" />
      <p className="text-xs text-fg-faint">{khoi.luu_y}</p>
    </section>
  );
}
