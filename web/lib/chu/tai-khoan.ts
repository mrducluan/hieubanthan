// EN-ALL GĐ 9 — Chữ song ngữ cho nhóm Tài khoản, Đăng nhập, Bản thân, Bài đã lưu, Huy hiệu, Nhiệm vụ Sao, Tổng kết tháng, Web Push.
// `mac_dinh` giữ nguyên từng ký tự của bản Việt; `en` dùng tiếng Anh Mỹ (US English).
import type { BangChu } from "@/lib/chu-trang";
import type { MaHuyHieu } from "@/lib/huy-hieu";
import type { MaNhiemVu } from "@/lib/nhiem-vu";
import type { NenTang, PhanHoiThu } from "@/lib/push-chan-doan";
import type { TongKet } from "@/lib/tong-ket-thang";

const DN = "Đăng nhập";
const TK = "Tài khoản";
const DL = "Dữ liệu của tôi";
const VS = "Ví Sao & Hội viên";
const BT = "Bản thân & Bài đã lưu";
const PS = "Thông báo Web Push";

export const CHU_TAI_KHOAN = {
  // ---------------------------------------------------------------- Đăng nhập
  "dn.tieu_de_trang": { nhom: DN, nhan: "Meta title", mac_dinh: "Đăng nhập", en: "Sign in" },
  "dn.eyebrow": { nhom: DN, nhan: "Nhãn nhỏ", mac_dinh: "Tài khoản", en: "Account" },
  "dn.chua_bat_td": { nhom: DN, nhan: "Tiêu đề khi chưa bật", mac_dinh: "Tài khoản đang được chuẩn bị", en: "Accounts are being set up" },
  "dn.chua_bat_mo": { nhom: DN, nhan: "Mô tả khi chưa bật", mac_dinh: "Hồ sơ của bạn vẫn lưu an toàn trên máy này và dùng được cho mọi mảng.", en: "Your profile stays safely on this device and works across every tool." },
  "dn.ve_ho_so": { nhom: DN, nhan: "Nút về hồ sơ", mac_dinh: "Về hồ sơ của tôi", en: "Back to my page" },
  "dn.tu_bc_td": { nhom: DN, nhan: "Tiêu đề từ báo cáo", mac_dinh: "Đăng nhập để đọc tiếp", en: "Sign in to keep reading" },
  "dn.tu_bc_qua": { nhom: DN, nhan: "Vế quà chào mừng ({qua})", mac_dinh: "Lưu hồ sơ vào tài khoản là nhận ngay {qua} Sao.", en: "Save your profile to your account to receive {qua} Stars." },
  "dn.tu_bc_mo": { nhom: DN, nhan: "Mô tả từ báo cáo", mac_dinh: "Đăng nhập xong bạn quay lại đúng báo cáo đang đọc. Không cần mật khẩu.", en: "Once signed in, you return straight to your reading. No password needed." },
  "dn.td": { nhom: DN, nhan: "Tiêu đề mặc định", mac_dinh: "Lưu hồ sơ vĩnh viễn", en: "Keep your profile across devices" },
  "dn.mo": { nhom: DN, nhan: "Mô tả mặc định", mac_dinh: "Đăng nhập để dùng hồ sơ trên mọi thiết bị. Không cần mật khẩu.", en: "Sign in to sync your profile on any device. No password needed." },
  "dn.trong_app": { nhom: DN, nhan: "Cảnh báo trình duyệt trong app ({app})", mac_dinh: "Bạn đang mở trong ứng dụng {app}: Google thường không cho đăng nhập ở đây.", en: "You are in the {app} in-app browser: Google usually blocks sign-in here." },
  "dn.trong_app_fb": { nhom: DN, nhan: "Gợi ý Facebook", mac_dinh: " Bấm “Tiếp tục với Facebook” là xong ngay.", en: " Tap “Continue with Facebook” instead." },
  "dn.trong_app_mo": { nhom: DN, nhan: "Gợi ý mở trình duyệt", mac_dinh: " Bấm ⋯ ở góc màn hình → “Mở trong trình duyệt” rồi đăng nhập.", en: " Tap ⋯ in the corner → “Open in browser” to sign in." },
  "dn.tiep_tuc_voi": { nhom: DN, nhan: "Nút OAuth ({ten})", mac_dinh: "Tiếp tục với {ten}", en: "Continue with {ten}" },
  "dn.loi_oauth": { nhom: DN, nhan: "Lỗi mở OAuth", mac_dinh: "Chưa mở được cách đăng nhập này, thử cách khác.", en: "Could not open this sign-in option. Please try another method." },
  "dn.hoac": { nhom: DN, nhan: "Chữ hoặc", mac_dinh: "hoặc ", en: "or " },
  "dn.nhan_ma_email": { nhom: DN, nhan: "Dải phân cách email", mac_dinh: "nhận mã qua email", en: "get a code by email" },
  "dn.nhan_ma_sms": { nhom: DN, nhan: "Dải phân cách SMS", mac_dinh: "nhận mã qua tin nhắn", en: "get a code by SMS" },
  "dn.tab_email": { nhom: DN, nhan: "Tab email", mac_dinh: "Email", en: "Email" },
  "dn.tab_sdt": { nhom: DN, nhan: "Tab số điện thoại", mac_dinh: "Số điện thoại", en: "Phone" },
  "dn.email_ph": { nhom: DN, nhan: "Placeholder email", mac_dinh: "ban@email.com", en: "you@example.com" },
  "dn.dang_gui": { nhom: DN, nhan: "Nút đang gửi", mac_dinh: "Đang gửi…", en: "Sending…" },
  "dn.gui_ma": { nhom: DN, nhan: "Nút gửi mã", mac_dinh: "Gửi mã đăng nhập", en: "Send sign-in code" },
  "dn.da_gui_email": { nhom: DN, nhan: "Thông báo đã gửi email ({email})", mac_dinh: "Đã gửi thư tới {email}. Nhập mã 6 số trong thư — hoặc bấm link trong thư.", en: "We sent an email to {email}. Enter the 6-digit code — or click the link in the email." },
  "dn.da_gui_sms": { nhom: DN, nhan: "Thông báo đã gửi SMS ({sdt})", mac_dinh: "Đã gửi SMS tới {sdt}. Nhập mã 6 số.", en: "We sent a text to {sdt}. Enter the 6-digit code." },
  "dn.ma_aria": { nhom: DN, nhan: "Aria ô mã", mac_dinh: "Mã xác nhận", en: "Verification code" },
  "dn.dang_kiem": { nhom: DN, nhan: "Nút đang kiểm", mac_dinh: "Đang kiểm…", en: "Verifying…" },
  "dn.xac_nhan": { nhom: DN, nhan: "Nút xác nhận", mac_dinh: "Xác nhận", en: "Verify" },
  "dn.gui_lai_email": { nhom: DN, nhan: "Nút gửi lại email", mac_dinh: "Gửi lại / đổi email", en: "Resend / change email" },
  "dn.gui_lai_sdt": { nhom: DN, nhan: "Nút gửi lại số", mac_dinh: "Gửi lại / đổi số", en: "Resend / change number" },
  "dn.loi_email": { nhom: DN, nhan: "Lỗi email", mac_dinh: "Email chưa đúng.", en: "Please enter a valid email address." },
  "dn.loi_zalo_email": { nhom: DN, nhan: "Lỗi email Zalo", mac_dinh: "Tài khoản này đăng nhập bằng nút Zalo.", en: "This account uses Zalo sign-in." },
  "dn.loi_sdt": { nhom: DN, nhan: "Lỗi SĐT", mac_dinh: "Số điện thoại chưa đúng (vd 0912 345 678).", en: "Please enter a valid phone number." },
  "dn.loi_gui": { nhom: DN, nhan: "Lỗi gửi mã", mac_dinh: "Chưa gửi được mã.", en: "Could not send the code. Please try again." },
  "dn.loi_ma": { nhom: DN, nhan: "Lỗi mã sai", mac_dinh: "Mã chưa đúng hoặc đã hết hạn.", en: "That code is invalid or has expired." },
  "dn.cam_ket": { nhom: DN, nhan: "Cam kết đáy trang", mac_dinh: "Đăng nhập chưa lưu gì. Hồ sơ chỉ được lưu vào tài khoản khi bạn bấm “Lưu vào tài khoản” và đồng ý.", en: "Signing in stores nothing on its own. Your profile is only saved to your account when you click “Save to account” and confirm." },
  "dn.chinh_sach": { nhom: DN, nhan: "Link chính sách", mac_dinh: "Chính sách quyền riêng tư", en: "Privacy policy" },
  "dn.dieu_khoan": { nhom: DN, nhan: "Link điều khoản", mac_dinh: "Điều khoản sử dụng", en: "Terms of use" },

  // ---------------------------------------------------------------- Tài khoản
  "tk.tieu_de_trang": { nhom: TK, nhan: "Meta title", mac_dinh: "Tài khoản", en: "Account" },
  "tk.eyebrow": { nhom: TK, nhan: "Nhãn nhỏ", mac_dinh: "Tài khoản", en: "Account" },
  "tk.h1": { nhom: TK, nhan: "H1", mac_dinh: "Hồ sơ & quyền riêng tư", en: "Profile & privacy" },
  "tk.tren_may": { nhom: TK, nhan: "Mục trên máy", mac_dinh: "Trên máy này", en: "On this device" },
  "tk.ho_so_dang_dung": { nhom: TK, nhan: "Đã có hồ sơ", mac_dinh: "Hồ sơ đang dùng", en: "Active profile" },
  "tk.chua_co_ho_so": { nhom: TK, nhan: "Chưa có hồ sơ", mac_dinh: "Chưa có hồ sơ", en: "No profile yet" },
  "tk.tao_ho_so_mo": { nhom: TK, nhan: "Gợi ý tạo hồ sơ", mac_dinh: "Tạo hồ sơ để xem con số và dùng mọi mảng.", en: "Create a profile to see your numbers and use every tool." },
  "tk.sua": { nhom: TK, nhan: "Nút sửa", mac_dinh: "Sửa", en: "Edit" },
  "tk.xoa_khoi_may": { nhom: TK, nhan: "Nút xoá khỏi máy", mac_dinh: "Xoá khỏi máy", en: "Remove from device" },
  "tk.tao_ho_so": { nhom: TK, nhan: "Nút tạo hồ sơ", mac_dinh: "Tạo hồ sơ", en: "Create profile" },
  "tk.khong_ro_gio": { nhom: TK, nhan: "Không rõ giờ", mac_dinh: "không rõ giờ", en: "birth time unknown" },
  "tk.tai_khoan": { nhom: TK, nhan: "Mục tài khoản", mac_dinh: "Tài khoản", en: "Account" },
  "tk.moi_thiet_bi": { nhom: TK, nhan: "Tiêu đề tài khoản", mac_dinh: "Dùng trên mọi thiết bị", en: "Use across devices" },
  "tk.chua_bat": { nhom: TK, nhan: "Chưa bật tài khoản", mac_dinh: "Tài khoản đang được chuẩn bị. Hồ sơ vẫn an toàn trên máy này.", en: "Accounts are being set up. Your profile stays safely on this device." },
  "tk.moi_dang_nhap": { nhom: TK, nhan: "Lời mời đăng nhập", mac_dinh: "Đăng nhập bằng Google, Zalo hoặc Facebook để giữ hồ sơ khi đổi máy.", en: "Sign in with Google or email to keep your profile when switching devices." },
  "tk.dang_nhap": { nhom: TK, nhan: "Nút đăng nhập", mac_dinh: "Đăng nhập", en: "Sign in" },
  "tk.dang_dang_nhap": { nhom: TK, nhan: "Nhãn đang đăng nhập", mac_dinh: "Đang đăng nhập:", en: "Signed in as:" },
  "tk.tk_zalo": { nhom: TK, nhan: "Tài khoản Zalo", mac_dinh: "tài khoản Zalo", en: "Zalo account" },
  "tk.da_luu_tk": { nhom: TK, nhan: "Đã lưu trong tài khoản", mac_dinh: "Hồ sơ đã được lưu trong tài khoản.", en: "Your profile is saved in your account." },
  "tk.tk_dang_luu": { nhom: TK, nhan: "Tài khoản đang lưu", mac_dinh: "Tài khoản đang lưu:", en: "Saved in your account:" },
  "tk.cap_nhat_tk": { nhom: TK, nhan: "Nút cập nhật tài khoản", mac_dinh: "Cập nhật tài khoản theo máy này", en: "Update account from this device" },
  "tk.da_cap_nhat_tk": { nhom: TK, nhan: "Báo đã cập nhật tài khoản", mac_dinh: "Đã cập nhật tài khoản theo máy này.", en: "Account updated from this device." },
  "tk.dung_ban_tk": { nhom: TK, nhan: "Nút dùng bản tài khoản", mac_dinh: "Dùng bản trong tài khoản", en: "Use account version" },
  "tk.da_tai_ve_may": { nhom: TK, nhan: "Báo đã tải hồ sơ về máy", mac_dinh: "Đã tải hồ sơ từ tài khoản về máy này.", en: "Loaded your profile from your account onto this device." },
  "tk.dong_y_1": { nhom: TK, nhan: "Đồng ý lưu (vế 1)", mac_dinh: "Tôi đồng ý lưu ", en: "I agree to store my " },
  "tk.dong_y_bold": { nhom: TK, nhan: "Đồng ý lưu (in đậm)", mac_dinh: "họ tên, ngày giờ sinh, giới tính, nơi sinh", en: "name, birth date, birth time, sex, and birthplace" },
  "tk.dong_y_2": { nhom: TK, nhan: "Đồng ý lưu (vế 2)", mac_dinh: " (kèm múi giờ nếu sinh ở nước ngoài) vào tài khoản để dùng trên máy khác. Tôi có thể xoá bất cứ lúc nào. Nội dung bài đọc và câu hỏi không được lưu. ", en: " (including time zone if born abroad) in my account so I can use it on other devices. I can delete it at any time. Readings and questions are not stored automatically. " },
  "tk.luu_vao_tk": { nhom: TK, nhan: "Nút lưu vào tài khoản", mac_dinh: "Lưu vào tài khoản", en: "Save to account" },
  "tk.da_luu_vao_tk": { nhom: TK, nhan: "Báo đã lưu vào tài khoản", mac_dinh: "Đã lưu hồ sơ vào tài khoản.", en: "Profile saved to your account." },
  "tk.dang_xuat": { nhom: TK, nhan: "Nút đăng xuất", mac_dinh: "Đăng xuất", en: "Sign out" },
  "tk.xoa_hs_tk": { nhom: TK, nhan: "Nút xoá hồ sơ khỏi TK", mac_dinh: "Xoá hồ sơ khỏi tài khoản", en: "Delete profile from account" },
  "tk.xoa_tk": { nhom: TK, nhan: "Nút xoá tài khoản", mac_dinh: "Xoá tài khoản", en: "Delete account" },
  "tk.hoi_vien_nho": { nhom: TK, nhan: "Mục hội viên", mac_dinh: "Hội viên", en: "Membership" },
  "tk.hoi_vien_lon": { nhom: TK, nhan: "Tiêu đề hội viên", mac_dinh: "Hội viên năm", en: "Annual membership" },
  "tk.sao_nho": { nhom: TK, nhan: "Mục Sao", mac_dinh: "Sao", en: "Stars" },
  "tk.sao_lon": { nhom: TK, nhan: "Tiêu đề Sao", mac_dinh: "Mời bạn, cùng nhận Sao", en: "Stars balance & referrals" },
  "tk.dl_nho": { nhom: TK, nhan: "Mục dữ liệu", mac_dinh: "Dữ liệu của tôi", en: "My data" },
  "tk.dl_lon": { nhom: TK, nhan: "Tiêu đề dữ liệu", mac_dinh: "Những gì bạn đã đồng ý — rút lại bất cứ lúc nào", en: "Everything you agreed to — withdraw anytime" },
  "tk.rt_nho": { nhom: TK, nhan: "Mục riêng tư", mac_dinh: "Quyền riêng tư", en: "Privacy" },
  "tk.rt_lon": { nhom: TK, nhan: "Tiêu đề riêng tư", mac_dinh: "Chúng tôi giữ gì, không giữ gì", en: "What we keep, and what we don't" },
  "tk.rt_1": { nhom: TK, nhan: "Cam kết riêng tư 1 ({cookie})", mac_dinh: "Mặc định mọi thứ nằm trên máy của bạn{cookie}. Ngày sinh chỉ gửi đi lúc tính toán (sau khi bạn bấm đồng ý ở form hồ sơ), không lưu lại.", en: "By default, everything stays on your device{cookie}. Your birth date is only sent for calculation (after you agree on the profile form) and is not stored." },
  "tk.rt_cookie": { nhom: TK, nhan: "Vế cookie", mac_dinh: " (trừ cookie thống kê)", en: " (except analytics cookies)" },
  "tk.rt_2": { nhom: TK, nhan: "Cam kết riêng tư 2", mac_dinh: "Chỉ khi bạn bấm “Lưu vào tài khoản” và đồng ý, hồ sơ mới được lưu — chỉ bạn đọc được.", en: "Your profile is stored in your account only when you click “Save to account” and confirm — visible only to you." },
  "tk.rt_3": { nhom: TK, nhan: "Cam kết riêng tư 3", mac_dinh: "Không lưu nội dung bài đọc hay câu hỏi gắn với bạn. Nhật ký cải thiện hệ thống là ẩn danh, đã lọc năm/ngày/số điện thoại.", en: "Readings and questions are not tied to your identity unless you choose to save them. Quality logs are anonymized with dates and phone numbers stripped." },
  "tk.rt_4": { nhom: TK, nhan: "Cam kết riêng tư 4", mac_dinh: "Link chia sẻ chỉ mang tên hiển thị và các con số — không có ngày sinh. Link mời có thêm mã mời ngẫu nhiên (không lộ tài khoản) để cộng Sao.", en: "Share links carry only your display name and calculated labels — never your birth date. Referral links add a random code (without exposing your account) to credit Stars." },
  "tk.rt_5": { nhom: TK, nhan: "Cam kết riêng tư 5", mac_dinh: "Xoá hồ sơ hay xoá tài khoản có hiệu lực ngay, không giữ bản sao.", en: "Deleting your profile or account takes effect immediately, with no copies kept." },
  "tk.sua_td": { nhom: TK, nhan: "Tiêu đề sheet sửa", mac_dinh: "Sửa hồ sơ", en: "Edit profile" },
  "tk.sua_mo": { nhom: TK, nhan: "Mô tả sheet sửa", mac_dinh: "Thay đổi lưu trên máy; nếu đã đăng nhập, bạn có thể cập nhật tài khoản sau.", en: "Changes save on this device. If signed in, you can sync them to your account afterward." },
  "tk.luu_hs": { nhom: TK, nhan: "Nút lưu hồ sơ", mac_dinh: "Lưu hồ sơ", en: "Save profile" },
  "tk.xoa_tk_td": { nhom: TK, nhan: "Sheet xoá tài khoản", mac_dinh: "Xoá hẳn tài khoản?", en: "Delete your account permanently?" },
  "tk.xoa_hs_td": { nhom: TK, nhan: "Sheet xoá hồ sơ", mac_dinh: "Xoá hồ sơ?", en: "Delete profile?" },
  "tk.xoa_may_mo": { nhom: TK, nhan: "Mô tả xoá máy", mac_dinh: "Hồ sơ trên máy này sẽ bị xoá. Tài khoản (nếu có) không bị ảnh hưởng.", en: "This removes the profile from this device. Your account (if any) is not affected." },
  "tk.xoa_tk_hs_mo": { nhom: TK, nhan: "Mô tả xoá hồ sơ TK", mac_dinh: "Hồ sơ trong tài khoản sẽ bị xoá ngay. Hồ sơ trên máy này vẫn giữ.", en: "Your profile will be deleted from your account right away. The copy on this device stays." },
  "tk.xoa_tk_mo": { nhom: TK, nhan: "Mô tả xoá tài khoản", mac_dinh: "Tài khoản và hồ sơ trong đó bị xoá vĩnh viễn, không khôi phục được.", en: "Your account and all data stored in it will be permanently deleted and cannot be recovered." },
  "tk.huy": { nhom: TK, nhan: "Nút huỷ", mac_dinh: "Huỷ", en: "Cancel" },
  "tk.xoa": { nhom: TK, nhan: "Nút xoá", mac_dinh: "Xoá", en: "Delete" },
  "tk.da_xoa_may": { nhom: TK, nhan: "Báo xoá máy", mac_dinh: "Đã xoá hồ sơ khỏi máy này.", en: "Profile removed from this device." },
  "tk.da_xoa_hs_tk": { nhom: TK, nhan: "Báo xoá hồ sơ TK", mac_dinh: "Đã xoá hồ sơ khỏi tài khoản.", en: "Profile deleted from your account." },
  "tk.da_xoa_tk": { nhom: TK, nhan: "Báo xoá tài khoản", mac_dinh: "Đã xoá tài khoản.", en: "Account deleted." },

  // ---------------------------------------------------------------- Dữ liệu của tôi
  "dl.mo_dau": { nhom: DL, nhan: "Dòng mở đầu", mac_dinh: "Mỗi đồng ý bạn đã cho đều rút lại được ngay tại đây. Rút đồng ý không ảnh hưởng việc đã xử lý trước đó.", en: "You can withdraw any consent here right away. Withdrawing does not affect anything processed beforehand." },
  "dl.tren_may": { nhom: DL, nhan: "Mục trên máy", mac_dinh: "Trên máy này", en: "On this device" },
  "dl.trong_tk": { nhom: DL, nhan: "Mục trong tài khoản", mac_dinh: "Trong tài khoản", en: "In your account" },
  "dl.khong_co": { nhom: DL, nhan: "Trạng thái không có", mac_dinh: "Không có.", en: "None." },
  "dl.dong_y_ten": { nhom: DL, nhan: "Dòng đồng ý gửi ngày sinh", mac_dinh: "Đồng ý gửi ngày giờ sinh đi tính (không lưu khi chưa đăng nhập)", en: "Consent to send birth details for calculation (not stored when signed out)" },
  "dl.da_dong_y_ngay": { nhom: DL, nhan: "Đã đồng ý ({ngay})", mac_dinh: "Đã đồng ý ngày {ngay}", en: "Agreed on {ngay}" },
  "dl.chua_dong_y": { nhom: DL, nhan: "Chưa đồng ý", mac_dinh: "Chưa đồng ý — form hồ sơ sẽ hỏi khi bạn bấm xem.", en: "Not agreed yet — the profile form will ask when you continue." },
  "dl.thu_hoi": { nhom: DL, nhan: "Nút thu hồi", mac_dinh: "Thu hồi", en: "Withdraw" },
  "dl.rut_thoa_thuan": { nhom: DL, nhan: "Nút rút thoả thuận", mac_dinh: "Rút thoả thuận", en: "Withdraw consent" },
  "dl.hs_ten": { nhom: DL, nhan: "Dòng hồ sơ", mac_dinh: "Hồ sơ (họ tên, ngày giờ sinh)", en: "Profile (name, birth date and time)" },
  "dl.hs_dang_luu": { nhom: DL, nhan: "Hồ sơ đang lưu", mac_dinh: "Đang lưu trên máy — sửa / xoá ở mục ", en: "Saved on this device — edit or remove under " },
  "dl.hc_ten": { nhom: DL, nhan: "Dòng hoàn cảnh", mac_dinh: "Hoàn cảnh bạn tự khai (tình trạng hôn nhân, con cái, công việc hiện tại)", en: "Personal context (relationship status, children, current work)" },
  "dl.hc_dang_luu": { nhom: DL, nhan: "Hoàn cảnh đang lưu", mac_dinh: "Đang lưu trên máy này — chỉ dùng để chọn lời ở luận giải toàn bộ, không đồng bộ tài khoản.", en: "Saved on this device only — used to tailor advice in full readings, never synced to your account." },
  "dl.hc_xoa": { nhom: DL, nhan: "Nút xoá hoàn cảnh", mac_dinh: "Xoá hoàn cảnh đã khai", en: "Clear personal context" },
  "dl.hc_da_xoa": { nhom: DL, nhan: "Báo xoá hoàn cảnh", mac_dinh: "Đã xoá hoàn cảnh đã khai trên máy này.", en: "Cleared personal context on this device." },
  "dl.nha_ten": { nhom: DL, nhan: "Dòng hồ sơ nhà", mac_dinh: "Hồ sơ nhà (hướng, năm xây, người cùng ở, bố cục)", en: "Home profile (facing direction, build year, residents, floor plan)" },
  "dl.nha_so": { nhom: DL, nhan: "Số nhà ({so})", mac_dinh: "{so} căn trên máy này.", en: "{so} home(s) on this device." },
  "dl.nha_xoa": { nhom: DL, nhan: "Nút xoá nhà máy", mac_dinh: "Xoá hồ sơ nhà trên máy", en: "Delete home profile" },
  "dl.nha_da_xoa": { nhom: DL, nhan: "Báo xoá nhà máy", mac_dinh: "Đã xoá hồ sơ nhà trên máy này.", en: "Deleted home profile from this device." },
  "dl.mb_ten": { nhom: DL, nhan: "Dòng mặt bằng", mac_dinh: "Hồ sơ cửa hàng (loại hình, hướng mặt tiền, năm xây) ở tab Mặt bằng và Khai trương", en: "Storefront profile (business type, entrance direction, build year)" },
  "dl.mb_dang_luu": { nhom: DL, nhan: "Mặt bằng đang lưu", mac_dinh: "Đang lưu trên máy này — không gửi lên tài khoản.", en: "Saved on this device only — never uploaded to your account." },
  "dl.mb_xoa": { nhom: DL, nhan: "Nút xoá mặt bằng", mac_dinh: "Xoá hồ sơ cửa hàng", en: "Delete storefront profile" },
  "dl.mb_da_xoa": { nhom: DL, nhan: "Báo xoá mặt bằng", mac_dinh: "Đã xoá hồ sơ cửa hàng trên máy này.", en: "Deleted storefront profile from this device." },
  "dl.ld_ten": { nhom: DL, nhan: "Dòng loan đầu", mac_dinh: "Sáu điều đã xem tận nơi, riêng từng mặt bằng (Cẩm nang kinh doanh)", en: "On-site surroundings checklist per storefront (Business advisor)" },
  "dl.ld_so": { nhom: DL, nhan: "Số mặt bằng ({so})", mac_dinh: "{so} mặt bằng trên máy này.", en: "{so} location(s) on this device." },
  "dl.ld_xoa": { nhom: DL, nhan: "Nút xoá loan đầu", mac_dinh: "Xoá danh sách đã xem", en: "Clear checklist" },
  "dl.ld_da_xoa": { nhom: DL, nhan: "Báo xoá loan đầu", mac_dinh: "Đã xoá danh sách đã xem tận nơi trên máy này.", en: "Cleared on-site checklists on this device." },
  "dl.nt_ten": { nhom: DL, nhan: "Dòng người thân", mac_dinh: "Lá số người thân (tên gọi, quan hệ, ngày giờ sinh, giới tính, nơi sinh)", en: "Saved family charts (name, relationship, birth details)" },
  "dl.nt_so": { nhom: DL, nhan: "Số người thân ({so})", mac_dinh: "{so} người trên máy này — không gửi lên tài khoản.", en: "{so} person(s) on this device — never synced to your account." },
  "dl.nt_xoa": { nhom: DL, nhan: "Nút xoá người thân", mac_dinh: "Xoá người thân trên máy", en: "Delete family charts" },
  "dl.nt_da_xoa": { nhom: DL, nhan: "Báo xoá người thân", mac_dinh: "Đã xoá lá số người thân trên máy này.", en: "Deleted saved family charts from this device." },
  "dl.nhac_ten": { nhom: DL, nhan: "Dòng mốc nhắc", mac_dinh: "Mốc nhắc (hiện ở Hôm nay)", en: "Saved reminders (shown on Today)" },
  "dl.nhac_so": { nhom: DL, nhan: "Số mốc nhắc ({so})", mac_dinh: "{so} mốc trên máy này.", en: "{so} reminder(s) on this device." },
  "dl.nhac_xoa": { nhom: DL, nhan: "Nút xoá mốc nhắc", mac_dinh: "Xoá mốc nhắc trên máy", en: "Clear reminders" },
  "dl.nhac_da_xoa": { nhom: DL, nhan: "Báo xoá mốc nhắc", mac_dinh: "Đã xoá mốc nhắc trên máy này.", en: "Cleared reminders on this device." },
  "dl.cookie_ten": { nhom: DL, nhan: "Dòng cookie", mac_dinh: "Cookie thống kê truy cập (Google Analytics)", en: "Analytics cookies (Google Analytics)" },
  "dl.cookie_tat": { nhom: DL, nhan: "Nút tắt cookie", mac_dinh: "Tắt", en: "Turn off" },
  "dl.cookie_bat": { nhom: DL, nhan: "Nút bật cookie", mac_dinh: "Bật", en: "Turn on" },
  "dl.cookie_tuy_chon": { nhom: DL, nhan: "Nút tuỳ chọn cookie", mac_dinh: "Tuỳ chọn cookie", en: "Cookie settings" },
  "dl.cookie_da_bat": { nhom: DL, nhan: "Cookie đang bật", mac_dinh: "Đang bật.", en: "Enabled." },
  "dl.cookie_da_tat": { nhom: DL, nhan: "Cookie đang tắt", mac_dinh: "Đang tắt.", en: "Disabled." },
  "dl.cookie_chua_chon": { nhom: DL, nhan: "Cookie chưa chọn", mac_dinh: "Chưa chọn (đang tắt).", en: "Not set (currently off)." },
  "dl.tk_hs_ten": { nhom: DL, nhan: "Hồ sơ trong TK", mac_dinh: "Hồ sơ đã lưu vào tài khoản", en: "Profile saved in account" },
  "dl.tk_hs_tt": { nhom: DL, nhan: "Trạng thái hồ sơ TK", mac_dinh: "Xem / xoá ở mục ", en: "View or delete under " },
  "dl.tk_hs_sau": { nhom: DL, nhan: "Vế sau hồ sơ TK", mac_dinh: " phía trên (có hiệu lực ngay).", en: " above (takes effect immediately)." },
  "dl.tk_nha_ten": { nhom: DL, nhan: "Nhà trong TK", mac_dinh: "Nhà đã lưu vào tài khoản", en: "Home saved in account" },
  "dl.tk_dang_luu": { nhom: DL, nhan: "Đang lưu", mac_dinh: "Đang lưu.", en: "Saved." },
  "dl.tk_nha_xoa": { nhom: DL, nhan: "Nút xoá nhà TK", mac_dinh: "Xoá nhà trong tài khoản", en: "Delete saved home" },
  "dl.tk_nha_da_xoa": { nhom: DL, nhan: "Báo xoá nhà TK", mac_dinh: "Đã xoá nhà trong tài khoản.", en: "Deleted home from your account." },
  "dl.tk_nhac_ten": { nhom: DL, nhan: "Mốc nhắc TK", mac_dinh: "Mốc nhắc trong tài khoản (để gửi thông báo đúng ngày)", en: "Reminders in account (for push notifications on that day)" },
  "dl.tk_nhac_so": { nhom: DL, nhan: "Số mốc nhắc TK ({so})", mac_dinh: "{so} mốc.", en: "{so} reminder(s)." },
  "dl.tk_nhac_xoa": { nhom: DL, nhan: "Nút xoá mốc nhắc TK", mac_dinh: "Xoá mốc nhắc trong tài khoản", en: "Delete saved reminders" },
  "dl.tk_nhac_da_xoa": { nhom: DL, nhan: "Báo xoá mốc nhắc TK", mac_dinh: "Đã xoá mốc nhắc trong tài khoản.", en: "Deleted reminders from your account." },
  "dl.tk_push_ten": { nhom: DL, nhan: "Push trong TK", mac_dinh: "Nhắc trên điện thoại (thông báo đẩy) và các ô nhận thêm", en: "Phone reminders (Web Push) and alert preferences" },
  "dl.tk_push_tt": { nhom: DL, nhan: "Trạng thái push TK", mac_dinh: "Bật / tắt ở mục ", en: "Manage under " },
  "dl.tk_push_sau": { nhom: DL, nhan: "Vế sau push TK", mac_dinh: " phía trên; tắt là máy chủ xoá đăng ký thiết bị này.", en: " above; turning it off removes this device from our server." },
  "dl.tk_ku_ten": { nhom: DL, nhan: "Ký ức trong TK", mac_dinh: "Điều bạn bấm “Ghi nhớ” (câu băn khoăn)", en: "Saved notes (“Remember this” questions)" },
  "dl.tk_ku_so": { nhom: DL, nhan: "Số ký ức ({so})", mac_dinh: "{so} mục gần nhất.", en: "{so} recent item(s)." },
  "dl.tk_ku_xoa": { nhom: DL, nhan: "Nút xoá ký ức", mac_dinh: "Xoá ký ức", en: "Clear notes" },
  "dl.tk_ku_da_xoa": { nhom: DL, nhan: "Báo xoá ký ức", mac_dinh: "Đã xoá các điều đã ghi nhớ.", en: "Cleared saved notes." },
  "dl.tk_bai_ten": { nhom: DL, nhan: "Bài đã lưu", mac_dinh: "Bài luận đã lưu và tuỳ chọn “Tự lưu”", en: "Saved readings and auto-save preference" },
  "dl.tk_bai_tt": { nhom: DL, nhan: "Trạng thái bài lưu", mac_dinh: "Xem, xoá từng bài hoặc tắt tự lưu ở ", en: "View or delete individual readings under " },
  "dl.tk_bai_link": { nhom: DL, nhan: "Link bài đã lưu", mac_dinh: "Bài đã lưu", en: "Saved readings" },
  "dl.ban_sao": { nhom: DL, nhan: "Nút yêu cầu bản sao", mac_dinh: "Yêu cầu bản sao dữ liệu qua email", en: "Request a copy of my data by email" },
  "dl.ban_sao_chu_de": { nhom: DL, nhan: "Chủ đề email bản sao", mac_dinh: "Yêu cầu bản sao dữ liệu cá nhân", en: "Personal data copy request" },
  "dl.ban_sao_noi_dung": { nhom: DL, nhan: "Nội dung email bản sao", mac_dinh: "Tôi muốn nhận bản sao dữ liệu cá nhân gắn với tài khoản của tôi (email hoặc số điện thoại đăng nhập: …).", en: "I would like a copy of the personal data associated with my account (sign-in email: …)." },
  "dl.ban_sao_lien_he": { nhom: DL, nhan: "Ghi chú không có email", mac_dinh: "Yêu cầu bản sao dữ liệu: liên hệ qua email ở chân trang.", en: "To request a copy of your data, contact the email address in the footer." },
  "dl.cach_dong_y": { nhom: DL, nhan: "Link chính sách đồng ý", mac_dinh: "Cách bạn đồng ý và rút lại", en: "How consent and withdrawal work" },
  "dl.hoi_thu_hoi_td": { nhom: DL, nhan: "Sheet thu hồi", mac_dinh: "Thu hồi đồng ý?", en: "Withdraw consent?" },
  "dl.hoi_thu_hoi_mo": { nhom: DL, nhan: "Mô tả thu hồi", mac_dinh: "Bản đồng ý và hồ sơ trên máy này sẽ bị xoá. Tài khoản (nếu có) không bị ảnh hưởng; lần sau bấm xem, form sẽ hỏi lại.", en: "Your consent record and local profile on this device will be deleted. Your account (if any) is not affected; the form will ask again next time." },
  "dl.da_thu_hoi": { nhom: DL, nhan: "Báo đã thu hồi", mac_dinh: "Đã thu hồi đồng ý và xoá hồ sơ trên máy này.", en: "Withdrew consent and removed the profile from this device." },

  // ---------------------------------------------------------------- Ví Sao & Hội viên
  "vs.chua_bat": { nhom: VS, nhan: "Chưa bật ví", mac_dinh: "Sao sẽ có khi hệ thống bật ví (đang chuẩn bị).", en: "Stars will appear once the wallet is enabled." },
  "vs.sao_cua_ban": { nhom: VS, nhan: "Nhãn số dư", mac_dinh: "Sao của bạn", en: "Your Stars" },
  "vs.nap_sao": { nhom: VS, nhan: "Nút nạp Sao", mac_dinh: "Nạp Sao", en: "Buy Stars" },
  "vs.thanh_toan_vi": { nhom: VS, nhan: "Ghi chú thanh toán bản Việt", mac_dinh: "Thanh toán nạp Sao hiện chỉ mở trên bản tiếng Việt.", en: "Stars billing is currently available in the Vietnamese edition" },
  "vs.mo_ban_vi": { nhom: VS, nhan: "Link bản Việt", mac_dinh: "Mở bản tiếng Việt", en: "Vietnamese edition" },
  "vs.sao_mua": { nhom: VS, nhan: "Sao đã mua", mac_dinh: "Sao đã mua", en: "Purchased Stars" },
  "vs.khong_het_han": { nhom: VS, nhan: "Mô tả Sao mua", mac_dinh: "Không bao giờ hết hạn.", en: "Never expire." },
  "vs.sao_tang": { nhom: VS, nhan: "Sao tặng", mac_dinh: "Sao tặng", en: "Bonus Stars" },
  "vs.han_365": { nhom: VS, nhan: "Mô tả Sao tặng", mac_dinh: "Hạn 365 ngày kể từ ngày nhận.", en: "Valid for 365 days from issue." },
  "vs.tru_truoc": { nhom: VS, nhan: "Thứ tự trừ", mac_dinh: "Khi dùng, Sao tặng được trừ trước — Sao bạn đã mua để dành tới sau cùng.", en: "Bonus Stars are always used first, keeping your purchased Stars for last." },
  "vs.moi_ban_bang": { nhom: VS, nhan: "Mời bạn ({so})", mac_dinh: "Mời bạn — cả hai cùng nhận {so} Sao", en: "Invite a friend — you both get {so} Stars" },
  "vs.moi_ban_khac": { nhom: VS, nhan: "Mời bạn ({a}, {b})", mac_dinh: "Mời bạn — bạn nhận {a} Sao, bạn bè nhận {b} Sao", en: "Invite a friend — you get {a} Stars, they get {b} Stars" },
  "vs.dieu_kien_moi": { nhom: VS, nhan: "Điều kiện mời ({tran})", mac_dinh: "Bạn bè mở link của bạn, đăng nhập và lưu hồ sơ vào tài khoản là cả hai được cộng — tài khoản mới hay cũ đều được, miễn là bạn ấy chưa từng nhận lời mời của ai. Tối đa {tran} lượt thưởng mỗi 30 ngày.", en: "When a friend opens your link, signs in, and saves a profile to their account, both of you receive Stars — works for new or existing accounts that haven't used an invite before. Up to {tran} rewards per 30 days." },
  "vs.link_moi_aria": { nhom: VS, nhan: "Aria ô link mời", mac_dinh: "Link mời cá nhân", en: "Personal invite link" },
  "vs.chep_link_aria": { nhom: VS, nhan: "Aria nút chép", mac_dinh: "Sao chép link mời", en: "Copy invite link" },
  "vs.lich_su": { nhom: VS, nhan: "Tiêu đề lịch sử", mac_dinh: "Lịch sử Sao", en: "Stars history" },
  "vs.ghi_chu_cuoi": { nhom: VS, nhan: "Ghi chú cuối ví", mac_dinh: "Sao dùng để mở các luận giải chuyên sâu. Sao không đổi ra tiền và không chuyển cho người khác. Sao mua không hết hạn; Sao tặng (chào mừng, mời bạn, hoa hồng, nhiệm vụ…) có hạn 365 ngày.", en: "Stars unlock in-depth readings. Stars have no cash value and cannot be transferred. Purchased Stars never expire; bonus Stars (welcome, referrals, quests) expire after 365 days." },
  "hv.con_ngay": { nhom: VS, nhan: "Còn ngày ({so})", mac_dinh: "còn {so} ngày", en: "{so} days left" },
  "hv.sao_thang": { nhom: VS, nhan: "Sao tặng tháng này", mac_dinh: "Sao tặng tháng này", en: "Monthly bonus Stars" },
  "hv.vua_cong": { nhom: VS, nhan: "Vừa cộng ({so})", mac_dinh: "Vừa cộng {so} Sao.", en: "Just added {so} Stars." },
  "hv.da_cong": { nhom: VS, nhan: "Đã cộng vào ví", mac_dinh: "Đã cộng vào ví.", en: "Added to your wallet." },
  "hv.chua_cap": { nhom: VS, nhan: "Chưa cấp", mac_dinh: "Chưa cấp.", en: "Pending." },
  "hv.het_han_thang": { nhom: VS, nhan: "Hết hạn cuối tháng", mac_dinh: " Hết hạn cuối tháng, không cộng dồn.", en: " Expires at month end, does not roll over." },
  "hv.cau_hoi_con": { nhom: VS, nhan: "Câu hỏi chuyên gia còn", mac_dinh: "Câu hỏi chuyên gia còn", en: "Expert questions left" },
  "hv.tren_nam": { nhom: VS, nhan: "Trên số câu ({so})", mac_dinh: "Trên {so} câu mỗi năm hội viên", en: "Out of {so} per membership year" },
  "hv.mo_tat_ca": { nhom: VS, nhan: "Mô tả hội viên", mac_dinh: "Mọi chương Luận giải toàn bộ (Tử vi · Bát tự · Bản đồ con số) đang mở cho bạn, không trừ Sao. Mua một lần, không tự gia hạn.", en: "All full reading chapters (Zi Wei Dou Shu · BaZi · Numerology Map) are unlocked for you with no Stars deducted. One-time purchase, no auto-renewal." },
  "hv.thanh_toan_vi": { nhom: VS, nhan: "Thông báo thanh toán hội viên", mac_dinh: "Gia hạn và nâng hạng hội viên hiện chỉ mở trên bản tiếng Việt.", en: "Membership billing and renewal are currently available in the Vietnamese edition" },

  // ---------------------------------------------------------------- Bản thân & Bài đã lưu
  "bt.meta_td": { nhom: BT, nhan: "Meta title Bản thân", mac_dinh: "Hồ sơ bản thân", en: "My page" },
  "bt.meta_mo": { nhom: BT, nhan: "Meta desc Bản thân", mac_dinh: "Trang của bạn: bốn con số chủ đạo, nhịp ngày – tháng – năm cá nhân, bản đồ con số và lối tắt sang hợp đôi, huyền học.", en: "Your personal dashboard: core numerology numbers, daily, monthly, and yearly cycles, plus quick links to compatibility, BaZi, Zi Wei, and feng shui." },
  "bt.bat_dau_nho": { nhom: BT, nhan: "Eyebrow chưa có hồ sơ", mac_dinh: "Hồ sơ bản thân", en: "My profile" },
  "bt.bat_dau_lon": { nhom: BT, nhan: "Tiêu đề chưa có hồ sơ", mac_dinh: "Bắt đầu bằng tên và ngày sinh", en: "Start with your name and birth date" },
  "bt.bat_dau_mo": { nhom: BT, nhan: "Mô tả chưa có hồ sơ", mac_dinh: "Nhập một lần — dùng cho thần số, hợp đôi và cả bốn mảng huyền học.", en: "Enter once — shared across numerology, compatibility, and all metaphysics tools." },
  "bt.eyebrow": { nhom: BT, nhan: "Eyebrow", mac_dinh: "Bản thân", en: "My page" },
  "bt.chao": { nhom: BT, nhan: "Lời chào ({ten})", mac_dinh: "Chào {ten}", en: "Hi, {ten}" },
  "bt.mo_dau": { nhom: BT, nhan: "Mô tả đầu trang", mac_dinh: "Nhịp của bạn hôm nay, tháng này và năm nay — mỗi lần quay lại có điều mới để đặt trọng tâm.", en: "Your rhythm for today, this month, and this year — something grounded to focus on each time you visit." },
  "bt.bai_doc": { nhom: BT, nhan: "Thẻ bài đọc đầy đủ", mac_dinh: "Bài đọc đầy đủ", en: "Full numerology reading" },
  "bt.bai_doc_mo": { nhom: BT, nhan: "Mô tả bài đọc đầy đủ", mac_dinh: "Ý nghĩa và kiểm chứng từng số, chân dung bốn mặt, dải đời, biểu đồ ngày sinh, hỏi đáp", en: "Core numbers, four-sided portrait, life pinnacles, birth chart grid, and Q&A" },
  "bt.hop_doi": { nhom: BT, nhan: "Ô hợp đôi", mac_dinh: "Xem hợp đôi", en: "Compatibility" },
  "bt.hop_doi_mo": { nhom: BT, nhan: "Mô tả hợp đôi", mac_dinh: "Bạn và người ấy hợp nhau ở đâu", en: "Where two profiles align and differ" },
  "bt.hom_nay": { nhom: BT, nhan: "Ô hôm nay", mac_dinh: "Hôm nay của bạn", en: "Your today" },
  "bt.hom_nay_mo": { nhom: BT, nhan: "Mô tả hôm nay", mac_dinh: "Thẻ ngày và ba lá của riêng bạn", en: "Your daily card and three daily draws" },
  "bt.thoi_gian_toi": { nhom: BT, nhan: "Ô thời gian tới", mac_dinh: "Thời gian tới", en: "Your year ahead" },
  "bt.thoi_gian_toi_mo": { nhom: BT, nhan: "Mô tả thời gian tới", mac_dinh: "Ba tháng tới và cả năm của riêng bạn", en: "The next three months and the full year" },
  "bt.sua_ho_so": { nhom: BT, nhan: "Ô sửa hồ sơ", mac_dinh: "Sửa hồ sơ", en: "Edit profile" },
  "bt.sua_ho_so_mo": { nhom: BT, nhan: "Mô tả sửa hồ sơ", mac_dinh: "Tên, ngày giờ sinh, nơi sinh", en: "Name, birth date, time, and place" },
  "bt.nhip_nho": { nhom: BT, nhan: "Eyebrow nhịp", mac_dinh: "Nhịp hiện tại", en: "Current rhythm" },
  "bt.nhip_lon": { nhom: BT, nhan: "Tiêu đề nhịp", mac_dinh: "Giai đoạn này của bạn", en: "Where you are right now" },
  "bt.nhip_mo": { nhom: BT, nhan: "Mô tả nhịp", mac_dinh: "Chủ đề của ngày, tháng và năm cá nhân — không phải dự báo sự kiện, mà là gợi ý để bạn đặt trọng tâm.", en: "Themes of your personal day, month, and year — not predictions, just prompts to set your focus." },
  "bt.hom_nay_dai": { nhom: BT, nhan: "Mô tả link Hôm nay", mac_dinh: "Ngày cá nhân, âm lịch, giờ tốt và điều bạn định làm hôm nay — mỗi ngày một thẻ mới", en: "Personal day, lunar date, favorable hours, and your focus — a fresh card every morning" },
  "bt.ky_uc_td": { nhom: BT, nhan: "Ký ức ({so})", mac_dinh: "Lần trước bạn băn khoăn {so} điều", en: "You noted {so} question(s) last time" },
  "bt.ky_uc_mo": { nhom: BT, nhan: "Mô tả ký ức", mac_dinh: "Xem lại và hỏi tiếp trong bài đọc", en: "Review them and ask follow-up questions in your reading" },
  "bt.di_tiep_aria": { nhom: BT, nhan: "Aria lối phụ", mac_dinh: "Đi tiếp", en: "Continue exploring" },
  "bt.hoi_dap": { nhom: BT, nhan: "Link hỏi đáp", mac_dinh: "Hỏi điều bạn băn khoăn", en: "Ask a question" },
  "bt.ngay_tot": { nhom: BT, nhan: "Link ngày tốt", mac_dinh: "Xem ngày tốt", en: "Auspicious dates" },
  "bt.huyen_hoc": { nhom: BT, nhan: "Link huyền học", mac_dinh: "Tất cả công cụ Huyền học", en: "All Chinese metaphysics tools" },
  "bt.bai_da_luu_link": { nhom: BT, nhan: "Link bài đã lưu", mac_dinh: "Bài luận đã lưu trong tài khoản →", en: "Saved readings in your account →" },
  "bt.sua_sheet_mo": { nhom: BT, nhan: "Mô tả sheet sửa", mac_dinh: "Thay đổi được lưu trên máy của bạn.", en: "Changes are saved on this device." },

  "bl.meta_td": { nhom: BT, nhan: "Meta title Bài đã lưu", mac_dinh: "Bài đã lưu", en: "Saved readings" },
  "bl.meta_mo": { nhom: BT, nhan: "Meta desc Bài đã lưu", mac_dinh: "Các bài luận giải bạn đã lưu vào tài khoản.", en: "Full readings and Q&A answers saved to your account." },
  "bl.giai_thich": { nhom: BT, nhan: "Dòng giải thích", mac_dinh: "Bài lưu 12 tháng, chỉ bạn xem được, xoá ngay khi bạn bấm.", en: "Saved for 12 months, visible only to you, deleted the moment you remove them." },
  "bl.ban_hoi": { nhom: BT, nhan: "Nhãn bạn hỏi", mac_dinh: "Bạn hỏi", en: "Your question" },
  "bl.loi_mo": { nhom: BT, nhan: "Lỗi không mở được", mac_dinh: "Không mở được bài này — có thể bài đã hết hạn hoặc đã xoá.", en: "Could not open this reading — it may have expired or been deleted." },
  "bl.loi_mang": { nhom: BT, nhan: "Lỗi mạng", mac_dinh: "Không mở được bài này, bạn thử lại sau.", en: "Could not load this reading. Please try again later." },
  "bl.ds_bai": { nhom: BT, nhan: "Nút danh sách", mac_dinh: "Danh sách bài", en: "All saved readings" },
  "bl.in_pdf": { nhom: BT, nhan: "Nút in", mac_dinh: "In / lưu PDF", en: "Print / save PDF" },
  "bl.xoa_bai_nay": { nhom: BT, nhan: "Nút xoá bài đang xem", mac_dinh: "Xoá bài này", en: "Delete this reading" },
  "bl.can_dang_nhap": { nhom: BT, nhan: "Cần đăng nhập", mac_dinh: "Đăng nhập để xem bài đã lưu.", en: "Sign in to view your saved readings." },
  "bl.chua_bat": { nhom: BT, nhan: "Chưa bật lưu bài", mac_dinh: "Tính năng lưu bài chưa mở trên hệ thống.", en: "Saved readings are not enabled yet." },
  "bl.loi_tai": { nhom: BT, nhan: "Lỗi tải danh sách", mac_dinh: "Chưa tải được danh sách, bạn thử lại sau.", en: "Could not load your saved readings. Please try again later." },
  "bl.trong_1": { nhom: BT, nhan: "Trống vế 1", mac_dinh: "Bạn chưa lưu bài nào. Mở ", en: "You haven't saved any readings yet. Open " },
  "bl.trong_link": { nhom: BT, nhan: "Link Tử vi", mac_dinh: "Tử vi", en: "Zi Wei Dou Shu" },
  "bl.trong_2": { nhom: BT, nhan: "Trống vế 2", mac_dinh: ", đọc phần Luận giải toàn bộ rồi bấm “Lưu vào tài khoản”.", en: ", open a full reading, and click “Save to account”." },
  "bl.luu_ngay": { nhom: BT, nhan: "Lưu ngày ({ngay})", mac_dinh: "lưu ngày {ngay}", en: "saved {ngay}" },
  "bl.xoa_aria": { nhom: BT, nhan: "Aria nút xoá ({ten})", mac_dinh: "Xoá bài {ten}", en: "Delete {ten}" },

  // ---------------------------------------------------------------- Web Push UI
  "ps.can_dn_1": { nhom: PS, nhan: "Nhắc đăng nhập vế 1", mac_dinh: "Muốn điện thoại báo đúng ngày, kể cả khi không mở trang? ", en: "Want a reminder on your phone on the exact day, even when the site is closed? " },
  "ps.can_dn_link": { nhom: PS, nhan: "Link đăng nhập", mac_dinh: "Đăng nhập để bật nhắc", en: "Sign in to enable reminders" },
  "ps.ios_td": { nhom: PS, nhan: "Tiêu đề iOS", mac_dinh: "Nhận nhắc trên iPhone/iPad", en: "Enable reminders on iPhone/iPad" },
  "ps.ios_b1_a": { nhom: PS, nhan: "iOS bước 1a", mac_dinh: "Bấm nút Chia sẻ ", en: "Tap the Share button " },
  "ps.ios_b1_b": { nhom: PS, nhan: "iOS bước 1b", mac_dinh: " trong Safari → ", en: " in Safari → " },
  "ps.ios_b1_bold": { nhom: PS, nhan: "iOS bước 1 đậm", mac_dinh: "Thêm vào màn hình chính", en: "Add to Home Screen" },
  "ps.ios_b2_a": { nhom: PS, nhan: "iOS bước 2a", mac_dinh: "Mở Hiểu Bản Thân từ biểu tượng mới trên màn hình, vào Hôm nay rồi bấm ", en: "Open Hieuban from the new icon on your home screen, go to Today, and tap " },
  "ps.ios_b2_bold": { nhom: PS, nhan: "iOS bước 2 đậm", mac_dinh: "Bật nhắc", en: "Enable reminders" },
  "ps.ios_phu": { nhom: PS, nhan: "iOS ghi chú", mac_dinh: "Cần iOS 16.4 trở lên. Hoặc dùng nút “Vào lịch” ở từng mốc.", en: "Requires iOS 16.4 or later. Or use “Add to calendar” on any saved date." },
  "ps.bi_chan": { nhom: PS, nhan: "Bị chặn", mac_dinh: "Trình duyệt đang chặn thông báo của trang này. Mở cài đặt trang (biểu tượng ổ khoá cạnh địa chỉ) → Thông báo → Cho phép, rồi tải lại trang.", en: "Notifications are blocked for this site. Open site settings (lock icon next to the address bar) → Notifications → Allow, then reload the page." },
  "ps.da_bat_ok": { nhom: PS, nhan: "Bật xong", mac_dinh: "Đã bật — vừa gửi một thông báo thử tới thiết bị này. Tích “Sáng nay của bạn” bên dưới để nhận mỗi sáng 8 giờ.", en: "Enabled — we just sent a test notification to this device. Check “Your morning prompt” below to receive a daily morning alert." },
  "ps.da_bat_loi": { nhom: PS, nhan: "Bật xong có lỗi thử ({loi})", mac_dinh: "Đã bật. {loi}", en: "Enabled. {loi}" },
  "ps.chua_bat_duoc": { nhom: PS, nhan: "Lỗi bật", mac_dinh: "Chưa bật được.", en: "Could not enable notifications." },
  "ps.da_tat": { nhom: PS, nhan: "Đã tắt", mac_dinh: "Đã tắt nhắc trên thiết bị này.", en: "Reminders turned off on this device." },
  "ps.dang_bat_tt": { nhom: PS, nhan: "Đang bật", mac_dinh: "Đang bật nhắc trên thiết bị này", en: "Reminders are on for this device" },
  "ps.tat": { nhom: PS, nhan: "Nút tắt", mac_dinh: "Tắt", en: "Turn off" },
  "ps.dang_bat_nut": { nhom: PS, nhan: "Đang bật…", mac_dinh: "Đang bật…", en: "Enabling…" },
  "ps.bat_nut": { nhom: PS, nhan: "Nút bật nhắc", mac_dinh: "Bật nhắc trên điện thoại", en: "Enable phone reminders" },
  "ps.mo_ta_bat": { nhom: PS, nhan: "Mô tả nút bật", mac_dinh: "8 giờ sáng ngày có mốc bạn đã đánh dấu, tối đa một thông báo mỗi ngày. Mốc sắp tới được lưu vào tài khoản để máy chủ biết ngày gửi; tắt hoặc xoá lúc nào cũng được (rút lại = bấm Tắt). Không gửi quảng cáo. ", en: "Delivered in the morning on days you marked, at most one notification per day. Upcoming reminders are stored in your account so our server knows when to send; turn off or delete anytime. Never any ads. " },
  "ps.tc_legend": { nhom: PS, nhan: "Legend tuỳ chọn", mac_dinh: "Nhận thêm vào thông báo buổi sáng (tự chọn, không tích sẵn, bỏ tích là thôi; vẫn tối đa một thông báo mỗi ngày). ", en: "Optional morning alerts (opt-in only, uncheck anytime; still at most one notification per day). " },
  "ps.tc_sang_nay_td": { nhom: PS, nhan: "Sáng nay đậm", mac_dinh: "Sáng nay của bạn", en: "Your morning prompt" },
  "ps.tc_sang_nay_mo": { nhom: PS, nhan: "Sáng nay mô tả", mac_dinh: " — Ngày cá nhân và một câu tự soi cho hôm nay.", en: " — Your Personal Day number and a short reflection prompt." },
  "ps.tc_can_hs_1": { nhom: PS, nhan: "Cần hồ sơ vế 1", mac_dinh: "Cần ", en: "Requires " },
  "ps.tc_can_hs_link": { nhom: PS, nhan: "Cần hồ sơ link", mac_dinh: "lưu hồ sơ vào tài khoản", en: "saving your profile to your account" },
  "ps.tc_can_hs_2": { nhom: PS, nhan: "Cần hồ sơ vế 2", mac_dinh: " để máy chủ biết ngày, tháng sinh (không dùng năm sinh).", en: " so our server knows your birth month and day (year is not used)." },
  "ps.tc_chua_chon": { nhom: PS, nhan: "Chưa chọn mục nào", mac_dinh: "Chưa chọn mục nào: máy chủ chỉ gửi vào ngày có mốc bạn tự đánh dấu (“Nhắc tôi”). Tích “Sáng nay của bạn” để nhận một thông báo mỗi sáng.", en: "Nothing selected yet: we will only notify you on dates you bookmark yourself (“Remind me”). Check “Your morning prompt” for a daily alert." },
  "ps.tc_hom_qua": { nhom: PS, nhan: "Nhắc hỏi lại hôm qua", mac_dinh: "Sáng hôm sau ngày bạn chọn “Hôm nay bạn định làm gì?”, thông báo sẽ hỏi lại một chạm: gợi ý hôm qua có đúng với bạn không.", en: "The morning after you pick a daily focus on Today, the notification includes a quick one-tap check-in." },
  "ps.da_luu": { nhom: PS, nhan: "Báo đã lưu", mac_dinh: "Đã lưu.", en: "Saved." },
  "ps.chua_luu": { nhom: PS, nhan: "Lỗi chưa lưu", mac_dinh: "Chưa lưu được.", en: "Could not save preferences." },
  "ps.kt_td": { nhom: PS, nhan: "Tiêu đề kiểm tra", mac_dinh: "Kiểm tra thông báo trên thiết bị này", en: "Test notifications on this device" },
  "ps.kt_may_dang": { nhom: PS, nhan: "Đang hiện…", mac_dinh: "Đang hiện…", en: "Showing…" },
  "ps.kt_may": { nhom: PS, nhan: "Xem thử trên máy", mac_dinh: "Xem thử trên máy", en: "Test locally" },
  "ps.kt_chu_dang": { nhom: PS, nhan: "Đang gửi…", mac_dinh: "Đang gửi…", en: "Sending…" },
  "ps.kt_chu": { nhom: PS, nhan: "Gửi thử từ máy chủ", mac_dinh: "Gửi thử từ máy chủ", en: "Send server test" },
  "ps.kt_may_ok": { nhom: PS, nhan: "Báo xem thử máy ok", mac_dinh: "Đã hiện thông báo thử trên thiết bị này. Không thấy? Thông báo đang bị tắt ở cài đặt hệ điều hành — xem hướng dẫn bên dưới.", en: "Displayed a local test notification on this device. Didn't see it? Notifications may be muted in your OS settings — check the guide below." },
  "ps.kt_may_loi": { nhom: PS, nhan: "Lỗi xem thử máy", mac_dinh: "Chưa hiện được thông báo thử.", en: "Could not display the local test notification." },
  "ps.sw_ban": { nhom: PS, nhan: "Phiên bản SW ({ban})", mac_dinh: "Bộ nhận thông báo trên máy: bản {ban}.", en: "Notification worker on this device: v{ban}." },
  "ps.sw_cu": { nhom: PS, nhan: "SW bản cũ", mac_dinh: "Bộ nhận thông báo trên máy: bản cũ — tải lại trang để cập nhật.", en: "Notification worker on this device: older version — reload to update." },
  "ps.khong_thay": { nhom: PS, nhan: "Summary hướng dẫn", mac_dinh: "Không thấy thông báo?", en: "Not seeing notifications?" },
  "ps.am_thanh": { nhom: PS, nhan: "Ghi chú âm thanh", mac_dinh: "Âm thanh của thông báo là tiếng mặc định của máy (trang web không chọn được tiếng riêng). Khi đang mở trang, Hiểu Bản Thân phát thêm một tiếng chuông nhỏ — tắt được ngay trên thẻ thông báo.", en: "Notification sound uses your device's default tone (websites cannot set a custom sound). When the site is open, Hieuban plays a soft chime that you can mute right on the banner." },
} as const satisfies BangChu;

