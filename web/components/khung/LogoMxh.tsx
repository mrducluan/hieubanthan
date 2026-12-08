// Logo một kênh mạng xã hội (SVG từ lib/logo-mxh.ts). Đơn sắc theo màu chữ; rê chuột thì hiện màu thương hiệu
// (thương hiệu màu đen như TikTok, X, Threads giữ màu chữ để còn thấy trên nền tối). Không có logo → trả null.
import { LOGO_MXH } from "@/lib/logo-mxh";

export function LogoMxh({ ten, className = "size-[18px]" }: { ten: string; className?: string }) {
  const l = LOGO_MXH[ten];
  if (!l) return null;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden focusable="false">
      <path d={l.d} />
    </svg>
  );
}

/** Màu khi rê chuột: màu thương hiệu, trừ màu đen (vô hình trên nền tối) → để trống, nơi gọi dùng màu chữ. */
export function mauMxh(ten: string): string | undefined {
  const m = LOGO_MXH[ten]?.mau;
  return m && m.toLowerCase() !== "#000000" ? m : undefined;
}
