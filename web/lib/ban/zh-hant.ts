// UI-5 — toàn bộ chữ GIAO DIỆN của bản phồn thể: khung, trang chủ, hai công cụ, trang kiến thức. Lời của sao, cung, thập thần, nhật chủ ở engine
// (`kb/data/ban_gon/zh-hant`). Máy soạn, máy đọc như người Đài Loan và duyệt theo uỷ quyền (docs/soat/2026-12-ui-5.md).
import type { TuDien } from "@/lib/ban/kieu";
import { CUM_ZH, duongCum, GOC_ZH, type MaCum } from "@/lib/zh/goc";

const Z = `${GOC_ZH}/ziwei`, B = `${GOC_ZH}/bazi`;
const cum = (c: MaCum) => [duongCum(c), CUM_ZH[c].ten] as const;
const lien = (c: MaCum, mo_ta: string) => ({ href: duongCum(c), ten: CUM_ZH[c].ten, mo_ta });
/** Công cụ mới có giao diện tiếng Anh. */
const EN: [string, string, string, string][] = [
  ["/en/numerology", "生命靈數", "生日與姓名裡的四個核心數字", "than-so"], ["/en/tarot", "塔羅牌", "想一個問題，抽牌找方向", "tarot"],
  ["/en/i-ching", "易經占卦", "擲三枚硬幣，看卦象怎麼說", "kinh-dich"], ["/en/feng-shui", "居家風水", "門、床、爐灶適合朝哪邊", "phong-thuy"],
  ["/en/astrology", "西洋占星", "本命盤、宮位與未來十二個月", "chiem-tinh"], ["/en/face-reading", "面相", "十二宮部位與流年部位", "nhan-tuong"],
  ["/en/qi-men", "奇門遁甲", "哪個時辰、往哪個方向比較順", "ky-mon"], ["/en/auspicious-dates", "黃曆擇日", "找適合辦事的日子", "lich"],
];

