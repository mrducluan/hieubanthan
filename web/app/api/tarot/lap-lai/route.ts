// LAP — POST /api/tarot/lap-lai: lá, bộ, con số quay lại qua các trải bài đã lưu TRÊN MÁY. Chỉ nhận mã lá, trải bài, chủ đề
// (schema chặt: gửi kèm câu hỏi là bị từ chối); không lưu. Web không tính gì.
import { z } from "zod";
import { goiEngine } from "@/lib/proxy";

const La = z.object({ id: z.string().regex(/^[a-z]{3,4}_[a-z0-9_]{1,12}$/), nguoc: z.boolean().optional() }).strict();
const Input = z.object({
  lan: z.array(z.object({
    trai_bai: z.string().regex(/^[a-z_]{3,30}$/),
    la: z.array(La).min(1).max(10),
    chu_de: z.string().regex(/^[a-z_]{2,30}$/).nullable().optional(),
  }).strict()).min(2).max(20),
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  nam_sinh: z.number().int().min(1900).max(2100).optional(),
}).strict();

export const maxDuration = 20;

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/tarot/lap-lai");
}
