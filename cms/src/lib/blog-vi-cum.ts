// BV-1 (chủ dự án giao 2026-12-11: "rà toàn bộ bài blog tiếng Việt của NotFair và RankYak — bài trùng nội dung / tiêu đề /
// từ khoá thì gộp, bài thiếu trường SEO / GEO / AEO thì tự bổ sung"). Audit: docs/AUDIT-BLOG-VI-2026-12.md.
// Đợt 1 — CHỈ DỮ LIỆU, không viết lại lời bài (đợt 2):
// - Gộp 17 bài vào 13 bài trụ: bài phụ thôi xuất bản, slug của nó vào slug_cu bài trụ → web 308 một bước (như KW-6T / BLOG-9d).
// - Từ khoá chính riêng cho từng bài (trước: 27 bài NotFair khai chung "tử vi / bát tự / thần số học", 13 bài RankYak để trống)
//   — không hai bài cùng một từ khoá chính; từ khoá phụ; bài liên quan cùng cụm; đoạn "Đọc tiếp" link cùng cụm + công cụ.
// - Tiêu đề NotFair Viết Hoa Từng Chữ → viết hoa kiểu câu (giữ tên riêng: Tử vi, Bát tự, Kinh Dịch…); tiêu đề SEO quá ngắn.
// - Thống nhất kiểu dấu "hoà, thuỷ" (trừ chữ gắn link), alt ảnh bìa RankYak mô tả đúng ảnh thay vì chép tiêu đề.
// Dấu BV-1 trong "Ghi chú của Chủ biên": chạy lại không đổi thêm; down khôi phục bản xuất bản trước BV-1 (`hoanTacKw6t`).
import type { Payload } from "payload";
import { apThan, chuCua, type Nut } from "./kw6t-bai-cu.ts";
import { kieuDauMoi } from "./chuan-hoa-bai.ts";

export const DAU_BV1 = "BV-1";

export type KeBv = {
  id: number;                 // id CMS lúc audit (đối chiếu) — tra bài theo slug
  slug: string;
  tuKhoa?: string;            // từ khoá chính mới
  phu?: string[];             // từ khoá phụ (thay cả danh sách)
  tieuDe?: string;            // tiêu đề mới (viết hoa kiểu câu)
  metaTitle?: string;         // tiêu đề SEO mới (≤ 60 ký tự)
  moTa?: string;              // mô tả SEO mới (70–160 ký tự) — chỉ khi mô tả cũ không nhắc từ khoá mới
  altBia?: string;            // alt ảnh bìa mô tả đúng ảnh (bài RankYak)
  lienQuan?: string[];        // slug bài liên quan (≤ 4)
  docTiep?: [string, string][]; // [đường dẫn, chữ link] cho đoạn "Đọc tiếp" cuối bài (khi bài chưa có đoạn này)
  gopVao?: string;            // bài phụ: slug bài trụ
};

