// GET /auth/google?tiep=… — DN-3: bắt đầu đăng nhập Google qua hieuban.com (không lộ tên miền Supabase).
import { NextResponse } from "next/server";
import { COOKIE_GOOGLE, cauHinhGoogle, taoPhienGoogle, urlXinQuyenGoogle } from "@/lib/google-dang-nhap";
import { tiepAnToan } from "@/lib/zalo";
import { laDuongEn } from "@/lib/duong-en";

export const dynamic = "force-dynamic";

function laYeuCauEn(req: Request, url: URL, tiepXin: string | null): boolean {
  if (tiepXin && laDuongEn(tiepXin)) return true;
  if ((url.searchParams.get("lang") ?? "").toLowerCase().startsWith("en")) return true;
  if ((req.headers.get("x-ngon-ngu") ?? "").toLowerCase().startsWith("en")) return true;
  const ref = req.headers.get("referer");
  if (ref) {
    try { if (laDuongEn(new URL(ref).pathname)) return true; } catch { /* bỏ */ }
  }
  return false;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tiepXin = url.searchParams.get("tiep");
  const en = laYeuCauEn(req, url, tiepXin);
  const cfg = cauHinhGoogle();
  if (!cfg) return NextResponse.redirect(new URL(en ? "/en/sign-in?loi=1" : "/dang-nhap?loi=1", url.origin));
  const { verifier, challenge, state, nonce } = taoPhienGoogle();
  const anToan = tiepAnToan(tiepXin);
  const tiep = en && anToan === "/tai-khoan" && tiepXin !== "/tai-khoan" ? "/en/account" : anToan;
  const res = NextResponse.redirect(urlXinQuyenGoogle(cfg.clientId, `${url.origin}/auth/google/callback`, challenge, state, nonce));
  res.cookies.set(COOKIE_GOOGLE, JSON.stringify({ v: verifier, s: state, n: nonce, t: tiep, ...(en ? { e: 1 } : {}) }), {
    httpOnly: true, secure: url.protocol === "https:", sameSite: "lax", path: "/auth/google", maxAge: 600,
  });
  return res;
}
