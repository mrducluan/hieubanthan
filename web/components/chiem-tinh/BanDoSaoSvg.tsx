"use client";
// Chặng 4.2 & Chặng 5 — Vòng tròn Bản đồ sao 12 Cung Hoàng đạo SVG phong cách Đêm sao
// Hỗ trợ Vòng đơn (Natal / Composite) & Vòng đôi Bi-Wheel (Natal × Transit / Synastry A × B), 0% sắc đỏ.
import { useMemo } from "react";
import { useNgonNgu } from "@/components/khung/NgonNgu";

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

const CUNG_12: { ma: string; ky: string; tenVi: string; tenEn: string }[] = [
  { ma: "bach_duong", ky: "♈", tenVi: "Bạch Dương", tenEn: "Aries" },
  { ma: "kim_nguu", ky: "♉", tenVi: "Kim Ngưu", tenEn: "Taurus" },
  { ma: "song_tu", ky: "♊", tenVi: "Song Tử", tenEn: "Gemini" },
  { ma: "cu_giai", ky: "♋", tenVi: "Cự Giải", tenEn: "Cancer" },
  { ma: "su_tu", ky: "♌", tenVi: "Sư Tử", tenEn: "Leo" },
  { ma: "xu_nu", ky: "♍", tenVi: "Xử Nữ", tenEn: "Virgo" },
  { ma: "thien_binh", ky: "♎", tenVi: "Thiên Bình", tenEn: "Libra" },
  { ma: "bo_cap", ky: "♏", tenVi: "Bọ Cạp", tenEn: "Scorpio" },
  { ma: "nhan_ma", ky: "♐", tenVi: "Nhân Mã", tenEn: "Sagittarius" },
  { ma: "ma_ket", ky: "♑", tenVi: "Ma Kết", tenEn: "Capricorn" },
  { ma: "bao_binh", ky: "♒", tenVi: "Bảo Bình", tenEn: "Aquarius" },
  { ma: "song_ngu", ky: "♓", tenVi: "Song Ngư", tenEn: "Pisces" },
];

// Quy ước chiêm tinh chuẩn: Điểm Mọc (Ascendant) đặt tại hướng 9 giờ (180° SVG), hoàng đạo chạy ngược chiều kim đồng hồ.
function doiGocSvg(kinhDo: number, gocAsc: number): number {
  const lech = ((kinhDo - gocAsc) % 360 + 360) % 360;
  return (180 - lech + 360) % 360;
}

