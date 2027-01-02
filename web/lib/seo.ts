// Hằng + dựng JSON-LD dùng chung (schema.org). Chỉ định dạng dữ liệu — không tính gì.
import { vanHanh } from "@/lib/van-hanh";

export const TEN_SITE = "Hiểu Bản Thân";
export const MO_TA_SITE =
  "Khám phá bản thân qua thần số học và huyền học phương Đông (Tử vi, Bát tự, Kinh Dịch, Phong thuỷ) — tính toán minh bạch, diễn giải có nguồn, câu hỏi để tự soi. Tham khảo văn hoá, không phải dự báo.";

/** ENT-1 (thực thể thương hiệu, chủ dự án duyệt 2026-12-05): MỘT câu định nghĩa cố định để Google / AI gom mọi nơi nhắc
 *  tới thương hiệu về một thực thể. "Hiểu bản thân" là cụm từ thông thường → luôn đi kèm "(Hieuban, hieuban.com)" để phân
 *  biệt với nghĩa "know yourself". Dùng nguyên văn ở: Organization.disambiguatingDescription, đầu trang /gioi-thieu,
 *  llms.txt, và bio các kênh mạng xã hội (docs/BO-NHAN-DIEN-THUC-THE.md). Sửa câu này = sửa cả bio các kênh cho khớp. */
export const DINH_NGHIA_THUONG_HIEU =
  "Hiểu Bản Thân (Hieuban, hieuban.com) là nền tảng huyền học tiếng Việt do Đức Luân sáng lập: tính thần số học, lá số Tử vi, Bát tự, quẻ Kinh Dịch, phong thuỷ, nhân tướng, Tarot, Kỳ Môn và chiêm tinh, diễn giải có nguồn để tự soi — tham khảo văn hoá, không phải lời phán.";
export const DINH_NGHIA_THUONG_HIEU_EN =
  "Hieuban (hieuban.com, Vietnamese name: Hieu Ban Than) is a metaphysics platform founded by Duc Luan that calculates numerology, Zi Wei Dou Shu, BaZi, I Ching, feng shui, face reading, tarot, Qimen and astrology charts, with sourced interpretations for self-reflection — cultural reference, not prediction.";

/** SEO-K (mục 7): cụm từ người Việt hay tìm quanh các công cụ của site — gồm cả kiểu bỏ dấu cũ ("thủy", "hỏa") vì
 *  người dùng gõ cả hai kiểu. Dùng cho WebSite/WebApplication.keywords (JSON-LD; SEO-M bỏ thẻ meta keywords — Google bỏ qua). Đối chiếu lại bằng số Search
 *  Console (VIEC-CUA-ANH mục M7) — thêm cụm mới khi thấy trang có hiển thị mà chưa có ở đây. */
export const TU_KHOA_SITE = [
  "thần số học", "thần số học Pythagoras", "thần số học online", "số chủ đạo", "con số chủ đạo", "số đường đời", "xem thần số học",
  "tử vi", "xem tử vi", "lá số tử vi", "lập lá số tử vi", "tử vi trọn đời", "xem tử vi năm nay",
  "bát tự", "tứ trụ", "xem bát tự", "kinh dịch", "gieo quẻ kinh dịch", "64 quẻ kinh dịch",
  "phong thuỷ", "phong thủy", "hướng nhà hợp tuổi", "xem hướng nhà", "mệnh quái", "cung mệnh",
  "xem ngày tốt", "xem ngày tốt xấu", "lịch âm", "lịch vạn niên", "giờ hoàng đạo", "xem tuổi làm nhà", "tuổi xông đất",
  "sinh năm bao nhiêu mệnh gì", "mệnh ngũ hành", "hợp đôi thần số", "xem tuổi vợ chồng", "khám phá bản thân",
];

// Bản chạy thật mặc định hieuban.com (kể cả khi quên đặt NEXT_PUBLIC_SITE_URL) để canonical/sitemap/OG
// không bao giờ trỏ về localhost; dev/E2E (next dev) vẫn là localhost.
export const SITE_CHINH = "https://hieuban.com";

export function siteUrl(): string {
  const mac = process.env.NODE_ENV === "production" ? SITE_CHINH : "http://localhost:3000";
  return (process.env.NEXT_PUBLIC_SITE_URL || mac).replace(/\/$/, "");
}

export function urlDayDu(duong: string): string {
  return `${siteUrl()}${duong.startsWith("/") ? duong : `/${duong}`}`;
}

