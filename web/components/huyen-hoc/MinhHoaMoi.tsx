"use client";
// Hình minh hoạ tĩnh của khối mời lập lá số (tách từ MoiLapLaSo để bản dùng kho lời riêng — UI-5 — dùng chung mà không kéo form hồ sơ).
// Hình không mang dữ liệu của ai; chữ đọc ở lib/chu/giao-dien.ts (khoá moi.*).
import { useChuGiaoDien } from "@/components/khung/chu-giao-dien";
import { cn } from "@/lib/utils";

// Thần số: bốn ô số cốt lõi (dấu "?" — chưa phải số của ai), ô Đường đời sáng; dưới là hai cột 3 điểm mạnh / 3 điểm mù.
export function MinhHoaThanSo() {
  const { c } = useChuGiaoDien();
  const o = ["ts_duong_doi", "ts_su_menh", "ts_linh_hon", "ts_nhan_cach"].map((k) => c(`moi.${k}`));
  return (
    <svg viewBox="0 0 260 136" className="w-full max-w-sm" aria-hidden>
      {o.map((t, i) => (
        <g key={t}>
          <rect x={4 + i * 64} y={4} width={56} height={64} rx={12} className={cn(i === 0 ? "fill-gold/20 stroke-gold" : "fill-surface/60 stroke-line")} strokeWidth={i === 0 ? 1.4 : 0.8} />
          <text x={32 + i * 64} y={44} textAnchor="middle" className={cn("font-serif text-[26px]", i === 0 ? "fill-gold-chu" : "fill-fg-muted")}>?</text>
          <text x={32 + i * 64} y={60} textAnchor="middle" className="fill-fg-faint text-[7.5px]">{t}</text>
        </g>
      ))}
      {[["ts_manh", "fill-jade/25 stroke-jade/70", "fill-jade"], ["ts_mu", "fill-gold/10 stroke-gold/50", "fill-gold"]].map(([k, khung, chu], cot) => (
        <g key={k}>
          <text x={4 + cot * 130} y={86} className={cn("text-[8.5px]", chu)}>{c(`moi.${k}`)}</text>
          {[0, 1, 2].map((r) => <rect key={r} x={4 + cot * 130} y={92 + r * 14} width={118 - r * 18} height={9} rx={4.5} className={khung} strokeWidth={0.7} />)}
        </g>
      ))}
    </svg>
  );
}

// CD-1: ma trận mảng × cách nhìn (3 cột, 4 dòng), ô "cùng thấy" sáng — hình tĩnh, không phải của ai.
export function MinhHoaBaCach() {
  // CD-3: bản đồ nét (mỗi ô một cách xem, đứng về một phía của cặp nét). Chữ là khoá lib/chu/giao-dien.ts (moi.cd_*).
  const { c } = useChuGiaoDien();
  const dong: [string, string, number, number][] = [["cd_nhanh", "cd_chac", 3, 1], ["cd_mo", "cd_kin", 1, 2], ["cd_doi", "cd_ben", 2, 2], ["cd_thang", "cd_kheo", 0, 3]];
  return (
    <svg viewBox="0 0 240 128" className="w-full max-w-sm" aria-hidden>
      <line x1={120} y1={6} x2={120} y2={122} className="stroke-gold/60" strokeWidth={1.2} />
      {dong.map(([a, b, so, sp], r) => (
        <g key={a}>
          <text x={4} y={24 + r * 30} className={cn("text-[9px]", so > sp ? "fill-fg font-semibold" : "fill-fg-muted")}>{c(`moi.${a}`)}</text>
          <text x={236} y={24 + r * 30} textAnchor="end" className={cn("text-[9px]", sp > so ? "fill-fg font-semibold" : "fill-fg-muted")}>{c(`moi.${b}`)}</text>
          {Array.from({ length: so }, (_, i) => <rect key={`t${i}`} x={104 - i * 14} y={14 + r * 30} width={11} height={14} rx={3} className={so >= sp ? "fill-gold/35 stroke-gold" : "fill-surface stroke-line"} strokeWidth={0.8} />)}
          {Array.from({ length: sp }, (_, i) => <rect key={`p${i}`} x={125 + i * 14} y={14 + r * 30} width={11} height={14} rx={3} className={sp >= so ? "fill-gold/35 stroke-gold" : "fill-surface stroke-line"} strokeWidth={0.8} />)}
        </g>
      ))}
    </svg>
  );
}

