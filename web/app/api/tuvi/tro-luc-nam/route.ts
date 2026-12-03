// POST /api/tuvi/tro-luc-nam — năm đang xem có mảnh ghép sao lưu nào đi vào đúng chỗ còn thiếu ở cung nào (thẻ Hôm nay).
import { z } from "zod";
import { ChartInput } from "@/app/api/tuvi/schema";
import { goiEngine } from "@/lib/proxy";

const LaSoTroLuc = ChartInput.extend({
  gio_sinh: z.enum(["dong_ho", "mat_troi"]).optional(),
}).strict();

const Input = z.object({
  la_so: LaSoTroLuc,
  nam_xem: z.number().int().min(1900).max(2100).optional(),
}).strict();

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/tuvi/tro-luc-nam");
}
