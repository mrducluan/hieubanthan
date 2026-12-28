// ND-7 — bảng chữ trang chủ (`/`). Sửa chữ mặc định ở đây = đổi chữ trên web; người biên tập đổi ở CMS → Trang website
// → "/" → tab "Chữ trên trang". `*…*` = đoạn nhấn. Mỗi dòng phía Hiểu Bản Thân của bảng so sánh phải đúng với hệ thống
// đang chạy (TC-HOOK) — kiểm định CMS không biết điều này, người duyệt phải đọc.
import type { BangChu, BangHinh } from "@/lib/chu-trang";

const CO = "Cỡ chữ đầu trang";
const CO_CHON = [
  { gia_tri: "nho", nhan: "Nhỏ" }, { gia_tri: "thuong", nhan: "Vừa" },
  { gia_tri: "lon", nhan: "Lớn" }, { gia_tri: "rat_lon", nhan: "Rất lớn" },
] as const;
const D = "Đầu trang", DM = "Dòng điểm mù chạy", SS = "Vì sao xem ở đây", B = "Bảng so sánh", M = "Các mảng huyền học", G = "Bài đọc ghép", R = "Ô riêng tư";

const DIEM_MU: [number, string, string][] = [
  [2, "Nói “có” khi trong lòng muốn nói “không”.", "Saying “yes” when you mean “no.”"],
  [7, "Nghĩ rất nhiều, chia sẻ rất ít.", "Thinking deeply, sharing very little."],
  [9, "Miệng nói đã buông, lòng thì chưa.", "Saying you have let go when you still hold on."],
  [1, "Ôm hết việc vì ngại nhờ người khác.", "Taking everything on rather than asking for help."],
  [6, "Lo thay, quyết thay cho người mình thương.", "Worrying and deciding on behalf of the people you love."],
  [3, "Bắt đầu thì nhiều, làm xong thì ít.", "Starting many things, finishing few."],
  [8, "Đo giá trị bản thân bằng thành tích.", "Measuring your self-worth by achievements."],
  [5, "Hễ chán là muốn đổi.", "Wanting a change the moment boredom sets in."],
  [4, "Nghĩ nghỉ ngơi là lười.", "Mistaking rest for laziness."],
];

const HANG: [string, string, string, string, string, string][] = [
  ["Con số của bạn", "Tính bằng công thức cố định. Cùng một ngày sinh, lần nào cũng ra một số.",
    "Tự cộng trong lúc viết câu trả lời. Có lúc sai, hỏi lại có khi ra số khác.",
    "Your numbers", "Computed by a fixed formula. Same birth date always yields the same numbers.",
    "Does arithmetic on the fly while writing text. Can miscalculate or change on retry."],
  ["Cách tính", "Hiện từng bước cộng để bạn tự kiểm lại.", "Thường chỉ đưa kết quả, ít khi nói dùng cách nào.",
    "Calculation steps", "Shows every reduction step so you can verify it yourself.",
    "Usually gives the final number without showing which rule was used."],
  ["Ý nghĩa lấy từ đâu", "Kho tri thức biên soạn theo sách và trường phái, mục nào cũng ghi nguồn, có chủ biên duyệt.",
    "Gom từ khắp nơi trên mạng, không rõ nguồn. Đôi khi bịa chi tiết nghe rất thật.",
    "Where meanings come from", "Structured knowledge base drawn from named books and schools, cited and editor-reviewed.",
    "Blended from across the web without citations; can invent plausible-sounding details."],
  ["Âm lịch, giờ sinh", "Âm lịch Việt Nam, tính cả múi giờ cũ trước 1975 và ranh giới giờ Tý.",
    "Đổi lịch theo ước đoán, dễ lệch tháng âm hay giờ sinh.",
    "Lunar calendar & birth hour", "Authentic lunar math, historical time zones, and Zi-hour boundaries.",
    "Often estimates lunar dates, risking off-by-one lunar months or hour shifts."],
  ["Trường phái", "Ghi rõ đang theo phái nào, cho bạn đổi phái để so.", "Trộn nhiều phái trong một câu trả lời mà không báo.",
    "Schools & traditions", "States which school is active and lets you switch schools side by side.",
    "Mixes multiple schools in one reply without telling you."],
  ["Cách nói", "Nói cả điểm mạnh lẫn điểm mù. Không doạ, không bán vật phẩm giải hạn.", "Dễ chiều theo cách bạn hỏi, nói điều bạn muốn nghe.",
    "Tone & balance", "Covers strengths alongside blind spots. No fear-mongering, no talisman sales.",
    "Tends to flatter or mirror what your prompt implies you want to hear."],
  ["Đúng tới đâu", "Bạn tự tích nét nào đúng, nét nào chưa. Có bài còn hiện bao nhiêu phần trăm người đọc thấy đúng.",
    "Không có cách nào biết nó nói trúng tới đâu.",
    "How reliable it is", "You mark what rings true and what doesn't. Long readings also show reader-verified rates.",
    "No way to tell how often a claim actually holds up."],
  ["Ngày sinh của bạn", "Hồ sơ lưu trên máy bạn. Phần diễn đạt tự động không nhận họ tên hay ngày sinh.",
    "Nằm trong lịch sử trò chuyện trên máy chủ của bên thứ ba.",
    "Your birth data", "Your profile stays in your browser. The phrasing layer never sees your name or birth date.",
    "Stored in third-party chat history on external servers."],
];

