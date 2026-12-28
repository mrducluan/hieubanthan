// BA-9 — thần số theo tên cần tên viết bằng chữ cái. Người đọc Hàn, Hoa gõ tên bằng chữ của họ nên trang xin thêm tên như trên hộ chiếu
// (họ trước). Tên Hàn có thể gợi sẵn: chữ Hangul ghép từ ba phần nên phiên theo bảng Romaja quốc gia, riêng họ theo cách viết hộ chiếu hay gặp.
// Hàm thuần, chạy trên máy; người dùng luôn sửa được. Tên chữ Hán không gợi (một chữ nhiều cách phiên), để người dùng gõ.
const DAU = "g kk n d tt r m b pp s ss  j jj ch k t p h".split(" ");
const GIUA = "a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i".split(" ");
const CUOI = [""].concat("k k k n n n t l k m l l l p l m p p t t ng t t k t p t".split(" "));
const HO: Record<string, string> = Object.fromEntries(("김Kim 이Lee 박Park 최Choi 정Jung 강Kang 조Cho 윤Yoon 장Jang 임Lim 한Han 오Oh 서Seo 신Shin 권Kwon 황Hwang 안Ahn 송Song 류Ryu 유Yoo 전Jeon 홍Hong 고Ko 문Moon " +
  "양Yang 손Son 배Bae 백Baek 허Heo 남Nam 심Shim 노Noh 하Ha 곽Kwak 성Sung 차Cha 주Joo 우Woo 구Koo 나Na 민Min 진Jin 지Ji 엄Um 채Chae 원Won 천Cheon 방Bang 공Kong 현Hyun 함Ham 변Byun 염Yeom 여Yeo 추Choo 도Do 소So 석Seok " +
  "선Sun 설Seol 마Ma 길Gil 연Yeon 위Wi 표Pyo 명Myung 기Ki 반Ban 왕Wang 금Keum 옥Ok 육Yook 인In 맹Maeng 제Je 모Mo").split(" ").map((x) => [x[0]!, x.slice(1)]));

const phien = (c: string): string => {
  const n = c.charCodeAt(0) - 0xac00;
  return n < 0 || n > 11171 ? "" : `${DAU[Math.floor(n / 588)] ?? ""}${GIUA[Math.floor((n % 588) / 28)]}${CUOI[n % 28]}`;
};
const hoa = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Gợi ý tên viết bằng chữ cái cho tên Hàn gõ liền: "김민지" → "Kim Minji". Không phải tên Hangul → "". */
export function goiYLatinh(ten: string): string {
  const s = ten.replace(/\s+/g, "");
  if (!/^[가-힣]{2,5}$/.test(s)) return "";
  const n = s.length === 5 || /^(남궁|황보|제갈|사공|선우|독고)/.test(s) ? 2 : 1;
  const ho = n === 1 ? HO[s[0]!] ?? hoa(phien(s[0]!)) : hoa([...s.slice(0, 2)].map(phien).join(""));
  return `${ho} ${hoa([...s.slice(n)].map(phien).join(""))}`.trim();
}
