// SEO-K — /blog/chuyen-muc/{slug}/trang/{n} (n ≥ 2); trang 1 → 308 về /blog/chuyen-muc/{slug}.
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { TrangChuyenMuc, metaChuyenMuc } from "@/components/blog/TrangChuyenMuc";
import { duongChuyenMuc } from "@/components/blog/LuoiBai";
import { slugTuUrl } from "@/lib/blog";
import { docSoTrang } from "@/lib/phan-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";

type Props = { params: Promise<{ slug: string; n: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const n = docSoTrang(p.n);
  return n && n > 1 ? metaChuyenMuc(slugTuUrl(p.slug), n, ngonNgu) : { robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const n = docSoTrang(p.n), slug = slugTuUrl(p.slug);
  if (n === 1) permanentRedirect(duongChuyenMuc(slug, ngonNgu));
  if (!n) notFound();
  return <TrangChuyenMuc slug={slug} n={n} />;
}
