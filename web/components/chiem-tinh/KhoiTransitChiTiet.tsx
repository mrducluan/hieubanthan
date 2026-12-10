"use client";
// Khối hiển thị Transit 2 tầng (Tầng 1 tóm tắt JSON + Tầng 2 Đọc sâu từ Supabase private DB qua /api/chiem-tinh/transit-doc-sau).
// Phân tách rõ: Chu kỳ nền (tháng–năm) · Nhịp ngắn (ngày–tuần) · Hành tinh đi qua 12 Nhà Natal (chỉ hiện khi có giờ sinh).
import { useState } from "react";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MucTransitGoc {
  transit: string;
  natal: string;
  loai?: string;
  nhom?: "nen" | "nhip_ngan";
  ten_transit: string;
  ten_natal: string;
  ten_loai: string;
  sai_so: number;
  dang_hoi_vao?: boolean;
  nghich_hanh_transit?: boolean;
  tinh_chat?: "thuan_nhip" | "co_xat_truong_thanh" | "hoi_tu";
  cach_doc: string;
  khoa_doc_sau?: string;
  co_kb_rieng?: boolean;
  tieu_de?: string;
  diem_sang?: string;
  nen_de_y?: string;
  viec_ung_dung?: string;
}

export interface MucTransitNha {
  hanh_tinh: string;
  ten_hanh_tinh: string;
  ky_hieu: string;
  nhom: "nen" | "nhip_ngan";
  nha: number;
  ten_nha: string;
  cung_ten: string;
  cung_ky_hieu: string;
  do_cung: number;
  nghich_hanh: boolean;
  khoa_doc_sau: string;
  co_kb_rieng: boolean;
  tieu_de?: string;
  tom_tat?: string;
  diem_sang?: string;
  nen_de_y?: string;
  viec_ung_dung?: string;
}

interface BaiDocSau {
  khoa: string;
  tang: "db_doc_sau" | "kb_tom_tat";
  tieu_de: string;
  noi_dung: string;
  diem_sang?: string | null;
  nen_de_y?: string | null;
  viec_ung_dung?: string | null;
}

const doVi = (v: number) => v.toFixed(1).replace(".", ",");

