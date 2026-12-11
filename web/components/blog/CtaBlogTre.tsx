"use client";
// Khối mời chân bài blog, tải trễ (TaiKhiGan): bản tĩnh do máy chủ vẽ nằm trong `children`.
import type { ReactNode } from "react";
import { TaiKhiGan } from "@/components/blog/TaiKhiGan";
import type { MangBlog } from "@/lib/blog-mang";

const nap = () => import("@/components/blog/CtaBlog").then((m) => m.CtaBlog);

export function CtaBlogTre({ mang, className, children }: { mang: MangBlog; className?: string; children: ReactNode }) {
  return <TaiKhiGan nap={nap} props={{ mang }} className={className}>{children}</TaiKhiGan>;
}
