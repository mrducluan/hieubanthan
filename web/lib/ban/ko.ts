// UI-5 — toàn bộ chữ GIAO DIỆN của bản tiếng Hàn: khung, trang chủ, công cụ 사주, trang kiến thức. Lời của nhật chủ, thập thần ở engine
// (`kb/data/ban_gon/ko`). Máy soạn, máy đọc như người Hàn và duyệt theo uỷ quyền (docs/soat/2026-12-ui-5.md).
import type { TuDien } from "@/lib/ban/kieu";
import { CUM_KO, duongCumKo, GOC_KO, SAJU } from "@/lib/ko/goc";

const NC = duongCumKo("nhat_chu"), TT = duongCumKo("thap_than");
/** Công cụ mới có giao diện tiếng Anh. */
const EN: [string, string, string, string][] = [
  ["/en/zi-wei-dou-shu", "자미두수", "열두 궁으로 보는 명반", "tu-vi"], ["/en/numerology", "수비학", "생일과 이름에 담긴 네 가지 숫자", "than-so"], ["/en/tarot", "타로", "궁금한 일 하나를 카드로 보기", "tarot"],
  ["/en/i-ching", "주역점", "동전 세 개로 괘 뽑기", "kinh-dich"], ["/en/feng-shui", "집 풍수", "문, 침대, 주방에 맞는 방향", "phong-thuy"], ["/en/astrology", "서양 점성술", "출생 차트와 앞으로 열두 달", "chiem-tinh"],
  ["/en/face-reading", "관상", "얼굴 부위와 나이별 운", "nhan-tuong"], ["/en/auspicious-dates", "택일(좋은 날 찾기)", "하려는 일에 맞는 날 고르기", "lich"],
];
const GIO = Array.from({ length: 24 }, (_, n) => (n === 0 ? "밤 12시(0시)" : n === 12 ? "낮 12시" : `${n < 12 ? "오전" : "오후"} ${n % 12}시`));

