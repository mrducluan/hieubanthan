"use client";
// Trang /huyen-hoc — hình đầu trang: các mảng (thần số, Tử vi, Bát tự, Phong thuỷ, Kinh Dịch, Nhân tướng, Tarot, Kỳ Môn, Chiêm tinh)
// xếp quanh Thái cực. Hình trang trí, không mang dữ liệu; mỗi mảng là một link tới công cụ.
import { HoaTietMang, type KieuMang } from "@/components/minh-hoa/TrangTri";
import { cn } from "@/lib/utils";
import { useDuong, useNgonNgu } from "@/components/khung/NgonNgu";

const tron = (cx: number, cy: number, r: number, g: number) => [cx + r * Math.cos(g), cy + r * Math.sin(g)] as const;

// Cùng thứ tự với thẻ bên dưới (lib/huyen-hoc.ts MANG_HH), xếp theo chiều kim đồng hồ từ đỉnh.
const NUT: { kieu: KieuMang; ten: string; en: string; href: string }[] = [
  { kieu: "than-so", ten: "Thần số", en: "Numerology", href: "/than-so" },
  { kieu: "tu-vi", ten: "Tử vi", en: "Zi Wei", href: "/tu-vi" },
  { kieu: "bat-tu", ten: "Bát tự", en: "BaZi", href: "/bat-tu" },
  { kieu: "phong-thuy", ten: "Phong thuỷ", en: "Feng Shui", href: "/phong-thuy" },
  { kieu: "kinh-dich", ten: "Kinh Dịch", en: "I Ching", href: "/kinh-dich" },
  { kieu: "nhan-tuong", ten: "Nhân tướng", en: "Face", href: "/nhan-tuong" },
  { kieu: "tarot", ten: "Tarot", en: "Tarot", href: "/tarot" },
  { kieu: "ky-mon", ten: "Kỳ Môn", en: "Qi Men", href: "/ky-mon" },
  { kieu: "chiem-tinh", ten: "Chiêm tinh", en: "Astrology", href: "/chiem-tinh" },
];

// Sao rải cố định (server và client vẽ giống nhau).
const SAO: [number, number, number][] = [
  [30, 46, 1.3], [92, 22, 0.9], [318, 30, 1.5], [382, 96, 1], [16, 214, 1.1], [388, 250, 1.4], [70, 372, 1],
  [300, 388, 1.2], [52, 140, 0.8], [360, 168, 0.8], [206, 12, 1], [16, 330, 0.9], [150, 52, 0.7], [250, 360, 0.7],
];

