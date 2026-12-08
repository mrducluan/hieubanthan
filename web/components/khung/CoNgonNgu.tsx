import { cn } from "@/lib/utils";

/** Cờ Việt Nam (24x16) — viền mảnh để nổi rõ trên cả nền tối và sáng. */
export function CoVietNam({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-6 shrink-0 overflow-hidden rounded-[3px] border border-line/60", className)}
    >
      <rect width="24" height="16" fill="#DA251D" />
      <polygon
        points="12,3.2 13.08,6.52 16.56,6.52 13.74,8.57 14.82,11.88 12,9.83 9.18,11.88 10.26,8.57 7.44,6.52 10.92,6.52"
        fill="#FFCD00"
      />
    </svg>
  );
}

const CAC_SOC_DO = [0, 2, 4, 6, 8, 10, 12];
const CAC_SAO_US: readonly [number, number][] = [
  [2.0, 2.0], [5.1, 2.0], [8.2, 2.0],
  [3.55, 4.3], [6.65, 4.3],
  [2.0, 6.6], [5.1, 6.6], [8.2, 6.6],
];

/** Cờ Hoa Kỳ (24x16) — không dùng clipPath id để tránh trùng id khi xuất hiện nhiều lần trên trang. */
export function CoTiengAnh({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 16"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-6 shrink-0 overflow-hidden rounded-[3px] border border-line/60", className)}
    >
      <rect width="24" height="16" fill="#FFFFFF" />
      {CAC_SOC_DO.map((i) => (
        <rect
          key={i}
          y={((i * 16) / 13).toFixed(2)}
          width="24"
          height={(16 / 13).toFixed(2)}
          fill="#B31942"
        />
      ))}
      <rect width="10.2" height="8.62" fill="#0A3161" />
      {CAC_SAO_US.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={0.55} fill="#FFFFFF" />
      ))}
    </svg>
  );
}

/** Biểu tượng cờ chuyển sang ngôn ngữ đích (`vi` hoặc `en`). */
export function CoNgonNgu({ sang, className }: { sang: "vi" | "en"; className?: string }) {
  return sang === "vi" ? <CoVietNam className={className} /> : <CoTiengAnh className={className} />;
}
