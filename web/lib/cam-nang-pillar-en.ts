// LANG-4 — cẩm nang AEO của trang trụ, BẢN TIẾNG ANH. Cùng khuôn với lib/cam-nang-pillar.ts (định nghĩa 1 câu, bảng so sánh,
// lưới trang con, ngày cập nhật), khoá theo ĐƯỜNG DẪN VIỆT. Viết từ nghĩa, không dịch sát, và chỉ nói điều BẢN ANH đang có:
// Numerology bản Anh cùng hai phái với bản Việt (Pythagorean · Phillips; Chaldean chỉ để so sánh), Tarot bản Anh không hiện bốn lớp trường phái (chỉ dẫn
// nguồn Waite · Book T · Mathers), Feng Shui bản Anh chưa mở trang 8 cung phi, Face reading chưa mở đồ hình cổ → không link.
// Link ghi sẵn URL Anh (slug Anh khác slug Việt); e2e/en-song-ngu.spec.ts tải từng link (phải 200) và quét chữ Việt.
import type { CamNangPillar } from "@/lib/cam-nang-pillar";

const CAP_NHAT = "2026-12-09";

export const CAM_NANG_PILLAR_EN: Record<string, CamNangPillar> = {
  "/than-so": {
    capNhat: CAP_NHAT,
    tieuDe: "The core numbers in a numerology reading",
    tomTat: "A numerology reading from your name and date of birth rests on a handful of numbers. Each one answers a different question about you:",
    muc: [
      { ten: "Life Path number", yNghia: "Added up from your full date of birth; the main lesson, natural strengths and direction that run through your whole life.", href: "/en/numerology/life-path" },
      { ten: "Expression (Destiny) number", yNghia: "From every letter of your full birth name; how you create value, the roles you grow into and how you get things done.", href: "/en/numerology/careers" },
      { ten: "Soul Urge number", yNghia: "From the vowels of your name; what you want deep down, what makes you feel complete and how you find calm." },
      { ten: "Personality number", yNghia: "From the consonants of your name; the first impression people form of you before they know you well." },
      { ten: "Birth chart and arrows", yNghia: "The digits of your birth date placed on a 3×3 grid of 1–9, showing strong lines of ability and the lines still to develop." },
      { ten: "Personal Year and Pinnacles", yNghia: "A nine-year cycle and four life stages that show when to expand, when to consolidate and when to slow down.", href: "/en/numerology/personal-year" },
      { ten: "Karmic Debt numbers (13, 14, 16, 19)", yNghia: "Four numbers that appear before reduction and point to old habits that ask for discipline and self-correction.", href: "/en/numerology/karmic-debt" },
    ],
    bang: {
      tieuDe: "Numerology schools and methods compared",
      cot: ["Point", "Pythagorean", "Phillips (4 Pyramids)", "Chaldean (for comparison)"],
      hang: [
        ["Letter values", "1–9 in alphabet order (A=1 … I=9, then repeating)", "Uses the Pythagorean table for names", "1–8 by sound; no letter carries 9"],
        ["Life Path", "1–9 plus the master numbers 11, 22 and 33", "Ruling Number 2–11 and 22/4 (digits added together)", "Gives weight to compound numbers 10–52 before reducing"],
        ["Strength", "The most widely used method, transparent and easy to check by hand", "A clear view of the 4 Pyramids and the birth chart", "Reads the symbolism of compound numbers and of the name you go by"],
      ],
    },
    trangCon: {
      tieuDe: "Look up the 12 Life Path numbers",
      ds: [
        ["1", "Pioneer and independence"], ["2", "Connection and listening"], ["3", "Expression and creativity"],
        ["4", "Discipline and foundations"], ["5", "Freedom and experience"], ["6", "Care and responsibility"],
        ["7", "Reflection and analysis"], ["8", "Leadership and realism"], ["9", "Ideals and service"],
        ["11", "Intuition and inspiration"], ["22", "Building on a large scale"], ["33", "Support and healing"],
      ].map(([so, phu]) => ({ href: `/en/numerology/life-path/${so}`, ten: `Life Path ${so}`, phu })),
    },
  },
  "/tu-vi": {
    capNhat: CAP_NHAT,
    tieuDe: "How a Zi Wei Dou Shu chart is built",
    tomTat: "To read a Zi Wei Dou Shu chart as a whole instead of star by star, start from these five building blocks:",
    muc: [
      { ten: "The 12 palaces", yNghia: "Life, Parents, Fortune, Property, Career, Friends, Travel, Health, Wealth, Children, Spouse and Siblings — each palace stands for one area of life.", href: "/en/zi-wei-dou-shu/palaces" },
      { ten: "The 14 main stars and their brightness", yNghia: "Two groups led by Zi Wei (6 stars) and Tian Fu (8 stars); each star is bright, favourable, neutral or dim depending on the branch it sits in.", href: "/en/zi-wei-dou-shu/stars" },
      { ten: "The palace and its three partners", yNghia: "A palace is never read alone: it is read with its two trine palaces and the palace opposite, which together give the full context." },
      { ten: "The Four Transformations", yNghia: "Lu, Quan, Ke and Ji follow the heavenly stem of your birth year, of each ten-year period and of each year, and show where opportunity, drive, recognition and friction gather.", href: "/en/zi-wei-dou-shu/four-transformations" },
      { ten: "Ten-year periods and the yearly chart", yNghia: "The ten-year period sets the long rhythm; the yearly and monthly charts show when to push ahead and when to hold steady." },
    ],
    bang: {
      tieuDe: "Zi Wei Dou Shu, BaZi and numerology compared",
      cot: ["Point", "Zi Wei Dou Shu", "BaZi (Four Pillars)", "Numerology"],
      hang: [
        ["Input", "Hour, day, month and year in the lunar calendar, plus sex", "Hour, day, month and year by the solar terms", "Full name and date of birth"],
        ["Focus", "Circumstances across 12 areas of life", "Balance of the Five Elements and ten-year luck", "Character, purpose and personal-year rhythm"],
        ["Birth time unknown", "The Life palace may shift — a birth-time check helps", "Three pillars (year, month, day) can still be read", "Not needed"],
      ],
    },
    trangCon: {
      tieuDe: "Look up the 14 main stars",
      ds: [
        ["zi-wei", "Zi Wei"], ["tian-ji", "Tian Ji"], ["tai-yang", "Tai Yang"], ["wu-qu", "Wu Qu"], ["tian-tong", "Tian Tong"],
        ["lian-zhen", "Lian Zhen"], ["tian-fu", "Tian Fu"], ["tai-yin", "Tai Yin"], ["tan-lang", "Tan Lang"], ["ju-men", "Ju Men"],
        ["tian-xiang", "Tian Xiang"], ["tian-liang", "Tian Liang"], ["qi-sha", "Qi Sha"], ["po-jun", "Po Jun"],
      ].map(([slug, ten]) => ({ href: `/en/zi-wei-dou-shu/stars/${slug}`, ten: `${ten} star` })),
    },
  },
  "/bat-tu": {
    capNhat: CAP_NHAT,
    tieuDe: "Five ideas to know before reading BaZi (Four Pillars)",
    tomTat: "Unlike the popular element-by-birth-year, BaZi reads the balance of the Five Elements across all eight characters of your birth time:",
    muc: [
      { ten: "The Four Pillars (year, month, day, hour)", yNghia: "Four stem–branch pairs set by the solar terms — the year turns at the Start of Spring, the month at each solar term — giving the eight characters." },
      { ten: "Day Master", yNghia: "The heavenly stem of your birth day, one of ten from Jia to Gui; it stands for you, and every other element is read by how it supports or controls it.", href: "/en/bazi/day-masters" },
      { ten: "Element balance and strength", yNghia: "Wood, Fire, Earth, Metal and Water are weighed with the season of birth and the hidden stems, to judge whether the Day Master is strong or weak before deciding what helps." },
      { ten: "The Ten Gods", yNghia: "Ten relationships to the Day Master — from Friend and Rob Wealth to Direct Resource — that describe how you deal with work, money and people.", href: "/en/bazi/ten-gods" },
      { ten: "Useful element and ten-year luck", yNghia: "The element that brings the chart into balance, read with each ten-year luck pillar to choose a sensible pace. Two ways of choosing it are shown side by side; neither is chosen for you." },
    ],
    bang: {
      tieuDe: "Element by birth year versus the BaZi Day Master",
      cot: ["Point", "Element by birth year (Na Yin)", "BaZi Day Master"],
      hang: [
        ["Based on", "The stem and branch of your birth year", "The heavenly stem of your birth day"],
        ["How personal", "Everyone born in the same year shares it", "Differs by day, solar month and hour"],
        ["Used for", "Folk references and basic compatible years", "Element balance, useful element and ten-year luck"],
      ],
    },
    trangCon: {
      tieuDe: "Look up the 10 Day Masters",
      ds: [
        ["jia-yang-wood", "Jia", "Yang Wood"], ["yi-yin-wood", "Yi", "Yin Wood"], ["bing-yang-fire", "Bing", "Yang Fire"],
        ["ding-yin-fire", "Ding", "Yin Fire"], ["wu-yang-earth", "Wu", "Yang Earth"], ["ji-yin-earth", "Ji", "Yin Earth"],
        ["geng-yang-metal", "Geng", "Yang Metal"], ["xin-yin-metal", "Xin", "Yin Metal"], ["ren-yang-water", "Ren", "Yang Water"],
        ["gui-yin-water", "Gui", "Yin Water"],
      ].map(([slug, ten, phu]) => ({ href: `/en/bazi/day-masters/${slug}`, ten: `${ten} Day Master`, phu })),
    },
  },
  "/phong-thuy": {
    capNhat: CAP_NHAT,
    tieuDe: "The layers of a home feng shui reading",
    tomTat: "A practical feng shui check does not rest on the front-door direction alone. It combines four layers:",
    muc: [
      { ten: "Your Kua number and the Eight Mansions", yNghia: "Birth year and sex give your East or West group, with four favourable directions (Sheng Qi, Tian Yi, Yan Nian, Fu Wei) and four weaker ones." },
      { ten: "Flying Stars by period", yNghia: "The exact facing degree of the front door and the building period set a nine-palace star chart (Period 9 runs 2024–2043), showing where energy gathers and where to keep quiet." },
      { ten: "The year's afflicted directions", yNghia: "Tai Sui, Sui Po, the Three Killings, the Five Yellow and the Two Black of the current year, so major digging or renovation avoids those sides.", href: "/en/feng-shui/annual-afflictions" },
      { ten: "Room-by-room signs", yNghia: "What you can see in the home — doors facing each other, a mirror facing the bed, beams, stove next to the sink — each with a no-cost adjustment.", href: "/en/feng-shui/home-signs" },
    ],
    bang: {
      tieuDe: "Eight Mansions and Flying Stars compared",
      cot: ["Point", "Eight Mansions (by the occupant)", "Flying Stars (by the building)"],
      hang: [
        ["You need", "Birth year (counted from the Start of Spring) and sex", "Facing degree of the front door (0–360°) and the period it was built or moved into"],
        ["It answers", "Which directions suit you; where to put the stove, bed and desk", "Which parts of this home are strong or weak in each 20-year period"],
        ["Does it change?", "Fixed for each person", "Changes with each 20-year period and the yearly stars"],
      ],
    },
  },
  "/kinh-dich": {
    capNhat: CAP_NHAT,
    tieuDe: "The four parts of an I Ching reading",
    tomTat: "Every cast builds a six-line figure that describes where your question stands now and which way it is moving:",
    muc: [
      { ten: "The primary hexagram", yNghia: "The lower trigram (your side) and the upper trigram (the outside situation) together describe the heart of the matter right now.", href: "/en/i-ching/hexagrams" },
      { ten: "Changing lines", yNghia: "Old yang (9) and old yin (6) lines are turning into their opposites; they mark which factor is shifting the situation." },
      { ten: "The hexagram it changes into", yNghia: "Formed by flipping the changing lines; it suggests where things lead if the current momentum continues." },
      { ten: "Judgment and line texts", yNghia: "The original Chinese of the Zhou Yi with a plain-English meaning, to help you weigh whether to move ahead, hold or change approach." },
    ],
    bang: {
      tieuDe: "Ways to cast a hexagram here",
      cot: ["Method", "How the hexagram is made", "When to choose it"],
      hang: [
        ["Computer casts three coins", "Six tosses of three coins, simulated", "Quick, when you have no coins at hand"],
        ["You toss real coins", "You throw three coins six times and enter each line", "When you want to cast by your own hand while holding the question"],
        ["Plum Blossom", "Built from the current hour, from two numbers you choose, or from a direction", "When you want a reading from the moment itself"],
      ],
    },
  },
  "/hop-doi": {
    capNhat: CAP_NHAT,
    tieuDe: "Four layers in a numerology compatibility reading",
    tomTat: "Instead of a single percentage, the compatibility reading compares two people along four axes — and never gives a score:",
    muc: [
      { ten: "The pair of Life Path numbers", yNghia: "Compares pace, decision style and long-term aims, to see where the two of you naturally support each other and where you drift apart.", href: "/en/compatibility/number-pairs" },
      { ten: "Inner needs and outer expression", yNghia: "Sets what each person needs emotionally beside how each one communicates, which explains why the same words land differently." },
      { ten: "The role you share", yNghia: "Read separately for a partner, friend, coworker, manager or family member." },
      { ten: "Personal Years side by side", yNghia: "Both current yearly cycles next to each other, to see who is in a year of expansion and who needs some quiet." },
    ],
  },
  "/nhan-tuong": {
    capNhat: CAP_NHAT,
    tieuDe: "The main frames of classical face reading",
    tomTat: "The reading is a guided look in the mirror, checked against the classical face-reading books, in four layers:",
    muc: [
      { ten: "The three zones", yNghia: "Forehead, nose and cheekbones, mouth and chin — read as the rhythm of early, middle and later life." },
      { ten: "The five features", yNghia: "Ears, eyebrows, eyes, nose and mouth, the main places that show how you listen, your bearing, presence, will and way of speaking.", href: "/en/face-reading/face-areas" },
      { ten: "The 12 face palaces", yNghia: "Areas such as the space between the brows (Life palace) and the nose tip (Wealth palace), each linked to one area of life." },
      { ten: "Five-element face shapes and care", yNghia: "Recognising Metal, Wood, Water, Fire and Earth face shapes, with everyday care habits — never a medical diagnosis." },
    ],
  },
  "/tarot": {
    capNhat: CAP_NHAT,
    tieuDe: "The 78-card deck and where its meanings come from",
    tomTat: "A standard tarot deck has 78 cards in two groups. Every meaning on this site is written from named sources:",
    muc: [
      { ten: "The 22 Major Arcana", yNghia: "From The Fool (0) to The World (XXI): turning points, big lessons and deep change.", href: "/en/tarot/cards" },
      { ten: "The 56 Minor Arcana", yNghia: "Four suits — Wands (Fire, action), Cups (Water, feeling), Swords (Air, thought), Pentacles (Earth, material life) — for everyday matters." },
      { ten: "Upright and reversed", yNghia: "An upright card shows its energy openly; a reversed card, in Waite’s reading, points to energy that is blocked or turned inward — never simply “bad”." },
      { ten: "Spreads for the question", yNghia: "From one card for a quick check and three cards for situation, obstacle and advice, to larger spreads and the ten-card Celtic Cross for complex questions." },
    ],
    bang: {
      tieuDe: "The sources behind each card",
      cot: ["Source", "What it gives the reading"],
      hang: [
        ["A. E. Waite, The Pictorial Key to the Tarot (1910)", "The core upright and reversed meanings and the card imagery"],
        ["Book T (Golden Dawn)", "Elemental dignities between neighbouring cards and the decans"],
        ["S. L. MacGregor Mathers (1888)", "Short traditional meanings for comparison"],
      ],
    },
  },
};
