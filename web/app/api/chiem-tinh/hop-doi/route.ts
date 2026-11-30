// POST /api/chiem-tinh/hop-doi — Chặng 4.2: Đối chiếu Tương tác 2 Bản đồ sao (Synastry, bắt buộc đồng ý).
import { NextResponse } from "next/server";
import { z } from "zod";
import { dauNguoiGoi, goiEngineDaKiem, laBanAnh, loiChung } from "@/lib/proxy";

const Nguoi = z.object({
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gio_sinh: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable().optional(),
  // Tỉnh VN (`ha-noi`), thành phố nước ngoài (`gn-5392171`, `us-san_jose`) hoặc mã vùng IANA (cần kèm toạ độ).
  noi_sinh: z.string().trim().regex(/^[A-Za-z0-9_+\-\/]{2,60}$/).nullable().optional(),
  vung_vn: z.enum(["north", "south"]).optional(),
}).strict();

const Input = z.object({
  nguoi_a: Nguoi,
  nguoi_b: Nguoi,
  dong_y_tu_nguyen: z.literal(true),
  ngay_xem: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
}).strict();

export const maxDuration = 25;

export async function POST(req: Request): Promise<NextResponse> {
  const en = laBanAnh(req);
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: loiChung("dau_vao", en) }, { status: 422 });
  const kq = await goiEngineDaKiem(parsed.data, "/v1/chiem-tinh/hop-doi", dauNguoiGoi(req));
  if (!kq.ok) return kq.res;
  return NextResponse.json(kq.body, { headers: { "cache-control": "no-store" } });
}
