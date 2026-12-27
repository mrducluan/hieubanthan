/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// UI-5 — toàn bộ chữ GIAO DIỆN của bản giản thể: khung, trang chủ, hai công cụ, trang kiến thức. Lời của sao, cung, thập thần, nhật chủ ở engine
// (`kb/data/ban_gon/zh-hans`). Máy soạn, máy đọc như người Đài Loan và duyệt theo uỷ quyền (docs/soat/2026-12-ui-5.md).
import type { TuDien } from "@/lib/ban/kieu";
import { CUM_ZH, duongCum, GOC_ZH, type MaCum } from "@/lib/zh-hans/goc";

const Z = `${GOC_ZH}/ziwei`, B = `${GOC_ZH}/bazi`;
const cum = (c: MaCum) => [duongCum(c), CUM_ZH[c].ten] as const;
const lien = (c: MaCum, mo_ta: string) => ({ href: duongCum(c), ten: CUM_ZH[c].ten, mo_ta });
/** Công cụ mới có giao diện tiếng Anh. */
const EN: [string, string, string, string][] = [
  ["/en/numerology", "生命灵数", "生日与姓名里的四个核心数字", "than-so"], ["/en/tarot", "塔罗牌", "想一个问题，抽牌找方向", "tarot"],
  ["/en/i-ching", "易经占卦", "掷三枚硬币，看卦象怎么说", "kinh-dich"], ["/en/feng-shui", "居家风水", "门、床、炉灶适合朝哪边", "phong-thuy"],
  ["/en/astrology", "西洋占星", "本命盘、宫位与未来十二个月", "chiem-tinh"], ["/en/face-reading", "面相", "十二宫部位与流年部位", "nhan-tuong"],
  ["/en/qi-men", "奇门遁甲", "哪个时辰、往哪个方向比较顺", "ky-mon"], ["/en/auspicious-dates", "黄历择日", "找适合办事的日子", "lich"],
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
        trang: " 页", lien_ket_cuoi: "页尾连结", mang_xa_hoi: "社群账号", tren: "Hieuban 的 {x}", ma_so: "登记号码", bo_cong_thuong: "已向越南工商部登记", ban_quyen: "© {x} Hieuban（hieuban.com）版权所有。",
        tuy_chon_cookie: "Cookie 设定", doi_ngon_ngu: "", cookie_hoi: "是否同意使用分析用 Cookie", cookie_loi: "我们想用 Google Analytics 的 Cookie 了解哪些页面对大家有帮助。不会送出姓名或出生资料，也不拿来投放个人化广告。之后随时可以在页尾更改。",
        cookie_chi_tiet: "了解更多", cookie_tu_choi: "不同意", cookie_dong_y: "同意", sang_nen_sang: "切换成浅色", sang_nen_toi: "切换成深色", menu_giao_dien: "外观",
        tb_nhan: "快速切换页面", tb_tieu_de: "快速前往", tb_mo_rong: "展开侧边栏", tb_thu_gon: "收起侧边栏", tb_mo_nhom: "展开“{x}”", vi_ten: "", vi_so_du: "{x}", vi_mien_phi: "", vi_nap: "", vi_xem: "",
      },
      ben: [
        { ma: "cong_cu", ten: "免费排盘", en: "", muc: [
          { ma: "tu_vi", duong: Z, ten: "紫微斗数", en: "", icon: "quy_dao" }, { ma: "bat_tu", duong: B, ten: "八字排盘", en: "", icon: "lop" }] },
        { ma: "kien_thuc", ten: "认识命盘", en: "", muc: [
          { ma: "sao", duong: duongCum("sao"), ten: CUM_ZH.sao.ten, en: "", icon: "sao" }, { ma: "cung", duong: duongCum("cung"), ten: CUM_ZH.cung.ten, en: "", icon: "la_ban" },
          { ma: "thap_than", duong: duongCum("thap_than"), ten: CUM_ZH.thap_than.ten, en: "", icon: "can" }, { ma: "nhat_chu", duong: duongCum("nhat_chu"), ten: CUM_ZH.nhat_chu.ten, en: "", icon: "mat_troi" }] },
        { ma: "tieng_anh", ten: "英文版工具", en: "", muc: [
          { ma: "en_so", duong: "/en/numerology", ten: "生命灵数", en: "", icon: "so" }, { ma: "en_tarot", duong: "/en/tarot", ten: "塔罗牌", en: "", icon: "bai" },
          { ma: "en_dich", duong: "/en/i-ching", ten: "易经占卦", en: "", icon: "lua" }, { ma: "en_phong_thuy", duong: "/en/feng-shui", ten: "居家风水", en: "", icon: "nha" },
          { ma: "en_sao", duong: "/en/astrology", ten: "西洋占星", en: "", icon: "lap_lanh" }, { ma: "en_mat", duong: "/en/face-reading", ten: "面相", en: "", icon: "mat" }] },
      ],
      dem: { sao: 14, cung: 12, thap_than: 10, nhat_chu: 10 },
      thanh: [
        { tru: Z, ma: "tuvi", ten: "紫微斗数", en: "", muc: [{ ma: "cong_cu", duong: Z, nhan: "我的命盘", en: "" }, { ma: "sao", duong: duongCum("sao"), nhan: CUM_ZH.sao.ten, dem: "sao", en: "" }, { ma: "cung", duong: duongCum("cung"), nhan: CUM_ZH.cung.ten, dem: "cung", en: "" }] },
        { tru: B, ma: "battu", ten: "八字", en: "", muc: [{ ma: "cong_cu", duong: B, nhan: "我的八字", en: "" }, { ma: "thap_than", duong: duongCum("thap_than"), nhan: CUM_ZH.thap_than.ten, dem: "thap_than", en: "" }, { ma: "nhat_chu", duong: duongCum("nhat_chu"), nhan: CUM_ZH.nhat_chu.ten, dem: "nhat_chu", en: "" }] },
      ],
      duong: { "/": GOC_ZH, "/tu-vi": Z, "/bat-tu": B, "/chinh-sach-rieng-tu": `${GOC_ZH}/privacy`, "/gioi-thieu": `${GOC_ZH}/about` },
      phu: {},
    },
    menu: [
      { href: Z, ten: "紫微斗数", bieu_tuong: "sao", di_dong: true, con: [{ href: Z, ten: "免费排盘", mo_ta: "十二宫命盘、大限与流年" }, lien("sao", "每颗星的个性、长处与该留意的地方"), lien("cung", "感情、工作、金钱各看哪一宫")] },
      { href: B, ten: "八字", bieu_tuong: "lap_lanh", di_dong: true, con: [{ href: B, ten: "免费排盘", mo_ta: "四柱、五行强弱、大运与流年" }, lien("thap_than", "你跟人相处、用钱、守规矩的方式"), lien("nhat_chu", "出生那天的天干，代表你自己")] },
      { href: "/en", ten: "更多工具", bieu_tuong: "la_ban", di_dong: false, con: EN.map(([href, ten, mo_ta]) => ({ href, ten: `${ten}（英文）`, mo_ta })) },
      { href: `${GOC_ZH}/about`, ten: "关于我们", bieu_tuong: "nguoi", di_dong: false, con: [] },
    ],
    tab: [
      { href: Z, ten: "紫微", bieu_tuong: "sao", di_dong: true, con: [] }, { href: B, ten: "八字", bieu_tuong: "lap_lanh", di_dong: true, con: [] },
      { href: duongCum("sao"), ten: "主星", bieu_tuong: "sach", di_dong: true, con: [] }, { href: duongCum("cung"), ten: "宫位", bieu_tuong: "la_ban", di_dong: true, con: [] },
      { href: duongCum("thap_than"), ten: "十神", bieu_tuong: "trai_tim", di_dong: true, con: [] },
    ],
    chanTrang: {
      gioiThieu: "用同一份出生资料排紫微斗数和八字。推算过程公开，古籍出处写清楚，给你拿来认识自己，不是替你下定论。",
      camKet: ["出生资料只用来算这一次，不保存", "命盘由本站程式直接推算，出生资料不会交给第三方", "不卖资料，也不放针对个人的广告"],
      mienTru: "内容依古籍与参考书整理，供你认识自己、了解传统文化，不是预言，也不能代替医生、心理咨询师、律师或理财顾问的意见。Hieuban 编辑部整理。",
      ungHo: "赞助我们（英文页面）",
      cot: [
        { ten: "免费排盘", ds: [[Z, "紫微斗数排盘"], [B, "八字排盘"]] },
        { ten: "认识命盘", ds: [[...cum("sao")], [...cum("cung")], [...cum("thap_than")], [...cum("nhat_chu")]] },
        { ten: "英文版工具", ds: EN.map(([h, t]) => [h, t]) },
        { ten: "关于", ds: [[`${GOC_ZH}/about`, "关于我们与推算方式"], [`${GOC_ZH}/privacy`, "隐私说明"], ["/en", "English"], ["/", "Tiếng Việt"]] },
      ],
    },
  },
  form: {
    ngay: "出生日期（公历）", nam: "年（公元）", namGoiY: "公元年", thang: "月", thangX: "{x} 月", ngayO: "日", ngayX: "{x} 日", gio: "出生时间", gioO: "时（24 小时制）", gioDs: Array.from({ length: 24 }, (_, i) => `${i} 时`), phut: "分", phutX: "{x} 分",
    gioiTinh: "性别", nu: "女", nam_: "男", noi: "出生地", mon: "想先看哪一个？",
    loiNgay: "请确认出生日期（公历，1920 年以后）。", loiThieu: "请选择出生时间和性别。", loiChung: "资料有误或服务器忙碌，请检查后再试一次。", dangTinh: "排盘中…",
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
  kq: {
    doiNgay: "换一组出生资料", mucLuc: "这一页的内容", muc: { tongQuan: "总览", baiDoc: "白话解读", laSo: "命盘", van: "大运流年" }, giaoDien: "命盘样式", dem: "夜空", giay: "古书",
    hay: "长处", luu: "留意", viec: "试试看", thoiDiem: "时间", hoa: "四化", docThem: "完整说明", docChuong: "看这一章", moHet: "全部展开", thuGon: "收起", chuongX: "第 {x} 章", cacChuong: "各章", tiep: "下一章",
    baiDocNho: "白话解读", baiDocLon: "一章一章看", cachTinh: "这张命盘怎么排的", laSoNho: "完整命盘", laSoLon: "把八个字摊开来看", laSoMoTa: "给想看细节的人：藏干、纳音、十二长生、神煞、合冲刑害都在这里。", tenLaSoTv: "十二宫命盘", dangTai: "载入中…",
    bt: { nhatChu: "你的日主是{x}", nhatChuTre: "孩子的日主是{x}", phu: "四柱", nguGiac: "五行相生相克", vong: "干支合冲刑害", ch: { con_nguoi: "你的个性与底子", ngu_hanh: "五行强弱，哪一行对你比较有帮助", thap_than: "你最明显的十神", dai_van: "目前这十年", nam: "今年和明年" }, hanhNhieu: "五行比例", viecMau: "{hanh}（{tu}）：{loi}", canBu: "哪一行对你比较有帮助", tru: "四柱",
      cauTinh: "月柱以节气交接的时刻为准，依出生地的时区换算。" },
    tv: { menh: "你的命宫：{x}", menhTre: "孩子的命宫：{x}", muonMenh: "命宫是空宫，借对宫的{x}", bamCung: "点任何一个宫位，看那里的星在说什么。", hanTieuDe: "十二个大限：点一个，看那十年", phuTinh: "同宫的辅星与煞星", daiHanCung: "大限虚岁 {x}",
      ch: [{ ma: "con_nguoi", ten: "你的个性与内心", cung: ["Mệnh", "Phúc Đức"] }, { ma: "cong_viec", ten: "工作与事业", cung: ["Quan Lộc"] }, { ma: "tien", ten: "金钱与居住", cung: ["Tài Bạch", "Điền Trạch"] }, { ma: "tinh_cam", ten: "感情与伴侣", cung: ["Phu Thê"] },
        { ma: "gia_dinh", ten: "父母、手足与孩子", cung: ["Phụ Mẫu", "Huynh Đệ", "Tử Nữ"] }, { ma: "ban_be", ten: "朋友与出外", cung: ["Nô Bộc", "Thiên Di"] }, { ma: "suc_khoe", ten: "健康与作息", cung: ["Tật Ách"] }], chNam: "目前大限与流年",
      cauTinh: "依农历排盘，四化照年干：戊年化科用右弼，庚年用太阳、武曲、太阴、天同，壬年化科用左辅；火星、铃星依年支与出生时辰起；闰月十六日起算下个月。" },
  },
  phuCongCu: {
    gd: {
      "moi.tv_menh": "命宫", "moi.tv_phu_mau": "父母", "moi.tv_phuc_duc": "福德", "moi.tv_dien_trach": "田宅", "moi.tv_quan_loc": "官禄", "moi.tv_no_boc": "仆役", "moi.tv_thien_di": "迁移", "moi.tv_tat_ach": "疾厄", "moi.tv_tai_bach": "财帛", "moi.tv_tu_tuc": "子女", "moi.tv_phu_the": "夫妻", "moi.tv_huynh_de": "兄弟",
      "moi.tv_giua": "十二宫命盘", "moi.tv_giua_phu": "生日 · 时辰 · 出生地", "moi.mh_nam": "年", "moi.mh_thang": "月", "moi.mh_ngay": "日", "moi.mh_gio": "时", "moi.mh_kim": "金", "moi.mh_moc": "木", "moi.mh_thuy": "水", "moi.mh_hoa": "火", "moi.mh_tho": "土",
      "qr.aria": "扫描后打开 {url} 的 QR 码", "qr.la_so": "扫描看你自己的命盘",
    },
    bt: {
      "bang.aria": "四柱表", "bang.muc": "项目", "tru.nam": "年柱", "tru.thang": "月柱", "tru.ngay": "日柱", "tru.gio": "时柱", "tru_ngan.nam": "年", "tru_ngan.thang": "月", "tru_ngan.ngay": "日", "tru_ngan.gio": "时",
      "y_tru.nam": "祖上 · 根源", "y_tru.thang": "父母 · 环境", "y_tru.ngay": "自己 · 伴侣", "y_tru.gio": "子女 · 晚年", "hang.thap_than": "十神", "hang.thien_can": "天干", "hang.dia_chi": "地支", "hang.tang_can": "藏干", "hang.nap_am": "纳音", "hang.tinh_van": "星运", "hang.tinh_van_goi_y": "日主在各地支的十二长生",
      "hang.tu_toa": "自坐", "hang.tu_toa_goi_y": "各柱天干坐在自己地支上的状态", "hang.than_sat": "神煞", "kv": "空", "kv.title": "空亡（依日柱所在的旬）", "nhat_chu": "日主",
      "qh.luc_hop": "六合", "qh.tam_hop": "三合", "qh.ban_hop": "半合", "qh.tam_hoi": "三会", "qh.luc_xung": "六冲", "qh.tuong_hinh": "相刑", "qh.tu_hinh": "自刑", "qh.luc_hai": "六害", "qh.tuong_pha": "相破", "qh.can_ngu_hop": "天干五合", "qh.can_tuong_xung": "天干相冲",
      "vong.aria": "十二地支图：{ds}", "vong.giua": "十二地支", "vong.khong_co": "四柱之间没有合冲", "vong.trong": "四柱之间没有明显的合、冲、刑、害。",
      "ng.aria": "五行图：{ds}；日主属{nc}", "ng.chu_thich": "→ 实线", "ng.sinh": "：相生 · ", "ng.net_dut": "⇢ 虚线", "ng.khac": "：相克 · 圈越大分数越高", "ng.thieu": " · 缺{ds}", "than.nhuoc": "身弱", "than.trung_hoa": "中和", "than.vuong": "身强", "than.ket": "*{ket}* · 生助日主的力量 {pt}%",
      "dv.tieu_de": "大运 · 每步十年", "dv.khoi": "出生后 {nam} 年 {thang} 个月起运 · {chieu}", "dv.thuan": "顺行", "dv.nghich": "逆行", "dv.aria": "各步大运", "dv.tu_tuoi": "满 {tuoi} 岁起",
      "ln.tieu_de": "{nam} 年流年", "ln.chi": "/ 地支{tt}", "ln.nhat_chu": "{nap} · 星运 {ts}", "ln.trong_van": "在{can}{chi}大运（{tt}）里", "ln.thang_tieu_de": "十二流月（以节气分月，寅月为第一个月）", "ln.thang": "{chi}月",
    },
    tv: {
      "han.aria": "{tu} 到 {den} 岁，{cung}，{nam} 年开始", "han.cung": "{cung}", "han.dai_han": "大限", "han.dong_han": "童限", "han.nam": "{nam} 年", "han.nhan_dh": "{loai} 虚岁 {tu}–{den}", "han.sao_hoa": "{sao}{hoa}", "han.tuoi": "虚岁 {tu}–{den}",
      "khung.gon_goi_y": "目前是精简版：只显示宫名和主星。按“放大”看辅星，再左右滑动；点一个宫位看说明。", "khung.phong": "放大", "khung.phong_goi_y": "左右滑动看整张命盘，点一个宫位看说明。", "khung.thu": "缩回屏幕宽度",
      "ls.am_duong_ly": "{nhan} · 大限{ly}", "ls.aria_cung": "{cung}{than}，{can}{chi}，大限 {tu} 到 {den} 岁：{chinh}{han}", "ls.aria_han": "；大限、流年四化：{ds}", "ls.aria_han_muc": "{lop}{sao}{hoa}", "ls.aria_dh": "大限", "ls.aria_ln": "流年", "ls.aria_hoa": "{hoa}", "ls.aria_than": "（身宫）",
      "ls.chu_giai_ds_1": "亮度：庙 · 旺 · 得（得地） · 利（利益）", "ls.chu_giai_ds_2": "平（平和） · 不（不得地） · 陷", "ls.cua": "（{ten}）", "ls.dai_han": "大限", "ls.dong_han": "童限", "ls.hoa": "{hoa}", "ls.huy_dh": "限", "ls.huy_ln": "年", "ls.luu_nien": "流年", "ls.nam_xem_chu": "{nam} {can_chi} · 虚岁 {tuoi}",
      "ls.trang_tri": "紫微斗数", "ls.nhan_giua": "紫微斗数命盘", "ls.nhuan": "（闰）", "ls.than": "身宫", "ls.than_chu": "{menh} · 身主 {than}", "ls.than_gon": " · 身", "ls.them_sao": "还有 {so} 颗", "ls.tien_to_dh": "限·", "ls.tien_to_ln": "年·", "ls.tieu_de": "紫微斗数十二宫命盘{cua}", "ls.tieu_han": "小限", "ls.triet": "截路", "ls.tuan": "旬空", "ls.tuan_triet": "旬空 · 截路", "ls.vo_chinh_dieu": "空宫",
      "ls.duong_lich": "公历", "ls.am_lich": "农历", "ls.am_lich_chu": "{nam} 年{nhuan} {thang} 月 {ngay} 日 {gio}时", "ls.am_duong": "阴阳", "ls.ban_menh": "纳音", "ls.cuc": "五行局", "ls.menh_chu": "命主", "ls.than_cu": "身宫在", "ls.nam_xem": "流年", "ls.tru_nam": "年柱", "ls.tru_thang": "月柱", "ls.tru_ngay": "日柱", "ls.tru_gio": "时柱",
      "tat.mieu": "庙", "tat.vuong": "旺", "tat.dac": "得", "tat.loi": "利", "tat.binh": "平", "tat.bat": "不", "tat.ham": "陷",
    },
  },
  trangChu: {
    nhanTren: "Hieuban · 免费 · 免注册", h1: "你的*命宫主星*是哪一颗？", quenNhan: "有没有说中你？",
    quen: ["别人的事一口答应，自己的事一拖再拖。", "明明想好了，要开口又先问大家的意见。", "计划写得很漂亮，第三天就换新的。", "钱赚得到，就是不知道花到哪里去。", "嘴上说没关系，心里记了三年。", "什么都自己来，累了才说没人帮。"],
    loiDan: "填生日和时间，三十秒排好紫微命盘或八字，看你强在哪里、容易卡在哪里，还有*这十年和今年走到哪一步*。", chip: ["不用注册，不留资料", "像不像，由你决定"], altHinh: "插图：十二地支围成一圈，中间是一弯新月", vong: ["子丑寅卯辰巳午未申酉戌亥", 5], tieuDeForm: "先排一张看看",
    soSanh: { nho: "为什么在这里看", lon: "聊天机器人说得很顺，但命盘排对了吗？", moTa: "排错一颗星，后面说得再好也没用。这里先把盘排对，再谈怎么看。", cot: ["比较项目", "Hieuban", "一般 AI 聊天机器人"], phu: ["固定的推算程式＋写好的说明", "在对话框里自由提问"], huyHieu: "专做命盘",
      hang: [["命盘推算", "程式照固定规则排盘，同一份资料每次结果都一样", "不一定真的照规则排，问两次可能得到两张不同的盘", 1], ["时区与夏令时", "依出生地自动换算，并告诉你调整了多少时间", "多半不会主动问", 1], ["说明的来源", "每段说明事先写好，古籍引文附书名", "常说不清楚出自哪一本书", 0],
        ["派别不同时", "用哪一种排法写清楚；补五行的两种看法并列", "多半只给一个答案，很少提到还有别的算法", 0], ["说话的方式", "长处、该留意的、可以做的都会写，不吓人", "看你怎么问，有时一味说好话", 1], ["你的资料", "不用姓名和账号，算完就丢", "对话可能被留下来", 1]],
      ket: "老实说：我们也用 AI 帮忙写和检查文字，但排盘和规则都是固定的程式，不会让 AI 自己编。", chuGiai: "Hieuban 与一般 AI 聊天机器人在排命盘时的比较", co: "有", khong: "没有", tuy: "不一定" },
    mon: { nho: "免费工具", lon: "两套命盘，一份出生资料", moTa: "紫微斗数和八字已经有完整中文。其他工具目前是英文界面，一样免费。", nhanEn: "英文",
      the: [{ kieu: "tu-vi", href: Z, ten: "紫微斗数", mo: "十二宫命盘、大限与流年" }, { kieu: "bat-tu", href: B, ten: "八字", mo: "四柱、五行强弱、十神与大运" }, ...EN.slice(0, 6).map(([href, ten, mo, kieu]) => ({ kieu, href, ten, mo, en: true }))] },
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
