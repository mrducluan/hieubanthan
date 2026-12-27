// Đầu vào chung của /api/ban-gon/* (công cụ + lớp vận theo năm).
import { z } from "zod";

export const MA = new Set(["zh-hant", "zh-hans", "ko"]), MON = new Set(["tu-vi", "bat-tu"]);
export const Vao = z.object({
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), gio_sinh: z.string().regex(/^\d{2}:\d{2}$/),
  gioi_tinh: z.enum(["nam", "nu"]), noi_sinh: z.string().min(2).max(40), gio: z.enum(["noi_sinh", "dong_ho"]).optional(),
}).strict();

