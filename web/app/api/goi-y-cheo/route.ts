// POST /api/goi-y-cheo — CTA-1: khối "Đọc tiếp về bạn" cuối phần xem. Proxy engine /v1/goi-y-cheo (engine ghép mọi câu
// từ con số đã tính + KB) và gắn thêm trạng thái hiển thị phía máy chủ: công tắc thu Sao + giá Luận giải toàn bộ,
// có ví/tài khoản ủng hộ không. Ngày giờ sinh chỉ đi qua lượt gọi để engine tính, không lưu.
import { NextResponse } from "next/server";
import { z } from "zod";
import { dauNguoiGoi, goiEngineDaKiem, mienPhiBanAnh } from "@/lib/proxy";
import { MANG_TRANG, TRANG_BAN_THAN, type MangTrang } from "@/lib/goi-y-cheo";
import { dangThuSao, giaLuanGiaiSao } from "@/lib/luan-giai-sao";
import { uuDaiCho } from "@/lib/uu-dai-may-chu";
import { mangLuanGiai } from "@/lib/luan-giai-mang";
import { coUngHo, coUngHoEn } from "@/lib/ung-ho";

const Input = z.object({
  // BT-UI: "ban_than" = trang Bản thân xin thẻ của mọi mảng (thứ tự cố định).
  mang_hien_tai: z.enum([...MANG_TRANG, TRANG_BAN_THAN]),
  ngay: z.number().int().min(1).max(31).optional(),
  thang: z.number().int().min(1).max(12).optional(),
  nam: z.number().int().min(1900).max(2100).optional(),
  gio: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  do_tin_gio: z.enum(["exact", "approx", "unknown"]).optional(),
  gioi_tinh: z.enum(["nam", "nu"]).optional(),
  ho_ten: z.array(z.string().trim().min(1).max(80)).min(1).max(5).optional(),
  noi_sinh: z.string().regex(/^[a-z0-9_-]{2,40}$/).optional(),
  vung: z.enum(["north", "south"]).optional(),
  gio_mua_he: z.boolean().optional(),
  lich: z.enum(["viet", "trung", "han"]).optional(),
  quy_uoc_duong_doi: z.enum(["tong_het", "tung_phan"]).optional(),
}).strict();

export async function POST(req: Request): Promise<NextResponse> {
  const p = Input.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Đầu vào không hợp lệ" }, { status: 422 });
  // Nút Sao của khối này mời đọc báo cáo của chính trang (Thần số / Tử vi / Bát tự); trang khác dẫn sang /tu-vi.
  // CRO-1: giá cũng theo đúng báo cáo đó (giá riêng từng báo cáo) — trước lấy giá chung nên /than-so ghi hai giá khác nhau.
  const moDun = (p.data.mang_hien_tai === TRANG_BAN_THAN ? null : mangLuanGiai(p.data.mang_hien_tai as MangTrang)) ?? "tuvi";
  const [kq, thu, gia] = await Promise.all([
    goiEngineDaKiem(p.data, "/v1/goi-y-cheo", dauNguoiGoi(req)),
    dangThuSao(moDun).catch(() => false),
    giaLuanGiaiSao(moDun).catch(() => 10),
  ]);
  if (!kq.ok) return kq.res;
  // CT-EN mục 2: bản Anh đọc báo cáo miễn phí (MO_DUN_MIEN_PHI_EN) → nút không bày giá Sao. NN-1 (chủ dự án 26/12/2026: chưa có
  // pháp nhân quốc tế, tạm dùng ủng hộ tự nguyện) → thẻ ủng hộ hiện khi có PayPal hoặc ví, dẫn sang /en/support.
  if (mienPhiBanAnh(req, "luan_giai", moDun)) return NextResponse.json({ ...(kq.body as object), thu_sao: false, gia_sao: gia, ung_ho: coUngHoEn() });
  // UD-2: đợt ưu đãi có hạn → nút Sao nói giá ưu đãi + giá thường.
  const ud = thu ? await uuDaiCho(gia) : null;
  return NextResponse.json({ ...(kq.body as object), thu_sao: thu, gia_sao: ud?.gia ?? gia, ung_ho: coUngHo(),
    ...(ud ? { gia_sao_goc: ud.gia_goc, uu_dai_pt: ud.giam_pt } : {}) });
}