const MANG: [string, string, string, string, string][] = [
  ["tu_vi", "Tử vi", "Lá số 12 cung, đại hạn, lưu niên", "Zi Wei Dou Shu", "12-palace chart, 10-year periods, annual flows"],
  ["bat_tu", "Bát tự", "Tứ trụ, ngũ hành, đại vận", "BaZi", "Four Pillars, Five Elements, Luck Pillars"],
  ["kinh_dich", "Kinh Dịch", "Gieo một quẻ cho một việc đang cân nhắc", "I Ching", "Cast a hexagram for a decision you are weighing"],
  ["phong_thuy", "Phong thuỷ", "Mệnh quái, hướng nhà hợp tuổi", "Feng Shui", "Kua number and favorable home directions"],
  // NT-1, TR-1: hai mảng mới — không cần giờ sinh.
  ["nhan_tuong", "Nhân tướng học", "Tự soi gương, đọc theo sách tướng xưa", "Face Reading", "Guided mirror check grounded in classic texts"],
  ["tarot", "Tarot", "Tự xáo, tự rút lá cho một việc đang bí", "Tarot", "Shuffle and draw cards for a stuck situation"],
  ["ky_mon", "Kỳ Môn Độn Giáp", "Giờ nào, hướng nào thuận cho việc bạn định làm", "Qi Men Dun Jia", "Which hour and direction suit what you plan to do"],
  ["chiem_tinh", "Chiêm tinh", "Bản đồ sao lúc bạn sinh, cung Mặt Trời, Mặt Trăng", "Western Astrology", "Your birth chart: Sun sign, Moon sign and more"],
];

// Bài đọc ghép nhiều mảng (CD-1, NAM-1/2): đặt cạnh nhau, không thay mảng nào. Mô tả phải đúng với trang đang chạy.
const GHEP: [string, string, string, string, string, string][] = [
  ["chan_dung", "/chan-dung", "Chân dung tổng hợp", "Bạn là người thế nào: nét nào nhiều cách xem cùng nhắc, chỗ nào bạn có hai mặt",
    "Combined Portrait", "What kind of person you are: traits several views agree on, and where you have two sides"],
  ["thoi_gian", "/thoi-gian-toi", "Thời gian tới của bạn", "3 tháng và 12 tháng tới theo ngày sinh, mỗi tháng một việc nên làm",
    "Your Year Ahead", "The next 3 and 12 months from your birth date, with focus areas by month"],
  ["nam", "/nam", "Xem theo năm", "Năm con gì, Tam tai, tuổi làm nhà, cưới hỏi, sinh con",
    "By Birth Year", "Zodiac year, Tam Tai, house-building, wedding, and childbirth year customs"],
];

