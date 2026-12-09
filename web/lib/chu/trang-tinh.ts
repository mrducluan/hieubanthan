// ND-7 — bảng chữ các trang tĩnh còn chữ cứng ngoài H1/lời dẫn: /huyen-hoc, /kien-thuc. Sửa ở CMS → Trang website → URL
// → tab "Chữ trên trang". Tên/mô tả các thẻ chủ đề ở /kien-thuc lấy theo H1/lời dẫn của chính trang chủ đề (sửa ở đó).
import type { BangChu, BangHinh } from "@/lib/chu-trang";

const THE = "Thẻ các hệ thống";
// [khoá, tên, câu hỏi gốc, mô tả đời thường, 3 điều nhận được, cần gì, nút] — câu lấy từ sổ trang của từng công cụ (lib/so-trang.ts).
const MANG: [string, string, string, string, [string, string, string], string, string][] = [
  ["than_so", "Thần số học", "Mình là người thế nào, đang ở nhịp năm nào?",
    "Bốn con số cốt lõi từ họ tên và ngày sinh. Mỗi số kèm 3 điểm mạnh, 3 điểm mù — bạn tự tích xem nó nói trúng mấy điều.",
    ["Cách tính từng bước, tự kiểm lại được", "Hai phái Pythagoras và Chaldea", "Năm, tháng, ngày cá nhân"], "Cần tên, ngày sinh", "Xem con số của bạn"],
  ["tu_vi", "Tử vi", "Mười hai mặt đời mình, mặt nào thuận, mặt nào cần lưu ý?",
    "Lá số 12 cung an theo âm lịch Việt Nam, tính cả múi giờ cũ trước 1975. Lời thường đọc trước, thuật ngữ để sau.",
    ["Từng chặng 10 năm và năm nay", "Nhịp 3 tháng tới", "Xem lá số 2 người"], "Cần giờ sinh, giới tính, nơi sinh", "Lập lá số Tử vi"],
  ["bat_tu", "Bát tự", "Mình mạnh hành gì, thiếu hành gì?",
    "Bốn cột năm – tháng – ngày – giờ sinh cho biết bạn mạnh hành nào, thiếu hành nào. Chỗ sách xưa hiểu hai cách thì trình bày cả hai để bạn tự cân nhắc.",
    ["Từng chặng 10 năm của bạn", "Kiểu lá số theo tháng sinh", "So với những năm đã qua"], "Cần giờ sinh, giới tính, nơi sinh", "Xem Bát tự của bạn"],
  ["phong_thuy", "Phong thuỷ", "Nhà này có hợp mình không?",
    "Đo hướng cửa bằng điện thoại: bạn hợp phía nào, từng phòng nên đặt gì, tháng nào nên sửa. Không bán vật phẩm hoá giải.",
    ["La bàn ngay trên điện thoại", "Nhà phố và chung cư", "Việc làm từ 0 đồng"], "Cần năm sinh, giới tính", "Xem nhà của bạn"],
  ["kinh_dich", "Kinh Dịch", "Đang phân vân một việc?",
    "Gieo một quẻ cho đúng một câu hỏi: việc đang thuận hay cần đổi cách, tuần này nên làm gì. Có nguyên văn Chu Dịch và lời giải thích dễ hiểu.",
    ["Gieo 3 đồng xu hoặc Mai Hoa", "64 quẻ, 384 hào có nguồn", "Ba cách đọc một quẻ"], "Chỉ cần một câu hỏi", "Gieo một quẻ"],
  ["nhan_tuong", "Nhân tướng học", "Gương mặt mình kể gì về mình?",
    "Tự soi gương, trả lời 31 câu về trán, mày, mắt, mũi, miệng, cằm — sách tướng xưa đọc ra tính cách, việc, tiền, sức khoẻ, tuổi lưu niên. Không cần gửi ảnh.",
    ["Bản đồ gương mặt tô theo từng vùng", "Năm nay sách xem ở vùng nào", "Việc 0 đồng đổi nếp mặt"], "Chỉ cần một tấm gương", "Soi gương mặt của bạn"],
  ["tarot", "Tarot", "Một việc đang bí, lá bài nói gì?",
    "Nhấn giữ xáo bài, tự rút từ quạt 78 lá, lật từng lá. Bốn trường phái có sách — Waite, Golden Dawn, Marseille, B.O.T.A. — cùng đọc một trải bài.",
    ["Năm kiểu trải bài, có Celtic Cross", "Đường nối lá hợp – xung ngay trên bàn", "Việc nên làm trong 72 giờ"], "Chỉ cần một câu hỏi", "Rút bài của bạn"],
  ["ky_mon", "Kỳ Môn Độn Giáp", "Giờ này nên đi hướng nào?",
    "Mỗi hai tiếng, tám hướng quanh bạn đổi vai một lần. Chọn việc định làm — gặp gỡ, ký kết, đi xa, giấy tờ — để biết giờ nào, hướng nào hợp trong ngày.",
    ["Tám hướng của giờ đang đi", "Giờ hợp việc trong ngày", "Câu sách xưa cho từng cửa"], "Không cần ngày sinh", "Xem giờ và hướng"],
  ["chiem_tinh", "Chiêm tinh", "Lúc mình ra đời, bầu trời trông thế nào?",
    "Các hành tinh nằm ở cung hoàng đạo nào lúc bạn sinh: cung Mặt Trời, Mặt Trăng, cung Mọc, 12 nhà, góc chiếu — đặt cạnh Bát tự và Tử vi để thấy hai cách nhìn bổ cho nhau.",
    ["Bản đồ sao vẽ theo ngày giờ sinh", "Mặt Trời, Mặt Trăng, cung Mọc", "Đối chiếu hai bản đồ sao, không chấm điểm"], "Cần ngày sinh, nơi sinh", "Lập bản đồ sao"],
];

