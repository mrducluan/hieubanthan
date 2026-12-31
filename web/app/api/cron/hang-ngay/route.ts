// GET /api/cron/hang-ngay — cron ngày duy nhất (Vercel Hobby chỉ cho 2 cron): 8:03 sáng giờ VN dọn dữ liệu học hết hạn
// rồi gửi nhắc Web Push (KC-4 GĐ1), cuối cùng nhờ CMS nhập bài NotFair mới (BLOG-9d; đạt điểm thì CMS tự xuất bản — BLOG-10). Vercel Cron gửi Bearer CRON_SECRET. Từng việc chạy tay: /api/cron/nhac-day,
// /api/cron/don-du-lieu-hoc.
import { NextResponse } from "next/server";
import { khachDichVu } from "@/lib/thanh-toan/cong";
import { capiCron } from "@/lib/meta-capi";
import { googleCron } from "@/lib/google-offline";
import { capSaoHoiVien, chamKetQua, chupTinHieu, donDuLieuHoc, dungKhoaCron, guiNhacNgay, tuDongNotFairCms, tuDongRankYakCms } from "@/lib/cron";

export const maxDuration = 60;

export async function GET(req: Request) {
  const bat = Date.now();
  if (!dungKhoaCron(req)) return NextResponse.json({ error: "Không có quyền" }, { status: 401 });
  const dv = khachDichVu();
  if (!dv) return NextResponse.json({ error: "Chưa cấu hình" }, { status: 503 });
  const don = await donDuLieuHoc(dv);   // dọn trước: cam kết xoá đúng hạn không phụ thuộc gửi nhắc chậm
  const nhac = await guiNhacNgay(dv);
  const hoi_vien = await capSaoHoiVien(dv);   // SAO-HV: Sao tháng cho hội viên chưa mở trang trong tháng
  const meta = await capiCron(dv).catch(() => null);   // META-CAPI: gửi lại đơn chưa gửi được, xoá dòng > 8 ngày
  const google = await googleCron(dv).catch(() => null);   // QC-G: xoá mã lượt bấm Google > 95 ngày
  const bo_nao = await chupTinHieu(dv).catch(() => null);   // BN-1: sổ tín hiệu theo tuần (chỉ số tổng)
  const ket_qua = await chamKetQua(dv).catch(() => null);   // BN-4: chấm thay đổi đã đến ngày kiểm
  // BLOG-9d: chạy CUỐI, dùng thời gian còn lại (trần hàm 60 giây) — nhập + chuẩn hoá bài NotFair mới (đạt điểm → tự xuất bản, BLOG-10).
  const blog = await tuDongNotFairCms(55_000 - (Date.now() - bat));
  // BLOG-9e: ghi kết quả nhập bài ra log Vercel (chỉ slug + điểm / lý do bỏ qua — không bí mật, không dữ liệu người dùng).
  console.log("[cron hang-ngay] blog", JSON.stringify(blog));
  // RY-1: bài RankYak đến bằng webhook; cron chỉ vớt bài webhook lỡ (thời gian còn lại).
  const rankyak = await tuDongRankYakCms(55_000 - (Date.now() - bat));
  console.log("[cron hang-ngay] rankyak", JSON.stringify(rankyak));
  return NextResponse.json({ nhac, don: don.ket_qua, hoi_vien, meta, google, bo_nao, ket_qua, blog, rankyak }, { status: don.ok ? 200 : 502 });
}