export const SO_DIEM_MU = DIEM_MU.length;
export const SO_HANG_SO_SANH = HANG.length;
export const KHOA_MANG = MANG.map(([k]) => k);
export const DS_GHEP = GHEP.map(([k, href]) => ({ khoa: k, href }));

export const CHU_TRANG_CHU = {
  // TC-HOOK2 (2026-10-29): 3 người đọc thử chọn phương án "Năm nay của bạn" — lời ngắn, nói rõ nhận gì + năm nay.
  "dau.nhan_tren": { nhom: D, nhan: "Dòng nhỏ trên tiêu đề", mac_dinh: "Thần số học · Miễn phí", en: "Hieuban · Free · No sign-up", toi_da: 60 },
  // Hai chip đặt dưới hình vòng số (cân hai cột trên máy tính).
  "dau.chip_1": { nhom: D, nhan: "Chip 1 dưới hình (biểu tượng tia sét)", mac_dinh: "Không cần tài khoản", en: "No account needed", toi_da: 40 },
  "dau.chip_2": { nhom: D, nhan: "Chip 2 dưới hình (biểu tượng danh sách)", mac_dinh: "Đúng hay sai, bạn tự chấm", en: "You decide what rings true", toi_da: 40 },
  // Cỡ chữ = lựa chọn có sẵn (không px tự do): web đổi bằng lớp Tailwind cố định (lib/kieu-chu.ts CO_TRANG_CHU).
  "co.h1": { nhom: CO, nhan: "Cỡ tiêu đề lớn (\"Bạn là số mấy?\")", mac_dinh: "thuong", lua_chon: CO_CHON },
  "co.diem_mu": { nhom: CO, nhan: "Cỡ dòng điểm mù chạy", mac_dinh: "thuong", lua_chon: CO_CHON },
  "co.chip": { nhom: CO, nhan: "Cỡ hai chip dưới hình", mac_dinh: "thuong", lua_chon: CO_CHON },
  "diem_mu.nhan": { nhom: DM, nhan: "Nhãn đỏ bên trái", mac_dinh: "Có quen không?", en: "Sound familiar?", toi_da: 20 },
  ...Object.fromEntries(DIEM_MU.map(([so, cau, cauEn], i) => [`diem_mu.cau_${i + 1}`,
    { nhom: DM, nhan: `Câu ${i + 1} (mỗi câu hiện 3 giây; *Số n* = phần vàng)`, mac_dinh: `*Số ${so}* ${cau}`, en: `*No. ${so}* ${cauEn}`, toi_da: 120 }])),

  "so_sanh.nho": { nhom: SS, nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Vì sao xem ở đây", en: "Why read here", toi_da: 60 },
  "so_sanh.lon": { nhom: SS, nhan: "Tiêu đề mục", mac_dinh: "Chatbot trả lời rất trôi. Nhưng con số có đúng không?", en: "AI chatbots sound fluent. But is the math actually right?", toi_da: 120 },
  "so_sanh.mo_ta": { nhom: SS, nhan: "Mô tả dưới tiêu đề", toi_da: 300,
    mac_dinh: "Hỏi chatbot AI về thần số hay lá số, câu trả lời lúc nào cũng nghe hay. Cái khó là biết câu nào đúng, câu nào tự bịa.",
    en: "Ask a general AI chatbot about numerology or a birth chart and the reply always sounds smooth. The hard part is knowing which details are real and which were invented." },
  "so_sanh.vi_du_tieu_de": { nhom: SS, nhan: "Thẻ ví dụ — dòng đầu", mac_dinh: "Thử với ngày sinh 24/10/1988", en: "Test with October 24, 1988", toi_da: 80 },
  "so_sanh.vi_du_cach_1": { nhom: SS, nhan: "Thẻ ví dụ — tên cách 1", mac_dinh: "Cách 1 · cộng hết các chữ số", en: "Method 1 · add every digit across", toi_da: 60 },
  "so_sanh.vi_du_cach_2": { nhom: SS, nhan: "Thẻ ví dụ — tên cách 2", mac_dinh: "Cách 2 · rút gọn ngày, tháng, năm trước", en: "Method 2 · reduce day, month, and year first", toi_da: 60 },
  "so_sanh.vi_du_ket": { nhom: SS, nhan: "Thẻ ví dụ — câu kết (*…* = in đậm)", toi_da: 400,
    mac_dinh: "Hai cách đều đang được dùng, ra hai con số khác hẳn. Chatbot thường không nói nó chọn cách nào — hỏi lại có khi ra số khác. *Ở đây bạn thấy từng bước và tự chọn cách tính.*",
    en: "Both methods are widely used and give two completely different numbers. A chatbot rarely tells you which method it picked — ask twice and you may get a different answer. *Here you see every step and choose the method yourself.*" },
  "so_sanh.cot_tieu_chi": { nhom: B, nhan: "Tiêu đề cột 1", mac_dinh: "Tiêu chí", en: "Criteria", toi_da: 30 },
  "so_sanh.huy_hieu": { nhom: B, nhan: "Huy hiệu cột Hiểu Bản Thân", mac_dinh: "Nên chọn", en: "Built for this", toi_da: 25 },
  "so_sanh.cot_hbt": { nhom: B, nhan: "Tên cột Hiểu Bản Thân", mac_dinh: "Hiểu Bản Thân", en: "Hieuban", toi_da: 40 },
  "so_sanh.cot_hbt_phu": { nhom: B, nhan: "Dòng phụ cột Hiểu Bản Thân", mac_dinh: "Bộ tính + kho tri thức có nguồn", en: "Deterministic engine + sourced knowledge base", toi_da: 80 },
  "so_sanh.cot_ai": { nhom: B, nhan: "Tên cột so sánh (không ghi tên hãng — Luật Quảng cáo)", mac_dinh: "Chatbot AI đa năng", en: "General AI chatbot", toi_da: 40 },
  "so_sanh.cot_ai_phu": { nhom: B, nhan: "Dòng phụ cột so sánh", mac_dinh: "Hỏi tự do trong khung chat", en: "Free-form chat prompt", toi_da: 60 },
  ...Object.fromEntries(HANG.flatMap(([tc, hbt, ai, tcEn, hbtEn, aiEn], i) => [
    [`so_sanh.hang_${i + 1}_tieu_chi`, { nhom: B, nhan: `Hàng ${i + 1} — tiêu chí`, mac_dinh: tc, en: tcEn, toi_da: 40 }],
    [`so_sanh.hang_${i + 1}_hbt`, { nhom: B, nhan: `Hàng ${i + 1} — Hiểu Bản Thân (phải đúng với hệ thống)`, mac_dinh: hbt, en: hbtEn, toi_da: 200 }],
    [`so_sanh.hang_${i + 1}_ai`, { nhom: B, nhan: `Hàng ${i + 1} — chatbot`, mac_dinh: ai, en: aiEn, toi_da: 200 }],
  ])),
  "so_sanh.ket": { nhom: B, nhan: "Câu dưới bảng", toi_da: 360,
    mac_dinh: "Chatbot AI vẫn rất giỏi nhiều việc khác. Hiểu Bản Thân cũng dùng AI, nhưng chỉ ở bước cuối: viết lại cho dễ đọc. Con số do bộ tính quyết, ý nghĩa do kho tri thức quyết — AI không được thêm điều gì ngoài đó.",
    en: "General AI chatbots are useful for many tasks. Hieuban uses language models only at the final step to smooth phrasing — the engine computes every chart and the sourced knowledge base defines every meaning. Nothing extra can be added." },
  "so_sanh.nut": { nhom: B, nhan: "Nút dưới bảng (mở /than-so)", mac_dinh: "Xem con số của bạn", en: "Get my numbers", toi_da: 40 },

  "mang.nho": { nhom: M, nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Khám phá sâu hơn", en: "Go deeper", toi_da: 60 },
  "mang.lon": { nhom: M, nhan: "Tiêu đề mục", mac_dinh: "Tám bộ môn huyền học, một hồ sơ", en: "Eight traditions, one profile", toi_da: 120 },
  "mang.mo_ta": { nhom: M, nhan: "Mô tả dưới tiêu đề", toi_da: 300,
    mac_dinh: "Sau thần số, bạn đi tiếp vào mảng mình tò mò — dùng luôn hồ sơ đã nhập. Tử vi, Bát tự cần thêm giờ sinh; xem tướng và Tarot thì không.",
    en: "After Numerology, step into any tradition you are curious about using the same saved profile. Zi Wei and BaZi use your birth time; Face Reading and Tarot do not." },
  // Lối đi tiếp dưới thẻ mảng: trang trụ không có thẻ riêng (chỉ tay, đội ngũ) + bảng giá. Chữ link = từ khoá trang đích (SEO-1).
  "mang.lien_chi_tay": { nhom: M, nhan: "Link phụ 1 (mở /chi-tay)", mac_dinh: "Xem chỉ tay online", en: "Palmistry", toi_da: 40 },
  "mang.lien_doi_ngu": { nhom: M, nhan: "Link phụ 2 (mở /quan-ly-nhan-su)", mac_dinh: "Quản lý nhân sự theo ngũ hành", en: "Five-Element team map", toi_da: 40 },
  "mang.lien_goi_xem": { nhom: M, nhan: "Link phụ 3 (mở /goi-xem)", mac_dinh: "Các gói xem luận giải", en: "Reading plans", toi_da: 40 },
  "mang.xem_tat_ca": { nhom: M, nhan: "Link dưới các thẻ (mở /huyen-hoc)", mac_dinh: "Xem cả chín bộ môn và công cụ lịch, tuổi", en: "Explore all traditions, calendar & age tools", toi_da: 60 },
  ...Object.fromEntries(MANG.flatMap(([k, ten, mo, tenEn, moEn]) => [
    [`mang.${k}_ten`, { nhom: M, nhan: `Thẻ ${ten} — tên`, mac_dinh: ten, en: tenEn, toi_da: 30 }],
    [`mang.${k}_mo`, { nhom: M, nhan: `Thẻ ${ten} — mô tả`, mac_dinh: mo, en: moEn, toi_da: 80 }],
  ])),

  // CV-4: ô hỏi một quyết định (trang chủ) → /co-van.
  "cv.nho": { nhom: G, nhan: "Dòng nhỏ trên tiêu đề mục (cũng là nhãn ô nhập)", mac_dinh: "Bạn đang cân nhắc điều gì?", en: "What decision are you weighing?", toi_da: 60 },
  "cv.lon": { nhom: G, nhan: "Tiêu đề mục", mac_dinh: "Một quyết định cần chọn thời điểm?", en: "A decision that needs timing?", toi_da: 120 },
  "cv.mo_ta": { nhom: G, nhan: "Mô tả dưới tiêu đề", toi_da: 340,
    mac_dinh: "Mở shop, mua nhà, nghỉ việc, góp vốn: gõ câu hỏi như hỏi một người quen. Hệ thống nói tháng nào hợp, cần chuẩn bị gì, hướng cửa có hợp không, và nói rõ khi các cách xem nhìn khác nhau.",
    en: "Opening a shop, buying a home, changing jobs, partnering with a friend: ask in plain words. See which months line up, what to prepare, door direction checks, and where traditions diverge." },
  "cv.o_goi_y": { nhom: G, nhan: "Chữ gợi trong ô nhập", mac_dinh: "Ví dụ: Năm sau tôi có nên mở shop không?", en: "Example: Should I open a shop next year?", toi_da: 80 },
  "cv.nut": { nhom: G, nhan: "Chữ nút", mac_dinh: "Hỏi Cố vấn", en: "Ask the Advisor", toi_da: 30 },
  "cv.chip_nhan": { nhom: G, nhan: "Nhãn cho trình đọc màn hình của hàng câu gợi ý", mac_dinh: "Câu hỏi thường gặp", en: "Common decision questions", toi_da: 60 },
  "cv.ghi_chu": { nhom: G, nhan: "Dòng nhỏ dưới ô", mac_dinh: "Miễn phí, không lưu câu hỏi. Chưa biết giờ sinh vẫn xem được.", en: "Free, and your typed question is never stored. Works even without a birth time.", toi_da: 120 },
  "cv.lien_kinh_doanh": { nhom: G, nhan: "Link phụ (mở /co-van-kinh-doanh)", mac_dinh: "Dành cho chủ cơ sở", en: "For business owners & founders", toi_da: 40 },
  "ghep.nho": { nhom: G, nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Ghép lại cho rõ", en: "Combined Views", toi_da: 60 },
  "ghep.lon": { nhom: G, nhan: "Tiêu đề mục", mac_dinh: "Khi một cách nhìn chưa đủ", en: "When one lens isn't enough", toi_da: 120 },
  "ghep.mo_ta": { nhom: G, nhan: "Mô tả dưới tiêu đề", toi_da: 300,
    mac_dinh: "Ba bài đọc đặt nhiều mảng cạnh nhau. Chỗ nhiều cách cùng thấy thì nói chắc hơn; chỗ khác nhau thì nói rõ là khác, không chọn hộ bạn.",
    en: "Three combined readings place multiple traditions side by side. Where they agree, the signal is clearer; where they differ, we explain why instead of choosing for you." },
  ...Object.fromEntries(GHEP.flatMap(([k, , ten, mo, tenEn, moEn]) => [
    [`ghep.${k}_ten`, { nhom: G, nhan: `Thẻ ${ten} — tên`, mac_dinh: ten, en: tenEn, toi_da: 40 }],
    [`ghep.${k}_mo`, { nhom: G, nhan: `Thẻ ${ten} — mô tả`, mac_dinh: mo, en: moEn, toi_da: 100 }],
  ])),

  // Thẻ Numerology chỉ có ở lưới bản Anh (thế chỗ mảng chưa mở bản Anh); bản Việt đã có thần số ở đầu trang.
  "mang.than_so_ten": { nhom: M, nhan: "Thẻ Thần số học (chỉ bản Anh) — tên", mac_dinh: "Thần số học", en: "Numerology", toi_da: 30 },
  "mang.than_so_mo": { nhom: M, nhan: "Thẻ Thần số học (chỉ bản Anh) — mô tả", mac_dinh: "Bốn con số cốt lõi, năm cá nhân", en: "Four core numbers, your personal year", toi_da: 80 },
  "rieng_tu.dam": { nhom: R, nhan: "Phần in đậm", mac_dinh: "Riêng tư theo mặc định.", en: "Private by default.", toi_da: 60 },
  "rieng_tu.chu": { nhom: R, nhan: "Phần còn lại (phải khớp Chính sách quyền riêng tư)", toi_da: 300,
    mac_dinh: "Tên và ngày sinh lưu trên máy của bạn. Chỉ khi bạn bấm “Lưu vào tài khoản” thì hồ sơ mới được lưu trên máy chủ — và bạn xoá được bất cứ lúc nào.",
    en: "Your name and date of birth stay in your browser and are sent only to compute your reading. Readings are not stored with your identity." },
} as const satisfies BangChu;

/** ND-7 đợt 2 — hình trang chủ thay được bằng ảnh thư viện CMS (tab "Hình trên trang"). */
export const HINH_TRANG_CHU: BangHinh = {
  "hero.hinh": { nhom: "Đầu trang", nhan: "Hình lớn cạnh tiêu đề", goi_y: "Vuông, ≥ 1000×1000, nền tối hoặc trong suốt",
    mac_dinh: "Bầu trời số 1–9 vẽ bằng code, có chuyển động" },
  ...Object.fromEntries(MANG.map(([k, ten]) => [`mang.${k}`, { nhom: "Các mảng huyền học", nhan: `Biểu tượng thẻ ${ten}`,
    goi_y: "Vuông hoặc ngang 2:1, ≥ 256 px, nền trong suốt", mac_dinh: `Biểu tượng ${ten} vẽ bằng code` }])),
};
