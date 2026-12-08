// SEO-K — /blog/trang/{n} (n ≥ 2): cùng khung với /blog; /blog/trang/1 → 308 về /blog.
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { TrangBlog, metaTrangBlog } from "@/components/blog/TrangBlog";
import { docSoTrang } from "@/lib/phan-trang";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { duongBlogTheo } from "@/lib/chu/blog-en";

type Props = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const n = docSoTrang(p.n);
  return n && n > 1 ? metaTrangBlog(n, ngonNgu) : { robots: { index: false } };
}

export default async function Page({ params }: Props) {
  const [{ ngonNgu }, p] = await Promise.all([ngonNguMayChu(), params]);
  const n = docSoTrang(p.n);
  if (n === 1) permanentRedirect(duongBlogTheo(ngonNgu, "/blog"));
  if (!n) notFound();
  return <TrangBlog n={n} />;
}
