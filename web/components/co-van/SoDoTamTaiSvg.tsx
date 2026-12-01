"use client";
// Sơ đồ Tam Tài trực giao (Thiên · Nhân · Địa) — Starry-Night SVG. Nhãn nguồn từng đỉnh lấy từ engine (`tru.nguon`).
// Bất biến CD-1: Tuyệt đối KHÔNG cộng gộp hay tính trung bình điểm giữa ba trụ; mỗi đỉnh giữ mức độc lập.
// Bất biến bảng màu: Tuyệt đối KHÔNG dùng sắc đỏ; chỉ dùng Gold (#E5C76B), Jade (#34D399), Moon (#7DD3FC), Amber (#FBBF24), Slate (#94A3B8).
import { useState } from "react";
import { Compass, Sparkles, User } from "lucide-react";
import type { Muc } from "@/components/luan-giai/kieu";
import { cn } from "@/lib/utils";

/** Phần của một trụ (đầu ra `/v1/co-van`) mà sơ đồ cần — kiểu đầy đủ nằm ở CongCoVanTamTai. */
export interface TruSoDo {
  ma: "nhan" | "thien" | "dia";
  ten_tru: string;
  nguon: string;
  muc: Muc | null;
  nhan_muc: string | null;
  /** Trụ Thiên có giờ sinh: mức riêng từng lá số (không gộp) — để nhãn đỉnh không ghi "Không chấm mức" khi thật ra có hai mức. */
  nhan_tung_mon?: { tuvi?: string | null; battu?: string | null } | null;
}

/** Nhãn ngắn trên đỉnh: mức chung nếu có; không thì nói đúng thế của hai lá số, không tự chọn bên. */
export function nhanDinh(tru: TruSoDo): string {
  if (tru.nhan_muc) return tru.nhan_muc;
  const a = tru.nhan_tung_mon?.tuvi, b = tru.nhan_tung_mon?.battu;
  if (a && b) return a === b ? a : "Hai lá số nói khác nhau";
  if (a) return `Tử vi · ${a}`;
  if (b) return `Bát tự · ${b}`;
  return "Không chấm mức";
}

interface CauHinhDinh {
  ma: "thien" | "nhan" | "dia";
  x: number;
  y: number;
}

// Chỉ hình học. Đỉnh nói nguồn gì là việc của engine (CV-2: nguồn đổi theo câu hỏi và dữ kiện người dùng có).
const DINH_TAM_TAI: readonly [CauHinhDinh, CauHinhDinh, CauHinhDinh] = [
  { ma: "thien", x: 260, y: 64 },
  { ma: "nhan", x: 108, y: 266 },
  { ma: "dia", x: 412, y: 266 },
] as const;

/** Tên mạch ở tâm (≈ 15 ký tự / dòng, tối đa 2 dòng): ngắt theo từ, dòng cuối thêm "…" khi còn chữ — không cắt giữa chữ. */
export function tachTenMach(ten: string, moiDong = 15): string[] {
  const tu = ten.trim().split(/\s+/);
  const ra: string[] = [];
  let dong = "";
  for (const t of tu) {
    if (!dong) dong = t;
    else if ((dong + " " + t).length <= moiDong) dong += " " + t;
    else { ra.push(dong); dong = t; }
  }
  if (dong) ra.push(dong);
  if (ra.length <= 2) return ra;
  return [ra[0]!, `${ra[1]!.replace(/[,;:.]$/, "")}…`];
}

/** Nhãn ngắn vừa ô 168px từ câu nguồn engine: phần trước " — " / " (" , tối đa 26 ký tự. */
export function nhanNguonNgan(nguon: string): string {
  const goc = nguon.split(" — ")[0]!.split(" (")[0]!.trim();
  return goc.length > 26 ? `${goc.slice(0, 25).trimEnd()}…` : goc;
}

function sacTheoMuc(muc: Muc | null): {
  vien: string;
  nen: string;
  chu: string;
  tia: string;
  cham: string;
  badgeClass: string;
  netDut: boolean;
} {
  if (muc === "thuan") {
    return {
      vien: "#34D399",
      nen: "rgba(52, 211, 153, 0.14)",
      chu: "#34D399",
      tia: "rgba(52, 211, 153, 0.65)",
      cham: "#34D399",
      badgeClass: "border-jade/45 bg-jade/10 text-jade",
      netDut: false,
    };
  }
  if (muc === "can_bang") {
    return {
      vien: "#E5C76B",
      nen: "rgba(229, 199, 107, 0.14)",
      chu: "#E5C76B",
      tia: "rgba(229, 199, 107, 0.65)",
      cham: "#E5C76B",
      badgeClass: "border-gold/45 bg-gold/10 text-gold",
      netDut: false,
    };
  }
  if (muc === "can_chu_dong") {
    return {
      vien: "#FBBF24",
      nen: "rgba(251, 191, 36, 0.14)",
      chu: "#FBBF24",
      tia: "rgba(251, 191, 36, 0.65)",
      cham: "#FBBF24",
      badgeClass: "border-amber-400/45 bg-amber-500/10 text-amber-300",
      netDut: false,
    };
  }
  return {
    vien: "#94A3B8",
    nen: "rgba(148, 163, 184, 0.08)",
    chu: "#94A3B8",
    tia: "rgba(148, 163, 184, 0.38)",
    cham: "#94A3B8",
    badgeClass: "border-line/70 bg-bg/60 text-fg-muted",
    netDut: true,
  };
}