// ---------- slug ----------
const S = {
  tvLaGi: "tu-vi-la-gi-cau-truc-la-so-cach-doc-va-gioi-han",
  tvCauTruc: "cau-truc-la-so-tu-vi",
  tvCachXem: "cach-xem-tu-vi-lap-la-so-va-doc-12-cung-tung-buoc",
  tvLaSo: "la-so-tu-vi",
  tvLaSoMp: "la-so-tu-vi-mien-phi",
  tvMau: "luan-giai-la-so-tu-vi-mau",
  tvTronDoi: "luan-giai-la-so-tu-vi-tron-doi-6-buoc-doc-va-tu-doi-chieu",
  tvVanHan: "xem-van-han-cach-doc-dai-han-tu-vi-va-hieu-gioi-han-cua-loi-luan",
  tvDaiVan: "cach-doc-dai-van-la-so-tu-vi-6-buoc-de-luan-co-can-cu",
  tvKhongGio: "khong-biet-gio-sinh-co-xem-tu-vi-duoc-khong",
  tvThieuGio: "thieu-gio-sinh-lap-la-so-tu-vi-co-lap-duoc-khong-va-nen-lam-gi",
  tvKhoaHoc: "tu-vi-la-khoa-hoc-cach-doc-bang-chung-va-la-so-tinh-tao",
  tvTiengAnh: "tu-vi-tieng-anh-la-gi-cach-dich-dung-theo-ngu-canh",
  tvHomNay: "tu-vi-hom-nay-lich-ngay-tot",
  tvSinhCon: "sinh-con-nam-2026-thang-nao-dep-doi-chieu-thang-am-lich-va-cach-chon-an",
  btLaGi: "bat-tu-la-gi-cach-doc-tu-tru",
  btBatTu: "bat-tu",
  btBazi: "bazi-bat-tu",
  btTuTru: "tu-tru-viet-nam-cach-hieu-bat-tu-lap-la-so-va-doc-dung-gioi-han",
  btLap: "cach-lap-la-so-bat-tu-tu-ngay-gio-sinh-huong-dan-tung-buoc",
  btHaLac: "bat-tu-ha-lac",
  btTruThang: "cach-doc-tru-thang-trong-bat-tu-6-buoc-tu-12-tiet-den-nhat-chu",
  btNguHanh: "cach-doi-chieu-ngu-hanh-trong-bat-tu-5-buoc-xet-nhat-chu-va-sinh-khac",
  btChuKy: "vi-du-luan-giai-chu-ky-bat-tu-doc-dai-van-luu-nien-va-dia-chi",
  nhLaGi: "ngu-hanh-la-gi-hieu-kim-moc-thuy-hoa-tho-va-cac-moi-quan-he",
  nhVong: "vong-tron-ngu-hanh-cach-doc-tuong-sinh-va-tuong-khac",
  nhTen: "ten-theo-ngu-hanh-6-buoc-chon-ten-co-y-nghia-va-de-dung",
  nhMenhThuy: "menh-thuy-hop-mau-gi-cach-chon-mau-theo-ngu-hanh-va-nhu-cau-thuc-te",
  tsLaGi: "than-so-hoc-la-gi",
  tsThanSo: "than-so-hoc",
  tsNguoiMoi: "than-so-hoc-cho-nguoi-moi-bat-dau",
  tsCachTinh: "cach-tinh-than-so-hoc",
  tsCachTinh2: "cach-tinh-than-so-hoc-tu-ngay-sinh-va-ho-ten",
  tsDuongDoi: "vi-du-tinh-so-duong-doi-ngay-sinh-cach-cong-va-rut-gon-tung-buoc",
  tsHaiKq: "tai-sao-than-so-hoc-ra-2-ket-qua-khac-nhau",
  tsCoDung: "than-so-hoc-co-dung-khong",
  tsBangChu: "bang-chu-cai-than-so-hoc",
  tsLoiTen: "cach-sua-loi-nhap-ten-tinh-than-so-hoc-kiem-tra-tung-buoc",
  tsTen: "ten-than-so-hoc",
  tsThaiDo: "cach-doc-so-thai-do-than-so-hoc-tinh-dung-va-dien-giai-co-can-cu",
  tsThieuNgay: "tinh-than-so-hoc-khi-thieu-ngay-sinh-chi-so-nao-van-xem-duoc",
  ts5: "than-so-hoc-so-5", ts7: "than-so-hoc-so-7", ts9: "than-so-hoc-so-9",
  ptLaGi: "phong-thuy-la-gi",
  ptTuDanhGia: "xem-phong-thuy-cach-tu-danh-gia-nha-o-va-chon-viec-nen-uu-tien",
  ptDoHuong: "cach-do-huong-nha",
  ptDungLaBan: "cach-dung-la-ban-phong-thuy-de-do-huong-nha-va-doc-luopan",
  ptLaBan: "la-ban-phong-thuy",
  ptHopTuoi: "cach-xem-huong-nha-hop-tuoi",
  ptTieuChi: "tieu-chi-chon-huong-phong-thuy-theo-tuoi-cach-tra-va-doi-chieu-thuc-te",
  ptLoBan: "thuoc-lo-ban-phong-thuy",
  ptCay: "cay-phong-thuy",
  ptNhaCu: "mua-nha-cu-can-xem-phong-thuy-gi",
  kdGieo: "cach-gieo-que-kinh-dich-bang-3-dong-xu",
  kdOnline: "gieo-que-kinh-dich-online-6-buoc-de-hoi-ro-va-ung-dung-loi-que",
  kdPhucHy: "boi-que-dich-phuc-hy-cach-gieo-xu-nhan-dien-bat-quai-va-lap-que-bien",
  kdMaiHoa: "que-kinh-dich-mai-hoa-cach-lap-que-va-luan-que-co-can-cu",
  kdHaoDong: "cach-hieu-hao-dong-trong-kinh-dich-doc-hao-bien-va-que-moi",
  kdLoi: "loi-thuong-gap-khi-doc-que-kinh-dich-6-diem-can-tu-kiem-tra",
  chonMon: "xem-kinh-dich-huyen-khong-phi-tinh-bat-tu-chon-dung-phuong-phap-truy-van",
  selfDiscovery: "self-discovery-tu-hieu-minh-qua-gia-tri-thoi-quen-va-lua-chon",
  tuTrong: "long-tu-trong-la-gi-cach-nhan-biet-va-xay-dung-tu-ben-trong",
  suNghiep: "xem-su-nghiep-dung-than-so-hoc-tu-vi-va-bat-tu-de-soi-huong-di",
  taiLoc: "xem-tai-loc-doc-van-tien-bac-va-bien-goi-y-thanh-ke-hoach-thuc-te",
  hopDoi: "xem-hop-doi-xem-tinh-yeu-boi-tinh-yeu-boi-nguoi-do-doc-sao-cho-tinh-tao",
  hopSep: "xem-boi-dong-nghiep-xem-boi-sep-xem-hop-sep-dung-the-nao-cho-huu-ich",
  astrology: "astrology-la-gi-cach-doc-ban-do-sao-va-hieu-gioi-han-cua-chiem-tinh",
  xemTuong: "xem-tuong-cach-hieu-net-mat-theo-truyen-thong-va-gioi-han-can-biet",
} as const;

const B = (slug: string) => `/blog/${slug}`;