const MANG_EN: Record<string, [string, string, string, [string, string, string], string, string]> = {
  than_so: ["Numerology", "How am I wired, and what cycle am I in?",
    "Four core numbers from your name and birth date. Each number pairs strengths with blind spots so you check what rings true.",
    ["Step-by-step math you can verify", "Pythagorean, Chaldean & Phillips schools", "Personal Year, Month & Day rhythm"], "Needs name & birth date", "See my numbers"],
  tu_vi: ["Zi Wei Dou Shu", "Across 12 areas of life, where is the wind at my back?",
    "A 12-palace Purple Star chart set up by historical time zones and lunar calendar. Plain English first, classical terms in notes.",
    ["10-year periods and this year", "Next 3 months at a glance", "Compare two charts side by side"], "Needs birth time, sex & birthplace", "Draw my Zi Wei chart"],
  bat_tu: ["BaZi (Four Pillars)", "Which elements run strong in me, and which run thin?",
    "Four pillars of year, month, day, and hour reveal your Five-Element balance. When classical methods disagree, both are shown clearly.",
    ["10-year Luck Pillars", "Useful God read two ways", "Test readings against past years"], "Needs birth time, sex & birthplace", "See my BaZi chart"],
  phong_thuy: ["Feng Shui", "Does this home or shop fit me?",
    "Measure your doorway with a phone compass or map: your four favorable directions, room placement, and repair timing. Never sells cures.",
    ["Phone compass & satellite map", "Houses and apartments", "Zero-cost layout adjustments first"], "Needs birth year & sex", "Check my home"],
  kinh_dich: ["I Ching", "Weighing one specific decision?",
    "Cast a hexagram for one question: see whether things are flowing or need a different angle, with original Chinese texts and plain English.",
    ["Three coins, Plum Blossom, or hand cast", "All 64 hexagrams & 384 lines sourced", "Three classical reading lenses"], "Just one question", "Cast a hexagram"],
  nhan_tuong: ["Face Reading", "What do classical face-reading books note about my features?",
    "Follow a 31-question mirror check — or optional on-device photo measurement (photos never leave your browser) — for an eight-chapter reading.",
    ["Interactive face-area map", "Annual age-position highlights", "Zero-cost everyday habit notes"], "Just a mirror", "Start face reading"],
  tarot: ["Tarot", "Stuck on a choice — what do the cards highlight?",
    "Hold to shuffle with your own hand, draw from 78 cards, and get a direct answer first backed by Waite, Golden Dawn, Marseille, and B.O.T.A.",
    ["Seven spreads including Celtic Cross", "Elemental dignities between neighbors", "Three small steps for the next 72 hours"], "Just one question", "Draw a spread"],
  ky_mon: ["Qi Men Dun Jia", "Which direction favors this hour?",
    "Every two hours, the eight directions shift roles. Pick your task to see which hour and direction align today.",
    ["Eight directions for this hour", "Best hours for your task today", "Classical gate notes"], "No birth date needed", "Check hour & direction"],
  chiem_tinh: ["Western Astrology", "What did the sky look like when I was born?",
    "Sun, Moon, Ascendant, 12 houses, Ptolemaic dignities, live transits, and a side-by-side bridge to BaZi and Zi Wei Dou Shu.",
    ["Full natal wheel & aspect grid", "Sun, Moon & Rising signs", "Synastry & Composite with no scores"], "Needs birth date & birthplace", "Draw birth chart"],
};

const HOI: [string, string, string, string][] = [
  ["Mình là người thế nào?", "Thần số học", "How am I wired?", "Numerology"],
  ["Hai người hoà ở đâu, va ở đâu?", "Hợp đôi", "Where do we flow or clash?", "Compatibility"],
  ["Năm nay mình nên để ý mảng nào?", "Tử vi", "What should I watch this year?", "Zi Wei Dou Shu"],
  ["Mình mạnh hành gì, cần bù hành gì?", "Bát tự", "Which elements do I lack?", "BaZi"],
  ["Có nên nhận việc này không?", "Kinh Dịch", "Should I take this path?", "I Ching"],
  ["Nhà này có hợp mình không?", "Phong thuỷ", "Does this home suit me?", "Feng Shui"],
  ["Gương mặt mình kể gì về mình?", "Nhân tướng học", "What do my features reflect?", "Face Reading"],
  ["Ngày nào làm việc lớn cho thuận?", "Xem ngày tốt", "Which date fits a big step?", "Auspicious Dates"],
];

