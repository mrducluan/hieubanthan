"use client";
// BLOG-14 — dòng "của riêng bạn" trong kệ / dải Mùa Tết: có hồ sơ trên máy thì dẫn thẳng tới trang năm Tết theo đúng tuổi
// người đọc (/nam/{năm}/tuoi-{năm sinh}). Chỉ đọc năm sinh trên máy để dựng link — không gửi đi, không tính gì.
import Link from "@/components/khung/Lien";
import { UserRound } from "lucide-react";
import { tenGoi, useHoSo } from "@/lib/hoso";

export function KeMuaCuaBan({ nam }: { nam: number }) {
  const hs = useHoSo();
  if (!hs) return null;
  return (
    <Link href={`/nam/${nam}/tuoi-${hs.nam}`} data-testid="ke-mua-cua-ban"
      className="mt-3 flex items-center gap-2.5 rounded-xl border border-gold/50 bg-gold/10 px-3 py-2.5 text-sm text-fg hover:border-gold">
      <UserRound className="size-5 shrink-0 text-gold" aria-hidden />
      <span className="min-w-0">Của riêng {tenGoi(hs)}: năm {nam} với tuổi {hs.nam} <span className="text-gold">→</span></span>
    </Link>
  );
}