// ---------- kế hoạch (thứ tự: bài phụ khai trước bài trụ không bắt buộc — hàm áp dụng tự nhóm) ----------
export const KE_BV1: KeBv[] = [
  // ===== Tử vi =====
  { id: 106, slug: S.tvCauTruc, gopVao: S.tvLaGi },
  { id: 17, slug: S.tvLaGi, tuKhoa: "tử vi là gì", phu: ["cấu trúc lá số tử vi", "thiên bàn địa bàn", "12 cung tử vi", "tử vi đẩu số"],
    tieuDe: "Tử vi là gì? Cấu trúc lá số, cách đọc và giới hạn",
    lienQuan: [S.tvCachXem, S.tvMau, S.tvVanHan, S.tvKhoaHoc],
    docTiep: [[B(S.tvCachXem), "cách đọc lá số Tử vi 12 cung"], [B(S.tvMau), "luận giải lá số mẫu"], ["/tu-vi/cung", "ý nghĩa 12 cung"]] },
  { id: 79, slug: S.tvLaSo, gopVao: S.tvCachXem },
  { id: 85, slug: S.tvLaSoMp, gopVao: S.tvCachXem },
  { id: 2, slug: S.tvCachXem, tuKhoa: "cách xem tử vi", phu: ["cách đọc lá số tử vi", "12 cung tử vi", "chính tinh", "tam phương tứ chính"],
    tieuDe: "Cách xem Tử vi: lập lá số và đọc 12 cung từng bước",
    moTa: "Cách xem tử vi từng bước: chuẩn bị ngày giờ sinh, lập lá số, hiểu 12 cung và đọc một ví dụ thực hành mà không coi lời luận là định mệnh.",
    lienQuan: [S.tvLaGi, S.tvMau, S.tvVanHan, S.tvKhongGio],
    docTiep: [[B(S.tvLaGi), "Tử vi là gì"], [B(S.tvMau), "luận giải lá số mẫu"], ["/tu-vi/chinh-tinh", "14 chính tinh"]] },
  { id: 16, slug: S.tvTronDoi, gopVao: S.tvMau },
  { id: 97, slug: S.tvMau, tuKhoa: "luận giải lá số tử vi", phu: ["lá số tử vi mẫu", "luận giải tử vi trọn đời", "cách đọc 12 cung", "cung mệnh cung thân"],
    altBia: "Lá số tử vi chia ô trên giấy, nghiên mực và bút lông trên bàn gỗ — minh hoạ luận giải lá số tử vi mẫu",
    lienQuan: [S.tvCachXem, S.tvVanHan, S.tvLaGi],
    docTiep: [[B(S.tvCachXem), "cách xem Tử vi từng bước"], [B(S.tvVanHan), "cách xem đại vận, vận hạn"], ["/tu-vi/la-so-mau", "các lá số mẫu"]] },
  { id: 50, slug: S.tvDaiVan, gopVao: S.tvVanHan },
  { id: 31, slug: S.tvVanHan, tuKhoa: "xem vận hạn", phu: ["đại vận tử vi", "đại hạn", "lưu niên", "cách đọc đại vận lá số tử vi"],
    tieuDe: "Xem vận hạn: cách đọc đại hạn Tử vi và hiểu giới hạn của lời luận",
    lienQuan: [S.tvMau, S.tvCachXem, S.btChuKy],
    docTiep: [[B(S.tvMau), "luận giải lá số mẫu"], [B(S.btChuKy), "đại vận trong Bát tự"], ["/thoi-gian-toi", "12 tháng tới theo lá số"]] },
  { id: 56, slug: S.tvThieuGio, gopVao: S.tvKhongGio },
  { id: 51, slug: S.tvKhongGio, phu: ["thiếu giờ sinh lập lá số tử vi", "không nhớ giờ sinh", "định giờ sinh", "giờ sinh tử vi"],
    lienQuan: [S.tvCachXem, S.tsThieuNgay, S.tvLaGi] },
  { id: 102, slug: S.tvKhoaHoc, tuKhoa: "tử vi là khoa học", phu: ["tử vi có đúng không", "tử vi có khoa học không", "kiểm chứng tử vi"],
    tieuDe: "Tử vi là khoa học? Cách đọc bằng chứng và lá số tỉnh táo",
    lienQuan: [S.tvLaGi, S.tsCoDung, S.tvCachXem] },
  { id: 78, slug: S.tvTiengAnh, tuKhoa: "tử vi tiếng anh", phu: ["tử vi tiếng anh là gì", "horoscope", "zi wei dou shu", "astrology"],
    tieuDe: "Tử vi tiếng Anh là gì? Cách dịch đúng theo ngữ cảnh",
    lienQuan: [S.tvLaGi, S.astrology] },
  { id: 99, slug: S.tvHomNay, tuKhoa: "tử vi hôm nay", phu: ["lịch ngày tốt", "ngày hoàng đạo", "giờ hoàng đạo", "12 con giáp hôm nay"],
    altBia: "Lịch để bàn, tượng chuột, trâu, hổ và cành mai vàng — minh hoạ xem ngày tốt theo 12 con giáp",
    lienQuan: [S.tvCachXem, S.selfDiscovery] },
  { id: 94, slug: S.tvSinhCon, phu: ["sinh con tháng nào đẹp", "sinh con năm bính ngọ", "tháng âm lịch 2026", "chọn tháng sinh"],
    tieuDe: "Sinh con năm 2026 tháng nào đẹp? Đối chiếu tháng âm lịch và cách chọn an toàn",
    lienQuan: [S.tvLaGi, S.btLaGi] },

  // ===== Bát tự + ngũ hành =====
  { id: 61, slug: S.btBatTu, gopVao: S.btLaGi },
  { id: 95, slug: S.btBazi, gopVao: S.btLaGi },
  { id: 82, slug: S.btTuTru, gopVao: S.btLaGi },
  { id: 12, slug: S.btLaGi, tuKhoa: "bát tự là gì", phu: ["tứ trụ là gì", "bazi", "nhật chủ", "tám chữ", "tứ trụ việt nam"],
    lienQuan: [S.btLap, S.btNguHanh, S.btTruThang, S.btChuKy],
    docTiep: [[B(S.btLap), "cách lập lá số Bát tự"], [B(S.btNguHanh), "đối chiếu ngũ hành trong Bát tự"], ["/bat-tu/thap-than", "10 thập thần"]] },
  { id: 109, slug: S.btLap, tuKhoa: "cách lập lá số bát tự", phu: ["lập tứ trụ", "can chi", "tiết khí", "trụ ngày"],
    tieuDe: "Cách lập lá số Bát tự từ ngày giờ sinh: hướng dẫn từng bước",
    moTa: "Cách lập lá số bát tự từ ngày giờ sinh: chuẩn hoá lịch, tra tiết khí, tính can chi bốn trụ, kèm ví dụ đủ bốn trụ để tự đối chiếu.",
    lienQuan: [S.btLaGi, S.btTruThang, S.btNguHanh],
    docTiep: [[B(S.btLaGi), "Bát tự là gì"], [B(S.btTruThang), "cách đọc trụ tháng"], ["/bat-tu/menh-theo-nam", "sinh năm nào mệnh gì"]] },
  { id: 105, slug: S.btHaLac, tuKhoa: "bát tự hà lạc", phu: ["hà lạc là gì", "lá số hà lạc", "quẻ hà lạc", "hà đồ lạc thư"],
    altBia: "Mai rùa, bó que cỏ thi và cuộn giấy trên bàn gỗ — minh hoạ bài Bát tự Hà Lạc",
    lienQuan: [S.btLaGi, S.kdMaiHoa, S.tvLaGi] },
  { id: 80, slug: S.btTruThang, tuKhoa: "trụ tháng", phu: ["trụ tháng bát tự", "12 tiết khí", "nguyệt lệnh", "nhật chủ"],
    tieuDe: "Cách đọc trụ tháng trong Bát tự: 6 bước từ 12 tiết đến nhật chủ",
    metaTitle: "Cách đọc trụ tháng trong Bát tự: từ 12 tiết đến nhật chủ",
    lienQuan: [S.btLaGi, S.btLap, S.btNguHanh] },
  { id: 58, slug: S.btNguHanh, tuKhoa: "ngũ hành trong bát tự", phu: ["nhật chủ", "sinh khắc", "thân vượng thân nhược", "dụng thần"],
    tieuDe: "Cách đối chiếu ngũ hành trong Bát tự: 5 bước xét nhật chủ và sinh khắc",
    metaTitle: "Cách đối chiếu ngũ hành trong Bát tự: 5 bước xét nhật chủ",
    lienQuan: [S.btLaGi, S.nhLaGi, S.btTruThang] },
  { id: 84, slug: S.btChuKy, tuKhoa: "chu kỳ bát tự", phu: ["đại vận bát tự", "lưu niên", "địa chi", "luận giải bát tự"],
    tieuDe: "Ví dụ luận giải chu kỳ Bát tự: đọc đại vận, lưu niên và địa chi",
    lienQuan: [S.btLaGi, S.tvVanHan, S.btNguHanh] },
  { id: 15, slug: S.nhLaGi, tuKhoa: "ngũ hành là gì", phu: ["kim mộc thuỷ hoả thổ", "tương sinh tương khắc", "ngũ hành tương sinh"],
    tieuDe: "Ngũ hành là gì? Hiểu Kim, Mộc, Thuỷ, Hoả, Thổ và các mối quan hệ",
    lienQuan: [S.nhVong, S.btNguHanh, S.nhMenhThuy] },
  { id: 23, slug: S.nhVong, tuKhoa: "vòng tròn ngũ hành", phu: ["tương sinh", "tương khắc", "sơ đồ ngũ hành", "ngũ hành tương sinh tương khắc"],
    tieuDe: "Vòng tròn ngũ hành: cách đọc tương sinh và tương khắc",
    lienQuan: [S.nhLaGi, S.btNguHanh, S.nhTen] },
  { id: 25, slug: S.nhTen, tieuDe: "Tên theo ngũ hành: 6 bước chọn tên có ý nghĩa và dễ dùng",
    lienQuan: [S.nhLaGi, S.tsTen, S.nhVong],
    docTiep: [[B(S.nhLaGi), "ngũ hành là gì"], [B(S.tsTen), "tên trong thần số học"], ["/bat-tu/menh-theo-nam", "sinh năm nào mệnh gì"]] },
  { id: 60, slug: S.nhMenhThuy, tuKhoa: "mệnh thuỷ hợp màu gì", phu: ["màu hợp mệnh thuỷ", "mệnh thuỷ kỵ màu gì", "màu theo ngũ hành"],
    tieuDe: "Mệnh Thuỷ hợp màu gì? Cách chọn màu theo ngũ hành và nhu cầu thực tế",
    lienQuan: [S.nhLaGi, S.nhVong] },

  // ===== Thần số học =====
  { id: 59, slug: S.tsThanSo, gopVao: S.tsLaGi },
  { id: 44, slug: S.tsNguoiMoi, gopVao: S.tsLaGi },
  { id: 1, slug: S.tsLaGi, tuKhoa: "thần số học là gì", phu: ["thần số học", "số chủ đạo", "thần số học cho người mới", "4 con số cốt lõi"],
    lienQuan: [S.tsCachTinh, S.tsBangChu, S.tsCoDung, S.tsHaiKq] },
  { id: 27, slug: S.tsCachTinh2, gopVao: S.tsCachTinh },
  { id: 65, slug: S.tsCachTinh, tuKhoa: "cách tính thần số học", phu: ["tính thần số học theo ngày sinh", "tính thần số học theo tên", "số chủ đạo", "số sứ mệnh"],
    altBia: "Sổ tay, bút chì, máy tính cầm tay và những viên sỏi xếp hàng — minh hoạ cách tính thần số học",
    lienQuan: [S.tsLaGi, S.tsDuongDoi, S.tsBangChu, S.tsHaiKq],
    docTiep: [[B(S.tsDuongDoi), "tính số đường đời từng bước"], [B(S.tsHaiKq), "vì sao ra 33 hay 6"], ["/than-so", "tra cứu thần số học miễn phí"]] },
  { id: 49, slug: S.tsDuongDoi, tieuDe: "Tính số đường đời ngày sinh: cách cộng và rút gọn từng bước",
    metaTitle: "Tính số đường đời theo ngày sinh: cách cộng và rút gọn",
    lienQuan: [S.tsCachTinh, S.tsHaiKq, S.tsLaGi] },
  { id: 53, slug: S.tsHaiKq, lienQuan: [S.tsDuongDoi, S.tsCachTinh, S.tsCoDung] },
  { id: 54, slug: S.tsCoDung, lienQuan: [S.tsLaGi, S.tvKhoaHoc, S.tsHaiKq] },
  { id: 107, slug: S.tsLoiTen, gopVao: S.tsBangChu },
  { id: 89, slug: S.tsBangChu, phu: ["bảng quy đổi chữ cái", "pythagoras", "số linh hồn", "số sứ mệnh", "nhập tên tiếng việt"],
    altBia: "Bàn tính gỗ, sổ tay và bút chì trên bàn — minh hoạ bảng quy đổi chữ cái sang số trong thần số học",
    lienQuan: [S.tsTen, S.tsCachTinh, S.tsLaGi] },
  { id: 83, slug: S.tsTen, phu: ["đặt tên con theo thần số học", "tên khai sinh", "số linh hồn", "số sứ mệnh"],
    altBia: "Đôi giày len sơ sinh, sổ tay và máy tính cầm tay — minh hoạ đặt tên con theo thần số học",
    lienQuan: [S.tsBangChu, S.nhTen, S.tsCachTinh] },
  { id: 92, slug: S.tsThaiDo, tuKhoa: "số thái độ", phu: ["số thái độ thần số học", "cách tính số thái độ", "ngày và tháng sinh"],
    tieuDe: "Cách đọc số thái độ thần số học: tính đúng và diễn giải có căn cứ",
    metaTitle: "Số thái độ thần số học: cách tính và diễn giải có căn cứ",
    lienQuan: [S.tsCachTinh, S.tsLaGi, S.tsDuongDoi] },
  { id: 86, slug: S.tsThieuNgay, tuKhoa: "thiếu ngày sinh", phu: ["không nhớ ngày sinh", "thần số học theo tên", "chỉ số tên"],
    tieuDe: "Tính thần số học khi thiếu ngày sinh: chỉ số nào vẫn xem được?",
    metaTitle: "Tính thần số học khi thiếu ngày sinh: chỉ số nào xem được?",
    lienQuan: [S.tsBangChu, S.tvKhongGio, S.tsLaGi] },
  { id: 108, slug: S.ts5, altBia: "Vali cũ, máy ảnh và tấm bản đồ trên bàn — hình ảnh tự do, dịch chuyển gắn với thần số học số 5",
    lienQuan: [S.ts7, S.ts9, S.tsLaGi] },
  { id: 101, slug: S.ts7, tuKhoa: "thần số học số 7",
    altBia: "Gương soi, sổ tay, những viên sỏi và chén trà trên bàn gỗ — minh hoạ thần số học số 7",
    lienQuan: [S.ts5, S.ts9, S.tsLaGi] },
  { id: 91, slug: S.ts9, tuKhoa: "thần số học số 9",
    altBia: "Chín viên đá xếp cạnh gương tròn và cuốn sổ mở — minh hoạ thần số học số 9",
    lienQuan: [S.ts5, S.ts7, S.tsLaGi] },

  // ===== Phong thuỷ =====
  { id: 110, slug: S.ptLaGi, tuKhoa: "phong thuỷ là gì", phu: ["hình thế", "lý khí", "bát trạch", "huyền không"],
    altBia: "La bàn phong thuỷ bằng gỗ đặt cạnh hòn non bộ và khóm trúc — minh hoạ bài phong thuỷ là gì",
    lienQuan: [S.ptTuDanhGia, S.ptDoHuong, S.ptHopTuoi, S.ptLaBan] },
  { id: 4, slug: S.ptTuDanhGia, tuKhoa: "xem phong thuỷ", phu: ["tự đánh giá nhà ở", "phong thuỷ nhà ở", "việc nên ưu tiên"],
    tieuDe: "Xem phong thuỷ: cách tự đánh giá nhà ở và chọn việc nên ưu tiên",
    lienQuan: [S.ptLaGi, S.ptNhaCu, S.ptHopTuoi] },
  { id: 62, slug: S.ptDungLaBan, gopVao: S.ptDoHuong },
  { id: 103, slug: S.ptDoHuong, tuKhoa: "cách đo hướng nhà", phu: ["đo hướng nhà bằng điện thoại", "la bàn đo hướng nhà", "hướng nhà theo độ", "luopan"],
    altBia: "La bàn cầm tay, điện thoại mở la bàn và thước dây trước cửa nhà — chuẩn bị đo hướng nhà",
    lienQuan: [S.ptLaBan, S.ptHopTuoi, S.ptLaGi],
    docTiep: [[B(S.ptLaBan), "các vòng trên la bàn phong thuỷ"], [B(S.ptHopTuoi), "cách xem hướng nhà hợp tuổi"], ["/phong-thuy", "xem hướng nhà hợp tuổi"]] },
  { id: 63, slug: S.ptLaBan,
    altBia: "La bàn phong thuỷ, la bàn cầm tay, điện thoại và mô hình nhà gỗ — minh hoạ cách dùng la bàn xem hướng nhà",
    lienQuan: [S.ptDoHuong, S.ptHopTuoi, S.ptLaGi] },
  { id: 48, slug: S.ptTieuChi, gopVao: S.ptHopTuoi },
  { id: 14, slug: S.ptHopTuoi, phu: ["cung phi", "bát trạch", "hướng tốt theo tuổi", "tiêu chí chọn hướng theo tuổi"],
    lienQuan: [S.ptDoHuong, S.ptLaBan, S.ptNhaCu] },
  { id: 93, slug: S.ptLoBan, tuKhoa: "thước lỗ ban", phu: ["thước lỗ ban 52,2", "thước lỗ ban 42,9", "thước lỗ ban 38,8", "kích thước cửa"],
    altBia: "Thước Lỗ Ban, thước cuộn và mô hình khung cửa gỗ — minh hoạ cách đo kích thước cửa theo thước Lỗ Ban",
    lienQuan: [S.ptLaGi, S.ptNhaCu, S.ptDoHuong] },
  { id: 87, slug: S.ptCay, tuKhoa: "cây phong thuỷ", phu: ["cây phong thuỷ trong nhà", "cây hợp mệnh", "cây để bàn"],
    altBia: "Bốn chậu cây xanh và hoa hồng môn đặt trong nhà sáng — minh hoạ các loại cây phong thuỷ",
    lienQuan: [S.ptLaGi, S.nhMenhThuy, S.ptTuDanhGia] },
  { id: 52, slug: S.ptNhaCu, lienQuan: [S.ptTuDanhGia, S.ptDoHuong, S.ptHopTuoi] },

  // ===== Kinh Dịch =====
  { id: 104, slug: S.kdOnline, gopVao: S.kdGieo },
  { id: 13, slug: S.kdGieo, phu: ["gieo quẻ kinh dịch", "gieo quẻ bằng đồng xu", "hào động", "quẻ biến", "đặt câu hỏi gieo quẻ"],
    lienQuan: [S.kdHaoDong, S.kdLoi, S.kdMaiHoa, S.kdPhucHy] },
  { id: 46, slug: S.kdPhucHy, tuKhoa: "quẻ dịch phục hy", phu: ["bát quái phục hy", "tiên thiên bát quái", "gieo xu", "quẻ biến"],
    tieuDe: "Bói quẻ dịch Phục Hy: cách gieo xu, nhận diện Bát quái và lập quẻ biến",
    lienQuan: [S.kdGieo, S.kdHaoDong, S.kdMaiHoa] },
  { id: 36, slug: S.kdMaiHoa, tuKhoa: "kinh dịch mai hoa", phu: ["mai hoa dịch số", "lập quẻ mai hoa", "thể dụng"],
    tieuDe: "Quẻ Kinh Dịch Mai Hoa: cách lập quẻ và luận quẻ có căn cứ theo cổ thư",
    lienQuan: [S.kdGieo, S.kdHaoDong, S.btHaLac] },
  { id: 64, slug: S.kdHaoDong, tuKhoa: "hào động", phu: ["hào biến", "quẻ biến", "đọc hào động kinh dịch"],
    tieuDe: "Cách hiểu hào động trong Kinh Dịch: đọc hào biến và quẻ mới",
    lienQuan: [S.kdGieo, S.kdLoi, S.kdMaiHoa] },
  { id: 100, slug: S.kdLoi, tuKhoa: "đọc quẻ kinh dịch", phu: ["lỗi đọc quẻ", "hào động", "gieo lại quẻ"],
    tieuDe: "Lỗi thường gặp khi đọc quẻ Kinh Dịch: 6 điểm cần tự kiểm tra",
    lienQuan: [S.kdGieo, S.kdHaoDong, S.kdMaiHoa] },
  { id: 5, slug: S.chonMon, tuKhoa: "huyền không phi tinh", phu: ["chọn phương pháp xem", "kinh dịch", "bát tự"],
    tieuDe: "Xem Kinh Dịch, Huyền Không Phi Tinh, Bát tự: chọn đúng phương pháp",
    lienQuan: [S.kdGieo, S.btLaGi, S.ptLaGi] },

  // ===== Chung / hợp đôi / chiêm tinh / nhân tướng =====
  { id: 88, slug: S.tuTrong, gopVao: S.selfDiscovery },
  { id: 10, slug: S.selfDiscovery, tuKhoa: "self discovery", phu: ["tự hiểu mình", "hiểu bản thân", "lòng tự trọng", "giá trị sống"],
    lienQuan: [S.tsLaGi, S.astrology, S.suNghiep] },
  { id: 30, slug: S.suNghiep, tuKhoa: "xem sự nghiệp", phu: ["sự nghiệp theo thần số học", "cung quan lộc", "nghề hợp bát tự"],
    tieuDe: "Xem sự nghiệp: dùng thần số học, Tử vi và Bát tự để soi hướng đi",
    lienQuan: [S.taiLoc, S.tsLaGi, S.tvCachXem] },
  { id: 32, slug: S.taiLoc, tieuDe: "Xem tài lộc: đọc vận tiền bạc và biến gợi ý thành kế hoạch thực tế",
    lienQuan: [S.suNghiep, S.tvVanHan] },
  { id: 6, slug: S.hopDoi, tieuDe: "Xem hợp đôi, bói tình yêu: đọc sao cho tỉnh táo", lienQuan: [S.hopSep, S.tsLaGi] },
  { id: 7, slug: S.hopSep, tieuDe: "Xem bói đồng nghiệp, xem bói sếp, xem hợp sếp: dùng thế nào cho hữu ích?",
    lienQuan: [S.hopDoi, S.suNghiep] },
  { id: 9, slug: S.astrology, lienQuan: [S.tvTiengAnh, S.selfDiscovery, S.tvLaGi] },
  { id: 45, slug: S.xemTuong, tieuDe: "Xem tướng: cách hiểu nét mặt theo truyền thống và giới hạn cần biết",
    lienQuan: [S.selfDiscovery, S.tvLaGi] },
];

