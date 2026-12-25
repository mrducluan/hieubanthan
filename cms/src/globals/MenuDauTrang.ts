// Menu đầu trang hieuban.com: mục cha (thanh trên máy tính + tab dưới điện thoại) và menu con (bảng thả xuống khi rê/bấm
// vào mục cha trên máy tính). Mỗi liên kết trỏ tới trang trong site, bài viết hoặc chuyên mục — như chân trang.
// Để trống = web dùng menu mặc định trong code (MENU_DAU_MAC_DINH — giống hệt menu đang chạy). Bản mặc định phải trùng
// web/lib/menu-dau-trang.ts (e2e so-lieu-ngoai.spec.ts kiểm hai bản khớp nhau).
// Mục cha đang sáng theo trang người dùng đang xem: trùng đường dẫn mục cha HOẶC bất kỳ menu con nào (vd đang ở /tu-vi
// → "Huyền học" sáng vì /tu-vi là menu con của Huyền học).
import type { GlobalBeforeChangeHook, GlobalConfig } from "payload";
import { ai, chiChuBien, LICH_SU_CHUNG, nguoiViet } from "../access";
import { lamMoiGlobal } from "../hooks/lamMoiWeb";
import { chanKhoi } from "../lib/ranh-gioi-khoi";
import { truongLienKet } from "./DieuHuong";

export const BIEU_TUONG = [
  { label: "Lấp lánh (Bản thân)", value: "lap_lanh" },
  { label: "Trái tim (Hợp đôi)", value: "trai_tim" },
  { label: "La bàn (Huyền học)", value: "la_ban" },
  { label: "Sách (Kiến thức)", value: "sach" },
  { label: "Tờ báo (Blog)", value: "bao" },
  { label: "Ngôi sao (Sao)", value: "sao" },
  { label: "Lịch (Hôm nay)", value: "lich" },
  { label: "Người (Tài khoản)", value: "nguoi" },
] as const;

type Lk = { nhan: string; duong_dan: string };
const lk = (duong_dan: string, nhan: string): Lk => ({ nhan, duong_dan });