export const TEN_MO_DUN_EN: Record<string, string> = {
  tuvi: "Zi Wei Dou Shu",
  battu: "BaZi",
  thanso: "Numerology",
  phongthuy: "Feng Shui",
  kinhdich: "I Ching",
  chan_dung: "Three-lens portrait",
  thoi_gian: "Year ahead",
  nhan_tuong: "Face reading",
};

export const TEN_LOAI_SAO_EN: Record<string, string> = {
  chao_mung: "Welcome bonus",
  moi_ban: "Referral reward",
  duoc_moi: "Invited bonus",
  dung: "Spent",
  mua: "Purchased",
  dieu_chinh: "Adjustment",
  nhiem_vu: "Quest reward",
  hoa_hong: "Referral commission",
  chuoi: "Visit streak",
};

export const TRANG_THAI_HH_EN: Record<string, string> = {
  da_cong: "credited",
  qua_tran: "monthly cap reached — not credited",
  thu_hoi: "reversed due to refund",
};

export const TEN_HANG_EN: Record<string, string> = {
  thuong: "Annual member",
  chuyen_gia: "Annual member · Expert tier",
};

export const LOI_DANG_NHAP_EN: Record<string, string> = {
  tu_choi: "You canceled sign-in. Click again whenever you're ready.",
  thieu_email: "Your Facebook account doesn't have an email address shared, so we couldn't create an account. Try signing in with Google or email instead.",
  mat_cookie: "Sign-in didn't finish because the return link opened in a different browser. Open hieuban.com in Chrome or Safari and try again.",
  nha_cung_cap: "Sign-in didn't go through. Please try again.",
  doi_ma: "Sign-in didn't go through. Please try again.",
  thieu_ma: "Sign-in didn't go through. Please try again.",
};

