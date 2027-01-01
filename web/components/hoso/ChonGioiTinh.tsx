"use client";
// NHAP-CHUNG — giới tính: hai nút Nữ / Nam, một lần chạm (thay ô thả xuống phải mở rồi mới chọn). Dùng chung cho mọi form lá số.
// Không bao giờ chọn sẵn: bấm lướt với giá trị mặc định là ra lá số của người khác. `boDuoc` = chạm lại để bỏ (ô không bắt buộc).
import { cn } from "@/lib/utils";

export type GioiTinh = "nam" | "nu" | "";
export function ChonGioiTinh({ gia, doi, nhan = "Giới tính", chu = { nu: "Nữ", nam: "Nam" }, id, testId, lopNhan = "text-sm font-medium text-fg-muted", lopO = "h-12", boDuoc }: {
  gia: string; doi: (v: GioiTinh) => void; nhan?: string; chu?: Record<"nu" | "nam", string>; id?: string; testId?: string; lopNhan?: string; lopO?: string; boDuoc?: boolean;
}) {
  return (
    <div role="group" aria-label={nhan} id={id} data-testid={testId} data-gia-tri={gia} className="space-y-2">
      <p className={cn("block", lopNhan)} aria-hidden>{nhan}</p>
      <div className="grid grid-cols-2 gap-2">
        {(["nu", "nam"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={gia === v} data-gia-tri={v} onClick={() => doi(boDuoc && gia === v ? "" : v)}
            className={cn("rounded-xl border px-3 text-base text-fg transition-colors", lopO, gia === v ? "border-gold bg-gold/20 font-semibold" : "border-line bg-bg/60")}>{chu[v]}</button>
        ))}
      </div>
    </div>
  );
}
