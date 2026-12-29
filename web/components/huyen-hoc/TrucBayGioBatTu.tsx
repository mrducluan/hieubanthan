"use client";
// Khối chuyên môn Bát tự đầu trang /bat-tu (đặt ngay dưới lời mở đầu Nhật chủ):
//  1) Dải Tứ trụ gốc 4 cột (Năm · Tháng · Nhật chủ ★ · Giờ) tô màu Ngũ hành — nhận diện ngay 8 chữ của mình
//  2) 4 thẻ Trục "Bây Giờ" (Nhật chủ & Sức tự thân · Đại vận đang chạy · Lưu niên năm xem · Định cách Tử Bình)
//  3) Đối sánh song song 2 pháp Dụng thần (Phù ức vs Điều hậu — 0 chọn thay, 0 màu đỏ) + độ khớp năm đang xem
//  4) Biểu đồ SVG 12 Lưu nguyệt Thập thần của năm xem (`ln.luu_nguyet`) + Quan hệ Hợp–Xung với tứ trụ gốc (`ln.quan_he`)
// Chỉ VẼ dữ liệu đã tải sẵn từ /api/battu/la-so và /api/battu/luu-nien — 0 request tăng thêm, 100% từ điển lib/chu/bat-tu.ts.
import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Compass, Flame, TrendingUp } from "lucide-react";
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { useChuBatTu } from "@/components/huyen-hoc/chu-bat-tu";
import { MAU_HANH } from "@/components/huyen-hoc/HanhVector";
import { MoiMoKhoaGuong } from "@/components/huyen-hoc/MoiMoKhoaGuong";
import { useTen } from "@/components/khung/TenHien";
import type { LaSoBatTu, LuuNienBatTu } from "@/lib/battu-kieu";
import { useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import { truEn } from "@/lib/con-giap-en";
import { cn } from "@/lib/utils";

const mauHanh = (h?: string) => (h && MAU_HANH[h]?.mau) || "var(--hanh-kim, rgb(var(--fg)))";
const hoaDau = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

export function TrucBayGioBatTu({
  ls,
  ln,
  namXem,
  setNamXem,
  mucNam,
  onMoChiTiet,
  phuChu, dao = false, gioTam = false,
}: {
  /** RS-BA2 — như `BangTuTru`: chữ Hán cạnh Hangul, xếp giờ → năm (bản Hàn). */ phuChu?: Record<string, string>; dao?: boolean;
  /** Không biết giờ sinh: trụ giờ lập tạm theo 12:00, phải ghi rõ để không đọc thành trụ thật. */ gioTam?: boolean;
  /** Mức của năm đang xem do engine chấm (bản đồ lá số — một nguồn với chương Mười năm tới); không có thì không hiện. */
  mucNam?: { muc?: string; nhan_muc?: string } | null;
  ls: LaSoBatTu;
  ln: LuuNienBatTu | null;
  namXem: number;
  setNamXem: (fn: (n: number) => number) => void;
  onMoChiTiet: () => void;
}) {
  const { c: cb, en, anh, tru } = useChuBatTu();
  const ten = useTen();
  const cuaLg = useCuaLuanGiai();
  const [thangChon, setThangChon] = useState<number>(0);
  const [moSau, setMoSau] = useState(false);

  const m = ls.mo_rong;
  const hanhCan = (can?: string) => (can ? m?.bang_hanh.can[can] : undefined);
  const hanhChi = (chi?: string) => (chi ? m?.bang_hanh.chi[chi] : undefined);

  const dvIdx = ls.dai_van.ds.findIndex((v) => namXem >= v.tu_nam && namXem <= v.den_nam);
  const dvHienTai = ln?.dai_van ?? (dvIdx >= 0 ? ls.dai_van.ds[dvIdx] : null);
  const dvThapThan = ln?.dai_van?.thap_than ?? (dvIdx >= 0 ? m?.dai_van_thap_than[dvIdx] : undefined);

  const tapPhuUc = new Set(ls.dung_than.phu_uc.hanh);
  const tapDieuHau = new Set(ls.dung_than.dieu_hau.hanh);
  const tapDungChung = new Set([...ls.dung_than.phu_uc.hanh, ...ls.dung_than.dieu_hau.hanh]);

  const hanhNamCan = hanhCan(ln?.can);
  const hanhNamChi = hanhChi(ln?.chi);
  const namHopPhuUc = Boolean((hanhNamCan && tapPhuUc.has(hanhNamCan)) || (hanhNamChi && tapPhuUc.has(hanhNamChi)));
  const namHopDieuHau = Boolean((hanhNamCan && tapDieuHau.has(hanhNamCan)) || (hanhNamChi && tapDieuHau.has(hanhNamChi)));

  const ccTb = m?.cach_cuc_tbct;
  const dangKhoa = !en && cuaLg?.moDun === "battu" && (cuaLg.soKhoa ?? 0) > 0;
  const hanhCanBu = (ls.ngu_hanh.thieu.length ? ls.ngu_hanh.thieu : Array.from(tapDungChung))
    .map((h) => ten("hanh", h))
    .join(", ") || ten("hanh", ls.nhat_chu.ngu_hanh);

  const dsThang = ln?.luu_nguyet ?? [];
  const thangHien = dsThang[Math.min(thangChon, Math.max(0, dsThang.length - 1))];

  return (
    <section aria-label={cb("gs.aria")}
      className="glass space-y-4 rounded-2xl border border-gold/25 p-4 sm:p-6" data-testid="truc-bay-gio-battu">
      {/* Dải Tứ trụ gốc tóm tắt 4 cột (Năm · Tháng · Nhật chủ ★ · Giờ) */}
      <div className="space-y-2" data-testid="battu-tu-tru-tom" data-che-noi>
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow text-gold">{cb("gs.tu_tru_tom")}</p>
          <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "battu", kind: "tu_tru_tom_mo_chi_tiet" }); onMoChiTiet(); }}
            className="vung-cham text-xs font-medium text-fg-muted underline underline-offset-4 hover:text-gold">
            {cb("gs.mo_bang")}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(dao ? [3, 2, 1, 0] : [0, 1, 2, 3]).map((idx) => {
            const t = ls.tru[idx]!, laNhatChu = idx === 2, tam = gioTam && idx === 3;
            const ttCan = ls.thap_than_can[idx];
            const nap = m?.nap_am[idx];
            return (
              <div key={idx}
                className={cn(
                  "min-w-0 rounded-2xl border px-2.5 py-2.5 text-center shadow-sm",
                  laNhatChu ? "border-gold/55 bg-gold/[0.10]" : "border-line/75 bg-surface/80", tam && "border-dashed",
                )}>
                <p className="text-[10px] font-semibold uppercase leading-tight tracking-wider text-fg-muted">
                  {tru(idx, "tru")}{laNhatChu ? " ★" : ""}
                </p>
                <p className="mt-1 font-serif text-lg font-semibold leading-snug sm:text-xl">
                  <span style={{ color: mauHanh(hanhCan(t.can)) }}>{ten("can", t.can)}{phuChu?.[t.can] && <ChuHan>{phuChu[t.can]!}</ChuHan>}</span>{" "}
                  <span style={{ color: mauHanh(hanhChi(t.chi)) }}>{ten("chi", t.chi)}{phuChu?.[t.chi] && <ChuHan>{phuChu[t.chi]!}</ChuHan>}</span>
                </p>
                {anh && truEn(t.can, t.chi) && <p className="text-xs font-medium leading-snug text-fg-muted" data-testid="tru-en">{truEn(t.can, t.chi)}</p>}
                <p className="mt-0.5 text-[11px] leading-snug text-fg-faint">
                  {tam ? cb("gs.gio_tam") : laNhatChu ? cb("gs.ban_than") : (ttCan ? ten("thap_than", ttCan) : "")}
                  {nap && !tam ? ` · ${ten("nap_am", nap.ten)}` : ""}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Thẻ Trục "Bây Giờ" Bát Tự */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-gold/30 bg-gold/[0.06] p-3">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {cb("gs.kpi_nhat_chu")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug text-gold sm:text-lg">
            {ten("can", ls.nhat_chu.can)} · {ten("hanh", ls.nhat_chu.ngu_hanh)}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {hoaDau(ten("than_vuong", ls.than.ket_luan))} ({Math.round(ls.than.ti_le * 100)}%)
          </span>
        </div>

        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-2xl border border-moon/35 bg-moon/[0.08] p-3">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {cb("gs.kpi_dai_van")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug text-moon sm:text-lg">
            {dvHienTai ? `${ten("can", dvHienTai.can)} ${ten("chi", dvHienTai.chi)}${anh ? ` · ${truEn(dvHienTai.can, dvHienTai.chi)}` : ""}` : cb("gs.truoc_khoi_van")}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint tabular-nums">
            {dvHienTai
              ? `${dvHienTai.tu_nam}–${dvHienTai.den_nam}${dvThapThan ? ` · ${ten("thap_than", dvThapThan)}` : ""}`
              : cb("gs.tieu_van")}
          </span>
        </div>

        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-jade/30 bg-jade/[0.06] p-3">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
            <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
              {cb("gs.kpi_luu_nien")}
            </span>
            <div className="inline-flex shrink-0 items-center gap-0.5">
              <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "battu", kind: "truc_dau_nam_doi" }); setNamXem((n) => Math.max(1900, n - 1)); }}
                aria-label={cb("gs.lui_nam")}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronLeft className="size-3.5" aria-hidden />
              </button>
              <span className="px-0.5 text-xs font-semibold tabular-nums text-fg">{namXem}</span>
              <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "battu", kind: "truc_dau_nam_doi" }); setNamXem((n) => Math.min(2100, n + 1)); }}
                aria-label={cb("gs.tien_nam")}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronRight className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
          <span className="mt-0.5 font-serif text-base font-semibold leading-snug text-jade sm:text-lg">
            {ln ? `${ten("can", ln.can)} ${ten("chi", ln.chi)}${anh ? ` · ${truEn(ln.can, ln.chi)}` : ""}` : String(namXem)}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-fg-faint">
            {ln ? `${ten("thap_than", ln.thap_than)} · ${ten("nap_am", ln.nap_am.ten)}` : "…"}
          </span>
          {mucNam?.muc && mucNam.nhan_muc && <span className="chip-muc mt-1 self-start whitespace-nowrap rounded-full px-2 py-0.5 text-[0.7rem] font-semibold" data-muc={mucNam.muc} data-testid="battu-muc-nam">{mucNam.nhan_muc}</span>}
        </div>

        <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "battu", kind: "kpi_mo_tu_tru" }); onMoChiTiet(); }}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-line/80 bg-surface/60 p-3 text-left transition-colors hover:border-gold/60">
          <span className="text-[11px] font-medium uppercase leading-tight tracking-wider text-fg-muted">
            {cb("gs.kpi_cach_cuc")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold leading-snug text-fg sm:text-lg">
            {ccTb ? ten("cach_cuc_bt", ccTb.ten) : (ls.dung_than.cach_cuc ? ten("cach_cuc_bt", ls.dung_than.cach_cuc.ten) : cb("gs.so_tru", { so: String(ls.tru.length) }))}
          </span>
          <span className="mt-0.5 text-xs leading-snug text-gold">
            {ls.ngu_hanh.thieu.length
              ? cb("gs.khuyet", { ds: ls.ngu_hanh.thieu.map((h) => ten("hanh", h)).join(", ") })
              : cb("gs.mo_bang")}
          </span>
        </button>
      </div>

      {/* Điện thoại: hai khối chuyên môn (dụng thần hai cách, 12 tháng) gập sau một nút — người mới đọc lời thường trước. */}
      <button type="button" aria-expanded={moSau} onClick={() => { setMoSau((v) => !v); ghi("chart_interacted", { mo_dun: "battu", kind: "truc_chuyen_sau", mo: moSau ? 0 : 1 }); }}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-line/70 px-3.5 text-left text-sm text-fg-muted sm:hidden" data-testid="battu-chuyen-sau-nut">
        {cb(moSau ? "gs.chuyen_sau_dong" : "gs.chuyen_sau_mo")}
        <ChevronDown className={cn("size-4 shrink-0 transition-transform", moSau && "rotate-180")} aria-hidden />
      </button>
      {/* 2 Khối Chuyên Môn Bát Tự Song Song */}
      <div className={cn("grid gap-4 lg:grid-cols-2", !moSau && "max-sm:hidden")}>
        {/* Khối 1: Đối sánh Song Song 2 Pháp Dụng Thần */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-line/75 bg-surface/80 p-4 space-y-3 shadow-sm" data-testid="battu-dung-than-kep">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Flame className="size-4 text-gold" aria-hidden />
                <h3 className="text-sm font-semibold text-fg">{cb("gs.dt_tieu_de")}</h3>
              </div>
              <span className="text-[11px] text-fg-faint">{cb("gs.dt_phu")}</span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-line/70 bg-surface/45 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-fg">{cb("dt.phu_uc")}</span>
                  {namHopPhuUc && (
                    <span className="rounded-full border border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] px-2 py-0.5 text-[10px] font-semibold text-[rgb(var(--tot-chu))]">
                      {cb("gs.hop_nam", { nam: String(namXem) })}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ls.dung_than.phu_uc.hanh.length ? ls.dung_than.phu_uc.hanh.map((h) => (
                    <span key={h} className="rounded-full border px-2.5 py-0.5 font-serif text-sm font-semibold"
                      style={{ color: mauHanh(h), borderColor: mauHanh(h) }}>
                      {ten("hanh", h)}
                    </span>
                  )) : <span className="text-xs text-fg-faint">{cb("dt.khong_bu")}</span>}
                </div>
                <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">{hoaDau(ls.dung_than.phu_uc.giai_thich)}</p>
              </div>

              <div className="rounded-xl border border-line/70 bg-surface/45 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-fg">{cb("dt.dieu_hau")}</span>
                  {namHopDieuHau && (
                    <span className="rounded-full border border-[rgb(var(--tot)/0.6)] bg-[rgb(var(--tot)/0.1)] px-2 py-0.5 text-[10px] font-semibold text-[rgb(var(--tot-chu))]">
                      {cb("gs.hop_nam", { nam: String(namXem) })}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ls.dung_than.dieu_hau.hanh.length ? ls.dung_than.dieu_hau.hanh.map((h) => (
                    <span key={h} className="rounded-full border px-2.5 py-0.5 font-serif text-sm font-semibold"
                      style={{ color: mauHanh(h), borderColor: mauHanh(h) }}>
                      {ten("hanh", h)}
                    </span>
                  )) : <span className="text-xs text-fg-faint">{cb("dt.khong_bu")}</span>}
                </div>
                <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">{hoaDau(ls.dung_than.dieu_hau.giai_thich)}</p>
              </div>
            </div>
          </div>

          {ln && ln.quan_he.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs text-fg-muted">
              <span className="font-medium text-fg">{cb("gs.tuong_tac", { nam: String(namXem) })}</span>
              {ln.quan_he.slice(0, 3).map((q, idx) => (
                <span key={idx} className="rounded-full border border-line/80 bg-bg/50 px-2.5 py-0.5 text-[11px]">
                  <b className="text-gold">{hoaDau(ten("quan_he", q.loai))}</b> · {q.mo_ta.split(": ")[0]}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Khối 2: Biểu đồ Sóng 12 Lưu Nguyệt Thập Thần Năm Xem */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-line/75 bg-surface/80 p-4 space-y-2.5 shadow-sm" data-testid="bieu-do-luu-nguyet-battu">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="size-4 text-jade" aria-hidden />
              <h3 className="text-sm font-semibold text-fg">{cb("gs.ln_tieu_de", { nam: String(namXem) })}</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-fg-faint">
              <span className="size-2 rounded-full bg-jade" aria-hidden />
              {cb("gs.ln_chu_thich")}
            </span>
          </div>

          {dsThang.length > 0 ? (() => {
            const W = 440, H = 124, padX = 18;
            const bw = (W - padX * 2) / dsThang.length;
            return (
              <>
                <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img"
                  aria-label={cb("gs.ln_aria", { nam: String(namXem) })}>
                  <defs>
                    <linearGradient id="bt-bar-jade" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(var(--jade))" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="rgb(var(--jade))" stopOpacity="0.45" />
                    </linearGradient>
                  </defs>
                  {[28, 62, 96].map((y) => (
                    <line key={y} x1={padX} y1={y} x2={W - padX} y2={y} stroke="var(--chart-grid)" strokeDasharray="3 4" />
                  ))}
                  {dsThang.map((t, idx) => {
                    const hc = hanhCan(t.can);
                    const hz = hanhChi(t.chi);
                    const diemHop = (hc && tapDungChung.has(hc) ? 1 : 0) + (hz && tapDungChung.has(hz) ? 1 : 0);
                    const barH = diemHop === 2 ? 74 : diemHop === 1 ? 52 : 30;
                    const x = padX + idx * bw + bw / 2;
                    const yTop = 102 - barH;
                    const active = idx === thangChon;
                    const fill = diemHop >= 1 ? "url(#bt-bar-jade)" : "rgb(var(--moon))";
                    return (
                      <g key={t.thang} className="cursor-pointer"
                        onClick={() => {
                          setThangChon(idx);
                          ghi("chart_interacted", { mo_dun: "battu", kind: "bieu_do_thang_battu" });
                        }}>
                        <rect x={x - bw * 0.34} y={14} width={bw * 0.68} height={92} fill="transparent" />
                        <rect x={x - bw * 0.28} y={yTop} width={bw * 0.56} height={barH} rx={6}
                          fill={fill} fillOpacity={active ? 1 : diemHop >= 1 ? 0.78 : 0.36}
                          stroke={active ? "rgb(var(--gold))" : "none"} strokeWidth={active ? 1.8 : 0} />
                        {diemHop === 2 && (
                          <text x={x} y={yTop - 4} textAnchor="middle" fontSize="9.5" fill="rgb(var(--gold-chu))">✦</text>
                        )}
                        <text x={x} y={117} textAnchor="middle" fontSize="9.5"
                          fill={active ? "rgb(var(--gold))" : "var(--chart-label)"} fontWeight={active ? 700 : 500} opacity={active ? 1 : 0.75}>
                          {cb("gs.thang_tat", { so: String(t.thang) })}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <p className="text-xs leading-relaxed text-fg-faint" data-testid="battu-ln-ghi-chu">{cb("gs.ln_ghi_chu")}</p>
                {thangHien && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs">
                    <span className="text-fg-muted">
                      <b className="text-gold">{cb("gs.thang_day", { so: String(thangHien.thang) })}</b>
                      {" · "}
                      <b style={{ color: mauHanh(hanhCan(thangHien.can)) }}>{ten("can", thangHien.can)}</b>{" "}
                      <b style={{ color: mauHanh(hanhChi(thangHien.chi)) }}>{ten("chi", thangHien.chi)}</b>
                      {" · "}{ten("thap_than", thangHien.thap_than)}
                    </span>
                    <a href="#ban-do-bat-tu" className="vung-cham inline-flex min-h-6 items-center gap-1 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      <Compass className="size-3.5" aria-hidden />
                      {cb("gs.banh_xe_5_hanh")}
                    </a>
                  </div>
                )}
              </>
            );
          })() : (
            <div className="h-28 animate-pulse rounded-xl bg-surface/40" aria-busy="true" />
          )}
        </div>
      </div>

      {/* Lời mời mở khoá — số chương, giá, câu hỏi lấy từ chính báo cáo (một nguồn với bài luận). */}
      {dangKhoa && (
        <MoiMoKhoaGuong moDun="battu" tu="truc_dau_battu" testid="battu-cta-sao" loi={cb("gs.cta_khuyet", { hanh: hanhCanBu })} />
      )}
    </section>
  );
}
