// GET /api/phien-ban — mã bản build đang chạy (PUSH-2). Trang đang mở (nhất là app đã cài, mở lại từ bộ nhớ) so với mã
// của chính nó để biết site đã có bản mới → tự tải lại lúc an toàn hoặc hiện "Có bản mới". Không dữ liệu người dùng.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ ban: process.env.NEXT_PUBLIC_BAN_BUILD ?? "dev" },
    { headers: { "cache-control": "no-store, max-age=0", "cdn-cache-control": "no-store", "vercel-cdn-cache-control": "no-store" } });
}
