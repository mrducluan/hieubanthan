// NHAP-BUOC — chữ màn nhập từng câu của ba bản Hàn, Hoa phồn thể, Hoa giản thể. Năm trước, rồi tháng, ngày, đúng lối viết của người đọc.
import type { ChuBuoc } from "@/lib/chu/nhap-buoc";

const KHONG = { tinh_trang: { hoi: "", ten: "" }, con_cai: { hoi: "", ten: "" }, cong_viec: { hoi: "", ten: "" } };   // ba bản này chưa hỏi hoàn cảnh
const CANH_HAN = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

const KO: ChuBuoc = {
  thuTu: ["nam", "thang", "ngay"],
  gioiTinh: { hoi: "여자인가요, 남자인가요?", phu: "태어난 때가 같아도 남녀에 따라 대운의 방향이 달라요." },
  phuGioiTinhPt: "", ngay: { hoi: "언제 태어났나요?", phu: "" },
  gio: { hoi: "몇 시에 태어났나요?", phu: "대략이어도 괜찮아요. 칸 아래에 십이지시를 적어 두었어요." }, phuGioPhut: "",
  noi: { hoi: "어디에서 태어났나요?", phu: "몇 글자만 입력하면 목록이 나와요." }, ten: { hoi: "", phu: "" }, xong: { hoi: "이제 다 됐어요", phu: "아래 내용이 맞는지 확인해 주세요." }, hoanCanhPhu: "", hoanCanh: KHONG,
  nu: "여자", nam: "남자", duong: "양력", am: "음력", loaiLich: "양력·음력 선택", o: { ngay: "일", thang: "월", nam: "년" }, goO: { ngay: "태어난 날 입력", thang: "태어난 달 입력", nam: "태어난 해 입력" },
  buoi: ["새벽", "오전", "오후", "저녁"], cau: (i, n) => `${i}/${n}`, quayLai: "이전 질문으로", tiepTuc: "계속", boQua: "건너뛰기", rieng: "",
  ngayAria: (d) => `${d}일`, thangAria: (m) => `${m}월`, thangO: (m) => `${m}월`, namAria: (y) => `${y}년`, khoang: (a, b) => `${a}년부터 ${b}년까지`,
  gioO: (h) => `${h}시`, gioAria: (h, c) => `${h}시, ${c}시`, canh: ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"],
  gioTy: "자시는 두 칸이에요. 자정 전이면 23시, 자정이 지났으면 0시를 눌러 주세요.", khongBietGio: "시간을 몰라요", bietPhut: "분까지 알아요", nhanPhut: "태어난 시각(시와 분)", xongPhut: "확인",
  noiDayDu: "도시 이름 입력", nhanNoi: "태어난 곳 입력", goiYNoi: "도시 이름", xoa: "지우기", chamNhanh: "바로 고르기", yBan: "혹시 이곳인가요?", dsNoi: "태어난 곳 목록",
  khongCoNoi: "찾는 곳이 없어요. 가까운 큰 도시 이름을 입력해 보세요.", loiNoi: "지금은 찾을 수 없어요. 잠시 뒤 다시 입력해 주세요.", khongThay: "목록에 없나요? 시간대로 고르기", truocThuoc: (q) => q,
  daChon: "입력한 내용, 누르면 고칠 수 있어요", sua: (x) => `수정: ${x}`, sangForm: "한 화면에서 모두 입력하기",
  loiToiDa: (am, n) => `${am ? "음력" : "양력"}은 ${n}일까지만 있어요.`, loiThang: "12월까지만 있어요.", loiKhongCo: (d, m, y, am) => `${am ? "음력 " : ""}${y}년 ${m}월 ${d}일은 없는 날짜예요. 다시 확인해 주세요.`, loiThieu: "연, 월, 일을 모두 입력해 주세요.",
  nhuan: (y, m) => `음력 ${y}년에는 ${m}월이 두 번 있어요. 어느 달에 태어났나요?`, nhuanPhu: "윤달이라는 말이 없었다면 평달을 고르세요.", thangNhuan: (m, n) => `${n ? "윤" : "평"}${m}월`,
  khongRo: "시간 모름", khoangGio: (h) => `${h}시쯤`, ngayTat: (t, am) => `${am ? "음력 " : ""}${t.nam}년 ${t.thang}월 ${t.ngay}일`, noiSinh: "태어난 곳", chuaKe: "",
  xt: { nhan: (y) => `나의 ${y}년`, thu: (n) => `9년 주기의 ${n}번째 해예요. `, nguon: "수비학 기준이에요.", mo: "나의 9년 흐름 보기",
    nhay: "지난 해를 눌러 실제로 그랬는지 비교해 보세요. ", o: (y, so, c) => `${y}년: ${so}번째 해, ${c}`, nay: "올해", qua: "지난 해", toi: "다가올 해" },
};