export function SoDoTamTaiSvg({
  tenMach,
  baTru,
  onChonTru,
}: {
  tenMach?: string;
  baTru: { nhan: TruSoDo; thien: TruSoDo; dia?: TruSoDo | null };
  onChonTru?: (ma: "nhan" | "thien" | "dia") => void;
}) {
  const [dangChonTru, setDangChonTru] = useState<"nhan" | "thien" | "dia">("thien");
  const dinhHien = DINH_TAM_TAI.filter((d) => Boolean(baTru[d.ma]));

  const chonTru = (ma: "nhan" | "thien" | "dia") => {
    setDangChonTru(ma);
    onChonTru?.(ma);
    const the = typeof document !== "undefined" ? document.querySelector(`[data-testid="co-van-tru-${ma}"]`) : null;
    const giam = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    the?.scrollIntoView({ behavior: giam ? "auto" : "smooth", block: "nearest" });
  };

  const truDangXem = baTru[dangChonTru] ?? baTru.thien ?? baTru.nhan ?? baTru.dia ?? null;
  if (!truDangXem) return null;
  const cx = 260;
  const cy = 182;
  const dongTen = tachTenMach(tenMach ?? "Tam Tài");

  return (
    <section
      className="rounded-2xl border border-line/80 bg-surface/50 p-4 sm:p-5"
      aria-label="Sơ đồ Tam Tài trực giao Thiên Nhân Địa"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gold">
            Tam Tài trực giao · Ba hệ quy chiếu độc lập
          </p>
          <p className="mt-0.5 text-xs text-fg-muted">
            Chạm vào từng đỉnh Thiên · Nhân · Địa để đọc sâu căn cứ và việc nên làm (mỗi trục đọc riêng)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#34D399]" aria-hidden /> Thuận lợi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#E5C76B]" aria-hidden /> Cân bằng
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#FBBF24]" aria-hidden /> Cần lưu ý
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full border border-dashed border-[#94A3B8]" aria-hidden /> Chưa đủ dữ kiện
          </span>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-line/60 bg-bg/70 p-2 sm:p-3">
        <svg
          viewBox="0 0 520 340"
          className="mx-auto h-auto w-full max-w-[520px] select-none"
          data-testid="so-do-tam-tai-svg"
          role="group"
          aria-label={`Sơ đồ Tam Tài cho mạch ${tenMach ?? "quyết định"}`}
        >
          <defs>
            <radialGradient id="tam-tai-hub-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E5C76B" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#7DD3FC" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#0B1020" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="tam-tai-star-bg" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#0B1020" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Nền sao đêm nhẹ */}
          <rect x="0" y="0" width="520" height="340" rx="14" fill="url(#tam-tai-star-bg)" />
          <circle cx={cx} cy={cy} r="132" fill="url(#tam-tai-hub-glow)" />
          <circle
            cx={cx}
            cy={cy}
            r="112"
            fill="none"
            stroke="#94A3B8"
            strokeOpacity="0.18"
            strokeDasharray="3 5"
          />
          <circle
            cx={cx}
            cy={cy}
            r="72"
            fill="none"
            stroke="#E5C76B"
            strokeOpacity="0.2"
          />

          {/* Đường nối các đỉnh có mặt (chỉ biểu diễn thế đối chiếu, không gộp điểm) */}
          {dinhHien.length === 3 && (
            <polygon
              points={`${dinhHien[0]!.x},${dinhHien[0]!.y} ${dinhHien[1]!.x},${dinhHien[1]!.y} ${dinhHien[2]!.x},${dinhHien[2]!.y}`}
              fill="none"
              stroke="#94A3B8"
              strokeOpacity="0.22"
              strokeWidth="1.2"
              strokeDasharray="5 5"
            />
          )}

          {/* Các trục trực giao từ tâm ra các đỉnh có mặt */}
          {dinhHien.map((dinh) => {
            const tru = baTru[dinh.ma]!;
            const sac = sacTheoMuc(tru.muc);
            const dangChon = dangChonTru === dinh.ma;
            return (
              <g key={`tia-${dinh.ma}`}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={dinh.x}
                  y2={dinh.y}
                  stroke={sac.tia}
                  strokeWidth={dangChon ? 2.8 : 1.8}
                  strokeDasharray={sac.netDut ? "5 4" : undefined}
                />
                {/* Điểm dẫn truyền giữa trục */}
                <circle
                  cx={(cx + dinh.x) / 2}
                  cy={(cy + dinh.y) / 2}
                  r={dangChon ? 4 : 3}
                  fill={sac.cham}
                  fillOpacity={dangChon ? 0.95 : 0.65}
                />
              </g>
            );
          })}

          {/* Tâm mạch quyết định */}
          <g>
            <circle
              cx={cx}
              cy={cy}
              r="42"
              fill="rgba(15, 23, 42, 0.92)"
              stroke="#E5C76B"
              strokeOpacity="0.7"
              strokeWidth="1.6"
            />
            <circle
              cx={cx}
              cy={cy}
              r="36"
              fill="none"
              stroke="#7DD3FC"
              strokeOpacity="0.28"
              strokeDasharray="2 3"
            />
            <text
              x={cx}
              y={cy - (dongTen.length > 1 ? 12 : 7)}
              textAnchor="middle"
              fill="#7DD3FC"
              fontSize="9.5"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              MẠCH XEM
            </text>
            {dongTen.map((dong, i, ds) => (
              <text
                key={i}
                x={cx}
                y={cy + (ds.length > 1 ? 4 + i * 13 : 10)}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="11.5"
                fontWeight="600"
              >
                {dong}
              </text>
            ))}
          </g>

          {/* Các đỉnh Thiên - Nhân (- Địa khi có mặt) */}
          {dinhHien.map((dinh) => {
            const tru = baTru[dinh.ma]!;
            const sac = sacTheoMuc(tru.muc);
            const dangChon = dangChonTru === dinh.ma;
            const nhanMuc = nhanDinh(tru);
            const boxW = 168;
            const boxH = 66;
            const boxX = dinh.x - boxW / 2;
            const boxY = dinh.y - boxH / 2;

            return (
              <g
                key={dinh.ma}
                role="button"
                tabIndex={0}
                aria-pressed={dangChon}
                aria-label={`${tru.ten_tru} - ${tru.nguon} - ${nhanMuc}`}
                data-testid={`tam-tai-dinh-${dinh.ma}`}
                data-tru={dinh.ma}
                data-muc={tru.muc ?? "khong_cham"}
                onClick={() => chonTru(dinh.ma)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    chonTru(dinh.ma);
                  }
                }}
                className="cursor-pointer focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                <title>{tru.nguon}</title>
                {dangChon && (
                  <rect
                    x={boxX - 4}
                    y={boxY - 4}
                    width={boxW + 8}
                    height={boxH + 8}
                    rx="17"
                    fill="none"
                    stroke={sac.vien}
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x={boxX}
                  y={boxY}
                  width={boxW}
                  height={boxH}
                  rx="14"
                  fill="rgba(15, 23, 42, 0.94)"
                  stroke={sac.vien}
                  strokeWidth={dangChon ? 2.2 : 1.4}
                  strokeDasharray={sac.netDut ? "5 3" : undefined}
                />
                <rect
                  x={boxX + 2}
                  y={boxY + 2}
                  width={boxW - 4}
                  height={boxH - 4}
                  rx="12"
                  fill={sac.nen}
                />

                {/* Chấm trạng thái góc trên */}
                <circle cx={boxX + 16} cy={boxY + 18} r="4.5" fill={sac.cham} />
                <text
                  x={boxX + 27}
                  y={boxY + 22}
                  fill="#F8FAFC"
                  fontSize="12.5"
                  fontWeight="700"
                >
                  {tru.ten_tru}
                </text>

                <text
                  x={dinh.x}
                  y={boxY + 39}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10"
                >
                  {nhanNguonNgan(tru.nguon)}
                </text>

                <text
                  x={dinh.x}
                  y={boxY + 55}
                  textAnchor="middle"
                  fill={sac.chu}
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {nhanMuc}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Thanh chuyển nhanh & Ngăn chi tiết trụ đang chọn ngay dưới sơ đồ */}
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Chọn trụ Tam Tài để đọc chi tiết">
        {dinhHien.map((dinh) => {
          const tru = baTru[dinh.ma]!;
          const dangChon = dangChonTru === dinh.ma;
          return (
            <button
              key={dinh.ma}
              type="button"
              aria-pressed={dangChon}
              onClick={() => chonTru(dinh.ma)}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                dangChon
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-line/70 bg-bg/50 text-fg-muted hover:border-gold/40 hover:text-fg",
              )}
            >
              {dinh.ma === "thien" ? (
                <Sparkles className="size-3.5" aria-hidden />
              ) : dinh.ma === "nhan" ? (
                <User className="size-3.5" aria-hidden />
              ) : (
                <Compass className="size-3.5" aria-hidden />
              )}
              <span>{tru.ten_tru}</span>
              <span className="text-[11px] opacity-80">· {nhanDinh(tru)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
