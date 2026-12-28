/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// UI-5 — toàn bộ chữ GIAO DIỆN của bản giản thể: khung, trang chủ, hai công cụ, trang kiến thức. Lời của sao, cung, thập thần, nhật chủ ở engine
// (`kb/data/ban_gon/zh-hans`). Máy soạn, máy đọc như người Đài Loan và duyệt theo uỷ quyền (docs/soat/2026-12-ui-5.md).
import type { TuDien } from "@/lib/ban/kieu";
import { CUM_ZH, duongCum, GOC_ZH, type MaCum } from "@/lib/zh-hans/goc";

const Z = `${GOC_ZH}/ziwei`, B = `${GOC_ZH}/bazi`, L = `${GOC_ZH}/auspicious-dates`, T = `${GOC_ZH}/tarot`, N = `${GOC_ZH}/year-ahead`;
const cum = (c: MaCum) => [duongCum(c), CUM_ZH[c].ten] as const;
const lien = (c: MaCum, mo_ta: string) => ({ href: duongCum(c), ten: CUM_ZH[c].ten, mo_ta });
/** Công cụ mới có giao diện tiếng Anh. */
const EN: [string, string, string, string][] = [
  ["/en/numerology", "生命灵数", "生日与姓名里的四个核心数字", "than-so"],
  ["/en/i-ching", "易经占卦", "掷三枚硬币，看卦象怎么说", "kinh-dich"], ["/en/feng-shui", "居家风水", "门、床、炉灶适合朝哪边", "phong-thuy"],
  ["/en/astrology", "西洋占星", "本命盘、宫位与未来十二个月", "chiem-tinh"], ["/en/face-reading", "面相", "十二宫部位与流年部位", "nhan-tuong"],
  ["/en/qi-men", "奇门遁甲", "哪个时辰、往哪个方向比较顺", "ky-mon"],
];

