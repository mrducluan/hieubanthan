// BLOG-EN — /en/blog/page/{n} (n ≥ 2); /en/blog/page/1 → 308 về /en/blog. Canonical tự trỏ (như /blog/trang/{n}).
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { duLieuDsEn, metaDsEn, TrangDsEn, type KieuDs } from "@/components/blog-en/TrangDsEn";
import { docSoTrang } from "@/lib/phan-trang";

type Props = { params: Promise<{ n: string }> };
const K: KieuDs = { loai: "tat_ca" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = docSoTrang((await params).n);
  if (!n || n < 2) return { robots: { index: false } };
  const { ds } = await duLieuDsEn(K);
  return metaDsEn(K, n, ds.some((b) => !b.noindex));
}

export default async function Page({ params }: Props) {
  const n = docSoTrang((await params).n);
  if (n === 1) permanentRedirect("/en/blog");
  if (!n) notFound();
  const { tatCa, ds } = await duLieuDsEn(K);
  return <TrangDsEn k={K} n={n} tatCa={tatCa} ds={ds} />;
}
