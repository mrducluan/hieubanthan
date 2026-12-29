// RS-BA2 — âm lịch lập lá số Tử vi của từng bản: người Hàn dùng âm lịch Hàn Quốc (UTC+9), người Hoa lịch Trung Quốc (UTC+8). Lá số ở mọi
// trang của bản (Tử vi, Vận năm) phải cùng một lịch, và cùng lịch với ô nhập ngày âm.
import type { MaBan } from "./kieu";

export type LichLaSo = "viet" | "trung" | "han";
export const lichCuaBan = (ma: MaBan): "trung" | "han" => (ma === "ko" ? "han" : "trung");
