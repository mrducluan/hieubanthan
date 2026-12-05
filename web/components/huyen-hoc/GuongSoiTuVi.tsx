"use client";
// Gương soi Bản mệnh, Trục "Bây Giờ" & 2 Biểu đồ Trực quan đầu trang /tu-vi:
//  1) Đường cong Vận khí 12 Tháng Âm Lịch — vẽ thuần SVG từ `lnm.thang` (`xu_huong.ket` do engine tính, 0 số tự bịa).
//  2) Bản đồ Radar 6 Mảng Đời Sống — vẽ thuần SVG từ `bd.o` (/api/tuvi/ban-do: `muc`, `nhan_muc`, `chinh_tinh`, `la_gi`,
//     `chuong` đều do engine tính), kèm thanh chi tiết trục đối xứng quang học và lời mời mở khoá cá nhân hoá theo mảng.
import { useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, Compass, Crown, LockKeyhole, Sparkles, TrendingUp } from "lucide-react";
import type { LaSoOutputT, LuuNguyetOutputT, VanHanOutputT } from "@/app/api/tuvi/schema";
import { CungSaoMenh } from "@/components/huyen-hoc/CungSaoMenh";
import { useChuTuVi } from "@/components/huyen-hoc/chu-tu-vi";
import Link from "@/components/khung/Lien";
import { Button } from "@/components/ui/button";
import { cuonToiLuanGiai, useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import type { BanDoTuVi as BD, MaCung, MucCung } from "@/lib/tuvi-ban-do";
import { cn } from "@/lib/utils";

const MAU_KET_DIEM: Record<string, string> = {
  "thuận hơn": "rgb(111 211 160)",
  "cân bằng": "rgb(150 148 186)",
  "nhiều thử thách hơn": "rgb(217 151 58)",
};

const Y_KET: Record<string, number> = {
  "thuận hơn": 32,
  "cân bằng": 66,
  "nhiều thử thách hơn": 100,
};

const SAU_TRUC: MaCung[] = ["menh", "quan_loc", "tai_bach", "phu_the", "dien_trach", "phuc_duc"];

const BAN_KINH_MUC: Record<MucCung, number> = {
  thuan: 0.9,
  can_bang: 0.65,
  can_chu_dong: 0.42,
};

const MAU_MUC: Record<MucCung, string> = {
  thuan: "rgb(111 211 160)",
  can_bang: "rgb(150 148 186)",
  can_chu_dong: "rgb(217 151 58)",
};

const homNayVN = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

function duongMuotSvg(pts: [number, number][]): string {
  if (!pts.length) return "";
  if (pts.length === 1) return `M ${pts[0]![0]} ${pts[0]![1]}`;
  let d = `M ${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[i + 1]!;
    const cx = ((x0 + x1) / 2).toFixed(1);
    d += ` C ${cx} ${y0.toFixed(1)}, ${cx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

export function GuongSoiTuVi({
  ls,
  vh,
  lnm,
  bd,
  namXem,
  setNamXem,
  laNguoiThan,
  onChonCung,
  onChonThang,
}: {
  ls: LaSoOutputT;
  vh: VanHanOutputT | null | undefined;
  lnm: LuuNguyetOutputT | null | undefined;
  bd: BD | null | undefined;
  namXem: number;
  setNamXem: (fn: (n: number) => number) => void;
  laNguoiThan: boolean;
  onChonCung: (chi: string) => void;
  onChonThang: (chiSo: number) => void;
}) {
  const { c: ct, ten, en } = useChuTuVi();
  const cuaLg = useCuaLuanGiai();
  const homNay = homNayVN();
  const thangHienTaiIdx = lnm?.thang.findIndex((t) => t.tu <= homNay && homNay <= t.den) ?? -1;
  const [thangXemIdx, setThangXemIdx] = useState<number | null>(null);
  const [trucChon, setTrucChon] = useState<MaCung>("quan_loc");

  const cungMenh = ls.cung.find((c) => c.la_menh) ?? ls.cung[0];
  const saoMenh = cungMenh?.chinh_tinh.length
    ? cungMenh.chinh_tinh.map((s) => ten("sao", s.ten)).join(" · ")
    : ct("gs.vo_chinh_dieu");

  const dhHienTai = vh && vh.nam_xem === namXem ? vh.dai_han : null;
  const cungDh = dhHienTai
    ? ls.cung[dhHienTai.chi_so]
    : ls.cung.find((x) => typeof x.dai_han.tu_nam === "number" && x.dai_han.tu_nam <= namXem && namXem <= (x.dai_han.den_nam ?? x.dai_han.tu_nam + 9));

  const soThuan = lnm?.thang.filter((t) => t.xu_huong.ket === "thuận hơn").length ?? 0;
  const soCanBang = lnm?.thang.filter((t) => t.xu_huong.ket === "cân bằng").length ?? 0;
  const soThuThach = lnm?.thang.filter((t) => t.xu_huong.ket === "nhiều thử thách hơn").length ?? 0;

  const dangKhoa = !en && !laNguoiThan && cuaLg?.moDun === "tuvi" && (cuaLg.soKhoa ?? 0) > 0;
  const idxChon = thangXemIdx !== null && lnm && thangXemIdx < lnm.thang.length
    ? thangXemIdx
    : (thangHienTaiIdx >= 0 ? thangHienTaiIdx : 0);
  const thangDangChon = lnm?.thang[idxChon];

  const oTheoMa = bd?.o?.length === 12
    ? (Object.fromEntries(bd.o.map((x) => [x.ma, x])) as Record<MaCung, BD["o"][number]>)
    : null;
  const trucCanChuDong = oTheoMa
    ? (SAU_TRUC.find((ma) => ma !== "menh" && oTheoMa[ma]?.muc === "can_chu_dong") ?? "quan_loc")
    : "quan_loc";

  const moChuongHoacKhoa = (chuong: string) => {
    ghi("chart_interacted", { mo_dun: "tuvi", kind: "radar_mo_chuong", chuong });
    if (cuaLg && cuaLg.moDun === "tuvi" && !cuaLg.daTai) {
      history.replaceState(null, "", `#lg-${chuong}`);
      cuaLg.doc();
      requestAnimationFrame(() => cuonToiLuanGiai());
    } else {
      window.dispatchEvent(new CustomEvent("hbt:mo-chuong", { detail: { mo_dun: "tuvi", ma: chuong } }));
    }
  };

  return (
    <section aria-label={ct("gs.aria")}
      className="glass space-y-4 rounded-2xl border border-gold/30 p-4 sm:p-6" data-testid="guong-soi-tuvi">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="eyebrow text-gold">{ct("gs.nhan_dau")}</p>
          <h2 className="font-serif text-xl leading-snug text-fg sm:text-2xl">
            {ct("gs.tieu_de", {
              sao: saoMenh,
              nap_am: !en && ls.menh_nap_am ? ` · ${ten("nap_am", ls.menh_nap_am.ten)}` : "",
              cuc: ten("cuc", ls.ngu_hanh_cuc),
            })}
          </h2>
          {cungMenh?.chinh_tinh[0]?.giai_nghia?.thuong_thay && (
            <p className="text-sm leading-relaxed text-fg-muted">{cungMenh.chinh_tinh[0].giai_nghia.thuong_thay}</p>
          )}
        </div>
        {!laNguoiThan && !en && (
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm" className="nut-sang">
              <a href="#luan-giai" data-testid="tu-vi-den-luan-giai"
                onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "den_luan_giai" })}>
                {ct("nut.doc_luan_giai")} <ArrowDown aria-hidden />
              </a>
            </Button>
            <a href="#hoi-tu-vi" className="inline-flex min-h-9 items-center px-2 text-xs font-medium text-gold underline underline-offset-4"
              data-testid="tu-vi-den-hoi"
              onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "den_hoi" })}>
              {ct("nut.hoi_la_so")}
            </a>
          </div>
        )}
      </div>

      {/* Độ hiếm tổ hợp sao Mệnh */}
      <CungSaoMenh d={ls.cung_sao_menh} />

      {/* 4 Thẻ Trục "Bây Giờ" */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4" data-testid="truc-bay-gio-tuvi">
        <button type="button"
          onClick={() => { if (cungDh) { ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_dai_han" }); onChonCung(cungDh.chi); } }}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-[rgb(126_172_255)]/35 bg-[rgb(126_172_255)]/[0.07] p-3 text-left transition-colors hover:border-[rgb(126_172_255)]/70">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {dhHienTai?.dong_han ? ct("gs.kpi_dong_han") : ct("gs.kpi_dai_han")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug tabular-nums text-[rgb(126_172_255)] sm:text-lg">
            {dhHienTai
              ? ct("gs.khoang_tuoi", { tu: String(dhHienTai.tu_tuoi), den: String(dhHienTai.den_tuoi) })
              : cungDh ? ct("gs.khoang_tuoi", { tu: String(cungDh.dai_han.tu_tuoi), den: String(cungDh.dai_han.den_tuoi) }) : "—"}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {cungDh ? `${ten("cung", cungDh.ten)}${cungDh.dai_han.tu_nam ? ` · ${cungDh.dai_han.tu_nam}–${cungDh.dai_han.den_nam ?? cungDh.dai_han.tu_nam + 9}` : ""}` : ""}
          </span>
        </button>

        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-gold/30 bg-gold/[0.06] p-3">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
            <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
              {ct("gs.kpi_luu_nien")}
            </span>
            <div className="inline-flex shrink-0 items-center gap-0.5">
              <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "tuvi", kind: "guong_soi_nam_doi" }); setNamXem((n) => Math.max(1900, n - 1)); }}
                aria-label={ct("gs.lui_nam")}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronLeft className="size-3.5" aria-hidden />
              </button>
              <span className="px-0.5 text-xs font-semibold tabular-nums text-fg">{namXem}</span>
              <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "tuvi", kind: "guong_soi_nam_doi" }); setNamXem((n) => Math.min(2100, n + 1)); }}
                aria-label={ct("gs.tien_nam")}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronRight className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
          <span className="mt-0.5 font-serif text-base font-semibold leading-snug text-gold sm:text-lg">
            {vh && vh.nam_xem === namXem ? vh.can_chi_nam_xem : String(namXem)}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {vh && vh.nam_xem === namXem
              ? ct("gs.cung_nam", { cung: ten("cung", vh.luu_nien.cung_goc) })
              : ct("gs.dang_tai_ln")}
          </span>
        </div>

        <button type="button"
          onClick={() => {
            ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_luu_nguyet" });
            document.getElementById("luu-nguyet-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-jade/30 bg-jade/[0.06] p-3 text-left transition-colors hover:border-jade/65">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {ct("gs.kpi_thang")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug tabular-nums text-jade sm:text-lg">
            {lnm ? ct("gs.so_thuan", { so: String(soThuan) }) : "—"}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {lnm
              ? ct("gs.tom_thang", { cb: String(soCanBang), tt: String(soThuThach) })
              : ct("gs.dang_tinh_thang")}
          </span>
        </button>

        <a href="#luan-giai"
          onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_mo_khoa" })}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-line/80 bg-surface/60 p-3 text-left transition-colors hover:border-gold/60">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {ct("gs.kpi_luan_giai")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug text-fg sm:text-lg">
            {dangKhoa
              ? ct("gs.mo_so_chuong", { da: String(cuaLg.tongChuong - cuaLg.soKhoa), tong: String(cuaLg.tongChuong) })
              : ct("gs.doc_ngay_duoi")}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-gold">
            {dangKhoa ? ct("gs.cham_mo_tron") : ct("gs.loi_doi_thuong")}
          </span>
        </a>
      </div>

      {/* 2 Biểu đồ Trực quan song song (cân xứng chiều cao quang học, 100% từ dữ liệu Engine) */}
      {(lnm?.thang.length || oTheoMa) ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Biểu đồ 1: Đường cong Nhịp 12 Tháng Âm Lịch */}
          {lnm && lnm.thang.length > 0 && (() => {
            const W = 440, H = 136, padX = 24;
            const n = lnm.thang.length;
            const step = n > 1 ? (W - padX * 2) / (n - 1) : 0;
            const pts: [number, number][] = lnm.thang.map((t, k) => [
              padX + k * step,
              Y_KET[t.xu_huong.ket] ?? 66,
            ]);
            const pathLine = duongMuotSvg(pts);
            const pathArea = `${pathLine} L ${pts[pts.length - 1]![0].toFixed(1)} 118 L ${pts[0]![0].toFixed(1)} 118 Z`;
            return (
              <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-line/70 bg-bg/45 p-4" data-testid="bieu-do-nhip-12-thang">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="size-4 text-gold" aria-hidden />
                      <h3 className="text-sm font-semibold text-fg">
                        {ct("gs.bd_thang_tieu_de", { nam: lnm.can_chi_nam })}
                      </h3>
                    </div>
                    <span className="flex items-center gap-2 text-[11px] text-fg-faint">
                      <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-[rgb(111_211_160)]" aria-hidden />{ct("gs.muc_thuan")}</span>
                      <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-[rgb(150_148_186)]" aria-hidden />{ct("gs.muc_binh")}</span>
                      <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-[#d9973a]" aria-hidden />{ct("gs.muc_ky")}</span>
                    </span>
                  </div>

                  <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block h-auto w-full" role="img"
                    aria-label={ct("gs.bd_thang_aria", { nam: lnm.can_chi_nam })}>
                    <defs>
                      <linearGradient id="tv-rhythm-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgb(233 196 106)" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="rgb(233 196 106)" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {[32, 66, 100].map((y) => (
                      <line key={y} x1={padX - 8} y1={y} x2={W - padX + 8} y2={y} stroke="rgba(255,255,255,0.07)" strokeDasharray="3 4" />
                    ))}
                    <path d={pathArea} fill="url(#tv-rhythm-grad)" />
                    <path d={pathLine} fill="none" stroke="rgb(233 196 106)" strokeWidth="2.2" />
                    {pts.map(([x, y], k) => {
                      const item = lnm.thang[k]!;
                      const mau = MAU_KET_DIEM[item.xu_huong.ket] ?? "rgb(150 148 186)";
                      const laHienTai = k === thangHienTaiIdx;
                      const laChon = k === idxChon;
                      return (
                        <g key={`${item.thang}-${item.nhuan}-${k}`}
                          className="cursor-pointer"
                          onClick={() => {
                            setThangXemIdx(k);
                            ghi("chart_interacted", { mo_dun: "tuvi", kind: "bieu_do_thang_chon" });
                          }}>
                          <circle cx={x} cy={y} r={12} fill="transparent" />
                          {(laHienTai || laChon) && (
                            <circle cx={x} cy={y} r={8} fill="none" stroke={laChon ? "rgb(233 196 106)" : "rgb(126 172 255)"} strokeWidth="1.6" />
                          )}
                          <circle cx={x} cy={y} r={4.5} fill={mau} stroke="#0e1220" strokeWidth="1.4" />
                          <text x={x} y={128} textAnchor="middle" fontSize="9.5"
                            fill={laChon ? "rgb(233 196 106)" : "rgba(210,214,228,0.68)"} fontWeight={laChon ? 700 : 500}>
                            {ct("gs.thang_tat", { so: String(item.thang) })}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {thangDangChon && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs">
                    <span className="min-w-0 flex-1 line-clamp-2 text-fg-muted">
                      <b className="text-gold">{ct("gs.thang_day", { so: String(thangDangChon.thang) })}</b>
                      {" · "}{ten("cung", thangDangChon.cung_goc)} — {thangDangChon.chu_de}
                    </span>
                    <button type="button"
                      onClick={() => onChonThang(idxChon)}
                      className="vung-cham shrink-0 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      {ct("gs.chi_tiet_thang")}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Biểu đồ 2: Radar 6 Mảng Đời Sống (100% từ Engine /api/tuvi/ban-do) */}
          {oTheoMa && (() => {
            const cx = 150, cy = 88, R = 58;
            const goc = (idx: number) => ((idx * 60 - 90) * Math.PI) / 180;
            const diem = (r: number, idx: number): [number, number] => [
              cx + r * Math.cos(goc(idx)),
              cy + r * Math.sin(goc(idx)),
            ];
            const daGiac = (tyLe: number) =>
              SAU_TRUC.map((_, idx) => diem(R * tyLe, idx).map((v) => v.toFixed(1)).join(",")).join(" ");
            const dinh = SAU_TRUC.map((ma, idx) => {
              const o = oTheoMa[ma];
              const muc: MucCung = o?.muc ?? "can_bang";
              const [x, y] = diem(R * BAN_KINH_MUC[muc], idx);
              const [lx, ly] = diem(R + 19, idx);
              return { ma, nhan: ct(`gs.truc.${ma}`), o, muc, x, y, lx, ly };
            });
            const polyUser = dinh.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(" ");
            const dangTruc = dinh.find((d) => d.ma === trucChon) ?? dinh[0]!;
            const saoTruc = dangTruc.o?.chinh_tinh.length
              ? dangTruc.o.chinh_tinh.map((s) => ten("sao", s.sao)).join(" · ")
              : ct("gs.vo_chinh_dieu");

            return (
              <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-line/70 bg-bg/45 p-4" data-testid="bieu-do-radar-6-mang">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Compass className="size-4 text-jade" aria-hidden />
                      <h3 className="text-sm font-semibold text-fg">{ct("gs.radar_tieu_de")}</h3>
                    </div>
                    {dangKhoa ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[11px] font-medium text-gold">
                        <LockKeyhole className="size-3" aria-hidden /> {ct("gs.radar_cho_mo")}
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {dinh.map((d) => (
                          <button key={d.ma} type="button"
                            aria-pressed={d.ma === trucChon}
                            onClick={() => { setTrucChon(d.ma); ghi("chart_interacted", { mo_dun: "tuvi", kind: "radar_chon_truc", cung: d.ma }); }}
                            className={cn(
                              "vung-cham rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors",
                              d.ma === trucChon ? "border-gold/60 bg-gold/15 text-gold" : "border-line/70 text-fg-faint hover:text-fg",
                            )}>
                            {d.nhan}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <svg viewBox="0 0 300 174" className="mt-1 block h-auto max-h-44 w-full" role="img"
                    aria-label={ct("gs.radar_aria")}>
                    {[0.42, 0.65, 0.9].map((tl) => (
                      <polygon key={tl} points={daGiac(tl)} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                    ))}
                    {SAU_TRUC.map((_, idx) => {
                      const [ex, ey] = diem(R, idx);
                      return <line key={idx} x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(255,255,255,0.08)" />;
                    })}
                    <polygon points={polyUser} fill="rgba(89, 207, 163, 0.18)" stroke="rgb(111 211 160)" strokeWidth="2" />
                    {dinh.map((d, idx) => {
                      const khoaTruc = dangKhoa && d.ma !== "menh";
                      const laChon = d.ma === trucChon;
                      const anchor = idx === 0 || idx === 3 ? "middle" : idx < 3 ? "start" : "end";
                      return (
                        <g key={d.ma} className="cursor-pointer"
                          onClick={() => {
                            setTrucChon(d.ma);
                            ghi("chart_interacted", { mo_dun: "tuvi", kind: "radar_chon_truc", cung: d.ma });
                          }}>
                          {laChon && <circle cx={d.x} cy={d.y} r={8} fill="none" stroke="rgb(233 196 106)" strokeWidth="1.5" />}
                          <circle cx={d.x} cy={d.y} r={4.6} fill={MAU_MUC[d.muc]} stroke="#0e1220" strokeWidth="1.4" />
                          <text x={d.lx} y={d.ly + 3} textAnchor={anchor} fontSize="10"
                            fill={laChon ? "rgb(233 196 106)" : khoaTruc ? "rgba(233,196,106,0.85)" : "rgba(235,232,224,0.9)"}
                            fontWeight={laChon ? "700" : "600"}>
                            {d.nhan}{khoaTruc ? " 🔒" : ""}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Thanh chi tiết trục đối xứng quang học với Biểu đồ 1 */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs">
                  <span className="min-w-0 flex-1 line-clamp-2 text-fg-muted">
                    <b className="text-gold">{dangTruc.nhan}</b>
                    {dangTruc.o?.nhan_muc ? ` (${dangTruc.o.nhan_muc})` : ""}
                    {" · "}{saoTruc}
                    {dangTruc.o?.la_gi[0] ? ` — ${dangTruc.o.la_gi[0]}` : ""}
                  </span>
                  {dangTruc.o?.chuong && !laNguoiThan && (
                    <button type="button"
                      onClick={() => moChuongHoacKhoa(dangTruc.o!.chuong)}
                      className="vung-cham shrink-0 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      {ct("gs.doc_chuong_truc")}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      ) : null}

      {/* Thanh chuyển đổi Nạp Sao cá nhân hoá theo mảng cần chủ động trên lá số */}
      {dangKhoa && (
        <div className="flex flex-col gap-3 rounded-xl border border-gold/40 bg-gold/[0.07] p-3.5 sm:flex-row sm:items-center sm:justify-between"
          data-testid="guong-soi-cta-sao">
          <p className="text-xs leading-relaxed text-fg-muted sm:text-sm">
            {ct("gs.cta_ca_nhan", { mang: ct(`gs.truc.${trucCanChuDong}`), so: String(cuaLg.soKhoa) })}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => { ghi("sao_cta_clicked", { tu: "guong_soi_dau", mo_dun: "tuvi" }); cuaLg.mo(); }}
              className="nut-sang" data-testid="guong-soi-mo-khoa">
              <Sparkles aria-hidden /> {ct("gs.mo_tron_13")}
            </Button>
            <Button asChild variant="outline" size="sm" className="min-h-9 border-gold/35 text-xs text-gold hover:border-gold hover:bg-gold/10"
              onClick={() => ghi("sao_cta_clicked", { tu: "guong_soi_hoi_vien", mo_dun: "tuvi" })}>
              <Link href="/hoi-vien"><Crown className="size-3.5" aria-hidden /> {ct("gs.hoi_vien_nam")}</Link>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
