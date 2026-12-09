// LANG-1 — chữ RIÊNG của trang chủ bản Anh (/en = rewrite của app/page.tsx, cùng bố cục bản Việt). Chữ của các khối dùng
// chung nằm ở cột `en` của bảng chữ lib/chu/trang-chu.ts; ở đây chỉ có phần bản Việt lấy từ sổ trang / CMS (tiêu đề, H1, lời
// dẫn) và khối AEO chỉ bản Anh có (cách dựng bài đọc + hỏi đáp — phải khớp FAQPage JSON-LD). Mỗi câu phải đúng với hệ thống
// đang chạy: bản Anh miễn phí, không cần tài khoản, các mảng đã mở liệt kê ở lib/duong-en.json.
export const EN_TRANG_CHU = {
  tieu_de: "Hieuban — Numerology, tarot and Chinese metaphysics, free",
  mo_ta: "Your Life Path and core numbers, a tarot spread that answers the question you asked, plus BaZi, Zi Wei Dou Shu, I Ching, feng shui and astrology. Shown step by step, with sources. No predictions, no sign-up.",
  h1: "What’s *your number?*",
  loi_dan: "Enter your name and date of birth. In 30 seconds you’ll see where you are strong, where you tend to trip, and *what this year is asking of you*.",
  cach_lam: {
    nho: "Method", lon: "How a reading is built",
    buoc: [
      ["Calculate.", "Your numbers, your chart or the cards you drew are computed by one deterministic engine. The same input always gives the same result, and every step is shown."],
      ["Look it up.", "Each number, star, hexagram and card has a written meaning with its source — the Pythagorean tradition for numerology; Waite’s Pictorial Key (1910), Book T and Mathers (1888) for tarot; the classical texts for the Chinese traditions."],
      ["Assemble.", "Fixed rules decide which boxes appear and in what order. A language model may smooth the phrasing at the very end, but it cannot add a fact that is not in the source."],
      ["You check.", "Portraits come with strengths and blind spots you tick yourself, and a “Resonates with me / Not quite me” button. That feedback carries a code, never your name or date of birth."],
    ],
  },
  hoi_dap_nho: "Questions", hoi_dap_lon: "Before you start",
  hoi_dap: [
    ["Is any of this a prediction?", "No. Numbers and charts describe tendencies to test against your own life; cards describe the situation you asked about and suggest a next step. Nothing here tells you what will happen on a date, and nothing replaces a doctor, a lawyer or your own judgement."],
    ["Why is the Vietnamese site bigger?", "Hieuban started in Vietnam. The English edition covers numerology, tarot, Western astrology, BaZi, Zi Wei Dou Shu, feng shui, the I Ching, face reading and the calendar tools; a few Vietnamese-only parts, such as the blog, follow later."],
    ["Does it cost anything?", "Everything on the English pages is free and needs no account. Your name and date of birth stay in your browser."],
  ],
} as const;
