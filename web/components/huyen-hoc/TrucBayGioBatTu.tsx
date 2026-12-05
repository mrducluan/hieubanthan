"use client";
// Khối chuyên môn Bát tự đầu trang /bat-tu (đặt ngay dưới lời mở đầu Nhật chủ):
//  1) 4 thẻ Trục "Bây Giờ" (Nhật chủ & Sức tự thân · Đại vận đang chạy · Lưu niên năm xem · Cách cục Tử Bình)
//  2) Đối sánh song song 2 pháp Dụng thần (Phù ức vs Điều hậu — 0 chọn thay, 0 màu đỏ) + kiểm tra hành năm đang xem
//  3) Biểu đồ SVG 12 Lưu nguyệt Thập thần của năm xem (`ln.luu_nguyet`) + Quan hệ Hợp–Xung với tứ trụ gốc (`ln.quan_he`)
// Chỉ VẼ dữ liệu đã tải sẵn từ /api/battu/la-so và /api/battu/luu-nien — 0 request tăng thêm.
import { useState } from "react";
import { ChevronLeft, ChevronRight, Compass, Crown, Flame, Sparkles, TrendingUp } from "lucide-react";
import { useChuBatTu } from "@/components/huyen-hoc/chu-bat-tu";
import { MAU_HANH } from "@/components/huyen-hoc/HanhVector";
import Link from "@/components/khung/Lien";
import { useTen } from "@/components/khung/TenHien";
import { Button } from "@/components/ui/button";
import type { LaSoBatTu, LuuNienBatTu } from "@/lib/battu-kieu";
import { useCuaLuanGiai } from "@/lib/cta-sao";
import { ghi } from "@/lib/do-luong";
import { cn } from "@/lib/utils";

const mauHanh = (h?: string) => (h && MAU_HANH[h]?.mau) || "rgb(214 211 230)";

