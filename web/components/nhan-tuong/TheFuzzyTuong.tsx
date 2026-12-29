"use client";
// Thẻ hiển thị kết quả phân loại tỷ lệ đo (Ngũ Hành Gương Mặt Lillian Bridges & 4 Dạng Bàn Tay phương Tây)
// hoàn toàn từ trường `fuzzy_bridge` do engine trả về — web không tự tính, dùng 100% theme "Đêm sao phương Đông".
import { D } from "@/components/khung/cau";

export interface FuzzyMatBridge {
  provenance?: string;
  /** Engine: ngưỡng + độ gần do ban biên tập tự đặt, không từ sách, chưa hiệu chỉnh trên ảnh thật. */
  ghi_chu?: string;
  ngu_hanh_bridges?: {
    hanh: string;
    ten?: string;
    confidence: number;
    nghia_doi_thuong?: string;
    mat_tich_cuc?: string;
    mat_tieu_cuc_can_chu_y?: string;
    /** Engine trả mục KB dạng `{ tom_y, nguon }` (tóm ý ban biên tập + tên sách) — không phải chuỗi. */
    sach_ghi?: SachGhiBridges | string | null;
  };
}

export interface SachGhiBridges {
  tom_y?: boolean;
  nguon?: string;
}

/** Chữ hiển thị của mục nguồn: chỉ nhận chuỗi; đối tượng lạ → không hiện (không đưa đối tượng vào JSX). */
function chuSachGhi(sg: SachGhiBridges | string | null | undefined): string | null {
  if (typeof sg === "string") return sg.trim() || null;
  if (sg && typeof sg === "object" && typeof sg.nguon === "string") return sg.nguon.trim() || null;
  return null;
}

export interface FuzzyTayBridge {
  provenance?: string;
  ghi_chu?: string;
  dang_ban_tay?: {
    ma: string;
    ten: string;
    confidence: number;
    nghia_doi_thuong?: string;
    mat_tich_cuc?: string;
    mat_tieu_cuc_can_chu_y?: string;
  };
}

const tenHanhEn = (): Record<string, string> => ({
  moc: D("Wood Face Archetype"),
  hoa: D("Fire Face Archetype"),
  tho: D("Earth Face Archetype"),
  kim: D("Metal Face Archetype"),
  thuy: D("Water Face Archetype"),
});

const TEN_HANH_VI: Record<string, string> = {
  moc: "Gương mặt thiên hành Mộc",
  hoa: "Gương mặt thiên hành Hỏa",
  tho: "Gương mặt thiên hành Thổ",
  kim: "Gương mặt thiên hành Kim",
  thuy: "Gương mặt thiên hành Thủy",
};

export function TheNguHanhGuongMat({
  bridge,
  en = false,
}: {
  bridge?: FuzzyMatBridge | null;
  en?: boolean;
}) {
  const nb = bridge?.ngu_hanh_bridges;
  if (!nb) return null;
  const pct = Math.round(Math.max(0, Math.min(1, nb.confidence)) * 100);
  const sachGhi = chuSachGhi(nb.sach_ghi);
  const tieuDe = nb.ten || (en ? (tenHanhEn()[nb.hanh] ?? nb.hanh) : TEN_HANH_VI[nb.hanh] ?? nb.hanh);

  return (
    <div
      className="rounded-2xl border border-gold/30 bg-surface/55 p-4 text-sm"
      data-testid="do-fuzzy-ngu-hanh"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-jade">
            {en ? D("Facial Proportion Archetype") : "Khí chất gương mặt theo tỷ lệ đo"}
          </p>
          <p className="mt-0.5 font-serif text-base font-medium text-fg">{tieuDe}</p>
        </div>
        <span className="rounded-full border border-jade/40 bg-jade/10 px-2.5 py-0.5 text-xs tabular-nums text-jade">
          {en ? D("Match ~{0}%", pct) : `Độ gần ~${pct}%`}
        </span>
      </div>

      {nb.nghia_doi_thuong && (
        <p className="mt-2.5 text-xs leading-relaxed text-fg">{nb.nghia_doi_thuong}</p>
      )}

      {(nb.mat_tich_cuc || nb.mat_tieu_cuc_can_chu_y) && (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {nb.mat_tich_cuc && (
            <div className="rounded-xl border border-jade/30 bg-jade/10 p-3 text-xs leading-relaxed">
              <p className="font-semibold text-jade">{en ? D("Strengths") : "Điểm sáng tự nhiên"}</p>
              <p className="mt-1 text-fg-muted">{nb.mat_tich_cuc}</p>
            </div>
          )}
          {nb.mat_tieu_cuc_can_chu_y && (
            <div className="the-chuy rounded-xl border p-3 text-xs leading-relaxed">
              <p className="font-semibold text-[rgb(var(--chuy-chu))]">{en ? D("Things to watch") : "Nên chú ý"}</p>
              <p className="mt-1 text-fg-muted">{nb.mat_tieu_cuc_can_chu_y}</p>
            </div>
          )}
        </div>
      )}

      {sachGhi && (
        <details className="mt-2.5 text-xs text-fg-muted">
          <summary className="cursor-pointer text-gold hover:underline">
            {en ? D("Source note") : "Sách tham khảo ghi"}
          </summary>
          <p className="mt-1.5 italic leading-relaxed">{sachGhi}</p>
        </details>
      )}

      <p className="mt-2.5 text-[11px] text-fg-faint">
        {en
          ? D("Reference reading from geometric proportions measured on your device — combine with the mirror questionnaire for a full picture.")
          : "Gợi ý tham khảo theo tỷ lệ hình học đo trên máy bạn — kết hợp thêm khảo sát soi gương bên dưới để đọc trọn vẹn."}
      </p>
      {bridge?.ghi_chu && <p className="mt-1 text-[11px] text-fg-faint" data-testid="nt-fuzzy-ghi-chu">{bridge.ghi_chu}</p>}
    </div>
  );
}

