// PL-1 — Giới thiệu & phương pháp: sứ mệnh, cách làm, ai biên soạn/thẩm định, nguồn tri thức (sách), cam kết.
// BM-1 (chủ dự án 2026-10-09): KHÔNG nêu kiến trúc, thư viện, bộ đối chiếu, nhà cung cấp — bí mật kinh doanh. Danh mục
// thành phần mã nguồn mở + giấy phép giữ nội bộ ở docs/NGUON-MO.md (giấy phép MIT không bắt buộc công bố khi chỉ chạy
// trên máy chủ, nhưng vẫn giữ ghi công trong repo).
import type { Metadata } from "next";
import { KhoiCms } from "@/components/cms/KhoiCms";
import { gopMucCms, LoiDanCms } from "@/components/cms/DauTrangCms";
import { apDungSeo, kemHreflang, layNoiDungTrang } from "@/lib/noi-dung-trang";
import Link from "@/components/khung/Lien";
import { Bang, TrangPhapLy, type Muc } from "@/components/phap-ly/TrangPhapLy";
import { vanHanh } from "@/lib/van-hanh";
import { JsonLd } from "@/components/seo/JsonLd";
import { DINH_NGHIA_THUONG_HIEU, goiLd, siteUrl, urlDayDu } from "@/lib/seo";
import { coUngHo } from "@/lib/ung-ho";
import { ngonNguMayChu } from "@/lib/ngon-ngu-may-chu";
import { metaEn } from "@/lib/en/seo";

const META: Metadata = {
  title: "Giới thiệu & phương pháp",
  description: "Hiểu Bản Thân là gì, làm việc ra sao, ai biên soạn và thẩm định, kho tri thức dựa trên những cổ thư nào.",
  alternates: { canonical: "/gioi-thieu" },
};

const DUONG = "/gioi-thieu";

export async function generateMetadata(): Promise<Metadata> {
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    return metaEn({
      title: "About Hieuban & Our Method — Hieuban",
      description: "Who builds Hieuban, how our deterministic calculation engine works, which classical and modern texts we cite, and our commitments to privacy and transparency.",
      path: "/en/about",
      vi: DUONG,
    });
  }
  return kemHreflang(apDungSeo(META, await layNoiDungTrang(DUONG)), DUONG);
}