export const TD: TuDien = {
  ngoac: ["“", "”"],
  kh: {
    lang: "ko", nhay: "본문으로 가기",
    phong: { than: '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic"', tieuDe: '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic"' },
    phu: {
      ma: "ko", goc: GOC_KO, vuaXem: "방금 본 페이지",
      k: {
        ten_site: "Hieuban", ve_trang_chu: "Hieuban 홈", dieu_huong: "주 메뉴", mo_menu: "메뉴 열기", mo_menu_con: "{x} 메뉴 열기", menu: "메뉴", menu_day_du: "전체 메뉴", cac_muc: "{x} 관련 페이지",
        trang: "개 글", lien_ket_cuoi: "하단 링크", mang_xa_hoi: "소셜 미디어", tren: "Hieuban {x}", ma_so: "등록번호", bo_cong_thuong: "베트남 산업통상부 등록", ban_quyen: "© {x} Hieuban (hieuban.com). All rights reserved.",
        tuy_chon_cookie: "쿠키 설정", doi_ngon_ngu: "", cookie_hoi: "분석용 쿠키 사용 동의", cookie_loi: "어떤 페이지가 도움이 되는지 알 수 있게 Google Analytics 쿠키를 써도 될까요? 이름과 생년월일은 보내지 않고 맞춤 광고에도 쓰지 않아요. 언제든 페이지 아래쪽에서 바꿀 수 있어요.",
        cookie_chi_tiet: "자세히", cookie_tu_choi: "거절", cookie_dong_y: "동의", sang_nen_sang: "밝은 화면으로 바꾸기", sang_nen_toi: "어두운 화면으로 바꾸기", menu_giao_dien: "화면 모드",
        tb_nhan: "페이지 바로가기", tb_tieu_de: "바로가기", tb_mo_rong: "사이드바 펼치기", tb_thu_gon: "사이드바 접기", tb_mo_nhom: "{x} 펼치기", vi_ten: "", vi_so_du: "{x}", vi_mien_phi: "", vi_nap: "", vi_xem: "",
      },
      ben: [
        { ma: "cong_cu", ten: "무료로 보기", en: "", muc: [{ ma: "saju", duong: SAJU, ten: "사주 보기", en: "", icon: "lop" }] },
        { ma: "kien_thuc", ten: "사주 읽는 법", en: "", muc: [{ ma: "nhat_chu", duong: NC, ten: CUM_KO.nhat_chu.ten, en: "", icon: "mat_troi" }, { ma: "thap_than", duong: TT, ten: CUM_KO.thap_than.ten, en: "", icon: "can" }] },
        { ma: "tieng_anh", ten: "영어로 된 도구", en: "", muc: [
          { ma: "en_tu_vi", duong: "/en/zi-wei-dou-shu", ten: "자미두수", en: "", icon: "quy_dao" }, { ma: "en_so", duong: "/en/numerology", ten: "수비학", en: "", icon: "so" }, { ma: "en_tarot", duong: "/en/tarot", ten: "타로", en: "", icon: "bai" },
          { ma: "en_dich", duong: "/en/i-ching", ten: "주역점", en: "", icon: "lua" }, { ma: "en_phong_thuy", duong: "/en/feng-shui", ten: "집 풍수", en: "", icon: "nha" }, { ma: "en_sao", duong: "/en/astrology", ten: "서양 점성술", en: "", icon: "lap_lanh" }] },
      ],
      dem: { thap_than: 10, nhat_chu: 10 },
      thanh: [{ tru: SAJU, ma: "battu", ten: "사주", en: "", muc: [{ ma: "cong_cu", duong: SAJU, nhan: "내 사주", en: "" }, { ma: "nhat_chu", duong: NC, nhan: "일간", dem: "nhat_chu", en: "" }, { ma: "thap_than", duong: TT, nhan: "십성", dem: "thap_than", en: "" }] }],
      duong: { "/": GOC_KO, "/bat-tu": SAJU, "/chinh-sach-rieng-tu": `${GOC_KO}/privacy`, "/gioi-thieu": `${GOC_KO}/about` },
      phu: {},
    },
    menu: [
      { href: SAJU, ten: "사주", bieu_tuong: "lap_lanh", di_dong: true, con: [{ href: SAJU, ten: "무료 사주 보기", mo_ta: "사주 원국, 오행, 대운과 세운" }, { href: NC, ten: CUM_KO.nhat_chu.ten, mo_ta: "태어난 날의 천간이 바로 나예요" }, { href: TT, ten: CUM_KO.thap_than.ten, mo_ta: "사람, 돈, 규칙을 대하는 방식" }] },
      { href: "/en", ten: "다른 도구", bieu_tuong: "la_ban", di_dong: false, con: EN.map(([href, ten, mo_ta]) => ({ href, ten: `${ten}(영어)`, mo_ta })) },
      { href: `${GOC_KO}/about`, ten: "소개", bieu_tuong: "nguoi", di_dong: false, con: [] },
    ],
    tab: [
      { href: GOC_KO, ten: "홈", bieu_tuong: "la_ban", di_dong: true, con: [] }, { href: SAJU, ten: "사주", bieu_tuong: "lap_lanh", di_dong: true, con: [] }, { href: NC, ten: "일간", bieu_tuong: "sao", di_dong: true, con: [] },
      { href: TT, ten: "십성", bieu_tuong: "sach", di_dong: true, con: [] }, { href: `${GOC_KO}/about`, ten: "소개", bieu_tuong: "nguoi", di_dong: true, con: [] },
    ],
    chanTrang: {
      gioiThieu: "생년월일과 태어난 시각으로 사주를 뽑아 쉬운 말로 풀어 드려요. 계산 과정을 숨기지 않고, 나를 돌아보는 데 도움이 되도록 만들었어요.",
      camKet: ["출생 정보는 이번 계산에만 쓰고 저장하지 않아요", "사주는 자체 프로그램으로 계산하고, 입력 정보는 다른 곳에 넘기지 않아요", "정보를 팔지 않고 맞춤 광고도 하지 않아요"],
      mienTru: "고전과 참고 도서를 바탕으로 정리한 글이에요. 나를 돌아보고 전통문화를 이해하기 위한 것으로 예언이 아니며, 의사, 상담사, 변호사, 재무 전문가의 조언을 대신하지 않아요. Hieuban 편집부.",
      ungHo: "후원하기(영어 페이지)",
      cot: [
        { ten: "무료로 보기", ds: [[SAJU, "무료 사주 보기"]] },
        { ten: "사주 읽는 법", ds: [[NC, CUM_KO.nhat_chu.ten], [TT, CUM_KO.thap_than.ten]] },
        { ten: "영어로 된 도구", ds: EN.map(([h, t]) => [h, t]) },
        { ten: "안내", ds: [[`${GOC_KO}/about`, "소개와 계산 방법"], [`${GOC_KO}/privacy`, "개인정보 안내"], ["/en", "English"], ["/", "Tiếng Việt"]] },
      ],
    },
  },
  form: {
    ngay: "생년월일(양력)", nam: "년", namGoiY: "예: 1992", thang: "월", thangX: "{x}월", ngayO: "일", ngayX: "{x}일", gio: "태어난 시간", gioO: "시", gioDs: GIO, phut: "분", phutX: "{x}분",
    gioiTinh: "성별", nu: "여자", nam_: "남자", noi: "태어난 곳", chinhGio: "태어난 곳의 경도에 맞춰 시각 보정하기(서울은 약 32분)", mon: "",
    loiNgay: "생년월일을 확인해 주세요. 양력 1920년 이후 날짜만 볼 수 있어요.", loiThieu: "태어난 시간과 성별을 골라 주세요.", loiChung: "입력한 내용에 문제가 있거나 서버가 바빠요. 확인한 뒤 다시 시도해 주세요.", dangTinh: "사주를 뽑는 중…",
    dongY: "버튼을 누르면 이 정보를 결과 계산에 쓰는 데 동의하게 돼요. 저장하지 않고, 이름이나 회원가입도 필요 없어요.", riengTu: "개인정보 안내",
  },
  congCu: [{
    mon: "bat-tu", duong: SAJU, ten: "사주 보기", dichVu: "무료 사주팔자", tieuDe: "무료 사주·만세력 보기: 일간·오행·십성·대운", moTa: "양력 생년월일과 태어난 시각을 넣으면 사주팔자를 무료로 뽑아 드려요. 일간 성격, 오행 비율, 신강·신약, 십성, 지금 대운과 세운까지 한 번에 확인하세요.",
    nhanTren: "사주명리 · 무료", h1: "무료 사주 보기: 여덟 글자에 담긴 나", loiDan: "누구는 물이 부족하다고 하고 누구는 불이 부족하다고 하죠. 여덟 글자를 직접 펼쳐 놓고 오행이 어디에 몰려 있는지, 무엇을 채우면 좋은지 확인해 보세요.",
    traLoi: "사주는 태어난 해, 달, 날, 시를 각각 천간과 지지 두 글자로 바꾼 여덟 글자예요. 일주의 윗글자인 일간이 나를 뜻하고, 나머지 일곱 글자와 일간의 관계를 십성이라고 해요. 십성은 사람, 돈, 규칙, 배움을 대하는 방식을 보여 줘요.", altHinh: "사주 네 기둥과 오행을 그린 그림",
    moi: { nhanTren: "무료 · 회원가입 없음", tieuDe: "출생 정보만 넣으면 *내 여덟 글자가 바로 나와요*", cauPhu: "생년월일, 시각, 성별, 태어난 곳이면 충분해요. 이름도 이메일도 필요 없어요.", nhanTieuDe: "이런 내용을 볼 수 있어요",
      nhan: ["*사주 원국*: 천간, 지지, 지장간, 납음, 신살을 한 표에", "*오행 그림*: 많은 기운과 적은 기운을 한눈에", "*쉬운 풀이*: 일간 성격, 두드러진 십성, 채우면 좋은 오행", "*대운과 세운*: 대운을 누르면 세운과 월운까지"],
      minhHoa: "예시 그림이에요. 실제 사람의 사주가 아니에요.", tranAn: "30초면 돼요. 계산에만 쓰고 저장하지 않아요.", docTruoc: ["아직 준비가 안 됐다면", "일간 열 가지 성격부터 읽어 보세요", NC] },
    nut: "무료로 사주 보기", cum: ["nhat_chu", "thap_than"],
    gioiThieu: { nho: "이 도구에 대해", lon: "사주를 이렇게 뽑고 이렇게 읽어요", doan: ["연주는 뿌리, 월주는 자란 환경, 일주는 나와 배우자, 시주는 자녀와 말년을 봐요. 일간의 강약, 오행의 많고 적음, 십성의 분포를 함께 보면 타고난 바탕이 보여요.",
      "오행을 채우는 방법은 하나가 아니에요. 일간의 강약으로 보는 방법과 태어난 계절로 보는 방법이 있어서 둘 다 보여 드리고, 어느 쪽이 맞다고 단정하지 않아요."],
      buoc: [["시각 맞추기.", "태어난 곳의 시간대, 서머타임, 경도를 반영해요."], ["기둥 세우기.", "절기가 바뀌는 시각을 기준으로 네 기둥, 지장간, 십성, 대운을 뽑아요."], ["점수 매기기.", "글자마다 무게를 두어 일간이 강한지 약한지 계산하고, 그 방법을 결과에 적어 둬요."], ["판단은 직접.", "사주는 바탕과 흐름을 말해요. 나와 맞는지는 직접 판단하시면 돼요."]] },
    hoi: [
      { hoi: "왜 다른 만세력과 시주가 다르게 나오나요?", dap: "한국 표준시는 동경 135도 기준인데 서울은 약 127도에 있어서 실제 해의 위치와 32분쯤 차이가 나요. 1954년 3월부터 1961년 8월까지는 127.5도 기준이라 차이가 2분쯤이에요. 이 사이트는 태어난 곳에 맞춰 시각을 보정하고, 원하면 보정을 끌 수 있어요. 밤 11시 이후를 다음 날로 보는지도 사이트마다 달라요. 이 사이트는 야자시 방식이라 자정이 지나야 일주가 바뀌어요." },
      { hoi: "음력 생일로 봐도 되나요?", dap: "지금은 양력만 받아요. 음력 생일만 안다면 달력 앱이나 한국천문연구원의 음양력 변환 페이지에서 양력 날짜를 찾은 뒤 넣어 주세요. 윤달인지도 꼭 확인하세요." },
      { hoi: "1월에 태어났는데 띠가 다르게 나와요.", dap: "사주에서는 설날이 아니라 입춘, 곧 2월 4일 무렵에 해가 바뀌어요. 그래서 1월이나 입춘 전에 태어난 사람은 전년도 연주를 써요." },
      { hoi: "없는 오행은 꼭 채워야 하나요?", dap: "그렇지 않아요. 어떤 오행이 없다는 건 그쪽을 조금 더 신경 쓰면 좋다는 정도의 뜻이에요. 일간의 강약과 태어난 계절을 함께 봐야 무엇을 채울지 정할 수 있어요." },
    ],
  }],
  kq: {
    doiNgay: "다른 생년월일로 보기", mucLuc: "이 페이지의 내용", muc: { tongQuan: "한눈에", baiDoc: "쉬운 풀이", laSo: "사주 원국", van: "대운·세운" }, giaoDien: "표 배경", dem: "밤하늘", giay: "옛 종이",
    hay: "장점", luu: "주의할 점", viec: "해 볼 만한 일", thoiDiem: "시기", hoa: "", docThem: "자세히 보기", docChuong: "이 장 읽기", moHet: "모두 펼치기", thuGon: "접기", chuongX: "{x}장", cacChuong: "목차", tiep: "다음 장",
    baiDocNho: "쉬운 풀이", baiDocLon: "한 장씩 읽어 보세요", cachTinh: "이 사주는 이렇게 계산했어요", laSoNho: "사주 원국", laSoLon: "여덟 글자를 펼쳐 보면", laSoMoTa: "자세히 보고 싶은 분을 위한 표예요. 지장간, 납음, 십이운성, 신살, 합과 충까지 담았어요.", dangTai: "불러오는 중…",
    bt: { nhatChu: "내 일간은 {x}", nhatChuTre: "아이의 일간은 {x}", phu: "사주팔자", nguGiac: "오행 상생상극", vong: "간지의 합과 충", ch: { con_nguoi: "나는 어떤 사람일까", ngu_hanh: "오행과 강약, 무엇을 채울까", thap_than: "가장 눈에 띄는 십성", dai_van: "지금 지나는 대운(10년)", nam: "올해와 내년" }, hanhNhieu: "오행 비율", viecMau: "{hanh} 기운({tu} 기준): {loi}", canBu: "어떤 오행을 채우면 좋을까요?", tru: "사주팔자",
      cauTinh: "월주는 절기가 바뀌는 시각을 태어난 곳의 시간대로 맞춰 정했어요." },
  },
  phuCongCu: {
    gd: { "moi.mh_nam": "연", "moi.mh_thang": "월", "moi.mh_ngay": "일", "moi.mh_gio": "시", "moi.mh_kim": "금", "moi.mh_moc": "목", "moi.mh_thuy": "수", "moi.mh_hoa": "화", "moi.mh_tho": "토" },
    bt: {
      "bang.aria": "사주 원국 표", "bang.muc": "항목", "tru.nam": "연주", "tru.thang": "월주", "tru.ngay": "일주", "tru.gio": "시주", "tru_ngan.nam": "연", "tru_ngan.thang": "월", "tru_ngan.ngay": "일", "tru_ngan.gio": "시",
      "y_tru.nam": "뿌리 · 조상", "y_tru.thang": "부모 · 환경", "y_tru.ngay": "나 · 배우자", "y_tru.gio": "자녀 · 말년", "hang.thap_than": "십성", "hang.thien_can": "천간", "hang.dia_chi": "지지", "hang.tang_can": "지장간", "hang.nap_am": "납음", "hang.tinh_van": "십이운성", "hang.tinh_van_goi_y": "일간을 각 지지에 대어 본 십이운성(봉법)",
      "hang.tu_toa": "거법", "hang.tu_toa_goi_y": "각 기둥의 천간이 자기 지지 위에서 갖는 십이운성", "hang.than_sat": "신살", "kv": "공망", "kv.title": "공망(일주 기준)", "nhat_chu": "일간",
      "qh.luc_hop": "육합", "qh.tam_hop": "삼합", "qh.ban_hop": "반합", "qh.tam_hoi": "방합", "qh.luc_xung": "충", "qh.tuong_hinh": "형", "qh.tu_hinh": "자형", "qh.luc_hai": "해", "qh.tuong_pha": "파", "qh.can_ngu_hop": "천간합", "qh.can_tuong_xung": "천간충",
      "vong.aria": "십이지 그림: {ds}", "vong.giua": "십이지", "vong.khong_co": "네 기둥 사이에 합과 충이 없음", "vong.trong": "네 기둥 사이에 뚜렷한 합, 충, 형, 파, 해가 없어요.",
      "ng.aria": "오행 그림: {ds}. 일간은 {nc}", "ng.chu_thich": "→ 실선", "ng.sinh": ": 상생 · ", "ng.net_dut": "⇢ 점선", "ng.khac": ": 상극 · 원이 클수록 점수가 높아요", "ng.thieu": " · 없는 오행 {ds}", "than.nhuoc": "신약", "than.trung_hoa": "중화", "than.vuong": "신강", "than.ket": "*{ket}* · 일간을 돕는 힘 {pt}%",
      "dv.tieu_de": "대운 · 10년 단위", "dv.khoi": "태어나서 {nam}년 {thang}개월 뒤 시작 · {chieu}", "dv.thuan": "순행", "dv.nghich": "역행", "dv.aria": "대운 흐름", "dv.tu_tuoi": "만 {tuoi}세부터",
      "ln.tieu_de": "{nam}년 세운", "ln.chi": "/ 지지 {tt}", "ln.nhat_chu": "{nap} · 십이운성 {ts}", "ln.trong_van": "{can}{chi} 대운({tt})에 속한 해", "ln.thang_tieu_de": "월운 열두 달(절기 기준, 2월 입춘부터)", "ln.thang": "{chi}월",
    },
  },
  trangChu: {
    nhanTren: "Hieuban · 무료 · 회원가입 없음", h1: "내 사주에는 *어떤 글자가 있을까요?*", quenNhan: "혹시 내 이야기인가요?",
    quen: ["남의 부탁은 바로 들어주고 내 일은 자꾸 미뤄요.", "다 정해 놓고도 꼭 한 번 더 물어봐요.", "계획은 근사한데 사흘 뒤면 새로 짜요.", "버는 만큼 쓰는데 어디에 썼는지 모르겠어요.", "괜찮다고 해 놓고 삼 년째 기억해요.", "혼자 다 하고 나서 아무도 안 도와줬다고 해요."],
    loiDan: "생년월일과 시각만 넣으면 30초 만에 사주를 뽑아 드려요. 내 장점과 자주 실수하는 부분, *지금 지나는 십 년과 올해*까지 쉬운 말로 읽어 보세요.", chip: ["회원가입 없이 바로", "맞는지는 직접 판단"], altHinh: "초승달을 열 개의 천간이 둥글게 둘러싼 그림", vong: ["갑을병정무기경신임계", 3], tieuDeForm: "지금 바로 뽑아 보기",
    soSanh: { nho: "여기서 보는 이유", lon: "챗봇, 말은 참 잘하죠. 그런데 사주도 제대로 뽑았을까요?", moTa: "글자 하나가 틀리면 풀이가 아무리 좋아도 소용없어요. 먼저 정확히 뽑고, 그다음에 읽어요.", cot: ["비교 항목", "Hieuban", "일반 AI 챗봇"], phu: ["정해진 계산 프로그램 + 미리 써 둔 풀이", "대화창에 자유롭게 질문"], huyHieu: "사주 전용",
      hang: [["사주 계산", "정해진 규칙으로 계산해서 같은 정보에는 늘 같은 결과가 나와요", "짐작으로 답해서 물을 때마다 다를 수 있어요", 1], ["시각 보정", "시간대, 서머타임, 경도를 반영하고 몇 분 옮겼는지 알려 드려요", "먼저 묻지 않는 경우가 많아요", 1], ["풀이의 근거", "모든 풀이를 미리 써 두고, 고전을 인용하면 책 이름을 밝혀요", "어느 책에서 나온 말인지 알기 어려워요", 0],
        ["방법이 갈릴 때", "오행을 채우는 두 가지 방법을 나란히 보여 드려요", "답 하나만 주고 다른 방법은 말하지 않아요", 0], ["말하는 방식", "장점, 주의할 점, 해 볼 만한 일을 함께 적고 겁주지 않아요", "묻는 말에 따라 좋은 말만 하기도 해요", 1], ["내 정보", "이름도 계정도 필요 없고, 계산이 끝나면 남기지 않아요", "대화가 저장될 수 있어요", 1]],
      ket: "솔직히 말하면 글을 쓰고 다듬을 때 저희도 AI의 도움을 받아요. 하지만 계산과 규칙은 정해진 프로그램이 맡고, AI가 즉석에서 지어내지 않아요.", chuGiai: "사주를 볼 때 Hieuban과 일반 AI 챗봇의 차이", co: "있음", khong: "없음", tuy: "그때그때 다름" },
    mon: { nho: "무료 도구", lon: "사주는 한국어로, 나머지는 영어로", moTa: "사주는 전부 한국어로 볼 수 있어요. 다른 도구는 아직 영어 화면이지만 똑같이 무료예요.", nhanEn: "영어",
      the: [{ kieu: "bat-tu", href: SAJU, ten: "사주", mo: "사주 원국, 오행, 십성, 대운" }, ...EN.slice(0, 7).map(([href, ten, mo, kieu]) => ({ kieu, href, ten, mo, en: true }))] },
    cum: { nho: "사주 읽는 법", lon: "사주에 나오는 말부터 알아볼까요?", moTa: "풀이를 읽다가 모르는 말이 나오면 여기서 찾아보세요. 모든 글은 결론부터 알려 드려요." },
    cachLam: { nho: "만드는 방법", lon: "풀이는 이렇게 만들어져요", buoc: [["계산.", "같은 프로그램으로 계산해서 같은 정보에는 늘 같은 결과가 나와요. 과정도 모두 보여 드려요."], ["풀이 찾기.", "일간과 십성마다 미리 써 둔 풀이가 있고, 고전을 인용한 곳에는 책 이름을 적었어요."], ["엮기.", "어떤 문단을 어떤 순서로 보여 줄지는 정해진 규칙에 따라요."], ["확인은 직접.", "장점과 주의할 점을 함께 적어요. 나와 맞는지는 나만 알 수 있어요."]] },
    hoiNho: "자주 묻는 질문", hoiLon: "시작하기 전에",
    hoi: [
      { hoi: "정말 무료인가요? 회원가입이 필요한가요?", dap: "네, 무료예요. 이름, 전화번호, 회원가입 없이 생년월일과 시각, 성별, 태어난 곳만 넣으면 바로 결과가 나와요." },
      { hoi: "태어난 시간을 모르면 어떻게 하나요?", dap: "아직 시간을 모르는 사주는 지원하지 않아요. 출생증명서나 산모수첩, 아기 수첩에 적혀 있는 경우가 있으니 가족에게 먼저 물어보세요. 대략만 안다면 앞뒤 시각으로 한 번씩 뽑아 보고 어느 쪽 설명이 더 맞는지 견주어 보세요." },
      { hoi: "앞으로 일어날 일을 알려 주나요?", dap: "아니요. 사주는 타고난 성향과 흐름을 읽는 전통 방법이에요. 사고나 병, 수명을 맞히지 않고, 장점과 주의할 점, 오늘 해 볼 만한 작은 일을 적어 드려요." },
      { hoi: "입력한 생년월일은 저장되나요?", dap: "저장하지 않아요. 결과를 계산한 뒤 바로 지워지고, 기기에도 남지 않아요." },
    ],
    rieng: ["개인정보는 처음부터 지켜 드려요.", "출생 정보는 이번 결과를 계산할 때만 쓰고, 저장하거나 다른 곳에 넘기지 않아요. 계정도 필요 없어요."],
  },
  trang: { trangChu: "홈", duongDan: "현재 위치", hoiDap: "자주 묻는 질문", hoiDapNho: "더 궁금하다면", traLoi: "결론부터", tiepTheo: "내 사주에서 확인해 보기", xemHet: "전체 보기", docTiepNho: "같은 주제의 글", ke: "이어서 읽기", nguon: "참고 자료", banBienTap: "Hieuban 편집부 정리", mienTru: "나를 돌아보고 전통문화를 이해하기 위한 글이에요. 전문가의 조언을 대신하지 않아요.", bangSao: "", bangCung: "" },
};
