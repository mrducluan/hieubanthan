"use client";
// Thẻ nhỏ cột phải bài blog (dưới mục lục). Tệp riêng: trước đây nằm chung CtaBlog nên mọi bài tải cả khối CTA chân bài
// (và thư viện chuyển động qua TheBanDo) ngay khi mở trang — BLOG-EN ý 2.
import Link from "@/components/khung/Lien";
import { ArrowRight } from "lucide-react";
import { BieuTuong } from "@/components/blog/BieuTuongBlog";
import { THONG_TIN_MANG, type MangBlog } from "@/lib/blog-mang";
import { ghi } from "@/lib/do-luong";

/** Thẻ nhỏ ở cột phải (dưới mục lục): một dòng mời dùng công cụ của mảng — luôn trong tầm mắt khi đọc, như thẻ sản phẩm
 *  bên lề của blog kỹ thuật. */
export function CtaBen({ mang }: { mang: MangBlog }) {
  const tt = THONG_TIN_MANG[mang];
  return (
    <Link href={tt.duong} onClick={() => ghi("cross_cta_clicked", { tu: "blog_ben", den: mang, ca_nhan: 0 })} data-testid="cta-ben" data-mang={mang}
      className="glass group flex items-center gap-3 rounded-2xl p-3.5 text-sm">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
        <BieuTuong mang={mang} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-fg">{mang === "chung" ? "Bạn là số mấy?" : `Xem ${tt.ten} của bạn`}</span>
        <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-fg-faint">{tt.ngan}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-gold transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
