// MH-1 — hình trang trí (không mang dữ liệu): bầu trời số ở trang chủ + hình nhỏ cho từng mảng.
// SVG nội dòng, màu theo token giao diện, không tải ảnh ngoài (hợp CSP), có <title> cho trình đọc màn hình.
import { cn } from "@/lib/utils";

const tron = (cx: number, cy: number, r: number, g: number) => [cx + r * Math.cos(g), cy + r * Math.sin(g)] as const;

// Sao rải cố định (không ngẫu nhiên → server và client vẽ giống nhau).
const SAO: [number, number, number][] = [
  [28, 40, 1.4], [70, 18, 1], [330, 26, 1.6], [380, 80, 1.1], [20, 230, 1.2], [385, 280, 1.5], [120, 370, 1],
  [280, 385, 1.3], [60, 130, 0.9], [372, 170, 0.9], [210, 10, 1.1], [14, 340, 1], [150, 60, 0.8], [300, 330, 0.8],
];

/** Trang chủ: vòng chín con số quanh mặt trăng khuyết, nối thành chòm sao — "con số nói gì về bạn".
 *  Chuyển động (chỉ CSS, tắt khi giảm chuyển động): hai vành sao xoay ngược chiều, sao chổi chạy quỹ đạo, chòm sao
 *  tự vẽ rồi có dòng sáng chạy dọc, chín số hiện lần lượt và sáng luân phiên, quầng trăng "thở", rê chuột số nổi lên. */
const CHIN_SO = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
/** `chu`: chữ trên vòng thay chín con số (UI-5: bản chữ Hán = 12 địa chi, bản Hàn = 10 thiên can — trang không có thần số học). `buoc` = nối cách
 *  mấy điểm, phải đi hết vòng (nguyên tố cùng nhau với số chữ). */
