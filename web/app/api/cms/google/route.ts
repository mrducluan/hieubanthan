// GET /api/cms/google — CMS-15: số Search Console 28 ngày của từng bài blog cho khung "Google nói gì về bài này" trong CMS.
// Khoá tài khoản dịch vụ Google ở lại máy chủ web; CMS xác thực bằng CMS_WEBHOOK_SECRET như /api/cms/notfair. Chỉ đọc, không dữ liệu người dùng.
import { NextResponse } from "next/server";
import { soKhop } from "@/lib/cms";
import { chiMucBlog, gscBlog } from "@/lib/so-lieu-ngoai";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const bi = process.env.CMS_WEBHOOK_SECRET;
  if (!bi || !soKhop(req.headers.get("x-cms-bi-mat"), bi)) return NextResponse.json({ loi: "Không được phép." }, { status: 401 });
  // IDX-1: ?chi_muc=1 → trạng thái lập chỉ mục từng bài (URL Inspection, nhớ 12 giờ; lượt đầu có thể mất gần một phút).
  const kq = new URL(req.url).searchParams.has("chi_muc") ? await chiMucBlog() : await gscBlog();
  return NextResponse.json(kq, { headers: { "cache-control": "no-store" } });
}
