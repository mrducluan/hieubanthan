// BLOG-EN — /en/blog/topic/{slug}/page/{n} (n ≥ 2; trang 1 → 308).
import type { Metadata } from "next";
import { metaCumEn, TrangCumEn } from "@/components/blog-en/TrangCumEn";

type Props = { params: Promise<{ slug: string; n: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  return metaCumEn("chu_de", p.slug, p.n);
}

export default async function Page({ params }: Props) {
  const p = await params;
  return <TrangCumEn loai="chu_de" slug={p.slug} soChuoi={p.n} />;
}
