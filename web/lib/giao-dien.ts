// Cấu hình thuần cho chế độ giao diện Tối ("Đêm sao phương Đông") / Sáng ("Giấy cổ ấm") / Theo máy.
// Tách khỏi component "use client" để Server Component (app/layout.tsx) nhúng script khởi tạo đồng bộ không lỗi ClientReference.
export const KHOA_GIAO_DIEN = "hbt.theme.v1";
export type CheDoGiaoDien = "dark" | "light" | "system";
export type GiaoDienThuc = "dark" | "light";

/** Script khởi tạo đồng bộ (nhúng kèm CSP nonce trong layout.tsx) — chống nháy FOUC trước lần vẽ đầu tiên.
 *  Mặc định khi người dùng chưa chọn = "dark" (giữ bản sắc Đêm sao phương Đông & tương thích mọi kiểm thử hiện có). */
export const SCRIPT_KHOI_TAO_GIAO_DIEN = `(function(){try{var k="${KHOA_GIAO_DIEN}",p=localStorage.getItem(k);if(p!=="light"&&p!=="dark"&&p!=="system")p="dark";var r=p==="system"?(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):p;var d=document.documentElement;d.dataset.theme=r;d.dataset.themeMode=p;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",r==="light"?"#f9f5ec":"#0a0a17");}catch(e){}})();`;