function toaDo(cx: number, cy: number, r: number, gocDeg: number): { x: number; y: number } {
  const rad = (gocDeg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function chuanGoc(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Tách góc hiển thị theo lực đẩy vòng tròn (xử lý trọn vẹn cả ranh giới 359° ↔ 0° và chùm sao 4–6 hành tinh):
 * mỗi hành tinh giữ một vạch dẫn tia mảnh trỏ đúng kinh độ thiên văn thật trên vành hoàng đạo.
 */
function tachGocChumSao(ds: { ma: string; kinh_do: number }[], minDeg: number): Map<string, number> {
  if (ds.length === 0) return new Map();
  const goc = ds.map((p) => ({ ma: p.ma, a: chuanGoc(p.kinh_do) }));
  goc.sort((x, y) => x.a - y.a);
  const n = goc.length;
  for (let pass = 0; pass < 24; pass++) {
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
  ngonNgu?: "vi" | "en";
}) {
  const { ngonNgu: nnCtx } = useNgonNgu();
  const laAnh = (ngonNguProp ?? nnCtx) === "en";
  const coVongNgoai = Boolean(vongNgoai && vongNgoai.length > 0);

  const kt = coVongNgoai ? 520 : 460;
  const cx = kt / 2;
  const cy = kt / 2;
  const rVongNgoai = 248;
  const rNgoai = coVongNgoai ? 204 : 212;
  const rCungTrong = coVongNgoai ? 172 : 178;
  const rHanhTinhChinh = coVongNgoai ? 140 : 144;
  const rNhaTrong = coVongNgoai ? 92 : 98;
  const gocGoc = ascKinhDo ?? 0;

  // Tách chùm sao bằng đẩy góc vòng tròn (không bao giờ đè nhau dù 5–6 hành tinh tụ cùng cung) + vạch dẫn đúng độ thật
  const viTriHanhTinh = useMemo(() => {
    const gocHien = tachGocChumSao(hanhTinh, 10.5);
    return hanhTinh.map((p) => {
      const gocThat = doiGocSvg(p.kinh_do, gocGoc);
      const gocHienSvg = doiGocSvg(gocHien.get(p.ma) ?? p.kinh_do, gocGoc);
      return {
        ...p,
        gocSvg: gocThat,
        pos: toaDo(cx, cy, rHanhTinhChinh, gocHienSvg),
        posVanhThat: toaDo(cx, cy, rCungTrong, gocThat),
        posTam: toaDo(cx, cy, rNhaTrong, gocThat),
      };
    });
  }, [hanhTinh, gocGoc, cx, cy, rHanhTinhChinh, rCungTrong, rNhaTrong]);

  const viTriVongNgoai = useMemo(() => {
    if (!vongNgoai || vongNgoai.length === 0) return [];
    const gocHien = tachGocChumSao(vongNgoai, 8.8);
    return vongNgoai.map((p) => {
      const gocThat = doiGocSvg(p.kinh_do, gocGoc);
      const gocHienSvg = doiGocSvg(gocHien.get(p.ma) ?? p.kinh_do, gocGoc);
      return {
        ...p,
        gocSvg: gocThat,
        pos: toaDo(cx, cy, 227, gocHienSvg),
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

  return (
    <div className={coVongNgoai ? "mx-auto w-full max-w-[500px]" : "mx-auto w-full max-w-[460px]"} data-testid="ban-do-sao-svg">
      <svg
        viewBox={`0 0 ${kt} ${kt}`}
        role="group"
        aria-label={
          laAnh
            ? coVongNgoai
              ? "Bi-Wheel Astrological Chart (12 Zodiac Signs)"
              : "12-Sign Astrological Birth Chart Wheel"
            : coVongNgoai
              ? "Vòng đôi Bản đồ sao 12 Cung Hoàng đạo (Bi-Wheel)"
              : "Vòng tròn Bản đồ sao 12 Cung Hoàng đạo"
        }
        className="glass-read h-auto w-full select-none rounded-full shadow-inner motion-safe:transition-all"
      >
        <defs>
          <radialGradient id="dem-sao-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(var(--gold) / 0.10)" />
            <stop offset="68%" stopColor="rgb(var(--surface) / 0.92)" />
            <stop offset="100%" stopColor="rgb(var(--surface-2) / 0.98)" />
          </radialGradient>
        </defs>

        {coVongNgoai && (
          <circle
            cx={cx}
            cy={cy}
            r={rVongNgoai}
            fill="rgb(var(--surface-2) / 0.94)"
            stroke="rgb(var(--moon) / 0.48)"
            strokeWidth={1.3}
          />
        )}

        <circle cx={cx} cy={cy} r={rNgoai} fill="url(#dem-sao-bg)" stroke="rgb(var(--gold) / 0.5)" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={rCungTrong} fill="none" stroke="rgb(var(--gold) / 0.34)" strokeWidth={1} />
        <circle cx={cx} cy={cy} r={rNhaTrong} fill="none" stroke="var(--chart-axis)" strokeWidth={1} />

        {/* 12 Vách ngăn & Ký hiệu Cung Hoàng đạo */}
        {CUNG_12.map((c, idx) => {
          const gocDau = doiGocSvg(idx * 30, gocGoc);
          const gocGiua = doiGocSvg(idx * 30 + 15, gocGoc);
          const p1 = toaDo(cx, cy, rCungTrong, gocDau);
          const p2 = toaDo(cx, cy, rNgoai, gocDau);
          const pChu = toaDo(cx, cy, (rNgoai + rCungTrong) / 2, gocGiua);
          return (
            <g key={c.ma}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="rgb(var(--gold) / 0.36)" strokeWidth={1} />
              <text
                x={pChu.x}
                y={pChu.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="rgb(var(--gold))"
                fontSize="14.5"
              >
                <title>{laAnh ? c.tenEn : c.tenVi}</title>
                {c.ky}
              </text>
            </g>
          );
        })}

        {/* 12 Đỉnh nhà (khi có giờ sinh) */}
        {nha?.map((n) => {
          const g = doiGocSvg(n.kinh_do, gocGoc);
          const p1 = toaDo(cx, cy, rNhaTrong, g);
          const p2 = toaDo(cx, cy, rCungTrong, g);
          const pSo = toaDo(cx, cy, rNhaTrong + 13, doiGocSvg(n.kinh_do + 12, gocGoc));
          const laTrucChinh = n.so === 1 || n.so === 4 || n.so === 7 || n.so === 10;
          return (
            <g key={`nha-${n.so}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={laTrucChinh ? "rgb(var(--gold) / 0.8)" : "var(--chart-grid)"}
                strokeWidth={laTrucChinh ? 1.6 : 0.9}
                strokeDasharray={laTrucChinh ? undefined : "3 3"}
              />
              <text x={pSo.x} y={pSo.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--fg-muted))" fontSize="9.5">
                {n.so}
              </text>
            </g>
          );
        })}

        {/* Nhãn trục Asc & MC */}
        {ascKinhDo != null && (() => {
          const pAsc = toaDo(cx, cy, rCungTrong - 10, doiGocSvg(ascKinhDo, gocGoc));
          return (
            <text x={pAsc.x} y={pAsc.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--gold-chu))" fontSize="9.5" fontWeight="700">
              ASC
            </text>
          );
        })()}
        {mcKinhDo != null && (() => {
          const pMc = toaDo(cx, cy, rCungTrong - 10, doiGocSvg(mcKinhDo, gocGoc));
          return (
            <text x={pMc.x} y={pMc.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--jade-chu))" fontSize="9.5" fontWeight="700">
              MC
            </text>
          );
        })()}

        {/* Dây cung Góc chiếu nội tại trong tâm vòng */}
        {gocChieu.map((gc, idx) => {
          const a = traDiemTam.get(gc.diem_1);
          const b = traDiemTam.get(gc.diem_2);
          if (!a || !b) return null;
          const laCapDangChon =
            capChon != null &&
            ((capChon[0] === gc.diem_1 && capChon[1] === gc.diem_2) ||
              (capChon[0] === gc.diem_2 && capChon[1] === gc.diem_1));
          const laDiemLienQuan =
            laCapDangChon || (dangChon != null && (gc.diem_1 === dangChon || gc.diem_2 === dangChon));
          const mau =
            gc.tinh_chat === "thuan_nhip"
              ? "rgb(var(--jade) / 0.65)"
              : gc.tinh_chat === "hoi_tu"
                ? "rgb(var(--moon) / 0.72)"
                : "rgb(var(--gold) / 0.65)";
          return (
            <line
              key={`inner-${gc.diem_1}-${gc.diem_2}-${idx}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={mau}
              strokeWidth={laCapDangChon ? 2.6 : laDiemLienQuan ? 2.0 : 1.0}
              strokeDasharray={gc.tinh_chat === "co_xat_truong_thanh" ? "4 3" : undefined}
              opacity={capChon && !laCapDangChon ? 0.25 : 1}
            />
          );
        })}

        {/* Dây cung Góc chiếu chéo giữa Vòng ngoài & Vòng trong (Bi-Wheel Transit / Synastry) */}
        {coVongNgoai &&
          gocChieuCheo?.map((gc, idx) => {
            const a = traDiemNgoaiTam.get(gc.diem_ngoai);
            const b = traDiemTam.get(gc.diem_trong);
            if (!a || !b) return null;
            const laNoiBat =
              !dangChon || gc.diem_trong === dangChon || gc.diem_ngoai === dangChon;
            if (!laNoiBat && idx > 5) return null;
            const mau =
              gc.tinh_chat === "thuan_nhip"
                ? "rgb(var(--moon) / 0.72)"
                : gc.tinh_chat === "hoi_tu"
                  ? "rgb(var(--jade) / 0.75)"
                  : "rgb(var(--gold) / 0.68)";
            return (
              <line
                key={`cross-${gc.diem_ngoai}-${gc.diem_trong}-${idx}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={mau}
                strokeWidth={dangChon && (gc.diem_trong === dangChon || gc.diem_ngoai === dangChon) ? 2.2 : 1.15}
                strokeDasharray="2 3"
              />
            );
          })}

        {/* Các thiên thể Vòng trong (Natal / Người A / Composite) */}
        {viTriHanhTinh.map((p) => {
          const isSel = laDiemChon(p.ma);
          const moTa = `${p.ten}: ${p.do_cung}° ${p.cung_ten}${p.nghich_hanh ? " (R)" : ""}`;
          return (
            <g
              key={p.ma}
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
              className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            >
              <title>{moTa}</title>
              <line x1={p.posVanhThat.x} y1={p.posVanhThat.y} x2={p.pos.x} y2={p.pos.y} stroke="rgb(var(--gold) / 0.45)" strokeWidth={0.9} pointerEvents="none" />
              <line x1={p.posTam.x} y1={p.posTam.y} x2={p.pos.x} y2={p.pos.y} stroke="rgb(var(--gold) / 0.22)" strokeWidth={0.7} pointerEvents="none" />
              <circle
                data-testid={`svg-ht-${p.ma}`}
                cx={p.pos.x}
                cy={p.pos.y}
                r={isSel ? 13 : 11}
                fill={isSel ? "rgb(var(--gold) / 0.22)" : "rgb(var(--surface))"}
                stroke={isSel ? "rgb(var(--gold))" : "rgb(var(--gold) / 0.55)"}
                strokeWidth={isSel ? 1.8 : 1.1}
              />
              <text x={p.pos.x} y={p.pos.y} textAnchor="middle" dominantBaseline="central" fill="rgb(var(--fg))" fontSize="12" pointerEvents="none">
                {p.ky_hieu}
              </text>
            </g>
          );
        })}

        {/* Các thiên thể Vòng ngoài (Transit / Người B) */}
        {coVongNgoai &&
          viTriVongNgoai.map((p) => {
            const isSel = dangChon === p.ma;
            const nhan = nhanVongNgoai ?? (laAnh ? "Outer Ring" : "Vòng ngoài");
            const moTa = `[${nhan}] ${p.ten}: ${p.do_cung}° ${p.cung_ten}${p.nghich_hanh ? " (R)" : ""}`;
            return (
              <g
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
                className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                <title>{moTa}</title>
                <line
                  x1={p.posVanh.x}
                  y1={p.posVanh.y}
                  x2={p.pos.x}
                  y2={p.pos.y}
                  stroke="rgb(var(--moon) / 0.48)"
                  strokeWidth={0.9}
                  pointerEvents="none"
                />
                <circle
                  data-testid={`svg-ht-ngoai-${p.ma}`}
                  cx={p.pos.x}
                  cy={p.pos.y}
                  r={isSel ? 11.5 : 10}
                  fill={isSel ? "rgb(var(--jade) / 0.22)" : "rgb(var(--surface))"}
                  stroke={isSel ? "rgb(var(--jade))" : "rgb(var(--moon) / 0.65)"}
                  strokeWidth={isSel ? 1.7 : 1.1}
                />
                <text
                  x={p.pos.x}
                  y={p.pos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="rgb(var(--moon))"
                  fontSize="11"
                  pointerEvents="none"
                >
                  {p.ky_hieu}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
}