export const TD: TuDien = {
  ngoac: ["“", "”"],
  kh: {
    lang: "zh-Hans", nhay: "跳到内容",
    phong: { than: '"PingFang SC","Noto Sans SC","Microsoft YaHei","Heiti SC"', tieuDe: '"Songti SC","Noto Serif SC","Source Han Serif SC","Microsoft YaHei"' },
    phu: {
      ma: "hans", goc: GOC_ZH, vuaXem: "最近看过",
      k: {
        ten_site: "Hieuban", ve_trang_chu: "Hieuban 首页", dieu_huong: "主菜单", mo_menu: "打开选单", mo_menu_con: "打开“{x}”选单", menu: "选单", menu_day_du: "完整选单", cac_muc: "{x}的各页",
        trang: " 页", lien_ket_cuoi: "页尾链接", mang_xa_hoi: "社群账号", tren: "Hieuban 的 {x}", ma_so: "登记号码", bo_cong_thuong: "已向越南工商部登记", ban_quyen: "© {x} Hieuban（hieuban.com）版权所有。",
        tuy_chon_cookie: "Cookie 设定", doi_ngon_ngu: "", cookie_hoi: "是否同意使用分析用 Cookie", cookie_loi: "我们想用 Google Analytics 的 Cookie 了解哪些页面对大家有帮助。不会送出姓名或出生资料，也不拿来投放个人化广告。之后随时可以在页尾更改。",
        cookie_chi_tiet: "了解更多", cookie_tu_choi: "不同意", cookie_dong_y: "同意", sang_nen_sang: "切换成浅色", sang_nen_toi: "切换成深色", menu_giao_dien: "外观",
        tb_nhan: "快速切换页面", tb_tieu_de: "快速前往", tb_mo_rong: "展开侧边栏", tb_thu_gon: "收起侧边栏", tb_mo_nhom: "展开“{x}”", vi_ten: "", vi_so_du: "{x}", vi_mien_phi: "", vi_nap: "", vi_xem: "",
      },
      ben: [
        { ma: "cong_cu", ten: "免费排盘", en: "", muc: [
          { ma: "tu_vi", duong: Z, ten: "紫微斗数", en: "", icon: "quy_dao" }, { ma: "bat_tu", duong: B, ten: "八字排盘", en: "", icon: "lop" }, { ma: "nam_toi", duong: N, ten: "流年运势", en: "", icon: "lich_nam" }, { ma: "tarot", duong: T, ten: "塔罗占卜", en: "", icon: "bai" }, { ma: "ngay_tot", duong: L, ten: "黄历择日", en: "", icon: "lich" }] },
        { ma: "kien_thuc", ten: "认识命盘", en: "", muc: [
          { ma: "sao", duong: duongCum("sao"), ten: CUM_ZH.sao.ten, en: "", icon: "sao" }, { ma: "cung", duong: duongCum("cung"), ten: CUM_ZH.cung.ten, en: "", icon: "la_ban" },
          { ma: "thap_than", duong: duongCum("thap_than"), ten: CUM_ZH.thap_than.ten, en: "", icon: "can" }, { ma: "nhat_chu", duong: duongCum("nhat_chu"), ten: CUM_ZH.nhat_chu.ten, en: "", icon: "mat_troi" }] },
        { ma: "tieng_anh", ten: "英文版工具", en: "", muc: [
          { ma: "en_so", duong: "/en/numerology", ten: "生命灵数", en: "", icon: "so" },
          { ma: "en_dich", duong: "/en/i-ching", ten: "易经占卦", en: "", icon: "lua" }, { ma: "en_phong_thuy", duong: "/en/feng-shui", ten: "居家风水", en: "", icon: "nha" },
          { ma: "en_sao", duong: "/en/astrology", ten: "西洋占星", en: "", icon: "lap_lanh" }, { ma: "en_mat", duong: "/en/face-reading", ten: "面相", en: "", icon: "mat" }] },
      ],
      dem: { sao: 14, cung: 12, thap_than: 10, nhat_chu: 10 },
      thanh: [
        { tru: Z, ma: "tuvi", ten: "紫微斗数", en: "", muc: [{ ma: "cong_cu", duong: Z, nhan: "我的命盘", en: "" }, { ma: "sao", duong: duongCum("sao"), nhan: CUM_ZH.sao.ten, dem: "sao", en: "" }, { ma: "cung", duong: duongCum("cung"), nhan: CUM_ZH.cung.ten, dem: "cung", en: "" }] },
        { tru: B, ma: "battu", ten: "八字", en: "", muc: [{ ma: "cong_cu", duong: B, nhan: "我的八字", en: "" }, { ma: "thap_than", duong: duongCum("thap_than"), nhan: CUM_ZH.thap_than.ten, dem: "thap_than", en: "" }, { ma: "nhat_chu", duong: duongCum("nhat_chu"), nhan: CUM_ZH.nhat_chu.ten, dem: "nhat_chu", en: "" }] },
      ],
      duong: { "/": GOC_ZH, "/tu-vi": Z, "/bat-tu": B, "/xem-ngay-tot": L, "/tarot": T, "/thoi-gian-toi": N, "/chinh-sach-rieng-tu": `${GOC_ZH}/privacy`, "/gioi-thieu": `${GOC_ZH}/about` },
      phu: {},
    },
    menu: [
      { href: Z, ten: "紫微斗数", bieu_tuong: "sao", di_dong: true, con: [{ href: Z, ten: "免费排盘", mo_ta: "十二宫命盘、大限与流年" }, lien("sao", "每颗星的个性、长处与该留意的地方"), lien("cung", "感情、工作、金钱各看哪一宫")] },
      { href: B, ten: "八字", bieu_tuong: "lap_lanh", di_dong: true, con: [{ href: B, ten: "免费排盘", mo_ta: "四柱、五行强弱、大运与流年" }, lien("thap_than", "你跟人相处、用钱、守规矩的方式"), lien("nhat_chu", "出生那天的天干，代表你自己")] },
      { href: N, ten: "流年运势", bieu_tuong: "la_ban", di_dong: true, con: [] },
      { href: T, ten: "塔罗", bieu_tuong: "lap_lanh", di_dong: true, con: [] },
      { href: L, ten: "黄历", bieu_tuong: "lich", di_dong: true, con: [] },
      { href: "/en", ten: "更多工具", bieu_tuong: "la_ban", di_dong: false, con: EN.map(([href, ten, mo_ta]) => ({ href, ten: `${ten}（英文）`, mo_ta })) },
      { href: `${GOC_ZH}/about`, ten: "关于我们", bieu_tuong: "nguoi", di_dong: false, con: [] },
    ],
    tab: [
      { href: Z, ten: "紫微", bieu_tuong: "sao", di_dong: true, con: [] }, { href: B, ten: "八字", bieu_tuong: "lap_lanh", di_dong: true, con: [] },
      { href: N, ten: "流年", bieu_tuong: "la_ban", di_dong: true, con: [] }, { href: T, ten: "塔罗", bieu_tuong: "trai_tim", di_dong: true, con: [] },
      { href: L, ten: "黄历", bieu_tuong: "lich", di_dong: true, con: [] },
    ],
    chanTrang: {
      gioiThieu: "用同一份出生资料排紫微斗数和八字。推算过程公开，古籍出处写清楚，给你拿来认识自己，不是替你下定论。",
      camKet: ["出生资料只用来算这一次，不保存", "命盘由本站程式直接推算，出生资料不会交给第三方", "不卖资料，也不放针对个人的广告"],
      mienTru: "内容依古籍与参考书整理，供你认识自己、了解传统文化，不是预言，也不能代替医生、心理咨询师、律师或理财顾问的意见。Hieuban 编辑部整理。",
      ungHo: "赞助我们（英文页面）",
      cot: [
        { ten: "免费排盘", ds: [[Z, "紫微斗数排盘"], [B, "八字排盘"], [N, "流年运势"], [T, "塔罗占卜"], [L, "黄历择日"]] },
        { ten: "认识命盘", ds: [[...cum("sao")], [...cum("cung")], [...cum("thap_than")], [...cum("nhat_chu")]] },
        { ten: "英文版工具", ds: EN.map(([h, t]) => [h, t]) },
        { ten: "关于", ds: [[`${GOC_ZH}/about`, "关于我们与推算方式"], [`${GOC_ZH}/privacy`, "隐私说明"], ["/en", "English"], ["/", "Tiếng Việt"]] },
      ],
    },
  },
  form: {
    ngay: "出生日期", nam: "年（公元）", namGoiY: "公元年", thang: "月", thangX: "{x} 月", ngayO: "日", ngayX: "{x} 日", gio: "出生时间", gioO: "时（24 小时制）", gioDs: Array.from({ length: 24 }, (_, i) => `${i} 时`), phut: "分", phutX: "{x} 分",
    gioiTinh: "性别", nu: "女", nam_: "男", noi: "出生地", mon: "想先看哪一个？",
    lichAm: "trung", lich: { nhan: "选择公历或农历", duong: "公历", am: "农历", nhuan: "农历闰月", loi: "请再确认农历日期：那个月可能没有三十日，或那一年没有这个闰月。" },
    loiNgay: "请确认出生日期（1920 年以后）。", loiThieu: "请选择出生时间和性别。", loiChung: "资料有误或服务器忙碌，请检查后再试一次。", dangTinh: "排盘中…",
    dongY: "按下按钮，即表示你同意我们用这些资料计算这一次的结果。资料不会保存，也不需要姓名或注册。", riengTu: "隐私说明",
  },
  congCu: [
    {
      mon: "tu-vi", duong: Z, ten: "紫微斗数排盘", dichVu: "紫微斗数排盘", tieuDe: "免费紫微斗数排盘：十二宫命盘白话解说", moTa: "输入公历生日与出生时间，免费排出紫微斗数十二宫命盘，看命宫主星、夫妻宫、财帛宫、官禄宫，以及目前大限与流年的白话说明。",
      nhanTren: "东方命理 · 免费", h1: "紫微斗数排盘：你的十二宫各在说什么？", loiDan: "把生活分成十二块来看：自己、感情、工作、钱、家人……每一宫有哪些星、哪里是长处、哪里该留意，用听得懂的话说给你听。",
      traLoi: "紫微斗数用出生年月日时排出十二个宫位，再把十四主星和辅星放进去。先看命宫的主星认识自己的个性，再看夫妻、财帛、官禄等宫位各是什么样子，最后看目前的大限和流年走到哪一宫。", altHinh: "紫微斗数十二宫命盘示意图",
      moi: { nhanTren: "免费 · 免注册", tieuDe: "填好出生资料，*马上看到你的十二宫命盘*", cauPhu: "只要生日、时间、性别和出生地。不用姓名，也不用电子邮件。", nhanTieuDe: "你会看到",
        nhan: ["*完整命盘*：十四主星、辅星、四化、大限都在一张图上", "*白话解读*：个性、工作、金钱、感情、家人、健康分章说明", "*目前走到哪里*：这十年和今年、明年各落在哪一宫", "*推算依据*：用的是哪一种排法，写得清清楚楚"],
        minhHoa: "示意图，不是任何人的命盘", tranAn: "大约 30 秒。资料只用来算这一次，关掉页面就没有了。", docTruoc: ["还没准备好？可以先看", "十四主星各代表什么", duongCum("sao")] },
      nut: "排紫微命盘", cum: ["cung", "sao"],
      gioiThieu: { nho: "关于这个工具", lon: "这里的紫微斗数怎么排、怎么读", doan: ["紫微斗数是用农历生日和时辰推算的命盘。十二个宫位代表生活的十二个面向，十四主星像十四种不同个性的人，住在不同宫位就有不同表现。",
        "我们先用程式把命盘排好，再依固定的规则把每颗星在每个宫位的说明组合起来。同一份出生资料，排出来的命盘每次都一样；会跟着年份变的只有大限、小限和流年。"],
        buoc: [["换算。", "把公历换成农历，并依出生地处理时区和夏令时。"], ["安星。", "排出命宫、身宫、十四主星、辅星、四化与大限。"], ["对照。", "每颗星在每个宫位都有一段说明：长处、该留意的地方、可以试试看的小事。"], ["你来判断。", "命盘说的是倾向。像不像你，由你自己决定。"]] },
      hoi: [
        { hoi: "紫微斗数排盘要用公历还是农历生日？", dap: "这里输入公历（西历）生日就好，系统会自动换算成农历再排盘。如果你只记得农历生日，请先查万年历换成公历。" },
        { hoi: "半夜 11 点以后出生，算哪一天？", dap: "紫微斗数把 23:00 之后算作隔天的子时，所以会用隔天的农历日期来排。这是常见的做法之一，也有派别仍算当天，结果页会提醒你。" },
        { hoi: "命宫没有主星是不好吗？", dap: "不是。没有主星叫空宫，看的时候会借对宫（迁移宫）的主星来参考，这样的人比较容易受环境影响，也比较有弹性。命宫空宫的人相当常见。" },
        { hoi: "为什么这里的星曜位置和别的网站有一点不同？", dap: "主星和四化多半一样，差别常出在火星、铃星和闰月，还有戊年、庚年、壬年出生的人的四化，各派别的排法不同。结果页最下方写了我们用的是哪一种。" },
      ],
    },
    {
      mon: "bat-tu", duong: B, ten: "八字排盘", dichVu: "八字排盘", tieuDe: "免费八字排盘：日主、五行、十神与大运", moTa: "输入公历生日与出生时间，免费排出八字四柱，看日主个性、五行强弱、十神，以及目前大运和今年、明年流年的白话说明。",
      nhanTren: "东方命理 · 免费", h1: "八字排盘：你是哪一种日主？", loiDan: "有人说你缺水，有人说你缺火。排出四柱八个字，自己看五行哪一个多、哪一个少，再看两种补五行的方法，跟自己的经验对一对。",
      traLoi: "八字是把出生的年、月、日、时各换成一组天干地支，一共八个字。日柱的天干叫日主，代表你自己；其他七个字和日主的关系叫十神，说的是你跟人相处、用钱、面对规矩和学习的方式。", altHinh: "八字四柱与五行示意图",
      moi: { nhanTren: "免费 · 免注册", tieuDe: "填好出生资料，*马上看到你的八个字*", cauPhu: "只要生日、时间、性别和出生地。不用姓名，也不用电子邮件。", nhanTieuDe: "你会看到",
        nhan: ["*四柱表*：天干、地支、藏干、纳音、神煞一次列齐", "*五行图*：哪一行多、哪一行少，一眼就看出来", "*白话解读*：日主个性、最明显的十神、哪一行对你比较有帮助", "*大运与流年*：点任何一步大运，看那十年的流年和流月"],
        minhHoa: "示意图，不是任何人的八字", tranAn: "大约 30 秒。资料只用来算这一次，关掉页面就没有了。", docTruoc: ["还没准备好？可以先看", "十种日主的个性", duongCum("nhat_chu")] },
      nut: "排八字命盘", cum: ["nhat_chu", "thap_than"],
      gioiThieu: { nho: "关于这个工具", lon: "这里的八字怎么排、怎么读", doan: ["八字也叫四柱。年柱看根源，月柱看成长环境，日柱看自己和伴侣，时柱看子女和晚年。日主强弱、五行多寡、十神分布，合起来就是你的底子。",
        "补五行的方法不止一种，有人看日主强弱，有人看出生季节的寒暖。我们把两种都列出来，不替你选。"],
        buoc: [["换算。", "依节气交接的时刻定月柱，并处理出生地的时区和夏令时。"], ["排柱。", "排出四柱、藏干、十神、大运与流年。"], ["计分。", "天干地支按轻重计分，看日主偏强还是偏弱，计分方式写在结果页最下面的“这张命盘怎么排的”。"], ["你来判断。", "八字说的是底子和节奏。像不像你，由你自己决定。"]] },
      hoi: [
        { hoi: "八字缺某一个五行，要补吗？", dap: "不一定。缺某一行，只表示那方面的特质要多花点力气培养，不等于不好。要先看日主强弱和出生季节，才知道多用哪一行对你比较顺。" },
        { hoi: "八字是以农历新年还是立春换年？", dap: "以立春换年，大约在每年二月四日。一月和立春前出生的人，年柱还算前一年，所以生肖可能和你平常说的不一样。" },
        { hoi: "晚上 11 点以后出生，日柱算哪一天？", dap: "这里用“晚子时”的算法：日柱算当天，时柱用隔天的子时。也有派别把日柱算到隔天。" },
        { hoi: "身强比较好，还是身弱比较好？", dap: "没有哪个比较好。身强的人适合把力气用出去，身弱的人适合先把支持和休息安排好，重点是用对方向。" },
        { hoi: "为什么同一个八字，不同老师说要补的五行不一样？", dap: "因为取用神（挑出对你最有帮助的五行）的方法不止一种，有人看日主强弱（扶抑），有人先看出生季节的寒暖（调候）。我们把两种看法并列出来，不替你选。" },
      ],
    },
  ],
  lich: {
    duong: L, tz: "Asia/Singapore", ten: "黄历择日", dichVu: "黄历择日", tieuDe: "今日黄历：宜忌、吉时与择日查询", moTa: "查今天的黄历：宜什么、忌什么、吉时、冲煞、建除十二神。也可以替结婚、搬家、开市、出行找适合的日子，全家人的生肖一起看。",
    nhanTren: "黄历 · 免费", h1: "今天是好日子吗？今日黄历与择日", loiDan: "先看今天宜什么、忌什么、哪几个时辰比较顺，再替结婚、搬家、开市挑日子。每一条都告诉你为什么。",
    traLoi: "看黄历先看三样：当天的“宜”和“忌”有没有你要办的事、建除十二神合不合、有没有冲到当事人的生肖。三样都过关，再挑一个吉时就够了。",
    gioiThieu: { nho: "关于这本黄历", lon: "宜忌从哪里来、好日子怎么挑", doan: ["宜忌、神煞和建除依清代《钦定协纪辨方书》的表格，月份依节气交接来换。农历日期和节气用 UTC+8 时区计算，台湾、香港、马来西亚、新加坡都通用。",
      "“好日子”的标准写得很清楚：你要办的事列在“宜”、不在“忌”，建除日合适，也没有碰到民间忌日。黄历是传统习俗，家人方便、场地订得到，往往比日子更重要。"],
      buoc: [["看当天。", "宜忌、黄道黑道、建除、冲哪个生肖、方位和吉时都在同一张卡片上。"], ["找日子。", "选一件事和一段时间，我们列出符合条件的日子，并写出理由。"], ["全家一起看。", "输入几个人的出生年，避开冲到任何一个人的日子。"], ["你来决定。", "看病、签约、打官司该什么时候做就什么时候做，不必等好日子。"]] },
    hoi: [
      { hoi: "黄道日就一定是好日子吗？", dap: "不一定。黄道、黑道只看当天的值神。你要办的事还要列在“宜”、不在“忌”，建除也要合适。所以有些黄道日不适合搬家，有些黑道日反而适合收尾、还愿这类事。" },
      { hoi: "冲生肖是什么意思？要避开吗？", dap: "每天的地支会跟某个生肖相冲，例如子日冲马。民间习惯是当事人的生肖被冲时，大事另外挑日子。日常的事不必在意。" },
      { hoi: "为什么不同的黄历写的宜忌不一样？", dap: "各家黄历依据的书不同，有的加了地方习俗，有的删掉重复的项目。这里统一采用《钦定协纪辨方书》的表，并把民间忌日另外标出来，方便你对照。" },
      { hoi: "急着看病或签约，刚好是不宜的日子怎么办？", dap: "直接去。身体不舒服就马上看医生，合同看条款和期限，官司听律师的建议。黄历只适合用在时间有弹性的事情上。" },
    ],
  },
  // ---- BA-3: Tarot + vận năm tới
  tarot: {
    duong: T, ten: "塔罗占卜", dichVu: "线上塔罗占卜", tieuDe: "免费塔罗占卜：先问问题，再抽 78 张牌", moTa: "写下你在想的事，系统帮你挑合适的牌阵。自己洗牌、抽牌，看每张牌的牌义和对问题的回答，工作、感情、复合、金钱都能问，免费、免注册。",
    nhanTren: "伟特塔罗 78 张 · 免费", h1: "免费塔罗占卜：现在想问什么？", loiDan: "写下一个烦恼，亲手洗牌、抽牌。先告诉你偏向可以还是先别急，再说为什么，还有这几天可以试着做的事。",
    traLoi: "塔罗是用 78 张牌的图像，换个角度看眼前的事。写下问题、抽牌摆成牌阵，牌阵里每个位置各有意思，再把牌义、位置、正位或逆位合起来读。它不是用来猜日期或别人心里在想什么，而是帮你找出自己做得到的下一步。", altHinh: "像扇子一样摊开的塔罗牌",
    gioiThieu: { nho: "关于这里的塔罗", lon: "这里怎么读牌", doan: ["牌面用的是 1909 年出版的伟特牌。牌义依伟特（1910）、马瑟斯（1888）等旧书整理，改写成好懂的话；结果下方的“为什么这样说”可以看到依据。",
      "抽牌记录只留在这台装置上，方便你回头看，随时可以删除。你写的问题只用来产生这一次的回答，不会存在服务器。"],
      buoc: [["提问。", "问自己做得到的事，像是“该换工作吗”“该主动联系吗”，回答会清楚很多。"], ["洗牌、抽牌。", "按住按钮时牌就在洗，再从 78 张里挑你有感觉的。"], ["翻牌。", "一张一张翻，看位置和牌义。逆位不等于坏牌。"], ["去做。", "最后给你 72 小时内就能完成的小事，不是看完就算了。"]] },
    hoi: [
      { hoi: "线上塔罗真的有洗牌吗？", dap: "有。你按住按钮的时间和手指的动作，会一次决定 78 张牌的顺序和正逆位，之后就不再更动。要抽哪一张，由你自己选。" },
      { hoi: "抽到逆位是不是不好？", dap: "不是。逆位多半表示这张牌的力量卡住了、往内走，或是来得比较慢。把它当成“这里可以松一松”的提醒就好。" },
      { hoi: "可以知道对方心里怎么想吗？", dap: "牌读不到别人的心。问这类问题时，我们会读你这一边：你现在站在哪里、可以先做什么。" },
      { hoi: "同一个问题可以一直重抽吗？", dap: "因为不满意就马上重抽，通常会越看越乱。等情况有变化，或过几天再问比较好。要是有哪张牌一直出现，这里会帮你整理出来。" },
    ],
  },
  namToi: {
    mon: "thoi-gian", duong: N, ten: "流年运势", dichVu: "流年与每月运势", tieuDe: "{nam} 流年运势免费算：紫微、八字每月运势", moTa: "{nam} 年对你来说是怎样的一年？输入生日和出生时间，把紫微流年、八字流月、生肖、风水方位和吉日放在一起看，告诉你哪几个月可以冲、哪几个月慢慢来。",
    nhanTren: "流年运势 · 免费", h1: "{nam} 流年运势：这一年对你来说怎么走？", loiDan: "未来三个月、十二个月，还有一整年。不只看生肖，也把紫微、八字、吉日放在一起，告诉你什么时候使力、什么时候喘口气。",
    traLoi: "流年运势看的是新的一年和你的命盘碰在一起时，哪些事会变得比较明显。只看一种方法容易偏，所以这里把八字的流年流月、紫微的流年流月、生肖的合与冲，按月份排在一起，找出好几种看法都说顺的月份，以及提醒你放慢的月份。", altHinh: "八字四柱与五行示意图",
    moi: { nhanTren: "免费 · 免注册", tieuDe: "填好出生资料，*马上看到未来十二个月*", cauPhu: "只要生日、时间、性别和出生地，不用姓名。", nhanTieuDe: "你会看到",
      nhan: ["*90 天时间轴*：紫微和八字都说顺的那几段", "*未来三个月*：每个月一件重点事，加上吉日", "*十二个月运势*：哪几个月使力，哪几个月慢一点", "*该避免和该做的事*：一整年的检查清单"],
      minhHoa: "示意图，不是任何人的命盘", tranAn: "大约 30 秒。资料只用来算这一次，关掉页面就没有了。", docTruoc: ["还没准备好？可以先看", "十种日主的个性", duongCum("nhat_chu")] },
    nut: "看我的流年运势", cum: [],
    gioiThieu: { nho: "关于这份运势", lon: "一年的事，用几种方法一起看", doan: ["八字的一年从立春开始，紫微的一年从农历正月初一开始。所以公历 1、2 月时，两边看到的年份可能不同；看法不一样时，我们会照实写出来。",
      "这里不打分数。我们数的是有几种看法说顺、几种提醒你留意，最后怎么做由你决定。"],
      buoc: [["排盘。", "依固定规则算出大运、流年、流月，以及紫微的大限、流年、流月。"], ["对照。", "把生肖合冲、适合你的方位和吉日放到同一个月份。"], ["整理。", "挑出好几种看法都说顺的月份，和建议放慢的月份。"], ["行动。", "每个月只给你一件最值得做的事。"]] },
    hoi: [
      { hoi: "流年是从哪一天开始算？", dap: "八字从立春（2 月 4 日前后）换年，紫微和生肖从农历正月初一换年。每个月份用的是哪一种，页面上都有写。" },
      { hoi: "犯太岁的那一年一定不好吗？", dap: "不会。犯太岁是看生肖的民俗，同一个生肖的人都一样。把它当成提醒：大事多准备一点，记得做身体检查。你自己的状况，看命盘会更准确地对到你。" },
      { hoi: "紫微和八字说的不一样，要听哪一个？", dap: "两种方法看的面向不同：紫微看工作、钱、家庭等领域，八字看你自己的力量跟这一年相比如何。不一样时，把提醒留意的那边当成安全范围，先小规模试试。" },
      { hoi: "不知道出生时间可以看吗？", dap: "目前需要出生时间才能看。可以先找出生证明或问家人。只想看生肖和吉日的话，黄历择日页面可以直接用。" },
    ],
  },
  kq: { doiNgay: "换一组出生资料", mucLuc: "这一页的内容", hay: "长处", luu: "留意", viec: "试试看" },
  phuCongCu: { gd: { "moi.mh_nam": "年", "moi.mh_thang": "月", "moi.mh_ngay": "日", "moi.mh_gio": "时", "moi.mh_kim": "金", "moi.mh_moc": "木", "moi.mh_thuy": "水", "moi.mh_hoa": "火", "moi.mh_tho": "土", "moi.tv_menh": "命宫", "moi.tv_phu_mau": "父母", "moi.tv_phuc_duc": "福德", "moi.tv_dien_trach": "田宅", "moi.tv_quan_loc": "官禄", "moi.tv_no_boc": "仆役", "moi.tv_thien_di": "迁移", "moi.tv_tat_ach": "疾厄", "moi.tv_tai_bach": "财帛", "moi.tv_tu_tuc": "子女", "moi.tv_phu_the": "夫妻", "moi.tv_huynh_de": "兄弟", "moi.tv_giua": "你的命盘", "moi.tv_giua_phu": "十二宫 · 生活各方面" } },
  trangChu: {
    nhanTren: "Hieuban · 免费 · 免注册", h1: "你的*命宫主星*是哪一颗？", quenNhan: "有没有说中你？",
    quen: ["别人的事一口答应，自己的事一拖再拖。", "明明想好了，要开口又先问大家的意见。", "计划写得很漂亮，第三天就换新的。", "钱赚得到，就是不知道花到哪里去。", "嘴上说没关系，心里记了三年。", "什么都自己来，累了才说没人帮。"],
    loiDan: "填生日和时间，三十秒排好紫微命盘或八字，看你强在哪里、容易卡在哪里，还有*这十年和今年走到哪一步*。", chip: ["不用注册，不留资料", "像不像，由你决定"], altHinh: "插图：十二地支围成一圈，中间是一弯新月", vong: ["子丑寅卯辰巳午未申酉戌亥", 5], tieuDeForm: "先排一张看看",
    soSanh: { nho: "为什么在这里看", lon: "聊天机器人说得很顺，但命盘排对了吗？", moTa: "排错一颗星，后面说得再好也没用。这里先把盘排对，再谈怎么看。", cot: ["比较项目", "Hieuban", "一般 AI 聊天机器人"], phu: ["固定的推算程式＋写好的说明", "在对话框里自由提问"], huyHieu: "专做命盘",
      hang: [["命盘推算", "程式照固定规则排盘，同一份资料每次结果都一样", "不一定真的照规则排，问两次可能得到两张不同的盘", 1], ["时区与夏令时", "依出生地自动换算，并告诉你调整了多少时间", "多半不会主动问", 1], ["说明的来源", "每段说明事先写好，古籍引文附书名", "常说不清楚出自哪一本书", 0],
        ["派别不同时", "用哪一种排法写清楚；补五行的两种看法并列", "多半只给一个答案，很少提到还有别的算法", 0], ["说话的方式", "长处、该留意的、可以做的都会写，不吓人", "看你怎么问，有时一味说好话", 1], ["你的资料", "不用姓名和账号，算完就丢", "对话可能被留下来", 1]],
      ket: "老实说：我们也用 AI 帮忙写和检查文字，但排盘和规则都是固定的程式，不会让 AI 自己编。", chuGiai: "Hieuban 与一般 AI 聊天机器人在排命盘时的比较", co: "有", khong: "没有", tuy: "不一定" },
    mon: { nho: "免费工具", lon: "从命盘到塔罗，都是中文", moTa: "下面五样从头到尾都有完整中文。其他工具目前是英文界面，一样免费。", nhanEn: "英文",
      the: [{ kieu: "tu-vi", href: Z, ten: "紫微斗数", mo: "十二宫命盘、大限与流年" }, { kieu: "bat-tu", href: B, ten: "八字", mo: "四柱、五行强弱、十神与大运" }, { kieu: "nam", href: N, ten: "流年运势", mo: "未来十二个月，哪个月可以使力、哪个月放慢" }, { kieu: "tarot", href: T, ten: "塔罗占卜", mo: "依你的问题抽牌，看该怎么做" }, { kieu: "lich", href: L, ten: "黄历择日", mo: "今天宜什么、忌什么，哪天适合办事" }, ...EN.slice(0, 3).map(([href, ten, mo, kieu]) => ({ kieu, href, ten, mo, en: true }))] },
    cum: { nho: "认识命盘", lon: "先弄懂这些名词", moTa: "看命盘时遇到不懂的名词，来这里查。每一页都先说结论，再慢慢解释。" },
    cachLam: { nho: "我们的做法", lon: "一份解读是怎么来的", buoc: [["推算。", "同一套程式排盘，同样的出生资料永远得到同样的结果，每一步都看得到。"], ["查对。", "每颗星、每个十神都有事先写好的说明，引用古籍的地方附上书名。"], ["组合。", "由固定规则决定哪些段落出现、怎么排顺序。"], ["你来确认。", "每一段都写长处，也写该留意的地方。像不像你，只有你知道。"]] },
    hoiNho: "常见问题", hoiLon: "开始之前",
    hoi: [
      { hoi: "需要注册或付费吗？", dap: "不用。紫微斗数和八字排盘都免费，不需要姓名、电子邮件或账号，输入出生日期、时间、性别和出生地就能看结果。" },
      { hoi: "不知道出生时间怎么办？", dap: "可以先看出生证明（报生纸）上有没有写时间，或问问家人。紫微斗数和八字的时柱都要靠出生时间，如果只知道大概，可以把前后几个时辰各排一次，看哪一张比较像自己。" },
      { hoi: "紫微斗数和八字，该看哪一个？", dap: "想知道感情、工作、金钱各方面的样子，先看紫微斗数，它把生活分成十二个宫位。想知道自己的个性底子和每十年的节奏，先看八字。两个方法角度不同，说法不一样很正常。" },
      { hoi: "这里会告诉我未来会发生什么事吗？", dap: "不会。命盘说的是倾向和节奏，我们只写长处、该留意的地方和可以做的小事，不预测意外、疾病或寿命。" },
    ],
    rieng: ["你的资料不会留下来。", "出生资料只用来计算这一次的结果，不保存、不需要账号，也不会传给别人。"],
  },
  trang: { trangChu: "首页", duongDan: "目前位置", hoiDap: "常见问题", hoiDapNho: "还想知道", traLoi: "先说结论", tiepTheo: "看看自己的命盘", xemHet: "全部", docTiepNho: "同系列", ke: "接着看", nguon: "内容依据", banBienTap: "Hieuban 编辑部整理", mienTru: "内容供你认识自己、了解传统文化，不能代替专业意见。", bangSao: "{x}在十二宫的意思", bangCung: "十四主星在{x}的意思" },
};
