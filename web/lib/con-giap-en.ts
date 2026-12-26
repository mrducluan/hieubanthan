// Bản Anh: pinyin của can và chi khó nhớ và có chỗ trùng chữ (can Mậu và chi Ngọ cùng là "Wu"; "You" trùng đại từ). Người đọc
// tiếng Anh quen gọi "Fire Horse", "Metal Rooster" → hiện thêm hành của can + con giáp của chi. Chỉ là NHÃN tra theo mã
// (cùng bảng `can_chi` trong ten_en.json của engine), không phải phép tính.
export const CAN_EN: Record<string, string> = {
  "Giáp": "Yang Wood", "Ất": "Yin Wood", "Bính": "Yang Fire", "Đinh": "Yin Fire", "Mậu": "Yang Earth",
  "Kỷ": "Yin Earth", "Canh": "Yang Metal", "Tân": "Yin Metal", "Nhâm": "Yang Water", "Quý": "Yin Water",
};
export const CHI_EN: Record<string, string> = {
  "Tý": "Rat", "Sửu": "Ox", "Dần": "Tiger", "Mão": "Rabbit", "Thìn": "Dragon", "Tỵ": "Snake",
  "Ngọ": "Horse", "Mùi": "Goat", "Thân": "Monkey", "Dậu": "Rooster", "Tuất": "Dog", "Hợi": "Pig",
};

/** ("Bính", "Ngọ") → "Fire Horse". Mã lạ → "" (nơi gọi bỏ dòng). */
export function truEn(can?: string | null, chi?: string | null): string {
  const h = CAN_EN[can ?? ""]?.split(" ")[1], c = CHI_EN[chi ?? ""];
  return h && c ? `${h} ${c}` : "";
}

/** Tên chi kèm con giáp: "Wu" → "Wu (Horse)"; tên đã có ngoặc thì giữ. */
export function chiRoEn(chi: string, ten: string): string {
  const c = CHI_EN[chi];
  return !c || ten.includes("(") ? ten : `${ten} (${c})`;
}
