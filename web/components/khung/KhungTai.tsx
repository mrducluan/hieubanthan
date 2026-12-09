"use client";
import { useNgonNgu } from "@/components/khung/NgonNgu";

/** `nhan`: tên vùng cho trình đọc màn hình; tự động đổi sang "Loading" khi đang ở ngữ cảnh EN. */
export function KhungTai({ dong = 3, nhan }: { dong?: number; nhan?: string }) {
  const { ngonNgu } = useNgonNgu();
  const label = nhan ?? (ngonNgu === "en" ? "Loading" : "Đang tải");
  return (
    <div className="space-y-3" aria-busy="true" aria-label={label}>
      {Array.from({ length: dong }, (_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface/60" />
      ))}
    </div>
  );
}