export const MENU_DAU_MAC_DINH: (Lk & { bieu_tuong: string; di_dong: boolean; con: (Lk & { mo_ta: string })[] })[] = [
  // MENU-HN: mục cha trỏ thẳng /hom-nay, ba menu con đầu = ba nhịp của trang (migration menu_hn_ban_than).
  { ...lk("/hom-nay", "Bản thân"), bieu_tuong: "lap_lanh", di_dong: true, con: [
    { ...lk("/hom-nay", "Hôm nay của bạn"), mo_ta: "Thẻ ngày, ba lá, việc nên làm và nên cân nhắc" },
    { ...lk("/hom-nay#tuan-thang", "Tuần & tháng này"), mo_ta: "Bảy ngày tới, tháng và năm cá nhân của bạn" },
    { ...lk("/hom-nay#ve-toi", "Về tôi"), mo_ta: "Bốn con số, các cách nhìn về bạn, huy hiệu, bài đã lưu" },
    { ...lk("/xem-ngay-tot", "Xem ngày tốt"), mo_ta: "Hoàng đạo, giờ tốt, việc nên làm, tìm ngày đẹp" },
    // CV-3: Cố vấn quyết định (migration cv_3_menu_co_van_chiem_tinh).
    { ...lk("/co-van", "Hỏi một quyết định"), mo_ta: "Mở shop, mua nhà, nghỉ việc: tháng nào hợp, cần chuẩn bị gì" },
    // GD-MENU: hồ sơ gia đình "Nhà Tôi" thuộc cụm Bản thân (migration gd_menu_nha_toi).
    { ...lk("/gia-dinh", "Nhà Tôi"), mo_ta: "Năm nay cả nhà cần để ý gì, tuổi ai hợp ai" },
  ] },
  { ...lk("/hop-doi", "Hợp đôi"), bieu_tuong: "trai_tim", di_dong: true, con: [
    { ...lk("/hop-doi", "Hợp đôi thần số"), mo_ta: "Hai con số chủ đạo, không chấm điểm" },
    { ...lk("/tu-vi#hop-tham", "Xem lá số 2 người"), mo_ta: "Điểm hợp – khắc theo Tử vi, cách dung hoà" },
    { ...lk("/hop-doi/cap-so", "Số chủ đạo hợp nhau"), mo_ta: "45 cặp số, hợp ở đâu, vấp ở đâu" },
    { ...lk("/quan-ly-nhan-su", "Quản lý nhân sự (Chủ DN)"), mo_ta: "5 hành của đội, cách phối hợp từng người, kế hoạch 30 ngày" },
    { ...lk("/co-van-kinh-doanh", "Cố vấn kinh doanh"), mo_ta: "Mở quán, góp vốn, chọn mặt bằng: hỏi quyết định, soạn nháp đối tác" },
  ] },
  { ...lk("/huyen-hoc", "Huyền học"), bieu_tuong: "la_ban", di_dong: true, con: [
    // MENU-TS: Thần số học đứng đầu; "Tuổi làm nhà, cưới hỏi" nhường chỗ (migration menu_ts_huyen_hoc).
    { ...lk("/than-so", "Thần số học"), mo_ta: "Bốn số cốt lõi, Bản đồ con số, năm cá nhân" },
    { ...lk("/tu-vi", "Tử vi"), mo_ta: "Lá số 12 cung, 3 tháng tới, định giờ sinh" },
    { ...lk("/bat-tu", "Bát tự"), mo_ta: "Tứ trụ, ngũ hành, thập thần" },
    { ...lk("/kinh-dich", "Kinh Dịch"), mo_ta: "Gieo 3 đồng xu, quẻ đầu ngày, lời hào" },
    { ...lk("/phong-thuy", "Phong thuỷ"), mo_ta: "La bàn đo hướng, khảo sát nhà, bố trí" },
    { ...lk("/nhan-tuong", "Nhân tướng học"), mo_ta: "Tự soi gương 31 câu, bài đọc 8 chương, không cần ảnh" },
    // TR-1 menu: Tarot vào menu; 64 quẻ + Thư viện kiến thức nhường chỗ (migration tr_1_menu_tarot).
    { ...lk("/tarot", "Xem Tarot"), mo_ta: "Xáo bài, rút lá, 5 trải bài, 78 lá có nguồn" },
    // KM-3: Kỳ Môn Độn Giáp vào menu Huyền học, mục thứ 12 (migration km_3_menu_ky_mon).
    { ...lk("/ky-mon", "Kỳ Môn Độn Giáp"), mo_ta: "Giờ này hướng nào thuận, hợp việc gì" },
    // CHANG-4 menu: Chiêm tinh thay "Sinh năm nào mệnh gì" (migration chiem_tinh_menu_chan_trang).
    { ...lk("/chiem-tinh", "Chiêm tinh"), mo_ta: "Bản đồ sao, cung Mặt Trời – Mặt Trăng – Mọc, hợp đôi" },
    // TM-1: ba công cụ có bản theo năm ở menu "Năm" nhường chỗ cho cụm kiến thức lớn (migration tm_1_menu_huyen_hoc).
    { ...lk("/tu-vi/sao-o-cung", "Sao ở từng cung Tử vi"), mo_ta: "14 chính tinh ở 12 cung: sáng hãm, sao đi cùng" },
    { ...lk("/phong-thuy/huong-hop-tuoi", "Hướng nhà hợp tuổi"), mo_ta: "Bốn hướng tốt, xấu theo năm sinh" },
    { ...lk("/phong-thuy/dau-hieu", "Dấu hiệu trong nhà"), mo_ta: "23 điều nên rà: cửa, bếp, WC, cầu thang" },
  ] },
  // NAM-1/NAM-2: "{nam}" được web thay bằng năm đang mời xem (gõ {nam} trong chữ / đường dẫn của mục bất kỳ).
  { ...lk("/nam/{nam}", "Năm {nam}"), bieu_tuong: "lich", di_dong: true, con: [
    { ...lk("/thoi-gian-toi", "Thời gian tới của bạn"), mo_ta: "3 tháng, 12 tháng tới theo ngày sinh của bạn" },
    { ...lk("/nam/{nam}", "Năm {nam} con gì, mệnh gì"), mo_ta: "Tết, Tam tai, năm tuổi, 12 con giáp" },
    { ...lk("/nam/{nam}#theo-tuoi", "Tử vi năm {nam} theo tuổi"), mo_ta: "Từng năm sinh, nam mạng và nữ mạng" },
    { ...lk("/xem-sao-han/{nam}", "Sao hạn năm {nam}"), mo_ta: "Sao chiếu theo tuổi, nam và nữ" },
    { ...lk("/xem-tuoi-lam-nha/{nam}", "Tuổi làm nhà năm {nam}"), mo_ta: "Kim lâu, Hoang ốc, Tam tai từng tuổi" },
    { ...lk("/nam/{nam}/cuoi-hoi", "Cưới năm {nam} tuổi nào"), mo_ta: "Kim lâu theo tuổi cô dâu" },
    { ...lk("/nam/{nam}/sinh-con", "Sinh con năm {nam}"), mo_ta: "Tuổi bố mẹ hợp, xung với tuổi con" },
    { ...lk("/tuoi-xong-dat/{nam}", "Xông đất Tết {nam}"), mo_ta: "Tuổi hợp gia chủ, giờ đẹp mùng 1" },
    { ...lk("/phong-thuy/huong-xau-nam/{nam}", "Hướng xấu năm {nam}"), mo_ta: "Thái Tuế, Tam Sát, Ngũ Hoàng" },
    { ...lk("/lich-am/{nam}", "Lịch âm {nam}"), mo_ta: "Tết, tháng nhuận, mùng 1 và rằm" },
    { ...lk("/doi-lich-am-duong", "Đổi lịch âm dương"), mo_ta: "Đổi ngày âm ↔ dương theo lịch Việt Nam" },
    { ...lk("/nam", "Các năm khác"), mo_ta: "Năm âm lịch đang đi và năm tới" },
  ] },
  { ...lk("/blog", "Blog"), bieu_tuong: "bao", di_dong: false, con: [] },
  { ...lk("/tai-khoan", "Tài khoản"), bieu_tuong: "nguoi", di_dong: true, con: [
    { ...lk("/nap-sao", "Nạp Sao"), mo_ta: "Ví Sao, gói nạp" },
  ] },
];

