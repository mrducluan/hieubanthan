"use client";
// Vòng bản đồ sao 12 cung (CT-UI2): vòng đơn (gốc / bản đồ chung) và vòng đôi (gốc × bầu trời ngày xem / hai người).
// Chỉ VẼ số engine trả (kinh độ, nhà, góc chiếu) — không tính. Cung tô theo nguyên tố, ký hiệu cung là nét SVG (không
// emoji), hành tinh to, có số độ và dấu nghịch hành. Chuyển động (motion): vòng vẽ dần, cung hiện lần lượt, hành tinh bay
// từ Cung Mọc về đúng chỗ, dây góc chiếu kéo dần, quầng sáng hành tinh đang chọn — tắt hẳn khi máy bật giảm chuyển động.
// Bảng màu không đỏ.
import { D } from "@/components/khung/cau";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { KyHieuCung, MAU_NGUYEN_TO, NGUYEN_TO_CUNG, kyChu } from "./KyHieuCung";

export interface HanhTinhBieuDo {
  ma: string;
  ten: string;
  ky_hieu: string;
  kinh_do: number;
  do_cung: number;
  cung_ten: string;
  nghich_hanh: boolean;
}

export interface GocChieuBieuDo {
  diem_1: string;
  diem_2: string;
  loai: string;
  tinh_chat: "thuan_nhip" | "co_xat_truong_thanh" | "hoi_tu";
}

export interface GocChieuCheoBieuDo {
  diem_ngoai: string;
  diem_trong: string;
  tinh_chat: "thuan_nhip" | "co_xat_truong_thanh" | "hoi_tu";
}

export const CUNG_12: { ma: string; tenVi: string; tenEn: string }[] = [
  { ma: "bach_duong", tenVi: "Bạch Dương", get tenEn() { return D("Aries"); } },
  { ma: "kim_nguu", tenVi: "Kim Ngưu", get tenEn() { return D("Taurus"); } },
  { ma: "song_tu", tenVi: "Song Tử", get tenEn() { return D("Gemini"); } },
  { ma: "cu_giai", tenVi: "Cự Giải", get tenEn() { return D("Cancer"); } },
  { ma: "su_tu", tenVi: "Sư Tử", get tenEn() { return D("Leo"); } },
  { ma: "xu_nu", tenVi: "Xử Nữ", get tenEn() { return D("Virgo"); } },
  { ma: "thien_binh", tenVi: "Thiên Bình", get tenEn() { return D("Libra"); } },
  { ma: "bo_cap", tenVi: "Bọ Cạp", get tenEn() { return D("Scorpio"); } },
  { ma: "nhan_ma", tenVi: "Nhân Mã", get tenEn() { return D("Sagittarius"); } },
  { ma: "ma_ket", tenVi: "Ma Kết", get tenEn() { return D("Capricorn"); } },
  { ma: "bao_binh", tenVi: "Bảo Bình", get tenEn() { return D("Aquarius"); } },
  { ma: "song_ngu", tenVi: "Song Ngư", get tenEn() { return D("Pisces"); } },
];

export const MAU_GOC: Record<GocChieuBieuDo["tinh_chat"], string> = {
  thuan_nhip: "rgb(var(--jade))",
  co_xat_truong_thanh: "rgb(var(--chuy))",
  hoi_tu: "rgb(var(--moon))",
};

// Quy ước chiêm tinh chuẩn: Điểm Mọc đặt ở hướng 9 giờ (180° SVG), hoàng đạo chạy ngược chiều kim đồng hồ.
export function doiGocSvg(kinhDo: number, gocAsc: number): number {
  const lech = ((kinhDo - gocAsc) % 360 + 360) % 360;
  return (180 - lech + 360) % 360;
}

export function toaDo(cx: number, cy: number, r: number, gocDeg: number): { x: number; y: number } {
  const rad = (gocDeg * Math.PI) / 180;
  return { x: Number((cx + r * Math.cos(rad)).toFixed(2)), y: Number((cy + r * Math.sin(rad)).toFixed(2)) };
}

const chuanGoc = (deg: number) => ((deg % 360) + 360) % 360;