const ZH_HANT: ChuBuoc = {
  thuTu: ["nam", "thang", "ngay"],
  gioiTinh: { hoi: "你是女生還是男生？", phu: "同一個時辰出生，男女的大限走向不同。" }, phuGioiTinhPt: "",
  ngay: { hoi: "你是哪一天出生的？", phu: "" }, gio: { hoi: "你是幾點出生的？", phu: "大概的時間也可以。只記得時辰，就點標著那個時辰的格子。" }, phuGioPhut: "",
  noi: { hoi: "你在哪裡出生？", phu: "輸入幾個字，再從清單裡選。" }, ten: { hoi: "", phu: "" }, xong: { hoi: "資料都填好了", phu: "請確認下面的內容。" }, hoanCanhPhu: "", hoanCanh: KHONG,
  nu: "女", nam: "男", duong: "國曆", am: "農曆", loaiLich: "選擇國曆或農曆", o: { ngay: "日", thang: "月", nam: "年" }, goO: { ngay: "輸入出生日", thang: "輸入出生月份", nam: "輸入出生年份（西元）" },
  buoi: ["凌晨", "上午", "下午", "晚上"], cau: (i, n) => `${i}/${n}`, quayLai: "回到上一題", tiepTuc: "繼續", boQua: "跳過", rieng: "",
  ngayAria: (d) => `${d} 日`, thangAria: (m) => `${m} 月`, thangO: (m) => `${m} 月`, namAria: (y) => `${y} 年`, khoang: (a, b) => `${a} 年到 ${b} 年`,
  gioO: (h) => `${h} 時`, gioAria: (h, c) => `${h} 時，${c}時`, canh: CANH_HAN, gioTy: "子時有兩格：午夜前出生點 23 時，午夜後出生點 0 時。",
  khongBietGio: "不知道時辰", bietPhut: "我知道幾分", nhanPhut: "出生的時間（時與分）", xongPhut: "完成",
  noiDayDu: "輸入城市名稱", nhanNoi: "輸入出生地", goiYNoi: "城市名稱", xoa: "清除", chamNhanh: "或直接點選", yBan: "你要找的是", dsNoi: "出生地清單",
  khongCoNoi: "找不到這個地方，請試試附近的大城市。", loiNoi: "目前無法搜尋，請稍後再試。", khongThay: "清單裡沒有？改用時區選擇", truocThuoc: (q) => q,
  daChon: "你填的資料，點一下可以修改", sua: (x) => `修改：${x}`, sangForm: "改用完整表單",
  loiToiDa: (am, n) => `${am ? "農曆" : "國曆"}每月最多 ${n} 日。`, loiThang: "月份只到 12 月。", loiKhongCo: (d, m, y, am) => `沒有${am ? "農曆 " : " "}${y} 年 ${m} 月 ${d} 日這一天，請再確認。`, loiThieu: "請填完整的年、月、日。",
  nhuan: (y, m) => `農曆 ${y} 年有兩個 ${m} 月，你是哪一個月出生的？`, nhuanPhu: "資料上沒有寫「閏」，就選平月。", thangNhuan: (m, n) => `${n ? "閏" : "平"} ${m} 月`,
  khongRo: "時辰不詳", khoangGio: (h) => `大約 ${h} 時`, ngayTat: (t, am) => `${am ? "農曆 " : ""}${t.nam} 年 ${t.thang} 月 ${t.ngay} 日`, noiSinh: "出生地", chuaKe: "",
  xt: { nhan: (y) => `你的 ${y} 年`, thu: (n) => `九年週期的第 ${n} 年。`, nguon: "依生命靈數推算。", mo: "看你的九年週期",
    nhay: "點一個過去的年份，看看像不像你那一年。", o: (y, so, c) => `${y} 年：第 ${so} 年，${c}`, nay: "今年", qua: "過去", toi: "未來" },
};