/** SEO-K (mục 7): thực thể chủ đề có liên kết Wikipedia (sameAs) — giúp Google/AI nối trang với đúng khái niệm.
 *  Chỉ ghi URL đã chắc chắn tồn tại; thêm mục mới phải mở thử link trước. */
// HTT-1 (2026-11-09): thêm thực thể Wikidata — QID tra bằng API wbgetentities theo đúng trang Wikipedia đang dẫn (không
// lấy QID trong tài liệu Drive: cả 5 mã đó trỏ sang làng, dụng cụ, máy bay). Tarot dùng "tarot card reading" (Q126645).
export const THUC_THE = {
  "than-so": { name: "Thần số học", alternateName: "Numerology", sameAs: ["https://en.wikipedia.org/wiki/Numerology", "https://www.wikidata.org/wiki/Q140732"] },
  "tu-vi": { name: "Tử vi Đẩu Số", alternateName: "Zi Wei Dou Shu", sameAs: ["https://en.wikipedia.org/wiki/Ziwei_doushu", "https://www.wikidata.org/wiki/Q1056680"] },
  "bat-tu": { name: "Bát tự (Tứ trụ)", alternateName: "Four Pillars of Destiny", sameAs: ["https://en.wikipedia.org/wiki/Four_Pillars_of_Destiny", "https://www.wikidata.org/wiki/Q843288"] },
  "kinh-dich": { name: "Kinh Dịch", alternateName: "I Ching", sameAs: ["https://en.wikipedia.org/wiki/I_Ching", "https://vi.wikipedia.org/wiki/Kinh_D%E1%BB%8Bch", "https://www.wikidata.org/wiki/Q181937"] },
  "phong-thuy": { name: "Phong thuỷ", alternateName: "Feng shui", sameAs: ["https://en.wikipedia.org/wiki/Feng_shui", "https://vi.wikipedia.org/wiki/Phong_th%E1%BB%A7y", "https://www.wikidata.org/wiki/Q170537"] },
  "nhan-tuong": { name: "Nhân tướng học", alternateName: "Chinese physiognomy", sameAs: ["https://en.wikipedia.org/wiki/Physiognomy", "https://vi.wikipedia.org/wiki/Nh%C3%A2n_t%C6%B0%E1%BB%9Bng_h%E1%BB%8Dc", "https://www.wikidata.org/wiki/Q841933"] },
  tarot: { name: "Tarot", alternateName: "Tarot card reading", sameAs: ["https://en.wikipedia.org/wiki/Tarot", "https://vi.wikipedia.org/wiki/Tarot", "https://www.wikidata.org/wiki/Q126645"] },
  // KM-3: chỉ trang Wikipedia tiếng Anh (đã có từ lâu); chưa kiểm chứng được mã Wikidata → không ghi (HTT-1: QID sai còn hại hơn thiếu).
  "ky-mon": { name: "Kỳ Môn Độn Giáp", alternateName: "Qimen Dunjia", sameAs: ["https://en.wikipedia.org/wiki/Qimen_Dunjia"] },
  // CHANG-4: chiêm tinh phương Tây — chỉ trang Wikipedia tiếng Anh đã chắc chắn có; chưa kiểm chứng mã Wikidata → không ghi.
  "chiem-tinh": { name: "Chiêm tinh phương Tây", alternateName: "Western astrology", sameAs: ["https://en.wikipedia.org/wiki/Western_astrology"] },
  lich: { name: "Âm lịch", alternateName: "Chinese calendar", sameAs: ["https://en.wikipedia.org/wiki/Chinese_calendar", "https://www.wikidata.org/wiki/Q134032"] },
} as const satisfies Record<MangAnh, { name: string; alternateName: string; sameAs: readonly string[] }>;

export function ldThucThe(mang: MangAnh | null | undefined, ten?: string) {
  if (!mang) return ten ? { "@type": "Thing", name: ten } : undefined;
  const t = THUC_THE[mang];
  return { "@type": "Thing", name: t.name, alternateName: t.alternateName, sameAs: [...t.sameAs] };
}