export const TD: TuDien = {
  ngoac: ["「", "」"],
  kh: {
    lang: "zh-Hant", nhay: "跳到內容",
    phong: { than: '"PingFang TC","Noto Sans TC","Microsoft JhengHei","Heiti TC"', tieuDe: '"Songti TC","Noto Serif TC","Source Han Serif TC","Microsoft JhengHei"' },
    phu: {
      ma: "zh", goc: GOC_ZH, vuaXem: "最近看過",
      k: {
        ten_site: "Hieuban", ve_trang_chu: "Hieuban 首頁", dieu_huong: "主選單", mo_menu: "打開選單", mo_menu_con: "打開「{x}」選單", menu: "選單", menu_day_du: "完整選單", cac_muc: "{x}的各頁",
        trang: " 頁", lien_ket_cuoi: "頁尾連結", mang_xa_hoi: "社群帳號", tren: "Hieuban 的 {x}", ma_so: "登記號碼", bo_cong_thuong: "已向越南工商部登記", ban_quyen: "© {x} Hieuban（hieuban.com）版權所有。",
        tuy_chon_cookie: "Cookie 設定", doi_ngon_ngu: "", cookie_hoi: "是否同意使用分析用 Cookie", cookie_loi: "我們想用 Google Analytics 的 Cookie 了解哪些頁面對大家有幫助。不會送出姓名或出生資料，也不拿來投放個人化廣告。之後隨時可以在頁尾更改。",
        cookie_chi_tiet: "了解更多", cookie_tu_choi: "不同意", cookie_dong_y: "同意", sang_nen_sang: "切換成淺色", sang_nen_toi: "切換成深色", menu_giao_dien: "外觀",
        tb_nhan: "快速切換頁面", tb_tieu_de: "快速前往", tb_mo_rong: "展開側邊欄", tb_thu_gon: "收合側邊欄", tb_mo_nhom: "展開「{x}」", vi_ten: "", vi_so_du: "{x}", vi_mien_phi: "", vi_nap: "", vi_xem: "",
      },
      ben: [
        { ma: "cong_cu", ten: "免費排盤", en: "", muc: [
          { ma: "tu_vi", duong: Z, ten: "紫微斗數", en: "", icon: "quy_dao" }, { ma: "bat_tu", duong: B, ten: "八字排盤", en: "", icon: "lop" }] },
        { ma: "kien_thuc", ten: "認識命盤", en: "", muc: [
          { ma: "sao", duong: duongCum("sao"), ten: CUM_ZH.sao.ten, en: "", icon: "sao" }, { ma: "cung", duong: duongCum("cung"), ten: CUM_ZH.cung.ten, en: "", icon: "la_ban" },
          { ma: "thap_than", duong: duongCum("thap_than"), ten: CUM_ZH.thap_than.ten, en: "", icon: "can" }, { ma: "nhat_chu", duong: duongCum("nhat_chu"), ten: CUM_ZH.nhat_chu.ten, en: "", icon: "mat_troi" }] },
        { ma: "tieng_anh", ten: "英文版工具", en: "", muc: [
          { ma: "en_so", duong: "/en/numerology", ten: "生命靈數", en: "", icon: "so" }, { ma: "en_tarot", duong: "/en/tarot", ten: "塔羅牌", en: "", icon: "bai" },
          { ma: "en_dich", duong: "/en/i-ching", ten: "易經占卦", en: "", icon: "lua" }, { ma: "en_phong_thuy", duong: "/en/feng-shui", ten: "居家風水", en: "", icon: "nha" },
          { ma: "en_sao", duong: "/en/astrology", ten: "西洋占星", en: "", icon: "lap_lanh" }, { ma: "en_mat", duong: "/en/face-reading", ten: "面相", en: "", icon: "mat" }] },
      ],
      dem: { sao: 14, cung: 12, thap_than: 10, nhat_chu: 10 },
      thanh: [
        { tru: Z, ma: "tuvi", ten: "紫微斗數", en: "", muc: [{ ma: "cong_cu", duong: Z, nhan: "我的命盤", en: "" }, { ma: "sao", duong: duongCum("sao"), nhan: CUM_ZH.sao.ten, dem: "sao", en: "" }, { ma: "cung", duong: duongCum("cung"), nhan: CUM_ZH.cung.ten, dem: "cung", en: "" }] },
        { tru: B, ma: "battu", ten: "八字", en: "", muc: [{ ma: "cong_cu", duong: B, nhan: "我的八字", en: "" }, { ma: "thap_than", duong: duongCum("thap_than"), nhan: CUM_ZH.thap_than.ten, dem: "thap_than", en: "" }, { ma: "nhat_chu", duong: duongCum("nhat_chu"), nhan: CUM_ZH.nhat_chu.ten, dem: "nhat_chu", en: "" }] },
      ],
      duong: { "/": GOC_ZH, "/tu-vi": Z, "/bat-tu": B, "/chinh-sach-rieng-tu": `${GOC_ZH}/privacy`, "/gioi-thieu": `${GOC_ZH}/about` },
      phu: {},
    },
    menu: [
      { href: Z, ten: "紫微斗數", bieu_tuong: "sao", di_dong: true, con: [{ href: Z, ten: "免費排盤", mo_ta: "十二宮命盤、大限與流年" }, lien("sao", "每顆星的個性、長處與該留意的地方"), lien("cung", "感情、工作、金錢各看哪一宮")] },
      { href: B, ten: "八字", bieu_tuong: "lap_lanh", di_dong: true, con: [{ href: B, ten: "免費排盤", mo_ta: "四柱、五行強弱、大運與流年" }, lien("thap_than", "你跟人相處、用錢、守規矩的方式"), lien("nhat_chu", "出生那天的天干，代表你自己")] },
      { href: "/en", ten: "更多工具", bieu_tuong: "la_ban", di_dong: false, con: EN.map(([href, ten, mo_ta]) => ({ href, ten: `${ten}（英文）`, mo_ta })) },
      { href: `${GOC_ZH}/about`, ten: "關於我們", bieu_tuong: "nguoi", di_dong: false, con: [] },
    ],
    tab: [
      { href: Z, ten: "紫微", bieu_tuong: "sao", di_dong: true, con: [] }, { href: B, ten: "八字", bieu_tuong: "lap_lanh", di_dong: true, con: [] },
      { href: duongCum("sao"), ten: "主星", bieu_tuong: "sach", di_dong: true, con: [] }, { href: duongCum("cung"), ten: "宮位", bieu_tuong: "la_ban", di_dong: true, con: [] },
      { href: duongCum("thap_than"), ten: "十神", bieu_tuong: "trai_tim", di_dong: true, con: [] },
    ],
    chanTrang: {
      gioiThieu: "用同一份出生資料排紫微斗數和八字。推算過程公開，古籍出處寫清楚，給你拿來認識自己，不是替你下定論。",
      camKet: ["出生資料只用來算這一次，不儲存", "命盤由本站程式直接推算，出生資料不會交給第三方", "不賣資料，也不放鎖定個人的廣告"],
      mienTru: "內容依古籍與參考書整理，供你認識自己、了解傳統文化，不是預言，也不能代替醫師、心理師、律師或理財顧問的意見。Hieuban 編輯部整理。",
      ungHo: "贊助我們（英文頁面）",
      cot: [
        { ten: "免費排盤", ds: [[Z, "紫微斗數排盤"], [B, "八字排盤"]] },
        { ten: "認識命盤", ds: [[...cum("sao")], [...cum("cung")], [...cum("thap_than")], [...cum("nhat_chu")]] },
        { ten: "英文版工具", ds: EN.map(([h, t]) => [h, t]) },
        { ten: "關於", ds: [[`${GOC_ZH}/about`, "關於我們與推算方式"], [`${GOC_ZH}/privacy`, "隱私說明"], ["/en", "English"], ["/", "Tiếng Việt"]] },
      ],
    },
  },
  form: {
    ngay: "出生日期（國曆）", nam: "年（西元）", namGoiY: "西元年", thang: "月", thangX: "{x} 月", ngayO: "日", ngayX: "{x} 日", gio: "出生時間", gioO: "時（24 小時制）", gioDs: Array.from({ length: 24 }, (_, i) => `${i} 時`), phut: "分", phutX: "{x} 分",
    gioiTinh: "性別", nu: "女", nam_: "男", noi: "出生地", mon: "想先看哪一個？",
    loiNgay: "請確認出生日期（國曆，1920 年以後）。", loiThieu: "請選擇出生時間和性別。", loiChung: "資料有誤或伺服器忙碌，請檢查後再試一次。", dangTinh: "排盤中…",
    dongY: "按下按鈕，即表示你同意我們用這些資料計算這一次的結果。資料不會儲存，也不需要姓名或註冊。", riengTu: "隱私說明",
  },
  congCu: [
    {
      mon: "tu-vi", duong: Z, ten: "紫微斗數排盤", dichVu: "紫微斗數排盤", tieuDe: "免費紫微斗數排盤：十二宮命盤白話解說", moTa: "輸入國曆生日與出生時間，免費排出紫微斗數十二宮命盤，看命宮主星、夫妻宮、財帛宮、官祿宮，以及目前大限與流年的白話說明。",
      nhanTren: "東方命理 · 免費", h1: "紫微斗數排盤：你的十二宮各在說什麼？", loiDan: "把生活分成十二塊來看：自己、感情、工作、錢、家人……每一宮有哪些星、哪裡是長處、哪裡該留意，用聽得懂的話說給你聽。",
      traLoi: "紫微斗數用出生年月日時排出十二個宮位，再把十四主星和輔星放進去。先看命宮的主星認識自己的個性，再看夫妻、財帛、官祿等宮位各是什麼樣子，最後看目前的大限和流年走到哪一宮。", altHinh: "紫微斗數十二宮命盤示意圖",
      moi: { nhanTren: "免費 · 免註冊", tieuDe: "填好出生資料，*馬上看到你的十二宮命盤*", cauPhu: "只要生日、時間、性別和出生地。不用姓名，也不用電子郵件。", nhanTieuDe: "你會看到",
        nhan: ["*完整命盤*：十四主星、輔星、四化、大限都在一張圖上", "*白話解讀*：個性、工作、金錢、感情、家人、健康分章說明", "*目前走到哪裡*：這十年和今年、明年各落在哪一宮", "*推算依據*：用的是哪一種排法，寫得清清楚楚"],
        minhHoa: "示意圖，不是任何人的命盤", tranAn: "大約 30 秒。資料只用來算這一次，關掉頁面就沒有了。", docTruoc: ["還沒準備好？可以先看", "十四主星各代表什麼", duongCum("sao")] },
      nut: "排紫微命盤", cum: ["cung", "sao"],
      gioiThieu: { nho: "關於這個工具", lon: "這裡的紫微斗數怎麼排、怎麼讀", doan: ["紫微斗數是用農曆生日和時辰推算的命盤。十二個宮位代表生活的十二個面向，十四主星像十四種不同個性的人，住在不同宮位就有不同表現。",
        "我們先用程式把命盤排好，再依固定的規則把每顆星在每個宮位的說明組合起來。同一份出生資料，排出來的命盤每次都一樣；會跟著年份變的只有大限、小限和流年。"],
        buoc: [["換算。", "把國曆換成農曆，並依出生地處理時區和日光節約時間。"], ["安星。", "排出命宮、身宮、十四主星、輔星、四化與大限。"], ["對照。", "每顆星在每個宮位都有一段說明：長處、該留意的地方、可以試試看的小事。"], ["你來判斷。", "命盤說的是傾向。像不像你，由你自己決定。"]] },
      hoi: [
        { hoi: "紫微斗數排盤要用國曆還是農曆生日？", dap: "這裡輸入國曆（西曆）生日就好，系統會自動換算成農曆再排盤。如果你只記得農曆生日，請先查萬年曆換成國曆。" },
        { hoi: "半夜 11 點以後出生，算哪一天？", dap: "紫微斗數把 23:00 之後算作隔天的子時，所以會用隔天的農曆日期來排。這是常見的做法之一，也有派別仍算當天，結果頁會提醒你。" },
        { hoi: "命宮沒有主星是不好嗎？", dap: "不是。沒有主星叫空宮，看的時候會借對宮（遷移宮）的主星來參考，這樣的人比較容易受環境影響，也比較有彈性。命宮空宮的人相當常見。" },
        { hoi: "為什麼這裡的星曜位置和別的網站有一點不同？", dap: "主星和四化多半一樣，差別常出在火星、鈴星和閏月，還有戊年、庚年、壬年出生的人的四化，各派別的排法不同。結果頁最下方寫了我們用的是哪一種。" },
      ],
    },
    {
      mon: "bat-tu", duong: B, ten: "八字排盤", dichVu: "八字排盤", tieuDe: "免費八字排盤：日主、五行、十神與大運", moTa: "輸入國曆生日與出生時間，免費排出八字四柱，看日主個性、五行強弱、十神，以及目前大運和今年、明年流年的白話說明。",
      nhanTren: "東方命理 · 免費", h1: "八字排盤：你是哪一種日主？", loiDan: "有人說你缺水，有人說你缺火。排出四柱八個字，自己看五行哪一個多、哪一個少，再看兩種補五行的方法，跟自己的經驗對一對。",
      traLoi: "八字是把出生的年、月、日、時各換成一組天干地支，一共八個字。日柱的天干叫日主，代表你自己；其他七個字和日主的關係叫十神，說的是你跟人相處、用錢、面對規矩和學習的方式。", altHinh: "八字四柱與五行示意圖",
      moi: { nhanTren: "免費 · 免註冊", tieuDe: "填好出生資料，*馬上看到你的八個字*", cauPhu: "只要生日、時間、性別和出生地。不用姓名，也不用電子郵件。", nhanTieuDe: "你會看到",
        nhan: ["*四柱表*：天干、地支、藏干、納音、神煞一次列齊", "*五行圖*：哪一行多、哪一行少，一眼就看出來", "*白話解讀*：日主個性、最明顯的十神、哪一行對你比較有幫助", "*大運與流年*：點任何一步大運，看那十年的流年和流月"],
        minhHoa: "示意圖，不是任何人的八字", tranAn: "大約 30 秒。資料只用來算這一次，關掉頁面就沒有了。", docTruoc: ["還沒準備好？可以先看", "十種日主的個性", duongCum("nhat_chu")] },
      nut: "排八字命盤", cum: ["nhat_chu", "thap_than"],
      gioiThieu: { nho: "關於這個工具", lon: "這裡的八字怎麼排、怎麼讀", doan: ["八字也叫四柱。年柱看根源，月柱看成長環境，日柱看自己和伴侶，時柱看子女和晚年。日主強弱、五行多寡、十神分布，合起來就是你的底子。",
        "補五行的方法不只一種，有人看日主強弱，有人看出生季節的寒暖。我們把兩種都列出來，不替你選。"],
        buoc: [["換算。", "依節氣交接的時刻定月柱，並處理出生地的時區和日光節約時間。"], ["排柱。", "排出四柱、藏干、十神、大運與流年。"], ["計分。", "天干地支按輕重計分，看日主偏強還是偏弱，計分方式寫在結果頁最下面的「這張命盤怎麼排的」。"], ["你來判斷。", "八字說的是底子和節奏。像不像你，由你自己決定。"]] },
      hoi: [
        { hoi: "八字缺某一個五行，要補嗎？", dap: "不一定。缺某一行，只表示那方面的特質要多花點力氣培養，不等於不好。要先看日主強弱和出生季節，才知道多用哪一行對你比較順。" },
        { hoi: "八字是以農曆新年還是立春換年？", dap: "以立春換年，大約在每年二月四日。一月和立春前出生的人，年柱還算前一年，所以生肖可能和你平常說的不一樣。" },
        { hoi: "晚上 11 點以後出生，日柱算哪一天？", dap: "這裡用「晚子時」的算法：日柱算當天，時柱用隔天的子時。也有派別把日柱算到隔天。" },
        { hoi: "身強比較好，還是身弱比較好？", dap: "沒有哪個比較好。身強的人適合把力氣用出去，身弱的人適合先把支持和休息安排好，重點是用對方向。" },
        { hoi: "為什麼同一個八字，不同老師說要補的五行不一樣？", dap: "因為取用神（挑出對你最有幫助的五行）的方法不只一種，有人看日主強弱（扶抑），有人先看出生季節的寒暖（調候）。我們把兩種看法並列出來，不替你選。" },
      ],
    },
  ],
  kq: {
    doiNgay: "換一組出生資料", mucLuc: "這一頁的內容", muc: { tongQuan: "總覽", baiDoc: "白話解讀", laSo: "命盤", van: "大運流年" }, giaoDien: "命盤樣式", dem: "夜空", giay: "古書",
    hay: "長處", luu: "留意", viec: "試試看", thoiDiem: "時間", hoa: "四化", docThem: "完整說明", docChuong: "看這一章", moHet: "全部展開", thuGon: "收合", chuongX: "第 {x} 章", cacChuong: "各章", tiep: "下一章",
    baiDocNho: "白話解讀", baiDocLon: "一章一章看", cachTinh: "這張命盤怎麼排的", laSoNho: "完整命盤", laSoLon: "把八個字攤開來看", laSoMoTa: "給想看細節的人：藏干、納音、十二長生、神煞、合沖刑害都在這裡。", tenLaSoTv: "十二宮命盤", dangTai: "載入中…",
    bt: { nhatChu: "你的日主是{x}", nhatChuTre: "孩子的日主是{x}", phu: "四柱", nguGiac: "五行相生相剋", vong: "干支合沖刑害", ch: { con_nguoi: "你的個性與底子", ngu_hanh: "五行強弱，哪一行對你比較有幫助", thap_than: "你最明顯的十神", dai_van: "目前這十年", nam: "今年和明年" }, hanhNhieu: "五行比例", viecMau: "{hanh}（{tu}）：{loi}", canBu: "哪一行對你比較有幫助", tru: "四柱",
      cauTinh: "月柱以節氣交接的時刻為準，依出生地的時區換算。" },
    tv: { menh: "你的命宮：{x}", menhTre: "孩子的命宮：{x}", muonMenh: "命宮是空宮，借對宮的{x}", bamCung: "點任何一個宮位，看那裡的星在說什麼。", hanTieuDe: "十二個大限：點一個，看那十年", phuTinh: "同宮的輔星與煞星", daiHanCung: "大限虛歲 {x}",
      ch: [{ ma: "con_nguoi", ten: "你的個性與內心", cung: ["Mệnh", "Phúc Đức"] }, { ma: "cong_viec", ten: "工作與事業", cung: ["Quan Lộc"] }, { ma: "tien", ten: "金錢與居住", cung: ["Tài Bạch", "Điền Trạch"] }, { ma: "tinh_cam", ten: "感情與伴侶", cung: ["Phu Thê"] },
        { ma: "gia_dinh", ten: "父母、手足與孩子", cung: ["Phụ Mẫu", "Huynh Đệ", "Tử Nữ"] }, { ma: "ban_be", ten: "朋友與出外", cung: ["Nô Bộc", "Thiên Di"] }, { ma: "suc_khoe", ten: "健康與作息", cung: ["Tật Ách"] }], chNam: "目前大限與流年",
      cauTinh: "依農曆排盤，四化照年干：戊年化科用右弼，庚年用太陽、武曲、太陰、天同，壬年化科用左輔；火星、鈴星依年支與出生時辰起；閏月十六日起算下個月。" },
  },
  phuCongCu: {
    gd: {
      "moi.tv_menh": "命宮", "moi.tv_phu_mau": "父母", "moi.tv_phuc_duc": "福德", "moi.tv_dien_trach": "田宅", "moi.tv_quan_loc": "官祿", "moi.tv_no_boc": "僕役", "moi.tv_thien_di": "遷移", "moi.tv_tat_ach": "疾厄", "moi.tv_tai_bach": "財帛", "moi.tv_tu_tuc": "子女", "moi.tv_phu_the": "夫妻", "moi.tv_huynh_de": "兄弟",
      "moi.tv_giua": "十二宮命盤", "moi.tv_giua_phu": "生日 · 時辰 · 出生地", "moi.mh_nam": "年", "moi.mh_thang": "月", "moi.mh_ngay": "日", "moi.mh_gio": "時", "moi.mh_kim": "金", "moi.mh_moc": "木", "moi.mh_thuy": "水", "moi.mh_hoa": "火", "moi.mh_tho": "土",
      "qr.aria": "掃描後打開 {url} 的 QR 碼", "qr.la_so": "掃描看你自己的命盤",
    },
    bt: {
      "bang.aria": "四柱表", "bang.muc": "項目", "tru.nam": "年柱", "tru.thang": "月柱", "tru.ngay": "日柱", "tru.gio": "時柱", "tru_ngan.nam": "年", "tru_ngan.thang": "月", "tru_ngan.ngay": "日", "tru_ngan.gio": "時",
      "y_tru.nam": "祖上 · 根源", "y_tru.thang": "父母 · 環境", "y_tru.ngay": "自己 · 伴侶", "y_tru.gio": "子女 · 晚年", "hang.thap_than": "十神", "hang.thien_can": "天干", "hang.dia_chi": "地支", "hang.tang_can": "藏干", "hang.nap_am": "納音", "hang.tinh_van": "星運", "hang.tinh_van_goi_y": "日主在各地支的十二長生",
      "hang.tu_toa": "自坐", "hang.tu_toa_goi_y": "各柱天干坐在自己地支上的狀態", "hang.than_sat": "神煞", "kv": "空", "kv.title": "空亡（依日柱所在的旬）", "nhat_chu": "日主",
      "qh.luc_hop": "六合", "qh.tam_hop": "三合", "qh.ban_hop": "半合", "qh.tam_hoi": "三會", "qh.luc_xung": "六沖", "qh.tuong_hinh": "相刑", "qh.tu_hinh": "自刑", "qh.luc_hai": "六害", "qh.tuong_pha": "相破", "qh.can_ngu_hop": "天干五合", "qh.can_tuong_xung": "天干相沖",
      "vong.aria": "十二地支圖：{ds}", "vong.giua": "十二地支", "vong.khong_co": "四柱之間沒有合沖", "vong.trong": "四柱之間沒有明顯的合、沖、刑、害。",
      "ng.aria": "五行圖：{ds}；日主屬{nc}", "ng.chu_thich": "→ 實線", "ng.sinh": "：相生 · ", "ng.net_dut": "⇢ 虛線", "ng.khac": "：相剋 · 圈越大分數越高", "ng.thieu": " · 缺{ds}", "than.nhuoc": "身弱", "than.trung_hoa": "中和", "than.vuong": "身強", "than.ket": "*{ket}* · 生助日主的力量 {pt}%",
      "dv.tieu_de": "大運 · 每步十年", "dv.khoi": "出生後 {nam} 年 {thang} 個月起運 · {chieu}", "dv.thuan": "順行", "dv.nghich": "逆行", "dv.aria": "各步大運", "dv.tu_tuoi": "滿 {tuoi} 歲起",
      "ln.tieu_de": "{nam} 年流年", "ln.chi": "/ 地支{tt}", "ln.nhat_chu": "{nap} · 星運 {ts}", "ln.trong_van": "在{can}{chi}大運（{tt}）裡", "ln.thang_tieu_de": "十二流月（以節氣分月，寅月為第一個月）", "ln.thang": "{chi}月",
    },
    tv: {
      "han.aria": "{tu} 到 {den} 歲，{cung}，{nam} 年開始", "han.cung": "{cung}", "han.dai_han": "大限", "han.dong_han": "童限", "han.nam": "{nam} 年", "han.nhan_dh": "{loai} 虛歲 {tu}–{den}", "han.sao_hoa": "{sao}{hoa}", "han.tuoi": "虛歲 {tu}–{den}",
      "khung.gon_goi_y": "目前是精簡版：只顯示宮名和主星。按「放大」看輔星，再左右滑動；點一個宮位看說明。", "khung.phong": "放大", "khung.phong_goi_y": "左右滑動看整張命盤，點一個宮位看說明。", "khung.thu": "縮回螢幕寬度",
      "ls.am_duong_ly": "{nhan} · 大限{ly}", "ls.aria_cung": "{cung}{than}，{can}{chi}，大限 {tu} 到 {den} 歲：{chinh}{han}", "ls.aria_han": "；大限、流年四化：{ds}", "ls.aria_han_muc": "{lop}{sao}{hoa}", "ls.aria_dh": "大限", "ls.aria_ln": "流年", "ls.aria_hoa": "{hoa}", "ls.aria_than": "（身宮）",
      "ls.chu_giai_ds_1": "亮度：廟 · 旺 · 得（得地） · 利（利益）", "ls.chu_giai_ds_2": "平（平和） · 不（不得地） · 陷", "ls.cua": "（{ten}）", "ls.dai_han": "大限", "ls.dong_han": "童限", "ls.hoa": "{hoa}", "ls.huy_dh": "限", "ls.huy_ln": "年", "ls.luu_nien": "流年", "ls.nam_xem_chu": "{nam} {can_chi} · 虛歲 {tuoi}",
      "ls.trang_tri": "紫微斗數", "ls.nhan_giua": "紫微斗數命盤", "ls.nhuan": "（閏）", "ls.than": "身宮", "ls.than_chu": "{menh} · 身主 {than}", "ls.than_gon": " · 身", "ls.them_sao": "還有 {so} 顆", "ls.tien_to_dh": "限·", "ls.tien_to_ln": "年·", "ls.tieu_de": "紫微斗數十二宮命盤{cua}", "ls.tieu_han": "小限", "ls.triet": "截路", "ls.tuan": "旬空", "ls.tuan_triet": "旬空 · 截路", "ls.vo_chinh_dieu": "空宮",
      "ls.duong_lich": "國曆", "ls.am_lich": "農曆", "ls.am_lich_chu": "{nam} 年{nhuan} {thang} 月 {ngay} 日 {gio}時", "ls.am_duong": "陰陽", "ls.ban_menh": "納音", "ls.cuc": "五行局", "ls.menh_chu": "命主", "ls.than_cu": "身宮在", "ls.nam_xem": "流年", "ls.tru_nam": "年柱", "ls.tru_thang": "月柱", "ls.tru_ngay": "日柱", "ls.tru_gio": "時柱",
      "tat.mieu": "廟", "tat.vuong": "旺", "tat.dac": "得", "tat.loi": "利", "tat.binh": "平", "tat.bat": "不", "tat.ham": "陷",
    },
  },
  trangChu: {
    nhanTren: "Hieuban · 免費 · 免註冊", h1: "你的*命宮主星*是哪一顆？", quenNhan: "有沒有說中你？",
    quen: ["別人的事一口答應，自己的事一拖再拖。", "明明想好了，要開口又先問大家的意見。", "計畫寫得很漂亮，第三天就換新的。", "錢賺得到，就是不知道花到哪裡去。", "嘴上說沒關係，心裡記了三年。", "什麼都自己來，累了才說沒人幫。"],
    loiDan: "填生日和時間，三十秒排好紫微命盤或八字，看你強在哪裡、容易卡在哪裡，還有*這十年和今年走到哪一步*。", chip: ["不用註冊，不留資料", "像不像，由你決定"], altHinh: "插圖：十二地支圍成一圈，中間是一彎新月", vong: ["子丑寅卯辰巳午未申酉戌亥", 5], tieuDeForm: "先排一張看看",
    soSanh: { nho: "為什麼在這裡看", lon: "聊天機器人說得很順，但命盤排對了嗎？", moTa: "排錯一顆星，後面說得再好也沒用。這裡先把盤排對，再談怎麼看。", cot: ["比較項目", "Hieuban", "一般 AI 聊天機器人"], phu: ["固定的推算程式＋寫好的說明", "在對話框裡自由提問"], huyHieu: "專做命盤",
      hang: [["命盤推算", "程式照固定規則排盤，同一份資料每次結果都一樣", "不一定真的照規則排，問兩次可能得到兩張不同的盤", 1], ["時區與日光節約時間", "依出生地自動換算，並告訴你調整了多少時間", "多半不會主動問", 1], ["說明的來源", "每段說明事先寫好，古籍引文附書名", "常說不清楚出自哪一本書", 0],
        ["派別不同時", "用哪一種排法寫清楚；補五行的兩種看法並列", "多半只給一個答案，很少提到還有別的算法", 0], ["說話的方式", "長處、該留意的、可以做的都會寫，不嚇人", "看你怎麼問，有時一味說好話", 1], ["你的資料", "不用姓名和帳號，算完就丟", "對話可能被留下來", 1]],
      ket: "老實說：我們也用 AI 幫忙寫和檢查文字，但排盤和規則都是固定的程式，不會讓 AI 自己編。", chuGiai: "Hieuban 與一般 AI 聊天機器人在排命盤時的比較", co: "有", khong: "沒有", tuy: "不一定" },
    mon: { nho: "免費工具", lon: "兩套命盤，一份出生資料", moTa: "紫微斗數和八字已經有完整中文。其他工具目前是英文介面，一樣免費。", nhanEn: "英文",
      the: [{ kieu: "tu-vi", href: Z, ten: "紫微斗數", mo: "十二宮命盤、大限與流年" }, { kieu: "bat-tu", href: B, ten: "八字", mo: "四柱、五行強弱、十神與大運" }, ...EN.slice(0, 6).map(([href, ten, mo, kieu]) => ({ kieu, href, ten, mo, en: true }))] },
    cum: { nho: "認識命盤", lon: "先弄懂這些名詞", moTa: "看命盤時遇到不懂的名詞，來這裡查。每一頁都先說結論，再慢慢解釋。" },
    cachLam: { nho: "我們的做法", lon: "一份解讀是怎麼來的", buoc: [["推算。", "同一套程式排盤，同樣的出生資料永遠得到同樣的結果，每一步都看得到。"], ["查對。", "每顆星、每個十神都有事先寫好的說明，引用古籍的地方附上書名。"], ["組合。", "由固定規則決定哪些段落出現、怎麼排順序。"], ["你來確認。", "每一段都寫長處，也寫該留意的地方。像不像你，只有你知道。"]] },
    hoiNho: "常見問題", hoiLon: "開始之前",
    hoi: [
      { hoi: "需要註冊或付費嗎？", dap: "不用。紫微斗數和八字排盤都免費，不需要姓名、電子郵件或帳號，輸入出生日期、時間、性別和出生地就能看結果。" },
      { hoi: "不知道出生時間怎麼辦？", dap: "在台灣可以向戶政事務所申請當年的出生證明書影本，或問問家人。紫微斗數和八字的時柱都要靠出生時間，如果只知道大概，可以把前後幾個時辰各排一次，看哪一張比較像自己。" },
      { hoi: "紫微斗數和八字，該看哪一個？", dap: "想知道感情、工作、金錢各方面的樣子，先看紫微斗數，它把生活分成十二個宮位。想知道自己的個性底子和每十年的節奏，先看八字。兩個方法角度不同，說法不一樣很正常。" },
      { hoi: "這裡會告訴我未來會發生什麼事嗎？", dap: "不會。命盤說的是傾向和節奏，我們只寫長處、該留意的地方和可以做的小事，不預測意外、疾病或壽命。" },
    ],
    rieng: ["你的資料不會留下來。", "出生資料只用來計算這一次的結果，不儲存、不需要帳號，也不會傳給別人。"],
  },
  trang: { trangChu: "首頁", duongDan: "目前位置", hoiDap: "常見問題", hoiDapNho: "還想知道", traLoi: "先說結論", tiepTheo: "看看自己的命盤", xemHet: "全部", docTiepNho: "同系列", ke: "接著看", nguon: "內容依據", banBienTap: "Hieuban 編輯部整理", mienTru: "內容供你認識自己、了解傳統文化，不能代替專業意見。", bangSao: "{x}在十二宮的意思", bangCung: "十四主星在{x}的意思" },
};
