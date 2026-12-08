// POST /api/push/thu — PUSH-2 + EN-ALL GĐ 9: "Gửi thông báo thử" tới MỌI thiết bị đã bật nhắc của chính người đang đăng nhập,
// theo đúng ngôn ngữ (header `x-ngon-ngu` hoặc cột `ngon_ngu` trong `push_tuy_chon` / `push_dang_ky`, mặc định 'vi').
import { NextResponse } from "next/server";
import { supabaseMayChu } from "@/lib/supabase/may-chu";
import { khachDichVu } from "@/lib/thanh-toan/cong";
import { LA_MA_EN } from "@/lib/ngon-ngu";
import { anhThongBao, conLuotThu, guiPushChiTiet, homNayVn, khoaVapid, type ChiTietGui } from "@/lib/web-push";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const hdrEn = LA_MA_EN.test((req.headers.get("x-ngon-ngu") ?? "").toLowerCase());
  const k = khoaVapid();
  if (!k) {
    return NextResponse.json({
      loi: hdrEn
        ? "Notifications are not configured on the server yet (missing or mismatched VAPID keys)."
        : "Máy chủ chưa bật thông báo (thiếu khoá VAPID hoặc hai khoá không khớp nhau).",
    }, { status: 503 });
  }
  const sb = await supabaseMayChu();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (!u?.user) return NextResponse.json({ loi: hdrEn ? "Sign in required." : "Cần đăng nhập." }, { status: 401 });
  if (!conLuotThu(u.user.id)) {
    return NextResponse.json({
      loi: hdrEn ? "You've sent 3 test notifications recently — wait a few minutes and try again." : "Bạn vừa gửi thử 3 lần — chờ vài phút rồi thử lại.",
    }, { status: 429 });
  }
  const dv = khachDichVu();
  if (!dv) return NextResponse.json({ loi: hdrEn ? "Server is not configured." : "Máy chủ chưa cấu hình." }, { status: 503 });

  const { data, error } = await dv.from("push_dang_ky").select("id,endpoint,p256dh,auth").eq("user_id", u.user.id);
  if (error) {
    return NextResponse.json({ loi: hdrEn ? "Could not load your registered devices — try again later." : "Chưa đọc được danh sách thiết bị — thử lại sau ít phút." }, { status: 502 });
  }
  const ds = (data ?? []) as { id: string; endpoint: string; p256dh: string; auth: string }[];
  if (!ds.length) return NextResponse.json({ thiet_bi: 0, ket_qua: [] });

  let lang: "vi" | "en" = hdrEn ? "en" : "vi";
  if (!hdrEn) {
    const { data: tc } = await dv.from("push_tuy_chon").select("ngon_ngu").eq("user_id", u.user.id).maybeSingle();
    if ((tc as { ngon_ngu?: string } | null)?.ngon_ngu === "en") lang = "en";
  }

  const ngay = homNayVn();
  const en = lang === "en";
  const goi = en ? {
    title: "Test notification from Hieuban",
    body: "If you see this (with a banner on Android or Windows), notifications are working on this device. Tap to open Today.",
    url: "/en/today",
    tag: `thu-${Date.now()}`,
    loai: "thu",
    image: anhThongBao("thu", ngay, null, "en"),
  } : {
    title: "Thông báo thử từ Hiểu Bản Thân",
    body: "Bạn thấy dòng này (kèm hình trên Android, Windows) là thông báo đã chạy trên thiết bị này. Bấm để mở Hôm nay.",
    url: "/hom-nay",
    tag: `thu-${Date.now()}`,
    loai: "thu",
    image: anhThongBao("thu", ngay),
  };

  const ket_qua: (ChiTietGui & { xoa?: boolean })[] = await Promise.all(ds.map(async (tb) => {
    const r = await guiPushChiTiet(tb, goi, k, { ttl: 600, urgency: "high" });
    if (r.kq === "het_han") { await dv.from("push_dang_ky").delete().eq("id", tb.id); return { ...r, xoa: true }; }
    return r;
  }));
  return NextResponse.json({ thiet_bi: ds.length, ket_qua });
}