const LICH: [string, string, string, string][] = [
  ["Hôm nay của bạn", "Ngày cá nhân, âm lịch, một câu tự soi", "Your day today", "Personal Day, lunar date & one reflection"],
  ["Xem ngày tốt", "Hoàng đạo, giờ tốt, việc nên làm", "Auspicious dates", "Yellow Path days, lucky hours & date search"],
  ["Tuổi làm nhà, cưới hỏi", "Kim lâu, Hoang ốc, Tam tai", "House-building & wedding age", "Vietnamese customs: Kim Lau, Hoang Oc, Tam Tai"],
  ["Tuổi xông đất", "Tuổi hợp gia chủ, giờ đẹp mùng 1", "First-footer for Tet", "Vietnamese Lunar New Year custom"],
  ["Sao hạn theo tuổi", "La Hầu, Kế Đô… đọc bằng lời thường", "Yearly star by age", "Nine yearly stars explained in plain English"],
  ["Hướng xấu theo năm", "Thái Tuế, Tam Sát, Ngũ Hoàng", "Annual afflicted directions", "Tai Sui, Three Killings & Five Yellow"],
  ["Tuổi nào hợp hướng nào", "Nam, nữ sinh 1960–2005", "Best directions by birth year", "Eight Mansions Kua lookup (1960–2005)"],
  ["Lịch âm {nam}", "Tết, tháng nhuận, mùng 1 và rằm", "Lunar calendar {nam}", "Lunar New Year, leap month, new & full moons"],
  ["Đổi lịch âm dương", "Theo âm lịch Việt Nam", "Lunar–solar converter", "Convert Gregorian & lunar dates both ways"],
  ["Thời gian tới của bạn", "3 tháng, 12 tháng, năm tới theo ngày sinh", "Your year ahead", "Next 3 & 12 months from your birth date"],
  ["Xem theo năm", "Năm con gì, Tết, Tam tai, tuổi xung", "Browse by year", "Zodiac animal, Lunar New Year & clashes"],
  ["Cưới năm {nam} tuổi nào", "Kim lâu theo tuổi cô dâu", "Wedding age in {nam}", "Kim Lau check by bride's age"],
];

const SO_SANH: [string, string, string, string, string, string, string, string][] = [
  ["than_so", "Thần số học", "Họ tên, ngày sinh", "Tính cách, điểm mạnh – điểm mù, nhịp năm – tháng – ngày", "Pythagoras; Chaldea (Cheiro, 1926)",
    "Name & birth date", "Tendencies, blind spots, and Personal Year/Month/Day rhythm", "Pythagorean, Chaldean (Cheiro) & David A. Phillips"],
  ["tu_vi", "Tử vi", "Ngày giờ sinh (dương hoặc âm lịch), giới tính, nơi sinh", "12 mặt đời sống, từng giai đoạn 10 năm, năm nay", "Tử vi Đẩu Số, Nam phái lối Việt",
    "Birth date, time, sex & birthplace", "12 life palaces, 10-year periods, and this year", "Zi Wei Dou Shu (Southern & Chinese schools)"],
  ["bat_tu", "Bát tự", "Ngày giờ sinh theo tiết khí", "Ngũ hành mạnh – yếu, đại vận 10 năm", "Tử Bình Chân Thuyên",
    "Birth date & time by solar terms", "Five-Element balance, Useful God & 10-year Luck Pillars", "Ziping Zhenquan & classic BaZi texts"],
  ["phong_thuy", "Phong thuỷ", "Năm sinh, giới tính, hướng nhà", "Hướng hợp, đặt phòng, tháng nên sửa", "Bát trạch, Huyền Không phi tinh",
    "Birth year, sex & home direction", "Favorable directions, room placement & repair timing", "Eight Mansions (Ba Zhai) & Xuan Kong Flying Stars"],
  ["kinh_dich", "Kinh Dịch", "Một câu hỏi và lúc gieo", "Một việc cụ thể đang phân vân", "Chu Dịch: quái từ, hào từ, Thoán truyện",
    "One clear question & cast", "Weighing one specific decision or situation", "Zhouyi: Judgment, Line Texts & Commentaries"],
  ["nhan_tuong", "Nhân tướng học", "Điều bạn tự thấy trong gương (31 câu)", "Tính cách, nếp thói quen, vùng mặt nên chăm, tuổi lưu niên", "Ma Y Thần Tướng, Băng Giám, Nội Kinh",
    "31 mirror checks (or on-device photo)", "Habits, character tendencies & annual face areas", "Ma Yi Shen Xiang, Bing Jian & Huangdi Neijing"],
  ["tarot", "Tarot", "Một câu hỏi, lá bạn tự rút", "Một việc cụ thể: chuyện gì đang có, dòng chảy, việc nên làm", "Waite 1910, Book T (Golden Dawn), Marseille, B.O.T.A.",
    "One question & drawn cards", "Clarifying a situation, friction & 72-hour next steps", "Waite 1910, Book T, Marseille & B.O.T.A."],
  ["ky_mon", "Kỳ Môn Độn Giáp", "Giờ đang đi và nơi bạn đứng", "Chọn giờ, chọn hướng cho một việc trong ngày", "Yên Ba Điếu Tẩu Ca, Độn Giáp Diễn Nghĩa",
    "Current hour & location", "Choosing an hour and direction for a task today", "Yanbo Diaosou Ge & classic Qi Men texts"],
  ["chiem_tinh", "Chiêm tinh", "Ngày, giờ, nơi sinh", "Tính cách theo bầu trời lúc sinh, nhịp lớn của các năm", "Chiêm tinh phương Tây cổ điển: 12 cung, 12 nhà, góc chiếu",
    "Birth date, time & birthplace", "Natal placements, live transits & Synastry/Composite", "Classical Western astrology: 12 signs, houses & dignities"],
];