export function TrucBayGioBatTu({
  ls,
  ln,
  namXem,
  setNamXem,
  onMoChiTiet,
}: {
  ls: LaSoBatTu;
  ln: LuuNienBatTu | null;
  namXem: number;
  setNamXem: (fn: (n: number) => number) => void;
  onMoChiTiet: () => void;
}) {
  const { c: cb, en } = useChuBatTu();
  const ten = useTen();
  const cuaLg = useCuaLuanGiai();
  const [thangChon, setThangChon] = useState<number>(0);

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

  const dsThang = ln?.luu_nguyet ?? [];
  const thangHien = dsThang[Math.min(thangChon, Math.max(0, dsThang.length - 1))];

  return (
    <section aria-label={en ? "BaZi active timing and dual useful elements" : "Trục vận Bát tự đang chạy và Dụng thần song song"}
      className="glass space-y-4 rounded-2xl border border-gold/25 p-4 sm:p-6" data-testid="truc-bay-gio-battu">
      {/* 4 Thẻ Trục "Bây Giờ" Bát Tự */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-gold/30 bg-gold/[0.06] p-3">
          <span className="truncate text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {en ? "Day Master" : "Nhật chủ & Sức tự thân"}
          </span>
          <span className="mt-1 truncate font-serif text-base font-semibold text-gold sm:text-lg">
            {ten("can", ls.nhat_chu.can)} · {ten("hanh", ls.nhat_chu.ngu_hanh)}
          </span>
          <span className="mt-0.5 truncate text-xs text-fg-faint">
            {ten("than_vuong", ls.than.ket_luan)} ({Math.round(ls.than.ti_le * 100)}%)
          </span>
        </div>

        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-[rgb(126_172_255)]/35 bg-[rgb(126_172_255)]/[0.07] p-3">
          <span className="truncate text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {en ? "10-year luck" : "Đại vận đang chạy"}
          </span>
          <span className="mt-1 truncate font-serif text-base font-semibold text-[rgb(126_172_255)] sm:text-lg">
            {dvHienTai ? `${ten("can", dvHienTai.can)} ${ten("chi", dvHienTai.chi)}` : (en ? "Pre-luck" : "Trước khởi vận")}
          </span>
          <span className="mt-0.5 truncate text-xs text-fg-faint tabular-nums">
            {dvHienTai
              ? `${dvHienTai.tu_nam}–${dvHienTai.den_nam}${dvThapThan ? ` · ${ten("thap_than", dvThapThan)}` : ""}`
              : (en ? "Childhood" : "Giai đoạn tiểu vận")}
          </span>
        </div>

        <div className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-jade/30 bg-jade/[0.06] p-3">
          <div className="flex min-w-0 items-center justify-between gap-1">
            <span className="truncate text-[11px] font-medium uppercase tracking-wider text-fg-muted">
              {en ? "Annual" : "Lưu niên"}
            </span>
            <div className="inline-flex shrink-0 items-center gap-0.5">
              <button type="button" onClick={() => setNamXem((n) => Math.max(1900, n - 1))}
                aria-label={en ? "Step back one year" : "Lùi một chu kỳ"}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronLeft className="size-3.5" aria-hidden />
              </button>
              <span className="px-0.5 text-xs font-semibold tabular-nums text-fg">{namXem}</span>
              <button type="button" onClick={() => setNamXem((n) => Math.min(2100, n + 1))}
                aria-label={en ? "Step forward one year" : "Tiến một chu kỳ"}
                className="vung-cham grid size-6 place-items-center rounded-full text-fg-muted hover:bg-surface-2 hover:text-fg">
                <ChevronRight className="size-3.5" aria-hidden />
              </button>
            </div>
          </div>
          <span className="mt-0.5 truncate font-serif text-base font-semibold text-jade sm:text-lg">
            {ln ? `${ten("can", ln.can)} ${ten("chi", ln.chi)}` : String(namXem)}
          </span>
          <span className="mt-0.5 truncate text-xs text-fg-faint">
            {ln ? `${ten("thap_than", ln.thap_than)} · ${ten("nap_am", ln.nap_am.ten)}` : "…"}
          </span>
        </div>

        <button type="button" onClick={() => { ghi("chart_interacted", { mo_dun: "battu", kind: "kpi_mo_tu_tru" }); onMoChiTiet(); }}
          className="flex min-h-16 min-w-0 flex-col justify-between rounded-xl border border-line/80 bg-surface/60 p-3 text-left transition-colors hover:border-gold/60">
          <span className="truncate text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {en ? "Structure" : "Định cách Tử Bình"}
          </span>
          <span className="mt-1 truncate font-serif text-base font-semibold text-fg sm:text-lg">
            {ccTb ? ten("cach_cuc_bt", ccTb.ten) : (ls.dung_than.cach_cuc ? ten("cach_cuc_bt", ls.dung_than.cach_cuc.ten) : `${ls.tru.length} ${en ? "pillars" : "trụ"}`)}
          </span>
          <span className="mt-0.5 truncate text-xs text-gold">
            {ls.ngu_hanh.thieu.length
              ? `${en ? "Lacks:" : "Khuyết:"} ${ls.ngu_hanh.thieu.map((h) => ten("hanh", h)).join(", ")}`
              : (en ? "Full table ↓" : "Mở bảng tứ trụ ↓")}
          </span>
        </button>
      </div>

      {/* 2 Khối Chuyên Môn Bát Tự Song Song */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Khối 1: Đối sánh Song Song 2 Pháp Dụng Thần (Phù ức vs Điều hậu) */}
        <div className="min-w-0 rounded-2xl border border-line/70 bg-bg/45 p-4 space-y-3" data-testid="battu-dung-than-kep">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Flame className="size-4 text-gold" aria-hidden />
              <h3 className="text-sm font-semibold text-fg">
                {en ? "Dual Useful-Element Lens (Parallel)" : "Hai pháp Dụng thần song song (Không chọn thay)"}
              </h3>
            </div>
            <span className="text-[11px] text-fg-faint">
              {en ? "Strength vs Climate" : "Phù ức · Điều hậu"}
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-line/70 bg-surface/45 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-fg">{cb("dt.phu_uc")}</span>
                {namHopPhuUc && (
                  <span className="rounded-full border border-jade/40 bg-jade/15 px-2 py-0.5 text-[10px] font-medium text-jade">
                    {en ? `${namXem} match` : `Hợp ${namXem}`}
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
              <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">{ls.dung_than.phu_uc.giai_thich}</p>
            </div>

            <div className="rounded-xl border border-line/70 bg-surface/45 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-fg">{cb("dt.dieu_hau")}</span>
                {namHopDieuHau && (
                  <span className="rounded-full border border-gold/40 bg-gold/15 px-2 py-0.5 text-[10px] font-medium text-gold">
                    {en ? `${namXem} match` : `Hợp ${namXem}`}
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
              <p className="line-clamp-3 text-xs leading-relaxed text-fg-muted">{ls.dung_than.dieu_hau.giai_thich}</p>
            </div>
          </div>

          {ln && ln.quan_he.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs text-fg-muted">
              <span className="font-medium text-fg">{en ? `${namXem} interactions:` : `Tương tác ${namXem}:`}</span>
              {ln.quan_he.slice(0, 3).map((q, idx) => (
                <span key={idx} className="rounded-full border border-line/80 bg-bg/50 px-2.5 py-0.5 text-[11px]">
                  <b className="text-gold">{ten("quan_he", q.loai)}</b> · {q.mo_ta.split(": ")[0]}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Khối 2: Biểu đồ Sóng 12 Lưu Nguyệt Thập Thần Năm Xem */}
        <div className="min-w-0 rounded-2xl border border-line/70 bg-bg/45 p-4 space-y-2.5" data-testid="bieu-do-luu-nguyet-battu">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="size-4 text-jade" aria-hidden />
              <h3 className="text-sm font-semibold text-fg">
                {en ? `12 Monthly Stems & Ten Gods (${namXem})` : `Nhịp 12 lưu nguyệt & Dụng thần (${namXem})`}
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-fg-faint">
              <span className="size-2 rounded-full bg-[rgb(111_211_160)]" aria-hidden />
              {en ? "Carries needed element" : "Tháng mang hành cần bù"}
            </span>
          </div>

          {dsThang.length > 0 ? (() => {
            const W = 440, H = 122, padX = 18;
            const bw = (W - padX * 2) / dsThang.length;
            return (
              <>
                <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img"
                  aria-label={en ? `12 monthly BaZi pillars for ${namXem}` : `Biểu đồ 12 tháng lưu nguyệt Bát tự năm ${namXem}`}>
                  {[28, 62, 96].map((y) => (
                    <line key={y} x1={padX} y1={y} x2={W - padX} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
                  ))}
                  {dsThang.map((t, idx) => {
                    const hc = hanhCan(t.can);
                    const hz = hanhChi(t.chi);
                    const diemHop = (hc && tapDungChung.has(hc) ? 1 : 0) + (hz && tapDungChung.has(hz) ? 1 : 0);
                    const barH = diemHop === 2 ? 74 : diemHop === 1 ? 52 : 30;
                    const x = padX + idx * bw + bw / 2;
                    const yTop = 102 - barH;
                    const active = idx === thangChon;
                    const fill = diemHop >= 1 ? "rgb(111 211 160)" : "rgb(150 148 186)";
                    return (
                      <g key={t.thang} className="cursor-pointer"
                        onClick={() => {
                          setThangChon(idx);
                          ghi("chart_interacted", { mo_dun: "battu", kind: "bieu_do_thang_battu" });
                        }}>
                        <rect x={x - bw * 0.34} y={14} width={bw * 0.68} height={92} fill="transparent" />
                        <rect x={x - bw * 0.28} y={yTop} width={bw * 0.56} height={barH} rx={5}
                          fill={fill} fillOpacity={active ? 0.92 : diemHop >= 1 ? 0.68 : 0.34}
                          stroke={active ? "rgb(233 196 106)" : "none"} strokeWidth={active ? 1.6 : 0} />
                        {diemHop === 2 && (
                          <text x={x} y={yTop - 4} textAnchor="middle" fontSize="9" fill="rgb(233 196 106)">✦</text>
                        )}
                        <text x={x} y={116} textAnchor="middle" fontSize="9.5"
                          fill={active ? "rgb(233 196 106)" : "rgba(210,214,228,0.68)"} fontWeight={active ? 700 : 500}>
                          {en ? `M${t.thang}` : `T${t.thang}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {thangHien && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs">
                    <span className="text-fg-muted">
                      <b className="text-gold">{en ? `Month ${thangHien.thang}` : `Tháng ${thangHien.thang}`}</b>
                      {" · "}
                      <b style={{ color: mauHanh(hanhCan(thangHien.can)) }}>{ten("can", thangHien.can)}</b>{" "}
                      <b style={{ color: mauHanh(hanhChi(thangHien.chi)) }}>{ten("chi", thangHien.chi)}</b>
                      {" · "}{ten("thap_than", thangHien.thap_than)}
                    </span>
                    <a href="#ban-do-bat-tu" className="inline-flex items-center gap-1 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      <Compass className="size-3.5" aria-hidden />
                      {en ? "5-Element Wheel ↓" : "Bánh xe 5 hành ↓"}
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

      {/* Cổng Mở Khoá Sớm & Hội Viên Năm trên trang Bát Tự */}
      {dangKhoa && (
        <div className="flex flex-col gap-3 rounded-xl border border-gold/40 bg-gold/[0.07] p-3.5 sm:flex-row sm:items-center sm:justify-between"
          data-testid="battu-cta-sao">
          <div className="text-xs leading-relaxed text-fg-muted sm:text-sm">
            <b className="text-fg">Đọc miễn phí Chương 1 ngay bên dưới</b> · Mở trọn {cuaLg.soKhoa} chương Bát tự chuyên sâu &amp; la bàn nghề nghiệp theo hành cần bù.
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button size="sm" onClick={() => { ghi("sao_cta_clicked", { tu: "truc_dau_battu", mo_dun: "battu" }); cuaLg.mo(); }}
              className="nut-sang" data-testid="battu-mo-khoa-dau">
              <Sparkles aria-hidden /> Mở trọn 13 chương
            </Button>
            <Button asChild variant="outline" size="sm" className="min-h-9 border-gold/35 text-xs text-gold hover:border-gold hover:bg-gold/10"
              onClick={() => ghi("sao_cta_clicked", { tu: "truc_dau_hoi_vien", mo_dun: "battu" })}>
              <Link href="/hoi-vien"><Crown className="size-3.5" aria-hidden /> Hội viên Năm</Link>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
