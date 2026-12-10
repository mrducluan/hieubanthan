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
