// ZH-1 — POST /api/ban-gon/zh-hant/{tu-vi|bat-tu}: chuyển ngày giờ sinh tới engine, không lưu gì. Ngôn ngữ thử khác = thêm mã vào MA.
import { NextResponse } from "next/server";
import { z } from "zod";
import { goiEngine } from "@/lib/proxy";

const MA = new Set(["zh-hant", "zh-hans", "ko"]), MON = new Set(["tu-vi", "bat-tu"]);
const Vao = z.object({
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), gio_sinh: z.string().regex(/^\d{2}:\d{2}$/),
  gioi_tinh: z.enum(["nam", "nu"]), noi_sinh: z.string().min(2).max(40), gio: z.enum(["noi_sinh", "dong_ho"]).optional(),
}).strict();

export async function POST(req: Request, { params }: { params: Promise<{ ma: string; mon: string }> }) {
  const { ma, mon } = await params;
  if (!MA.has(ma) || !MON.has(mon)) return NextResponse.json({ error: "Not Found" }, { status: 404 });
  return goiEngine(req, Vao, `/v1/ban-gon/${ma}/${mon}`);
}