export function HinhBauTroi({ className, nhan, chu = CHIN_SO, buoc = 3 }: { className?: string; nhan?: string; chu?: string[]; buoc?: number }) {
  const cx = 200, cy = 200, r = 128, N = chu.length;
  const so = chu.map((n, i) => ({ n, p: tron(cx, cy, r, -Math.PI / 2 + (2 * Math.PI * i) / N) }));
  // Nét chòm sao nối các chữ. Chín con số nối theo ba nhóm 1-4-7 · 2-5-8 · 3-6-9.
  const chom = chu === CHIN_SO ? [1, 4, 7, 2, 5, 8, 3, 6, 9, 1] : Array.from({ length: N + 1 }, (_, i) => ((i * buoc) % N) + 1);
  const d = chom.map((n, i) => `${i ? "L" : "M"}${so[n - 1]!.p[0].toFixed(1)},${so[n - 1]!.p[1].toFixed(1)}`).join(" ");
  const vach = Array.from({ length: 36 }, (_, k) => tron(cx, cy, r + 46, (k * Math.PI) / 18));
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={nhan ?? "Minh hoạ: chín con số thần số học xếp thành vòng sao quanh vầng trăng"}
      className={cn("h-auto w-full overflow-visible", className)} data-testid="hinh-bau-troi">
      <title>{nhan ?? "Chín con số thần số học xếp thành vòng sao quanh vầng trăng"}</title>
      <defs>
        <radialGradient id="hq-trang" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgb(var(--gold))" stopOpacity="0.45" />
          <stop offset="100%" stopColor="rgb(var(--gold))" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hq-tinh-van" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: "rgb(var(--hinh-nen, var(--moon)))", stopOpacity: "var(--hinh-nen-a, 0.22)" }} />
          <stop offset="60%" style={{ stopColor: "rgb(var(--hinh-nen, var(--moon)))", stopOpacity: "var(--hinh-nen-b, 0.06)" }} />
          <stop offset="100%" style={{ stopColor: "rgb(var(--hinh-nen, var(--moon)))", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="hq-duoi" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgb(var(--jade))" stopOpacity="0" />
          <stop offset="100%" stopColor="rgb(var(--gold))" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="hq-kim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(var(--kim-1, var(--gold)))" />
          <stop offset="45%" stopColor="rgb(var(--kim-2, var(--gold)))" />
          <stop offset="100%" stopColor="rgb(var(--kim-3, var(--gold)))" />
        </linearGradient>
        <radialGradient id="hq-so" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="rgb(var(--surface))" />
          <stop offset="100%" stopColor="rgb(var(--surface-2))" />
        </radialGradient>
        <mask id="hq-trang-khuyet">
          <rect x="0" y="0" width="400" height="400" fill="white" />
          <circle cx={cx + 15} cy={cy - 10} r={34} fill="black" />
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={190} fill="url(#hq-tinh-van)" />
      {SAO.map(([x, y, rr], i) => <circle key={i} cx={x} cy={y} r={rr} className="animate-twinkle fill-fg/70" style={{ animationDelay: `${i * 0.45}s` }} />)}
      {/* vành ngoài: vạch chia như mặt la bàn, xoay chậm */}
      <g className="svg-tam quay-cham" aria-hidden>
        <circle cx={cx} cy={cy} r={r + 46} className="fill-none stroke-gold/25" strokeWidth={1} />
        {vach.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={k % 9 === 0 ? 2.2 : k % 3 === 0 ? 1.3 : 0.7} className={k % 9 === 0 ? "fill-gold/80" : "fill-fg/40"} />)}
      </g>
      <g className="svg-tam quay-nguoc" aria-hidden>
        <circle cx={cx} cy={cy} r={r + 28} className="fill-none stroke-jade/25" strokeWidth={1} strokeDasharray="1 9" />
        <circle cx={cx} cy={cy} r={r + 28} className="fill-none stroke-moon/25" strokeWidth={1.4} strokeDasharray="40 120" strokeLinecap="round" />
      </g>
      <circle cx={cx} cy={cy} r={r} className="fill-none stroke-moon/25" strokeWidth={1} strokeDasharray="2 6" />
      {/* sao chổi chạy trên quỹ đạo các con số */}
      <g className="svg-tam quy-dao" aria-hidden>
        <circle cx={cx} cy={cy} r={r + 28} fill="none" stroke="none" />
        <path d={`M${cx - 70} ${cy - r - 28 + 20} Q ${cx - 30} ${cy - r - 28 + 2} ${cx} ${cy - r - 28}`} fill="none" stroke="url(#hq-duoi)" strokeWidth={2} strokeLinecap="round" />
        <circle cx={cx} cy={cy - r - 28} r={3} fill="rgb(var(--jade))" style={{ filter: "drop-shadow(0 0 6px rgb(var(--jade)))" }} />
      </g>
      <path d={d} pathLength={1} className="net-ve fill-none" style={{ stroke: "rgb(var(--gold) / var(--hinh-net, 0.35))" }} strokeWidth={1} />
      <path d={d} pathLength={1} className="dong-chay fill-none stroke-jade" strokeWidth={1.6} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 4px rgb(var(--jade)))" }} aria-hidden />
      <circle cx={cx} cy={cy} r={84} fill="url(#hq-trang)" className="svg-tam tho-trang" />
      {/* trăng khuyết cắt bằng SVG mask trong suốt → không tạo đĩa đục che nền sáng macOS */}
      <circle cx={cx} cy={cy} r={40} fill="url(#hq-kim)" mask="url(#hq-trang-khuyet)" />
      {so.map(({ n, p: [x, y] }, i) => (
        <g key={n} className="svg-tam so-hien" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
          <g className="svg-tam nut-so">
            <circle cx={x} cy={y} r={20} fill="url(#hq-so)" className="stroke-gold/60" strokeWidth={1.4} />
            {/* vành sáng luân phiên: chỉ đổi opacity (mặc định ẩn → giảm chuyển động vẫn đủ hình) */}
            <circle cx={x} cy={y} r={20} fill="none" stroke="rgb(var(--jade))" strokeWidth={1.6} opacity={0} className="so-luot"
              style={{ animationDelay: `${2 + i}s`, filter: "drop-shadow(0 0 6px rgb(var(--jade)))" }} aria-hidden />
            <text x={x} y={y + 7} textAnchor="middle" className="fill-fg font-serif" fontSize={20}>{n}</text>
          </g>
        </g>
      ))}
    </svg>
  );
}

