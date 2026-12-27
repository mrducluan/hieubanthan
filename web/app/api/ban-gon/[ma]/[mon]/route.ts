// ZH-1 — POST /api/ban-gon/zh-hant/{tu-vi|bat-tu}: chuyển ngày giờ sinh tới engine, không lưu gì. Ngôn ngữ thử khác = thêm mã vào MA.
import { NextResponse } from "next/server";
import { goiEngine } from "@/lib/proxy";
import { MA, MON, Vao } from "@/lib/ban/api";

export async function POST(req: Request, { params }: { params: Promise<{ ma: string; mon: string }> }) {
  const { ma, mon } = await params;
  if (!MA.has(ma) || !MON.has(mon)) return NextResponse.json({ error: "Not Found" }, { status: 404 });
  return goiEngine(req, Vao, `/v1/ban-gon/${ma}/${mon}`);
}
