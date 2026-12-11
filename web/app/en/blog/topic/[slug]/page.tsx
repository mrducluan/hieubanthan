// BLOG-EN — /en/blog/topic/{slug}.
import type { Metadata } from "next";
import { metaCumEn, TrangCumEn } from "@/components/blog-en/TrangCumEn";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metaCumEn("chu_de", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <TrangCumEn loai="chu_de" slug={(await params).slug} />;
}
