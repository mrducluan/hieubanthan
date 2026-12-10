"use client";
// Khối hiển thị Transit 2 tầng (Tầng 1 tóm tắt JSON + Tầng 2 Đọc sâu từ Supabase private DB qua /api/chiem-tinh/transit-doc-sau)
// kèm Dòng thời gian Exact date & 3-pass Retrograde (gọi lazy qua /api/chiem-tinh/transit-lich).
// Mặc định mở chế độ «Nổi bật» (Top 3 Chu kỳ nền + Top 2 Nhịp ngắn) để tránh ngợp 10 hành tinh cùng lúc.
import { useState } from "react";
import { CalendarClock, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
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

export interface DauVaoLichTransit {
  ngay_sinh: string;
  gio_sinh?: string | null;
  noi_sinh?: string | null;
  vung_vn?: "north" | "south";
  vi_do?: number | null;
  kinh_do?: number | null;
  utc_lech?: number | null;
  he_nha?: "whole_sign" | "placidus";
  ngay_xem?: string | null;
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

interface LichTransit {
  khoa: string;
  mui_gio_tinh: string;
  orb_ap_dung: number;
  dang_trong_orb: boolean;
  tu_ngay: string | null;
  den_ngay: string | null;
  mo_dau: boolean;
  mo_cuoi: boolean;
  loai_dinh: "mot_lan_chinh_xac" | "nhieu_lan_nghich_hanh" | "ap_sat_khong_cham" | "khong_co_trong_cua_so";
  cac_lan_dinh: {
    ngay: string;
    sai_so: number;
    nghich_hanh: boolean;
    loai: "chinh_xac" | "ap_sat_khong_cham";
  }[];
  so_lan_di_qua: number;
  canh_bao_gio_sinh: boolean;
}

const doVi = (v: number) => v.toFixed(1).replace(".", ",");
const ngayDep = (iso: string | null, en: boolean) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return en ? iso : `${d}/${m}/${y}`;
};

export function KhoiTransitChiTiet({
  transitNen,
  transitNhipNgan,
  transitQuaNha,
  transitFallback,
  dauVaoLich,
  en,
}: {
  transitNen?: MucTransitGoc[];
  transitNhipNgan?: MucTransitGoc[];
  transitQuaNha?: MucTransitNha[];
  transitFallback: MucTransitGoc[];
  dauVaoLich?: DauVaoLichTransit;
  en: boolean;
}) {
  const dsNen = transitNen ?? transitFallback;
  const dsNgan = transitNhipNgan ?? [];
  const dsNha = transitQuaNha ?? [];
  const coNha = dsNha.length > 0;

  const [nhom, setNhom] = useState<"noi_bat" | "nen" | "nhip_ngan" | "nha">("noi_bat");
  const [khoaMo, setKhoaMo] = useState<string | null>(null);
  const [cacheDocSau, setCacheDocSau] = useState<Record<string, BaiDocSau>>({});
  const [loiDocSau, setLoiDocSau] = useState<Record<string, string>>({});
  const [cacheLich, setCacheLich] = useState<Record<string, LichTransit>>({});
  const [dangTaiKhoa, setDangTaiKhoa] = useState<string | null>(null);

  const lichKey = (khoa: string) => `${dauVaoLich?.ngay_xem ?? ""}|${khoa}`;

  async function batTatDocSau(khoa: string, laGocChieu: boolean) {
    if (khoaMo === khoa) {
      setKhoaMo(null);
      return;
    }
    setKhoaMo(khoa);
    const canTaiDoc = !cacheDocSau[khoa];
    const kLich = lichKey(khoa);
    const canTaiLich = laGocChieu && Boolean(dauVaoLich?.ngay_sinh) && !cacheLich[kLich];
    if (!canTaiDoc && !canTaiLich) return;

    setDangTaiKhoa(khoa);
    try {
      const headers = { "content-type": "application/json", ...(en ? { "x-ngon-ngu": "en" } : {}) };
      const tasks: Promise<void>[] = [];

      if (canTaiDoc) {
        tasks.push(
          fetch("/api/chiem-tinh/transit-doc-sau", {
            method: "POST",
            headers,
            body: JSON.stringify({ khoa }),
          }).then(async (res) => {
            if (res.ok) {
              const data = (await res.json()) as BaiDocSau;
              setCacheDocSau((cu) => ({ ...cu, [khoa]: data }));
              setLoiDocSau((cu) => {
                const { [khoa]: _, ...rest } = cu;
                return rest;
              });
            } else if (res.status === 429) {
              const err = (await res.json().catch(() => null)) as { error?: string } | null;
              setLoiDocSau((cu) => ({
                ...cu,
                [khoa]:
                  err?.error ??
                  (en
                    ? "Too many deep readings opened in a row. Please wait a minute."
                    : "Bạn đang mở quá nhiều mục đọc sâu liên tiếp. Vui lòng đợi khoảng 1 phút."),
              }));
            }
          }),
        );
      }

      if (canTaiLich && dauVaoLich) {
        tasks.push(
          fetch("/api/chiem-tinh/transit-lich", {
            method: "POST",
            headers,
            body: JSON.stringify({
              ngay_sinh: dauVaoLich.ngay_sinh,
              ...(dauVaoLich.gio_sinh ? { gio_sinh: dauVaoLich.gio_sinh } : {}),
              ...(dauVaoLich.noi_sinh ? { noi_sinh: dauVaoLich.noi_sinh } : {}),
              ...(dauVaoLich.vung_vn ? { vung_vn: dauVaoLich.vung_vn } : {}),
              ...(dauVaoLich.vi_do != null ? { vi_do: dauVaoLich.vi_do } : {}),
              ...(dauVaoLich.kinh_do != null ? { kinh_do: dauVaoLich.kinh_do } : {}),
              ...(dauVaoLich.utc_lech != null ? { utc_lech: dauVaoLich.utc_lech } : {}),
              ...(dauVaoLich.he_nha ? { he_nha: dauVaoLich.he_nha } : {}),
              ...(dauVaoLich.ngay_xem ? { ngay_xem: dauVaoLich.ngay_xem } : {}),
              khoa,
            }),
          }).then(async (res) => {
            if (res.ok) {
              const lich = (await res.json()) as LichTransit;
              setCacheLich((cu) => ({ ...cu, [kLich]: lich }));
            }
          }),
        );
      }

      await Promise.all(tasks);
    } finally {
      setDangTaiKhoa((cu) => (cu === khoa ? null : cu));
    }
  }

  function renderLichBox(lich: LichTransit) {
    if (lich.loai_dinh === "khong_co_trong_cua_so") return null;
    return (
      <div
        className="rounded-md border border-line/60 bg-bg/50 px-2.5 py-2 text-[11px]"
        data-testid="ct-transit-timeline"
      >
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="inline-flex items-center gap-1 font-semibold text-fg">
            <CalendarClock className="h-3 w-3 text-jade" />
            {en ? "Exact Timeline (UTC)" : "Dòng thời gian góc chiếu (UTC)"}
          </span>
          {lich.loai_dinh === "nhieu_lan_nghich_hanh" && (
            <span className="rounded-full border border-amber-400/50 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              {en ? `${lich.so_lan_di_qua} passes (retrograde)` : `${lich.so_lan_di_qua} lần đi qua (nghịch hành)`}
            </span>
          )}
          {lich.loai_dinh === "ap_sat_khong_cham" && (
            <span className="rounded-full border border-sky-400/50 bg-sky-400/10 px-2 py-0.5 text-[10px] font-medium text-sky-300">
              {en ? "Near-approach (no exact hit)" : "Áp sát đỉnh (không chạm 0°)"}
            </span>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-fg-muted">
          <span>
            {en ? "From:" : "Từ:"} <b className="text-fg">{lich.mo_dau ? "…" : ""}{ngayDep(lich.tu_ngay, en)}</b>
          </span>
          <span>→</span>
          <span className="flex flex-wrap items-center gap-1">
            {en ? "Peak:" : "Đỉnh:"}
            {lich.cac_lan_dinh.map((d, i) => (
              <span
                key={`${d.ngay}-${i}`}
                className="rounded bg-jade/15 px-1.5 py-0.5 font-medium text-jade"
              >
                {ngayDep(d.ngay, en)}
                {d.nghich_hanh ? " (R)" : ""}
                {d.loai === "ap_sat_khong_cham" ? ` · ${en ? `${d.sai_so}°` : `${doVi(d.sai_so)}°`}` : ""}
              </span>
            ))}
          </span>
          <span>→</span>
          <span>
            {en ? "To:" : "Đến:"} <b className="text-fg">{ngayDep(lich.den_ngay, en)}{lich.mo_cuoi ? "…" : ""}</b>
          </span>
        </div>
        {lich.canh_bao_gio_sinh && (
          <p className="mt-1 text-[10px] text-amber-300/90">
            {en
              ? "Approximate: exact Moon/ASC/MC timing requires your birth hour."
              : "Mang tính tham khảo: thời điểm chính xác với Mặt Trăng/ASC/MC cần có giờ sinh."}
          </p>
        )}
      </div>
    );
  }

  function renderMucGoc(t: MucTransitGoc, idx: number) {
    const khoa = t.khoa_doc_sau ?? `${t.transit}:${t.loai ?? idx}:${t.natal}`;
    const dangMo = khoaMo === khoa;
    const bai = cacheDocSau[khoa];
    const loi = loiDocSau[khoa];
    const lich = cacheLich[lichKey(khoa)];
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
                onClick={() => void batTatDocSau(khoa, true)}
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
            className="mt-2 space-y-2 rounded-lg border border-gold/30 bg-surface/60 p-2.5 text-[11px] leading-relaxed"
            data-testid="ct-panel-doc-sau"
          >
            {lich && renderLichBox(lich)}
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
              <p className="text-fg-faint">{en ? "Loading deep reading & timeline…" : "Đang mở bài đọc sâu & dòng thời gian…"}</p>
            )}
            {loi && <p className="text-amber-300">{loi}</p>}
            {bai?.tang === "db_doc_sau" && bai.noi_dung && (
              <div className="border-t border-line/50 pt-1.5 text-fg-muted whitespace-pre-line">
                {bai.noi_dung}
              </div>
            )}
          </div>
        )}
      </li>
    );
  }

  return (
    <div className="space-y-2.5 text-xs" data-testid="ct-transit-chi-tiet">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setNhom("noi_bat")}
          data-testid="ct-tab-transit-noi-bat"
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
            nhom === "noi_bat"
              ? "border-gold/70 bg-gold/15 text-gold"
              : "border-line/70 bg-bg/40 text-fg-muted hover:text-fg",
          )}
        >
          {en ? "Highlights" : "Nổi bật"}
        </button>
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

      {nhom === "noi_bat" ? (
        <div className="space-y-3 pt-0.5">
          {dsNen.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-jade">
                  {en ? "Top Major Cycles (Months–Years)" : "Trọng tâm Chu kỳ nền (tháng–năm)"}
                </span>
                {dsNen.length > 3 && (
                  <button type="button" onClick={() => setNhom("nen")} className="text-fg-faint hover:text-jade">
                    {en ? `See all ${dsNen.length} →` : `Xem đủ ${dsNen.length} →`}
                  </button>
                )}
              </div>
              <ul className="space-y-2">{dsNen.slice(0, 3).map(renderMucGoc)}</ul>
            </div>
          )}
          {dsNgan.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-sky-300">
                  {en ? "Short-Term Pulses (Days–Weeks)" : "Nhịp ngắn hôm nay (ngày–tuần)"}
                </span>
                {dsNgan.length > 2 && (
                  <button type="button" onClick={() => setNhom("nhip_ngan")} className="text-fg-faint hover:text-sky-300">
                    {en ? `See all ${dsNgan.length} →` : `Xem đủ ${dsNgan.length} →`}
                  </button>
                )}
              </div>
              <ul className="space-y-2">{dsNgan.slice(0, 2).map(renderMucGoc)}</ul>
            </div>
          )}
          {dsNen.length === 0 && dsNgan.length === 0 && (
            <p className="text-fg-faint">
              {en ? "No tight transits on the selected date." : "Ngày xem hiện không có góc chiếu transit sát đỉnh."}
            </p>
          )}
        </div>
      ) : nhom !== "nha" ? (
        <ul className="space-y-2 pt-0.5">
          {(nhom === "nen" ? dsNen : dsNgan).slice(0, 10).map(renderMucGoc)}
          {(nhom === "nen" ? dsNen : dsNgan).length === 0 && (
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
            const loi = loiDocSau[m.khoa_doc_sau];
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
                        onClick={() => void batTatDocSau(m.khoa_doc_sau, false)}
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
                    {loi && <p className="text-amber-300">{loi}</p>}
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
