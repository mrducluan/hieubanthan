"use client";
import { HaiVe } from "./KhungTransit";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";

/** CT-NB — "Điều nổi bật nhất của bản đồ sao": chỉ VẼ khối `noi_bat` engine trả (chủ tinh bản đồ, cụm sao, nguyên tố,
 *  góc chiếu sát, hành tinh mạnh, phẩm chất). Không tính gì; thuật ngữ nằm trong mục gập "Vì sao nói vậy". */

export interface MucNoiBat {
  loai: string;
  tieu_de: string;
  loi: string;
  viec: string;
  /** Vế còn lại của lời (quy tắc: luôn rõ điểm tốt và điều nên để ý). */
  diem_sang?: string | null;
  nen_de_y?: string | null;
  can_cu: string;
  hanh_tinh: string[];
  /** Đợt 4: mã kiểm chứng (engine cũ không có → không hiện nút). */
  ma_mau?: string;
  phai?: string;
}

export interface NoiBat {
  tieu_de: string;
  dan: string;
  muc: MucNoiBat[];
}

export function NoiBatBanDo({ nb, en, onChon }: { nb?: NoiBat | null; en: boolean; onChon?: (ma: string) => void }) {
  if (!nb?.muc?.length) return null;
  return (
    <section aria-labelledby="ct-noi-bat-tieu-de" data-testid="ct-noi-bat" className="space-y-3">
      <div>
        <h2 id="ct-noi-bat-tieu-de" className="font-serif text-lg font-semibold text-fg">{nb.tieu_de}</h2>
        <p className="mt-1 text-sm text-fg-muted">{nb.dan}</p>
      </div>
      <ol className="grid gap-3 md:grid-cols-2">
        {nb.muc.map((m, i) => {
          const ht = m.hanh_tinh.find((x) => x !== "asc" && x !== "mc");
          return (
            <li key={`${m.loai}-${i}`} className="rounded-2xl border border-line/70 bg-surface/40 p-4 text-sm" data-loai={m.loai}>
              <p className="font-semibold text-fg">
                <span className="mr-2 text-gold" aria-hidden>{i + 1}.</span>
                {m.tieu_de}
              </p>
              <p className="mt-1.5 leading-relaxed text-fg-muted">{m.loi}</p>
              <HaiVe sang={m.diem_sang} y={m.nen_de_y} en={en} />
              <p className="mt-2 text-sm font-medium text-jade">
                <span className="sr-only">{en ? "Try this: " : "Việc nên làm: "}</span>
                {m.viec}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <details className="text-xs text-fg-muted">
                  <summary className="cursor-pointer select-none py-1 hover:text-fg">{en ? "Why we say this" : "Vì sao nói vậy"}</summary>
                  <p className="mt-1 leading-relaxed">{m.can_cu}</p>
                </details>
                {ht && onChon && (
                  <button type="button" onClick={() => onChon(ht)} className="vung-cham py-1 text-xs text-gold hover:underline">
                    {en ? "See on the chart" : "Xem trên bản đồ"}
                  </button>
                )}
              </div>
              {m.ma_mau && m.phai && <div className="mt-2"><KiemChung loai="doi_song" mau={m.ma_mau} phai={m.phai} gon /></div>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
