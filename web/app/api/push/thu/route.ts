// POST /api/push/thu — PUSH-2: "Gửi thông báo thử" tới MỌI thiết bị đã bật nhắc của chính người đang đăng nhập, đi đúng
// đường thật (mã hoá RFC 8291 + VAPID → máy chủ push của trình duyệt → sw.js), có ảnh banner. Trả kết quả từng thiết bị
// (nhóm máy chủ + mã HTTP — không lộ endpoint) để người dùng / chủ dự án biết hỏng ở máy chủ hay ở máy.
// Thiết bị máy chủ push báo đã huỷ (404/410) → xoá luôn khỏi tài khoản. Giới hạn 3 lần / 10 phút / tài khoản.
// EN-1C (0044): chữ của thông báo thử theo `ngon_ngu` của TỪNG thiết bị (bật nhắc ở trang /en → tiếng Anh). Chưa chạy 0044
// (không có cột) → đọc như cũ, mọi thiết bị tiếng Việt.
import { NextResponse } from "next/server";
import { supabaseMayChu } from "@/lib/supabase/may-chu";
import { khachDichVu } from "@/lib/thanh-toan/cong";
import { anhThongBao, conLuotThu, guiPushChiTiet, homNayVn, khoaVapid, type ChiTietGui } from "@/lib/web-push";
import { duongTheo } from "@/lib/duong-en";

export const dynamic = "force-dynamic";

export async function POST() {
  const k = khoaVapid();
  if (!k) return NextResponse.json({ loi: "Máy chủ chưa bật thông báo (thiếu khoá VAPID hoặc hai khoá không khớp nhau)." }, { status: 503 });
  const sb = await supabaseMayChu();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (!u?.user) return NextResponse.json({ loi: "Cần đăng nhập." }, { status: 401 });
  if (!conLuotThu(u.user.id)) return NextResponse.json({ loi: "Bạn vừa gửi thử 3 lần — chờ vài phút rồi thử lại." }, { status: 429 });
  const dv = khachDichVu();
  if (!dv) return NextResponse.json({ loi: "Máy chủ chưa cấu hình." }, { status: 503 });
  type ThietBi = { id: string; endpoint: string; p256dh: string; auth: string; ngon_ngu?: string | null };
  const doc = async (cot: string) => {
    const { data, error } = await dv.from("push_dang_ky").select(cot).eq("user_id", u.user!.id);
    return { data: (data ?? null) as unknown as ThietBi[] | null, error };
  };
  let { data, error } = await doc("id,endpoint,p256dh,auth,ngon_ngu");
  if (error) ({ data, error } = await doc("id,endpoint,p256dh,auth"));   // chưa chạy 0044
  if (error) return NextResponse.json({ loi: "Chưa đọc được danh sách thiết bị — thử lại sau ít phút." }, { status: 502 });
  const ds = data ?? [];
  if (!ds.length) return NextResponse.json({ thiet_bi: 0, ket_qua: [] });
  const ngay = homNayVn();
  const goi = {
    title: "Thông báo thử từ Hiểu Bản Thân",
    body: "Bạn thấy dòng này (kèm hình trên Android, Windows) là thông báo đã chạy trên thiết bị này. Bấm để mở Hôm nay.",
    url: "/hom-nay", tag: `thu-${Date.now()}`, loai: "thu", image: anhThongBao("thu", ngay),
  };
  // Bản Anh: đường dẫn chỉ đổi sang "/en/…" khi trang Hôm nay bản Anh đã mở (duongTheo); ảnh banner dùng chung (chưa có bản Anh).
  const goiEn = {
    ...goi, title: "Test notification from Hieuban",
    body: "If you can see this (with a picture on Android and Windows), notifications work on this device. Tap to open Today.",
    url: duongTheo("en", "/hom-nay"), lang: "en",
  };
  const ket_qua: (ChiTietGui & { xoa?: boolean })[] = await Promise.all(ds.map(async (tb) => {
    const r = await guiPushChiTiet(tb, tb.ngon_ngu === "en" ? goiEn : goi, k, { ttl: 600, urgency: "high" });
    if (r.kq === "het_han") { await dv.from("push_dang_ky").delete().eq("id", tb.id); return { ...r, xoa: true }; }
    return r;
  }));
  return NextResponse.json({ thiet_bi: ds.length, ket_qua });
}
