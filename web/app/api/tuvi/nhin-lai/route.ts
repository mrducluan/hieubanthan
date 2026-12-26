// POST /api/tuvi/nhin-lai — NLTV: những năm đã qua để người xem tự đối chiếu (engine chấm bằng đúng hàm của chương Mười năm tới).
// Không nhận `ngay_xem` từ trình duyệt (đặt ngày ở tương lai sẽ lộ mức năm tới — SAO-2). Câu trả lời của người xem không gửi lên.
import { z } from "zod";
import { ChartInput } from "@/app/api/tuvi/schema";
import { goiEngine } from "@/lib/proxy";

const Input = z.object({ la_so: ChartInput.extend({ gio_sinh: z.enum(["dong_ho", "mat_troi"]).optional() }).strict() }).strict();

export function POST(req: Request) {
  return goiEngine(req, Input, "/v1/tuvi/nhin-lai");
}
