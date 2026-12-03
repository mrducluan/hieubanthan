// PUSH-2 — hàm THUẦN cho khung "Kiểm tra thông báo" (BatNhacPush): đọc kết quả gửi thử từ máy chủ thành lời người dùng
// hiểu được, và hướng dẫn bật thông báo theo từng hệ điều hành. Không gọi mạng, không đọc trình duyệt (test bằng node --test).

export type NenTang = "ios" | "android" | "mac" | "windows" | "khac";
export interface KetQuaThu { kq: "ok" | "het_han" | "loi"; ma: number; may: "google" | "apple" | "mozilla" | "microsoft" | "khac"; xoa?: boolean }
export interface PhanHoiThu { thiet_bi?: number; ket_qua?: KetQuaThu[]; loi?: string }

export function nenTang(ua: string, platform = "", diem = 0): NenTang {
  if (/iPad|iPhone|iPod/.test(ua) || (platform === "MacIntel" && diem > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Mac OS X|Macintosh/.test(ua)) return "mac";
  if (/Windows/.test(ua)) return "windows";
  return "khac";
}

const TEN_MAY: Record<KetQuaThu["may"], string> = {
  google: "Chrome / Edge / Android", apple: "Safari / iPhone", mozilla: "Firefox", microsoft: "Edge cũ (Windows)", khac: "trình duyệt khác",
};

/** Lời cho từng thiết bị + một câu tổng. `loi` của máy chủ (chưa bật VAPID, chưa đăng nhập…) đứng trước. */
export function loiGuiThu(p: PhanHoiThu): { tong: string; dong: string[]; tot: boolean } {
  if (p.loi) return { tong: p.loi, dong: [], tot: false };
  const ds = p.ket_qua ?? [];
  if (!p.thiet_bi || !ds.length) {
    return { tong: "Tài khoản chưa có thiết bị nào nhận thông báo. Bấm “Tắt” rồi “Bật nhắc” lại trên thiết bị này.", dong: [], tot: false };
  }
  const dong = ds.map((r, i) => {
    const ten = `Thiết bị ${i + 1} (${TEN_MAY[r.may]})`;
    if (r.kq === "ok") return `${ten}: máy chủ đã nhận — thông báo sẽ hiện trong vài giây.`;
    if (r.kq === "het_han") return `${ten}: trình duyệt đã huỷ đăng ký (gỡ app, xoá dữ liệu trang hoặc lâu không mở) — đã xoá khỏi tài khoản; mở trang trên máy đó và bật lại.`;
    if (r.ma === 401 || r.ma === 403) return `${ten}: máy chủ thông báo từ chối chữ ký (mã ${r.ma}) — khoá máy chủ vừa đổi hoặc chưa khớp; bấm Tắt rồi Bật nhắc lại.`;
    if (r.ma === 413) return `${ten}: nội dung quá dài (mã 413).`;
    if (r.ma === 429) return `${ten}: máy chủ thông báo đang giới hạn lượt (mã 429) — thử lại sau ít phút.`;
    if (r.ma === 0) return `${ten}: không kết nối được máy chủ thông báo — thử lại sau.`;
    return `${ten}: chưa gửi được (mã ${r.ma}).`;
  });
  const ok = ds.filter((r) => r.kq === "ok").length;
  return {
    tong: ok ? `Đã gửi tới ${ok}/${ds.length} thiết bị. Không thấy gì sau 30 giây? Xem “Không thấy thông báo?” bên dưới.`
      : "Chưa gửi được tới thiết bị nào — xem chi tiết bên dưới.",
    dong, tot: ok > 0,
  };
}

/** Các bước kiểm tra phía máy — nơi thông báo hay bị tắt mà trang web không biết được. */
export function huongDanNenTang(n: NenTang, app: boolean): string[] {
  switch (n) {
    case "ios":
      return [
        app ? "Bạn đang mở từ biểu tượng trên màn hình chính — đúng cách." : "iPhone/iPad chỉ nhận thông báo khi mở Hiểu Bản Thân từ biểu tượng đã “Thêm vào màn hình chính” (iOS 16.4 trở lên).",
        "Cài đặt → Thông báo → Hiểu Bản Thân → bật Cho phép thông báo, Âm thanh, Biểu tượng (chấm số).",
        "Tắt chế độ Tập trung / Không làm phiền nếu đang bật.",
        "iPhone không hiện ảnh lớn trong thông báo — chỉ biểu tượng và chữ.",
      ];
    case "android":
      return [
        "Cài đặt → Ứng dụng → Chrome (hoặc Hiểu Bản Thân nếu đã cài) → Thông báo → bật, chọn kiểu “Âm thanh và bật lên”.",
        "Tắt “Tối ưu hoá pin” cho Chrome để thông báo buổi sáng không bị hoãn.",
        "Kéo thông báo xuống để thấy ảnh lớn.",
      ];
    case "mac":
      return [
        "Cài đặt hệ thống → Thông báo → Google Chrome (hoặc Safari / Hiểu Bản Thân) → bật Cho phép thông báo, kiểu “Thông báo thường trực”, bật Âm thanh.",
        "Tắt chế độ Tập trung (biểu tượng mặt trăng ở góc trên).",
        "Chrome phải đang chạy (kể cả không mở cửa sổ) thì máy Mac mới nhận được thông báo; macOS không hiện ảnh lớn.",
      ];
    case "windows":
      return [
        "Cài đặt → Hệ thống → Thông báo → bật cho Google Chrome / Microsoft Edge, bật âm thanh.",
        "Tắt “Hỗ trợ tập trung” / “Không làm phiền”.",
        "Chrome / Edge cần chạy nền (Cài đặt trình duyệt → Hệ thống → “Tiếp tục chạy ứng dụng nền khi đóng”).",
      ];
    default:
      return ["Mở cài đặt thông báo của trình duyệt và hệ điều hành, cho phép hieuban.com và bật âm thanh."];
  }
}
