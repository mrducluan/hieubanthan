// UI-6 — cờ "hồ sơ đang mở chỉ nằm trong bộ nhớ của trang" (bản /ko, /zh-* không lưu ngày sinh trên máy).
// Tệp thuần, không phụ thuộc gì: khối nào ghi điều gắn với ngày sinh xuống máy đều hỏi cờ này trước.
let tam = false;
export const laHoSoTam = () => tam;
export const datCoTam = (b: boolean) => { tam = b; };
