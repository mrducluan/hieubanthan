"use client";
// LANG-1 — nhớ lựa chọn ngôn ngữ: người đã bấm cờ EN ở lần trước, quay lại bản Việt (gõ hieuban.com, link cũ) thấy một thẻ nhỏ
// "Continue in English →" tới ĐÚNG trang tương đương. Không chuyển hướng (Google khuyên không tự chuyển hướng theo ngôn ngữ).
// Chạy ở trình duyệt từ localStorage — KHÔNG đọc cookie ở máy chủ, vì HTML trang công khai được CDN cache chung cho mọi người
// (Q-I3) nên bản dựng ở máy chủ không được phụ thuộc người xem. Thẻ nổi (fixed) nên không làm xô bố cục (CLS 0).
// Người đã chọn VI ở cờ (KHOA_NGON_NGU = "vi") không bao giờ thấy; đóng thẻ = nhớ trong phiên.
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { KHOA_NGON_NGU } from "./NutDoiNgonNgu";
import { Co } from "./DoiNgonNgu";

const KHOA_AN = "hbt.goi_y_ngon_ngu.an";

export function GoiYNgonNguDaChon({ href }: { href: string }) {
  const [hien, setHien] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem(KHOA_NGON_NGU) !== "en" || sessionStorage.getItem(KHOA_AN)) return;
      // Dải "Read it in English" theo trình duyệt (GoiYTiengAnh) đã hiện thì không chồng thêm thẻ thứ hai.
      if (document.querySelector("[data-testid=goi-y-tieng-anh]")) return;
      setHien(true);
      ghi("chart_interacted", { kind: "goi_y_ngon_ngu_nho_hien" });
    } catch { /* localStorage bị chặn: không gợi ý */ }
  }, [href]);
  if (!hien) return null;
  const dong = () => { try { sessionStorage.setItem(KHOA_AN, "1"); } catch { /* bỏ qua */ } setHien(false); };
  return (
    <div role="region" aria-label="English edition" lang="en" data-testid="goi-y-ngon-ngu-nho"
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full border border-gold/40 bg-surface/95 py-1.5 pl-3 pr-1.5 text-sm text-fg shadow-lg backdrop-blur lg:bottom-6">
      <Co ma="en" />
      <a href={href} hrefLang="en" className="font-medium text-gold underline-offset-4 hover:underline"
        onClick={() => { try { localStorage.setItem(KHOA_NGON_NGU, "en"); } catch { /* bỏ qua */ } ghi("chart_interacted", { kind: "goi_y_ngon_ngu_nho_bam" }); }}>Continue in English →</a>
      <button type="button" onClick={dong} aria-label="Dismiss" className="grid size-8 shrink-0 place-items-center rounded-full text-fg-muted hover:bg-bg-2 hover:text-fg">
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