/** Hình quạt vành khăn (từ góc a1 tới a2 SVG, ngược chiều kim đồng hồ trên màn hình = góc giảm). */
export function quatVanh(cx: number, cy: number, rTrong: number, rNgoai: number, a1: number, a2: number): string {
  const p1 = toaDo(cx, cy, rNgoai, a1), p2 = toaDo(cx, cy, rNgoai, a2);
  const p3 = toaDo(cx, cy, rTrong, a2), p4 = toaDo(cx, cy, rTrong, a1);
  return `M${p1.x} ${p1.y}A${rNgoai} ${rNgoai} 0 0 0 ${p2.x} ${p2.y}L${p3.x} ${p3.y}A${rTrong} ${rTrong} 0 0 1 ${p4.x} ${p4.y}Z`;
}

/** Tách góc hiển thị theo lực đẩy vòng tròn (kể cả ranh giới 359° ↔ 0°), mỗi hành tinh giữ vạch dẫn về đúng độ thật. */
function tachGocChumSao(ds: { ma: string; kinh_do: number }[], minDeg: number): Map<string, number> {
  if (ds.length === 0) return new Map();
  const goc = ds.map((p) => ({ ma: p.ma, a: chuanGoc(p.kinh_do) }));
  goc.sort((x, y) => x.a - y.a);
  const n = goc.length;
  for (let pass = 0; pass < 32; pass++) {
    let doi = false;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const cur = goc[i]!;
      const nxt = goc[j]!;
      let diff = nxt.a - cur.a;
      if (j === 0) diff += 360;
      if (diff < minDeg) {
        const day = (minDeg - diff) / 2 + 0.05;
        cur.a = chuanGoc(cur.a - day);
        nxt.a = chuanGoc(nxt.a + day);
        doi = true;
      }
    }
    if (!doi) break;
  }
  const out = new Map<string, number>();
  for (const x of goc) out.set(x.ma, x.a);
  return out;
}

const soDo = (n: number) => `${Math.floor(n)}°`;