export function loiDangNhapTheo(b: string | null, en: boolean, viFallback: (b: string | null) => string): string {
  if (!en) return viFallback(b);
  const ma = b ?? "";
  if (ma in LOI_DANG_NHAP_EN) {
    const msg = LOI_DANG_NHAP_EN[ma]!;
    return ma === "tu_choi" || ma === "thieu_email" || ma === "mat_cookie" ? msg : `${msg} (Code: ${ma})`;
  }
  return "Sign-in didn't go through. Please try again.";
}

export const TEN_NHIEM_VU_EN: Record<MaNhiemVu, { ten: string; mo: string; lam: string }> = {
  luu_ho_so: { ten: "Save your profile", mo: "Save your profile to your account to sync across devices.", lam: "Save profile" },
  hoi_3_cau: { ten: "Ask 3 questions", mo: "Ask what is on your mind in any tool while signed in.", lam: "Ask a question" },
  moi_1_ban: { ten: "Invite 1 friend", mo: "A friend opens your invite link, signs in, and saves a profile.", lam: "Get invite link" },
};

export const DANH_MUC_HH_EN: Record<MaHuyHieu, { ten: string; dieu_kien: string }> = {
  chuoi_7: { ten: "7-day streak", dieu_kien: "Visit Today for 7 consecutive days (account)." },
  chuoi_30: { ten: "30-day streak", dieu_kien: "Visit Today for 30 consecutive days (account)." },
  da_luu_ho_so: { ten: "Profile saved", dieu_kien: "Save your profile to your account." },
  hoi_3: { ten: "3 questions asked", dieu_kien: "Ask 3 questions in any tool while signed in." },
  moi_1: { ten: "Invited 1 friend", dieu_kien: "One friend opens your invite link and saves a profile." },
  moi_5: { ten: "Invited 5 friends", dieu_kien: "Five friends save a profile through your invite link." },
  hoi_vien: { ten: "Annual member", dieu_kien: "Active annual membership." },
  chuoi_may_7: { ten: "7-day streak", dieu_kien: "Open Today for 7 consecutive days." },
  doc_5_mang: { ten: "Explored all 5 systems", dieu_kien: "View results across Numerology, Zi Wei, BaZi, I Ching, and Feng Shui." },
  hen_7: { ten: "Kept a 7-day promise", dieu_kien: "Set a 7-day check-in promise with yourself and finish it." },
  hen_30: { ten: "Kept a 30-day promise", dieu_kien: "Set a 30-day check-in promise with yourself and finish it." },
  du_9_nhip: { ten: "All 9 personal days", dieu_kien: "Visit Today across all 9 Personal Day numbers in one month (account)." },
  du_9_nhip_may: { ten: "All 9 personal days", dieu_kien: "Visit Today across all 9 Personal Day numbers in one month." },
};

