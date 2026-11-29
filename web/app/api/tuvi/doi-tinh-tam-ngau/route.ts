// POST /api/tuvi/doi-tinh-tam-ngau — Trung Châu phái: 8 cặp sao đôi (Tam phương, Giáp cung ±1 & Tá cung mở khóa).
import { z } from "zod";
import { ChartInput } from "@/app/api/tuvi/schema";
import { goiEngine } from "@/lib/proxy";

const LaSoDoiTinh = ChartInput.extend({
  gio_sinh: z.enum(["dong_ho", "mat_troi"]).optional(),
}).strict();

const Input = z.object({
  la_so: LaSoDoiTinh,
  cung: z.string().min(1).max(24).optional(),
}).strict();

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/tuvi/doi-tinh-tam-ngau");
}
