"use client";
// Bản đồ Trợ lực, Sơ đồ Mạch Hội Cung (SVG) & Dải Nhịp 5 Năm — nhúng trực tiếp trong ChiTietCung.
// Web CHỈ vẽ dữ liệu từ POST /api/tuvi/tro-luc-cung; không tự tính trên trình duyệt.
import { useId, useState } from "react";
import { D } from "@/components/khung/cau";
import { BookOpen, Compass, Eye, EyeOff, Handshake, MessageCircleQuestion, ShieldAlert, Sparkles } from "lucide-react";
import type { ChartInputVao } from "@/app/api/tuvi/schema";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import { KiemChung } from "@/components/huyen-hoc/KiemChung";
import { useCuaLuanGiai } from "@/lib/cta-sao";
import { Button } from "@/components/ui/button";
import { ghi } from "@/lib/do-luong";
import { usePost } from "@/lib/goi-api";
import { cn } from "@/lib/utils";

interface MucTroLuc {
  /** TL-2: mã kiểm chứng "Đúng với mình" + trường phái (engine cũ không có → không hiện nút). */
  ma_mau?: string;
  phai?: string;
  ma: string;
  nhom: "cot_loi" | "bo_tro";
  ten_cap: string;
  nhan: string;
  trang_thai: "truc_tiep" | "giap_cung" | "mo_rong_ta_cung";
  vi_tri: string[];
  loi: string;
}

interface MucTuGanh {
  /** TL-2: mã kiểm chứng "Đúng với mình" + trường phái (engine cũ không có → không hiện nút). */
  ma_mau?: string;
  phai?: string;
  ma: string;
  nhom: "cot_loi" | "bo_tro";
  ten_cap: string;
  nhan: string;
  co_sat: boolean;
  vi_tri: string[];
  loi: string;
}

interface MucKichHoat {
  /** TL-2: mã kiểm chứng "Đúng với mình" + trường phái (engine cũ không có → không hiện nút). */
  ma_mau?: string;
  phai?: string;
  ma: string;
  ten_cap: string;
  nhan: string;
  sao_luu: string;
  cung_luu: string;
  loi: string;
}

interface NutSoDo {
  cung: string;
  loai: "giap" | "du_doi" | "don_le" | "nen";
  nhan: string[];
}

interface SoDoMachHoi {
  giap_trai: NutSoDo;
  giap_phai: NutSoDo;
  tam_hop: [NutSoDo, NutSoDo];
  xung_chieu: NutSoDo;
}

interface NhipNam {
  nam: number;
  kich_hoat: MucKichHoat[];
}

interface KetQuaTroLuc {
  cung_xet: string;
  cung_ma: string;
  /** Chương Luận giải nói về cùng mảng đời (một bảng với Bản đồ 12 cung). */
  chuong?: string;
  chi_cung_xet: string;
  an_duoi_16: boolean;
  co_tin_hieu: boolean;
  nam_xem: number | null;
  tom_tat: string;
  so_cap_du: number;
  so_cap_giap: number;
  so_don_tinh: number;
  tro_luc: MucTroLuc[];
  diem_tu_ganh: MucTuGanh[];
  kich_hoat_nam: MucKichHoat[];
  nhip_5_nam: NhipNam[];
  so_do: SoDoMachHoi | null;
  can_cu: string;
}