export function BanDoSaoSvg({
  hanhTinh,
  gocChieu,
  ascKinhDo,
  mcKinhDo,
  nha,
  dangChon,
  capChon,
  onChonHanhTinh,
  vongNgoai,
  nhanVongNgoai,
  gocChieuCheo,
  hienNha = true,
  hienGoc = true,
  ngonNgu: ngonNguProp,
}: {
  hanhTinh: HanhTinhBieuDo[];
  gocChieu: GocChieuBieuDo[];
  ascKinhDo?: number | null;
  mcKinhDo?: number | null;
  nha?: { so: number; kinh_do: number }[] | null;
  dangChon?: string | null;
  capChon?: [string, string] | null;
  onChonHanhTinh?: (ma: string) => void;
  vongNgoai?: HanhTinhBieuDo[] | null;
  nhanVongNgoai?: string;
  gocChieuCheo?: GocChieuCheoBieuDo[];
  /** Lớp hiển thị: tắt thì ẩn 12 đỉnh nhà / dây góc chiếu (hành tinh và vành cung vẫn giữ). */
  hienNha?: boolean;
  hienGoc?: boolean;
  ngonNgu?: "vi" | "en";
}) {
  const { ngonNgu: nnCtx } = useNgonNgu();
  const laAnh = (ngonNguProp ?? nnCtx) === "en";
  const tinh = Boolean(useReducedMotion());
  const coVongNgoai = Boolean(vongNgoai && vongNgoai.length > 0);

  const kt = coVongNgoai ? 600 : 520;
  const cx = kt / 2;
  const cy = kt / 2;
  const rVongNgoai = 290;
  const rNgoai = coVongNgoai ? 236 : 246;
  const rCungTrong = coVongNgoai ? 198 : 206;
  const rHanhTinhChinh = coVongNgoai ? 166 : 172;
  const rNhaTrong = coVongNgoai ? 106 : 112;
  const rBadge = 15;
  const gocGoc = ascKinhDo ?? 0;
  // Khoá động hoạ: bản đồ khác (hoặc ngày xem khác) thì chạy lại hiệu ứng vào.
  const khoa = useMemo(
    () => hanhTinh.map((p) => p.kinh_do.toFixed(1)).join("|") + (vongNgoai?.map((p) => p.kinh_do.toFixed(1)).join("|") ?? ""),
    [hanhTinh, vongNgoai],
  );

  const viTriHanhTinh = useMemo(() => {
    const gocHien = tachGocChumSao(hanhTinh, ((2 * rBadge + 5) / rHanhTinhChinh) * (180 / Math.PI));
    return hanhTinh.map((p) => {
      const gocThat = doiGocSvg(p.kinh_do, gocGoc);
      const gocHienSvg = doiGocSvg(gocHien.get(p.ma) ?? p.kinh_do, gocGoc);
      return {
        ...p,
        gocSvg: gocThat,
        pos: toaDo(cx, cy, rHanhTinhChinh, gocHienSvg),
        posDo: toaDo(cx, cy, rHanhTinhChinh - rBadge - 11, gocHienSvg),
        posVanhThat: toaDo(cx, cy, rCungTrong, gocThat),
        posTam: toaDo(cx, cy, rNhaTrong, gocThat),
      };
    });
  }, [hanhTinh, gocGoc, cx, cy, rHanhTinhChinh, rCungTrong, rNhaTrong]);

  const viTriVongNgoai = useMemo(() => {
    if (!vongNgoai || vongNgoai.length === 0) return [];
    const rNgoaiHT = (rNgoai + rVongNgoai) / 2;
    const gocHien = tachGocChumSao(vongNgoai, ((2 * 13 + 4) / rNgoaiHT) * (180 / Math.PI));
    return vongNgoai.map((p) => {
      const gocThat = doiGocSvg(p.kinh_do, gocGoc);
      const gocHienSvg = doiGocSvg(gocHien.get(p.ma) ?? p.kinh_do, gocGoc);
      return {
        ...p,
        gocSvg: gocThat,
        pos: toaDo(cx, cy, rNgoaiHT, gocHienSvg),
        posVanh: toaDo(cx, cy, rNgoai, gocThat),
        posTam: toaDo(cx, cy, rNhaTrong, gocThat),
      };
    });
  }, [vongNgoai, gocGoc, cx, cy, rNgoai, rNhaTrong]);

  const traDiemTam = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>();
    for (const p of viTriHanhTinh) m.set(p.ma, p.posTam);
    if (ascKinhDo != null) m.set("asc", toaDo(cx, cy, rNhaTrong, doiGocSvg(ascKinhDo, gocGoc)));
    if (mcKinhDo != null) m.set("mc", toaDo(cx, cy, rNhaTrong, doiGocSvg(mcKinhDo, gocGoc)));
    return m;
  }, [viTriHanhTinh, ascKinhDo, mcKinhDo, gocGoc, cx, cy, rNhaTrong]);

  const traDiemNgoaiTam = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>();
    for (const p of viTriVongNgoai) m.set(p.ma, p.posTam);
    return m;
  }, [viTriVongNgoai]);

  const laDiemChon = (ma: string) =>
    dangChon === ma || (capChon != null && (capChon[0] === ma || capChon[1] === ma));

  // Điểm xuất phát của hành tinh khi bay vào: Cung Mọc (bên trái vòng).
  const goc0 = toaDo(cx, cy, rHanhTinhChinh, 180);
  const tre = (giay: number) => (tinh ? 0 : giay);
  const vao = (i: number) => ({ duration: tinh ? 0 : 0.7, delay: tre(0.55 + i * 0.07), type: "spring" as const, bounce: 0.25 });

  return (
    <div className={coVongNgoai ? "mx-auto w-full max-w-[620px]" : "mx-auto w-full max-w-[560px]"} data-testid="ban-do-sao-svg">
      <svg
        key={khoa}
        viewBox={`0 0 ${kt} ${kt}`}
        role="group"
        aria-label={
          laAnh
            ? coVongNgoai ? D("Bi-wheel astrological chart (12 zodiac signs)") : D("12-sign astrological birth chart wheel")
            : coVongNgoai ? "Vòng đôi bản đồ sao 12 cung hoàng đạo" : "Vòng tròn bản đồ sao 12 cung hoàng đạo"
        }
        className="glass-read h-auto w-full select-none rounded-full shadow-inner"
      >
        <defs>
          <radialGradient id="dem-sao-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(var(--gold) / 0.16)" />
            <stop offset="60%" stopColor="rgb(var(--surface) / 0.92)" />
            <stop offset="100%" stopColor="rgb(var(--surface-2) / 0.98)" />
          </radialGradient>
          <radialGradient id="dem-sao-ht" cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor="rgb(var(--surface))" />
            <stop offset="100%" stopColor="rgb(var(--surface-2))" />
          </radialGradient>
        </defs>

        {coVongNgoai && (
          <motion.circle
            cx={cx} cy={cy} r={rVongNgoai}
            fill="rgb(var(--surface-2) / 0.94)" stroke="rgb(var(--moon) / 0.5)" strokeWidth={1.3}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: tinh ? 0 : 0.5 }}
          />
        )}

        <circle cx={cx} cy={cy} r={rNgoai} fill="url(#dem-sao-bg)" />

        {/* Vành 12 cung tô theo nguyên tố, hiện lần lượt */}
        {CUNG_12.map((c, idx) => {
          const a1 = doiGocSvg(idx * 30, gocGoc);
          const a2 = doiGocSvg(idx * 30 + 30, gocGoc);
          const nt = NGUYEN_TO_CUNG[c.ma]!;
          return (
            <motion.path
              key={`q-${c.ma}`}
              d={quatVanh(cx, cy, rCungTrong, rNgoai, a1, a2)}
              fill={MAU_NGUYEN_TO[nt]}
              fillOpacity={0.13}
              stroke="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: tinh ? 0 : 0.35, delay: tre(0.05 + idx * 0.035) }}
            >
              <title>{laAnh ? c.tenEn : c.tenVi}</title>
            </motion.path>
          );
        })}

        {/* Các vòng tròn vẽ dần */}
        {[
          { r: rNgoai, s: "rgb(var(--gold) / 0.55)", w: 1.3 },
          { r: rCungTrong, s: "rgb(var(--gold) / 0.38)", w: 1 },
          { r: rNhaTrong, s: "var(--chart-axis)", w: 1 },
        ].map((v, i) => (
          <motion.circle
            key={`vong-${i}`}
            cx={cx} cy={cy} r={v.r} fill="none" stroke={v.s} strokeWidth={v.w}
            initial={{ pathLength: tinh ? 1 : 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: tinh ? 0 : 0.9, delay: tre(i * 0.12), ease: "easeInOut" }}
            style={{ rotate: 180, transformOrigin: "50% 50%", transformBox: "fill-box" }}
          />
        ))}

        {/* Vòng chấm trang trí quay rất chậm trong lòng vòng nhà */}
        {!tinh && (
          <motion.circle
            cx={cx} cy={cy} r={rNhaTrong - 14} fill="none" stroke="rgb(var(--gold) / 0.18)" strokeWidth={1}
            strokeDasharray="1 9"
            animate={{ rotate: 360 }}
            transition={{ duration: 160, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }}
          />
        )}

        {/* Vách ngăn + ký hiệu cung (nét SVG, màu nguyên tố) */}
        {CUNG_12.map((c, idx) => {
          const gocDau = doiGocSvg(idx * 30, gocGoc);
          const gocGiua = doiGocSvg(idx * 30 + 15, gocGoc);
          const p1 = toaDo(cx, cy, rCungTrong, gocDau);
          const p2 = toaDo(cx, cy, rNgoai, gocDau);
          const pChu = toaDo(cx, cy, (rNgoai + rCungTrong) / 2, gocGiua);
          // Vạch chia 5° trên mép trong vành cung
          const vach = [5, 10, 15, 20, 25].map((d) => {
            const g = doiGocSvg(idx * 30 + d, gocGoc);
            const a = toaDo(cx, cy, rCungTrong, g);
            const b = toaDo(cx, cy, rCungTrong + (d === 15 ? 6 : 3.5), g);
            return <line key={d} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgb(var(--gold) / 0.35)" strokeWidth={0.8} />;
          });
          return (
            <g key={c.ma}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="rgb(var(--gold) / 0.45)" strokeWidth={1} />
              {vach}
              <motion.g
                initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: tinh ? 0 : 0.45, delay: tre(0.25 + idx * 0.04) }}
                style={{ transformOrigin: `${pChu.x}px ${pChu.y}px` }}
              >
                <title>{laAnh ? c.tenEn : c.tenVi}</title>
                <KyHieuCung ma={c.ma} x={pChu.x} y={pChu.y} co={21} mau={MAU_NGUYEN_TO[NGUYEN_TO_CUNG[c.ma]!]} />
              </motion.g>
            </g>
          );
        })}

        {/* 12 đỉnh nhà (khi có giờ sinh) */}
        {hienNha && nha?.map((n) => {
          const g = doiGocSvg(n.kinh_do, gocGoc);
          const p1 = toaDo(cx, cy, rNhaTrong, g);
          const p2 = toaDo(cx, cy, rCungTrong, g);
          const pSo = toaDo(cx, cy, rNhaTrong + 14, doiGocSvg(n.kinh_do + 13, gocGoc));
          const laTrucChinh = n.so === 1 || n.so === 4 || n.so === 7 || n.so === 10;
          return (
            <g key={`nha-${n.so}`}>
              <line
                x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                stroke={laTrucChinh ? "rgb(var(--gold) / 0.85)" : "var(--chart-grid)"}
                strokeWidth={laTrucChinh ? 2 : 0.9}
                strokeDasharray={laTrucChinh ? undefined : "3 3"}
              />
              <text x={pSo.x} y={pSo.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--fg-muted))" fontSize="11">
                {n.so}
              </text>
            </g>
          );
        })}

        {/* Nhãn trục Cung Mọc & Thiên Đỉnh */}
        {ascKinhDo != null && (() => {
          const g = doiGocSvg(ascKinhDo, gocGoc);
          const p = toaDo(cx, cy, rNgoai, g);
          const pt = toaDo(cx, cy, coVongNgoai ? rNgoai - 9 : rNgoai + 8, doiGocSvg(ascKinhDo + 5, gocGoc));
          return (
            <g>
              <circle cx={p.x} cy={p.y} r={3.5} fill="rgb(var(--gold))" />
              <text x={pt.x} y={pt.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--gold-chu))" fontSize="10" fontWeight="700">
                AC
              </text>
            </g>
          );
        })()}
        {mcKinhDo != null && (() => {
          const g = doiGocSvg(mcKinhDo, gocGoc);
          const pt = toaDo(cx, cy, coVongNgoai ? rNgoai - 9 : rNgoai + 8, doiGocSvg(mcKinhDo + 5, gocGoc));
          void g;
          return (
            <text x={pt.x} y={pt.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--jade-chu))" fontSize="10" fontWeight="700">
              MC
            </text>
          );
        })()}

        {/* Dây góc chiếu nội tại, kéo dần */}
        {hienGoc && gocChieu.map((gc, idx) => {
          const a = traDiemTam.get(gc.diem_1);
          const b = traDiemTam.get(gc.diem_2);
          if (!a || !b) return null;
          const laCapDangChon =
            capChon != null &&
            ((capChon[0] === gc.diem_1 && capChon[1] === gc.diem_2) || (capChon[0] === gc.diem_2 && capChon[1] === gc.diem_1));
          const laDiemLienQuan = laCapDangChon || (dangChon != null && (gc.diem_1 === dangChon || gc.diem_2 === dangChon));
          const mo = capChon ? (laCapDangChon ? 1 : 0.18) : dangChon ? (laDiemLienQuan ? 1 : 0.32) : 0.85;
          return (
            <motion.line
              key={`inner-${gc.diem_1}-${gc.diem_2}-${idx}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={MAU_GOC[gc.tinh_chat]}
              strokeWidth={laCapDangChon ? 2.8 : laDiemLienQuan ? 2.1 : 1.2}
              strokeDasharray={gc.tinh_chat === "co_xat_truong_thanh" ? "5 3" : undefined}
              strokeLinecap="round"
              initial={{ pathLength: tinh ? 1 : 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: mo }}
              transition={{ pathLength: { duration: tinh ? 0 : 0.6, delay: tre(1.2 + idx * 0.05) }, opacity: { duration: tinh ? 0 : 0.3, delay: tre(1.2 + idx * 0.05) } }}
            />
          );
        })}

        {/* Dây góc chiếu chéo vòng ngoài ↔ vòng trong */}
        {coVongNgoai &&
          gocChieuCheo?.map((gc, idx) => {
            const a = traDiemNgoaiTam.get(gc.diem_ngoai);
            const b = traDiemTam.get(gc.diem_trong);
            if (!a || !b) return null;
            const laNoiBat = !dangChon || gc.diem_trong === dangChon || gc.diem_ngoai === dangChon;
            if (!laNoiBat && idx > 5) return null;
            return (
              <motion.line
                key={`cross-${gc.diem_ngoai}-${gc.diem_trong}-${idx}`}
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={MAU_GOC[gc.tinh_chat]}
                strokeWidth={dangChon && (gc.diem_trong === dangChon || gc.diem_ngoai === dangChon) ? 2.4 : 1.3}
                strokeDasharray="2 3"
                initial={{ pathLength: tinh ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: tinh ? 0 : 0.6, delay: tre(1.6 + idx * 0.06) }}
              />
            );
          })}

        {/* Thiên thể vòng trong (gốc / người A / bản đồ chung): bay từ Cung Mọc về chỗ */}
        {viTriHanhTinh.map((p, i) => {
          const isSel = laDiemChon(p.ma);
          const moTa = `${p.ten}: ${p.do_cung}° ${p.cung_ten}${p.nghich_hanh ? " (R)" : ""}`;
          return (
            <g
              key={p.ma}
              role="button"
              tabIndex={0}
              aria-label={moTa}
              aria-pressed={isSel}
              onClick={() => onChonHanhTinh?.(p.ma)}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  onChonHanhTinh?.(p.ma);
                }
              }}
              className="group cursor-pointer focus:outline-none"
            >
              <title>{moTa}</title>
              <motion.g
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ duration: tinh ? 0 : 0.4, delay: tre(0.9 + i * 0.07) }}
              >
                <line x1={p.posVanhThat.x} y1={p.posVanhThat.y} x2={p.pos.x} y2={p.pos.y} stroke="rgb(var(--gold) / 0.55)" strokeWidth={1} pointerEvents="none" />
                <line x1={p.posTam.x} y1={p.posTam.y} x2={p.pos.x} y2={p.pos.y} stroke="rgb(var(--gold) / 0.2)" strokeWidth={0.7} pointerEvents="none" />
                <circle cx={p.posVanhThat.x} cy={p.posVanhThat.y} r={2.2} fill="rgb(var(--gold))" pointerEvents="none" />
              </motion.g>
              <motion.g
                initial={{ x: goc0.x - p.pos.x, y: goc0.y - p.pos.y, opacity: 0, scale: 0.3 }}
                animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                transition={vao(i)}
                style={{ transformOrigin: `${p.pos.x}px ${p.pos.y}px` }}
              >
                {isSel && !tinh && (
                  <motion.circle
                    cx={p.pos.x} cy={p.pos.y} r={rBadge + 3} fill="none" stroke="rgb(var(--gold))" strokeWidth={1.5}
                    initial={{ opacity: 0.7, scale: 1 }}
                    animate={{ opacity: [0.7, 0, 0.7], scale: [1, 1.55, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
                    style={{ transformOrigin: `${p.pos.x}px ${p.pos.y}px` }}
                    pointerEvents="none"
                  />
                )}
                <circle
                  data-testid={`svg-ht-${p.ma}`}
                  cx={p.pos.x} cy={p.pos.y} r={isSel ? rBadge + 2 : rBadge}
                  fill={isSel ? "rgb(var(--gold) / 0.25)" : "url(#dem-sao-ht)"}
                  stroke={isSel ? "rgb(var(--gold))" : "rgb(var(--gold) / 0.7)"}
                  strokeWidth={isSel ? 2.2 : 1.3}
                  className="transition-[stroke-width] group-hover:stroke-[2.4] group-focus-visible:stroke-[3]"
                />
                <text x={p.pos.x} y={p.pos.y + 0.5} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--fg))" fontSize="17" pointerEvents="none">
                  {kyChu(p.ky_hieu)}
                </text>
                {p.nghich_hanh && (
                  <text x={p.pos.x + rBadge - 1} y={p.pos.y - rBadge + 3} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--moon))" fontSize="9.5" fontWeight="700" pointerEvents="none">
                    R
                  </text>
                )}
                <text x={p.posDo.x} y={p.posDo.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--fg-muted))" fontSize="9.5" pointerEvents="none">
                  {soDo(p.do_cung)}
                </text>
              </motion.g>
            </g>
          );
        })}

        {/* Thiên thể vòng ngoài (bầu trời ngày xem / người B): xoay vào từ phía trước */}
        {coVongNgoai &&
          viTriVongNgoai.map((p, i) => {
            const isSel = dangChon === p.ma;
            const nhan = nhanVongNgoai ?? (laAnh ? "Outer ring" : "Vòng ngoài");
            const moTa = `[${nhan}] ${p.ten}: ${p.do_cung}° ${p.cung_ten}${p.nghich_hanh ? " (R)" : ""}`;
            return (
              <motion.g
                key={`outer-${p.ma}`}
                role="button"
                tabIndex={0}
                aria-label={moTa}
                onClick={() => onChonHanhTinh?.(p.ma)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    onChonHanhTinh?.(p.ma);
                  }
                }}
                className="cursor-pointer focus:outline-none"
                initial={{ opacity: 0, rotate: -25 }}
                animate={{ opacity: 1, rotate: 0 }}
                transition={{ duration: tinh ? 0 : 0.8, delay: tre(0.4 + i * 0.05), ease: "easeOut" }}
                style={{ transformOrigin: `${cx}px ${cy}px` }}
              >
                <title>{moTa}</title>
                <line x1={p.posVanh.x} y1={p.posVanh.y} x2={p.pos.x} y2={p.pos.y} stroke="rgb(var(--moon) / 0.5)" strokeWidth={0.9} pointerEvents="none" />
                <circle
                  data-testid={`svg-ht-ngoai-${p.ma}`}
                  cx={p.pos.x} cy={p.pos.y} r={isSel ? 14.5 : 13}
                  fill={isSel ? "rgb(var(--moon) / 0.22)" : "rgb(var(--surface))"}
                  stroke={isSel ? "rgb(var(--moon))" : "rgb(var(--moon) / 0.7)"}
                  strokeWidth={isSel ? 2 : 1.2}
                />
                <text x={p.pos.x} y={p.pos.y + 0.5} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--moon))" fontSize="14.5" pointerEvents="none">
                  {kyChu(p.ky_hieu)}
                </text>
              </motion.g>
            );
          })}
      </svg>
    </div>
  );
}

/** Chú giải dưới vòng: màu nguyên tố của 12 cung + ý nghĩa nét dây góc chiếu. Chỉ chữ cố định. */
export function ChuGiaiBanDo({ en }: { en: boolean }) {
  const nt: { k: "lua" | "dat" | "khi" | "nuoc"; vi: string; en: string }[] = [
    { k: "lua", vi: "Lửa", get en() { return D("Fire"); } },
    { k: "dat", vi: "Đất", get en() { return D("Earth"); } },
    { k: "khi", vi: "Khí", get en() { return D("Air"); } },
    { k: "nuoc", vi: "Nước", get en() { return D("Water"); } },
  ];
  const goc: { k: GocChieuBieuDo["tinh_chat"]; vi: string; en: string; net?: string }[] = [
    { k: "thuan_nhip", vi: "Góc êm (lục hợp, tam hợp)", get en() { return D("Easy (sextile, trine)"); } },
    { k: "co_xat_truong_thanh", vi: "Góc căng (vuông, đối xung)", get en() { return D("Tense (square, opposition)"); }, net: "5 3" },
    { k: "hoi_tu", vi: "Trùng tụ", get en() { return D("Conjunction"); } },
  ];
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-fg-muted" data-testid="ct-chu-giai">
      {nt.map((x) => (
        <span key={x.k} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block size-3 rounded-sm" style={{ background: MAU_NGUYEN_TO[x.k], opacity: 0.55 }} />
          {en ? x.en : x.vi}
        </span>
      ))}
      <span className="hidden h-4 w-px bg-line sm:inline-block" aria-hidden />
      {goc.map((x) => (
        <span key={x.k} className="inline-flex items-center gap-1.5">
          <svg width="22" height="6" aria-hidden>
            <line x1="1" y1="3" x2="21" y2="3" stroke={MAU_GOC[x.k]} strokeWidth="2" strokeDasharray={x.net} strokeLinecap="round" />
          </svg>
          {en ? x.en : x.vi}
        </span>
      ))}
      <span className="inline-flex items-center gap-1"><b className="text-moon">R</b> {en ? D("retrograde") : "nghịch hành"}</span>
    </div>
  );
}
