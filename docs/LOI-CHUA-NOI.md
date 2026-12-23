# Lời trong kho chưa nối ra người đọc

Dựng bằng `engine/scripts/loi_chua_noi.py`: ghi lại từng chuỗi KB engine thật sự lấy ra trong các lượt gọi của golden đầu ra. Đây là số ĐO, không phải lệnh xoá:
một trường "chưa đọc lần nào" có thể vì chưa nối, hoặc vì golden chưa có lượt gọi tới nơi hiện nó (vd vận hạn chiêm tinh, hỏi đáp Nhân tướng). Xem mã trước khi quyết.

- Câu có lời cho người đọc: **47485**; chưa lượt nào đọc: **15553**.
- Trong đó nằm ở trường không lượt nào chạm tới: **7497** câu, 280 trường.

## Trường chưa lượt nào chạm tới

| Tệp | Mục | Trường | Số câu | Ví dụ |
|---|---|---|---:|---|
| `chiem_tinh_transit_kb.json` | goc_chieu | diem_sang | 594 | Sự kiên trì, kỷ luật và tập trung cao độ trong giai đoạn này có thể đưa các dự án dài hạn  |
| `chiem_tinh_transit_kb.json` | goc_chieu | nen_de_y | 594 | Ôm thêm việc mới không liên quan dễ làm bạn quá tải; cảm giác bị bó buộc hoặc lẻ loi có th |
| `chiem_tinh_transit_kb.json` | goc_chieu | tieu_de | 594 | Thổ Tinh trùng hợp Mặt Trời: Tập trung lực vào trọng tâm |
| `chiem_tinh_transit_kb.json` | goc_chieu | tom_tat | 594 | Góc trùng hợp này mang theo cả cơ hội kết tinh thành quả lẫn áp lực trách nhiệm nặng nề từ |
| `chiem_tinh_transit_kb.json` | goc_chieu | viec_ung_dung | 594 | Dồn toàn bộ sức lực để hoàn tất các dự án đang dang dở, tạm gác kế hoạch mới ngoài lề và c |
| `nhan_tuong_do_hinh.json` | do_hinh | y | 233 | Cung Mệnh nằm giữa hai đầu lông mày. Sách xem ở đây con người bạn nói chung và tinh thần l |
| `kinhdich_legge.json` | que | hao | 174 | In the first (or lowest) line, undivided, (we see its subject as) the dragon lying hid (in |
| `chiem_tinh_transit_kb.json` | nha | diem_sang | 120 | Càng thành thật lắng nghe và xây lại nền tảng nội tâm trong vài năm này, bạn càng có nội l |
| `chiem_tinh_transit_kb.json` | nha | nen_de_y | 120 | Các cam kết bên ngoài quá dày đặc có thể khiến bạn thấy mệt mỏi hoặc thu mình lại, vì năng |
| `chiem_tinh_transit_kb.json` | nha | tom_tat | 120 | Chu kỳ này mở ra một khởi đầu mới cho sự trưởng thành từ bên trong, sau chặng đường dài bạ |
| `chiem_tinh_transit_kb.json` | nha | viec_ung_dung | 120 | Hoàn thành tốt các việc ngắn hạn cần thiết, hạn chế khởi xướng dự án kéo dài nhiều năm và  |
| `chiem_tinh_transit_kb.json` | nha | tieu_de | 104 | Thổ Tinh ở Nhà 1: Tái cấu trúc nội tâm |
| `hoang_lich_kb.json` | nghi_ky | nghia | 102 | cúng gia tiên, làm giỗ, đi lễ chùa, đền |
| `chiem_tinh_nhip_thang_kb.json` | tin_hieu | luu_y | 72 | Dễ tiêu để được nhìn nhận, mua vì sĩ diện. |
| `chiem_tinh_nhip_thang_kb.json` | tin_hieu | tot | 72 | Chuyện tiền hiện rõ, dễ thấy khoản nào đang sinh lời, khoản nào đang hao. |
| `chiem_tinh_nhip_thang_kb.json` | tin_hieu | viec | 72 | Tổng kết thu chi của tháng trước, chốt một con số để dành cho tháng này. |
| `nhan_tuong_kieu_hinh.json` | kieu | viec | 65 | Tuần này chọn một việc đang làm dở và làm cho xong đúng hẹn, không đi đường tắt. |
| `bo_sung_que.json` | trang | nghia | 64 | Tự quái truyện mở đầu: có trời đất rồi muôn vật mới sinh. Càn đứng đầu vì là trời, là sức  |
| `hoan_canh_kb.json` | theo_khai | noi_dung | 63 | Gặp nhau đều đặn, nói thật về điều mỗi người mong ở chặng sau; chưa cần vội hứa hẹn xa. |
| `hoan_canh_kb.json` | theo_khai | tieu_de | 63 | Đang tìm hiểu, đường tình thuận: để mối này lớn lên tự nhiên |
| `nhan_tuong_do_hinh.json` | do_hinh | ten | 63 | Mười hai cung và ngũ quan trên gương mặt |
| `phongthuy_tam_yeu.json` | minh_kinh | tieu_de | 62 | Sáu thứ nhà nào cũng có |
| `tarot_an_phu_nguoc_kb.json` | la_an_phu | cau_hoi_tu_soi | 56 | Điều gì làm hứng của mình nguội đi — việc khó thật, hay mình đang mệt? |
| `tarot_an_phu_nguoc_kb.json` | la_an_phu | chieu_nguoc_go_mo | 56 | Lá ngược nói về một khởi đầu đang hụt hơi: hứng ban đầu sa sút, niềm vui bị che mờ. Nên ch |
| `tarot_an_phu_nguoc_kb.json` | la_an_phu | chieu_xuoi_ngan | 56 | Một ý mới vừa nhen, kèm sức để bắt đầu. Lá này là hạt lửa: chưa phải kết quả, là cái muốn. |
| `tarot_an_phu_nguoc_kb.json` | la_an_phu | viec_nho_go_nut | 56 | Viết ra một lý do bạn đã bắt đầu việc này, rồi làm lại đúng một bước nhỏ nhất trong hôm na |
| `truong_phai.json` | diem | mo_ta | 50 | Mười ba ngày Dương Công kỵ trong năm. Lịch dân gian Việt ghi tháng 7 là mùng 8 và 29, áp c |
| `phongthuy_sach_ghi.json` | dieu | hoi | 49 | Đất quanh nhà cây cỏ không mọc được |
| `tarot_an_phu_nguoc_kb.json` | la_an_phu | trich_waite_1910_nguoc | 42 | Fall, decadence, ruin, perdition, to perish; also a certain clouded joy. |
| `nhan_tuong_lieu_trang.json` | than_the | y | 41 | Đầu là chủ của cả thân: nên tròn đầy, không nên khuyết, lệch, lõm, méo, mỏng. |
| `thanso_chaldean.json` | kep | en | 41 | It is a number of honour, of faith and self-confidence, of rise and fall; one's name will  |
| `nhan_tuong_sach_ghi.json` | dac_diem | ham_y | 40 | Nên chú ý đi chậm mà chắc ở những năm đầu, học thêm nghề cho vững. |
| `nhan_tuong_sach_ghi.json` | dac_diem | viec | 40 | Chọn một kỹ năng cho việc hiện tại và học đều 20 phút mỗi ngày trong tháng này. |
| `nhan_tuong_lieu_trang.json` | hoi_dap | y | 36 | Sợi mày dài không bằng lông mũi dài, lông mũi không bằng lông tai, lông tai không bằng xươ |
| `astro_east_west_bridge_kb.json` | cau_noi_v2 | diem_sang | 35 | Bạn tự đứng được khi không có ai đỡ, và người xung quanh dễ tin giao việc cho bạn. |
| `astro_east_west_bridge_kb.json` | cau_noi_v2 | nen_de_y | 35 | Nền vững dễ thành ôm hết, ít nhờ ai, tới lúc mệt mới nhận ra. |
| `astro_east_west_bridge_kb.json` | cau_noi_v2 | viec | 35 | Tuần này giao bớt một việc bạn vẫn tự làm cho người khác, và để họ làm theo cách của họ. |
| `bo_sung_so.json` | trang | nghia | 33 | Số 1 là số mở đầu dãy, gắn với ý chí, sự tự lập và vai trò đi trước. |
| `astro_east_west_bridge_kb.json` | cau_noi_v2 | tieu_de | 31 | Đông và Tây cùng nhìn năm mảng đời của bạn |
| `nhan_tuong_lieu_trang.json` | dang_dieu | y | 30 | Đi thì nên ngay thẳng, hiên ngang; không nên nghiêng lệch, cong gập người. |
| `gia_dinh_kb.json` | mang_cap | chu | 29 | Hai bạn dễ hiểu ý nhau. Điều cần giữ là đừng coi sự dễ ấy là đương nhiên: mỗi tuần một buổ |
| `kinhdich_legge.json` | que | que_tu | 29 | Khien (represents) what is great and originating, penetrating, advantageous, correct and f |
| `nhan_tuong_kb.json` | do_anh | mo | 29 | Chỗ tóc bắt đầu mọc, ngay giữa trán. Tóc mái che thì ước chỗ chân tóc. |
| `nhan_tuong_sach_ghi.json` | cung | y | 28 | Khoảng giữa hai mày sáng như gương: sách ghi là người học gì cũng thông. |
| `ke_hoach_thang_kb.json` | viec | viec_lam | 27 | Cập nhật hồ sơ và hỏi trước hai người đang làm ở nơi bạn nhắm tới. |
| `sao_han_kb.json` | sao | viec | 27 | Mỗi lần định nói chuyện người vắng mặt, đổi sang hỏi thẳng người đó. |
| `hoang_lich_kb.json` | than_sat | nghia | 26 | ân trạch, hợp việc ân nghĩa, cầu phúc |
| `nhan_tuong_lieu_trang.json` | cung | y | 25 | Cung Mệnh nằm giữa hai lông mày, trên gốc mũi; chỗ này sáng như gương thì học gì cũng thôn |
| `doanh_chu_quan_ly_kb.json` | dd | hoi | 24 | Việc nào em muốn được tự quyết từ đầu tới cuối? |
| `tarot_an_phu_nguoc_kb.json` | la_an_phu | trich_mathers_1888_nguoc | 22 | Persecution, Pursuits Voilence, Vexation, Cruelty, Tyranny |
| `phongthuy_kb.json` | co_thu | doi_song | 21 | Với nhà ở, 'sinh khí' có thể hiểu là nơi có nắng, gió nhẹ, cây cỏ tươi tốt, người ở thấy d |
| `battu_sach_ghi.json` | luc_than | y | 20 | Sách lấy Thiên Tài làm sao chỉ người cha — vì đó là sao đứng trên sao chỉ mẹ. |
| `nhan_tuong_lieu_trang.json` | khi_sac | y | 20 | Tai, mắt, miệng, mũi là cái ngọn của năm hành trong người; còn khí sắc là chỗ năm hành ấy  |
| `ky_mon_kb.json` | cach | viec | 19 | Việc mới dời sang giờ khác; giờ này rà lại thứ mình đang nắm (tiền đặt cọc, lời hứa, tài l |
| `tuvi_phi_hoa_kb.json` | vai_tro_sao | can_luu_y | 19 | Dễ ôm việc một mình vì sĩ diện, ngại nghe góp ý; thiếu người phụ tá thì dễ đuối. |
| `tuvi_phi_hoa_kb.json` | vai_tro_sao | goi_y | 19 | Xây một nhóm cố vấn nhỏ, chủ động xin phản biện trước quyết định lớn. |
| `tuvi_phi_hoa_kb.json` | vai_tro_sao | the_manh | 19 | Tổ chức, gánh vác, quy tụ người giỏi quanh mình. |
| `tuvi_phi_hoa_kb.json` | vai_tro_sao | vai_tro | 19 | Người điều phối, giữ khung chung cho cả nhóm. |
| `su_vu_chien_thuat_kb.json` | tinh_huong | chuan_bi_thuc_te | 18 | Chốt sẵn ngưỡng nhượng bộ tối đa và phương án thay thế trước khi vào bàn đàm phán. |
| `truong_phai.json` | diem | sach | 17 | Lịch vạn sự, lịch dân gian Việt Nam (truyền khẩu) |
| `nhan_tuong_lieu_trang.json` | than_the | ham_y | 16 | Nên chú ý sức và cân nặng: cổ gầy lộ gân xương nhiều khi là người đang hao sức, mà hao sức |
| `nhan_tuong_lieu_trang.json` | than_the | viec | 16 | Tuần này ăn đủ ba bữa đúng giờ; sụt cân không rõ lý do thì đi khám. |
| `chiem_tinh_du_bao_kb.json` | chu_de | viec | 15 | Ghi lại thu chi trong 30 ngày để thấy tiền thật sự đi đâu. |
| `nhan_tuong_lieu_trang.json` | dang_dieu | ham_y | 15 | Nên chú ý dáng đi: thẳng lưng, bước đều, mắt nhìn phía trước. |
| `nhan_tuong_lieu_trang.json` | dang_dieu | viec | 15 | Hôm nay khi đi bộ, để ý giữ lưng thẳng và bước đều trong năm phút đầu. |
| `battu_trich_thien_tuy_bo_chu.json` | ca_mau_thuc_chung | ten | 14 | Mệnh tạo Ngũ Đình Phương (Tòng Sát · Ấn hợp hoá Mộc) |
| `battu_trich_thien_tuy_bo_chu.json` | ca_mau_thuc_chung | tom_tat_bo_chu | 14 | Địa chi Hợi Mão Mùi hội Mộc lại thêm Dần, Ất Mộc lộ can; Đinh Hỏa Ấn bị Nhâm Thủy hợp hoá  |
| `bo_sung_sao.json` | trang | nghia | 14 | Sách đặt Tử Vi ở vị trí đứng đầu các chính tinh và dặn xét sao phụ đi kèm, vì Tử Vi một mì |
| `chi_tay_kb.json` | cung_tay | ham_y | 13 | Nên chú ý giữ thành quả công việc bền lâu, không chạy theo tiếng tăm nhất thời. |
| `chi_tay_kb.json` | cung_tay | viec | 13 | Mỗi quý ghi lại kết quả đã làm được và một kỹ năng cần học thêm. |
| `co_van_tam_tai_kb.json` | mach | ten | 13 | Công việc, chuyển hướng & mở lối riêng |
| `hoang_lich_kb.json` | tiet_khi | nghia | 13 | sâu bọ thức dậy, có tiếng sấm đầu mùa |
| `nhan_tuong_sach_ghi.json` | cung | ham_y | 13 | Nên chú ý giữ tiền chặt hơn ở những quãng thấy mình vội. |
| `nhan_tuong_sach_ghi.json` | cung | viec | 13 | Trước một khoản chi lớn, chờ một ngày rồi mới quyết. |
| `chiem_tinh_du_bao_kb.json` | moc_nha | moc_nha | 12 | Mộc tinh đi qua nhà 1: dễ được chú ý, tự tin hơn, hợp để bắt đầu điều mới cho bản thân. Nê |
| `chiem_tinh_du_bao_kb.json` | tho_nha | tho_nha | 12 | Thổ tinh đi qua nhà 1: điểm tốt là bạn chín chắn hơn, đặt lại mục tiêu cho bản thân và giữ |
| `doanh_chu_quan_ly_kb.json` | dd | de_y | 12 | Khi áp lực, bạn dễ tự làm hết thay vì chia việc. Báo trước với người quản lý phần nào bạn  |
| `doanh_chu_quan_ly_kb.json` | dd | lam_tot | 12 | Mục tiêu rõ, quyền quyết rõ, ít người can thiệp giữa chừng. |
| `doanh_chu_quan_ly_kb.json` | dd | manh | 12 | Bạn hợp nhận việc từ đầu tới cuối và tự quyết cách làm. |
| `doanh_chu_quan_ly_kb.json` | dd | trao_doi | 12 | Nói thẳng điều bạn cần quyết, kèm mốc báo kết quả. |
| `hoang_lich_kb.json` | nghi_ky | ten_goc | 12 | Phá thổ (động thổ việc mộ) |
| `nhan_tuong_lieu_trang.json` | cung | ham_y | 12 | Nên chú ý thói cau mày lo nghĩ và cách dùng của ông cha để lại. |
| `nhan_tuong_lieu_trang.json` | cung | viec | 12 | Việc tiền lớn của gia đình: bàn với ít nhất một người thân trước khi quyết. |
| `su_vu_chien_thuat_kb.json` | tinh_huong | sach | 12 | Cổ Kim Đồ Thư Tập Thành · Kỳ Môn Độn Giáp (Can yết) |
| `su_vu_chien_thuat_kb.json` | tinh_huong | y_nghia | 12 | Cung có cửa Hưu đại diện phía người mình đến gặp, cung can giờ là phía người đi gặp; cửa ê |
| `thanso_da_phai_kb.json` | theo_so | ung_dung | 12 | Tập trung dẫn dắt bằng gương làm thật, lắng nghe phản biện trước khi chốt. |
| `co_van_tam_tai_kb.json` | viec | can | 11 | giữ dòng tiền đều trong những tháng đầu chưa có lãi và quyết nhanh những việc nhỏ hằng ngà |
| `co_van_tam_tai_kb.json` | viec | can_bang | 11 | Tháng đều nhịp: làm phần chuẩn bị (giấy phép, nhà cung cấp, thiết kế, bán thử), chưa cần g |
| `co_van_tam_tai_kb.json` | viec | day_manh | 11 | Tháng thuận: ký thuê, nhập hàng đợt đầu và khai trương nếu phần chuẩn bị đã xong. |
| `co_van_tam_tai_kb.json` | viec | giu | 11 | Giữ quỹ dự phòng tối thiểu 6 tháng chi phí cửa hàng (thuê, lương, hàng tồn), tách khỏi tiề |
| `co_van_tam_tai_kb.json` | viec | phong_thu | 11 | Tháng nên đi chậm: chưa ký thuê dài hạn, chưa nhập hàng lớn; dùng thời gian rà số liệu và  |
| `co_van_tam_tai_kb.json` | viec | truoc_het | 11 | Tính chi phí cố định mỗi tháng và số tháng bạn chịu được khi chưa có lãi, rồi mới đi xem m |
| `thanso_chi_so_ten.json` | tu_duy | goi_y | 11 | Với việc lớn, hỏi ý một người trước khi chốt. |
| `thanso_chi_so_ten.json` | tu_duy | mat_toi | 11 | Quyết vội, bỏ qua thông tin người khác có. |
| `thanso_chi_so_ten.json` | tu_duy | xu_huong | 11 | Thường được mô tả là quyết nhanh, tự nghĩ ra cách của mình, ít hỏi ý người khác. |
| `thanso_hom_nay.json` | y_dinh | cau_hoi | 11 | Hôm nay có việc quan trọng ở chỗ làm? |
| `thanso_phillips_kb.json` | dinh_cao | can_chu_y | 11 | Nên chú ý: nếu cố níu kéo hiện trạng đã hết vai trò vì sợ thay đổi, bạn vẫn sẽ cảm nhận rõ |
| `thanso_phillips_kb.json` | dinh_cao | chu_de | 11 | Tự lập, khẳng định bản sắc và tách khỏi ràng buộc cũ |
| `thanso_phillips_kb.json` | dinh_cao | goi_y | 11 | Dám tự ra quyết định cho hướng đi của mình, tập trung xây năng lực lõi phù hợp với Số Chủ  |
| `thanso_phillips_kb.json` | dinh_cao | y_nghia | 11 | Đỉnh 1 (chỉ xuất hiện ở Kim Tự Tháp 1 hoặc 2) đánh dấu giai đoạn nỗ lực cá nhân mạnh mẽ và |
| `thanso_phillips_kb.json` | so_chu_dao | can_chu_y | 11 | Mặt tiêu cực cần chú ý: nếu bị đặt dưới áp lực gấp gáp kéo dài hoặc bị nghi ngờ sự chính t |
| `thanso_phillips_kb.json` | so_chu_dao | cot_loi | 11 | Số 2 là một trong những Số Chủ Đạo hiếm (chỉ xuất phát từ tổng 20). Bạn mang bản chất nhạy |
| `thanso_phillips_kb.json` | so_chu_dao | diem_manh | 11 | Trực giác tinh tường, trung thực, đáng tin cậy và khéo léo trong việc hóa giải xung đột. K |
| `thanso_phillips_kb.json` | so_chu_dao | nghe_phu_hop | 11 | Trợ lý điều hành, ngoại giao, công tác xã hội, giáo dục, nghệ thuật (hội họa, âm nhạc, viế |
| `thanso_phillips_kb.json` | so_chu_dao | ten | 11 | Số Chủ Đạo 2 · Người hòa giải giàu trực giác |
| `thanso_phillips_kb.json` | so_chu_dao | tu_soi | 11 | Gần đây bạn có đang bỏ qua cảm giác trực giác ban đầu để chiều theo lý lẽ của người khác r |
| `truong_phai.json` | diem | ten | 11 | Lịch âm dùng để lập lá số |
| `battu_sach_ghi.json` | luc_than | ham_y | 10 | Nên chú ý sớm tự lập và vẫn chủ động vun với cha. |
| `battu_sach_ghi.json` | luc_than | viec | 10 | Tuần này tự lo một việc mình vẫn định nhờ cha, rồi kể cho cha nghe. |
| `chiem_tinh_transit_kb.json` | tong_quan | diem_sang | 10 | Khi hiểu rõ điều mình thật sự cần, Thổ Tinh giúp bạn củng cố nền tảng, biến ý định thành k |
| `chiem_tinh_transit_kb.json` | tong_quan | nen_de_y | 10 | Cảm giác nặng nề, hụt hơi hay tiếc nuối khi phải buông bỏ một điều cũ là phản ứng tự nhiên |
| `chiem_tinh_transit_kb.json` | tong_quan | tieu_de | 10 | Ý nghĩa của Thổ Tinh vận hành |
| `chiem_tinh_transit_kb.json` | tong_quan | tom_tat | 10 | Thổ Tinh vận hành soi chiếu cách bạn tự cấu trúc thế giới và chỉ ra lĩnh vực đang được kiể |
| `chiem_tinh_transit_kb.json` | tong_quan | viec_ung_dung | 10 | Hãy quan sát kỹ lĩnh vực mà Thổ Tinh đang đi qua trong bản đồ sao của bạn, rà soát điều gì |
| `doanh_chu_quan_ly_kb.json` | hanh | tieu_de | 10 | Bù trục kiểm soát: số liệu và tiêu chuẩn |
| `doanh_chu_quan_ly_kb.json` | hanh | viec | 10 | Chọn 3 con số cả nhóm cùng nhìn mỗi tuần (doanh thu, chi phí, đơn lỗi) và một người giữ bả |
| `hoang_lich_kb.json` | truc | hop | 10 | xuất hành, gặp người, bắt đầu việc mới |
| `nhan_tuong_kb.json` | do_anh | ten | 10 | Gò má rộng nhất, bên trái ảnh |
| `nhan_tuong_lieu_trang.json` | tam_tuong | y | 10 | Mắt là mầm của lòng: mắt hiền thì lòng hiền, mắt dữ thì lòng dữ, mắt thanh thì lòng thanh. |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | viec | 10 | Giữ lối vào sáng, gọn, không để tủ cao hay giày dép chắn ngay cửa. |
| `phongthuy_tam_yeu.json` | nguyen_van_doi_chieu | ten | 10 | Sơ đồ Tam Yếu: Cửa – Chủ – Bếp |
| `phongthuy_tam_yeu.json` | nguyen_van_doi_chieu | tom_y_vi | 10 | Ba điểm quyết định của dương trạch là Cửa chính (lối khí vào), Phòng chủ (gian cao rộng là |
| `trach_nhat_hiep_ky_kb.json` | trich_co_thu | sach | 10 | Khâm Định Hiệp Kỷ Biện Phương Thư · Quyển 5 (dẫn Độn Giáp kinh) |
| `trach_nhat_hiep_ky_kb.json` | trich_co_thu | y_nghia | 10 | Ngày Bảo là can sinh chi, ngày Nghĩa là chi sinh can, ngày Chế là can khắc chi. |
| `co_van_tam_tai_kb.json` | viec | viec_nang | 9 | ký thuê mặt bằng, nhập hàng đợt đầu, khai trương |
| `doanh_chu_lich_kb.json` | thang_ca_nhan | thang_ca_nhan | 9 | Khởi phát — mở đầu việc mới |
| `giao_thoa_kb.json` | mon | mat | 9 | nhìn hoàn cảnh quanh bạn: việc, tiền, nhà, người |
| `ky_mon_kb.json` | can | loi | 9 | Một trong ba «kỳ» — can quý của bàn. Mềm, uyển chuyển, hợp việc cần khéo. |
| `nhan_tuong_lieu_trang.json` | khi_sac | ham_y | 9 | Nên chú ý: da trắng bệch mà bóng dầu thường là người thiếu ngủ, thiếu máu. |
| `nhan_tuong_lieu_trang.json` | khi_sac | viec | 9 | Ngủ đủ một tuần xem da có đổi không; vẫn trắng bệch, mau mệt thì đi khám. |
| `sao_han_kb.json` | sao | nghia | 9 | Dân gian xem là năm nên nói ít, nghe nhiều, giữ giấy tờ gọn gàng; chuyện miệng tiếng dễ to |
| `sao_han_kb.json` | sao | tu_soi | 9 | Chuyện nào gần đây bạn nói ra rồi ước gì chưa nói? |
| `thanso_chaldean.json` | goc | goi_y | 9 | Trong tuần này, trước một quyết định của nhóm, hãy hỏi ý kiến người ít lên tiếng nhất trướ |
| `thanso_chi_so_ten.json` | can_bang | goi_y | 9 | Trước khi trả lời người đang căng với mình, viết ra một câu: mình cần điều gì từ chuyện nà |
| `thanso_chi_so_ten.json` | can_bang | mat_toi | 9 | Dễ cãi để thắng thay vì để giải quyết. |
| `thanso_chi_so_ten.json` | can_bang | xu_huong | 9 | Khi gặp chuyện khó, cách thường được gợi ý là tự đứng ra, nói rõ mình muốn gì. |
| `thanso_chi_so_ten.json` | cau_noi | goi_y | 9 | Để ý mặt trái của việc hai phần giống nhau: dễ thiếu góc nhìn khác, nên hỏi ý một người ng |
| `thanso_chi_so_ten.json` | cau_noi | y_nghia | 9 | Hai con số cùng gốc nên không có khoảng cách cần nối — hai phần này thường đi cùng hướng. |
| `thanso_chi_so_ten.json` | tiem_thuc | goi_y | 9 | Khi gặp chuyện bất ngờ, đợi hết 10 phút rồi mới trả lời. |
| `thanso_chi_so_ten.json` | tiem_thuc | mat_toi | 9 | Phản ứng vội khi chưa rõ chuyện. |
| `thanso_chi_so_ten.json` | tiem_thuc | xu_huong | 9 | Được mô tả là dễ rối khi bị bất ngờ, cần người khác giúp nhìn lại tình hình. |
| `thanso_sach_co_dien.json` | sepharial | nghia | 9 | Sepharial (hệ Kabala, khác Pitago) đọc số 1 là sự hiện ra, khẳng định, phần chủ động. |
| `tuvi_phi_hoa_kb.json` | y_dinh_hoi | phi_tinh_xem | 9 | trục Huynh Đệ – Nô Bộc |
| `co_van_tam_tai_kb.json` | mach | diem_giu | 8 | Tránh quyết định chuyển việc chỉ vì bức xúc tức thời trong tháng có nhịp giữ sức; luôn giữ |
| `co_van_tam_tai_kb.json` | mach | diem_tua | 8 | Bám sát năng lực cốt lõi thuộc hành {hanh_can} và nhịp năm cá nhân số {nam_cn} để chọn đún |
| `doanh_chu_quan_ly_kb.json` | tinh_huong | goc_nhin | 8 | {ten} quen tự quyết và cần thấy tiêu chuẩn rõ trước khi nhận việc. Khi chỉ nhận lệnh mà kh |
| `doanh_chu_quan_ly_kb.json` | tinh_huong | mo_loi | 8 | “Anh / chị cần góc nhìn phản biện của em ở mục này. Mình chốt tiêu chuẩn đầu ra trước, các |
| `doanh_chu_quan_ly_kb.json` | tinh_huong | van_de | 8 | Người giỏi chuyên môn nhưng phản biện căng, khó góp ý |
| `doanh_chu_quan_ly_kb.json` | tinh_huong | viec | 8 | Giao mục tiêu và tiêu chuẩn, để người ấy tự chọn cách làm; góp ý riêng, không góp ý trước  |
| `gia_dinh_kb.json` | lop | nen | 8 | Giữ một việc nhỏ làm cùng nhau mỗi ngày, như bữa sáng hay mười phút đi bộ. |
| `gia_dinh_kb.json` | lop | y | 8 | Ngày sinh của hai người thuộc cặp hợp nhau: ở gần nhau hằng ngày thường thấy dễ chịu, ít p |
| `ke_hoach_thang_kb.json` | viec | cau_hoi | 8 | Tháng nào hợp để đổi việc? |
| `kinhdich_tra_loi.json` | xu_huong | y | 8 | lời hào mở đường: làm là hợp thời |
| `nhan_tuong_kb.json` | chuong | mo_ta | 8 | Ba phần mặt, dáng mặt theo năm hành, xương thịt, sắc tổng. Đọc miễn phí. |
| `phongthuy_huyen_khong.json` | sao_doi_thuong | goi | 8 | sao của trí tuệ và đi lại |
| `phongthuy_huyen_khong.json` | sao_doi_thuong | mat_sang | 8 | sáng ý, học hành, giao tiếp, duyên lành |
| `tuvi_tro_luc_kb.json` | cap | canh_bao_sat | 8 | Cần thống nhất ranh giới trách nhiệm rõ ngay từ đầu để tránh bất đồng giữa chừng khi áp lự |
| `tuvi_tro_luc_kb.json` | cap | don_tinh | 8 | Có người phụ giúp từng chặng nhưng khâu quyết định cuối và giữ nhịp chung vẫn dễ dồn về ta |
| `tuvi_tro_luc_kb.json` | cap | du_doi | 8 | Mảng này có người đồng hành và phụ việc rõ ràng: việc lớn nên chia vai và chốt đầu mối sớm |
| `tuvi_tro_luc_kb.json` | cap | giap | 8 | Hai cung kề bên cùng nâng đỡ cho mảng này: bạn ít khi phải xoay xở đơn độc, xung quanh có  |
| `chi_tay_tay_kb.json` | khong_dua_vao | ten | 7 | Phần sách gọi tên từng chứng đau và mốc thời gian theo đường Thuỷ Tinh (đường sức khoẻ, He |
| `gia_dinh_kb.json` | nguoi | nguoi_lon | 7 | Dân gian coi năm nay là năm Tam tai thứ {n} của tuổi này, hay nhắc chậm lại với việc lớn.  |
| `gia_dinh_kb.json` | nguoi | tre_em | 7 | Dân gian coi năm nay là năm Tam tai thứ {n} của tuổi con, hay nhắc để mắt hơn khi con đi l |
| `gia_dinh_kb.json` | viec | diem_sang | 7 | Giao cho nhau những việc lớn cần bàn chung (tiền nhà, việc học của con); hai bạn thường ch |
| `gia_dinh_kb.json` | viec | nen_de_y | 7 | Khoản chi lớn hoặc quyết định đổi việc, đổi nhà: hẹn bàn sau một đêm, mỗi người viết ra ha |
| `nam_tong_quan_kb.json` | quan_he_nam | loi | 7 | Năm cùng con giáp. Dân gian hay nhắc giữ nếp, làm việc lớn có kế hoạch rõ; nhiều người vẫn |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | nhan | 7 | Khảo sát đủ 23 dấu hiệu |
| `thoi_gian_lop_kb.json` | con_giap | loi | 7 | Dân gian xem là tháng dễ gặp người cùng chí hướng. Hợp rủ thêm người làm chung, nhận lời h |
| `tuvi_tro_luc_kb.json` | cap | nhan_doi_song | 7 | Cơ hội & người dẫn lối |
| `chu_y_kb.json` | mang | nhan_vien | 6 | quyền chi tiền và quyền ghi sổ nằm trong tay một người, khoản thu chi không có chứng từ, v |
| `doanh_chu_cam_nang_kb.json` | checklist_loan_dau_cua_hang | checklist_loan_dau_cua_hang | 6 | Trước cửa thoáng: vỉa hè rộng, không bị trạm biến áp, cột điện, gốc cây to hay biển báo ch |
| `doanh_chu_cam_nang_kb.json` | loan_dau | cau | 6 | Trước cửa thoáng: vỉa hè rộng, không bị trạm biến áp, cột điện, gốc cây to hay biển báo ch |
| `doanh_chu_cam_nang_kb.json` | loan_dau | vi_sao | 6 | Sách xưa gọi khoảng trước cửa là minh đường — nơi khí (và khách) tụ lại trước khi vào nhà. |
| `doanh_chu_quan_ly_kb.json` | ke_hoach | vi_sao | 6 | Con giáp xung nhau hoặc cả hai cùng quen làm người quyết. |
| `gia_dinh_kb.json` | cap | noi_dung | 6 | Dân gian xếp hai tuổi này cùng một nhóm tam hợp. Hai người thường dễ cùng nhìn một hướng,  |
| `gia_dinh_kb.json` | cap | tieu_de | 6 | Hai tuổi tam hợp: dễ đồng lòng |
| `gia_dinh_kb.json` | nhip_cap | noi_dung | 6 | {t} trên {n} cách xem cho thấy hai người thuận nhau, không cách nào báo trái nhịp. |
| `hoang_lich_kb.json` | ly_thuan_phong | nghia | 6 | mọi việc yên ổn, đi về bình an |
| `ke_hoach_thang_kb.json` | viec | ranh_gioi | 6 | Đây không phải lời khuyên đầu tư. |
| `kinhdich_doi_song.json` | luc_thu | doi_thuong | 6 | việc đi kèm niềm vui, tiệc tùng, được người có thiện cảm giúp |
| `kinhdich_doi_song.json` | luc_thu | y | 6 | chuyện vui, chuyện tốt lành, có người quý giúp |
| `nhan_tuong_do_hinh.json` | do_hinh | mo_ta | 6 | Hình này chia gương mặt thành các cung, mỗi cung là một mảng đời: tiền bạc, anh em, nhà cử |
| `nhan_tuong_kb.json` | buoc | goi_y | 6 | Đứng cách gương một sải tay, ánh sáng ban ngày, mặt mộc, tóc vén lên. |
| `nhan_tuong_kb.json` | khi_sac | loi | 6 | Vùng da ngả xanh xám thường đi với mệt mỏi và căng thẳng kéo dài. Ngủ sớm hơn hai tuần rồi |
| `nhan_tuong_kb.json` | khi_sac | y | 6 | Sách xưa: sắc xanh là khí gan bị nén — thường do nén giận, thức khuya, nghĩ nhiều. |
| `nhan_tuong_lieu_trang.json` | bo_vi | ten | 6 | Về già mày không có sợi dài |
| `nhan_tuong_lieu_trang.json` | hoi_dap | ham_y | 6 | Người xưa nhìn sắc mặt để nhắc: sạm, xanh, đục lâu ngày là lúc cần xem lại sức mình. |
| `nhan_tuong_lieu_trang.json` | hoi_dap | viec | 6 | Thấy sắc mặt mình xấu kéo dài vài tuần thì đi khám tổng quát. |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | cau_chat | 6 | Cửa chính nhà tôi quay hướng hiện tại có hợp tuổi tôi không? |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | mo_ta | 6 | So hướng cửa với tuổi của bạn, kèm việc nên làm. |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | tieu_de | 6 | Cửa chính quay hướng này có hợp với tôi không? |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | vi_sao | 6 | Bát trạch chia tám hướng thành bốn hướng hợp và bốn hướng kém theo cung phi (mệnh quái) củ |
| `phongthuy_huyen_khong.json` | sao | y_vuong | 6 | văn chương, danh tiếng, đào hoa tốt |
| `phongthuy_huyen_khong.json` | sao_doi_thuong | mat_toi | 6 | trôi nổi, lạnh lẽo, hao vì tình cảm |
| `su_vu_chien_thuat_kb.json` | tinh_huong | mo_ta | 6 | Bàn điều khoản hợp tác, chào giá dịch vụ, gặp khách hàng lớn hoặc thương lượng quyền lợi. |
| `su_vu_chien_thuat_kb.json` | tinh_huong | ten | 6 | Đàm phán thương vụ · Gặp đối tác |
| `thanso_da_phai_kb.json` | trich_co_dien | theo_so | 6 | If your name digit or birth vibration is 3, to be a perfect character you must express the |
| `astro_east_west_bridge_kb.json` | cau_noi_v2 | cau_hoi | 5 | Tôi đứng vững tới đâu khi một mình gánh việc? |
| `battu_sach_ghi.json` | tinh_net | ham_y | 5 | Nên chú ý lúc mình khăng khăng một ý, và lúc thấy ganh với người khác. |
| `battu_sach_ghi.json` | tinh_net | viec | 5 | Tuần này thử làm theo ý người khác một lần ở việc nhỏ, xem kết quả ra sao. |
| `chiem_tinh_du_bao_kb.json` | cham_tinh_chat | co_xat_truong_thanh | 5 | Mộc tinh đẩy điểm này lớn lên nhanh: có cơ hội nhưng dễ ôm quá sức. |
| `chiem_tinh_du_bao_kb.json` | cham_tinh_chat | hoi_tu | 5 | Mộc tinh chập đúng điểm này: thời gian mở rộng rõ nhất của năm cho điều điểm này đại diện. |
| `chiem_tinh_du_bao_kb.json` | cham_tinh_chat | thuan_nhip | 5 | Mộc tinh mở cửa nhẹ nhàng ở điểm này: chủ động thì dễ có kết quả. |
| `chiem_tinh_du_bao_kb.json` | chu_de | mo_ta | 5 | Nhà 2 nói về tiền bạn tự làm ra và cách giữ tiền; nhà 8 nói về tiền chung, vay nợ, đầu tư  |
| `chiem_tinh_du_bao_kb.json` | chu_de | ranh_gioi | 5 | Đây là nhịp gợi ý theo chiêm tinh, không phải lời khuyên đầu tư hay tài chính; quyết định  |
| `chiem_tinh_nhip_thang_kb.json` | nhip | y | 5 | Tháng có tín hiệu thuận cho mảng này: nên chủ động gặp người, đề xuất, thử điều mới. |
| `doanh_chu_cam_nang_kb.json` | phuong_vi_thi_truong | nganh_bo_tro | 5 | Tài chính, cơ khí chính xác, thiết bị, vận hành chuỗi quy chuẩn, dịch vụ quản trị |
| `doanh_chu_quan_ly_kb.json` | hanh | cach_do | 5 | Sau 4 tuần: bảng số có được cập nhật đủ 4 lần không. |
| `hoang_lich_kb.json` | nghi_ky | luu_y | 5 | Bệnh cần khám thì đi ngay, không chờ ngày đẹp; sách lịch chỉ là tập quán chọn ngày cho việ |
| `hoang_lich_kb.json` | quan_he_tuoi | nghia | 5 | ngày xung tuổi bạn — việc lớn nên cân nhắc thêm hoặc chọn ngày khác |
| `nhan_tuong_lieu_trang.json` | tam_tuong | ten | 5 | Nghĩ khuất tất, khoé miệng xanh |
| `nhantuong_ngu_hanh_va_co_thu.json` | ngu_hanh_bridges | dac_diem | 5 | Trán rộng tròn, tai lớn dày, vùng cằm và nhân trung đầy đặn; ánh nhìn sâu và điềm tĩnh. |
| `nhantuong_ngu_hanh_va_co_thu.json` | ngu_hanh_bridges | mat_tich_cuc | 5 | Sâu sắc, khéo thích nghi, giàu trực giác và khả năng lắng nghe; càng gặp hoàn cảnh khó càn |
| `nhantuong_ngu_hanh_va_co_thu.json` | ngu_hanh_bridges | mat_tieu_cuc_can_chu_y | 5 | Nên chú ý: khi mất cân bằng dễ rơi vào lo âu, do dự kéo dài, ngại đối đầu trực diện hoặc t |
| `phongthuy_hoi_gi_kb.json` | cau_hoi | chung | 5 | Hướng cửa hợp hay không tuỳ tuổi từng người: mỗi người có bốn hướng hợp và bốn hướng kém h |
| `phongthuy_huyen_khong.json` | sao | y_suy | 5 | phiêu bạt, hao tổn do tình cảm |
| `thanso_da_phai_kb.json` | theo_so | nhan | 5 | Tổ chức & quản trị nguồn lực |
| `thanso_do_thi.json` | quy_tac_dien_dat | noi_dung | 5 | Dùng lời đời thường, ẩn dụ gần gũi; thuật ngữ phải kèm giải thích ngắn. |
| `thoi_gian_lop_kb.json` | con_giap | nhan | 5 | Tháng {chi_thang} tam hợp với tuổi {chi_tuoi} |
| `trach_nhat_hiep_ky_kb.json` | ngu_loai_nhat | y_nghia | 5 | Sách dẫn Hoài Nam Tử: ngày Bảo hợp việc nuôi dưỡng, vun đắp cho mọi thứ lớn lên — ngày nay |
| `tuoi_dan_gian_kb.json` | han_nam | nghia | 5 | phương của năm — truyền thống khuyên không động thổ, đào móng lớn ở phương này |
| `tuong_do_anh_kb.json` | nhan_tuong | mat_tich_cuc | 5 | Perceptive, adaptable, and calm under pressure; listens deeply and finds flexible paths th |
| `tuong_do_anh_kb.json` | nhan_tuong | mat_tieu_cuc | 5 | Watch for lingering hesitation, quiet worry, or withdrawing emotionally instead of voicing |
| `tuong_menh_doi_chieu_kb.json` | saint_germain_1897 | nguyen_van_en | 5 | It represents will-power, self-reliance, domineering spirit. |
| `tuong_menh_doi_chieu_kb.json` | saint_germain_1897 | ten | 5 | Ngón cái — Ý chí và sự tự lực |
| `tuong_menh_doi_chieu_kb.json` | saint_germain_1897 | y_ung_dung | 5 | Sách gắn ngón cái với ý chí, sự tự lực, có khi là tính muốn làm chủ người khác. Nên chú ý  |
| `battu_doi_song_kb.json` | ngoai_cach | tieu_de | 4 | Một cách đọc khác: đi theo thế mạnh {hanh} |
| `battu_doi_song_kb.json` | ngoai_cach | y | 4 | Lá số của bạn gần như dồn hết về một phía: {hanh}, cũng là phần của chính bạn. Với lá số n |
| `chiem_tinh_du_bao_kb.json` | nhip | y | 4 | Tháng dễ mở thêm cơ hội ở mảng này: nên chủ động gặp người, đề xuất, thử điều mới. |
| `chiem_tinh_noi_bat_kb.json` | nguyen_to | diem_sang | 4 | Bù lại, bạn ít bốc đồng, làm việc gì cũng có cân nhắc. |
| `doanh_chu_cam_nang_kb.json` | bo_tri_cua_hang_buon_ban | nguyen_tac_quay_thu_ngan | 4 | Quầy thu ngân đặt tại góc tĩnh vững có tường tựa sau lưng, ưu tiên vùng đón sao Hướng vượn |
| `doanh_chu_cam_nang_kb.json` | bo_tri_van_phong_chu | nguyen_tac_4_diem | 4 | Thế ngồi Hậu chẩm vững chãi: sau lưng ghế Chủ cơ sở phải là tường kín hoặc tủ hồ sơ cao ki |
| `doanh_chu_cam_nang_kb.json` | mui_nhon_kinh_doanh | chien_luoc | 4 | Thế mạnh tự nhiên của bạn là tạo sự khác biệt bằng chất lượng sản phẩm, trải nghiệm khách  |
| `doanh_chu_cam_nang_kb.json` | mui_nhon_kinh_doanh | rui_ro_can_giu | 4 | Dễ lan man quá nhiều ý tưởng mới cùng lúc; cần chốt quy trình đóng gói chuẩn trước khi nhâ |
| `doanh_chu_cam_nang_kb.json` | mui_nhon_kinh_doanh | ten | 4 | Mũi nhọn Sản phẩm mới, Dịch vụ chuyên sâu & Truyền thông sáng tạo (Thực Thương dẫn Tài) |
| `doanh_chu_lich_kb.json` | muc_tieu | mo_ta | 4 | Ưu tiên mở kênh bán hàng, tăng sản lượng và chốt hợp tác mới. |
| `doanh_chu_mat_bang_kb.json` | khu | nen_chu_y | 4 | Giữ lối đi trước quầy thông thoáng, lưng quầy có tường hoặc vách tựa vững; tránh đặt ngay  |
| `doanh_chu_mat_bang_kb.json` | khu | ten | 4 | Quầy thu ngân / Khu chốt đơn |
| `doanh_chu_mat_bang_kb.json` | khu | thuan_loi | 4 | Đặt quầy thu ngân hoặc bàn giao dịch ở phía {phuong} của mặt bằng: phía này đang có sao th |
| `doanh_chu_quan_ly_kb.json` | ke_hoach | tieu_de | 4 | Đặt quy ước trao đổi với {ten} |
| `doanh_chu_quan_ly_kb.json` | ke_hoach | viec | 4 | Hai bên dễ đối chọi thẳng khi bàn việc. Chốt trước: ai quyết phần nào, việc lớn trao đổi b |
| `doanh_chu_quan_ly_kb.json` | ke_hoach_mau | tieu_de | 4 | Bù trục mỏng nhất của nhóm |
| `doanh_chu_quan_ly_kb.json` | ke_hoach_mau | y | 4 | Chọn một thói quen nhỏ cho hành nhóm đang thiếu. |
| `hoan_canh_kb.json` | cau_theo_khai | som_muon | 4 | Tình duyên có lận đận không, có nên tiến tới hôn nhân sớm? |
| `hoan_canh_kb.json` | luan_theo_khai | ten | 4 | Người ấy, bạn đời sau này |
| `ky_mon_kb.json` | cua | viec | 4 | Ra ngoài thì để ví, điện thoại ở túi trong; việc cần bàn nhẹ nhàng dời sang giờ khác. |
| `nhan_tuong_lieu_trang.json` | dang_dieu | ten | 4 | Sáu dáng đi sách không ưa |
| `phongthuy_tam_yeu.json` | cong_cu | y | 4 | Nhà một sân, một lớp: sách xét Cửa – Chủ – Bếp như phần trên, không đếm sao theo lớp. |
| `sao_han_kb.json` | hoi_dap | dap | 4 | Theo tuổi mụ (năm xem − năm sinh âm lịch + 1) và giới tính; chín sao xoay vòng từ tuổi 10, |
| `tuoi_dan_gian_kb.json` | hoang_oc | nghia | 4 | cung tốt, nhà cửa yên ổn |
| `tuoi_dan_gian_kb.json` | kim_lau | nghia | 4 | dân gian cho là ảnh hưởng tới chính người đứng tên làm nhà / cô dâu |
| `tuvi_hai_nguoi_kb.json` | tieu_de | binh_hoa | 4 | Bản mệnh giống nhau, dễ hiểu ý |
| `tuvi_phi_hoa_kb.json` | hoa | y | 4 | Hoá Lộc khi bay đi: mảng nguồn đem thuận lợi, cơ hội, niềm vui tới mảng đích. Thuận dễ làm |
| `tuvi_phi_hoa_kb.json` | phoi_hop_phai | noi_dung | 4 | Nam phái thường đọc nền của lá số: Mệnh, Cục, vòng Thái Tuế, Tuần Triệt. Phi tinh thường đ |
| `tuvi_tan_bien_nam_phai.json` | quy_tac_nam_phai | mat_tich_cuc | 4 | Thiên Tướng (Ấn tinh) đứng tại Mệnh hoặc Tài Bạch được Thiên Lương (Ấm tinh) và sao Lộc (T |
| `tuvi_tan_bien_nam_phai.json` | quy_tac_nam_phai | mat_tieu_cuc_can_chu_y | 4 | Nên chú ý: nếu quá quen dựa vào sự bảo bọc sẵn có mà thiếu tính chủ động kiểm tra chi tiết |
| `tuvi_tan_bien_nam_phai.json` | quy_tac_nam_phai | nghia_doi_thuong | 4 | Bạn có điểm tựa tốt về uy tín và người nâng đỡ tài chính, nhưng vẫn nên tự nắm rõ sổ sách  |
| `tuvi_tan_bien_nam_phai.json` | quy_tac_nam_phai | ten | 4 | Tài Ấm Giáp Ấn tại Mệnh hoặc Tài Bạch |
| `battu_ban_do_kb.json` | source | source | 3 | Tam Mệnh Thông Hội (Vạn Dân Anh, đời Minh) — thiên «論遁月時» (năm gốc, tháng mầm, ngày hoa, g |
| `chiem_tinh_nhip_thang_kb.json` | chu_de_them | viec | 3 | Giữ giờ ngủ và giờ dậy cố định trong 30 ngày. |
| `chiem_tinh_noi_bat_kb.json` | pham_chat | diem_sang | 3 | Bù lại, bạn ít khởi động vội, hay vào cuộc đúng lúc. |
| `co_van_tam_tai_kb.json` | goi_y_nang_bac | nhan | 3 | Thêm giờ sinh & nơi sinh để mở lớp Tử vi 12 cung & Kỵ chuyển Kỵ |
| `co_van_tam_tai_kb.json` | viec | ten | 3 | mở quán ăn, quán cà phê |
| `doanh_chu_gop_von_kb.json` | dieu_le | noi_dung | 3 | Thống nhất một ngưỡng (ví dụ một tỉ lệ vốn lưu động hằng tháng): khoản chi hoặc hợp đồng v |
| `doanh_chu_gop_von_kb.json` | dieu_le | tieu_de | 3 | Hai người cùng duyệt khoản chi lớn |
| `doanh_chu_gop_von_kb.json` | lam | nen_de_y | 3 | Người nghiêng về khâu này dễ mở nhiều việc cùng lúc hoặc lạc quan về dòng tiền; nên có ngư |
| `doanh_chu_gop_von_kb.json` | lam | ten | 3 | Mở thị trường, bán hàng, đối ngoại |
| `doanh_chu_mat_bang_kb.json` | khu | thuan_loi_bt | 3 | Đặt quầy thu ngân hoặc bàn giao dịch ở phía {phuong} — phía hợp với mệnh của chủ cơ sở ({d |
| `gia_dinh_kb.json` | viec_chung | mo_ta | 3 | Ngày hợp việc, không xung tuổi ai trong nhà (cưới, về nhà mới, khai trương…). |
| `hoang_lich_kb.json` | ky_dan_gian | nghia | 3 | ngày 3, 7, 13, 18, 22, 27 âm lịch — dân gian thường tránh cưới hỏi, khai trương |
| `ke_hoach_thang_kb.json` | viec | ten | 3 | Ký hợp đồng, bàn lương, chốt việc lớn |
| `kinhdich_doi_song.json` | muc | ket_luan | 3 | Việc này đang có đà. Làm tới, nhưng làm cho đúng cách. |
| `nam_tong_quan_kb.json` | theo_tuoi | sinh | 3 | Can năm sinh can tuổi bạn — năm có lực đỡ: được góp ý, được hỗ trợ khi chịu hỏi. |
| `nhan_tuong_lieu_trang.json` | tam_tuong | ham_y | 3 | Nên chú ý điều mình nghĩ hằng ngày: nghĩ ngay thì mặt cũng nhẹ. |
| `nhan_tuong_lieu_trang.json` | tam_tuong | viec | 3 | Hôm nay làm một việc tử tế nhỏ mà không kể với ai. |
| `sao_han_kb.json` | hoi_dap | hoi | 3 | Có cần làm lễ đầu năm vì sao hạn không? |
| `tuvi_ban_do_kb.json` | source | source | 3 | Tử Vi Đẩu Số Toàn Thư — mười hai cung và tam phương tứ chính |
| `tuvi_hai_nguoi_kb.json` | goi_y | gia_dinh | 3 | Báo trước cho nhau những khoản góp chung của gia đình. |
| `tuvi_hai_nguoi_kb.json` | goi_y | sep | 3 | Có vướng mắc thì nói sớm, kèm cách xử lý bạn đề xuất. |
| `tuvi_phi_hoa_kb.json` | nhip_3_thang | mo_ta | 3 | Tháng có tín hiệu thuận ở mảng đang xem: hợp bắt đầu, mở rộng, gặp gỡ. |

## Trường đọc một phần (40 trường còn nhiều câu nhất)

| Tệp | Mục | Trường | Chưa đọc / tổng |
|---|---|---|---:|
| `kinhdich_truyen_nghia.json` | que | trinh | 973 / 1062 |
| `kinhdich_truyen_nghia.json` | que | dich | 713 / 1079 |
| `tuvi_trung_chau_cung.json` | tinh_he_cung | ten | 460 / 660 |
| `tuvi_trung_chau_cung.json` | tinh_he_cung | y_chinh | 460 / 660 |
| `tuvi_phi_hoa_luong_672.json` | tuong | y_chinh | 384 / 575 |
| `kinhdich_truyen_nghia.json` | que | chu | 277 / 695 |
| `battu_ngay_gio.json` | muc | y | 89 / 120 |
| `nhantuong_ngu_hanh_va_co_thu.json` | quy_tac_co_thu | y | 73 / 81 |
| `nhan_tuong_sach_ghi.json` | dac_diem | y | 66 / 68 |
| `phongthuy_sach_ghi.json` | dieu | y | 66 / 124 |
| `nhan_tuong_kieu_hinh.json` | kieu | y | 65 / 117 |
| `tu_dien.json` | muc | de_hieu | 63 / 237 |
| `tuvi_sach_ghi.json` | muc | y | 63 / 520 |
| `phongthuy_tam_yeu.json` | nha | y | 62 / 64 |
| `phongthuy_sach_ghi.json` | dieu | tieu_de | 61 / 118 |
| `chiem_tinh_hanh_tinh_cung_kb.json` | hanh_tinh | diem_sang | 59 / 156 |
| `chiem_tinh_hanh_tinh_cung_kb.json` | hanh_tinh | viec_ung_dung | 59 / 156 |
| `phongthuy_tam_yeu.json` | minh_kinh | y | 54 / 68 |
| `tuvi_sach_ghi.json` | muc | ham_y | 52 / 305 |
| `tuvi_sach_ghi.json` | muc | viec | 52 / 305 |
| `chiem_tinh_hanh_tinh_cung_kb.json` | hanh_tinh | nen_de_y | 51 / 147 |
| `thanso_hom_nay.json` | noi_dung | cach_lam | 51 / 99 |
| `thanso_hom_nay.json` | noi_dung | tu_soi | 51 / 99 |
| `battu_ngay_gio.json` | muc | ham_y | 50 / 62 |
| `battu_ngay_gio.json` | muc | viec | 50 / 62 |
| `phongthuy_tam_yeu.json` | nha | ham_y | 50 / 52 |
| `phongthuy_tam_yeu.json` | nha | viec | 50 / 52 |
| `tuvi_hai_nguoi_kb.json` | cau | nen | 50 / 120 |
| `tuvi_hai_nguoi_kb.json` | cau | y | 50 / 120 |
| `tuvi_y_bo_sung.json` | muc | loi_doi_thuong | 50 / 200 |
| `tuvi_y_bo_sung.json` | muc | viec_nen_lam | 50 / 200 |
| `chiem_tinh_hanh_tinh_nha_kb.json` | hanh_tinh | diem_sang | 47 / 120 |
| `chiem_tinh_hanh_tinh_nha_kb.json` | hanh_tinh | nen_de_y | 47 / 120 |
| `chiem_tinh_hanh_tinh_nha_kb.json` | hanh_tinh | viec_ung_dung | 47 / 120 |
| `phongthuy_huyen_khong.json` | to_hop_81 | y | 47 / 142 |
| `phongthuy_sach_ghi.json` | dieu | ham_y | 45 / 87 |
| `phongthuy_sach_ghi.json` | dieu | viec | 45 / 87 |
| `hoan_canh_kb.json` | chuong | noi_dung | 43 / 108 |
| `hoan_canh_kb.json` | chuong | tieu_de | 43 / 108 |
| `hoan_canh_kb.json` | lech_khai | thay | 40 / 66 |
