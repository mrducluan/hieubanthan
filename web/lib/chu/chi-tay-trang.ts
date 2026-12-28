// Chữ cố định của phần thân trang chỉ tay (đồ hình tám cung, tự soi, thư viện hình vân, chỉ tay phương Tây). Dời khỏi page.tsx ở BA-8 để ba bản
// Hán / Hàn dựng cùng một thân trang; bản phủ của họ ở `lib/ban/phu/<mã>.json` khoá `ct_trang`.
export const CHU_TRANG_CHI_TAY = {
  vi: {
    nho: "Nhân tướng học · bàn tay", nhan: { A: "Sách ghi", B: "Nên chú ý", C: "Ghi chép xưa" } as Record<string, string>,
    tam_cung: "Tám cung trên bàn tay", cham_chu: "Chạm vào chữ khắc để đọc nghĩa.",
    tu_soi: "Tay bạn có vân nào giống những hình này?",
    tu_soi_ghi: "Ngửa bàn tay ra chỗ sáng, nhìn kỹ các đường và dấu nhỏ (hình sao, chữ tỉnh, vòng tròn, các nét song song) rồi chạm vào hình giống tay bạn. Hình khắc gỗ xưa vẽ giản lược, chỉ cần giống dáng là được.",
    thu_vien: (n: number) => `Thư viện ${n} hình vân tay trong sách`,
    thu_vien_ghi: (nguon: string) => `Nguyên văn ${nguon}. Lời sách đoán nặng (tình duyên, người thân) đã nói giảm và kèm việc nên làm. Sáu hình sách đoán phẩm hạnh người khác (người vợ, người đã có đôi) không đưa vào. Lời «ghi chép xưa» gập lại, bấm để đọc.`,
    anh_van: (han: string, nguon: string) => `Hình ${han} trong ${nguon}`,
    c_gap: "Ghi chép xưa (đã nói giảm) — bấm để đọc", viec: "Việc nên làm: ",
    hoi_dap: "Câu hỏi thường gặp khi xem chỉ tay", cap_nhat: "Cập nhật", ngay_cn: "24/11/2026",
    doc_them: "Đọc thêm: ", lien: [["/nhan-tuong", "Xem tướng mặt online"], ["/nhan-tuong/do-hinh", "Đồ hình nhân tướng"]] as [string, string][],
    tay_tu_soi: "Chỉ tay phương Tây: tự soi bàn tay của bạn",
    tay_thu_vien: "Dáng tay, các gò và đường chỉ theo sách chỉ tay phương Tây",
    tay_thu_vien_ghi: (nguon: string) => `Theo ${nguon}. Câu tiếng Anh là nguyên văn sách (bấm «Nguyên văn» để đọc); lời tiếng Việt do ban biên tập viết lại cho dễ hiểu. Những phần sách dùng để đoán quãng đời, bệnh tật hay phẩm hạnh không đưa vào.`,
    va: " và ", bay_dang: "Bảy dáng bàn tay", bay_go: "Bảy gò trên lòng bàn tay", cac_duong: "Các đường chỉ", khong_dua: "Không đưa vào: ",
  },
  en: {
    nho: "Face & hand reading · the palm", nhan: { A: "The book says", B: "Worth noting", C: "Old record" } as Record<string, string>,
    tam_cung: "The eight palaces of the palm", cham_chu: "Tap a carved character to read what it means.",
    tu_soi: "Does your hand have any of these patterns?",
    tu_soi_ghi: "Hold your palm up to good light, look closely at the lines and small marks (stars, a grid-like mark, circles, parallel strokes), then tap the figures that look like your hand. The old woodblocks are simplified, so a similar shape is enough.",
    thu_vien: (n: number) => `Library of the ${n} palm patterns in the book`,
    thu_vien_ghi: (nguon: string) => `Original text from ${nguon}. Harsh predictions in the book (love life, relatives) are softened and come with something you can do. Six figures where the book judges another person's character (a wife, someone already in a relationship) are left out. "Old record" notes are folded; tap to read.`,
    anh_van: (han: string, nguon: string) => `Pattern ${han} in ${nguon}`,
    c_gap: "Old record (softened) — tap to read", viec: "One thing to do: ",
    hoi_dap: "Common questions about palm reading", cap_nhat: "Updated", ngay_cn: "Nov 24, 2026",
    doc_them: "Also in English: ", lien: [["/en/face-reading", "Face reading online"]] as [string, string][],
    tay_tu_soi: "Western palmistry: read your own hand",
    tay_thu_vien: "Hand shapes, mounts and lines in Western palmistry books",
    tay_thu_vien_ghi: (nguon: string) => `From ${nguon}. Quoted lines are the books' own words (tap “Original text”); the plain reading is written by our editors. Parts the books use to predict lifespan, illness or character are left out.`,
    va: " and ", bay_dang: "Seven hand shapes", bay_go: "Seven mounts of the palm", cac_duong: "The lines", khong_dua: "Left out: ",
  },
};

export type ChuTrangChiTay = (typeof CHU_TRANG_CHI_TAY)["vi"];
export const CHU_CT_TRANG_VI = CHU_TRANG_CHI_TAY.vi, CHU_CT_TRANG_EN = CHU_TRANG_CHI_TAY.en;