const HOI_DAP: [string, string, string, string][] = [
  ["Huyền học là gì?",
    "Là tên gọi chung cho các hệ thống người xưa dùng để đọc nhịp của con người và thời gian: qua con số, ngày giờ sinh (Tử vi, Bát tự), quẻ dịch, nơi ở (Phong thuỷ), gương mặt (Nhân tướng), giờ và hướng (Kỳ Môn). Ở đây chúng là nội dung văn hoá để tham khảo và tự soi, không phải lời tiên đoán.",
    "What is Chinese metaphysics?",
    "Chinese metaphysics is an umbrella term for classical systems used to study human tendencies, time cycles, and space — including BaZi (Four Pillars), Zi Wei Dou Shu, the I Ching, Feng Shui, and Face Reading. Here they sit beside Numerology, Tarot, and Western Astrology as cultural frameworks for reflection, never predictions."],
  ["Huyền học có phải mê tín không?",
    "Tuỳ cách dùng. Hiểu Bản Thân không dùng huyền học để phán hay doạ: phép tính hiện từng bước, nghĩa có ghi nguồn, mọi lời đọc kèm mặt tối và câu hỏi tự soi. Trang không trả lời chuyện bệnh tật, sống chết, xổ số và không bán vật phẩm hoá giải.",
    "Is this superstition or fortune-telling?",
    "Not how we approach it. Hieuban shows every calculation step, cites named sources, pairs every strength with a blind spot, refuses medical/death/gambling predictions, and never sells lucky charms or cures."],
  ["Nên bắt đầu từ mảng nào?",
    "Mới làm quen thì bắt đầu từ thần số học: chỉ cần tên và ngày sinh. Biết giờ sinh thì đi tiếp Tử vi hoặc Bát tự. Phân vân một việc thì gieo quẻ Kinh Dịch; lo chuyện nhà thì xem Phong thuỷ; có tấm gương thì soi theo Nhân tướng; cần chọn giờ, chọn hướng trong ngày thì xem Kỳ Môn.",
    "Which system should I start with?",
    "If you are new, start with Numerology — it only needs your name and birth date. If you know your birth time, try BaZi, Zi Wei Dou Shu, or Western Astrology. Weighing a specific choice? Cast an I Ching hexagram or draw a Tarot spread. Checking your home? Open Feng Shui."],
  ["Thần số học có thuộc huyền học không?",
    "Thần số học có gốc phương Tây (Pythagoras, Chaldea); Tử vi, Bát tự, Kinh Dịch, Phong thuỷ là huyền học phương Đông. Ở Việt Nam người ta hay gọi chung là huyền học. Trang để thần số làm cửa vào vì cần nhập ít nhất.",
    "Why are Numerology, Tarot, and Western Astrology alongside Eastern systems?",
    "We place Western traditions (Numerology, Tarot, Western Astrology) beside Chinese classical traditions (BaZi, Zi Wei Dou Shu, Feng Shui, I Ching, Face Reading) in one profile so you can compare independent lenses side by side without mixing their rules."],
  ["Thông tin của tôi có bị lưu không?",
    "Hồ sơ lưu trên máy bạn; máy chủ tính xong là bỏ. Ngày sinh chỉ lưu trên máy chủ khi bạn tự chọn: lưu hồ sơ vào tài khoản, bật nhắc việc (chỉ ngày, tháng sinh) hoặc gửi kèm hồ sơ khi hỏi chuyên gia (xoá 30 ngày sau khi trả lời). Bài luận chỉ lưu khi bạn bấm Lưu hoặc bật Tự lưu.",
    "Is my birth data stored?",
    "By default your profile stays only in your browser. Our calculation server uses your details in memory to build your chart and discards them immediately."],
  ["Có mất phí không?",
    "Mọi phép tính, lá số và thư viện kiến thức đều miễn phí. Phần có phí chỉ áp dụng khi được bật: bản luận giải đầy đủ nhiều chương và câu hỏi vượt lượt (dùng Sao — điểm trong trang), Hội viên năm và Hỏi chuyên gia (trả bằng tiền). Trang luôn nói rõ trước khi trừ.",
    "Does it cost anything?",
    "Everything open in the English edition — all calculators, full readings, and the reference library — is free and requires no account."],
];

