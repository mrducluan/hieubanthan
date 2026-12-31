// NHAP-BUOC — thử nghiệm song song hai cách nhập ngày giờ sinh trên ĐIỆN THOẠI, bản Việt: "buoc" (mỗi màn một câu, chạm và
// vuốt) và "form" (form cũ). Trang công khai là HTML dùng chung ở CDN nên không chia nhóm được ở máy chủ: đoạn mã nhỏ này
// chạy trong <head> trước khi vẽ, chọn ngẫu nhiên MỘT lần cho mỗi trình duyệt rồi gắn <html data-nhap="…">. Tệp thuần, có test
// (lib/thu-nghiem-nhap.test.mjs). Muốn dừng: đặt TI_LE_BUOC = 0 (về hết form cũ) hoặc 1 (mọi người dùng bản mới).
export const KHOA_NHOM_NHAP = "hbt.tn.nhap.v1";
export const TI_LE_BUOC = 0.5;

/** `?nhap=buoc|form` ép nhóm cho lượt xem đó (để soát tay), không ghi nhớ và không tính vào số đo. Bot luôn thấy form cũ; bản e2e
 *  mặc định form cũ để các test sẵn có không đổi kết quả ngẫu nhiên. */
export function maChonNhomNhap(e2e: boolean): string {
  return `(()=>{try{var d=document.documentElement,e=(/[?&]nhap=(buoc|form)(&|$)/.exec(location.search)||[])[1];` +
    `if(!matchMedia("(max-width:639px)").matches||/bot|crawl|spider|lighthouse/i.test(navigator.userAgent))return;` +
    `if(e){d.dataset.nhap=e;d.dataset.nhapThu="1";return}` +
    `if(${e2e ? "true" : "false"})return;` +
    `var k="${KHOA_NHOM_NHAP}",n=localStorage.getItem(k);` +
    `if(n!=="buoc"&&n!=="form"){n=Math.random()<${TI_LE_BUOC}?"buoc":"form";localStorage.setItem(k,n)}` +
    `d.dataset.nhap=n}catch(e){}})();`;
}

export type NhomNhap = "buoc" | "form";
/** Nhóm của lượt xem này; null = không nằm trong thử nghiệm (máy tính, bot, bộ nhớ trình duyệt bị chặn). */
export function nhomNhap(): NhomNhap | null {
  if (typeof document === "undefined") return null;
  const n = document.documentElement.dataset.nhap;
  return n === "buoc" || n === "form" ? n : null;
}
/** Mã biến thể gửi đo lường — lượt ép bằng `?nhap=` mang mã riêng để không lẫn vào phép so. */
export function maBienThe(n: NhomNhap | null): string | undefined {
  return n ? `nhap_${n}${document.documentElement.dataset.nhapThu ? "_thu" : ""}` : undefined;
}

export interface SoNhom { mo: number; bat_dau: number; xong: number }
export const DU_MAU_NHAP = 300;
/** So hai nhóm: tỉ lệ lập xong / người mở trang. Chỉ kết luận khi mỗi nhóm đủ mẫu và chênh lệch vượt sai số 95 % (hai phía). */
export function soSanhNhap(buoc: SoNhom, form: SoNhom): "chua_du_mau" | "chua_khac_biet" | "buoc_hon" | "form_hon" {
  if (buoc.mo < DU_MAU_NHAP || form.mo < DU_MAU_NHAP) return "chua_du_mau";
  const a = buoc.xong / buoc.mo, b = form.xong / form.mo;
  const p = (buoc.xong + form.xong) / (buoc.mo + form.mo);
  const se = Math.sqrt(p * (1 - p) * (1 / buoc.mo + 1 / form.mo));
  if (!se || Math.abs(a - b) / se < 1.96) return "chua_khac_biet";
  return a > b ? "buoc_hon" : "form_hon";
}
