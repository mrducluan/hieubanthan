// BLOG-EN — trang chủ đề (/en/blog/topic/{slug}) và chuyên mục (/en/blog/category/{slug}) dùng chung: tra kiểu, phân trang.
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { duLieuDsEn, metaDsEn, TrangDsEn, type KieuDs } from "@/components/blog-en/TrangDsEn";
import { dsChuyenMucEn } from "@/lib/blog-en";
import { mangTuSlugEn, slugEnHopLe } from "@/lib/blog-en-chu-de";
import { docSoTrang } from "@/lib/phan-trang";

export type LoaiCum = "chu_de" | "chuyen_muc";
const GOC: Record<LoaiCum, string> = { chu_de: "/en/blog/topic", chuyen_muc: "/en/blog/category" };

async function kieu(loai: LoaiCum, slug: string): Promise<KieuDs | null> {
  if (loai === "chu_de") {
    const m = mangTuSlugEn(slug);
    return m ? { loai: "chu_de", mang: m } : null;
  }
  if (!slugEnHopLe(slug)) return null;
  const cm = (await dsChuyenMucEn()).find((c) => c.slug === slug);
  return cm ? { loai: "chuyen_muc", cm } : null;
}

export async function metaCumEn(loai: LoaiCum, slug: string, soChuoi?: string): Promise<Metadata> {
  const n = soChuoi === undefined ? 1 : docSoTrang(soChuoi);
  const k = await kieu(loai, slug);
  if (!k || !n || (soChuoi !== undefined && n < 2)) return { robots: { index: false } };
  const { ds } = await duLieuDsEn(k);
  return metaDsEn(k, n, ds.some((b) => !b.noindex));
}

export async function TrangCumEn({ loai, slug, soChuoi }: { loai: LoaiCum; slug: string; soChuoi?: string }) {
  const n = soChuoi === undefined ? 1 : docSoTrang(soChuoi);
  if (soChuoi !== undefined && n === 1) permanentRedirect(`${GOC[loai]}/${slug}`);
  const k = await kieu(loai, slug);
  if (!k || !n) notFound();
  const { tatCa, ds } = await duLieuDsEn(k);
  return <TrangDsEn k={k} n={n} tatCa={tatCa} ds={ds} />;
}
