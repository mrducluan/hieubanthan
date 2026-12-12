// Biểu tượng mảng cho CTA blog — tệp thuần (không "use client", không thư viện chuyển động).
import { BookOpenText, Compass, Layers, Orbit, ScanFace } from "lucide-react";
import { BieuTuongManh } from "@/components/chia-se/BieuTuongManh";
import type { MangBlog } from "@/lib/blog-mang";

export function BieuTuong({ mang, className }: { mang: MangBlog; className?: string }) {
  const ma = mang === "tu_vi" ? "sao" : mang === "bat_tu" ? "nhat_chu" : mang === "phong_thuy" ? "phi" : mang === "kinh_dich" ? "que" : "so";
  if (mang === "hop_doi" || mang === "xem_ngay") return <BookOpenText className={className} aria-hidden />;
  if (mang === "nhan_tuong") return <ScanFace className={className} aria-hidden />;
  if (mang === "tarot") return <Layers className={className} aria-hidden />;
  if (mang === "ky_mon") return <Compass className={className} aria-hidden />;
  if (mang === "chiem_tinh") return <Orbit className={className} aria-hidden />;
  return <BieuTuongManh ma={ma} className={className} />;
}
