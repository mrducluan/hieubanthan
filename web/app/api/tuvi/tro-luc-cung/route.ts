// POST /api/tuvi/tro-luc-cung — Bản đồ Trợ lực & Kích hoạt theo năm cho 1 cung trên lá số Tử Vi.
import { z } from "zod";
import { ChartInput } from "@/app/api/tuvi/schema";
import { goiEngine } from "@/lib/proxy";

const LaSoTroLuc = ChartInput.extend({
  gio_sinh: z.enum(["dong_ho", "mat_troi"]).optional(),
}).strict();

const Input = z.object({
  la_so: LaSoTroLuc,
  cung: z.string().min(1).max(24).optional(),
  nam_xem: z.number().int().min(1900).max(2100).optional(),
}).strict();

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/tuvi/tro-luc-cung");
}
