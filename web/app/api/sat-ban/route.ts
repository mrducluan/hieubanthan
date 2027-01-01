// SAT-BAN — POST /api/sat-ban: "Sát với bạn lúc này" — engine ghép lá số + điều người dùng tự khai → việc nên xem tháng, câu hỏi hợp
// hoàn cảnh, và dữ liệu nào đang được dùng. Miễn phí, không lưu; họ tên không gửi (chỉ báo có / không). Web không tính gì.
import { z } from "zod";
import { LaSoVao } from "@/lib/la-so-vao";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({
  ngay_sinh: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  gioi_tinh: z.enum(["nam", "nu"]).optional(),
  la_so: LaSoVao.optional(),
  co_ten: z.boolean().optional(),
  tinh_trang: LaSoVao.shape.tinh_trang,
  con_cai: LaSoVao.shape.con_cai,
  cong_viec: LaSoVao.shape.cong_viec,
}).strict();

export const maxDuration = 30;

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/sat-ban");
}