// Hình minh hoạ tĩnh: khung 12 cung (vòng ngoài lưới 4×4), cung Mệnh sáng, tam phương nối tới hai cung tam hợp.
const CUNG = [
  // [cột, hàng, tên] — vòng 12 cung theo chiều kim đồng hồ từ góc dưới trái (Dần) như lá số in.
  // EN-ALL: tên là khoá chữ lib/chu/giao-dien.ts (moi.tv_*).
  [0, 3, "menh"], [0, 2, "phu_mau"], [0, 1, "phuc_duc"], [0, 0, "dien_trach"], [1, 0, "quan_loc"], [2, 0, "no_boc"],
  [3, 0, "thien_di"], [3, 1, "tat_ach"], [3, 2, "tai_bach"], [3, 3, "tu_tuc"], [2, 3, "phu_the"], [1, 3, "huynh_de"],
] as const;

export function MinhHoaTuVi() {
  const { c } = useChuGiaoDien();
  const o = 58, w = 54, h = 40;
  const tam = (cot: number, hang: number) => [cot * o + w / 2 + 4, hang * (h + 4) + h / 2 + 4] as const;
  const [mx, my] = tam(0, 3), [qx, qy] = tam(1, 0), [tx, ty] = tam(3, 2);
  return (
    <svg viewBox="0 0 240 184" className="w-full max-w-sm" aria-hidden>
      {CUNG.map(([cot, hang, ma]) => {
        const menh = ma === "menh", sang = ma === "quan_loc" || ma === "tai_bach", ten = c(`moi.tv_${ma}`);
        return (
          <g key={ma}>
            <rect x={cot * o + 4} y={hang * (h + 4) + 4} width={w} height={h} rx={6}
              className={cn(menh ? "fill-gold/20 stroke-gold" : sang ? "fill-gold/[0.07] stroke-gold/50" : "fill-surface/60 stroke-line")} strokeWidth={menh ? 1.4 : 0.8} />
            <text x={cot * o + 4 + w / 2} y={hang * (h + 4) + 4 + h / 2 + 3.5} textAnchor="middle"
              className={cn("text-[8.5px]", menh ? "fill-gold font-semibold" : "fill-fg-muted")}>{ten}</text>
          </g>
        );
      })}
      <polygon points={`${mx},${my} ${qx},${qy} ${tx},${ty}`} className="fill-gold/[0.06] stroke-gold/60" strokeWidth={0.8} strokeDasharray="3 2" />
      <rect x={64} y={72} width={112} height={38} rx={8} className="fill-bg/90" />
      <text x={120} y={86} textAnchor="middle" className="fill-fg font-serif text-[11px]">{c("moi.tv_giua")}</text>
      <text x={120} y={102} textAnchor="middle" className="fill-fg-faint text-[8px]">{c("moi.tv_giua_phu")}</text>
    </svg>
  );
}

// Bốn trụ (dấu hỏi — chữ của bạn) + năm cột ngũ hành thừa / thiếu.
export function MinhHoaBatTu() {
  const { c, en } = useChuGiaoDien();
  const tru = ["mh_nam", "mh_thang", "mh_ngay", "mh_gio"].map((k) => c(`moi.${k}`));
  const hanh = ([["mh_kim", 0.35], ["mh_moc", 0.8], ["mh_thuy", 0.2], ["mh_hoa", 0.55], ["mh_tho", 0.65]] as const).map(([k, v]) => [c(`moi.${k}`), v] as const);
  return (
    <svg viewBox="0 0 260 130" className="w-full max-w-sm" aria-hidden>
      {tru.map((t, i) => (
        <g key={t}>
          <rect x={4 + i * 34} y={18} width={30} height={92} rx={6} className={cn(i === 2 ? "fill-gold/20 stroke-gold" : "fill-surface/60 stroke-line")} strokeWidth={i === 2 ? 1.4 : 0.8} />
          <text x={19 + i * 34} y={12} textAnchor="middle" className="fill-fg-faint text-[8px]">{t}</text>
          <text x={19 + i * 34} y={52} textAnchor="middle" className={cn("font-serif text-[16px]", i === 2 ? "fill-gold-chu" : "fill-fg-muted")}>?</text>
          <text x={19 + i * 34} y={88} textAnchor="middle" className={cn("font-serif text-[16px]", i === 2 ? "fill-gold-chu" : "fill-fg-muted")}>?</text>
        </g>
      ))}
      {hanh.map(([t, v], i) => (
        <g key={t}>
          <rect x={156 + i * 20} y={110 - v * 88} width={13} height={v * 88} rx={3} className={cn(v < 0.3 ? "fill-moon/50" : "fill-gold/60")} />
          <text x={162.5 + i * 20} y={124} textAnchor="middle" className={cn("fill-fg-faint", en ? "text-[5.5px]" : "text-[7.5px]")}>{t}</text>
        </g>
      ))}
    </svg>
  );
}
