"use client";
// LICH — nút nhỏ "Vào lịch" cho một mốc bất kỳ (Tarot: khoảng gợi ý · Kỳ Môn: giờ hợp việc · Chiêm tinh: ngày chạm đúng). Tệp .ics
// dựng ngay trên máy, không gửi gì đi, không lưu gì; chữ sự kiện là lời engine đã soạn (không tên, không câu hỏi người xem gõ).
import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import { D } from "@/components/khung/cau";
import { useNgonNgu } from "@/components/khung/NgonNgu";
import { ghi } from "@/lib/do-luong";
import { dungIcs, taiTepIcs, type SuKienLich } from "@/lib/ics";
import { appNhung } from "@/lib/trinh-duyet-nhung";
import { cn } from "@/lib/utils";

const VI = { nut: "Vào lịch", ghi_chu: "Nhịp gợi ý từ Hiểu Bản Thân để sắp việc, không phải dự báo.", xong: "Đã tải. Mở tệp để thêm vào lịch.",
    app: "Nếu chưa tải được, hãy mở trang bằng Chrome hoặc Safari.", loi: "Chưa tải được. Hãy thử bằng Chrome hoặc Safari." };

export interface MocLich { ma: string; tu: string; den?: string; gio?: SuKienLich["gio"]; ten: string; loi: string }

/** `duong` = đường dẫn của trang theo đúng ngôn ngữ đang xem. */
export function NutLich({ moc, moDun, duong, className, nhan }: { moc: MocLich[]; moDun: string; duong: string; className?: string; nhan?: string }) {
  const { ngonNgu } = useNgonNgu();
  const t = ngonNgu === "en" ? { nut: D("Add to calendar"), ghi_chu: D("A suggested rhythm from Hieuban to help you plan, not a prediction."), xong: D("Downloaded. Open the file to add it."),
    app: D("If nothing downloaded, open this page in Chrome or Safari."), loi: D("Download blocked. Please try Chrome or Safari.") } : VI;
  const [bao, setBao] = useState<"xong" | "app" | "loi" | null>(null);
  if (!moc.length) return null;
  const tai = () => {
    const url = `https://hieuban.com${duong}`;
    const ok = taiTepIcs(dungIcs(moc.map((m) => ({ uid: `${m.ma.replace(/[^a-zA-Z0-9._-]/g, "-")}@hieuban.com`, tu: m.tu, den: m.den, gio: m.gio, ten: m.ten,
      moTa: `${m.loi}\n\n${t.ghi_chu}\n${url}`, url }))), `hieuban-${moDun}-${moc[0]!.tu}.ics`);
    setBao(!ok ? "loi" : appNhung(navigator.userAgent) ? "app" : "xong");
    ghi("chart_interacted", { mo_dun: moDun, kind: "vao_lich", so_muc: moc.length });
  };
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-1 print:hidden", className)}>
      <button type="button" onClick={tai} data-testid="nut-lich" aria-label={nhan ? `${t.nut}: ${nhan}` : undefined}
        className="vung-cham inline-flex min-h-6 items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-xs text-fg-muted hover:border-gold/60 hover:text-fg">
        <CalendarPlus className="size-3.5" aria-hidden />{t.nut}
      </button>
      <span className="text-xs text-fg-muted" role="status">{bao ? t[bao] : ""}</span>
    </span>
  );
}