export const CAU_BAN_CHAT_HH_EN = "Badges are personal milestones only — never bought, sold, transferred, or exchanged for Stars or money.";

export const MOC_PUSH_EN: Record<string, { chu: string; phu?: string }> = {
  thang_ca_nhan: { chu: "Start of a new Personal Month (1st of each month)" },
  giao_tiet: { chu: "Solar term change — start of a new feng shui energy month" },
  lap_xuan_tet: { chu: "Start of Spring (Li Chun) and Lunar New Year" },
  thang_hai_la_so: {
    chu: "1st of the month: what Zi Wei and BaZi both highlight this month",
    phu: "Requires a complete Zi Wei + BaZi profile saved in your account. On the 1st, our server reads your saved birth details to draft one line and stores nothing extra.",
  },
  tuan_cua_toi: {
    chu: "Monday morning: your week ahead — favorable days and days to pace yourself",
    phu: "Requires a profile saved in your account. Each Monday, our server reads your birth date to draft one line and stores nothing extra.",
  },
};

const TEN_MAY_EN: Record<string, string> = {
  google: "Chrome / Edge / Android",
  apple: "Safari / iPhone",
  mozilla: "Firefox",
  microsoft: "Legacy Edge (Windows)",
  khac: "other browser",
};

export function loiGuiThuEn(p: PhanHoiThu): { tong: string; dong: string[]; tot: boolean } {
  if (p.loi) return { tong: p.loi, dong: [], tot: false };
  const ds = p.ket_qua ?? [];
  if (!p.thiet_bi || !ds.length) {
    return { tong: "No devices registered for notifications on this account. Click “Turn off” then “Enable phone reminders” again on this device.", dong: [], tot: false };
  }
  const dong = ds.map((r, i) => {
    const ten = `Device ${i + 1} (${TEN_MAY_EN[r.may] ?? r.may})`;
    if (r.kq === "ok") return `${ten}: accepted by push server — the alert should appear within seconds.`;
    if (r.kq === "het_han") return `${ten}: subscription expired (app removed, site data cleared, or inactive) — removed from your account; re-enable on that device.`;
    if (r.ma === 401 || r.ma === 403) return `${ten}: push server rejected the signature (code ${r.ma}) — turn reminders off and back on.`;
    if (r.ma === 413) return `${ten}: payload too large (code 413).`;
    if (r.ma === 429) return `${ten}: push server rate-limited (code 429) — try again in a few minutes.`;
    if (r.ma === 0) return `${ten}: could not reach the push server — try again later.`;
    return `${ten}: failed to send (code ${r.ma}).`;
  });
  const ok = ds.filter((r) => r.kq === "ok").length;
  return {
    tong: ok ? `Sent to ${ok}/${ds.length} device(s). Nothing after 30 seconds? Open “Not seeing notifications?” below.`
      : "Could not deliver to any device — see details below.",
    dong,
    tot: ok > 0,
  };
}