export function KhoiTransitChiTiet({
  transitNen,
  transitNhipNgan,
  transitQuaNha,
  transitFallback,
  en,
}: {
  transitNen?: MucTransitGoc[];
  transitNhipNgan?: MucTransitGoc[];
  transitQuaNha?: MucTransitNha[];
  transitFallback: MucTransitGoc[];
  en: boolean;
}) {
  const dsNen = transitNen ?? transitFallback;
  const dsNgan = transitNhipNgan ?? [];
  const dsNha = transitQuaNha ?? [];
  const coNha = dsNha.length > 0;

  const [nhom, setNhom] = useState<"nen" | "nhip_ngan" | "nha">("nen");
  const [khoaMo, setKhoaMo] = useState<string | null>(null);
  const [cacheDocSau, setCacheDocSau] = useState<Record<string, BaiDocSau>>({});
  const [dangTaiKhoa, setDangTaiKhoa] = useState<string | null>(null);

  async function batTatDocSau(khoa: string) {
    if (khoaMo === khoa) {
      setKhoaMo(null);
      return;
    }
    setKhoaMo(khoa);
    if (cacheDocSau[khoa]) return;
    setDangTaiKhoa(khoa);
    try {
      const res = await fetch("/api/chiem-tinh/transit-doc-sau", {
        method: "POST",
        headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": "en" } : {}) },
        body: JSON.stringify({ khoa }),
      });
      if (res.ok) {
        const data = (await res.json()) as BaiDocSau;
        setCacheDocSau((cu) => ({ ...cu, [khoa]: data }));
      }
    } finally {
      setDangTaiKhoa((cu) => (cu === khoa ? null : cu));
    }
  }

  const danhSachGoc = nhom === "nen" ? dsNen : dsNgan;

  return (
    <div className="space-y-2.5 text-xs" data-testid="ct-transit-chi-tiet">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setNhom("nen")}
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
            nhom === "nen"
              ? "border-jade/60 bg-jade/15 text-jade"
              : "border-line/70 bg-bg/40 text-fg-muted hover:text-fg",
          )}
        >
          {en ? `Major Cycles (${dsNen.length})` : `Chu kỳ nền (${dsNen.length})`}
        </button>
        {dsNgan.length > 0 && (
          <button
            type="button"
            onClick={() => setNhom("nhip_ngan")}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
              nhom === "nhip_ngan"
                ? "border-sky-400/60 bg-sky-400/15 text-sky-300"
                : "border-line/70 bg-bg/40 text-fg-muted hover:text-fg",
            )}
          >
            {en ? `Short-Term (${dsNgan.length})` : `Nhịp ngắn (${dsNgan.length})`}
          </button>
        )}
        {coNha && (
          <button
            type="button"
            onClick={() => setNhom("nha")}
            data-testid="ct-tab-transit-nha"
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
              nhom === "nha"
                ? "border-gold/60 bg-gold/15 text-gold"
                : "border-line/70 bg-bg/40 text-fg-muted hover:text-fg",
            )}
          >
            {en ? `Through Houses (${dsNha.length})` : `Đi qua Nhà (${dsNha.length})`}
          </button>
        )}
      </div>

      {nhom !== "nha" ? (
        <ul className="space-y-2 pt-0.5">
          {danhSachGoc.slice(0, 6).map((t, idx) => {
            const khoa = t.khoa_doc_sau ?? `${t.transit}:${t.loai ?? idx}:${t.natal}`;
            const dangMo = khoaMo === khoa;
            const bai = cacheDocSau[khoa];
            return (
              <li
                key={khoa}
                className="rounded-lg border border-line/60 bg-bg/45 p-2.5"
                data-testid={t.co_kb_rieng ? "ct-transit-co-kb" : "ct-transit-item"}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div>
                    <span className="font-semibold text-fg">
                      {t.ten_transit}
                      {t.nghich_hanh_transit ? " (R)" : ""} {t.ten_loai} {t.ten_natal}
                    </span>{" "}
                    <span className="text-gold">
                      ({en ? `orb ${t.sai_so}°` : `lệch ${doVi(t.sai_so)}°`})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {typeof t.dang_hoi_vao === "boolean" && (
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px]",
                          t.dang_hoi_vao
                            ? "border-jade/45 bg-jade/10 text-jade"
                            : "border-line/70 bg-surface/50 text-fg-faint",
                        )}
                      >
                        {t.dang_hoi_vao
                          ? en ? "Applying" : "Đang áp đỉnh"
                          : en ? "Separating" : "Đang rút dần"}
                      </span>
                    )}
                    {t.co_kb_rieng && (
                      <button
                        type="button"
                        onClick={() => void batTatDocSau(khoa)}
                        data-testid="ct-nut-doc-sau"
                        className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold hover:bg-gold/20"
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        {en ? "Deep read" : "Đọc sâu"}
                        {dangMo ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </button>
                    )}
                  </div>
                </div>
                {t.tieu_de && <p className="mt-1 font-medium text-fg">{t.tieu_de}</p>}
                <p className="mt-0.5 leading-relaxed text-fg-muted">{t.cach_doc}</p>

                {dangMo && (
                  <div
                    className="mt-2 space-y-1.5 rounded-lg border border-gold/30 bg-surface/60 p-2.5 text-[11px] leading-relaxed"
                    data-testid="ct-panel-doc-sau"
                  >
                    {t.diem_sang && (
                      <p className="text-fg">
                        <span className="font-semibold text-jade">{en ? "Strength: " : "Điểm sáng: "}</span>
                        {t.diem_sang}
                      </p>
                    )}
                    {t.nen_de_y && (
                      <p className="text-fg-muted">
                        <span className="font-semibold text-amber-300">{en ? "Mindful of: " : "Cần để ý: "}</span>
                        {t.nen_de_y}
                      </p>
                    )}
                    {t.viec_ung_dung && (
                      <p className="text-jade">
                        <span className="font-semibold">{en ? "Action: " : "Gợi ý việc làm: "}</span>
                        {t.viec_ung_dung}
                      </p>
                    )}
                    {dangTaiKhoa === khoa && (
                      <p className="text-fg-faint">{en ? "Loading full passage…" : "Đang mở bài đọc sâu…"}</p>
                    )}
                    {bai?.tang === "db_doc_sau" && bai.noi_dung && (
                      <div className="border-t border-line/50 pt-1.5 text-fg-muted whitespace-pre-line">
                        {bai.noi_dung}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
          {danhSachGoc.length === 0 && (
            <li className="text-fg-faint">
              {en ? "No tight aspects in this tier on the selected date." : "Ngày xem hiện không có góc chiếu sát trong nhóm này."}
            </li>
          )}
        </ul>
      ) : (
        <ul className="space-y-2 pt-0.5" data-testid="ct-ds-transit-nha">
          {dsNha.map((m) => {
            const dangMo = khoaMo === m.khoa_doc_sau;
            const bai = cacheDocSau[m.khoa_doc_sau];
            return (
              <li key={m.khoa_doc_sau} className="rounded-lg border border-line/60 bg-bg/45 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-semibold text-fg">
                    {m.ky_hieu} {m.ten_hanh_tinh}
                    {m.nghich_hanh ? " (R)" : ""} → {en ? `House ${m.nha}` : `Nhà ${m.nha}`} ({m.ten_nha})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-fg-faint">
                      {m.cung_ky_hieu} {m.cung_ten} {en ? `${m.do_cung}°` : `${doVi(m.do_cung)}°`}
                    </span>
                    {m.co_kb_rieng && (
                      <button
                        type="button"
                        onClick={() => void batTatDocSau(m.khoa_doc_sau)}
                        className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold hover:bg-gold/20"
                      >
                        <Sparkles className="h-2.5 w-2.5" />
                        {en ? "Deep read" : "Đọc sâu"}
                        {dangMo ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </button>
                    )}
                  </div>
                </div>
                {m.tom_tat && <p className="mt-1 leading-relaxed text-fg-muted">{m.tom_tat}</p>}
                {dangMo && (
                  <div className="mt-2 space-y-1.5 rounded-lg border border-gold/30 bg-surface/60 p-2.5 text-[11px] leading-relaxed">
                    {m.diem_sang && (
                      <p className="text-fg">
                        <span className="font-semibold text-jade">{en ? "Strength: " : "Điểm sáng: "}</span>
                        {m.diem_sang}
                      </p>
                    )}
                    {m.nen_de_y && (
                      <p className="text-fg-muted">
                        <span className="font-semibold text-amber-300">{en ? "Mindful of: " : "Cần để ý: "}</span>
                        {m.nen_de_y}
                      </p>
                    )}
                    {m.viec_ung_dung && (
                      <p className="text-jade">
                        <span className="font-semibold">{en ? "Action: " : "Gợi ý việc làm: "}</span>
                        {m.viec_ung_dung}
                      </p>
                    )}
                    {dangTaiKhoa === m.khoa_doc_sau && (
                      <p className="text-fg-faint">{en ? "Loading full passage…" : "Đang mở bài đọc sâu…"}</p>
                    )}
                    {bai?.tang === "db_doc_sau" && bai.noi_dung && (
                      <div className="border-t border-line/50 pt-1.5 text-fg-muted whitespace-pre-line">
                        {bai.noi_dung}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
