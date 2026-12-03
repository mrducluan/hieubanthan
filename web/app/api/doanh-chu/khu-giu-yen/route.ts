// POST /api/doanh-chu/khu-giu-yen — thẻ "Khu giữ yên sắp đổi chỗ" (Hôm nay) từ hồ sơ cửa hàng trên máy: chỉ hướng cửa, không
// ngày sinh. Engine tính sao năm 5 / 2 năm đang đi + năm tới và mốc Lập xuân; không lưu.
import { z } from "zod";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({
  do_huong: z.number().min(0).lt(360).optional(),
  ngay_xem: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).strict();

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/doanh-chu/khu-giu-yen");
}