const ZH_HANS: ChuBuoc = {
  ...ZH_HANT,
  gioiTinh: { hoi: "你是女生还是男生？", phu: "同一个时辰出生，男女的大限走向不同。" },
  ngay: { hoi: "你是哪一天出生的？", phu: "" }, gio: { hoi: "你是几点出生的？", phu: "大概的时间也可以。只记得时辰，就点标着那个时辰的格子。" },
  noi: { hoi: "你在哪里出生？", phu: "输入几个字，再从清单里选。" }, xong: { hoi: "资料都填好了", phu: "请确认下面的内容。" },
  duong: "公历", am: "农历", loaiLich: "选择公历或农历", goO: { ngay: "输入出生日", thang: "输入出生月份", nam: "输入出生年份（公元）" },
  quayLai: "回到上一题", tiepTuc: "继续", boQua: "跳过",
  gioO: (h) => `${h} 时`, gioAria: (h, c) => `${h} 时，${c}时`, gioTy: "子时有两格：午夜前出生点 23 时，午夜后出生点 0 时。",
  khongBietGio: "不知道时辰", bietPhut: "我知道几分", nhanPhut: "出生的时间（时与分）", xongPhut: "完成",
  noiDayDu: "输入城市名称", nhanNoi: "输入出生地", goiYNoi: "城市名称", xoa: "清除", chamNhanh: "或直接点选", yBan: "你要找的是", dsNoi: "出生地清单",
  khongCoNoi: "找不到这个地方，请试试附近的大城市。", loiNoi: "目前无法搜索，请稍后再试。", khongThay: "清单里没有？改用时区选择",
  daChon: "你填的资料，点一下可以修改", sua: (x) => `修改：${x}`, sangForm: "改用完整表单",
  loiToiDa: (am, n) => `${am ? "农历" : "公历"}每月最多 ${n} 日。`, loiKhongCo: (d, m, y, am) => `没有${am ? "农历 " : " "}${y} 年 ${m} 月 ${d} 日这一天，请再确认。`, loiThieu: "请填完整的年、月、日。",
  nhuan: (y, m) => `农历 ${y} 年有两个 ${m} 月，你是哪一个月出生的？`, nhuanPhu: "资料上没有写“闰”，就选平月。", thangNhuan: (m, n) => `${n ? "闰" : "平"} ${m} 月`,
  khongRo: "时辰不详", khoangGio: (h) => `大约 ${h} 时`, ngayTat: (t, am) => `${am ? "农历 " : ""}${t.nam} 年 ${t.thang} 月 ${t.ngay} 日`,
  xt: { nhan: (y) => `你的 ${y} 年`, thu: (n) => `九年周期的第 ${n} 年。`, nguon: "依生命灵数推算。", mo: "看你的九年周期",
    nhay: "点一个过去的年份，看看像不像你那一年。", o: (y, so, c) => `${y} 年：第 ${so} 年，${c}`, nay: "今年", qua: "过去", toi: "未来" },
};

export const CHU_BUOC_BAN: Record<string, ChuBuoc> = { ko: KO, "zh-hant": ZH_HANT, "zh-hans": ZH_HANS };
