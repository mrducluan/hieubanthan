"use client";

/** MASTER-2b — "Một câu hỏi, hai lá số trả lời" (chương mảng của Chân dung tổng hợp).
 *  Web CHỈ VẼ: câu hỏi, hai câu trả lời và nhãn giống / khác đều do engine ghép từ câu trả lời thẳng đã có của bài Tử vi và
 *  bài Bát tự (cùng lời, cùng mã kiểm chứng → phiếu về đúng môn). Không gộp mức, không chọn bên (CD-1). */
import { Scale } from "lucide-react";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import type { HaiTraLoiMuc } from "@/components/luan-giai/kieu";
import type { BangTyLe } from "@/lib/ty-le-kiem-chung";
import { cn } from "@/lib/utils";
import { useChuChanDung } from "./chu-chan-dung";

const MON = ["tuvi", "battu"] as const;

export function HaiTraLoi({ ds, tyLe, kiemChung = true }: { ds: HaiTraLoiMuc[]; tyLe?: BangTyLe; kiemChung?: boolean }) {
  const { t } = useChuChanDung();
  if (!ds.length) return null;
  return (
    <section data-testid="hai-tra-loi" className="mt-4 rounded-2xl border border-line/60 bg-surface/40 p-4 sm:p-5">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-jade">
        <Scale className="size-4" aria-hidden /> {t("htl.tieu_de")}
      </p>
      <p className="mt-1 text-sm text-fg-muted">{t("htl.dan")}</p>
      <ul className="mt-3 space-y-4">
        {ds.map((r) => (
          <li key={r.ma} data-testid={`htl-${r.ma}`} data-lech={r.lech ?? ""}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h4 className="font-serif text-lg text-fg">{r.cau}</h4>
              {r.lech ? (
                <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium",
                  r.lech === "cung" ? "the-tot text-[rgb(var(--tot-chu))]" : r.lech === "nguoc" ? "the-chuy text-[rgb(var(--chuy-chu))]" : "border-line/60 text-fg-muted")}>
                  {t(`htl.${r.lech}`)}
                </span>
              ) : null}
            </div>
            <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
              {MON.map((m) => (
                <div key={m} className="rounded-xl border border-line/50 bg-bg/40 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-fg-faint">{t(`htl.${m}`)}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-fg">{r[m].tra_loi}</p>
                  {kiemChung && r[m].ma_mau ? (
                    <div className="mt-2">
                      <KiemChung loai="doi_song" mau={r[m].ma_mau!} khoa={`htl.${r[m].ma_mau}`} phai={r[m].phai} tyLe={tyLe?.[r[m].ma_mau!]} gon />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