export type KieuMang = "than-so" | "tu-vi" | "kinh-dich" | "bat-tu" | "phong-thuy" | "nhan-tuong" | "tarot" | "ky-mon" | "chiem-tinh" | "chi-tay";
export const MOI_KIEU_MANG: readonly KieuMang[] = ["than-so", "tu-vi", "kinh-dich", "bat-tu", "phong-thuy", "nhan-tuong", "tarot", "ky-mon", "chiem-tinh"];

/** Hình nhỏ cho thẻ từng mảng (thay icon chung chung). */
export function HinhMang({ kieu, className, dung }: { kieu: KieuMang; className?: string; dung?: boolean }) {
  return (
    <svg viewBox="0 0 120 80" aria-hidden className={cn("h-16 w-auto", className)}>
      <HoaTietMang kieu={kieu} dung={dung} />
    </svg>
  );
}

/** SEO-SR: bộ hoạ tiết dùng chung cho trang lặp nhiều hình mảng (/huyen-hoc ~60 hình, trang chủ, thư viện kiến thức).
 *  Mỗi hoạ tiết vẽ MỘT lần trong <symbol>, các chỗ dùng chỉ là <use href="#ht-…"> — HTML và dữ liệu RSC (bị chép lại cả
 *  cây trang) đều nhẹ đi; hình hiển thị y hệt (CSS .hoa-tiet áp lên phần tử gốc trong symbol, bản dùng thừa hưởng).
 *  Trang dùng `dung` thì PHẢI đặt <BoHoaTiet ds={…}/> đủ các kiểu nó dùng (một lần, đầu trang). */
export function BoHoaTiet({ ds }: { ds: readonly KieuMang[] }) {
  return (
    <svg aria-hidden width="0" height="0" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        {[...new Set(ds)].map((k) => (
          <symbol key={k} id={`ht-${k}`} viewBox="0 0 120 80"><HoaTietMang kieu={k} /></symbol>
        ))}
      </defs>
    </svg>
  );
}

/** Nét vẽ của hình mảng (hệ toạ độ 120×80) — để lồng vào hình lớn hơn (vd hình năm mảng ở /huyen-hoc). */
export function HoaTietMang({ kieu, dung }: { kieu: KieuMang; dung?: boolean }) {
  // SEO-SR: `dung` → chỉ trỏ tới symbol của <BoHoaTiet> trên cùng trang.
  if (dung) return <use href={`#ht-${kieu}`} width="120" height="80" />;
  // .hoa-tiet: lớp ánh kim cho phần tô vàng + nét đậm hơn ở nền Sáng (globals.css, UI-V2c).
  return <g className="hoa-tiet">
    {kieu === "tu-vi" && <LaSoNho />}
    {kieu === "kinh-dich" && <QueNho />}
    {kieu === "bat-tu" && <TruNho />}
    {kieu === "phong-thuy" && <BatQuaiNho />}
    {kieu === "than-so" && <SoNho />}
    {kieu === "nhan-tuong" && <MatNho />}
    {kieu === "chi-tay" && <TayNho />}
    {kieu === "tarot" && <LaNho />}
    {kieu === "ky-mon" && <BanKyMonNho />}
    {kieu === "chiem-tinh" && <VongSaoNho />}
  </g>;
}

function TayNho() {   // BA-8: lòng bàn tay với ba đường chỉ lớn (Tâm, Trí, Sinh) — hình trang trí, không phải bàn tay của ai
  return <>
    <path d="M44,74 C40,66 36,58 30,50 C26,45 30,41 35,44 L43,51 V20 C43,14 50,14 50,20 V12 C50,6 57.5,6 57.5,12 V11 C57.5,5 65,5 65,11 V17 C65,11 72,11 72,17 V48 C72,60 70,66 68,74"
      className="fill-gold/[0.06] stroke-gold/70" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M50,20 V37 M57.5,12 V36 M65,17 V37" className="fill-none stroke-gold/35" strokeWidth={1} strokeLinecap="round" />
    <path d="M71,46 C65,47 60,46 54,41" className="fill-none stroke-moon" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M45,47 C53,48 60,51 68,57" className="fill-none stroke-jade" strokeWidth={1.5} strokeLinecap="round" />
    <path d="M45,46 C54,52 57,60 53,72" className="fill-none stroke-gold" strokeWidth={1.7} strokeLinecap="round" />
  </>;
}