function catNgan(s: string, max = 24): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/** Sơ đồ Mạch Hội Cung Thiên Văn (pure SVG, responsive, 0 thư viện ngoài). */
function SoDoMachHoiSvg({
  data,
  namDangChon,
  kichHoatChon,
  en,
}: {
  data: KetQuaTroLuc;
  namDangChon: number | null;
  kichHoatChon: MucKichHoat[];
  en: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const sd = data.so_do;
  if (!sd) return null;

  const coGiap = sd.giap_trai.loai === "giap" || sd.giap_phai.loai === "giap";
  const sparkOn = kichHoatChon.length > 0;
  const th1 = sd.tam_hop[0];
  const th2 = sd.tam_hop[1];

  const mauVien = (loai: NutSoDo["loai"]) =>
    loai === "du_doi" ? "rgba(232,199,123,0.55)" :
    loai === "giap" ? "rgba(89,207,163,0.52)" :
    loai === "don_le" ? "rgba(159,180,224,0.42)" :
    "rgba(255,255,255,0.12)";

  const mauTia = (loai: NutSoDo["loai"]) =>
    loai === "du_doi" ? "#e8c77b" :
    loai === "don_le" ? "#9fb4e0" :
    "rgba(255,255,255,0.14)";

  const nhanPhu = (n: NutSoDo, macDinh: string) =>
    n.nhan.length ? catNgan(n.nhan[0]!, 24) : macDinh;

  return (
    <div className="overflow-hidden rounded-2xl border border-line/70 bg-[#0B101D]" data-testid="so-do-mach-hoi">
      <svg viewBox="0 0 640 296" className="block h-auto w-full" role="img"
        aria-label={en ? D("Support constellation for {0}", data.cung_xet) : `Sơ đồ Mạch Hội Cung ${data.cung_xet}`}>
        <defs>
          <radialGradient id={`core-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8c77b" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#e8c77b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`jade-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#59cfa3" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#59cfa3" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`arc-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#59cfa3" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#e8c77b" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#59cfa3" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Quỹ đạo nền */}
        <circle cx="320" cy="148" r="118" fill="none" stroke="rgba(255,255,255,0.07)" strokeDasharray="3 5" />
        <circle cx="320" cy="148" r="74" fill="none" stroke="rgba(212,175,100,0.16)" />
        <circle cx="320" cy="148" r="62" fill={`url(#core-${uid})`} />

        {/* Hai cánh Giáp cung (±1) */}
        <path d="M 190 148 Q 255 96 320 148" fill="none"
          stroke={coGiap ? `url(#arc-${uid})` : "rgba(255,255,255,0.12)"}
          strokeWidth={coGiap ? 2.2 : 1.1} strokeDasharray={coGiap ? undefined : "3 4"} />
        <path d="M 450 148 Q 385 96 320 148" fill="none"
          stroke={coGiap ? `url(#arc-${uid})` : "rgba(255,255,255,0.12)"}
          strokeWidth={coGiap ? 2.2 : 1.1} strokeDasharray={coGiap ? undefined : "3 4"} />

        {/* Tia Tam phương tứ chính */}
        <path d="M 320 148 Q 208 188 140 242" fill="none"
          stroke={mauTia(th1.loai)} strokeWidth={th1.loai === "du_doi" ? 2.2 : 1.4}
          strokeDasharray={th1.loai === "du_doi" ? undefined : "5 4"} />
        <path d="M 320 148 Q 432 188 500 242" fill="none"
          stroke={mauTia(th2.loai)} strokeWidth={th2.loai === "du_doi" ? 2.2 : 1.4}
          strokeDasharray={th2.loai === "du_doi" ? undefined : "5 4"} />
        <line x1="320" y1="148" x2="320" y2="36"
          stroke={sparkOn ? "#59cfa3" : mauTia(sd.xung_chieu.loai)}
          strokeWidth={sparkOn ? 2.5 : sd.xung_chieu.loai === "du_doi" ? 2.1 : 1.3}
          strokeDasharray={sparkOn || sd.xung_chieu.loai === "du_doi" ? undefined : "4 4"} />

        {sparkOn && <circle cx="320" cy="36" r="28" fill={`url(#jade-${uid})`} />}

        {/* Xung chiếu / Kích hoạt năm */}
        <g transform="translate(320,36)">
          <circle r="13" fill={sparkOn ? "rgba(68,184,142,0.24)" : "rgba(255,255,255,0.06)"}
            stroke={sparkOn ? "#6fe0b5" : mauVien(sd.xung_chieu.loai)} strokeWidth="1.6" />
          <text y="4" textAnchor="middle" fill={sparkOn ? "#6fe0b5" : "#c7c1b4"} fontSize="11" fontWeight="700">
            {sparkOn ? "✦" : "◎"}
          </text>
          <text x="20" y="-2" fill={sparkOn ? "#6fe0b5" : "#9c978b"} fontSize="10.5" fontWeight="650">
            {en ? D("Opposite · {0}", sd.xung_chieu.cung) : `Xung chiếu · ${sd.xung_chieu.cung}`}
          </text>
          <text x="20" y="12" fill="#e6e2d8" fontSize="10.5">
            {sparkOn
              ? catNgan(`${kichHoatChon[0]!.sao_luu}${namDangChon ? ` (${namDangChon})` : ""} · ${kichHoatChon[0]!.nhan}`, 34)
              : nhanPhu(sd.xung_chieu, en ? D("Steady axis") : "Trục đối diện")}
          </text>
        </g>

        {/* Giáp trái (-1) */}
        <g transform="translate(132,148)">
          <rect x="-106" y="-21" width="184" height="42" rx="11" fill="rgba(18,22,30,0.9)" stroke={mauVien(sd.giap_trai.loai)} />
          <text x="-14" y="-4" textAnchor="middle" fill={sd.giap_trai.loai === "giap" ? "#6fe0b5" : "#9c978b"} fontSize="9.5" fontWeight="650">
            {en ? D("FLANK -1 · {0}", sd.giap_trai.cung.toUpperCase()) : `KẸP TRÁI (-1) · ${sd.giap_trai.cung.toUpperCase()}`}
          </text>
          <text x="-14" y="12" textAnchor="middle" fill="#efeae0" fontSize="11">
            {nhanPhu(sd.giap_trai, en ? D("Neighbor palace") : "Cung kề bên")}
          </text>
        </g>

        {/* Giáp phải (+1) */}
        <g transform="translate(508,148)">
          <rect x="-78" y="-21" width="184" height="42" rx="11" fill="rgba(18,22,30,0.9)" stroke={mauVien(sd.giap_phai.loai)} />
          <text x="14" y="-4" textAnchor="middle" fill={sd.giap_phai.loai === "giap" ? "#6fe0b5" : "#9c978b"} fontSize="9.5" fontWeight="650">
            {en ? D("FLANK +1 · {0}", sd.giap_phai.cung.toUpperCase()) : `KẸP PHẢI (+1) · ${sd.giap_phai.cung.toUpperCase()}`}
          </text>
          <text x="14" y="12" textAnchor="middle" fill="#efeae0" fontSize="11">
            {nhanPhu(sd.giap_phai, en ? D("Neighbor palace") : "Cung kề bên")}
          </text>
        </g>

        {/* Tam hợp trái */}
        <g transform="translate(134,248)">
          <rect x="-104" y="-21" width="208" height="42" rx="11" fill="rgba(22,25,34,0.92)"
            stroke={mauVien(th1.loai)} strokeDasharray={th1.loai === "don_le" ? "4 3" : undefined} />
          <text y="-4" textAnchor="middle" fill={th1.loai === "du_doi" ? "#e8c77b" : th1.loai === "don_le" ? "#b8c7eb" : "#9c978b"} fontSize="9.5" fontWeight="650">
            {en ? D("TRINE · {0}", th1.cung.toUpperCase()) : `TAM HỢP · ${th1.cung.toUpperCase()}`}
          </text>
          <text y="12" textAnchor="middle" fill="#efeae0" fontSize="11">
            {nhanPhu(th1, en ? D("Trine support") : "Chiếu tam hợp")}
          </text>
        </g>

        {/* Tam hợp phải */}
        <g transform="translate(506,248)">
          <rect x="-104" y="-21" width="208" height="42" rx="11" fill="rgba(22,25,34,0.92)"
            stroke={mauVien(th2.loai)} strokeDasharray={th2.loai === "don_le" ? "4 3" : undefined} />
          <text y="-4" textAnchor="middle" fill={th2.loai === "du_doi" ? "#e8c77b" : th2.loai === "don_le" ? "#b8c7eb" : "#9c978b"} fontSize="9.5" fontWeight="650">
            {en ? D("TRINE · {0}", th2.cung.toUpperCase()) : `TAM HỢP · ${th2.cung.toUpperCase()}`}
          </text>
          <text y="12" textAnchor="middle" fill="#efeae0" fontSize="11">
            {nhanPhu(th2, en ? D("Trine support") : "Chiếu tam hợp")}
          </text>
        </g>

        {/* Tâm: Cung đang xét */}
        <g transform="translate(320,148)">
          <circle r="39" fill="#171a24" stroke="#e8c77b" strokeWidth="2.2" />
          <text y="-4" textAnchor="middle" fill="#f6f2e9" fontFamily="Georgia, serif" fontSize="13.5" fontWeight="700">
            {catNgan(en ? data.cung_xet.replace(/\s*Palace$/i, "") : data.cung_xet, 12)}
          </text>
          <text y="13" textAnchor="middle" fill="#e8c77b" fontSize="10">
            {en ? D("{0} pair · {1} solo", data.so_cap_du, data.so_don_tinh) : `${data.so_cap_du} đôi · ${data.so_don_tinh} lẻ`}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function TroLucCung({
  laSo,
  cung,
  namXem,
  onHoi,
  moDun = "tuvi",
}: {
  laSo: ChartInputVao;
  cung: string;
  namXem?: number;
  onHoi?: (cau: string) => void;
  moDun?: string;
}) {
  const { en, c: ct } = useChuTuVi();
  const cuaLg = useCuaLuanGiai();
  const [hienTenSao, setHienTenSao] = useState(false);
  const [namChon, setNamChon] = useState<{ khoa: string; nam: number } | null>(null);
  const khoaCung = `${cung}:${namXem ?? ""}`;

  const { data, loi } = usePost<KetQuaTroLuc>("/api/tuvi/tro-luc-cung", {
    la_so: laSo,
    cung,
    ...(namXem ? { nam_xem: namXem } : {}),
  });

  if (loi) return null;
  if (!data) {
    return (
      <div className="mt-5 border-t border-line/60 pt-4">
        <div className="h-14 animate-pulse rounded-xl bg-surface/50" aria-busy="true" />
      </div>
    );
  }
  // Tôn trọng TUOI-16b: trẻ dưới 16 tuổi không hiện khối trợ lực ở Phu Thê / Tử Nữ
  if (data.an_duoi_16) return null;

  const nhip = data.nhip_5_nam ?? [];
  const namDaChon = namChon?.khoa === khoaCung ? namChon.nam : null;
  const namHien = namDaChon && nhip.some((x) => x.nam === namDaChon) ? namDaChon : (data.nam_xem ?? nhip[0]?.nam ?? null);
  const mucNamChon = nhip.find((x) => x.nam === namHien);
  const kichHoatHien = mucNamChon ? mucNamChon.kich_hoat : data.kich_hoat_nam;
  const coNhipKichHoat = nhip.some((x) => x.kich_hoat.length > 0);

  const nhanTrangThai = (tt: MucTroLuc["trang_thai"]) =>
    tt === "truc_tiep" ? (en ? D("Full pair") : "Đủ đôi") :
    tt === "giap_cung" ? (en ? D("Flanking") : "Kẹp hai bên") :
    (en ? D("Borrowed axis") : "Mượn cung đối");

  // Lối ra sang chương Luận giải cùng mảng đời — cùng cách mở như Bản đồ 12 cung (chưa tải báo cáo thì tải chương miễn phí).
  const moChuong = (ma: string) => {
    ghi("chart_interacted", { mo_dun: moDun, kind: "tro_luc_chuong", chuong: ma });
    if (cuaLg && cuaLg.moDun === "tuvi" && !cuaLg.daTai) {
      history.replaceState(null, "", `#lg-${ma}`);
      cuaLg.doc();
      requestAnimationFrame(() => document.getElementById("luan-giai")?.scrollIntoView({ block: "start" }));
    } else {
      window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "tuvi", ma } }));
    }
  };

  const hoiSau = () => {
    if (!onHoi) return;
    ghi("chart_interacted", { mo_dun: moDun, kind: "hoi_tro_luc_cung" });
    onHoi(
      en
        ? D("How should I use the support and solo points in my {0} palace{1}?", data.cung_xet.replace(/\s*Palace$/i, ""), namHien ? D(" in {0}", namHien) : "")
        : `Với cung ${data.cung_xet}${namHien ? ` năm ${namHien}` : ""}, tôi nên tận dụng trợ lực nào và tự chủ ở điểm nào?`,
    );
  };

  return (
    <div className="mt-5 border-t border-line/60 pt-5 space-y-3.5" data-testid="tro-luc-cung">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="size-4 text-gold" aria-hidden />
          <p className="eyebrow text-fg">{en ? D("Support Map & 5-Year Rhythm") : "Trợ lực & Nhịp kích hoạt 5 năm"}</p>
        </div>
        {data.co_tin_hieu && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {data.so_cap_du > 0 && (
              <span className="rounded-full border border-gold/35 bg-gold/10 px-2.5 py-0.5 font-medium text-gold">
                {en ? data.so_cap_du > 1 ? D("{0} support pairs", data.so_cap_du) : D("{0} support pair", data.so_cap_du) : `${data.so_cap_du} điểm trợ lực`}
              </span>
            )}
            {kichHoatHien.length > 0 && namHien && (
              <span className="rounded-full border border-jade/40 bg-jade/15 px-2.5 py-0.5 font-medium text-jade">
                {en ? D("Activated in {0}", namHien) : `Kích hoạt năm ${namHien}`}
              </span>
            )}
          </div>
        )}
      </div>

      <p className="text-sm leading-relaxed text-fg-muted">{data.tom_tat}</p>

      {/* Sơ đồ Mạch Hội Cung Thiên Văn — chỉ vẽ khi cung có tín hiệu nổi bật */}
      {data.co_tin_hieu && data.so_do && (
        <SoDoMachHoiSvg data={data} namDangChon={namHien} kichHoatChon={kichHoatHien} en={en} />
      )}

      {/* Dải Nhịp 5 Năm: chỉ hiện khi có ít nhất 1 năm trong 5 năm kích hoạt sao lưu ghép mảnh */}
      {coNhipKichHoat && nhip.length > 1 && (
        <div className="space-y-2" data-testid="nhip-5-nam">
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={en ? D("5-year activation rhythm") : "Nhịp kích hoạt 5 năm"}>
            {nhip.map((item) => {
              const hot = item.kich_hoat.length > 0;
              const active = item.nam === namHien;
              return (
                <button key={item.nam} type="button" aria-pressed={active}
                  onClick={() => setNamChon({ khoa: khoaCung, nam: item.nam })}
                  className={cn(
                    "rounded-xl border px-1.5 py-2 text-center transition-colors",
                    hot ? "border-jade/45 bg-jade/10 text-fg" : "border-line/70 bg-bg/30 text-fg-muted hover:text-fg",
                    active && "ring-1 ring-gold border-gold",
                  )}>
                  <span className="block font-serif text-sm font-semibold">{item.nam}</span>
                  <span className={cn("mt-0.5 block truncate text-[10px]", hot ? "text-jade font-medium" : "text-fg-faint")}>
                    {hot ? item.kich_hoat[0]!.sao_luu : (en ? D("Steady") : "Giữ nhịp")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {kichHoatHien.length > 0 && (
        <div className="space-y-2" data-testid="tro-luc-kich-hoat">
          {kichHoatHien.map((kh) => (
            <div key={`${kh.ma}-${kh.sao_luu}`}
              className="rounded-xl border border-jade/40 bg-jade/10 px-3.5 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Sparkles className="size-4 shrink-0 text-jade" aria-hidden />
                <span className="font-medium text-fg">{kh.nhan}</span>
                <span className="rounded-full border border-jade/40 bg-bg/50 px-2 py-0.5 text-[11px] font-medium text-jade">
                  {kh.sao_luu} · {kh.cung_luu}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-fg-muted">{kh.loi}</p>
              {kh.ma_mau && kh.phai && <div className="mt-2"><KiemChung loai="doi_song" mau={kh.ma_mau} phai={kh.phai} gon /></div>}
            </div>
          ))}
        </div>
      )}

      {data.co_tin_hieu && (data.tro_luc.length > 0 || data.diem_tu_ganh.length > 0) && (() => {
        const caHaiCot = data.tro_luc.length > 0 && data.diem_tu_ganh.length > 0;
        return (
        <div className={cn("grid gap-3", caHaiCot && "md:grid-cols-2")}>
          {data.tro_luc.length > 0 && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-gold">
                <Handshake className="size-3.5" aria-hidden />
                {en ? D("Built-in Backing") : "Điểm tựa sẵn có"}
              </p>
              <div className={cn("grid gap-2", !caHaiCot && data.tro_luc.length > 1 && "md:grid-cols-2")}>
                {data.tro_luc.map((m, idx) => (
                  <div key={m.ma} className={cn(
                    "glass-read rounded-xl border-gold/35 p-3",
                    !caHaiCot && data.tro_luc.length > 2 && data.tro_luc.length % 2 === 1 && idx === data.tro_luc.length - 1 && "md:col-span-2",
                  )}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-fg">{m.nhan}</span>
                      <span className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        m.trang_thai === "truc_tiep" ? "border-gold/40 bg-gold/15 text-gold" : "border-jade/35 bg-jade/10 text-jade",
                      )}>
                        {nhanTrangThai(m.trang_thai)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{m.loi}</p>
                    {hienTenSao && (
                      <p className="mt-1.5 text-[11px] text-fg-faint">
                        {m.ten_cap} · {m.vi_tri.join(" · ")}
                      </p>
                    )}
                    {m.ma_mau && m.phai && <div className="mt-2"><KiemChung loai="doi_song" mau={m.ma_mau} phai={m.phai} gon /></div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.diem_tu_ganh.length > 0 && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-medium text-moon">
                <ShieldAlert className="size-3.5" aria-hidden />
                {en ? D("Where You Lead Solo") : "Chỗ dễ phải tự gánh"}
              </p>
              <div className={cn("grid gap-2", !caHaiCot && data.diem_tu_ganh.length > 1 && "md:grid-cols-2")}>
                {data.diem_tu_ganh.map((m, idx) => (
                  <div key={m.ma} className={cn(
                    "rounded-xl border border-line/70 bg-bg/40 p-3",
                    !caHaiCot && data.diem_tu_ganh.length > 2 && data.diem_tu_ganh.length % 2 === 1 && idx === data.diem_tu_ganh.length - 1 && "md:col-span-2",
                  )}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium text-fg">{m.nhan}</span>
                      <span className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                        m.co_sat ? "border-cinnabar/40 bg-cinnabar/10 text-cinnabar" : "border-line text-fg-faint",
                      )}>
                        {m.co_sat ? (en ? D("Set boundaries") : "Cần ranh giới") : (en ? D("Solo point") : "Đơn lẻ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-fg-muted">{m.loi}</p>
                    {hienTenSao && (
                      <p className="mt-1.5 text-[11px] text-fg-faint">
                        {m.vi_tri.join(" · ")}
                      </p>
                    )}
                    {m.ma_mau && m.phai && <div className="mt-2"><KiemChung loai="doi_song" mau={m.ma_mau} phai={m.phai} gon /></div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        );
      })()}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {data.co_tin_hieu && (
            <button type="button" onClick={() => setHienTenSao((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] text-fg-muted transition-colors hover:border-gold/50 hover:text-fg"
              data-testid="toggle-ten-sao-tro-luc">
              {hienTenSao ? <EyeOff className="size-3" aria-hidden /> : <Eye className="size-3" aria-hidden />}
              {hienTenSao ? (en ? D("Hide star names") : "Ẩn tên sao căn cứ") : (en ? D("Show star names") : "Xem tên sao căn cứ")}
            </button>
          )}
          <p className="text-[11px] text-fg-faint">{data.can_cu}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
        {data.chuong && moDun === "tuvi" && (
          <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs" onClick={() => moChuong(data.chuong!)} data-testid="tro-luc-doc-chuong">
            <BookOpen className="size-3.5" aria-hidden />
            {ct("bd.doc_chuong", { chuong: ct(`bd.chuong.${data.chuong}`) })}
          </Button>
        )}
        {onHoi && data.co_tin_hieu && (
          <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs" onClick={hoiSau} data-testid="hoi-tro-luc">
            <MessageCircleQuestion className="size-3.5" aria-hidden />
            {en ? D("Ask deeper about this palace") : "Hỏi sâu về trợ lực cung này"}
          </Button>
        )}
        </div>
      </div>
    </div>
  );
}