export function HinhNguMang({ className, dung }: { className?: string; dung?: boolean }) {
  const { ngonNgu } = useNgonNgu();
  const dg = useDuong();
  const en = ngonNgu === "en";
  const ds = en ? NUT.filter((n) => n.kieu !== "ky-mon") : NUT;
  const cx = 200, cy = 200, r = 136;
  const nut = ds.map((n, i) => {
    const g = -Math.PI / 2 + (2 * Math.PI * i) / ds.length;
    return { ...n, g, p: tron(cx, cy, r, g), lp: tron(cx, cy, r + 48, g) };
  });
  const diem = (k: number) => `${nut[k]!.p[0].toFixed(1)},${nut[k]!.p[1].toFixed(1)}`;
  const thuTu = en ? [0, 3, 6, 1, 4, 7, 2, 5] : [0, 4, 8, 3, 7, 2, 6, 1, 5];
  const sao = `M${thuTu.map(diem).join(" L")} Z`;
  const vach = Array.from({ length: 40 }, (_, k) => tron(cx, cy, r + 32, (k * Math.PI) / 20));
  return (
    <svg viewBox="-34 -18 468 444" data-testid="hinh-ngu-mang" aria-labelledby="nm-tieu-de"
      className={cn("h-auto w-full overflow-visible", className)}>
      <title id="nm-tieu-de">
        {en
          ? "Eight Eastern and Western self-understanding systems around a Taiji symbol: Numerology, Zi Wei Dou Shu, BaZi, Feng Shui, I Ching, Face Reading, Tarot, and Western Astrology"
          : "Chín mảng huyền học xếp quanh Thái cực: thần số, Tử vi, Bát tự, Phong thuỷ, Kinh Dịch, Nhân tướng, Tarot, Kỳ Môn, Chiêm tinh"}
      </title>
      <defs>
        <radialGradient id="nm-tinh-van" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: "rgb(var(--hinh-nen, var(--jade)))", stopOpacity: "var(--hinh-nen-a, 0.18)" }} />
          <stop offset="60%" style={{ stopColor: "rgb(var(--hinh-nen, var(--moon)))", stopOpacity: "var(--hinh-nen-b, 0.06)" }} />
          <stop offset="100%" style={{ stopColor: "rgb(var(--hinh-nen, var(--moon)))", stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="nm-quang" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgb(var(--gold))" stopOpacity="0.35" />
          <stop offset="100%" stopColor="rgb(var(--gold))" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nm-kim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(var(--kim-1, var(--gold)))" />
          <stop offset="45%" stopColor="rgb(var(--kim-2, var(--gold)))" />
          <stop offset="100%" stopColor="rgb(var(--kim-3, var(--gold)))" />
        </linearGradient>
        <radialGradient id="nm-nut" cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="rgb(var(--surface))" />
          <stop offset="100%" stopColor="rgb(var(--surface-2))" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={192} fill="url(#nm-tinh-van)" />
      {SAO.map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} className="animate-twinkle fill-fg/60" style={{ animationDelay: `${i * 0.4}s` }} />)}
      {/* vành la bàn xoay chậm */}
      <g className="svg-tam quay-cham" aria-hidden>
        <circle cx={cx} cy={cy} r={r + 32} className="fill-none stroke-gold/25" strokeWidth={1} />
        {vach.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={k % 8 === 0 ? 2.2 : k % 2 === 0 ? 1.1 : 0.6} className={k % 8 === 0 ? "fill-jade/80" : "fill-fg/35"} />)}
      </g>
      <g className="svg-tam quay-nguoc" aria-hidden>
        <circle cx={cx} cy={cy} r={r + 18} className="fill-none stroke-jade/25" strokeWidth={1} strokeDasharray="1 9" />
        <circle cx={cx} cy={cy} r={r + 18} className="fill-none stroke-moon/25" strokeWidth={1.4} strokeDasharray="36 110" strokeLinecap="round" />
      </g>
      <circle cx={cx} cy={cy} r={r} className="fill-none stroke-moon/25" strokeWidth={1} strokeDasharray="2 6" />
      <path d={sao} pathLength={1} className="net-ve fill-none" style={{ stroke: "rgb(var(--gold) / var(--hinh-net, 0.3))" }} strokeWidth={1} />
      <path d={sao} pathLength={1} className="dong-chay fill-none stroke-jade" strokeWidth={1.6} strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 4px rgb(var(--jade)))" }} aria-hidden />
      {/* Thái cực ở tâm: quầng thở + xoay rất chậm */}
      <circle cx={cx} cy={cy} r={72} fill="url(#nm-quang)" className="svg-tam tho-trang" />
      <g className="svg-tam quay-nguoc">
        <circle cx={cx} cy={cy} r={34} className="fill-surface stroke-gold/80" strokeWidth={1.5} />
        <path d={`M${cx},${cy - 34} A34,34 0 0 1 ${cx},${cy + 34} A17,17 0 0 1 ${cx},${cy} A17,17 0 0 0 ${cx},${cy - 34} Z`} fill="url(#nm-kim)" />
        <circle cx={cx} cy={cy - 17} r={5} fill="url(#nm-kim)" />
        <circle cx={cx} cy={cy + 17} r={5} className="fill-surface" />
      </g>
      {nut.map(({ kieu, ten, en: tenEn, href, p: [x, y], lp: [lx, ly] }, i) => {
        const anchor = Math.abs(lx - cx) < 28 ? "middle" : lx > cx ? "start" : "end";
        const dy = ly < cy - 110 ? -4 : ly > cy + 110 ? 12 : 5;
        const nhan = en ? tenEn : ten;
        return (
          <a key={kieu} href={dg(href)} aria-label={en ? `Open ${nhan}` : `Mở ${nhan}`} className="group/nut outline-none">
            <g className="svg-tam so-hien" style={{ animationDelay: `${0.2 + i * 0.14}s` }}>
              <g className="svg-tam nut-so">
                <circle cx={x} cy={y} r={31} fill="url(#nm-nut)" strokeWidth={1.5}
                  className="stroke-jade/55 group-hover/nut:stroke-jade group-focus-visible/nut:stroke-jade" />
                <circle cx={x} cy={y} r={36} fill="none" strokeWidth={2} className="stroke-transparent group-focus-visible/nut:stroke-jade" aria-hidden />
                <svg x={x - 23} y={y - 16} width={46} height={32} viewBox="0 0 120 80" aria-hidden><HoaTietMang kieu={kieu} dung={dung} /></svg>
                <text x={lx} y={ly + dy} textAnchor={anchor} className="fill-fg font-serif font-medium" fontSize={en ? 13 : 14.5} aria-hidden>{nhan}</text>
              </g>
            </g>
          </a>
        );
      })}
    </svg>
  );
}
