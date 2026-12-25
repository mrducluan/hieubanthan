// CMS báo "bài/tính năng vừa đổi" → xoá cache thẻ "cms" (danh sách blog, bài, sitemap, llms.txt đọc lại CMS).
// Chỉ nhận khi header x-cms-bi-mat khớp CMS_WEBHOOK_SECRET (so thời gian hằng). Không nhận nội dung bài nào từ CMS.
// ND: kèm `duong` (trang website vừa đổi) → xoá thêm thẻ "trang:<duong>" (chỉ nhận đường dẫn trong site).
import { revalidatePath, revalidateTag } from "next/cache";
import { after, NextResponse } from "next/server";
import { baoIndexNow } from "@/lib/indexnow";
import { soKhop, TAG_CMS } from "@/lib/cms";
import { duongHopLe, theTrang } from "@/lib/noi-dung-trang";

export async function POST(req: Request) {
  const bi = process.env.CMS_WEBHOOK_SECRET;
  if (!bi || !soKhop(req.headers.get("x-cms-bi-mat"), bi)) {
    return NextResponse.json({ loi: "Không được phép." }, { status: 401 });
  }
  let slug: string | null = null, duong: string | null = null, lyDo: string | null = null, en = false;
  try {
    const b = (await req.json()) as { slug?: unknown; duong?: unknown; ly_do?: unknown; ngon_ngu?: unknown };
    en = b.ngon_ngu === "en";
    lyDo = typeof b.ly_do === "string" ? b.ly_do : null;
    slug = typeof b.slug === "string" && /^[a-z0-9-]{1,120}$/.test(b.slug) ? b.slug : null;
    duong = duongHopLe(b.duong);
  } catch { /* thân rỗng vẫn làm mới */ }
  revalidateTag(TAG_CMS, { expire: 0 });
  if (duong) revalidateTag(theTrang(duong), { expire: 0 });
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/sitemap-blog.xml");
  revalidatePath("/llms.txt");
  // BLOG-EN: blog tiếng Anh + sitemap riêng luôn đọc lại (danh sách bài Anh đổi theo mọi bài, kể cả bài Việt nối `ban_goc`).
  revalidatePath("/en/blog", "layout");
  revalidatePath("/sitemap-en.xml");
  const goc = en ? "/en/blog" : "/blog";
  if (slug) revalidatePath(`${goc}/${slug}`);
  // KW-6T ý 4: bài vừa xuất bản / sửa / bỏ xuất bản → báo IndexNow ngay (sau khi trả lời CMS, không làm chậm nút Lưu).
  // Bỏ xuất bản cũng báo: Bing đọc lại thấy trang không còn thì bỏ khỏi chỉ mục.
  if (slug && (lyDo === "bai" || lyDo === "xoa")) after(() => baoIndexNow([`${goc}/${slug}`, goc]).then(() => undefined));
  return NextResponse.json({ ok: true });
}