const kiemChu: GlobalBeforeChangeHook = ({ data, req }) => {
  type Muc = { nhan?: unknown; mo_ta?: unknown; con?: Muc[] | null };
  const ds = (Array.isArray(data.muc) ? data.muc : []) as Muc[];
  chanKhoi("Chưa lưu được", { ngoai: ds.flatMap((m) => [m.nhan, ...(m.con ?? []).flatMap((c) => [c.nhan, c.mo_ta])]), locale: req?.locale });
  return data;
};

export const MenuDauTrang: GlobalConfig = {
  slug: "menu-dau-trang",
  label: "Menu đầu trang",
  admin: {
    group: "Giao diện website",
    description: "Thanh menu trên cùng (máy tính) + tab dưới (điện thoại). Mục cha có thể có menu con thả xuống. Để trống = dùng menu mặc định. Đổi xong có hiệu lực sau vài giây.",
  },
  access: { read: ai, update: chiChuBien, readVersions: nguoiViet },
  versions: LICH_SU_CHUNG,
  hooks: { beforeChange: [kiemChu], afterChange: [lamMoiGlobal] },
  fields: [
    {
      name: "muc", label: "Mục menu", type: "array", maxRows: 7,   // thanh trên máy tính vừa 7 mục
      labels: { singular: "Mục cha", plural: "Mục cha" },
      defaultValue: MENU_DAU_MAC_DINH.map(({ con, ...m }) => ({
        ...m, loai: "duong_dan", con: con.map((c) => ({ ...c, loai: "duong_dan" })),
      })),
      admin: { initCollapsed: true, components: { RowLabel: "/components/NhanDong#NhanLienKet" } },
      validate: (v: unknown) => {
        // validate riêng thay bộ kiểm mảng mặc định của Payload → tự kiểm lại maxRows (API cũng bị chặn, không chỉ admin).
        const ds = Array.isArray(v) ? (v as { di_dong?: boolean }[]) : [];
        if (ds.length > 7) return "Tối đa 7 mục cha (thanh trên máy tính chỉ vừa 7 mục).";
        return ds.filter((m) => m.di_dong).length <= 5 || "Tab dưới trên điện thoại chỉ vừa tối đa 5 mục — bỏ chọn bớt \"Hiện ở tab dưới\".";
      },
      fields: [
        ...truongLienKet,
        {
          type: "row",
          fields: [
            { name: "bieu_tuong", label: "Biểu tượng (tab dưới điện thoại)", type: "select", defaultValue: "la_ban",
              options: [...BIEU_TUONG], admin: { width: "50%" } },
            { name: "di_dong", label: "Hiện ở tab dưới trên điện thoại (tối đa 5)", type: "checkbox", defaultValue: true,
              admin: { width: "50%" } },
          ],
        },
        {
          name: "con", label: "Menu con (thả xuống)", type: "array", maxRows: 12,
          labels: { singular: "Menu con", plural: "Menu con" },
          admin: { initCollapsed: true, components: { RowLabel: "/components/NhanDong#NhanLienKet" },
            description: "Để trống = mục cha chỉ là một liên kết, không có bảng thả xuống." },
          fields: [
            ...truongLienKet,
            { name: "mo_ta", label: "Mô tả ngắn (một dòng dưới tên)", type: "text", maxLength: 80, localized: true },
          ],
        },
      ],
    },
  ],
};
