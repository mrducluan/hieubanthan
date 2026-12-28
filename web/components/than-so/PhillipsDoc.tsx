"use client";
// Đợt 2A — Thần số học phái David A. Phillips: 11 Số Chủ Đạo (2–11 & 22/4) + 4 Đỉnh Kim Tự Tháp Animated SVG.
// Dữ liệu 100% từ engine `/api/thanso/phillips`, hiển thị đầy đủ mặt tích cực, mặt tiêu cực cần chú ý & trích dẫn sách gốc.
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Briefcase, Check, Copy, Sparkles } from "lucide-react";
import { BaoLoi } from "@/components/khung/BaoLoi";
import { KhungTai, TieuDeMuc } from "@/components/khung/TieuDe";
import { Button } from "@/components/ui/button";
import { D } from "@/components/khung/cau";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";
import { ghi } from "@/lib/do-luong";
import { hoTenList, type HoSo } from "@/lib/hoso";
import { cn } from "@/lib/utils";

// TK-2: sách còn bản quyền — engine chỉ trả nơi dẫn (trang) + cờ tóm ý, không có nguyên văn.
interface SachGhi { trang: string; tom_y?: boolean }
interface NghiaSCD {
  ten: string; tu_khoa: string[]; cot_loi: string; diem_manh: string; can_chu_y: string;
  nghe_phu_hop?: string; tu_soi: string; sach_ghi?: SachGhi;
}
interface DinhKTT {
  dinh: number; so: number; tuoi: number; nam: number; tu_tuoi: number; den_tuoi: number | null;
  cong_thuc: string; trang_thai: "da_qua" | "dang_trong" | "sap_toi" | null;
  nghia: { chu_de: string; y_nghia: string; can_chu_y?: string; goi_y: string; sach_ghi?: SachGhi };
}
interface BaiPhillips {
  phai: "phillips"; ten_phai: string; gioi_thieu: string; ho_ten: string; ngay_sinh: string;
  sach_goc?: { ten: string; tac_gia: string; nxb: string };
  so_chu_dao: { so: number; ma: string; nhan: string; goc: number; tong_goc: number; dang_day_du: string; cach_tinh: string; nghia: NghiaSCD };
  kim_tu_thap: { chan_de: { thang: number; ngay: number; nam: number }; dinh: DinhKTT[]; tuoi_hien_tai: number | null; tuoi_tron?: number | null };
  doi_chieu_pitago: { so_pitago: number; so_phillips: string; lech: boolean; ly_do: string | null };
  luu_y: string;
}

const TRANG_THAI: Record<string, { nhan: string; en: () => string; mau: string }> = {
  da_qua: { nhan: "Đã qua", en: () => D("Past"), mau: "border-line text-fg-faint bg-surface/60" },
  dang_trong: { nhan: "Đang ở chặng này", en: () => D("Current pinnacle"), mau: "border-[rgb(var(--tot)/0.6)] text-[rgb(var(--tot-chu))] bg-[rgb(var(--tot)/0.1)] font-semibold" },
  sap_toi: { nhan: "Sắp tới", en: () => D("Upcoming"), mau: "border-gold/50 text-gold bg-gold/10 font-medium" },
};

const SAO_NEN = [
  { x: 70, y: 56, r: 1.8, d: "0s", c: "tot" },
  { x: 132, y: 102, r: 1.3, d: "1.4s", c: "gold" },
  { x: 492, y: 60, r: 1.9, d: "0.8s", c: "tot" },
  { x: 432, y: 108, r: 1.3, d: "2.2s", c: "gold" },
  { x: 84, y: 174, r: 1.4, d: "3.1s", c: "gold" },
  { x: 476, y: 178, r: 1.5, d: "1.9s", c: "tot" },
  { x: 202, y: 54, r: 1.3, d: "2.7s", c: "gold" },
  { x: 358, y: 54, r: 1.4, d: "0.5s", c: "tot" },
] as const;

