// POST /api/push/dang-ky — EN-ALL GĐ 9: lưu đăng ký Web Push kèm `ngon_ngu` ('vi' | 'en').
// Nếu migration 0044 chưa chạy trên production → tự thử lại KHÔNG có `ngon_ngu` để không làm lỗi luồng bật nhắc.
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseMayChu } from "@/lib/supabase/may-chu";
import { khacNguon } from "@/lib/hoc-tuvi";
import { LA_MA_EN } from "@/lib/ngon-ngu";

export const dynamic = "force-dynamic";

const Input = z.object({
  endpoint: z.string().min(10).max(2048).optional(),
  p256dh: z.string().min(10).max(512).optional(),
  auth: z.string().min(8).max(256).optional(),
  ngon_ngu: z.string().optional(),
});

function ngonNguTuReq(req: Request, bodyLang?: string): "vi" | "en" {
  const b = (bodyLang ?? "").toLowerCase();
  if (LA_MA_EN.test(b)) return "en";
  if (b === "vi") return "vi";
  const h = (req.headers.get("x-ngon-ngu") ?? "").toLowerCase();
  return LA_MA_EN.test(h) ? "en" : "vi";
}

function laLoiThieuCot(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const m = (err.message ?? "").toLowerCase();
  return err.code === "42703" || err.code === "PGRST204" || err.code === "PGRST202" || m.includes("ngon_ngu") || m.includes("p_ngon_ngu");
}

export async function POST(req: Request) {
  if (khacNguon(req)) return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const sb = await supabaseMayChu();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (!sb || !u?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const p = Input.safeParse(body);
  if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 422 });

  const lang = ngonNguTuReq(req, p.data.ngon_ngu);
  const { endpoint, p256dh, auth } = p.data;

  // 1) Có đủ thông tin subscription → gọi RPC dang_ky_push (4 tham số sau 0044; lùi về 3 tham số nếu chưa chạy 0044).
  if (endpoint && p256dh && auth) {
    let { error } = await sb.rpc("dang_ky_push", { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth, p_ngon_ngu: lang });
    if (error && laLoiThieuCot(error)) {
      ({ error } = await sb.rpc("dang_ky_push", { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth }));
    }
    if (error) return NextResponse.json({ error: "Could not register device." }, { status: 502 });
    return NextResponse.json({ ok: true, ngon_ngu: lang });
  }

  // 2) Chỉ đồng bộ ngôn ngữ cho thiết bị đã đăng ký (hoặc mọi thiết bị của tài khoản). Lỗi thiếu cột 0044 → bỏ qua nhẹ nhàng.
  const q = sb.from("push_dang_ky").update({ ngon_ngu: lang }).eq("user_id", u.user.id);
  const { error } = endpoint ? await q.eq("endpoint", endpoint) : await q;
  if (error && !laLoiThieuCot(error)) {
    return NextResponse.json({ error: "Could not update language." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, ngon_ngu: lang });
}