function VongSaoNho() {   // CHANG-4: vòng hoàng đạo 12 ô, ba điểm sáng (Mặt Trời vàng, Mặt Trăng bạc, cung Mọc ngọc) — hình trang trí
  const vach = Array.from({ length: 12 }, (_, i) => {
    const g = -Math.PI / 2 + (Math.PI * i) / 6;
    return [tron(60, 40, 22, g), tron(60, 40, 34, g)] as const;
  });
  const cham: [number, string][] = [[1, "fill-gold"], [5, "fill-moon"], [8, "fill-jade"]];
  return <>
    <circle cx={60} cy={40} r={34} className="fill-none stroke-gold/60" strokeWidth={1.4} />
    <circle cx={60} cy={40} r={22} className="fill-none stroke-gold/35" strokeWidth={1} />
    {vach.map(([[x1, y1], [x2, y2]], i) => <line key={i} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={x2.toFixed(1)} y2={y2.toFixed(1)}
      className="stroke-gold/40" strokeWidth={1} />)}
    {cham.map(([i, lop]) => { const [x, y] = tron(60, 40, 28, -Math.PI / 2 + (Math.PI * (i + 0.5)) / 6);
      return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={3.2} className={lop} />; })}
    <circle cx={60} cy={40} r={6} className="fill-gold/30 stroke-gold" strokeWidth={1} />
  </>;
}

function BanKyMonNho() {   // KM-3: bàn chín ô (Lạc thư) — ô giữa sáng, ba ô trên là ba cửa thuận; vạch tám hướng quanh bàn
  const o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    o.push(<rect key={`${r}${c}`} x={39 + c * 14} y={19 + r * 14} width={13} height={13} rx={1.5}
      className={r === 1 && c === 1 ? "fill-gold/40 stroke-gold" : r === 0 ? "fill-jade/25 stroke-jade/70" : "fill-none stroke-gold/45"} strokeWidth={1} />);
  }
  const v = Array.from({ length: 8 }, (_, i) => {
    const g = -Math.PI / 2 + (Math.PI * i) / 4;
    return [tron(60, 40, 31, g), tron(60, 40, 37, g)] as const;
  });
  return <>
    <circle cx={60} cy={40} r={34} className="fill-none stroke-gold/30" strokeWidth={1} />
    {v.map(([[x1, y1], [x2, y2]], i) => <line key={i} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={x2.toFixed(1)} y2={y2.toFixed(1)}
      className={i === 0 ? "stroke-gold" : "stroke-gold/50"} strokeWidth={i === 0 ? 2 : 1.2} strokeLinecap="round" />)}
    {o}
  </>;
}

function LaNho() {    // TR-1: ba lá bài xoè quạt, lá giữa ngửa có ngôi sao (không phải tranh của bộ bài nào)
  return <>
    <rect x={30} y={18} width={30} height={48} rx={4} transform="rotate(-16 45 60)" className="fill-bg stroke-gold/60" strokeWidth={1.4} />
    <rect x={60} y={18} width={30} height={48} rx={4} transform="rotate(16 75 60)" className="fill-bg stroke-gold/60" strokeWidth={1.4} />
    <rect x={45} y={12} width={30} height={50} rx={4} className="fill-surface-2 stroke-gold" strokeWidth={1.6} />
    <path d="M60,22 L62.5,29 L70,29.5 L64,34 L66,41 L60,37 L54,41 L56,34 L50,29.5 L57.5,29 Z" className="fill-gold" />
    <path d="M52,50 H68 M54,55 H66" className="stroke-moon/70" strokeWidth={1.2} strokeLinecap="round" />
  </>;
}

function MatNho() {    // NT-1: gương mặt giản lược — khung mặt, ba vạch tam đình, mắt mũi miệng (không phải mặt ai)
  return <>
    <path d="M60,6 C40,6 28,24 28,42 C28,60 44,76 60,76 C76,76 92,60 92,42 C92,24 80,6 60,6 Z" className="fill-none stroke-gold/70" strokeWidth={1.4} />
    <path d="M30,30 H90 M30,48 H90" className="stroke-jade/50" strokeWidth={1} strokeDasharray="2 3" />
    <path d="M42,36 Q48,32 54,36 M66,36 Q72,32 78,36" className="fill-none stroke-gold" strokeWidth={1.6} strokeLinecap="round" />
    <circle cx={48} cy={38.5} r={1.6} className="fill-gold" /><circle cx={72} cy={38.5} r={1.6} className="fill-gold" />
    <path d="M60,40 L57,52 Q60,54 63,52 Z" className="fill-none stroke-gold/80" strokeWidth={1.2} strokeLinejoin="round" />
    <path d="M51,62 Q60,67 69,62" className="fill-none stroke-cinnabar/80" strokeWidth={1.8} strokeLinecap="round" />
    <path d="M28,40 Q22,42 26,50 M92,40 Q98,42 94,50" className="fill-none stroke-gold/50" strokeWidth={1.2} />
  </>;
}

