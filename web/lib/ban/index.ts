// UI-5 — từ điển giao diện của ba bản dùng kho lời riêng (máy chủ: đọc theo mã ngôn ngữ của lượt tải).
import type { TuDien } from "@/lib/ban/kieu";
import { TD as HANT } from "@/lib/ban/zh-hant";
import { TD as HANS } from "@/lib/ban/zh-hans";
import { TD as KO } from "@/lib/ban/ko";

export const BAN: Readonly<Record<string, TuDien>> = { "zh-hant": HANT, "zh-hans": HANS, ko: KO };