// ---------- hàm thuần ----------

/** Đổi kiểu dấu trong mọi nút chữ TRỪ chữ nằm trong link (đối tác trao đổi kiểm chữ gắn link — BLOG-3). */
export function doiDauNut(n: Nut, trongLink = false): number {
  let dem = 0;
  if (n.type === "text" && typeof n.text === "string" && !trongLink) {
    const moi = kieuDauMoi(n.text);
    if (moi !== n.text) { n.text = moi; dem++; }
  }
  const link = trongLink || n.type === "link" || n.type === "autolink";
  for (const c of n.children ?? []) dem += doiDauNut(c, link);
  return dem;
}

const coDocTiep = (goc: Nut) => /(^|\n)\s*Đọc tiếp\s*:/i.test((goc.children ?? []).map(chuCua).join("\n"));

const boTrung = (ds: string[]) => [...new Set(ds.map((s) => kieuDauMoi(s.trim())).filter(Boolean))];

/** Dữ liệu sửa của một bài trụ / bài giữ (không gồm bài liên quan + slug_cu — cần DB). Không đổi lời luận. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function apBv1(bai: Record<string, any>, ke: KeBv): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  const nd = JSON.parse(JSON.stringify(bai.noi_dung ?? { root: { type: "root", children: [] } })) as { root: Nut };
  doiDauNut(nd.root);
  if (ke.docTiep?.length && !coDocTiep(nd.root)) {
    const link = ke.docTiep.map(([u, c]) => `<a href="${u}">${c}</a>`).join(" · ");
    nd.root = apThan(nd, { slug: ke.slug, themCuoi: `<p><strong>Đọc tiếp:</strong> ${link}.</p>` }).noi_dung.root;
  }
  data.noi_dung = nd;
  const tieuDe = kieuDauMoi(ke.tieuDe ?? String(bai.tieu_de ?? ""));
  if (tieuDe !== bai.tieu_de) data.tieu_de = tieuDe;
  const meta = { ...(bai.meta ?? {}) } as Record<string, unknown>;
  const mtCu = String(meta.title ?? "");
  // Tiêu đề SEO: giá trị ghi rõ trong kế hoạch; không có thì theo tiêu đề mới khi ô cũ chép nguyên tiêu đề cũ (khác hoa / thường).
  const mtMoi = ke.metaTitle ?? (mtCu.toLowerCase() === String(bai.tieu_de ?? "").toLowerCase() ? tieuDe : mtCu);
  meta.title = kieuDauMoi(mtMoi).slice(0, 70);
  if (ke.moTa) meta.description = ke.moTa;
  else if (typeof meta.description === "string") meta.description = kieuDauMoi(meta.description);
  data.meta = meta;
  for (const k of ["mo_ta_ngan", "tra_loi_nhanh"] as const) if (typeof bai[k] === "string") data[k] = kieuDauMoi(bai[k]);
  if (Array.isArray(bai.hoi_dap)) data.hoi_dap = (bai.hoi_dap as { cau_hoi: string; tra_loi: string }[])
    .map(({ cau_hoi, tra_loi }) => ({ cau_hoi: kieuDauMoi(cau_hoi ?? ""), tra_loi: kieuDauMoi(tra_loi ?? "") }));
  if (ke.tuKhoa) data.tu_khoa_chinh = kieuDauMoi(ke.tuKhoa);
  if (ke.phu?.length) data.tu_khoa_phu = boTrung(ke.phu).slice(0, 10);
  return data;
}

export const ghiChuBv1 = (cu: unknown, viec: string) =>
  [`${DAU_BV1} ${new Date().toISOString().slice(0, 10)}: máy sửa theo audit blog tiếng Việt — ${viec}. Không đổi lời luận; Chủ biên đọc lại khi rảnh.`,
    String(cu ?? "")].filter(Boolean).join("\n").slice(0, 2000);

// ---------- áp dụng (Local API) ----------

export type KetQuaBv1 = { slug: string; viec: string; ok: boolean; ly_do?: string };

async function timBai(payload: Payload, slug: string) {
  const r = await payload.find({ collection: "bai-viet", where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true, locale: "vi" });
  return r.docs[0] as Record<string, any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const loiCua = (e: unknown) => String((e as Error)?.message ?? e).slice(0, 300);

export async function apDungBv1(payload: Payload, keHoach: KeBv[] = KE_BV1): Promise<KetQuaBv1[]> {
  const kq: KetQuaBv1[] = [];
  const phuCua = new Map<string, KeBv[]>();
  for (const k of keHoach.filter((x) => x.gopVao)) phuCua.set(k.gopVao!, [...(phuCua.get(k.gopVao!) ?? []), k]);
  const idCua = async (slug: string) => (await timBai(payload, slug))?.id ?? null;

  for (const ke of keHoach.filter((k) => !k.gopVao)) {
    const bai = await timBai(payload, ke.slug);
    const phu = phuCua.get(ke.slug) ?? [];
    if (!bai) { kq.push({ slug: ke.slug, viec: "sửa", ok: false, ly_do: "không thấy bài" }); continue; }
    if (bai._status !== "published") { kq.push({ slug: ke.slug, viec: "sửa", ok: false, ly_do: "bài chưa xuất bản — không đụng" }); continue; }
    const baiPhu = await Promise.all(phu.map((p) => timBai(payload, p.slug)));
    if (String(bai.ghi_chu_duyet ?? "").includes(DAU_BV1)) {
      kq.push({ slug: ke.slug, viec: "sửa", ok: true, ly_do: "đã sửa từ trước" });
    } else {
      try {
        const data = apBv1(bai, ke);
        const ids = (await Promise.all((ke.lienQuan ?? []).map(idCua))).filter((x) => x != null && x !== bai.id);
        if (ids.length) data.bai_lien_quan = [...new Set(ids)].slice(0, 4);
        const them = baiPhu.flatMap((b) => (b ? [b.slug, ...(b.slug_cu ?? [])] : []));
        if (them.length) data.slug_cu = [...new Set([...(bai.slug_cu ?? []), ...them])].filter((x) => x && x !== bai.slug);
        const viec = ["từ khoá riêng", "bài liên quan cùng cụm", "kiểu dấu hoà / thuỷ"];
        if (ke.tieuDe) viec.push("tiêu đề viết hoa kiểu câu");
        if (phu.length) viec.push(`gộp ${phu.map((p) => `/blog/${p.slug}`).join(", ")} (đường cũ 308 về bài này)`);
        data.ghi_chu_duyet = ghiChuBv1(bai.ghi_chu_duyet, viec.join(", "));
        await payload.update({ collection: "bai-viet", id: bai.id, overrideAccess: true, locale: "vi", context: { giuSlugGoc: true },
          data: { _status: "published", ...data } as never });
        if (ke.altBia && bai.anh_bia) {
          const idAnh = typeof bai.anh_bia === "object" ? bai.anh_bia.id : bai.anh_bia;
          await payload.update({ collection: "media", id: idAnh, overrideAccess: true, data: { alt: ke.altBia.slice(0, 160) } as never });
        }
        kq.push({ slug: ke.slug, viec: "sửa", ok: true });
      } catch (e) { kq.push({ slug: ke.slug, viec: "sửa", ok: false, ly_do: loiCua(e) }); continue; }
    }
    // Chỉ sau khi bài trụ đã nhận slug: bài phụ thôi xuất bản (đường cũ 308 về bài trụ).
    for (const [n, p] of phu.entries()) {
      const b = baiPhu[n];
      if (!b) { kq.push({ slug: p.slug, viec: "gộp", ok: false, ly_do: "không thấy bài" }); continue; }
      if (b._status !== "published") { kq.push({ slug: p.slug, viec: "gộp", ok: true, ly_do: "đã gộp từ trước" }); continue; }
      try {
        await payload.update({ collection: "bai-viet", id: b.id, overrideAccess: true, locale: "vi", context: { giuSlugGoc: true },
          data: { _status: "draft", ghi_chu_duyet: ghiChuBv1(b.ghi_chu_duyet, `gộp vào /blog/${ke.slug}; đường cũ 308 về bài trụ`) } as never });
        kq.push({ slug: p.slug, viec: `gộp vào ${ke.slug}`, ok: true });
      } catch (e) { kq.push({ slug: p.slug, viec: "gộp", ok: false, ly_do: loiCua(e) }); }
    }
  }
  return kq;
}