// Bảng chữ trang hub /huyen-hoc (trước 2026-10-27 là /kham-pha — khoá cũ giữ nguyên tên để chữ đã sửa ở CMS không mất).
export const CHU_HUYEN_HOC = {
  "dau.nhan_tren": { nhom: "Đầu trang", nhan: "Dòng nhỏ trên tiêu đề", mac_dinh: "Huyền học phương Đông · thần số học", en: "Eastern Metaphysics · Western Traditions", toi_da: 60 },
  ...Object.fromEntries(([
    ["Miễn phí mọi phép tính", "All calculators free"],
    ["Một hồ sơ cho mọi mảng", "One profile across all systems"],
    ["Nói cả điểm mạnh lẫn điểm yếu", "Strengths & blind spots together"],
  ] as const).map(([m, en], i) =>
    [`dau.chip_${i + 1}`, { nhom: "Đầu trang", nhan: `Chip ${i + 1} dưới lời dẫn`, mac_dinh: m, en, toi_da: 40 }])),
  "dau.nut_chinh": { nhom: "Đầu trang", nhan: "Nút chính (mở /than-so)", mac_dinh: "Bắt đầu với con số của bạn", en: "Start with your numbers", toi_da: 40 },
  "dau.nut_phu": { nhom: "Đầu trang", nhan: "Nút phụ (cuộn tới mục chọn theo câu hỏi)", mac_dinh: "Chọn theo câu hỏi", en: "Pick by question", toi_da: 40 },
  "ho_so.chao": { nhom: "Đầu trang", nhan: "Dòng hồ sơ ({ten} = tên gọi, {n} = số mảng xem ngay được, {tong} = tổng số mảng)", mac_dinh: "Với hồ sơ hiện có, {ten} xem ngay được {n}/{tong} mảng", en: "With your current profile, {ten} can open {n}/{tong} systems right away", toi_da: 100 },
  "ho_so.thieu": { nhom: "Đầu trang", nhan: "Dòng nhắc khi hồ sơ còn thiếu ({thieu} = trường còn thiếu, {mang} = mảng chưa mở)", mac_dinh: "Thêm {thieu} để mở {mang}", en: "Add {thieu} to unlock {mang}", toi_da: 120 },
  "ho_so.san_sang": { nhom: THE, nhan: "Chip khi hồ sơ đã đủ cho mảng", mac_dinh: "Sẵn sàng", en: "Ready", toi_da: 30 },
  "ho_so.can_them": { nhom: THE, nhan: "Chip khi hồ sơ còn thiếu cho mảng ({thieu} = trường còn thiếu)", mac_dinh: "Thiếu {thieu}", en: "Needs {thieu}", toi_da: 50 },

  "hoi.nho": { nhom: "Chọn theo câu hỏi", nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Bắt đầu từ điều bạn đang nghĩ", en: "Start from what is on your mind", toi_da: 60 },
  "hoi.lon": { nhom: "Chọn theo câu hỏi", nhan: "Tiêu đề mục", mac_dinh: "Bạn đang băn khoăn điều gì?", en: "What are you wondering about?", toi_da: 80 },
  ...Object.fromEntries(HOI.flatMap(([cau, den, cauEn, denEn], i) => [
    [`hoi.cau_${i + 1}`, { nhom: "Chọn theo câu hỏi", nhan: `Câu ${i + 1}`, mac_dinh: cau, en: cauEn, toi_da: 60 }],
    [`hoi.den_${i + 1}`, { nhom: "Chọn theo câu hỏi", nhan: `Câu ${i + 1} — tên công cụ`, mac_dinh: den, en: denEn, toi_da: 30 }],
  ])),

  "mang.nho": { nhom: THE, nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Chín hệ thống, một hồ sơ", en: "Eight systems, one profile", toi_da: 60 },
  "mang.lon": { nhom: THE, nhan: "Tiêu đề mục", mac_dinh: "Mỗi mảng trả lời một kiểu câu hỏi", en: "Each system answers a different kind of question", toi_da: 80 },
  ...Object.fromEntries(MANG.flatMap(([k, ten, hoi, mo, nhan, can, nut]) => {
    const e = MANG_EN[k]!;
    return [
      [`the.${k}_ten`, { nhom: THE, nhan: `${ten} — tên`, mac_dinh: ten, en: e[0], toi_da: 40 }],
      [`the.${k}_hoi`, { nhom: THE, nhan: `${ten} — câu hỏi gốc`, mac_dinh: hoi, en: e[1], toi_da: 80 }],
      [`the.${k}_mo`, { nhom: THE, nhan: `${ten} — mô tả`, mac_dinh: mo, en: e[2], toi_da: 200 }],
      ...nhan.map((x, i) => [`the.${k}_nhan_${i + 1}`, { nhom: THE, nhan: `${ten} — điều nhận được ${i + 1}`, mac_dinh: x, en: e[3][i]!, toi_da: 60 }]),
      [`the.${k}_can`, { nhom: THE, nhan: `${ten} — nhãn "cần gì"`, mac_dinh: can, en: e[4], toi_da: 40 }],
      [`the.${k}_nut`, { nhom: THE, nhan: `${ten} — chữ nút`, mac_dinh: nut, en: e[5], toi_da: 30 }],
    ];
  })),
  "the.kien_thuc": { nhom: THE, nhan: "Nhãn dòng link kiến thức trong thẻ", mac_dinh: "Tra cứu", en: "Reference", toi_da: 30 },

  // CD-1: khối "Chân dung tổng hợp" (ba cách nhìn cùng một con người) giữa thẻ mảng và lịch & tuổi.
  "chan_dung.nho": { nhom: "Chân dung tổng hợp", nhan: "Dòng nhỏ trên tiêu đề khối", mac_dinh: "Ghép ba môn, không cộng điểm", en: "Three lenses, no combined score", toi_da: 60 },
  "chan_dung.lon": { nhom: "Chân dung tổng hợp", nhan: "Tiêu đề khối", mac_dinh: "Ba cách nhìn, một con người", en: "Three perspectives, one person", toi_da: 80 },
  "chan_dung.mo": { nhom: "Chân dung tổng hợp", nhan: "Lời dẫn", mac_dinh: "Tử vi nhìn hoàn cảnh quanh bạn, Bát tự nhìn sức của chính bạn, nhân tướng nhìn điều bạn đang thấy ở mình. Đặt ba cách cạnh nhau theo từng mảng đời: mảng nào cả ba cùng thấy, mảng nào nhìn khác nhau và vì sao.", en: "Zi Wei Dou Shu reads the life environment around you, BaZi reads your internal element balance, and Face Reading reads what shows in the mirror. Place all three side by side to see where they agree and where they diverge.", toi_da: 300 },
  "chan_dung.nut": { nhom: "Chân dung tổng hợp", nhan: "Chữ nút", mac_dinh: "Xem chân dung tổng hợp", en: "Open Combined Portrait", toi_da: 40 },
  "them.nho": { nhom: "Hai lối khác", nhan: "Dòng nhỏ", mac_dinh: "Hai lối khác để bắt đầu", en: "Two more ways to begin", toi_da: 60 },
  "them.cv_ten": { nhom: "Hai lối khác", nhan: "Cố vấn — tên", mac_dinh: "Hỏi một quyết định", en: "Ask about a decision", toi_da: 60 },
  "them.cv_mo": { nhom: "Hai lối khác", nhan: "Cố vấn — lời dẫn", mac_dinh: "Đang cân nhắc mở shop, mua nhà, nghỉ việc? Nêu câu hỏi và ngày sinh: tháng nào hợp, cần chuẩn bị gì, hướng cửa có hợp không. Không cần biết môn nào.", en: "Weighing a shop opening, buying a home, or switching jobs? Describe your question and birth date to see timing, preparation, and space without needing to pick a system.", toi_da: 220 },
  "them.ct_ten": { nhom: "Hai lối khác", nhan: "Chiêm tinh — tên", mac_dinh: "Chiêm tinh phương Tây", en: "Business & Co-founder Advisor", toi_da: 60 },
  "them.ct_mo": { nhom: "Hai lối khác", nhan: "Chiêm tinh — lời dẫn", mac_dinh: "Bản đồ sao theo ngày, giờ, nơi sinh: cung Mặt Trời, Mặt Trăng, Cung Mọc, 12 nhà. Đặt cạnh Bát tự và Tử vi để tự so.", en: "For founders and small business owners: ask a business decision, map 2–4 co-founder role leanings, and keep local encrypted partner notes.", toi_da: 220 },
  "sau_hon.nho": { nhom: "Đọc sâu hơn", nhan: "Dòng nhỏ", mac_dinh: "Khi muốn đọc sâu hơn", en: "Go deeper", toi_da: 60 },
  "sau_hon.goi_ten": { nhom: "Đọc sâu hơn", nhan: "Gói xem — tên", mac_dinh: "Các gói xem", en: "Reading guides", toi_da: 60 },
  "sau_hon.goi_mo": { nhom: "Đọc sâu hơn", nhan: "Gói xem — lời dẫn", mac_dinh: "Mỗi gói nói rõ đọc được gì, phần nào miễn phí, phần nào cần Sao.", en: "All readings open in English are free.", toi_da: 200 },
  "sau_hon.cg_ten": { nhom: "Đọc sâu hơn", nhan: "Hỏi chuyên gia — tên", mac_dinh: "Hỏi chuyên gia", en: "Ask an expert", toi_da: 60 },
  "sau_hon.cg_mo": { nhom: "Đọc sâu hơn", nhan: "Hỏi chuyên gia — lời dẫn", mac_dinh: "Một câu hỏi, người thật trả lời bằng văn bản; quá hạn hoàn tiền.", en: "Available in Vietnamese.", toi_da: 200 },
  "lich.nho": { nhom: "Lịch & tuổi", nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Theo lịch và tuổi dân gian", en: "Calendars, timing & Vietnamese customs", toi_da: 60 },
  "lich.lon": { nhom: "Lịch & tuổi", nhan: "Tiêu đề mục", mac_dinh: "Chọn ngày, xem tuổi, tra lịch", en: "Dates, lunar calendars & age customs", toi_da: 80 },
  ...Object.fromEntries(LICH.flatMap(([ten, mo, tenEn, moEn], i) => [
    [`lich.ten_${i + 1}`, { nhom: "Lịch & tuổi", nhan: `Ô ${i + 1} — tên` + (i === 7 || i === 11 ? " ({nam} = năm hiện tại)" : ""), mac_dinh: ten, en: tenEn, toi_da: 50 }],
    [`lich.mo_${i + 1}`, { nhom: "Lịch & tuổi", nhan: `Ô ${i + 1} — mô tả`, mac_dinh: mo, en: moEn, toi_da: 70 }],
  ])),

  "so_sanh.nho": { nhom: "Bảng so sánh", nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Khác nhau thế nào", en: "How they differ", toi_da: 60 },
  "so_sanh.lon": { nhom: "Bảng so sánh", nhan: "Tiêu đề mục", mac_dinh: "Chín hệ thống, chín kiểu câu hỏi", en: "Compare all systems side by side", toi_da: 80 },
  "so_sanh.cot_1": { nhom: "Bảng so sánh", nhan: "Tên cột 1", mac_dinh: "Hệ thống", en: "System", toi_da: 30 },
  "so_sanh.cot_2": { nhom: "Bảng so sánh", nhan: "Tên cột 2", mac_dinh: "Dựa vào", en: "Uses", toi_da: 30 },
  "so_sanh.cot_3": { nhom: "Bảng so sánh", nhan: "Tên cột 3", mac_dinh: "Trả lời tốt nhất", en: "Answers best", toi_da: 30 },
  "so_sanh.cot_4": { nhom: "Bảng so sánh", nhan: "Tên cột 4", mac_dinh: "Gốc sách, trường phái", en: "Primary sources", toi_da: 30 },
  ...Object.fromEntries(SO_SANH.flatMap(([k, ten, dua, tra, goc, duaEn, traEn, gocEn]) => [
    [`so_sanh.dua_${k}`, { nhom: "Bảng so sánh", nhan: `${ten} — dựa vào`, mac_dinh: dua, en: duaEn, toi_da: 80 }],
    [`so_sanh.tra_${k}`, { nhom: "Bảng so sánh", nhan: `${ten} — trả lời tốt nhất`, mac_dinh: tra, en: traEn, toi_da: 100 }],
    [`so_sanh.goc_${k}`, { nhom: "Bảng so sánh", nhan: `${ten} — gốc sách (không ghi tên thư viện, phần mềm)`, mac_dinh: goc, en: gocEn, toi_da: 80 }],
  ])),
  "so_sanh.ket": { nhom: "Bảng so sánh", nhan: "Câu dưới bảng", toi_da: 200,
    mac_dinh: "Không mảng nào chẩn đoán bệnh, phán sống chết hay xổ số. Sức khoẻ chỉ gợi năm nên chú ý và việc đi khám, không thay lời bác sĩ.",
    en: "No system here diagnoses illness, predicts lifespan, or picks lottery numbers. Health notes are reminders for self-care and checkups, never medical advice." },

  "cach.nho": { nhom: "Cách làm", nhan: "Dòng nhỏ trên tiêu đề mục", mac_dinh: "Cách Hiểu Bản Thân làm huyền học", en: "How Hieuban approaches metaphysics", toi_da: 60 },
  "cach.lon": { nhom: "Cách làm", nhan: "Tiêu đề mục", mac_dinh: "Ba lớp, tách bạch", en: "Three distinct layers", toi_da: 80 },
  ...Object.fromEntries(([
    ["Cách tính mở", "Mỗi con số, mỗi lá số hiện từng bước tính. Bạn tự kiểm lại được, không phải tin suông.",
      "Transparent calculations", "Every number, chart, and angle comes from one deterministic engine with steps shown so you can check the math yourself."],
    ["Diễn giải có nguồn", "Ý nghĩa lấy từ kho tri thức ghi rõ sách và trường phái. Chỗ các phái khác nhau thì nói ra, để bạn chọn.",
      "Sourced interpretations", "Meanings cite specific books and schools. Whenever traditions genuinely disagree, we say so and let you compare both."],
    ["Câu hỏi để tự soi", "Mỗi lời đọc kèm mặt tối và một câu hỏi cho chính bạn. Không phán, không doạ, không bán vật phẩm.",
      "Questions for reflection", "Every reading pairs strengths with blind spots and reflection prompts. No verdicts, no fear, and no upsells for lucky charms."],
  ] as const).flatMap(([ten, mo, tenEn, moEn], i) => [
    [`cach.ten_${i + 1}`, { nhom: "Cách làm", nhan: `Lớp ${i + 1} — tên`, mac_dinh: ten, en: tenEn, toi_da: 40 }],
    [`cach.mo_${i + 1}`, { nhom: "Cách làm", nhan: `Lớp ${i + 1} — mô tả`, mac_dinh: mo, en: moEn, toi_da: 180 }],
  ])),

  "hoi_dap.lon": { nhom: "Hỏi đáp", nhan: "Tiêu đề mục", mac_dinh: "Câu hỏi thường gặp về huyền học", en: "Frequently asked questions", toi_da: 80 },
  ...Object.fromEntries(HOI_DAP.flatMap(([h, d, hEn, dEn], i) => [
    [`hoi_dap.hoi_${i + 1}`, { nhom: "Hỏi đáp", nhan: `Câu ${i + 1} — hỏi`, mac_dinh: h, en: hEn, toi_da: 90 }],
    [`hoi_dap.dap_${i + 1}`, { nhom: "Hỏi đáp", nhan: `Câu ${i + 1} — đáp`, mac_dinh: d, en: dEn, toi_da: 320 }],
  ])),

  "thu_vien.dam": { nhom: "Thẻ thư viện", nhan: "Phần in đậm", mac_dinh: "Thư viện kiến thức", en: "Reference Library", toi_da: 60 },
  "thu_vien.chu": { nhom: "Thẻ thư viện", nhan: "Phần còn lại ({n} = số trang tra cứu)", mac_dinh: "— {n} trang tra cứu: ý nghĩa con số, 64 quẻ, sao ở từng cung, mệnh theo năm sinh", en: "— {n} reference pages: Life Path numbers, 78 tarot cards, 64 hexagrams, stars, palaces, and elements", toi_da: 140 },
  "thu_vien.tu_dien": { nhom: "Thẻ thư viện", nhan: "Link từ điển", mac_dinh: "Từ điển thuật ngữ", en: "Glossary", toi_da: 40 },
  "thu_vien.la_so_mau": { nhom: "Thẻ thư viện", nhan: "Link lá số mẫu", mac_dinh: "Lá số mẫu đọc từng bước", en: "Sample charts step by step", toi_da: 40 },
} as const satisfies BangChu;
export const KHOA_MANG_HUYEN_HOC = MANG.map(([k]) => k);
export const SO_HOI_HUYEN_HOC = HOI.length;
export const SO_LICH_HUYEN_HOC = LICH.length;
export const SO_HOI_DAP_HUYEN_HOC = HOI_DAP.length;

/** ND-7 đợt 2 — biểu tượng năm thẻ ở /huyen-hoc thay được bằng ảnh thư viện CMS. */
export const HINH_HUYEN_HOC: BangHinh = Object.fromEntries(MANG.map(([k, ten]) => [`the.${k}`, { nhom: THE, nhan: `Biểu tượng thẻ ${ten}`,
  goi_y: "Vuông hoặc ngang 2:1, ≥ 256 px, nền trong suốt", mac_dinh: `Biểu tượng ${ten} vẽ bằng code` }]));

export const CHU_KIEN_THUC = {
  "dau.nhan_tren": { nhom: "Đầu trang", nhan: "Dòng nhỏ trên tiêu đề", mac_dinh: "Kiến thức", en: "Reference Library", toi_da: 60 },
  "mang.mo_cong_cu": { nhom: "Mục theo mảng", nhan: "Link mở công cụ cạnh tên mảng", mac_dinh: "Mở công cụ →", en: "Open tool →", toi_da: 30 },
  "the.so_bai": { nhom: "Mục theo mảng", nhan: "Chữ số bài trên thẻ ({n} = số bài)", mac_dinh: "{n} bài", en: "{n} pages", toi_da: 20 },
  "the.xem": { nhom: "Mục theo mảng", nhan: "Chữ trên thẻ không đếm bài", mac_dinh: "Xem", en: "Explore", toi_da: 20 },
} as const satisfies BangChu;