/** WebPage cho trang công cụ/tra cứu không có Article (làm nhà, xông đất, hướng xấu năm, ngày tốt…). */
export function ldTrangWeb(o: { duong: string; ten: string; tomTat?: string; about?: string[]; ngaySua?: string }) {
  const mang = mangTheoDuong(o.duong);
  return {
    "@type": "WebPage",
    "@id": `${urlDayDu(o.duong)}#trang`,
    url: urlDayDu(o.duong),
    name: o.ten,
    inLanguage: "vi-VN",
    isPartOf: { "@id": `${siteUrl()}/#website` },
    publisher: { "@id": `${siteUrl()}/#to-chuc` },
    ...(o.tomTat ? { abstract: o.tomTat } : {}),
    ...(o.ngaySua ? { dateModified: o.ngaySua } : {}),
    about: [ldThucThe(mang), ...(o.about ?? []).map((x) => ({ "@type": "Thing", name: x }))].filter(Boolean),
    primaryImageOfPage: ldAnh(anhBai({ tieuDe: o.ten, mang }), o.ten),
  };
}

export const MO_TA_SITE_EN =
  "Numerology and tarot readings in plain English, plus Vietnamese astrology, Four Pillars, I Ching and feng shui in Vietnamese — transparent calculation, sourced interpretations, questions to reflect on. A cultural reference, not a prediction.";

export function ldToChuc(ngonNgu: "vi" | "en" = "vi") {
  const vh = vanHanh();
  const en = ngonNgu === "en";
  return {
    "@type": "Organization",
    "@id": `${siteUrl()}/#to-chuc`,
    name: en ? "Hieuban" : TEN_SITE,   // EN-ALL (chủ dự án chốt 2026-11-10): thương hiệu bản Anh là "Hieuban"
    alternateName: en ? ["hieuban.com", "Hieu Ban Than"] : ["hieuban.com", "Hieuban", "Hieu Ban Than"],
    ...(vh.chuSoHuu ? { legalName: vh.chuSoHuu } : {}),
    url: siteUrl(),
    logo: { "@type": "ImageObject", url: urlDayDu("/thuong-hieu/avatar-512.png"), width: 512, height: 512 },
    description: en ? MO_TA_SITE_EN : MO_TA_SITE,
    disambiguatingDescription: en ? DINH_NGHIA_THUONG_HIEU_EN : DINH_NGHIA_THUONG_HIEU,
    // ENT-1: trang "nhà" của thực thể — mọi nguồn ngoài nên link về đây.
    mainEntityOfPage: urlDayDu("/gioi-thieu"),
    ...(vh.email ? {
      email: vh.email,
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: vh.email, availableLanguage: ["vi", "en"] },
    } : {}),
    ...(vh.diaChi ? { address: vh.diaChi } : {}),
    // ENT-1: sameAs = kênh chính thức (MXH_*) + mã nhận diện ngoài chỉ để schema (THUC_THE_SAME_AS: Wikidata, trang tra
    // cứu đăng ký kinh doanh…). Chỉ link https chủ dự án tự đặt — không tự điền.
    ...(vh.mangXaHoi.length || vh.thucTheSameAs.length ? { sameAs: [...new Set([...vh.mangXaHoi.map((m) => m.url), ...vh.thucTheSameAs])] } : {}),
    // EEAT-1: người sáng lập / chủ biên (Person đầy đủ ở /tac-gia/duc-luan).
    founder: { "@type": "Person", "@id": `${siteUrl()}/tac-gia/duc-luan#nguoi`, name: en ? "Duc Luan" : "Đức Luân", url: urlDayDu("/tac-gia/duc-luan") },
    // EN-ALL GĐ 4: bản Anh không mang chữ Việt trong JSON-LD — tên thực thể tiếng Anh, chỉ nguồn không phải Wikipedia tiếng Việt.
    knowsAbout: en ? [
      ...(["than-so", "tu-vi", "bat-tu", "kinh-dich", "phong-thuy", "lich"] as const).map((m) => {
        const t = THUC_THE[m];
        return { "@type": "Thing", name: t.alternateName, sameAs: t.sameAs.filter((u) => !u.includes("vi.wikipedia.org")) };
      }),
      "Pythagorean numerology", "Chaldean numerology", "Eight Mansions feng shui", "Flying Star feng shui", "Auspicious date selection",
    ] : [
      ...(["than-so", "tu-vi", "bat-tu", "kinh-dich", "phong-thuy", "lich"] as const).map((m) => ldThucThe(m)),
      "Thần số học Pythagoras", "Thần số học Chaldea", "Phong thuỷ Bát trạch", "Huyền Không phi tinh", "Xem ngày tốt", "Tuổi làm nhà",
    ],
    slogan: en ? "What your numbers say about you" : "Con số nói gì về bạn",
    areaServed: en ? ["VN", "US", "GB", "AU", "CA", "SG"] : "VN",
  };
}

