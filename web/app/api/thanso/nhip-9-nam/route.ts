// GET /api/thanso/nhip-9-nam — XEM-TRUOC: bảng tra "nhịp 9 năm" do engine tính sẵn cho mọi ngày sinh. Không nhận ngày sinh của ai, nên form
// nhập dùng được trước khi người đọc bấm đồng ý. Đệm ngắn: sang năm mới (giờ Việt Nam) bảng đổi.
import { NextResponse } from "next/server";
import { engineTheoReq } from "@/lib/proxy";

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;

export async function GET(req: Request): Promise<NextResponse> {
  try {
    const nn = engineTheoReq(req, "/v1/thanso/nhip-9-nam");
    const r = await fetch(`${ENGINE_URL}${nn.duong}`, {
      headers: { ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}), ...nn.dau },
      next: { revalidate: 3600 }, signal: AbortSignal.timeout(8_000),
    });
    if (!r.ok) return NextResponse.json({ error: "Chưa lấy được." }, { status: 502 });
    return NextResponse.json(await r.json(), { headers: { "cache-control": "public, max-age=3600, s-maxage=3600" } });
  } catch {
    return NextResponse.json({ error: "Chưa lấy được." }, { status: 502 });
  }
}
