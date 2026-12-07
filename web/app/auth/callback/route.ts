// GET /auth/callback — nhận code (link email / Google OAuth, luồng PKCE) → đổi lấy phiên, ghi cookie.
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { maLoiDoiMa, maLoiNhaCungCap } from "@/lib/loi-dang-nhap";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const tiep = url.searchParams.get("tiep") ?? "/tai-khoan";
  // SEC-1: chống chuyển hướng mở — "/\\evil.com" trình duyệt hiểu thành "//evil.com". Chỉ nhận đích CÙNG origin.
  let dich = new URL("/tai-khoan", url.origin);
  try {
    const d = new URL(tiep, url.origin);
    if (d.origin === url.origin && tiep.startsWith("/")) dich = d;
  } catch { /* giữ mặc định */ }
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // DN-6: giữ MÃ lỗi (không giữ chữ gốc — có thể chứa email) để trang đăng nhập nói đúng lý do; nhật ký Vercel chỉ mã.
  const veLoi = (b: string) => {
    console.warn(`[auth/callback] loi=${b}`);
    const u = new URL("/dang-nhap", url.origin);
    u.searchParams.set("loi", "1"); u.searchParams.set("b", b);
    if (tiep !== "/tai-khoan" && dich.origin === url.origin) u.searchParams.set("tiep", dich.pathname + dich.search);
    return NextResponse.redirect(u);
  };
  if (!code) {
    const loi = url.searchParams.get("error");
    return veLoi(loi ? maLoiNhaCungCap(loi, url.searchParams.get("error_code"), url.searchParams.get("error_description")) : "thieu_ma");
  }
  if (!sbUrl || !key) return veLoi("doi_ma");

  const kho = await cookies();
  const sb = createServerClient(sbUrl, key, {
    cookies: {
      getAll: () => kho.getAll(),
      setAll: (ds) => ds.forEach(({ name, value, options }) => kho.set(name, value, options)),
    },
  });
  const { error } = await sb.auth.exchangeCodeForSession(code);
  return error ? veLoi(maLoiDoiMa(error.code, error.message)) : NextResponse.redirect(dich);
}
