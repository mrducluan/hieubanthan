// Đo lúc hồ sơ ĐẦU TIÊN được lập trên máy (dùng chung cho form cũ và bản nhập từng câu). Chỉ mã, không có ngày sinh hay tên.
import { ghi, layMaMoi, quenMaMoi } from "@/lib/do-luong";

export function baoHoSoMoi(nuocNgoai: boolean): void {
  // reading_started ghi khi kết quả hiện ra ở từng mảng (lib/do-luong batDauDoc), không ghi ở đây.
  ghi("profile_created", { kind: "may", nuoc_ngoai: nuocNgoai });
  const ma = layMaMoi();
  if (ma) { ghi("referral_signup", { ma_moi: ma }); quenMaMoi(); }
}
