// BA-9 — tách khỏi `ten-latinh.ts`: hồ sơ (bố cục gốc của mọi trang) chỉ cần câu hỏi này, không cần bảng phiên âm tên Hàn.
/** Có đủ chữ cái để tính theo tên không (tên gõ bằng Hangul / chữ Hán thì không). */
export const coChuCai = (ten: string): boolean => (ten.normalize("NFD").match(/[a-zđ]/gi)?.length ?? 0) >= 2;
