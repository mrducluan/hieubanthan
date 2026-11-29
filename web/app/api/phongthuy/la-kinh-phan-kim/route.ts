// GET /api/phongthuy/la-kinh-phan-kim — vòng 120 Phân Kim / 240 Phân Số hoặc tra chi tiết theo độ hướng (Web chỉ vẽ).
import { engineTheoReq } from "@/lib/proxy";
import { NextResponse } from "next/server";

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;

export async function GET(req: Request): Promise<NextResponse> {
  try {
    const u = new URL(req.url);
    const qs = new URLSearchParams();
    const doHuong = u.searchParams.get("do_huong");
    const saiSo = u.searchParams.get("sai_so_do");
    const nguonDo = u.searchParams.get("nguon_do");
    if (doHuong !== null && doHuong !== "") {
      const n = Number(doHuong);
      if (!Number.isFinite(n) || n < 0 || n >= 360) {
        return NextResponse.json({ error: "Độ hướng không hợp lệ." }, { status: 422 });
      }
      qs.set("do_huong", String(n));
    }
    if (saiSo !== null && saiSo !== "") {
      const s = Number(saiSo);
      if (!Number.isFinite(s) || s < 0.2 || s > 15) {
        return NextResponse.json({ error: "Sai số độ không hợp lệ." }, { status: 422 });
      }
      qs.set("sai_so_do", String(s));
    }
    if (nguonDo === "cam_bien" || nguonDo === "ban_do" || nguonDo === "nhap_tay") {
      qs.set("nguon_do", nguonDo);
    }
    const goc = qs.toString() ? `/v1/phongthuy/la-kinh-phan-kim?${qs.toString()}` : "/v1/phongthuy/la-kinh-phan-kim";
    const nn = engineTheoReq(req, goc);
    const r = await fetch(`${ENGINE_URL}${nn.duong}`, {
      headers: { ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}), ...nn.dau },
      next: { revalidate: doHuong ? 3600 : 86_400 },
    });
    if (!r.ok) return NextResponse.json({ error: "Chưa tải được dữ liệu Phân Kim." }, { status: 502 });
    return NextResponse.json(await r.json(), {
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400" },
    });
  } catch {
    return NextResponse.json({ error: "Chưa tải được dữ liệu Phân Kim." }, { status: 502 });
  }
}