export function huongDanNenTangEn(n: NenTang, app: boolean): string[] {
  switch (n) {
    case "ios":
      return [
        app ? "You are opening from your Home Screen icon — that's the right setup." : "iPhone/iPad only delivers push notifications when Hieuban is opened from an icon added via “Add to Home Screen” (iOS 16.4+).",
        "Settings → Notifications → Hieuban → enable Allow Notifications, Sounds, and Badges.",
        "Turn off Focus / Do Not Disturb if active.",
        "iPhone shows the icon and text only (no large banner image).",
      ];
    case "android":
      return [
        "Settings → Apps → Chrome (or Hieuban if installed) → Notifications → enable with sound and pop-up.",
        "Disable Battery Optimization for Chrome so morning alerts aren't delayed.",
        "Expand the notification to view the full banner.",
      ];
    case "mac":
      return [
        "System Settings → Notifications → Google Chrome (or Safari / Hieuban) → enable Allow Notifications, style “Alerts”, and Sound.",
        "Turn off Focus mode (moon icon in the menu bar).",
        "Chrome must be running (even with no open window) for macOS to display alerts; macOS does not show banner images.",
      ];
    case "windows":
      return [
        "Settings → System → Notifications → enable for Google Chrome / Microsoft Edge with sound.",
        "Turn off Focus Assist / Do Not Disturb.",
        "Allow Chrome / Edge to run in the background (Browser Settings → System → “Continue running background apps when closed”).",
      ];
    default:
      return ["Open your browser and OS notification settings, allow hieuban.com, and enable sound."];
  }
}

