/** CT-NB đợt 3 — một dòng khung thời gian của góc transit: vào sai số → các lần chạm đúng → ra sai số. Chỉ vẽ ngày
 *  engine trả (giờ Việt Nam); biên chưa biết (`mo_dau` / `mo_cuoi`) thì nói rõ, không đoán. */
import { dinhNgay } from "@/lib/dinh-dang";

export interface KhungThoiGian {
  tu_ngay: string;
  den_ngay: string;
  mo_dau: boolean;
  mo_cuoi: boolean;
  lan_dinh: string[];
  loai_dinh: "mot_lan" | "nhieu_lan" | "ap_sat_khong_cham";
}

export function KhungTransit({ k, en }: { k?: KhungThoiGian | null; en: boolean }) {
  if (!k) return null;
  const ma = en ? "en" : "vi";
  const ng = (d: string) => dinhNgay(d, ma, "ngan");
  const tu = k.mo_dau ? (en ? `before ${ng(k.tu_ngay)}` : `trước ${ng(k.tu_ngay)}`) : ng(k.tu_ngay);
  const den = k.mo_cuoi ? (en ? `after ${ng(k.den_ngay)}` : `sau ${ng(k.den_ngay)}`) : ng(k.den_ngay);
  const dinh =
    k.loai_dinh === "ap_sat_khong_cham"
      ? en ? "comes close but never exact" : "áp sát nhưng không chạm đúng"
      : (en ? (k.lan_dinh.length > 1 ? `exact ${k.lan_dinh.length} times (retrograde): ` : "exact on ") : (k.lan_dinh.length > 1 ? `chạm đúng ${k.lan_dinh.length} lần (có nghịch hành): ` : "chạm đúng ngày ")) +
        k.lan_dinh.map(ng).join(", ");
  return (
    <p className="mt-1 text-[11px] text-fg-muted" data-testid="ct-khung-transit">
      <span className="text-fg">{en ? "Active" : "Hiệu lực"} {tu} → {den}</span> · {dinh}
    </p>
  );
}

/** Hai vế của mọi lời luận chiêm tinh: điểm sáng (ngọc) + điều nên để ý (hổ phách, không đỏ) — quy tắc chủ dự án:
 *  lời không chung chung, luôn nêu rõ điểm tốt và điểm cần lưu ý. Chỉ vẽ chữ engine trả. */
export function HaiVe({ sang, y, en, nho = false }: { sang?: string | null; y?: string | null; en: boolean; nho?: boolean }) {
  if (!sang && !y) return null;
  const co = nho ? "text-xs" : "";
  return (
    <div className={`mt-1 space-y-0.5 leading-relaxed ${co}`} data-testid="ct-hai-ve">
      {sang && (
        <p className="text-fg">
          <b className="font-semibold text-jade">{en ? "Upside: " : "Điểm sáng: "}</b>
          {sang.replace(/^(Điểm tốt|The upside)\s*:\s*/i, "")}
        </p>
      )}
      {y && (
        <p className="text-fg-muted">
          <b className="font-semibold text-[rgb(var(--chuy-chu))]">{en ? "Watch for: " : "Nên để ý: "}</b>
          {y.replace(/^(Nên để ý|Watch for)\s*:\s*/i, "")}
        </p>
      )}
    </div>
  );
}

/** Lời một mục kho transit (bản viết lại, CT-NB đợt 3). */
export interface DocTransit { tieu_de: string; tom_tat: string; diem_sang: string; nen_de_y: string; viec_ung_dung: string }

/** Nhà gốc mà 5 hành tinh chậm đang đi qua (cần giờ sinh) — gập từng mục, chỉ vẽ lời engine trả. */
export function QuaNha({ ds, en }: { ds?: { hanh_tinh: string; ten: string; nha: number; doc?: DocTransit | null }[]; en: boolean }) {
  const co = (ds ?? []).filter((x) => x.doc);
  if (!co.length) return null;
  return (
    <div className="space-y-1.5 pt-2" data-testid="ct-qua-nha">
      <p className="font-semibold uppercase tracking-wider text-jade">{en ? "Slow planets moving through your houses" : "Hành tinh chậm đang đi qua nhà nào của bạn"}</p>
      {co.map((x) => (
        <details key={x.hanh_tinh} className="rounded-lg border border-line/60 bg-bg/45 p-2.5">
          <summary className="cursor-pointer select-none font-semibold text-fg">
            {x.ten} · {en ? `house ${x.nha}` : `nhà ${x.nha}`}
          </summary>
          <p className="mt-1 font-medium text-fg">{x.doc!.tieu_de}</p>
          <p className="mt-0.5 text-fg-muted">{x.doc!.tom_tat}</p>
          <HaiVe sang={x.doc!.diem_sang} y={x.doc!.nen_de_y} en={en} />
          <p className="mt-0.5 text-jade">{x.doc!.viec_ung_dung}</p>
        </details>
      ))}
    </div>
  );
}
