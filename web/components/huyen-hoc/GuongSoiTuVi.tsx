"use client";
// Gương soi Bản mệnh, Trục "Bây Giờ" & 2 Biểu đồ Trực quan đầu trang /tu-vi:
//  1) Đường cong Vận khí 12 Tháng Âm Lịch — vẽ thuần SVG từ `lnm.thang` (`xu_huong.ket` do engine tính, 0 số tự bịa).
//  2) Bản đồ Radar 6 Mảng Đời Sống — vẽ thuần SVG từ `bd.o` (/api/tuvi/ban-do: `muc` & `chuong` do engine tính),
//     hiển thị ổ khoá trên các mảng thuộc chương đang khoá để kết nối tự nhiên sang Cổng Mở Khoá 69 Sao & Hội Viên Năm.
import { useState } from "react";
import { ArrowDown, Compass, Crown, LockKeyhole, Sparkles, TrendingUp } from "lucide-react";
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
  "thuận hơn": 28,
  "cân bằng": 68,
  "nhiều thử thách hơn": 108,
};

const SAU_TRUC: { ma: MaCung; nhanVi: string; nhanEn: string }[] = [
  { ma: "menh", nhanVi: "Bản mệnh", nhanEn: "Self" },
  { ma: "quan_loc", nhanVi: "Sự nghiệp", nhanEn: "Career" },
  { ma: "tai_bach", nhanVi: "Tiền bạc", nhanEn: "Wealth" },
  { ma: "phu_the", nhanVi: "Tình cảm", nhanEn: "Love" },
  { ma: "dien_trach", nhanVi: "Nhà cửa", nhanEn: "Assets" },
  { ma: "phuc_duc", nhanVi: "Tinh thần", nhanEn: "Inner peace" },
];

