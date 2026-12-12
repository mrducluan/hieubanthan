import { z } from "zod";
import { VIEC_KM } from "@/lib/ky-mon";

const chung = {
  utc: z.number().min(-12).max(14).refine((x) => Number.isInteger(x * 4)).optional(),
  phep: z.enum(["sach_bo", "tri_nhuan"]).optional(),
  gio_ty: z.enum(["da_ty", "sang_ngay"]).optional(),
  viec: z.enum(VIEC_KM).optional(),
  // KM-TZ mục 5: giờ mặt trời thực (kinh độ làm tròn 0,1° trên máy người dùng; engine không lưu).
  gio: z.enum(["dong_ho", "mat_troi"]).optional(),
  kinh_do: z.number().min(-180).max(180).optional(),
  huong_hop: z.array(z.enum(["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"])).max(8).optional(),
};
export const BanIn = z.object({ ...chung, thoi_diem: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).optional() }).strict();
export const NgayIn = z.object({ ...chung, ngay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).strict();
