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
    <p className="mt-2 text-xs leading-relaxed text-fg-muted" data-testid="ct-khung-transit">
      <span className="text-fg">{en ? "Active" : "Hiệu lực"} {tu} → {den}</span> · {dinh}
    </p>
  );
}

/** Hai vế của mọi lời luận chiêm tinh: điểm sáng (ngọc) + điều nên để ý (hổ phách, không đỏ) — quy tắc chủ dự án:
 *  lời không chung chung, luôn nêu rõ điểm tốt và điểm cần lưu ý. Chỉ vẽ chữ engine trả. */
export function HaiVe({ sang, y, en, nho = false }: { sang?: string | null; y?: string | null; en: boolean; nho?: boolean }) {
  if (!sang && !y) return null;
  // UI-CT2: học khung đọc của Thần số — chữ 14px, "Nên để ý" nằm trong hộp hổ phách nhạt (`the-chuy`), không đỏ.
  return (
    <div className={`${nho ? "mt-1.5 space-y-1.5" : "mt-2 space-y-2"} text-sm leading-relaxed`} data-testid="ct-hai-ve">
      {sang && (
        <p className="text-fg">
          <b className="font-semibold text-[rgb(var(--tot-chu))]">{en ? "Upside: " : "Điểm sáng: "}</b>
          {sang.replace(/^(Điểm tốt|The upside)\s*:\s*/i, "")}
        </p>
      )}
      {y && (
        <p className={`the-chuy rounded-lg border text-fg ${nho ? "px-3 py-2" : "px-3.5 py-2.5"}`}>
          <b className="font-semibold text-[rgb(var(--chuy-chu))]">{en ? "Watch for: " : "Nên để ý: "}</b>
          {y.replace(/^(Nên để ý|Watch for)\s*:\s*/i, "")}
        </p>
      )}
    </div>
  );
}

/** Việc nên làm — hộp nền xanh nhạt (`the-tot`) như "Gợi ý hành động" của Thần số. Chỉ vẽ chữ engine trả. */
export function ViecLam({ chu, en, nho = false }: { chu?: string | null; en: boolean; nho?: boolean }) {
  if (!chu) return null;
  return (
    <p className={`the-tot rounded-lg border text-sm leading-relaxed text-fg ${nho ? "mt-1.5 px-3 py-2" : "mt-2 px-3.5 py-2.5"}`} data-testid="ct-viec-lam">
      <b className="font-semibold text-[rgb(var(--tot-chu))]">{en ? "Action step: " : "Việc nên làm: "}</b>
      {chu}
    </p>
  );
}

/** Lời một mục kho transit (bản viết lại, CT-NB đợt 3). */
export interface DocTransit { tieu_de: string; tom_tat: string; diem_sang: string; nen_de_y: string; viec_ung_dung: string }

/** Nhà gốc mà 5 hành tinh chậm đang đi qua (cần giờ sinh) — gập từng mục, chỉ vẽ lời engine trả. */
export function QuaNha({ ds, en }: { ds?: { hanh_tinh: string; ten: string; nha: number; doc?: DocTransit | null }[]; en: boolean }) {
  const co = (ds ?? []).filter((x) => x.doc);
  if (!co.length) return null;
  return (
    <div className="space-y-2" data-testid="ct-qua-nha">
      <p className="eyebrow !text-jade">{en ? "Slow planets moving through your houses" : "Hành tinh chậm đang đi qua nhà nào của bạn"}</p>
      {co.map((x) => (
        <details key={x.hanh_tinh} className="rounded-xl border border-line/60 bg-bg/45 px-3.5 py-2.5 text-sm">
          <summary className="min-h-8 cursor-pointer select-none py-1 font-semibold text-fg">
            {x.ten} · {en ? `house ${x.nha}` : `nhà ${x.nha}`}
          </summary>
          <p className="mt-1 font-medium text-fg">{x.doc!.tieu_de}</p>
          <p className="mt-1 leading-relaxed text-fg-muted">{x.doc!.tom_tat}</p>
          <HaiVe sang={x.doc!.diem_sang} y={x.doc!.nen_de_y} en={en} />
          <ViecLam chu={x.doc!.viec_ung_dung} en={en} />
        </details>
      ))}
    </div>
  );
}
