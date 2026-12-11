// BLOG-EN — /en/blog: blog tiếng Anh (bài CMS `ngon_ngu = en`). Chưa có bài → trang hữu ích nhưng noindex.
import type { Metadata } from "next";
import { duLieuDsEn, metaDsEn, TrangDsEn, type KieuDs } from "@/components/blog-en/TrangDsEn";

const K: KieuDs = { loai: "tat_ca" };

export async function generateMetadata(): Promise<Metadata> {
  const { ds } = await duLieuDsEn(K);
  return metaDsEn(K, 1, ds.some((b) => !b.noindex));
}

export default async function Page() {
  const { tatCa, ds } = await duLieuDsEn(K);
  return <TrangDsEn k={K} n={1} tatCa={tatCa} ds={ds} />;
}
