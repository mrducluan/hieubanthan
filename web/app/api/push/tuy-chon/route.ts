// POST /api/push/tuy-chon — EN-ALL GĐ 9: lưu tuỳ chọn Web Push (`push_tuy_chon`) kèm `ngon_ngu` ('vi' | 'en').
// Nếu migration 0044 chưa chạy trên production → tự thử lại upsert KHÔNG có cột `ngon_ngu`.
import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseMayChu } from "@/lib/supabase/may-chu";
import { khacNguon } from "@/lib/hoc-tuvi";
import { LA_MA_EN } from "@/lib/ngon-ngu";
import { NHOM_MOC } from "@/lib/web-push";

export const dynamic = "force-dynamic";

const Input = z.object({
  sang_nay: z.boolean(),
  moc_lich: z.array(z.enum(NHOM_MOC as [string, ...string[]])).max(10),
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
  return err.code === "42703" || err.code === "PGRST204" || m.includes("ngon_ngu");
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
  const base = { user_id: u.user.id, sang_nay: p.data.sang_nay, moc_lich: p.data.moc_lich };
  let { error } = await sb.from("push_tuy_chon").upsert({ ...base, ngon_ngu: lang }, { onConflict: "user_id" });
  if (error && laLoiThieuCot(error)) {
    ({ error } = await sb.from("push_tuy_chon").upsert(base, { onConflict: "user_id" }));
  }
  if (error) return NextResponse.json({ error: "Could not save preferences." }, { status: 502 });

  // Đồng bộ ngôn ngữ trên các thiết bị push của tài khoản (bỏ qua nếu 0044 chưa chạy).
  await sb.from("push_dang_ky").update({ ngon_ngu: lang }).eq("user_id", u.user.id).then(() => null, () => null);
  return NextResponse.json({ ok: true, ngon_ngu: lang });
}
