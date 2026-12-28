// CD-3 — chữ giới thiệu + hỏi đáp mặc định của /chan-dung (sổ trang đọc lại; CMS ghi đè được).
import type { NoiDungCongCu } from "@/components/seo/GioiThieuCongCu";

export const ND_CHAN_DUNG: NoiDungCongCu = {
  duong: "/chan-dung",
  ten: "Chân dung tổng hợp",
  moTa: "Bạn là người thế nào qua năm cách xem: Tử vi, Bát tự, thần số, chiêm tinh và nhân tướng. Nét nào nhiều cách cùng nhắc, hiếm hay phổ biến, chỗ nào bạn có hai mặt.",
  doan: [
    "Tử vi, Bát tự, thần số, chiêm tinh và nhân tướng đều có lời về tính người, nhưng đọc riêng từng bài thì khó ghép thành một hình. Trang này gom các câu ấy lại quanh sáu cặp nét, như quyết nhanh hay làm chắc, cởi mở hay kín lòng, rồi cho bạn thấy mỗi cách xem nghiêng về phía nào.",
    "Nét nào từ hai cách xem trở lên cùng nhắc thì đứng đầu bài, kèm con số đo được: thử trên 3.000 ngày giờ sinh ngẫu nhiên thì cứ 100 người có khoảng mấy người như vậy. Chỗ các cách nói ngược nhau thì bài đọc thành hai mặt của bạn, không chọn bên nào đúng.",
    "Cần ngày giờ sinh, giới tính và nơi sinh. Có họ tên thì thêm hai con số của thần số; có khảo sát gương mặt thì thêm cách xem thứ năm. Câu chân dung, bản đồ nét và ba chương đầu luôn miễn phí; các chương sau mở bằng Sao khi tính năng thu Sao được bật. Họ tên và ngày giờ sinh không lưu trên máy chủ.",
  ],
  hoiDap: [
    { hoi: "Chân dung này khác gì bài Tử vi hay Bát tự?", dap: "Bài Tử vi và Bát tự nói từng mảng đời thuận tới đâu: việc, tiền, tình cảm, sức khoẻ. Chân dung tổng hợp chỉ nói về con người bạn: nét nào rõ nhất, người ngoài thấy gì, bên trong cần gì, và những nét ấy hiện ra thế nào khi làm việc, khi thương một người, khi mệt." },
    { hoi: "Con số “cứ 100 người thì khoảng mấy người” lấy từ đâu?", dap: "Từ phép thử trên 3.000 ngày giờ sinh ngẫu nhiên từ năm 1950 đến 2010, đếm xem bao nhiêu trường hợp có cùng số cách xem nhắc tới nét đó. Đây là mẫu ngày sinh, không phải khảo sát người thật." },
    { hoi: "Khi các cách xem nói ngược nhau thì tin cách nào?", dap: "Trang không chọn hộ bạn. Hai lời ngược nhau được đặt cạnh nhau và đọc như hai mặt của một người, mỗi mặt hiện ra ở một lúc. Bạn đối chiếu với chuyện thật rồi bấm “Đúng với mình” hoặc “Chưa đúng”." },
    { hoi: "Không biết giờ sinh có xem được không?", dap: "Được. Bài sẽ bỏ Tử vi và Cung Mọc vì hai phần này cần giờ sinh, còn Bát tự, thần số và chiêm tinh vẫn đọc được phần không phụ thuộc giờ." },
  ],
  lienKet: [{ href: "/tu-vi", ten: "Lá số Tử vi" }, { href: "/bat-tu", ten: "Lá số Bát tự" }, { href: "/than-so", ten: "Thần số học" }, { href: "/chiem-tinh", ten: "Chiêm tinh" },
    { href: "/nhan-tuong", ten: "Nhân tướng học" }],
};
