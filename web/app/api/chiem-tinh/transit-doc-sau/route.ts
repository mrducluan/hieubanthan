// POST /api/chiem-tinh/transit-doc-sau — Proxy Tầng 2 bài đọc sâu Transit (Supabase private DB / fallback JSON).
import { z } from "zod";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({
  khoa: z.string().regex(
    /^[a-z_]{3,16}:(tong_quan|nha:([1-9]|1[0-2])|(trung_hop|luc_hop|vuong_goc|tam_hop|doi_xung):[a-z_]{2,16})$/,
  ),
}).strict();

export const maxDuration = 15;

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/chiem-tinh/transit-doc-sau");
}