export function ldWebsite(ngonNgu: "vi" | "en" = "vi") {
  return {
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    name: ngonNgu === "en" ? "Hieuban" : TEN_SITE,
    // SEO-N: người dùng gõ "hieuban" (không dấu, liền) → khai đủ biến thể để Google nối tên miền với thương hiệu.
    alternateName: ngonNgu === "en" ? ["hieuban.com", "Hieu Ban Than"] : ["hieuban.com", "Hieuban", "Hieu Ban Than", "Hiểu Bản"],
    ...(ngonNgu === "en" ? {} : { keywords: TU_KHOA_SITE.join(", ") }),
    url: siteUrl(),
    // QTE: site có hai bản ngôn ngữ; trang /en khai cả hai (bản Việt là chính).
    inLanguage: ngonNgu === "en" ? ["vi-VN", "en"] : "vi-VN",
    description: ngonNgu === "en" ? MO_TA_SITE_EN : MO_TA_SITE,
    publisher: { "@id": `${siteUrl()}/#to-chuc` },
  };
}


/** SEO-SR (Semrush 2026-12-08): mỗi công cụ là một **Service** (dịch vụ miễn phí trên web), KHÔNG khai WebApplication /
 *  SoftwareApplication — Google bắt buộc loại ấy có aggregateRating hoặc review (rich result "Software App"), mà site không có
 *  đánh giá sao thật và KHÔNG bịa (chính sách dữ liệu có cấu trúc + Luật Quảng cáo). Service không có yêu cầu đó, vẫn nói đúng
 *  bản chất: nhà cung cấp, đường vào, miễn phí. Giữ @id "<url>#ung-dung" để mọi chỗ trỏ tới (WebPage.mainEntity…) không gãy.
 *  Bộ rà scripts/kiem-tra-seo.mjs báo LỖI nếu trang nào còn WebApplication / SoftwareApplication thiếu đánh giá. */
export function ldCongCu(o: { duong: string; ten: string; moTa: string; en?: boolean; loai?: string; anh?: object;
  them?: Record<string, unknown> }) {
  const url = urlDayDu(o.duong);
  return {
    "@type": "Service",
    "@id": `${url}#ung-dung`,
    name: o.ten,
    url,
    description: o.moTa,
    serviceType: o.loai ?? (o.en ? "Online self-reflection tool" : "Công cụ tra cứu, luận giải trực tuyến"),
    ...(o.anh ? { image: o.anh } : {}),
    provider: { "@id": `${siteUrl()}/#to-chuc` },
    areaServed: o.en ? ["US", "GB", "AU", "CA", "SG"] : "VN",
    availableChannel: { "@type": "ServiceChannel", serviceUrl: url, availableLanguage: o.en ? "en" : "vi" },
    offers: { "@type": "Offer", price: "0", priceCurrency: o.en ? "USD" : "VND", url },
    ...(o.them ?? {}),
  };
}

export function ldUngDung() {
  // SEO-SR: dịch vụ của cả site (trang chủ) — Service + danh mục công cụ (thay WebApplication.hasPart).
  return ldCongCu({
    duong: "/", ten: TEN_SITE, moTa: MO_TA_SITE, loai: "Huyền học và thấu hiểu bản thân trực tuyến",
    them: {
      alternateName: ["Hieuban", "hieuban.com"],
      keywords: TU_KHOA_SITE.join(", "),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Công cụ miễn phí của Hiểu Bản Thân",
        itemListElement: ["/than-so", "/tu-vi", "/bat-tu", "/kinh-dich", "/phong-thuy", "/nhan-tuong", "/tarot", "/hop-doi"]
          .map((d) => ({ "@type": "Offer", price: "0", priceCurrency: "VND", itemOffered: { "@id": `${urlDayDu(d)}#ung-dung` } })),
      },
    },
  });
}

export function ldDuongDan(cap: { ten: string; duong: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: cap.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.ten, item: urlDayDu(c.duong) })),
  };
}

export function ldHoiDap(hd: { hoi: string; dap: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: hd.map((h) => ({ "@type": "Question", name: h.hoi, acceptedAnswer: { "@type": "Answer", text: h.dap } })),
  };
}

export function goiLd(...nut: object[]) {
  return { "@context": "https://schema.org", "@graph": nut };
}

// SEO-SR: tieuDeSeo / catMoTa sống ở lib/tieu-de-seo.ts (hàm thuần có test) — xuất lại để chỗ gọi cũ không đổi.
import { catMoTa, tieuDeSeo } from "./tieu-de-seo";
export { catMoTa, tieuDeSeo };