function LaSoNho() {   // khung 12 cung (4×4, bỏ ô giữa) + ngôi sao ở giữa
  const o = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    if (r > 0 && r < 3 && c > 0 && c < 3) continue;
    o.push(<rect key={`${r}${c}`} x={22 + c * 19} y={2 + r * 19} width={18} height={18} rx={2}
      className={r === 0 && c === 2 ? "fill-gold/30 stroke-gold" : "fill-none stroke-gold/40"} strokeWidth={1} />);
  }
  const p = Array.from({ length: 10 }, (_, i) => tron(60, 40, i % 2 ? 6 : 14, -Math.PI / 2 + (Math.PI * i) / 5));
  return <>{o}<path d={p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ") + "Z"} className="fill-gold" /></>;
}

function QueNho() {    // quẻ Thái (☷ trên ☰ dưới) — trời đất giao hoà
  const hao = [0, 0, 0, 1, 1, 1];
  return <>{hao.map((h, i) => h
    ? <rect key={i} x={30} y={6 + i * 12} width={60} height={7} rx={1.5} className="fill-gold" />
    : <g key={i}><rect x={30} y={6 + i * 12} width={26} height={7} rx={1.5} className="fill-gold/80" /><rect x={64} y={6 + i * 12} width={26} height={7} rx={1.5} className="fill-gold/80" /></g>)}</>;
}

function TruNho() {    // bốn trụ: can trên, chi dưới
  const mau = ["fill-jade/70", "fill-cinnabar/70", "fill-gold/70", "fill-moon/70"];
  return <>{[0, 1, 2, 3].map((i) => (
    <g key={i}>
      <rect x={16 + i * 23} y={6} width={18} height={30} rx={3} className={mau[i]} />
      <rect x={16 + i * 23} y={40} width={18} height={34} rx={3} className="fill-none stroke-gold/50" strokeWidth={1} />
    </g>))}</>;
}

function BatQuaiNho() { // bát quái + kim la bàn
  const p = Array.from({ length: 8 }, (_, i) => tron(60, 40, 34, -Math.PI / 2 + (Math.PI * i) / 4 + Math.PI / 8));
  return <>
    <path d={p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ") + "Z"} className="fill-none stroke-gold/60" strokeWidth={1.2} />
    <circle cx={60} cy={40} r={20} className="fill-none stroke-jade/50" strokeWidth={1} />
    <path d="M60,22 L64,40 L60,58 L56,40 Z" className="fill-cinnabar/80" />
    <path d="M60,22 L64,40 L56,40 Z" className="fill-gold" />
  </>;
}

function SoNho() {
  const p = Array.from({ length: 9 }, (_, i) => tron(60, 40, 30, -Math.PI / 2 + (2 * Math.PI * i) / 9));
  return <>
    <circle cx={60} cy={40} r={30} className="fill-none stroke-gold/30" strokeWidth={1} />
    {p.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} className="fill-gold" />)}
    <text x={60} y={48} textAnchor="middle" className="fill-fg font-serif" fontSize={22}>7</text>
  </>;
}

/** Chuyển sắc ánh kim dùng chung cho icon mảng (`fill: url(#hbt-kim)` trong globals.css) — đặt một lần ở layout. */
export function DinhNghiaKim() {
  return (
    <svg aria-hidden width="0" height="0" focusable="false" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        <linearGradient id="hbt-kim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgb(var(--kim-1, var(--gold)))" />
          <stop offset="45%" stopColor="rgb(var(--kim-2, var(--gold)))" />
          <stop offset="100%" stopColor="rgb(var(--kim-3, var(--gold)))" />
        </linearGradient>
      </defs>
    </svg>
  );
}
