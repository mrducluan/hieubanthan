// BLOG-EN — /en/blog/{slug}: một bài tiếng Anh (CMS, ngon_ngu = en). Nháp chỉ mở cho đúng bài được ký (SEC-2, như bài Việt).
// hreflang hai chiều với bài Việt (`ban_goc`). CMS lỗi → ném lỗi (5xx tạm thời), không khai "không tìm thấy".
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { BaiEn } from "@/components/blog-en/BaiEn";
import { baiCungMangEn, baiEn, banVietCuaBaiEn, dsBaiEn, mangBaiEn } from "@/lib/blog-en";
import { duongBaiEn } from "@/lib/blog-en-chu-de";
import { anhCms, tinhNangCms } from "@/lib/cms";
import { metaEn } from "@/lib/en/seo";
import { duocXemNhap } from "@/lib/noi-dung-trang";

type Props = { params: Promise<{ slug: string }> };

async function doc(slugThe: string) {
  const slug = decodeURIComponent(slugThe).toLowerCase();
  const nhap = await duocXemNhap(`bai:${slug}`);
  return { slug, nhap, kq: await baiEn(slug, nhap) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nhap, kq } = await doc((await params).slug);
  if (!kq || !("bai" in kq)) return { title: { absolute: "Not found · Hieuban" }, robots: { index: false } };
  const b = kq.bai;
  const slugVi = nhap ? null : await banVietCuaBaiEn(b);
  const duong = duongBaiEn(b.slug);
  const og = anhCms(b.meta?.image ?? b.anh_bia, "og");
  const m = metaEn({
    title: b.meta?.title || `${b.tieu_de} · Hieuban`,
    description: b.meta?.description || b.mo_ta_ngan || b.tra_loi_nhanh || b.tieu_de,
    path: duong, vi: slugVi ? `/blog/${slugVi}` : undefined, noindex: nhap || Boolean(b.noindex),
    ngayDang: b.publishedAt ?? undefined, capNhat: b.updatedAt ?? undefined, anh: og?.src,
  });
  return {
    ...m,
    ...(nhap ? { robots: { index: false, follow: false } } : {}),
    alternates: { ...m.alternates, ...(b.canonical ? { canonical: b.canonical } : {}) },
    ...(b.the?.length ? { keywords: b.the } : {}),
  };
}

export default async function Page({ params }: Props) {
  const { slug, nhap, kq } = await doc((await params).slug);
  if (kq && "chuyen" in kq) permanentRedirect(duongBaiEn(kq.chuyen));
  if (!kq) notFound();
  if (kq.bai.slug !== slug) permanentRedirect(duongBaiEn(kq.bai.slug));
  const b = kq.bai;
  const [tn, ds, slugVi] = await Promise.all([tinhNangCms(), dsBaiEn({ emLoi: true }), nhap ? null : banVietCuaBaiEn(b)]);
  return <BaiEn bai={b} tn={tn} lienQuan={baiCungMangEn(ds, b.slug, mangBaiEn(b))} nhap={nhap} slugVi={slugVi} />;
}
