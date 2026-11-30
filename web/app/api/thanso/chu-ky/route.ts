// POST /api/thanso/chu-ky — số chủ đạo (đường đời) + năm cá nhân theo ngày sinh (engine tính, không lưu). BLOG-14: ô tra giữa bài.
import { z } from "zod";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({
  ngay: z.number().int().min(1).max(31),
  thang: z.number().int().min(1).max(12),
  nam: z.number().int().min(1900).max(2100),
  tu_nam: z.number().int().min(1900).max(2100),
  den_nam: z.number().int().min(1900).max(2100),
  quy_uoc_duong_doi: z.enum(["tong_het", "tung_phan"]).optional(),
}).strict();

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/thanso/chu-ky");
}
