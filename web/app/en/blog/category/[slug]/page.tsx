// BLOG-EN — /en/blog/category/{slug}.
import type { Metadata } from "next";
import { metaCumEn, TrangCumEn } from "@/components/blog-en/TrangCumEn";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metaCumEn("chuyen_muc", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <TrangCumEn loai="chuyen_muc" slug={(await params).slug} />;
}