const BAN_KINH_MUC: Record<MucCung, number> = {
  thuan: 0.92,
  can_bang: 0.66,
  can_chu_dong: 0.44,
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
  laNguoiThan,
  onChonCung,
  onChonThang,
}: {
  ls: LaSoOutputT;
  vh: VanHanOutputT | null | undefined;
  lnm: LuuNguyetOutputT | null | undefined;
  bd: BD | null | undefined;
  namXem: number;
  laNguoiThan: boolean;
  onChonCung: (chi: string) => void;
  onChonThang: (chiSo: number) => void;
}) {
  const { c: ct, ten, en } = useChuTuVi();
  const cuaLg = useCuaLuanGiai();
  const homNay = homNayVN();
  const thangHienTaiIdx = lnm?.thang.findIndex((t) => t.tu <= homNay && homNay <= t.den) ?? -1;
  const [thangXemIdx, setThangXemIdx] = useState<number | null>(null);

  const cungMenh = ls.cung.find((c) => c.la_menh) ?? ls.cung[0];
  const saoMenh = cungMenh?.chinh_tinh.length
    ? cungMenh.chinh_tinh.map((s) => ten("sao", s.ten)).join(" · ")
    : (en ? "No main star (borrows opposite palace)" : "Vô chính diệu (mượn chính tinh cung đối)");

  // Đại hạn đang chạy theo năm xem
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
    <section aria-label={en ? "Personal chart mirror and current timing" : "Gương soi bản mệnh và vận đang chạy"}
      className="glass space-y-4 rounded-2xl border border-gold/30 p-4 sm:p-6" data-testid="guong-soi-tuvi">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="eyebrow text-gold">
            {en ? "Core Mirror & Active Timing" : "Gương soi bản mệnh & Trục vận đang chạy"}
          </p>
          <h2 className="font-serif text-xl leading-snug text-fg sm:text-2xl">
            {en
              ? `Life Palace: ${saoMenh} · ${ten("cuc", ls.ngu_hanh_cuc)}`
              : `Mệnh ${saoMenh}${ls.menh_nap_am ? ` · ${ten("nap_am", ls.menh_nap_am.ten)}` : ""} (${ten("cuc", ls.ngu_hanh_cuc)})`}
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

      {/* Độ hiếm tổ hợp sao Mệnh — khơi gợi nhận diện bản thân ngay đầu trang */}
      <CungSaoMenh d={ls.cung_sao_menh} />

      {/* 4 Thẻ Trục "Bây Giờ" */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4" data-testid="truc-bay-gio-tuvi">
        <button type="button"
          onClick={() => { if (cungDh) { ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_dai_han" }); onChonCung(cungDh.chi); } }}
          className="flex min-h-16 flex-col justify-between rounded-xl border border-[rgb(126_172_255)]/35 bg-[rgb(126_172_255)]/[0.07] p-3 text-left transition-colors hover:border-[rgb(126_172_255)]/70">
          <span className="text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {dhHienTai?.dong_han ? (en ? "Child period" : "Đồng hạn") : (en ? "Active 10-year period" : "Đại hạn đang chạy")}
          </span>
          <span className="mt-1 font-serif text-base font-semibold tabular-nums text-[rgb(126_172_255)] sm:text-lg">
            {dhHienTai
              ? `${dhHienTai.tu_tuoi}–${dhHienTai.den_tuoi}${en ? "" : " tuổi"}`
              : cungDh ? `${cungDh.dai_han.tu_tuoi}–${cungDh.dai_han.den_tuoi}${en ? "" : " tuổi"}` : "—"}
          </span>
          <span className="mt-0.5 truncate text-xs text-fg-faint">
            {cungDh ? `${ten("cung", cungDh.ten)}${cungDh.dai_han.tu_nam ? ` · ${cungDh.dai_han.tu_nam}–${cungDh.dai_han.den_nam ?? cungDh.dai_han.tu_nam + 9}` : ""}` : ""}
          </span>
        </button>

        <div className="flex min-h-16 flex-col justify-between rounded-xl border border-gold/30 bg-gold/[0.06] p-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {en ? `Year ${namXem}` : `Lưu niên ${namXem}`}
          </span>
          <span className="mt-1 font-serif text-base font-semibold text-gold sm:text-lg">
            {vh && vh.nam_xem === namXem ? vh.can_chi_nam_xem : String(namXem)}
          </span>
          <span className="mt-0.5 truncate text-xs text-fg-faint">
            {vh && vh.nam_xem === namXem
              ? `${en ? "Focus:" : "Cung năm:"} ${ten("cung", vh.luu_nien.cung_goc)}`
              : (en ? "Loading annual layer…" : "Đang tải lưu niên…")}
          </span>
        </div>

        <button type="button"
          onClick={() => {
            ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_luu_nguyet" });
            document.getElementById("luu-nguyet-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className="flex min-h-16 flex-col justify-between rounded-xl border border-jade/30 bg-jade/[0.06] p-3 text-left transition-colors hover:border-jade/65">
          <span className="text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {en ? "12 lunar months" : "Nhịp 12 tháng âm"}
          </span>
          <span className="mt-1 font-serif text-base font-semibold tabular-nums text-jade sm:text-lg">
            {lnm ? (en ? `${soThuan} favourable` : `${soThuan} tháng thuận`) : "—"}
          </span>
          <span className="mt-0.5 truncate text-xs text-fg-faint">
            {lnm
              ? (en ? `${soCanBang} steady · ${soThuThach} careful` : `${soCanBang} cân bằng · ${soThuThach} cần kỹ`)
              : (en ? "Calculating months…" : "Đang tính lưu nguyệt…")}
          </span>
        </button>

        <a href="#luan-giai"
          onClick={() => ghi("chart_interacted", { mo_dun: "tuvi", kind: "kpi_mo_khoa" })}
          className="flex min-h-16 flex-col justify-between rounded-xl border border-line/80 bg-surface/60 p-3 text-left transition-colors hover:border-gold/60">
          <span className="text-[11px] font-medium uppercase tracking-wider text-fg-muted">
            {en ? "Life reading" : "Luận giải 13 chương"}
          </span>
          <span className="mt-1 font-serif text-base font-semibold text-fg sm:text-lg">
            {dangKhoa
              ? (en ? `${cuaLg.tongChuong - cuaLg.soKhoa}/${cuaLg.tongChuong} open` : `Mở 1/${cuaLg.tongChuong} chương`)
              : (en ? "Read below ↓" : "Đọc ngay bên dưới ↓")}
          </span>
          <span className="mt-0.5 truncate text-xs text-gold">
            {dangKhoa ? "Chạm xem lời mời mở trọn bộ →" : (en ? "Plain-language chapters" : "Lời đời thường, dễ ứng dụng")}
          </span>
        </a>
      </div>

      {/* 2 Biểu đồ Trực quan song song (SVG thuần từ dữ liệu Engine, 0 thư viện ngoài) */}
      {(lnm?.thang.length || bd?.o?.length) ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Biểu đồ 1: Đường cong Nhịp 12 Tháng Âm Lịch */}
          {lnm && lnm.thang.length > 0 && (() => {
            const W = 440, H = 138, padX = 24;
            const n = lnm.thang.length;
            const step = n > 1 ? (W - padX * 2) / (n - 1) : 0;
            const pts: [number, number][] = lnm.thang.map((t, k) => [
              padX + k * step,
              Y_KET[t.xu_huong.ket] ?? 68,
            ]);
            const pathLine = duongMuotSvg(pts);
            const pathArea = `${pathLine} L ${pts[pts.length - 1]![0].toFixed(1)} 122 L ${pts[0]![0].toFixed(1)} 122 Z`;
            return (
              <div className="rounded-2xl border border-line/70 bg-bg/45 p-4" data-testid="bieu-do-nhip-12-thang">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="size-4 text-gold" aria-hidden />
                    <h3 className="text-sm font-semibold text-fg">
                      {en ? `12-Month Rhythm (${lnm.can_chi_nam})` : `Đường cong vận khí 12 tháng (${lnm.can_chi_nam})`}
                    </h3>
                  </div>
                  <span className="flex items-center gap-2 text-[11px] text-fg-faint">
                    <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-[rgb(111_211_160)]" aria-hidden />{en ? "Favourable" : "Thuận"}</span>
                    <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-[rgb(150_148_186)]" aria-hidden />{en ? "Steady" : "Bình"}</span>
                    <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-[#d9973a]" aria-hidden />{en ? "Careful" : "Cần kỹ"}</span>
                  </span>
                </div>

                <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 block h-auto w-full" role="img"
                  aria-label={en ? `12-month rhythm chart for ${lnm.can_chi_nam}` : `Biểu đồ nhịp 12 tháng âm lịch năm ${lnm.can_chi_nam}`}>
                  <defs>
                    <linearGradient id="tv-rhythm-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(233 196 106)" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="rgb(233 196 106)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {[28, 68, 108].map((y) => (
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
                          <circle cx={x} cy={y} r={8.5} fill="none" stroke={laChon ? "rgb(233 196 106)" : "rgb(126 172 255)"} strokeWidth="1.6" />
                        )}
                        <circle cx={x} cy={y} r={4.6} fill={mau} stroke="#0e1220" strokeWidth="1.4" />
                        <text x={x} y={132} textAnchor="middle" fontSize="9.5"
                          fill={laChon ? "rgb(233 196 106)" : "rgba(210,214,228,0.68)"} fontWeight={laChon ? 700 : 500}>
                          {en ? `M${item.thang}` : `T${item.thang}`}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {thangDangChon && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-surface/50 px-3 py-2 text-xs">
                    <span className="min-w-0 flex-1 text-fg-muted">
                      <b className="text-gold">{en ? `Month ${thangDangChon.thang}` : `Tháng ${thangDangChon.thang} ÂL`}</b>
                      {" · "}{ten("cung", thangDangChon.cung_goc)} — {thangDangChon.chu_de}
                    </span>
                    <button type="button"
                      onClick={() => onChonThang(idxChon)}
                      className="vung-cham shrink-0 font-medium text-gold underline underline-offset-4 hover:text-fg">
                      {en ? "Details ↓" : "Chi tiết tháng ↓"}
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Biểu đồ 2: Radar 6 Mảng Đời Sống (từ Engine /api/tuvi/ban-do) */}
          {bd && bd.o.length === 12 && (() => {
            const oTheoMa = Object.fromEntries(bd.o.map((x) => [x.ma, x])) as Record<MaCung, BD["o"][number]>;
            const cx = 150, cy = 104, R = 68;
            const goc = (idx: number) => ((idx * 60 - 90) * Math.PI) / 180;
            const diem = (r: number, idx: number): [number, number] => [
              cx + r * Math.cos(goc(idx)),
              cy + r * Math.sin(goc(idx)),
            ];
            const daGiac = (tyLe: number) =>
              SAU_TRUC.map((_, idx) => diem(R * tyLe, idx).map((v) => v.toFixed(1)).join(",")).join(" ");
            const dinh = SAU_TRUC.map((tr, idx) => {
              const o = oTheoMa[tr.ma];
              const muc: MucCung = o?.muc ?? "can_bang";
              const [x, y] = diem(R * BAN_KINH_MUC[muc], idx);
              const [lx, ly] = diem(R + 22, idx);
              return { ...tr, o, muc, x, y, lx, ly };
            });
            const polyUser = dinh.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(" ");

            return (
              <div className="rounded-2xl border border-line/70 bg-bg/45 p-4" data-testid="bieu-do-radar-6-mang">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Compass className="size-4 text-jade" aria-hidden />
                    <h3 className="text-sm font-semibold text-fg">
                      {en ? "6-Area Life Balance Map" : "Bản đồ cân bằng 6 mảng đời sống"}
                    </h3>
                  </div>
                  {dangKhoa && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/10 px-2 py-0.5 text-[11px] font-medium text-gold">
                      <LockKeyhole className="size-3" aria-hidden /> 5 mảng chuyên sâu chờ mở
                    </span>
                  )}
                </div>

                <svg viewBox="0 0 300 208" className="mt-1 block h-auto max-h-52 w-full" role="img"
                  aria-label={en ? "6-area life balance radar from your chart" : "Biểu đồ radar 6 mảng đời sống từ lá số"}>
                  {[0.44, 0.66, 0.92].map((tl) => (
                    <polygon key={tl} points={daGiac(tl)} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                  ))}
                  {SAU_TRUC.map((_, idx) => {
                    const [ex, ey] = diem(R, idx);
                    return <line key={idx} x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(255,255,255,0.08)" />;
                  })}
                  <polygon points={polyUser} fill="rgba(89, 207, 163, 0.18)" stroke="rgb(111 211 160)" strokeWidth="2" />
                  {dinh.map((d, idx) => {
                    const khoaTruc = dangKhoa && d.ma !== "menh";
                    const anchor = idx === 0 || idx === 3 ? "middle" : idx < 3 ? "start" : "end";
                    return (
                      <g key={d.ma} className="cursor-pointer"
                        onClick={() => { if (d.o?.chuong) moChuongHoacKhoa(d.o.chuong); }}>
                        <circle cx={d.x} cy={d.y} r={4.8} fill={MAU_MUC[d.muc]} stroke="#0e1220" strokeWidth="1.4" />
                        <text x={d.lx} y={d.ly + 3} textAnchor={anchor} fontSize="10"
                          fill={khoaTruc ? "rgb(233 196 106)" : "rgba(235,232,224,0.92)"} fontWeight="600">
                          {en ? d.nhanEn : d.nhanVi}{khoaTruc ? " 🔒" : ""}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <p className="mt-1 text-center text-[11px] text-fg-faint">
                  {en
                    ? "Tap any life axis to jump to its reading chapter below."
                    : "Chạm một mảng đời sống trên biểu đồ để mở chương luận giải tương ứng bên dưới."}
                </p>
              </div>
            );
          })()}
        </div>
      ) : null}

      {/* Thanh chuyển đổi Nạp Sao & Hội Viên Năm ngay dưới biểu đồ (chỉ hiện khi báo cáo đang khoá trên bản Việt) */}
      {dangKhoa && (
        <div className="flex flex-col gap-3 rounded-xl border border-gold/40 bg-gold/[0.07] p-3.5 sm:flex-row sm:items-center sm:justify-between"
          data-testid="guong-soi-cta-sao">
          <div className="text-xs leading-relaxed text-fg-muted sm:text-sm">
            <b className="text-fg">Đọc miễn phí Chương 1 ngay bên dưới</b> · Mở tiếp {cuaLg.soKhoa} chương chuyên sâu &amp; 27 câu hỏi đời sống chỉ từ gói Lần đầu.
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button size="sm" onClick={() => { ghi("sao_cta_clicked", { tu: "guong_soi_dau", mo_dun: "tuvi" }); cuaLg.mo(); }}
              className="nut-sang" data-testid="guong-soi-mo-khoa">
              <Sparkles aria-hidden /> Mở trọn 13 chương
            </Button>
            <Button asChild variant="outline" size="sm" className="min-h-9 border-gold/35 text-xs text-gold hover:border-gold hover:bg-gold/10"
              onClick={() => ghi("sao_cta_clicked", { tu: "guong_soi_hoi_vien", mo_dun: "tuvi" })}>
              <Link href="/hoi-vien"><Crown className="size-3.5" aria-hidden /> Hội viên Năm</Link>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