export const TEN_THANG_EN = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
export const THU_NGAN_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function loiTongKetEn(tk: TongKet): string[] {
  const m = TEN_THANG_EN[tk.thang] ?? `Month ${tk.thang}`;
  const mornings = tk.so_ngay === 1 ? "1 morning" : `${tk.so_ngay} mornings`;
  const cau: string[] = [`In ${m}, you checked Today on ${mornings}.`];
  if (tk.so_la > 0) cau.push(tk.so_la === 1 ? "You drew 1 daily Tarot card." : `You drew ${tk.so_la} daily Tarot cards.`);
  const tr = tk.tarot ?? [];
  if (tr.length && tr[0]!.lan >= 2) cau.push(`Your most frequent Tarot card: ${tr[0]!.ten} (${tr[0]!.lan} times).`);
  else if (tr.length) cau.push(`Tarot cards you drew: ${tr.slice(0, 3).map((x) => x.ten).join(", ")}${tr.length > 3 ? ` and ${tr.length - 3} more` : ""}.`);
  if (tk.du_9) cau.push("You experienced all 9 Personal Day numbers during the month.");
  else if (tk.so_khac >= 5) cau.push(`You checked in across ${tk.so_khac} different Personal Day numbers.`);
  const hh = tk.huy_hieu_moi.filter((x) => x !== "hoi_vien" && x !== "da_luu_ho_so").map((x) => DANH_MUC_HH_EN[x as MaHuyHieu]?.ten ?? x);
  if (hh.length) cau.push(`New milestones that month: ${hh.join(" · ")}.`);
  if (tk.thang_ca_nhan) cau.push(`In numerology, ${m} was your Personal Month ${tk.thang_ca_nhan}.`);
  return cau;
}

export function ngayUs(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(d);
}
