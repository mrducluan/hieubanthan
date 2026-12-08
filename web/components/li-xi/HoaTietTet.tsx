"use client";
// LX-2027 — Bộ chất liệu đồ hoạ Tết Đinh Mùi 2027 bằng SVG thuần (0 CDN ngoài, 0 Math.random khi SSR, sạch CSP):
// Texture giấy gấm đồng xu cổ · Cành Hoa Mai Vàng / Hoa Đào Hồng · Biểu trưng Linh Vật Đinh Mùi 2027 (Dê Vàng Thiên Hà Thuỷ) ·
// Con dấu triện son · Pháo hoa bung tia · 12 cánh hoa rơi nhẹ.
import type { CSSProperties } from "react";

/** Texture nền giấy gấm hoa văn đồng xu cổ (pattern tinh tế, không nặng DOM). */
export function TextureGamCo({ id, color }: { id: string; color: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.11]" aria-hidden>
      <defs>
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          <circle cx="22" cy="22" r="16" fill="none" stroke={color} strokeWidth="0.9" />
          <rect x="17" y="17" width="10" height="10" fill="none" stroke={color} strokeWidth="0.7" transform="rotate(45 22 22)" />
          <circle cx="0" cy="0" r="16" fill="none" stroke={color} strokeWidth="0.7" />
          <circle cx="44" cy="0" r="16" fill="none" stroke={color} strokeWidth="0.7" />
          <circle cx="0" cy="44" r="16" fill="none" stroke={color} strokeWidth="0.7" />
          <circle cx="44" cy="44" r="16" fill="none" stroke={color} strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Cành hoa mai vàng hoặc hoa đào hồng phớt uốn lượn vẽ bằng vector SVG sắc nét. */
export function CanhHoaXuan({
  loai,
  className,
}: {
  loai: "mai" | "dao";
  className?: string;
}) {
  const canh = loai === "mai" ? "#fde047" : "#fda4af";
  const nhi = loai === "mai" ? "#ea580c" : "#f59e0b";
  const nhanh = loai === "mai" ? "#f5c85c" : "#fbcfe8";
  const bong = [
    { x: 34, y: 34, r: 10 },
    { x: 74, y: 26, r: 8.5 },
    { x: 56, y: 66, r: 9.5 },
    { x: 102, y: 52, r: 7.5 },
  ];
  return (
    <svg viewBox="0 0 130 110" className={className} aria-hidden>
      {/* Nhánh cây mềm */}
      <path d="M4,98 C28,74 52,58 84,42 C98,35 112,26 124,18" fill="none" stroke={nhanh} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M44,64 C40,48 36,38 30,24" fill="none" stroke={nhanh} strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M72,48 C84,48 94,52 108,56" fill="none" stroke={nhanh} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.5" />
      {/* 4 bông hoa 5 cánh */}
      {bong.map((b, idx) => (
        <g key={idx} transform={`translate(${b.x} ${b.y})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy={-b.r * 0.58}
              rx={b.r * 0.36}
              ry={b.r * 0.56}
              fill={canh}
              fillOpacity="0.88"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r={b.r * 0.22} fill={nhi} />
        </g>
      ))}
      {/* Nụ hoa nhỏ */}
      <circle cx="116" cy="24" r="3.2" fill={canh} fillOpacity="0.8" />
      <circle cx="20" cy="78" r="2.8" fill={canh} fillOpacity="0.7" />
    </svg>
  );
}

/** Biểu trưng Linh Vật Đinh Mùi 2027 (Dê Vàng — Thiên Hà Thuỷ) phong cách khắc gỗ mạ vàng tối giản. */
export function BieuTrungDinhMui({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      {/* Vòng tròn hồi văn kép */}
      <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="1.6" strokeOpacity="0.85" />
      <circle cx="60" cy="60" r="47" fill="none" stroke={color} strokeWidth="0.9" strokeDasharray="4 3" strokeOpacity="0.6" />
      {/* Sóng Thiên Hà Thuỷ phía dưới */}
      <path d="M22,82 Q35,74 48,82 T74,82 T98,82" fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.7" />
      <path d="M28,90 Q42,83 56,90 T88,90" fill="none" stroke={color} strokeWidth="1.1" strokeOpacity="0.5" />
      {/* Hình bóng đầu Linh Vật Dê Đinh Mùi uốn sừng cân đối */}
      <path
        d="M44,44 C36,30 22,28 20,40 C19,48 27,52 33,47 C36,44 37,39 34,37"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M76,44 C84,30 98,28 100,40 C101,48 93,52 87,47 C84,44 83,39 86,37"
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M46,45 C52,40 68,40 74,45 L79,57 C80,64 74,73 60,76 C46,73 40,64 41,57 Z"
        fill={color}
        fillOpacity="0.18"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Tai thanh mảnh & vầng hào quang đỉnh */}
      <path d="M43,51 L33,55 L41,59" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M77,51 L87,55 L79,59" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="60" cy="24" r="3" fill={color} />
      <path d="M52,24 L42,24 M68,24 L78,24" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.75" />
    </svg>
  );
}

/** Con dấu triện son phong cách cổ điển ("ĐINH MÙI · 2027"). */
export function ConDauTrien({ className }: { className?: string }) {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded-md border border-[#f87171]/70 bg-[#991b1b]/90 px-2 py-1 text-[9px] font-bold leading-tight tracking-[0.16em] text-[#fef2f2] shadow-sm ${className ?? ""}`}
      aria-hidden
    >
      <span>ĐINH MÙI</span>
      <span className="text-[8px] font-medium tracking-[0.22em] text-[#fde68a]">2027</span>
    </div>
  );
}

/** Pháo hoa vàng kim & đỏ son (chế độ trang trí tĩnh hoặc bung nổ khi mở bao). */
export function PhaoHoaXuan({
  color,
  bungNo = false,
  className,
}: {
  color: string;
  bungNo?: boolean;
  className?: string;
}) {
  const goc = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <svg viewBox="0 0 120 120" className={`${bungNo ? "lx-phao-no" : "lx-sao-nhay"} ${className ?? ""}`} aria-hidden>
      {goc.map((deg) => (
        <g key={deg} transform={`rotate(${deg} 60 60)`}>
          <line x1="60" y1="42" x2="60" y2="16" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.9" />
          <circle cx="60" cy="11" r="2.4" fill="#fef08a" />
        </g>
      ))}
      <circle cx="60" cy="60" r="5" fill={color} fillOpacity="0.85" />
    </svg>
  );
}

/** 18 bông & cánh hoa mai / hoa đào rơi sinh động theo 3 lớp chiều sâu — toạ độ cố định 100% (không Math.random → 0 hydration mismatch). */
const CANH_ROI: { left: string; size: number; dur: string; delay: string; x: string; o: number; kieu: "bong" | "canh"; dao?: boolean }[] = [
  { left: "4%",  size: 16, dur: "3.4s", delay: "-0.3s", x: "30px",  o: 0.94, kieu: "bong" },
  { left: "11%", size: 12, dur: "4.3s", delay: "-2.1s", x: "-24px", o: 0.78, kieu: "canh", dao: true },
  { left: "18%", size: 15, dur: "3.1s", delay: "-1.4s", x: "26px",  o: 0.92, kieu: "canh" },
  { left: "24%", size: 18, dur: "3.8s", delay: "-3.0s", x: "-32px", o: 0.9,  kieu: "bong", dao: true },
  { left: "31%", size: 11, dur: "4.7s", delay: "-0.9s", x: "20px",  o: 0.72, kieu: "canh" },
  { left: "38%", size: 16, dur: "3.3s", delay: "-2.5s", x: "-26px", o: 0.92, kieu: "bong" },
  { left: "44%", size: 13, dur: "4.1s", delay: "-3.6s", x: "24px",  o: 0.84, kieu: "canh", dao: true },
  { left: "51%", size: 17, dur: "3.0s", delay: "-0.7s", x: "-28px", o: 0.95, kieu: "bong" },
  { left: "57%", size: 11, dur: "4.6s", delay: "-2.8s", x: "22px",  o: 0.74, kieu: "canh" },
  { left: "63%", size: 15, dur: "3.5s", delay: "-1.8s", x: "-22px", o: 0.88, kieu: "canh", dao: true },
  { left: "69%", size: 18, dur: "3.2s", delay: "-3.9s", x: "34px",  o: 0.94, kieu: "bong" },
  { left: "75%", size: 12, dur: "4.4s", delay: "-1.1s", x: "-20px", o: 0.76, kieu: "canh" },
  { left: "81%", size: 16, dur: "3.6s", delay: "-2.3s", x: "26px",  o: 0.9,  kieu: "bong", dao: true },
  { left: "87%", size: 14, dur: "3.0s", delay: "-0.5s", x: "-30px", o: 0.92, kieu: "canh" },
  { left: "93%", size: 15, dur: "4.0s", delay: "-3.3s", x: "20px",  o: 0.86, kieu: "bong" },
  { left: "27%", size: 10, dur: "4.9s", delay: "-4.2s", x: "18px",  o: 0.68, kieu: "canh" },
  { left: "54%", size: 13, dur: "3.7s", delay: "-1.6s", x: "-24px", o: 0.84, kieu: "canh", dao: true },
  { left: "78%", size: 11, dur: "4.5s", delay: "-3.7s", x: "22px",  o: 0.74, kieu: "canh" },
];

export function CanhHoaRoi({ mau }: { mau: string }) {
  const mauPhu = mau === "#fda4af" ? "#fde047" : "#fda4af";
  return (
    <div className="lx-san-hoa pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden data-testid="lx-hoa-roi">
      {CANH_ROI.map((c, i) => {
        const sac = c.dao ? mauPhu : mau;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            width={c.size}
            height={c.size}
            className="lx-canh-roi absolute top-0"
            style={{ left: c.left, "--lx-dur": c.dur, "--lx-delay": c.delay, "--lx-x": c.x, "--lx-o": c.o } as CSSProperties}
          >
            {c.kieu === "bong" ? (
              <g transform="translate(12 12)">
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse key={deg} cx="0" cy="-5.2" rx="3.1" ry="4.8" fill={sac} fillOpacity="0.92" transform={`rotate(${deg})`} />
                ))}
                <circle cx="0" cy="0" r="2.2" fill={c.dao ? "#f59e0b" : "#ea580c"} />
              </g>
            ) : (
              <path d="M12,2 C17,7 18,14 12,22 C6,14 7,7 12,2 Z" fill={sac} fillOpacity="0.9" />
            )}
          </svg>
        );
      })}
    </div>
  );
}
