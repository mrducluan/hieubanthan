// POST /api/battu/luan-giai/cach-doc — CD-C: thẻ "Các cách đọc khác" tải khi người đọc mở khối (lib/cach-doc-tai.ts).
import { taiTheCachDoc } from "@/lib/cach-doc-tai";

export function POST(req: Request) {
  return taiTheCachDoc(req, "battu");
}
