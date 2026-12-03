"use client";
// App đã cài (mở từ biểu tượng màn hình chính) → đăng ký service worker để mất mạng vẫn có trang "Bạn đang ngoại tuyến"
// thay vì trang lỗi của trình duyệt (public/sw.js). Trình duyệt thường không đăng ký gì (site chạy như không có service
// worker), trừ khi người dùng đã bấm "Bật nhắc". sw.js không cache trang nên không có bản cũ nào bị kẹt.
import { useEffect } from "react";
import { dangChayApp } from "@/lib/che-do-app";

export function DangKyApp() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // Đã có service worker (app cài, hoặc đã bật nhắc trong trình duyệt) → nhờ nó kiểm bản mới ngay (PUSH-2: trước đây
    // trình duyệt chỉ kiểm sw.js mới tối đa 24 giờ / lần → thông báo vẫn chạy mã cũ). `updateViaCache: "none"`: không lấy
    // sw.js từ bộ nhớ đệm HTTP.
    if (!dangChayApp()) {
      void navigator.serviceWorker.getRegistration("/").then((r) => r?.update()).catch(() => null);
      return;
    }
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((r) => r.update().catch(() => null))
      .catch(() => { /* trình duyệt chặn: app vẫn chạy bình thường */ });
  }, []);
  return null;
}
