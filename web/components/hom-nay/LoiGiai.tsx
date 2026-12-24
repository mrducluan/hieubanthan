"use client";
// HN-HOI — "Lời giải cho điều bạn hỏi": câu gõ ở ô Hôm nay là một câu hỏi → engine trả LỐI tới nơi có lời giải
// (sổ ý định chung). Web chỉ vẽ. Câu gõ không quay về từ engine: lối "Hỏi một quyết định" nhận câu qua bộ nhớ phiên của trình duyệt.
import Link from "@/components/khung/Lien";
import { useDuong } from "@/components/khung/NgonNgu";
import { ArrowRight, Compass } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { datCauChoCoVan } from "@/lib/cau-hoi-co-van";
import { useChuHomNay } from "@/components/khung/chu-hom-nay";

export interface LoiDi { mo_dun: string; ten_mo_dun: string; duong: string; nhan: string; dien_cau?: boolean }
export interface KhoiLoiGiai { ma: string | null; ten: string | null; loi: LoiDi[] }

/** Chỉ nhận đường dẫn trong site (engine trả từ KB; vẫn kiểm ở đây). */
export function duongHopLe(duong: string): boolean {
  return /^\/[a-z0-9][a-z0-9\-/]*(\?[a-z_]+=[a-z0-9_]+)?(#[a-z0-9\-]+)?$/.test(duong);
}

export function LoiGiai({ khoi, cau }: { khoi: KhoiLoiGiai; /** câu vừa gõ — chỉ nằm trong bộ nhớ của trang */ cau: string }) {
  const { c } = useChuHomNay();
  const d = useDuong();
  const ds = khoi.loi.filter((l) => duongHopLe(l.duong));
  if (!ds.length) return null;
  return (
    <div className="rounded-xl border border-gold/40 bg-gold/[0.06] p-4" data-testid="loi-giai" data-ma={khoi.ma ?? ""}>
      <p className="flex items-center gap-2 text-sm font-semibold text-fg"><Compass className="size-4 text-gold" aria-hidden />{c("lg.tieu_de")}</p>
      {khoi.ten && <p className="mt-0.5 text-xs text-fg-muted">{c("lg.ve", { ten: khoi.ten })}</p>}
      <ul className="mt-3 space-y-2">
        {ds.map((l) => (
          <li key={l.mo_dun + l.duong}>
            <Link href={d(l.duong)} data-testid="loi-giai-loi" data-mo-dun={l.mo_dun}
              onClick={() => {
                // Câu đi sang "Hỏi một quyết định" qua bộ nhớ phiên của trình duyệt (không lên URL, không vào đo lường).
                if (l.dien_cau && cau.trim()) datCauChoCoVan(cau.trim());
                ghi("cross_cta_clicked", { tu: "hom_nay_hoi", den: l.mo_dun, y_dinh: khoi.ma ?? "khac" });
              }}
              className="vung-cham flex min-h-11 items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm transition-colors hover:border-gold/60">
              <span className="min-w-0 flex-1"><b className="font-semibold text-gold">{l.ten_mo_dun}</b><span className="block text-fg-muted">{l.nhan}</span></span>
              <ArrowRight className="size-4 shrink-0 text-fg-faint" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
