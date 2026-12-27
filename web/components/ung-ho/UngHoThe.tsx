"use client";
// Thẻ nhỏ "Ủng hộ nhà phát triển" — phần hiển thị dùng chung (UngHoNho phía máy chủ kiểm env rồi gọi; khối "Đọc tiếp"
// cuối phần xem gọi khi máy chủ báo có ví/tài khoản ủng hộ). `tu`: mã trang để đo donate_cta_clicked (chỉ mã).
import Link from "@/components/khung/Lien";
import { HeartHandshake } from "lucide-react";
import { ghi } from "@/lib/do-luong";
import { duongTheo, type NgonNgu } from "@/lib/duong-en";
import { useNgonNgu } from "@/components/khung/NgonNgu";

// Quà tặng tự nguyện: không đổi Sao, không kèm quyền lợi — lời mời phải nói đúng như vậy ở mọi ngôn ngữ.
const CHU: Record<NgonNgu, { truoc: string; nhan: string; sau: string; nut: string }> = {
  vi: { truoc: "Hiểu Bản Thân miễn phí phần lớn công cụ và do một nhóm nhỏ phát triển. Nếu thấy hữu ích, bạn có thể ",
    nhan: "ủng hộ đội ngũ", sau: " để có thêm động lực làm tiếp.", nut: "Ủng hộ →" },
  en: { truoc: "Hieuban is free to use here and made by a small team. If it helped you, you can ",
    nhan: "leave a voluntary gift", sau: ". It doesn't unlock anything — it just keeps us going.", nut: "Support us →" },
};

export function UngHoThe({ className = "", tu }: { className?: string; tu?: string }) {
  const { ngonNgu } = useNgonNgu();
  const c = CHU[ngonNgu];
  return (
    <aside className={`flex flex-col items-start gap-3 rounded-2xl border border-line/70 p-5 text-sm sm:flex-row sm:items-center ${className}`} data-testid="ung-ho-nho">
      <HeartHandshake className="size-6 shrink-0 text-gold" aria-hidden />
      <p className="flex-1 text-fg-muted">{c.truoc}<b className="text-fg">{c.nhan}</b>{c.sau}</p>
      <Link href={duongTheo(ngonNgu, "/ung-ho")} className="shrink-0 font-medium text-gold hover:underline" onClick={() => ghi("donate_cta_clicked", { tu: tu ?? "khac" })}>{c.nut}</Link>
    </aside>
  );
}
