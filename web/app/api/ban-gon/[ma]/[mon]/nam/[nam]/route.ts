// UI-5 — POST /api/ban-gon/zh-hant/{tu-vi|bat-tu}/nam/2030: lớp vận của một năm vẽ thêm trên lá số. Không lưu gì.
import { NextResponse } from "next/server";
import { MA, MON, Vao } from "@/lib/ban/api";
import { goiEngine } from "@/lib/proxy";

export async function POST(req: Request, { params }: { params: Promise<{ ma: string; mon: string; nam: string }> }) {
  const { ma, mon, nam } = await params;
  if (!MA.has(ma) || !MON.has(mon) || !/^(19|20)\d{2}$|^2100$/.test(nam)) return NextResponse.json({ error: "Not Found" }, { status: 404 });
  return goiEngine(req, Vao, `/v1/ban-gon/${ma}/${mon}/nam/${nam}`);
}