// TS-PHAI-3: hình học sơ đồ — chân đế giãn rộng ra hai mép để cạnh Đỉnh 4 (từ Tháng lên đỉnh rồi xuống Năm) đi NGOÀI các
// vòng Đỉnh 1, 2, 3 (trước cạnh ấy cắt ngang Đỉnh 1 và nhãn tuổi Đỉnh 3). Nhãn tuổi đặt ngay dưới vòng tròn của từng đỉnh
// (Đỉnh 4 đặt bên phải) để không đè lên đường nối. Vòng đỉnh tô nền đặc rồi mới phủ màu chọn, đường nối không lộ qua.
const POS_BASE = { thang: { x: 44, y: 292 }, ngay: { x: 280, y: 292 }, nam: { x: 516, y: 292 } };
const POS_PEAK = [
  { x: 164, y: 214 },
  { x: 396, y: 214 },
  { x: 280, y: 132 },
  { x: 280, y: 36 },
];

/** Tải bài đọc Phillips — dùng chung cho số lớn đầu trang và bài đọc bên dưới (một lượt gọi, hai chỗ cùng một số). */
export function usePhillips(hoSo: HoSo | null | undefined, quyUoc: "tong_het" | "tung_phan", bat: boolean) {
  const { ngonNgu, ma } = useNgonNgu();
  const en = ngonNgu === "en";
  const [kq, setKq] = useState<BaiPhillips | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const khoa = hoSo ? `${hoSo.ho_ten}|${hoSo.ngay}|${hoSo.thang}|${hoSo.nam}|${quyUoc}|${ma}` : "";
  const tai = async () => {
    if (!hoSo) return;
    setLoi(null);
    const errMacDinh = en ? D("Could not load the Phillips numerology reading right now.") : "Chưa tải được bài đọc phái Phillips.";
    try {
      const res = await fetch("/api/thanso/phillips", {
        method: "POST",
        headers: { "content-type": "application/json", ...(en ? { "x-ngon-ngu": ma } : {}) },
        body: JSON.stringify({
          ho_ten: hoTenList(hoSo), ngay: hoSo.ngay, thang: hoSo.thang, nam: hoSo.nam, quy_uoc_duong_doi: quyUoc,
        }),
      });
      const d = (await res.json()) as BaiPhillips & { error?: string };
      if (!res.ok) throw new Error(d.error || errMacDinh);
      setKq(d);
    } catch (e) {
      setLoi(e instanceof Error ? e.message : errMacDinh);
    }
  };
  useEffect(() => { setKq(null); if (bat && hoSo) void tai(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [khoa, bat]);
  return { kq, loi, tai };
}
export type { BaiPhillips };

export function PhillipsDoc({ hoSo, du }: { hoSo: HoSo; du: ReturnType<typeof usePhillips> }) {
  const { ngonNgu } = useNgonNgu();
  const en = ngonNgu === "en", dg = useDuong();
  const { kq, loi, tai } = du;
  const [chonDinh, setChonDinh] = useState<number | null>(null);
  const [daChep, setDaChep] = useState(false);

  if (loi) return <BaoLoi loi={loi} thuLai={tai} />;
  if (!kq) return <KhungTai dong={4} nhan={en ? D("Building your 4 Pyramids…") : "Đang dựng 4 Đỉnh Kim Tự Tháp…"} />;

  const scd = kq.so_chu_dao;
  const ktt = kq.kim_tu_thap;
  const dinhChon = chonDinh ?? ktt.dinh.find((p) => p.trang_thai === "dang_trong")?.dinh ?? 1;
  const dinhDangXem = ktt.dinh.find((p) => p.dinh === dinhChon) ?? ktt.dinh[0]!;
  const glowPos = POS_PEAK[Math.max(0, dinhChon - 1)] ?? POS_PEAK[0]!;
  const kttPaths = [
    `M${POS_BASE.thang.x},${POS_BASE.thang.y} L${POS_PEAK[0]!.x},${POS_PEAK[0]!.y} L${POS_BASE.ngay.x},${POS_BASE.ngay.y}`,
    `M${POS_BASE.ngay.x},${POS_BASE.ngay.y} L${POS_PEAK[1]!.x},${POS_PEAK[1]!.y} L${POS_BASE.nam.x},${POS_BASE.nam.y}`,
    `M${POS_PEAK[0]!.x},${POS_PEAK[0]!.y} L${POS_PEAK[2]!.x},${POS_PEAK[2]!.y} L${POS_PEAK[1]!.x},${POS_PEAK[1]!.y}`,
    `M${POS_BASE.thang.x},${POS_BASE.thang.y} L${POS_PEAK[3]!.x},${POS_PEAK[3]!.y} L${POS_BASE.nam.x},${POS_BASE.nam.y}`,
  ];
  const namSinh = hoSo.nam;
  // TUOI-1: tuổi nói với người đọc = tuổi tròn theo sinh nhật (engine tính); engine cũ chưa có trường → không nói tuổi.
  const tuoiNay = ktt.tuoi_tron ?? null;
  const tacGia = kq.sach_goc ? `${kq.sach_goc.tac_gia} · ${kq.sach_goc.ten}` : "David A. Phillips, Ph.D.";

  const saoChep = async () => {
    const tom = en
      ? [
          D("✨ {0} — Phillips Numerology", kq.ho_ten),
          D("• Ruling Number: {0} ({1})", scd.dang_day_du, scd.nghia.ten),
          D("• 4 Pyramids: {0}", ktt.dinh.map((p) => D("Peak {0}: #{1} (age {2} · {3})", p.dinh, p.so, p.tuoi, p.nam)).join(" | ")),
          D("Read at {0}", `https://hieuban.com${dg("/than-so")}`),
        ].join("\n")
      : [
          `✨ ${kq.ho_ten} — Thần số học phái Phillips`,
          `• Số Chủ Đạo: ${scd.dang_day_du} (${scd.nghia.ten})`,
          `• 4 Đỉnh Kim Tự Tháp: ${ktt.dinh.map((p) => `Đỉnh ${p.dinh}: số ${p.so} (${p.tuoi}t · ${p.nam})`).join(" | ")}`,
          `Xem tại https://hieuban.com/than-so`,
        ].join("\n");
    try {
      await navigator.clipboard.writeText(tom);
      setDaChep(true);
      ghi("chart_interacted", { mo_dun: "thanso", kind: "phillips_chia_se" });
      setTimeout(() => setDaChep(false), 2200);
    } catch { /* bỏ qua */ }
  };

  return (
    <div className="space-y-10" data-testid="phillips-doc">
      {/* 1. Giải mã Số Chủ Đạo Phillips (bổ sung cho Hero Bento phía trên, giữ nguyên từ khoá "Số Chủ Đạo …") */}
      <motion.section
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="glass-read rounded-2xl border border-gold/35 p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="nhan-sao inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold">
                <Sparkles className="size-3.5" aria-hidden /> {en ? D("Ruling Number") : "Số Chủ Đạo"} {scd.nhan}
              </span>
              <span className="eyebrow">{kq.ten_phai}</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl">{scd.nghia.ten}</h2>
            <p className="mt-1 font-mono text-xs text-fg-faint">{scd.cach_tinh}</p>
          </div>
          <Button type="button" size="sm" variant="secondary" onClick={saoChep} data-testid="phillips-copy">
            {daChep ? <><Check className="size-4 text-[rgb(var(--tot-chu))]" aria-hidden /> {en ? D("Summary copied") : "Đã chép tóm tắt"}</> : <><Copy className="size-4" aria-hidden /> {en ? D("Copy share card") : "Chép thẻ chia sẻ"}</>}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {scd.nghia.tu_khoa.map((tk) => (
            <span key={tk} className="rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 text-xs font-medium text-gold">{tk}</span>
          ))}
        </div>

        {kq.doi_chieu_pitago.lech && kq.doi_chieu_pitago.ly_do && (
          <div className="rounded-xl border border-moon/40 bg-moon/[0.07] px-4 py-3 text-sm text-fg" data-testid="phillips-lech-pitago" id="vi-sao-hai-so">
            <b className="text-moon">{en ? D("Why does this differ from Pythagorean?") : "Vì sao khác phái Pitago?"}</b> {kq.doi_chieu_pitago.ly_do}
          </div>
        )}

        <p className="text-base leading-relaxed text-fg">{scd.nghia.cot_loi}</p>

        {/* 2 cột rõ nét: Mặt tích cực vs Mặt tiêu cực cần chú ý */}
        <div className="grid gap-3 md:grid-cols-2 text-sm">
          <div className="the-tot rounded-xl border p-4">
            <p className="eyebrow !text-[rgb(var(--tot-chu))]">{en ? D("Key strengths") : "Mặt tích cực nổi bật"}</p>
            <p className="mt-1.5 leading-relaxed text-fg">{scd.nghia.diem_manh}</p>
          </div>
          <div className="the-chuy rounded-xl border p-4">
            <p className="eyebrow !text-[rgb(var(--chuy-chu))]">{en ? D("Shadow side & watch-outs") : "Mặt tiêu cực & điều nên chú ý"}</p>
            <p className="mt-1.5 leading-relaxed text-fg">{scd.nghia.can_chu_y}</p>
          </div>
        </div>

        {scd.nghia.nghe_phu_hop && (
          <div className="flex items-start gap-2.5 rounded-xl border border-line/70 bg-surface/40 px-4 py-3 text-sm text-fg-muted">
            <Briefcase className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
            <p><b className="text-fg">{en ? D("Career paths that fit your strengths:") : "Hướng nghề hợp sở trường:"}</b> {scd.nghia.nghe_phu_hop}</p>
          </div>
        )}

        {scd.nghia.sach_ghi && (
          <p className="flex items-center gap-1.5 text-xs text-fg-faint">
            <BookOpen className="size-3.5" aria-hidden /> {en ? D("Summarized from {0}, {1}", tacGia, scd.nghia.sach_ghi.trang) : `Tóm ý theo ${tacGia}, ${scd.nghia.sach_ghi.trang}`}
          </p>
        )}

        <p className="rounded-xl border border-line/70 bg-bg/50 px-4 py-3 text-sm italic text-fg-muted">
          {en ? D("Reflect:") : "Tự soi:"} “{scd.nghia.tu_soi}”
        </p>
      </motion.section>

      {/* 2. Sơ đồ SVG 4 Đỉnh Kim Tự Tháp Animated */}
      <section aria-labelledby="ktt-tieu-de" className="space-y-5">
        <TieuDeMuc
          id="ktt-tieu-de"
          nho={en ? D("4 Pyramids · 9-Year Cycles") : "4 Đỉnh Kim Tự Tháp · Chu kỳ 9 năm"}
          lon={en ? D("Your four maturity milestones") : "Bốn cột mốc trưởng thành của bạn"}
          mo_ta={en
            ? D("Tap each peak on the Pyramid diagram to explore its main opportunity, watch-outs, and source reference.")
            : "Bấm vào từng đỉnh trên Kim Tự Tháp để xem cơ hội nổi bật, điểm tiêu cực cần chú ý và nguyên văn sách gốc."}
        />

        <div className="ktt-san glass rounded-2xl border border-jade/30 p-4 sm:p-6">
          <svg viewBox="0 0 560 330" className="mx-auto w-full max-w-2xl select-none" role="img" aria-label={en ? D("Phillips Numerology 4 Pyramids diagram") : "Sơ đồ 4 Đỉnh Kim Tự Tháp Thần số học phái Phillips"}>
            <defs>
              <linearGradient id="kttGold" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgb(var(--tot))" stopOpacity="0.85" />
                <stop offset="55%" stopColor="rgb(var(--jade))" stopOpacity="0.78" />
                <stop offset="100%" stopColor="rgb(var(--gold))" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="kttActive" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgb(var(--cta-from))" />
                <stop offset="100%" stopColor="rgb(var(--cta-to))" />
              </linearGradient>
              <radialGradient id="kttGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgb(var(--tot))" stopOpacity="0.34" />
                <stop offset="55%" stopColor="rgb(var(--tot))" stopOpacity="0.1" />
                <stop offset="100%" stopColor="rgb(var(--tot))" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="kttHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgb(var(--gold))" stopOpacity="0.12" />
                <stop offset="100%" stopColor="rgb(var(--gold))" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Nền vũ trụ hình học thiêng: vòng đồng tâm xoay chậm + sao nhỏ nhấp nháy + quầng ngọc sau đỉnh chọn */}
            <g aria-hidden>
              <circle cx="280" cy="175" r="146" fill="url(#kttHalo)" />
              <g className="svg-tam quay-cham">
                <circle cx="280" cy="175" r="144" fill="none" stroke="rgb(var(--jade) / 0.18)" strokeWidth="0.8" strokeDasharray="2 7" />
                <circle cx="280" cy="31" r="2" fill="rgb(var(--gold) / 0.45)" />
                <circle cx="424" cy="175" r="2" fill="rgb(var(--tot) / 0.45)" />
                <circle cx="280" cy="319" r="2" fill="rgb(var(--gold) / 0.45)" />
                <circle cx="136" cy="175" r="2" fill="rgb(var(--tot) / 0.45)" />
              </g>
              <g className="svg-tam quay-nguoc">
                <circle cx="280" cy="175" r="98" fill="none" stroke="rgb(var(--gold) / 0.2)" strokeWidth="0.7" strokeDasharray="1 5" />
              </g>
              {SAO_NEN.map((s, i) => (
                <circle key={i} cx={s.x} cy={s.y} r={s.r}
                  fill={s.c === "tot" ? "rgb(var(--tot) / 0.58)" : "rgb(var(--gold) / 0.55)"}
                  className="svg-tam tho-trang" style={{ animationDelay: s.d }} />
              ))}
              <circle cx={glowPos.x} cy={glowPos.y} r="64" fill="url(#kttGlow)" className="svg-tam tho-trang" />
            </g>

            {/* Dải ánh sáng năng lượng chảy lên các cạnh Kim Tự Tháp — đặt TRƯỚC 4 cạnh chính để path cuối cùng luôn là cạnh Đỉnh 4 (TS-PHAI-3). */}
            <g aria-hidden>
              {kttPaths.map((dPath, idx) => (
                <path key={`dc-${idx}`} d={dPath} pathLength={1} fill="none"
                  stroke={idx === 3 ? "rgb(var(--gold))" : "rgb(var(--tot))"}
                  strokeWidth={2.4} strokeLinecap="round" className="dong-chay"
                  style={{ animationDelay: `${idx * 1.4}s` }} />
              ))}
            </g>

            {kttPaths.map((dPath, idx) => (
              <motion.path
                key={idx} d={dPath} fill="none" stroke="url(#kttGold)"
                strokeWidth={idx === 3 ? 1.5 : 2.1} strokeDasharray={idx === 3 ? "5 4" : undefined}
                initial={{ pathLength: 0, opacity: 0.2 }} animate={{ pathLength: 1, opacity: 0.88 }}
                transition={{ duration: 0.7, delay: idx * 0.12 }}
              />
            ))}

            {[
              { label: en ? D("Month") : "Tháng", val: ktt.chan_de.thang, pos: POS_BASE.thang },
              { label: en ? D("Day") : "Ngày", val: ktt.chan_de.ngay, pos: POS_BASE.ngay },
              { label: en ? D("Year") : "Năm", val: ktt.chan_de.nam, pos: POS_BASE.nam },
            ].map((b) => (
              <g key={b.label} transform={`translate(${b.pos.x},${b.pos.y})`}>
                <circle r="19" fill="rgb(var(--surface))" stroke="rgb(var(--jade) / 0.5)" strokeWidth="1.5" />
                <text y="1" textAnchor="middle" dominantBaseline="central" className="fill-fg font-serif text-base font-semibold">{b.val}</text>
                <text y="32" textAnchor="middle" className="fill-fg-muted text-[11px] font-medium">{b.label}</text>
              </g>
            ))}

            {ktt.dinh.map((p, idx) => {
              const pos = POS_PEAK[idx]!;
              const sel = dinhChon === p.dinh;
              const active = p.trang_thai === "dang_trong";
              const sap = p.trang_thai === "sap_toi";
              const fillNut = sel ? "url(#kttActive)" : active ? "rgb(var(--tot) / 0.18)" : sap ? "rgb(var(--gold) / 0.14)" : "rgb(var(--surface))";
              const strokeNut = sel || active ? "rgb(var(--tot))" : sap ? "rgb(var(--gold))" : "rgb(var(--jade) / 0.52)";
              const mauSo = sel ? "rgb(var(--cta-fg))" : active ? "rgb(var(--tot-chu))" : sap ? "rgb(var(--gold))" : "rgb(var(--fg-muted))";
              const mauDinh = sel ? "rgb(var(--cta-fg))" : active ? "rgb(var(--tot-chu))" : "rgb(var(--fg-muted))";
              const mauTuoi = sel || active ? "rgb(var(--tot-chu))" : sap ? "rgb(var(--gold))" : "rgb(var(--fg-muted))";
              return (
                <g key={p.dinh} transform={`translate(${pos.x},${pos.y})`}
                  onClick={() => { setChonDinh(p.dinh); ghi("chart_interacted", { mo_dun: "thanso", kind: "phillips_chon_dinh" }); }}
                  className="cursor-pointer" role="button" tabIndex={0} aria-label={en ? D("Peak {0}: number {1}, age {2}", p.dinh, p.so, p.tuoi) : `Đỉnh ${p.dinh}: số ${p.so}, tuổi ${p.tuoi}`}>
                  {(active || sel) && (
                    <motion.circle r="31" fill="none" stroke="rgb(var(--tot))" strokeWidth="2" style={{ transformBox: "fill-box", transformOrigin: "center" }}
                      animate={{ scale: [1, 1.18, 1], opacity: [0.85, 0.22, 0.85] }}
                      transition={{ duration: 2.2, repeat: Infinity }} />
                  )}
                  <circle r="24" fill="rgb(var(--surface))" />
                  <circle r="24" fill={fillNut} stroke={strokeNut} strokeWidth={sel ? 3 : 2} />
                  <text y="-2" textAnchor="middle" dominantBaseline="central" fill={mauSo} className="font-serif text-xl font-bold">{p.so}</text>
                  <text y="14" textAnchor="middle" fill={mauDinh} fillOpacity={sel ? 0.92 : 1} className="text-[9px] font-semibold">{en ? D("Peak {0}", p.dinh) : `Đỉnh ${p.dinh}`}</text>
                  <text x={idx === 3 ? 36 : 0} y={idx === 3 ? 4 : 42}
                    textAnchor={idx === 3 ? "start" : "middle"} fill={mauTuoi} className="text-[11px] font-semibold">
                    {en ? D("age {0} ({1})", p.tuoi, p.nam) : `${p.tuoi}t (${p.nam})`}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-4 grid grid-cols-4 gap-2">
            {ktt.dinh.map((p) => {
              const sel = dinhChon === p.dinh;
              const active = p.trang_thai === "dang_trong";
              const sap = p.trang_thai === "sap_toi";
              return (
                <button key={p.dinh} type="button" onClick={() => setChonDinh(p.dinh)} aria-pressed={sel}
                  className={cn("rounded-xl border p-2 text-center text-xs transition",
                    sel ? "btn-primary-v2 border-transparent font-semibold"
                      : active ? "the-tot font-semibold text-[rgb(var(--tot-chu))]"
                        : sap ? "border-gold/45 bg-gold/10 font-medium text-gold hover:border-gold"
                          : "border-line/70 bg-surface/60 text-fg-muted hover:border-jade/50")}>
                  <span className={cn("block font-serif text-lg leading-tight", sel ? "" : active ? "text-[rgb(var(--tot-chu))]" : sap ? "text-gold" : "text-fg")}>{p.so}</span>
                  <span>{en ? D("Peak {0} · age {1}", p.dinh, p.tuoi) : `Đỉnh ${p.dinh} · ${p.tuoi}t`}</span>
                </button>
              );
            })}
          </div>

          <motion.article
            key={dinhDangXem.dinh}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}
            className={cn("mt-5 rounded-xl border p-4 sm:p-5 space-y-3",
              dinhDangXem.trang_thai === "dang_trong" ? "the-tot"
                : dinhDangXem.trang_thai === "sap_toi" ? "border-gold/45 bg-gold/10"
                  : "border-line/80 bg-surface/75")}
            data-testid="phillips-chi-tiet-dinh"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className={cn("eyebrow",
                  dinhDangXem.trang_thai === "dang_trong" ? "!text-[rgb(var(--tot-chu))]"
                    : dinhDangXem.trang_thai === "sap_toi" ? "!text-gold" : "")}>
                  {en
                    ? (dinhDangXem.den_tuoi === null
                        ? D("Peak {0} · Number {1} · from age {2} onward, peaking at age {3} ({4})", dinhDangXem.dinh, dinhDangXem.so, dinhDangXem.tu_tuoi, dinhDangXem.tuoi, dinhDangXem.nam)
                        : D("Peak {0} · Number {1} · ages {2}–{3} ({4}–{5})", dinhDangXem.dinh, dinhDangXem.so, dinhDangXem.tu_tuoi, dinhDangXem.tuoi, namSinh + dinhDangXem.tu_tuoi, dinhDangXem.nam))
                    : `Đỉnh ${dinhDangXem.dinh} · Số ${dinhDangXem.so} · ${dinhDangXem.den_tuoi === null
                        ? `từ ${dinhDangXem.tu_tuoi} tuổi trở đi, đỉnh ở tuổi ${dinhDangXem.tuoi} (năm ${dinhDangXem.nam})`
                        : `từ ${dinhDangXem.tu_tuoi} đến ${dinhDangXem.tuoi} tuổi (${namSinh + dinhDangXem.tu_tuoi}–${dinhDangXem.nam})`}`}
                </p>
                <h3 className="mt-0.5 text-lg font-medium text-fg">{dinhDangXem.nghia.chu_de}</h3>
              </div>
              {dinhDangXem.trang_thai && TRANG_THAI[dinhDangXem.trang_thai] && (
                <span className={cn("rounded-full border px-2.5 py-0.5 text-xs", TRANG_THAI[dinhDangXem.trang_thai]!.mau)}>
                  {en ? TRANG_THAI[dinhDangXem.trang_thai]!.en() : TRANG_THAI[dinhDangXem.trang_thai]!.nhan}
                  {dinhDangXem.trang_thai === "dang_trong" && tuoiNay !== null && (en ? D(" · you are {0}", tuoiNay) : ` · bạn đang ${tuoiNay} tuổi`)}
                </span>
              )}
            </div>
            <p className="text-xs font-mono text-fg-faint">{en ? D("Formula:") : "Cách tính:"} {dinhDangXem.cong_thuc}</p>
            <p className="text-sm leading-relaxed text-fg">{dinhDangXem.nghia.y_nghia}</p>
            {dinhDangXem.nghia.can_chu_y && (
              <p className="the-chuy rounded-lg border px-3.5 py-2.5 text-sm text-fg">
                {dinhDangXem.nghia.can_chu_y}
              </p>
            )}
            <p className="the-tot rounded-lg border px-3.5 py-2.5 text-sm text-fg">
              <b className="text-[rgb(var(--tot-chu))]">{en ? D("Action step:") : "Gợi ý hành động:"}</b> {dinhDangXem.nghia.goi_y}
            </p>
            {dinhDangXem.nghia.sach_ghi && (
              <p className="text-xs text-fg-faint">{en ? D("Summarized from the book, {0}", dinhDangXem.nghia.sach_ghi.trang) : `Tóm ý theo sách gốc, ${dinhDangXem.nghia.sach_ghi.trang}`}</p>
            )}
          </motion.article>
        </div>
      </section>

      <p className="text-xs text-fg-faint">{kq.luu_y}</p>
    </div>
  );
}