export function TheDangBanTayFuzzy({ bridge, en = false }: { bridge?: FuzzyTayBridge | null; en?: boolean }) {
  const dt = bridge?.dang_ban_tay;
  if (!dt) return null;
  const pct = Math.round(Math.max(0, Math.min(1, dt.confidence)) * 100);

  return (
    <div
      className="rounded-2xl border border-gold/30 bg-surface/55 p-4 text-sm"
      data-testid="ct-fuzzy-dang-tay"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-jade">
            {en ? D("Hand shape by measured proportions") : "Dạng bàn tay theo tỷ lệ đo"}
          </p>
          <p className="mt-0.5 font-serif text-base font-medium text-fg">{dt.ten}</p>
        </div>
        <span className="rounded-full border border-jade/40 bg-jade/10 px-2.5 py-0.5 text-xs tabular-nums text-jade">
          {en ? D("Match ~{0}%", pct) : `Độ gần ~${pct}%`}
        </span>
      </div>

      {dt.nghia_doi_thuong && (
        <p className="mt-2.5 text-xs leading-relaxed text-fg">{dt.nghia_doi_thuong}</p>
      )}

      {(dt.mat_tich_cuc || dt.mat_tieu_cuc_can_chu_y) && (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {dt.mat_tich_cuc && (
            <div className="rounded-xl border border-jade/30 bg-jade/10 p-3 text-xs leading-relaxed">
              <p className="font-semibold text-jade">{en ? D("Strengths") : "Điểm sáng tự nhiên"}</p>
              <p className="mt-1 text-fg-muted">{dt.mat_tich_cuc}</p>
            </div>
          )}
          {dt.mat_tieu_cuc_can_chu_y && (
            <div className="the-chuy rounded-xl border p-3 text-xs leading-relaxed">
              <p className="font-semibold text-[rgb(var(--chuy-chu))]">{en ? D("Things to watch") : "Nên chú ý"}</p>
              <p className="mt-1 text-fg-muted">{dt.mat_tieu_cuc_can_chu_y}</p>
            </div>
          )}
        </div>
      )}

      <p className="mt-2.5 text-[11px] text-fg-faint">
        {en ? D("For reference, from the palm and finger proportions measured on your device. Look at your lines and mounts too for a fuller reading.") : "Gợi ý tham khảo theo tỷ lệ lòng bàn tay và ngón tay đo trên máy bạn — kết hợp thêm quan sát đường chỉ và gò tay để đọc sâu hơn."}
      </p>
      {bridge?.ghi_chu && <p className="mt-1 text-[11px] text-fg-faint" data-testid="ct-fuzzy-ghi-chu">{bridge.ghi_chu}</p>}
    </div>
  );
}
