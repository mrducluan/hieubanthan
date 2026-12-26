// 90N — POST /api/thoi-gian-toi/90-ngay: thẻ "90 ngày tới" (Tử vi · Bát tự · Chiêm tinh trên một trục ngày). Miễn phí, không lưu;
// ngày sinh + lá số chỉ đi qua lượt gọi. Web không tính gì.
import { z } from "zod";
import { LaSoVao } from "@/lib/la-so-vao";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  la_so: LaSoVao,
  ngay_xem: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).strict();

export const maxDuration = 30;

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/thoi-gian-toi/90-ngay");
}
