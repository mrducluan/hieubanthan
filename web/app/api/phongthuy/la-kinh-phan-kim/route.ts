// GET /api/phongthuy/la-kinh-phan-kim — LK-2: phân số / phân kim (La Kinh Thấu Giải) của toạ một hướng đã đo.
// Web chỉ kiểm đầu vào; engine tính và soạn lời. Kết quả tất định theo (độ, sai số, ngôn ngữ) → cache chung.
import { engineTheoReq } from "@/lib/proxy";
import { NextResponse } from "next/server";

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;

export async function GET(req: Request): Promise<NextResponse> {
  const sp = new URL(req.url).searchParams;
  const doHuong = Number(sp.get("do_huong"));
  const saiSo = Number(sp.get("sai_so_do") ?? "3");
  if (sp.get("do_huong") === null || !Number.isFinite(doHuong) || doHuong < 0 || doHuong >= 360
      || !Number.isFinite(saiSo) || saiSo < 0.2 || saiSo > 15) {
    return NextResponse.json({ error: "Đầu vào không hợp lệ." }, { status: 422 });
  }
  const q = new URLSearchParams({ do_huong: String(Math.round(doHuong * 100) / 100), sai_so_do: String(Math.round(saiSo * 10) / 10) });
  try {
    const nn = engineTheoReq(req, `/v1/phongthuy/la-kinh-phan-kim?${q.toString()}`);
    const r = await fetch(`${ENGINE_URL}${nn.duong}`, {
      headers: { ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}), ...nn.dau },
      next: { revalidate: 86_400 },
    });
    if (!r.ok) return NextResponse.json({ error: "Chưa tra được phân kim." }, { status: 502 });
    return NextResponse.json(await r.json());
  } catch {
    return NextResponse.json({ error: "Chưa tra được phân kim." }, { status: 502 });
  }
}