export default async function GioiThieu() {
  const vh = vanHanh();
  if ((await ngonNguMayChu()).ngonNgu === "en") {
    const mucEn: Muc[] = [
      {
        id: "mission",
        tieuDe: "What we do",
        noiDung: (
          <>
            <p>
              Hieuban (&ldquo;Know Yourself&rdquo;) brings Eastern and Western self-understanding systems into one private workspace: Numerology, Tarot, Western Astrology, BaZi (Four Pillars), Zi Wei Dou Shu, Feng Shui, the I Ching, and Face Reading.
            </p>
            <p>
              Our goal is not to predict your future, but to offer clear, structured mirrors for examining your habits, blind spots, timing, and choices — with transparent math and named sources.
            </p>
          </>
        ),
      },
      {
        id: "method",
        tieuDe: "How our system works",
        noiDung: (
          <ul>
            <li><b>Deterministic calculations:</b> Every number, BaZi pillar, Zi Wei star placement, astrological chart, hexagram, and compass reading is computed by our own deterministic engine. Identical inputs always produce identical outputs and are verified against reference charts.</li>
            <li><b>Historical calendars &amp; time zones:</b> Birth dates and times are converted using historical time zones, daylight saving rules, solar terms, and Vietnamese/Chinese lunar calendars, with toggles whenever schools disagree.</li>
            <li><b>Sourced editorial knowledge base:</b> Interpretations come from a curated knowledge base with named books and schools — never unchecked improvisation.</li>
          </ul>
        ),
      },
      {
        id: "editorial",
        tieuDe: "Editorial oversight",
        noiDung: (
          <>
            <p>
              Hieuban was founded by editor-in-chief <b>Duc Luan</b>, with over 15 years studying Numerology, Zi Wei Dou Shu, BaZi, Feng Shui, and the I Ching. He defines the editorial standards, school defaults, and review criteria across both Vietnamese and English editions.
            </p>
            <p>
              The Hieuban editorial team compiles every interpretation from classical texts and named reference works under strict rules: pair strengths with blind spots, show sources, refuse fear-based verdicts, and never sell &ldquo;cure&rdquo; objects.
            </p>
          </>
        ),
      },
      {
        id: "sources",
        tieuDe: "Primary reference sources",
        noiDung: (
          <>
            <Bang
              dau={["System", "Classical & reference traditions"]}
              dong={[
                ["I Ching", "Zhouyi (Classic text & Ten Wings), Plum Blossom Numerology (Shao Yong), Zengshan Buyi (Yehe Laoren)"],
                ["Zi Wei Dou Shu", "Zi Wei Dou Shu Quan Shu, Gu Sui Fu; Southern (Vietnamese) & Chinese brightness tables"],
                ["BaZi (Four Pillars)", "Yuanhai Ziping, Ziping Zhenquan, Di Tian Sui, San Ming Tong Hui"],
                ["Feng Shui", "Yang Zhai San Yao (Eight Mansions), Shen's Xuan Kong Flying Stars, Yang Zhai Shi Shu"],
                ["Face Reading", "Ma Yi Shen Xiang, Bing Jian, Huangdi Neijing"],
                ["Numerology", "Modern Pythagorean numerology, Chaldean numerology (Cheiro), David A. Phillips (The Complete Book of Numerology)"],
                ["Tarot", "Waite's Pictorial Key (1910), Golden Dawn Book T, Mathers (1888), Tarot de Marseille"],
                ["Western Astrology", "Classical Hellenistic & Ptolemaic dignities, Whole Sign & Placidus houses, public-domain ephemeris"],
              ]}
            />
            <p>
              Classical public-domain texts are quoted with translation; modern copyrighted works are summarized and attributed without verbatim reproduction. Global birthplace autocomplete uses <a href="https://www.geonames.org" rel="noopener" className="underline">GeoNames</a> under CC BY 4.0.
            </p>
          </>
        ),
      },
      {
        id: "identity",
        tieuDe: "Official channels & brand identity",
        noiDung: (
          <>
            <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[11rem_1fr]">
              <dt className="text-fg-faint">Brand</dt><dd>Hieuban</dd>
              <dt className="text-fg-faint">Official website</dt><dd><a href={siteUrl()} className="underline">hieuban.com</a></dd>
              <dt className="text-fg-faint">Founder &amp; Editor-in-Chief</dt><dd>Duc Luan</dd>
              {vh.email && <><dt className="text-fg-faint">Contact</dt><dd><a href={`mailto:${vh.email}`} className="underline">{vh.email}</a></dd></>}
            </dl>
            <p>
              We never solicit private payments for lucky charms, rituals, or fortune-telling cures. If you see an account impersonating Hieuban, please report it via our <Link href="/en/contact" className="text-gold underline">Contact page</Link>.
            </p>
          </>
        ),
      },
      {
        id: "commitments",
        tieuDe: "Our commitments",
        noiDung: (
          <ul>
            <li><b>School transparency:</b> Always state which school is active and let you compare alternatives.</li>
            <li><b>Privacy by default:</b> Your profile stays in your browser. See our <Link href="/en/privacy" className="text-gold underline">Privacy Policy</Link>.</li>
            <li><b>Zero fear-mongering:</b> No medical diagnoses, death/accident predictions, or upsells for lucky items.</li>
            <li><b>Open to corrections:</b> Spot a calculation bug or editorial issue? Let us know on our <Link href="/en/contact" className="text-gold underline">Contact page</Link>.</li>
          </ul>
        ),
      },
      ...(vh.chuSoHuu ? [{
        id: "operator",
        tieuDe: "Operator",
        noiDung: <p>{vh.chuSoHuu}{vh.maSo ? ` · Registration no. ${vh.maSo}` : ""}{vh.diaChi ? ` · ${vh.diaChi}` : ""}.</p>,
      }] : []),
    ];
    const ldEn = goiLd({
      "@type": "AboutPage",
      "@id": `${urlDayDu("/en/about")}#trang`,
      url: urlDayDu("/en/about"),
      name: "About Hieuban & Our Method",
      inLanguage: "en-US",
      isPartOf: { "@id": `${siteUrl()}/#website` },
      mainEntity: { "@id": `${siteUrl()}/#to-chuc` },
    });
    return (
      <>
        <JsonLd data={ldEn} />
        <TrangPhapLy
          ngonNgu="en"
          nhan="About us"
          tieuDe="About Hieuban & Our Method"
          duongDan="/en/about"
          muc={mucEn}
          hieuLuc={false}
          moDau={
            <p>
              One place to explore Eastern and Western self-understanding traditions with deterministic math, named sources, and privacy by default.
            </p>
          }
        />
      </>
    );
  }

  const nd = await layNoiDungTrang(DUONG);
  const muc: Muc[] = [
    {
      id: "su-menh", tieuDe: "Chúng tôi làm gì",
      noiDung: (
        <>
          {/* ENT-1: câu định nghĩa cố định (một nguồn với schema Organization + bio các kênh). */}
          <p>{DINH_NGHIA_THUONG_HIEU}</p>
          <p>Các hệ thống văn hoá phương Đông và phương Tây được đưa về một nơi, trình bày dễ hiểu, minh bạch về cách tính,
            và không phán xét.</p>
          <p>Mục tiêu không phải đoán trước tương lai, mà là cho bạn thêm một tấm gương để nhìn lại tính cách, nhịp
            sống và các lựa chọn của mình.</p>
        </>
      ),
    },
    {
      id: "phuong-phap", tieuDe: "Cách chúng tôi làm",
      noiDung: (
        <ul>
          <li><b>Tính toán chính xác, nhất quán.</b> Con số, lá số Tử vi, tứ trụ Bát tự, quẻ Kinh Dịch và hướng nhà do hệ
            thống tính toán riêng của Hiểu Bản Thân thực hiện. Cùng thông tin luôn cho cùng kết quả, và đã được đối chiếu
            với hàng trăm lá số mẫu trước khi đưa lên.</li>
          <li><b>Theo âm lịch Việt Nam.</b> Ngày giờ sinh được đổi theo âm lịch và múi giờ Việt Nam (kể cả các giai đoạn
            lịch sử đổi múi giờ), mặc định theo lối luận phổ biến ở Việt Nam, có công tắc để so với phái khác.</li>
          <li><b>Diễn giải có nguồn.</b> Phần luận giải lấy từ kho tri thức do ban biên tập biên soạn, mỗi mục ghi nguồn
            và trường phái. Kho tri thức chỉ diễn giải kết quả đã tính, không thêm lời phán.</li>
        </ul>
      ),
    },
    {
      id: "quy-trinh", tieuDe: "Ai biên soạn, ai thẩm định",
      noiDung: (
        <>
          <p>Chủ biên nội dung là <Link href="/tac-gia/duc-luan" className="text-gold underline">Đức Luân</Link> — người sáng
            lập, hơn 15 năm nghiên cứu thần số học, Tử vi, Bát tự, Phong thuỷ và Kinh Dịch. Anh tự biên soạn phần ý nghĩa
            12 con số thần số học, đặt quy tắc biên tập và chọn trường phái mặc định cho toàn site.</p>
          <p>Ban biên tập Hiểu Bản Thân biên soạn phần diễn giải từ cổ thư và tài liệu tham khảo theo quy tắc đó. Chủ biên
            đọc, sửa và <b>thẩm định từng bài</b>; bài đã thẩm định ghi tên người thẩm định và ngày.</p>
        </>
      ),
    },
    {
      id: "nguon", tieuDe: "Nguồn tri thức",
      noiDung: (
        <>
          <Bang dau={["Môn", "Sách và trường phái tham khảo"]} dong={[
            ["Kinh Dịch", "Chu Dịch (Kinh và Thập Dực), Mai Hoa Dịch Số (Thiệu Ung), Tăng San Bốc Dịch (Dã Hạc Lão Nhân)"],
            ["Tử vi", "Tử Vi Đẩu Số Toàn Thư, Đẩu Số Cốt Tuỷ Phú; Tử vi Nam phái lối Việt"],
            ["Bát tự", "Uyên Hải Tử Bình, Tử Bình Chân Thuyên, Trích Thiên Tuỷ, Tam Mệnh Thông Hội"],
            ["Phong thuỷ", "Dương Trạch Tam Yếu (Bát trạch), Thẩm Thị Huyền Không Học, Táng Thư, Hám Long Kinh"],
            ["Thần số học", "Thần số học Pythagoras hiện đại và các sách thần số phổ biến"],
          ]} />
          <p>Cổ thư chúng tôi dùng nguyên văn thuộc phạm vi công cộng. Sách hiện đại chỉ tóm ý và ghi nguồn, không chép
            nguyên văn.</p>
          {/* NS-QT: giấy phép CC BY 4.0 của GeoNames bắt buộc ghi công. */}
          <p>Dữ liệu địa danh ngoài Việt Nam (gợi ý nơi sinh): <a href="https://www.geonames.org" rel="noopener" className="underline">GeoNames</a>, giấy
            phép CC BY 4.0.</p>
        </>
      ),
    },
    {
      // ENT-1: thông tin nhận diện + kênh chính thức — người đọc biết đâu là kênh thật (chống mạo danh), Google / AI thấy
      // site xác nhận ngược các hồ sơ ngoài (hai chiều site ↔ kênh).
      id: "nhan-dien", tieuDe: "Thông tin nhận diện & kênh chính thức",
      noiDung: (
        <>
          <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[10rem_1fr]">
            <dt className="text-fg-faint">Tên thương hiệu</dt><dd>Hiểu Bản Thân</dd>
            <dt className="text-fg-faint">Tên gọi khác</dt><dd>Hieuban · hieuban.com</dd>
            <dt className="text-fg-faint">Trang web chính thức</dt><dd><a href={siteUrl()} className="underline">hieuban.com</a></dd>
            <dt className="text-fg-faint">Người sáng lập</dt><dd><Link href="/tac-gia/duc-luan" className="text-gold underline">Đức Luân</Link> (chủ biên nội dung)</dd>
            {vh.email && <><dt className="text-fg-faint">Liên hệ</dt><dd><a href={`mailto:${vh.email}`} className="underline">{vh.email}</a></dd></>}
          </dl>
          {vh.mangXaHoi.length > 0 && (
            <>
              <p>Kênh chính thức của Hiểu Bản Thân:</p>
              <ul>
                {vh.mangXaHoi.map((m) => (
                  <li key={m.url}><a href={m.url} rel="me noopener" className="underline">{m.ten}</a></li>
                ))}
              </ul>
            </>
          )}
          <p>Chúng tôi chỉ nói chuyện với bạn qua các kênh trên. Tài khoản khác dùng tên hay logo Hiểu Bản Thân để bán vật
            phẩm, "giải hạn" hay xin chuyển khoản không phải của chúng tôi — xin báo qua trang <Link href="/lien-he" className="text-gold underline">Liên hệ</Link>.</p>
        </>
      ),
    },
    {
      id: "cam-ket", tieuDe: "Cam kết",
      noiDung: (
        <ul>
          <li>Minh bạch trường phái: luôn ghi rõ đang tính theo phái nào, và cho bạn chuyển sang phái khác để so.</li>
          <li>Tôn trọng dữ liệu: hồ sơ mặc định chỉ nằm trên máy bạn. Xem <Link href="/chinh-sach-rieng-tu" className="text-gold underline">Chính sách quyền riêng tư</Link>.</li>
          <li>Không gây sợ hãi: không chẩn đoán bệnh, không phán tai nạn hay sống chết, không bán "giải hạn". Về sức khoẻ chỉ gợi phần cơ
            thể nên chăm sóc, năm nên chú ý và việc đi khám (Tử vi, Bát tự có nêu vài bệnh hay gặp để bạn tầm soát sớm) — không thay lời bác sĩ.</li>
          <li>Sẵn sàng sửa sai: phát hiện lỗi tính hay lỗi nội dung, xin báo qua trang <Link href="/lien-he" className="text-gold underline">Liên hệ</Link>.</li>
        </ul>
      ),
    },
    ...(coUngHo() ? [{
      id: "ung-ho", tieuDe: "Ủng hộ đội ngũ",
      noiDung: <p>Phần lớn công cụ miễn phí và do một nhóm nhỏ phát triển. Nếu thấy hữu ích, bạn có thể <Link href="/ung-ho" className="text-gold underline">ủng hộ đội ngũ</Link> (quà tặng tự nguyện, không kèm quyền lợi).</p>,
    }] : []),
    ...(vh.chuSoHuu ? [{
      id: "van-hanh", tieuDe: "Đơn vị vận hành",
      noiDung: <p>{vh.chuSoHuu}{vh.maSo ? ` · Mã số ${vh.maSo}` : ""}{vh.diaChi ? ` · ${vh.diaChi}` : ""}.</p>,
    }] : []),
  ];
  // ENT-1: trang này là "nhà" của thực thể tổ chức — AboutPage có mainEntity = Organization (@id dùng chung toàn site).
  const ld = goiLd(
    {
      "@type": "AboutPage",
      "@id": `${urlDayDu(DUONG)}#trang`,
      url: urlDayDu(DUONG),
      name: nd.dau.h1 ?? "Giới thiệu & phương pháp",
      inLanguage: "vi-VN",
      isPartOf: { "@id": `${siteUrl()}/#website` },
      // Organization đầy đủ đã có trong layout (cùng @id) — không lặp nút ở đây.
      mainEntity: { "@id": `${siteUrl()}/#to-chuc` },
    },
  );
  return (
    <>
    <JsonLd data={ld} />
    <TrangPhapLy nhan="Về chúng tôi" tieuDe={nd.dau.h1 ?? "Giới thiệu & phương pháp"} duongDan={DUONG} muc={gopMucCms(muc, nd)} hieuLuc={false}
      khoiCuoi={<KhoiCms ds={nd.khoi.cuoi} duong={DUONG} viTri="cuoi" className="mt-12" />}
      moDau={<LoiDanCms nd={nd}>Một nơi để hiểu mình hơn qua những hệ thống văn hoá lâu đời, với cách tính minh bạch, nguồn rõ ràng
        và tôn trọng quyền riêng tư.</LoiDanCms>} />
    </>
  );
}
