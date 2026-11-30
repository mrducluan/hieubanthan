"use client";
// BLOG-14 — dòng "của riêng bạn" trong kệ / dải Mùa Tết: có hồ sơ trên máy thì dẫn thẳng tới trang năm Tết theo đúng tuổi
// người đọc (/nam/{năm}/tuoi-{năm sinh}). Chỉ đọc năm sinh trên máy để dựng link — không gửi đi, không tính gì.
import Link from "@/components/khung/Lien";
import { UserRound } from "lucide-react";
import { tenGoi, useHoSo } from "@/lib/hoso";

export function KeMuaCuaBan({ nam }: { nam: number }) {
  const hs = useHoSo();
  if (!hs) return null;
  // Sinh tháng 1–2 có thể trước Tết (năm âm là năm trước) — web không tự đổi lịch, nên dẫn tới lưới theo tuổi của năm
  // (người đọc tự chọn con giáp) thay vì đoán sai trang tuổi. Từ tháng 3 năm âm luôn trùng năm dương.
  const chac = hs.thang >= 3;
  return (
    <Link href={chac ? `/nam/${nam}/tuoi-${hs.nam}` : `/nam/${nam}#theo-tuoi`} data-testid="ke-mua-cua-ban"
      className="mt-3 flex items-center gap-2.5 rounded-xl border border-gold/50 bg-gold/10 px-3 py-2.5 text-sm text-fg hover:border-gold">
      <UserRound className="size-5 shrink-0 text-gold" aria-hidden />
      <span className="min-w-0">Của riêng {tenGoi(hs)}: năm {nam} với tuổi {chac ? hs.nam : "của bạn"} <span className="text-gold">→</span></span>
    </Link>
  );
}
