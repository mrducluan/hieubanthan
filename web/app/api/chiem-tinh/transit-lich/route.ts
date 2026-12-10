// POST /api/chiem-tinh/transit-lich — Proxy tính dòng thời gian Transit (Exact date & 3-pass Retrograde, gọi lazy).
import { z } from "zod";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gio_sinh: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable().optional(),
  noi_sinh: z.string().max(60).nullable().optional(),
  vung_vn: z.enum(["north", "south"]).optional(),
  vi_do: z.number().min(-89.9).max(89.9).nullable().optional(),
  kinh_do: z.number().min(-180).max(180).nullable().optional(),
  utc_lech: z.number().min(-12).max(14).nullable().optional(),
  he_nha: z.enum(["whole_sign", "placidus"]).optional(),
  ngay_xem: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  khoa: z.string().regex(
    /^[a-z_]{3,16}:(trung_hop|luc_hop|vuong_goc|tam_hop|doi_xung):[a-z_]{2,16}$/,
  ),
}).strict();

export const maxDuration = 15;

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/chiem-tinh/transit-lich");
}
