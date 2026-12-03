// GET /bieu-tuong/{192|512|512-maskable|badge} — biểu tượng PNG cho web app manifest (cài lên màn hình chính) + thông báo.
import { anhBieuTuong, anhHuyHieuNho } from "@/lib/bieu-tuong";

const CO: Record<string, [number, boolean]> = { "192": [192, false], "512": [512, false], "512-maskable": [512, true], "192-maskable": [192, true] };

export async function GET(_req: Request, { params }: { params: Promise<{ co: string }> }) {
  const ma = (await params).co;
  const dau = { "cache-control": "public, max-age=86400, stale-while-revalidate=604800" };
  if (ma === "badge") return anhHuyHieuNho(dau);   // biểu tượng nhỏ đơn sắc của thông báo (thanh trạng thái Android)
  const c = CO[ma];
  if (!c) return new Response("Không có", { status: 404 });
  return anhBieuTuong(c[0], c[1], dau);
}