/** SEO-K: ảnh đại diện bài 1200×630 có hình theo mảng (la bàn, 12 cung, quẻ, tứ trụ, vòng số, lịch) — /og vẽ. */
export type MangAnh = "than-so" | "tu-vi" | "bat-tu" | "kinh-dich" | "phong-thuy" | "nhan-tuong" | "tarot" | "ky-mon" | "chiem-tinh" | "lich";
export function anhBai(o: { tieuDe: string; mang?: MangAnh | null; nhan?: string; tot?: string[]; so?: string | number; hao?: number[]; la?: string }): string {
  const q = new URLSearchParams({ tieu_de: o.tieuDe });
  if (o.mang) {
    q.set("mang", o.mang);
    if (o.nhan) q.set("nhan", o.nhan);
    if (o.tot?.length) q.set("tot", o.tot.join(","));
    if (o.so !== undefined) q.set("so", String(o.so));
    if (o.hao?.length === 6) q.set("hao", o.hao.join(""));
    if (o.la) q.set("la", o.la);   // mã lá Tarot → ảnh chia sẻ vẽ đúng tranh lá bài
  }
  return `/og?${q.toString()}`;
}

/** Mảng của ảnh theo đoạn đầu đường dẫn silo (/tu-vi/…, /hop-doi/… → thần số). */
export function mangTheoDuong(duong: string): MangAnh | null {
  const d = duong.split("/")[1] ?? "";
  if (d === "hop-doi" || d === "than-so" || d === "hom-nay") return "than-so";
  if (d === "xem-ngay-tot" || d === "xem-tuoi-lam-nha" || d === "tuoi-xong-dat" || d === "xem-sao-han" || d === "lich-am" || d === "doi-lich-am-duong" || d === "nam" || d === "thoi-gian-toi") return "lich";
  return (["tu-vi", "bat-tu", "kinh-dich", "phong-thuy", "nhan-tuong", "tarot"] as const).find((m) => m === d) ?? null;
}

/** Siêu dữ liệu bản quyền ảnh cho Google Hình ảnh (Search Console "Image metadata": creator, creditText,
 *  copyrightNotice, license, acquireLicensePage). license = mục "Nội dung và sở hữu trí tuệ" của Điều khoản;
 *  acquireLicensePage = trang Liên hệ (xin phép dùng lại ảnh). Ảnh do chính site vẽ / chụp — ảnh người dùng không vào đây. */
export function banQuyenAnh(ngonNgu: "vi" | "en" = "vi") {
  const ten = ngonNgu === "en" ? "Hieuban" : TEN_SITE;   // bản Anh không để chữ Việt có dấu trong dữ liệu có cấu trúc
  return {
    creator: { "@type": "Organization", "@id": `${siteUrl()}/#to-chuc`, name: ten, url: siteUrl() },
    creditText: ten,
    copyrightNotice: `© ${ten}`,
    license: urlDayDu("/dieu-khoan#noi-dung"),
    acquireLicensePage: urlDayDu("/lien-he"),
  };
}

/** ImageObject đủ kích thước + chú thích (Google Discover/ảnh tìm kiếm cần ảnh ≥ 1200 px rộng). */
export function ldAnh(duong: string, chuThich: string, ngonNgu: "vi" | "en" = "vi") {
  return { "@type": "ImageObject", url: urlDayDu(duong), contentUrl: urlDayDu(duong), width: 1200, height: 630, caption: chuThich, ...banQuyenAnh(ngonNgu) };
}

/** Metadata chuẩn cho trang tĩnh: title, description, canonical, Open Graph + Twitter có ảnh. */
export function metaTrang({ tieuDe, moTa, duong, md, anh: anhRieng }: { tieuDe: string; moTa: string; duong: string; md?: string; anh?: string }) {
  const d = catMoTa(moTa);
  const anh = anhRieng ?? anhBai({ tieuDe, mang: mangTheoDuong(duong) });
  return {
    title: tieuDeSeo(tieuDe, duong),
    description: d,
    alternates: { canonical: duong, ...(md ? { types: { "text/markdown": md } } : {}) },
    openGraph: { type: "website" as const, title: tieuDe, description: d, url: duong, locale: "vi_VN", siteName: TEN_SITE,
      images: [{ url: anh, width: 1200, height: 630, alt: tieuDe }] },
    twitter: { card: "summary_large_image" as const, title: tieuDe, description: d, images: [anh] },
  };
}
