// CT-CV2 — dò ba đường chỉ lớn (Tâm Đạo / đường Tâm, Trí Đạo / đường Trí, Sinh Đạo / đường Sinh) + đường Sự Nghiệp
// (Định Mệnh) 100 % trên trình duyệt.
// Ảnh không rời máy; chỉ ba bộ con số 0..1 lên engine (nét vẽ `polylines` chỉ để vẽ lớp phủ, không gửi). Kết quả luôn là
// GỢI Ý THAM KHẢO — người dùng bấm "Khớp / Chưa khớp".
//
// Vì sao viết lại (audit 2026-12, bản cũ vẽ lệch / gợn sóng / đường Sinh thẳng đứng giữa lòng tay):
//  1. Bản cũ đo trên khung ảnh gốc → bán kính lọc phụ thuộc cỡ ảnh, tay nghiêng là dải tìm lệch. Bản mới dựng KHUNG CHUẨN
//     của lòng bàn tay từ 21 điểm mốc (biến đổi đồng dạng: gốc ngón trỏ = 0, gốc ngón út = 128, trục dọc về cổ tay) — mọi
//     ảnh (xa / gần, xoay, tay trái / phải soi gương) đều về cùng một thước, cùng một chiều.
//  2. Bộ lọc cũ cộng "tối hơn xung quanh" + đạo hàm bốn hướng → bắt cả vân da nhỏ, mép tay, bóng. Bản mới: mặt nạ da theo
//     màu (không khoét lỗ ở nếp sâu), san phẳng ánh sáng, ma trận Hessian nhiều thang (lọc nếp "thung lũng" kiểu Frangi) →
//     mỗi điểm có ĐỘ MẠNH và HƯỚNG nếp; rồi lấy trung bình dọc theo hướng nếp ±11 px (họ "path opening") để rãnh DÀI liền
//     mạch được giữ, vết vân da ngắn bị hạ điểm.
//  3. Bản cũ ép đường đi hết dải dọc theo một hướng cố định (14 bước, ±2 ô) → gợn sóng, nhảy sang nếp khác, đường Sinh không
//     uốn. Bản mới: mỗi đường có một đường mẫu giải phẫu (đường Sinh là cung quanh gò ngón cái), quy hoạch động trên dải
//     pháp tuyến dày (≈ 1 ô / 3 px), điểm thưởng nhân cos² giữa hướng nếp và hướng bước đi (nếp cắt ngang không được tính),
//     phạt nhảy + bẻ góc, đầu / cuối TỰ DO (đoạn con tổng lớn nhất) rồi cắt hai đầu yếu → đường ngắn thì vẽ ngắn.
//  4. Thứ tự Sinh → Trí → Tâm → Sự Nghiệp; đường đã chọn bị xoá khỏi bản đồ nếp (trừ gốc chung Sinh–Trí ở kẽ cái–trỏ);
//     đường Tâm phải nằm trên đường Trí; đường Sự Nghiệp (đường phụ, hay đứt / so le) tìm tối đa 3 đoạn, luôn ở phía ngón út
//     so với đường Sinh.
//  5. Không đủ chắc (ảnh mờ / tối, nếp yếu tuyệt đối, chuỗi vụn) → `do_ro` < NGUONG_HIEN và không có nét: giao diện ghi
//     "Mờ trên ảnh · tự soi tay thật", không vẽ bừa.
// Kiểm: lib/duong-chi-tay-cv.test.mjs (ảnh tổng hợp) + QC ảnh thật trong docs/CHI-TAY-ANH.md mục CT-CV2.
import type { DiemTay } from "./ban-tay-tu-dong";

export interface DuongChiSignal {
  do_ro: number;
  chieu_dai_uoc_luong: number;
  do_cong: number;
}

/** Đường phụ: nhiều bàn tay không có / mờ — chỉ vẽ khi đủ chắc. Sự Nghiệp (CT-CV2); Thái Dương, Thuỷ Tinh, Hoả Tinh,
 *  vòng Kim Tinh, vạch tình cảm, vòng cổ tay (CT-CV3). */
export const DUONG_PHU = ["dinh_menh", "thai_duong", "thuy_tinh", "hoa_tinh", "dai_venus", "hon_nhan", "vong_co_tay"] as const;
export type MaDuongPhu = (typeof DUONG_PHU)[number];
export type MaDuong = "tam_dao" | "tri_dao" | "sinh_dao" | MaDuongPhu;
type Net = [number, number][];

export interface KetQuaDuongChiCV {
  do_ro_tong: number;
  tam_dao: DuongChiSignal;
  tri_dao: DuongChiSignal;
  sinh_dao: DuongChiSignal;
  /** Đường Sự Nghiệp (Định Mệnh) — đường phụ, nhiều tay mờ / đứt / không có; bản cũ không có trường này. */
  dinh_menh?: DuongChiSignal;
  thai_duong?: DuongChiSignal;
  thuy_tinh?: DuongChiSignal;
  hoa_tinh?: DuongChiSignal;
  dai_venus?: DuongChiSignal;
  hon_nhan?: DuongChiSignal;
  vong_co_tay?: DuongChiSignal;
  /** Nét vẽ lớp phủ, toạ độ 0..1 theo khung ảnh. Rỗng = đường đó không đủ chắc để vẽ. Không gửi lên máy chủ. */
  polylines: Record<"tam_dao" | "tri_dao" | "sinh_dao", Net> & Partial<Record<MaDuongPhu, Net>>;
  /** Đoạn phụ (đường đứt / so le, vạch thứ hai, thứ ba), vẽ cùng màu với đường của nó. Không gửi lên máy chủ. */
  nhanh?: { ma: MaDuong; line: Net }[];
  /** Gợi ý trên máy: chỉ thấy MỘT đường ngang chạy suốt lòng tay (đường Tâm và Trí nhập một — "đường chỉ khỉ"). Không gửi. */
  mot_duong_ngang?: boolean;
  do_tin: "goi_y_tham_khao";
  /** Chẩn đoán trên máy (không gửi): phiên bản thuật toán, độ tương phản nếp, lý do không vẽ. */
  chan_doan?: {
    phien_ban: 2 | 3;
    tuong_phan: number;
    ly_do?: "anh_mo" | "tay_nho";
    /** điểm nếp trung bình · tỉ lệ liền · tỉ lệ dài của đoạn máy chọn (để hiệu chỉnh ngưỡng; không gửi) */
    duong?: Partial<Record<MaDuong, { diem: number; lien: number; dai: number; tuyet_doi: number }>>;
  };
}

/** Ngưỡng "đủ rõ" giao diện đang dùng (ChupBanTay: `do_ro >= 0.18`). Đường không đủ chắc luôn có do_ro < ngưỡng. */
export const NGUONG_HIEN = 0.18;

type P2 = [number, number];

const W = 128; // một đơn vị khung chuẩn = khoảng cách gốc ngón trỏ (5) → gốc ngón út (17)
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const r3 = (v: number) => Number(clamp01(v).toFixed(3));
const r4 = (v: number) => Number(clamp01(v).toFixed(4));

// ───────────────────────────── khung chuẩn lòng bàn tay ─────────────────────────────

interface Khung {
  O: P2; U: P2; V: P2;
  /** px ảnh trên một px khung chuẩn */
  k: number;
  /** toạ độ dọc (khung chuẩn) của cổ tay (điểm 0) */
  L: number;
  /** 21 điểm mốc trong khung chuẩn */
  c: P2[];
}

function dungKhung(pts: P2[]): Khung | null {
  const p0 = pts[0]!, p5 = pts[5]!, p17 = pts[17]!;
  let ux = p17[0] - p5[0], uy = p17[1] - p5[1];
  const wp = Math.hypot(ux, uy);
  if (wp < 24) return null;
  ux /= wp; uy /= wp;
  let vx = p0[0] - (p5[0] + p17[0]) / 2, vy = p0[1] - (p5[1] + p17[1]) / 2;
  const d = vx * ux + vy * uy;
  vx -= d * ux; vy -= d * uy;
  const vl = Math.hypot(vx, vy);
  if (vl < 0.6 * wp) return null; // tay nghiêng / chụp cạnh quá nhiều
  vx /= vl; vy /= vl;
  const k = wp / W;
  const toC = (p: P2): P2 => {
    const dx = p[0] - p5[0], dy = p[1] - p5[1];
    return [(dx * ux + dy * uy) / k, (dx * vx + dy * vy) / k];
  };
  const c = pts.map(toC);
  const L = c[0]![1];
  if (L < 0.9 * W || L > 2.4 * W) return null; // điểm mốc bất thường
  return { O: p5, U: [ux, uy], V: [vx, vy], k, L, c };
}

const raAnh = (kh: Khung, X: number, Y: number): P2 => [
  kh.O[0] + (X * kh.U[0] + Y * kh.V[0]) * kh.k,
  kh.O[1] + (X * kh.U[1] + Y * kh.V[1]) * kh.k,
];

// ───────────────────────────── ảnh trong khung chuẩn ─────────────────────────────

interface AnhChuan {
  w: number; h: number; X0: number; Y0: number;
  /** toạ độ dọc cổ tay (điểm 0) — dưới mức này là cổ tay (vòng cổ tay), không tính vào chuẩn hoá nếp lòng bàn tay */
  L: number;
  xam: Float32Array; // log độ sáng
  mat_na: Uint8Array; // 1 = da lòng bàn tay
}

function trongDaGiac(x: number, y: number, poly: P2[]): boolean {
  let trong = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!, [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi) trong = !trong;
  }
  return trong;
}

function trungVi(a: number[]): number {
  if (a.length === 0) return 0;
  const s = [...a].sort((x, y) => x - y);
  return s[s.length >> 1]!;
}

/** Lấy mẫu ảnh (RGBA, cỡ iw×ih) vào khung chuẩn; khử răng cưa bằng lấy mẫu dày khi thu nhỏ. Mặt nạ da theo màu (Cb, Cr)
 *  so với lõi lòng bàn tay + đa giác rộng quanh điểm mốc. */
function layMau(rgba: Uint8ClampedArray, iw: number, ih: number, kh: Khung): AnhChuan | null {
  const X0 = Math.round(-0.62 * W), X1 = Math.round(1.52 * W);
  // Lấy cả một dải cổ tay dưới điểm 0 (vòng cổ tay, CT-CV3); dải này không vào chuẩn hoá nếp của lòng bàn tay.
  const Y0 = Math.round(-0.16 * W), Y1 = Math.round(Math.min(kh.L + 0.42 * W, 2.9 * W));
  const w = X1 - X0, h = Y1 - Y0;
  const n = w * h;
  const Yl = new Float32Array(n), Cb = new Float32Array(n), Cr = new Float32Array(n);
  const hop = new Uint8Array(n);
  const ss = Math.max(1, Math.min(2, Math.round(kh.k)));
  // toạ độ ảnh = gốc + X·ax + Y·ay (biến đổi đồng dạng) → cộng dồn, không cấp phát mảng mỗi điểm
  const axx = kh.U[0] * kh.k, axy = kh.U[1] * kh.k, ayx = kh.V[0] * kh.k, ayy = kh.V[1] * kh.k;
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      let r = 0, g = 0, b = 0, m = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const X = X0 + xx + (sx + 0.5) / ss - 0.5, Y = Y0 + yy + (sy + 0.5) / ss - 0.5;
          const px = kh.O[0] + X * axx + Y * ayx, py = kh.O[1] + X * axy + Y * ayy;
          if (px < 0 || py < 0 || px > iw - 1 || py > ih - 1) continue;
          // nội suy song tuyến, ba kênh một lượt
          const xf = Math.floor(px), yf = Math.floor(py);
          const fx = px - xf, fy = py - yf;
          const x1 = xf + 1 < iw ? 1 : 0, y1 = yf + 1 < ih ? iw : 0;
          const i00 = (yf * iw + xf) * 4, i10 = i00 + x1 * 4, i01 = i00 + y1 * 4, i11 = i01 + x1 * 4;
          const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
          r += rgba[i00]! * w00 + rgba[i10]! * w10 + rgba[i01]! * w01 + rgba[i11]! * w11;
          g += rgba[i00 + 1]! * w00 + rgba[i10 + 1]! * w10 + rgba[i01 + 1]! * w01 + rgba[i11 + 1]! * w11;
          b += rgba[i00 + 2]! * w00 + rgba[i10 + 2]! * w10 + rgba[i01 + 2]! * w01 + rgba[i11 + 2]! * w11;
          m++;
        }
      }
      const i = yy * w + xx;
      if (m === 0) continue;
      r /= m; g /= m; b /= m;
      hop[i] = 1;
      Yl[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      Cb[i] = -0.1687 * r - 0.3313 * g + 0.5 * b;
      Cr[i] = 0.5 * r - 0.4187 * g - 0.0813 * b;
    }
  }

  // Lõi lòng bàn tay (chắc chắn là da) → màu chuẩn
  const c = kh.c;
  const tam: P2 = [(c[0]![0] + c[5]![0] + c[17]![0] + c[9]![0]) / 4, (c[0]![1] + c[5]![1] + c[17]![1] + c[9]![1]) / 4];
  const loi = [0, 5, 9, 13, 17].map((i) => [tam[0] + (c[i]![0] - tam[0]) * 0.55, tam[1] + (c[i]![1] - tam[1]) * 0.55] as P2);
  const sYl: number[] = [], sCb: number[] = [], sCr: number[] = [];
  for (let yy = 0; yy < h; yy += 2) {
    for (let xx = 0; xx < w; xx += 2) {
      const i = yy * w + xx;
      if (hop[i] && trongDaGiac(X0 + xx, Y0 + yy, loi)) { sYl.push(Yl[i]!); sCb.push(Cb[i]!); sCr.push(Cr[i]!); }
    }
  }
  if (sYl.length < 40) return null;
  const mY = trungVi(sYl), mCb = trungVi(sCb), mCr = trungVi(sCr);
  const madCb = trungVi(sCb.map((v) => Math.abs(v - mCb))), madCr = trungVi(sCr.map((v) => Math.abs(v - mCr)));
  const tCb = Math.max(10, 5 * madCb), tCr = Math.max(10, 5 * madCr);

  // Đa giác rộng: mép ngón trỏ → gốc bốn ngón → mép ngón út → cổ tay → gò ngón cái → kẽ cái–trỏ
  const rong: P2[] = [
    [c[5]![0] - 0.1 * W, c[5]![1] - 0.08 * W],
    [c[9]![0], c[9]![1] - 0.1 * W],
    [c[13]![0], c[13]![1] - 0.1 * W],
    [c[17]![0] + 0.12 * W, c[17]![1] - 0.06 * W],
    [1.5 * W, 0.45 * kh.L],
    [1.38 * W, kh.L],
    [c[0]![0] + 0.42 * W, kh.L + 0.06 * W],
    [c[0]![0] + 0.36 * W, kh.L + 0.4 * W],
    [c[0]![0] - 0.36 * W, kh.L + 0.4 * W],
    [c[0]![0] - 0.42 * W, kh.L + 0.06 * W],
    [c[1]![0] - 0.35 * W, c[1]![1] + 0.05 * W],
    [c[2]![0] - 0.25 * W, c[2]![1]],
    [Math.min(c[2]![0], -0.2 * W), 0.12 * W],
  ];
  // Khoảng cách màu tới da lõi (≤ 1 = giống da), làm mờ σ = 3 trước khi cắt ngưỡng: nếp chỉ đậm màu / tối hơn da một
  // chút không bị khoét thành lỗ (bản đầu khoét đúng chỗ nếp sâu nhất).
  const kc = new Float32Array(n).fill(3);
  for (let i = 0; i < n; i++) {
    if (!hop[i]) continue;
    const y = Yl[i]!;
    const sang = y < 0.25 * mY ? 3 : y > Math.min(254, 1.9 * mY + 20) ? 3 : 0;
    kc[i] = Math.max(Math.abs(Cb[i]! - mCb) / tCb, Math.abs(Cr[i]! - mCr) / tCr, sang);
  }
  const g3 = nhanGauss(3, 0);
  const kcm = chap(chap(kc, w, h, g3, true), w, h, g3, false);
  const mat = new Uint8Array(n);
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      const i = yy * w + xx;
      if (hop[i] && kcm[i]! <= 1 && trongDaGiac(X0 + xx, Y0 + yy, rong)) mat[i] = 1;
    }
  }
  // Co mặt nạ 3 px: bỏ mép tay / khe giữa các ngón (mép sáng–tối giả làm nếp)
  const co = coMatNa(coMatNa(coMatNa(mat, w, h), w, h), w, h);
  const xam = new Float32Array(n);
  for (let i = 0; i < n; i++) xam[i] = Math.log(1 + Yl[i]!);
  return { w, h, X0, Y0, L: kh.L, xam, mat_na: co };
}

function coMatNa(m: Uint8Array, w: number, h: number): Uint8Array {
  const ra = new Uint8Array(m.length);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (m[i] && m[i - 1] && m[i + 1] && m[i - w] && m[i + w]) ra[i] = 1;
    }
  }
  return ra;
}

// ───────────────────────────── lọc nếp (Hessian nhiều thang) ─────────────────────────────

function nhanGauss(s: number, bac: 0 | 1 | 2): Float32Array {
  const r = Math.ceil(3 * s);
  const k = new Float32Array(2 * r + 1);
  for (let i = -r; i <= r; i++) {
    const g = Math.exp((-i * i) / (2 * s * s)) / (Math.sqrt(2 * Math.PI) * s);
    k[i + r] = bac === 0 ? g : bac === 1 ? (-i / (s * s)) * g : ((i * i - s * s) / (s ** 4)) * g;
  }
  return k;
}

function chap(src: Float32Array, w: number, h: number, k: Float32Array, ngang: boolean): Float32Array {
  const r = (k.length - 1) >> 1;
  const ra = new Float32Array(src.length);
  const buoc = ngang ? 1 : w;
  const dai = ngang ? w : h;
  const soHang = ngang ? h : w;
  for (let hang = 0; hang < soHang; hang++) {
    const goc = ngang ? hang * w : hang;
    for (let t = 0; t < dai; t++) {
      let s = 0;
      if (t >= r && t < dai - r) {
        // phần trong: không cần kẹp chỉ số
        let q = goc + (t - r) * buoc;
        for (let u = 0; u < k.length; u++, q += buoc) s += src[q]! * k[u]!;
      } else {
        for (let u = -r; u <= r; u++) {
          const tt = Math.min(dai - 1, Math.max(0, t + u));
          s += src[goc + tt * buoc]! * k[u + r]!;
        }
      }
      ra[goc + t * buoc] = s;
    }
  }
  return ra;
}

/** Làm mờ gần Gauss bằng ba lần lọc hộp (tổng trượt, O(1) mỗi điểm) — cho nền ánh sáng σ lớn. */
function mo3Hop(src: Float32Array, w: number, h: number, s: number): Float32Array {
  const r = Math.max(1, Math.round(Math.sqrt((12 * s * s) / 3 + 1) / 2 - 0.5));
  let a = src, b = new Float32Array(src.length);
  const hop = (vao: Float32Array, ra: Float32Array, ngang: boolean) => {
    const buoc = ngang ? 1 : w, dai = ngang ? w : h, soHang = ngang ? h : w;
    const chia = 2 * r + 1;
    for (let hang = 0; hang < soHang; hang++) {
      const goc = ngang ? hang * w : hang;
      const lay = (t: number) => vao[goc + Math.min(dai - 1, Math.max(0, t)) * buoc]!;
      let tong = 0;
      for (let u = -r; u <= r; u++) tong += lay(u);
      for (let t = 0; t < dai; t++) {
        ra[goc + t * buoc] = tong / chia;
        tong += lay(t + r + 1) - lay(t - r);
      }
    }
  };
  for (let i = 0; i < 3; i++) {
    hop(a, b, true);
    const c = a === src ? new Float32Array(src.length) : a;
    hop(b, c, false);
    a = c;
  }
  return a;
}

interface BanDoNep {
  /** độ mạnh nếp đã chuẩn hoá (≈ 1 = nếp rõ nhất của lòng tay) */
  R: Float32Array;
  /** hướng chạy của nếp (vectơ đơn vị) */
  dx: Float32Array; dy: Float32Array;
  /** độ tương phản nếp tuyệt đối (để biết ảnh mờ) */
  tuong_phan: number;
}

function locNep(a: AnhChuan): BanDoNep {
  const { w, h, xam, mat_na } = a;
  const n = w * h;
  const hangCoTay = Math.max(0, Math.min(h, Math.round(a.L + 0.02 * W - a.Y0))); // hàng ≥ này là cổ tay
  // San phẳng ánh sáng: trừ nền mờ σ = 8 chỉ tính trong miền da (tích chập chuẩn hoá theo mặt nạ)
  const m = new Float32Array(n), xm = new Float32Array(n);
  for (let i = 0; i < n; i++) { m[i] = mat_na[i]!; xm[i] = xam[i]! * mat_na[i]!; }
  const nenX = mo3Hop(xm, w, h, 8);
  const nenM = mo3Hop(m, w, h, 8);
  const phang = new Float32Array(n);
  for (let i = 0; i < n; i++) phang[i] = mat_na[i] && nenM[i]! > 1e-3 ? xam[i]! - nenX[i]! / nenM[i]! : 0;

  const R = new Float32Array(n), dx = new Float32Array(n), dy = new Float32Array(n);
  for (const s of [1.6, 2.3, 3.2]) {
    const g0 = nhanGauss(s, 0), g1 = nhanGauss(s, 1), g2 = nhanGauss(s, 2);
    const ixx = chap(chap(phang, w, h, g2, true), w, h, g0, false);
    const iyy = chap(chap(phang, w, h, g0, true), w, h, g2, false);
    const ixy = chap(chap(phang, w, h, g1, true), w, h, g1, false);
    const chuan = s * s;
    for (let i = 0; i < n; i++) {
      if (!mat_na[i]) continue;
      const A = ixx[i]!, B = ixy[i]!, C = iyy[i]!;
      const t = Math.sqrt((A - C) * (A - C) + 4 * B * B);
      const l1 = (A + C + t) / 2, l2 = (A + C - t) / 2; // l1 ≥ l2
      if (l1 <= 0) continue; // nếp tối → độ cong cắt ngang dương
      const rb = Math.abs(l2) / l1;
      const v = chuan * l1 * Math.exp((-rb * rb) / 0.5);
      if (v > R[i]!) {
        R[i] = v;
        // vectơ riêng của l1 (cắt ngang nếp) = (B, l1 - A); hướng chạy của nếp vuông góc với nó
        let ex = B, ey = l1 - A;
        if (Math.abs(ex) + Math.abs(ey) < 1e-9) { ex = l1 - C; ey = B; }
        const el = Math.hypot(ex, ey) || 1;
        dx[i] = -ey / el; dy[i] = ex / el;
      }
    }
  }
  // Chuẩn hoá theo phân vị 98 trong miền da (thích nghi độ tương phản từng ảnh)
  const mau: number[] = [];
  for (let i = 0; i < hangCoTay * w; i += 3) if (mat_na[i]) mau.push(R[i]!);
  mau.sort((x, y) => x - y);
  const p98 = mau.length ? mau[Math.floor(mau.length * 0.98)]! : 0;
  const tuong_phan = p98;
  if (p98 > 0) for (let i = 0; i < n; i++) R[i] = Math.min(1.5, R[i]! / p98);
  return { R, dx, dy, tuong_phan };
}

/** Nếp chỉ lớn là một rãnh DÀI liền mạch; vân da, lỗ chân lông là vết ngắn. Lấy trung bình độ mạnh nếp DỌC theo hướng
 *  của chính nó trên đoạn ±ℓ (tích phân đường có hướng — họ "path opening"): đường thật giữ gần nguyên điểm, vết ngắn bị
 *  chia nhỏ theo chiều dài. Không có bước này quy hoạch động xâu chuỗi các vết vân da thành một "đường chỉ" giả. */
function giuNepDai(nep: BanDoNep, a: AnhChuan) {
  const { w, h } = a;
  const { R, dx, dy } = nep;
  const n = w * h;
  const ELL = 11;
  const ra = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const r0 = R[i]!;
      if (r0 <= 0.02) continue;
      const ux = dx[i]!, uy = dy[i]!;
      let tong = r0;
      // đi hai phía, bám theo hướng nếp tại từng bước (theo được cung cong nhẹ)
      for (const chieu of [1, -1]) {
        let px = x, py = y, hx = ux * chieu, hy = uy * chieu;
        for (let t = 1; t <= ELL; t++) {
          px += hx; py += hy;
          const xi = Math.round(px), yi = Math.round(py);
          if (xi < 0 || yi < 0 || xi >= w || yi >= h) break;
          const j = yi * w + xi;
          const c = hx * dx[j]! + hy * dy[j]!;
          const al = Math.abs(c);
          tong += Math.min(r0 * 1.5, R[j]!) * al * al;
          // xoay hướng bước theo hướng nếp tại điểm mới (giữ chiều đi)
          if (al > 0.5) { const sgn = c >= 0 ? 1 : -1; hx = 0.6 * hx + 0.4 * sgn * dx[j]!; hy = 0.6 * hy + 0.4 * sgn * dy[j]!; const l = Math.hypot(hx, hy) || 1; hx /= l; hy /= l; }
        }
      }
      ra[i] = tong / (2 * ELL + 1);
    }
  }
  R.set(ra);
}

// ───────────────────────────── đường mẫu giải phẫu ─────────────────────────────

function catmullRom(ctrl: P2[], buoc: number): P2[] {
  const ra: P2[] = [];
  const pts = [ctrl[0]!, ...ctrl, ctrl[ctrl.length - 1]!];
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1]!, pts[i]!, pts[i + 1]!, pts[i + 2]!];
    for (let t = 0; t < 1; t += 1 / 20) {
      const t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      ra.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  ra.push(ctrl[ctrl.length - 1]!);
  return chiaDeu(ra, buoc);
}

function bezier2(a: P2, c: P2, b: P2, buoc: number): P2[] {
  const ra: P2[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, u = 1 - t;
    ra.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return chiaDeu(ra, buoc);
}

/** Lấy lại các điểm cách đều nhau `buoc` px dọc theo đường. */
function chiaDeu(pts: P2[], buoc: number): P2[] {
  const ra: P2[] = [pts[0]!];
  let du = 0;
  for (let i = 1; i < pts.length; i++) {
    let [ax, ay] = pts[i - 1]!;
    const [bx, by] = pts[i]!;
    let seg = Math.hypot(bx - ax, by - ay);
    while (du + seg >= buoc) {
      const t = (buoc - du) / seg;
      ax += (bx - ax) * t; ay += (by - ay) * t;
      ra.push([ax, ay]);
      seg = Math.hypot(bx - ax, by - ay);
      du = 0;
    }
    du += seg;
  }
  return ra;
}

interface Mau {
  ma: MaDuong;
  diem: P2[];
  /** nửa bề rộng dải tìm (px khung chuẩn) */
  dai: number;
  /** tỉ lệ chiều dài tối thiểu để vẽ */
  dai_toi_thieu: number;
  /** ngưỡng điểm tương đối / tuyệt đối riêng (đường phụ mờ hơn ba đường chính) */
  diem_min?: number;
  tuyet_doi_min?: number;
  /** ngưỡng cắt hai đầu yếu + mức trừ mỗi bước (đường phụ mờ hơn → thấp hơn) */
  cat_dau?: number;
  bias?: number;
  /** độ cong tối đa (thang `doCong`): vòng cổ tay gần như thẳng — vạch cong là bóng gân / nếp gấp cổ tay, không vẽ */
  cong_toi_da?: number;
}

const BUOC = 3; // px khung chuẩn giữa hai điểm mẫu

// Ngưỡng riêng cho đường phụ CT-CV3 (đo trên ảnh tổng hợp + 6 ảnh tay thật; đường phụ hay mờ nên ngưỡng tương đối cao hơn
// đường chính một chút để không vẽ bừa vân da).
const PHU_DIEM_MIN = 0.36;
const PHU_TUYET_DOI_MIN = 0.022;

function duongMau(kh: Khung): Record<Exclude<MaDuong, "hoa_tinh">, Mau> {
  const c = kh.c, L = kh.L;
  // Đường Sinh: cung quanh gò ngón cái, từ kẽ cái–trỏ tới gần cổ tay phía ngón cái.
  const s: P2 = [-0.14 * W, 0.21 * W];
  const e: P2 = [c[1]![0] + (c[0]![0] - c[1]![0]) * 0.72, 0.93 * L];
  const sinh = bezier2(s, [e[0] + 0.15 * W, s[1]], e, BUOC);
  // Đường Tâm: từ mép ngón út chạy ngang, cong lên về phía ngón trỏ / giữa.
  const tam = catmullRom([[1.36 * W, 0.2 * W], [1.0 * W, 0.19 * W], [0.62 * W, 0.17 * W], [0.32 * W, 0.11 * W], [0.1 * W, 0.05 * W]], BUOC);
  // Đường Trí: từ kẽ cái–trỏ (thường chung gốc đường Sinh) chạy chéo xuống về phía mép ngón út.
  const tri = catmullRom([[-0.1 * W, 0.24 * W], [0.25 * W, 0.3 * W], [0.6 * W, 0.4 * W], [0.95 * W, 0.52 * W], [1.22 * W, 0.62 * W]], BUOC);
  // Đường Sự Nghiệp: từ giữa sát cổ tay chạy dọc lên phía gốc ngón giữa (thường dừng ở đường Trí / Tâm).
  const dinh = catmullRom([[c[0]![0] - 0.06 * W, 0.94 * L], [(c[0]![0] + c[9]![0]) / 2 + 0.02 * W, 0.55 * L], [c[9]![0] + 0.12 * W, 0.2 * W]], BUOC);
  // Đường Thái Dương (Apollo): dọc lên gò dưới ngón áp út; hay chỉ có đoạn ngắn giữa đường Trí và đường Tâm.
  const xAp = c[13]![0];
  const thai = catmullRom([[xAp + 0.03 * W, 0.66 * L], [xAp + 0.01 * W, 0.38 * L], [xAp, 0.08 * W]], BUOC);
  // Đường Thuỷ Tinh (Mercury): chéo từ phía cổ tay – cạnh ngón út lên gò dưới ngón út.
  const thuy = catmullRom([[c[0]![0] + 0.32 * W, 0.9 * L], [0.98 * W, 0.55 * L], [c[17]![0] - 0.02 * W, 0.16 * W]], BUOC);
  // Vòng Kim Tinh: cung từ khe ngón trỏ–giữa tới khe ngón áp út–út, võng xuống ở giữa, nằm trên đường Tâm.
  const k1 = (c[5]![0] + c[9]![0]) / 2, k2 = (c[13]![0] + c[17]![0]) / 2;
  const venus = catmullRom([[k1, 0.01 * W], [(k1 + k2) / 2, 0.085 * W], [k2, 0.01 * W]], BUOC);
  // Vạch tình cảm: vạch ngang ngắn ở cạnh bàn tay dưới ngón út, giữa gốc ngón út và đường Tâm.
  const tinh = catmullRom([[c[17]![0] + 0.2 * W, 0.085 * W], [c[17]![0] + 0.04 * W, 0.09 * W], [c[17]![0] - 0.1 * W, 0.1 * W]], BUOC);
  // Vòng cổ tay: vạch ngang qua cổ tay quanh điểm 0.
  const coTay = catmullRom([[c[0]![0] - 0.34 * W, L + 0.1 * W], [c[0]![0], L + 0.1 * W], [c[0]![0] + 0.34 * W, L + 0.1 * W]], BUOC);
  const phu = { diem_min: PHU_DIEM_MIN, tuyet_doi_min: PHU_TUYET_DOI_MIN, cat_dau: 0.28, bias: 0.11 };
  return {
    sinh_dao: { ma: "sinh_dao", diem: sinh, dai: 0.22 * W, dai_toi_thieu: 0.3 },
    tam_dao: { ma: "tam_dao", diem: tam, dai: 0.11 * W, dai_toi_thieu: 0.3 },
    tri_dao: { ma: "tri_dao", diem: tri, dai: 0.17 * W, dai_toi_thieu: 0.25 },
    dinh_menh: { ma: "dinh_menh", diem: dinh, dai: 0.26 * W, dai_toi_thieu: 0.15, diem_min: DINH_DIEM_MIN, tuyet_doi_min: DINH_TUYET_DOI_MIN, cat_dau: 0.25, bias: 0.1 },
    thai_duong: { ma: "thai_duong", diem: thai, dai: 0.15 * W, dai_toi_thieu: 0.18, ...phu },
    thuy_tinh: { ma: "thuy_tinh", diem: thuy, dai: 0.17 * W, dai_toi_thieu: 0.2, ...phu },
    dai_venus: { ma: "dai_venus", diem: venus, dai: 0.055 * W, dai_toi_thieu: 0.45, ...phu },
    hon_nhan: { ma: "hon_nhan", diem: tinh, dai: 0.06 * W, dai_toi_thieu: 0.4, ...phu },
    vong_co_tay: { ma: "vong_co_tay", diem: coTay, dai: 0.2 * W, dai_toi_thieu: 0.4, ...phu, cong_toi_da: 0.17 },
  };
}

/** Đường Hoả Tinh: đường chị em chạy song song sát PHÍA TRONG đường Sinh (phía gò ngón cái), dựng từ chính đường Sinh vừa
 *  tìm — dời 0,075 W về phía gốc ngón cái (điểm 1, nằm trong gò ngón cái mà đường Sinh ôm quanh). */
function mauHoaTinh(kh: Khung, sinh: P2[]): Mau | null {
  if (sinh.length < 8) return null;
  const c = kh.c;
  const goc = c[1]!;
  const doan = sinh.slice(Math.floor(sinh.length * 0.15), Math.ceil(sinh.length * 0.85));
  const lech = 0.075 * W;
  const diem = doan.map(([x, y], i) => {
    const a0 = doan[Math.max(0, i - 1)]!, a1 = doan[Math.min(doan.length - 1, i + 1)]!;
    let nx = -(a1[1] - a0[1]), ny = a1[0] - a0[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    if (nx * (goc[0] - x) + ny * (goc[1] - y) < 0) { nx = -nx; ny = -ny; } // hướng về gò ngón cái
    return [x + nx * lech, y + ny * lech] as P2;
  });
  const deu = chiaDeu(diem, BUOC);
  if (deu.length < 6) return null;
  return { ma: "hoa_tinh", diem: deu, dai: 0.045 * W, dai_toi_thieu: 0.3, diem_min: PHU_DIEM_MIN, tuyet_doi_min: PHU_TUYET_DOI_MIN, cat_dau: 0.28, bias: 0.11 };
}

// ───────────────────────────── quy hoạch động trên dải ─────────────────────────────

interface KetQuaDai {
  diem: P2[]; // khung chuẩn, đoạn đã chọn
  diem_tb: number; // điểm nếp trung bình dọc đoạn (0..~1)
  ti_le_dai: number; // chiều dài đoạn / chiều dài đường mẫu
  lien: number; // tỉ lệ điểm của đoạn nằm trên rãnh dài, đúng hướng (đường thật ≈ 0,8–1; xâu chuỗi vết vụn < 0,5)
}

const BIAS_MAC_DINH = 0.16; // nếp yếu hơn mức này làm tổng giảm → đoạn tự dừng
const PHAT_NHAY = 0.05; // phạt mỗi ô lệch giữa hai bước
const PHAT_BE = 0.04; // phạt đổi hướng lệch (bẻ góc)

function truyVet(nep: BanDoNep, a: AnhChuan, mau: Mau, cam?: (X: number, Y: number) => boolean): KetQuaDai | null {
  const T = mau.diem;
  const N = T.length;
  if (N < 4) return null;
  const M = Math.round(mau.dai);
  const J = 2 * M + 1;
  // pháp tuyến
  const nx = new Float32Array(N), ny = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a0 = T[Math.max(0, i - 1)]!, a1 = T[Math.min(N - 1, i + 1)]!;
    const tx = a1[0] - a0[0], ty = a1[1] - a0[1];
    const l = Math.hypot(tx, ty) || 1;
    nx[i] = -ty / l; ny[i] = tx / l;
  }
  const { w, h, X0, Y0, mat_na } = a;
  const BIAS = mau.bias ?? BIAS_MAC_DINH, catDau = mau.cat_dau ?? 0.4;
  const R = new Float32Array(N * J), DX = new Float32Array(N * J), DY = new Float32Array(N * J);
  const PX = new Float32Array(N * J), PY = new Float32Array(N * J);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < J; j++) {
      const o = j - M;
      const X = T[i]![0] + nx[i]! * o, Y = T[i]![1] + ny[i]! * o;
      const q = i * J + j;
      PX[q] = X; PY[q] = Y;
      const xi = Math.round(X - X0), yi = Math.round(Y - Y0);
      if (xi < 1 || yi < 1 || xi >= w - 1 || yi >= h - 1) continue;
      const id = yi * w + xi;
      if (!mat_na[id] || (cam && cam(X, Y))) continue;
      // cực đại 3×3 (nếp lệch nửa ô vẫn bắt được), giữ hướng của ô mạnh nhất
      let best = 0, bi = id;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const v = nep.R[id + dy * w + dx]!;
        if (v > best) { best = v; bi = id + dy * w + dx; }
      }
      const pri = (o / M) ** 4; // ưu tiên mềm cho gần đường mẫu
      R[q] = best * (1 - 0.35 * pri);
      DX[q] = nep.dx[bi]!; DY[q] = nep.dy[bi]!;
    }
  }

  const NEG = -1e9;
  const dp = new Float32Array(N * J).fill(NEG);
  const truoc = new Int32Array(N * J).fill(-1);
  const lech = new Int8Array(N * J); // bước nhảy vừa đi (để phạt bẻ góc)
  let tot = 0, totQ = -1;
  for (let i = 0; i < N; i++) {
    const t0 = T[Math.max(0, i - 1)]!, t1 = T[Math.min(N - 1, i + 1)]!;
    const tl = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]) || 1;
    const tx = (t1[0] - t0[0]) / tl, ty = (t1[1] - t0[1]) / tl;
    for (let j = 0; j < J; j++) {
      const q = i * J + j;
      const r = R[q]!;
      // bắt đầu đoạn tại đây: căn theo hướng đường mẫu
      const al0 = DX[q]! * tx + DY[q]! * ty;
      let bestV = r * al0 * al0 - BIAS, bestP = -1, bestD = 0;
      if (i > 0) {
        for (let d = -2; d <= 2; d++) {
          const k = j + d;
          if (k < 0 || k >= J) continue;
          const p = (i - 1) * J + k;
          if (dp[p]! <= NEG / 2) continue;
          const sx = PX[q]! - PX[p]!, sy = PY[q]! - PY[p]!;
          const sl = Math.hypot(sx, sy) || 1;
          const al = (DX[q]! * sx + DY[q]! * sy) / sl;
          const v = dp[p]! + r * al * al - BIAS - PHAT_NHAY * Math.abs(d) - PHAT_BE * Math.abs(d - lech[p]!);
          if (v > bestV) { bestV = v; bestP = p; bestD = d; }
        }
      }
      dp[q] = bestV; truoc[q] = bestP; lech[q] = bestD;
      if (bestV > tot) { tot = bestV; totQ = q; }
    }
  }
  if (totQ < 0) return null;
  const chuoi: number[] = [];
  for (let q = totQ; q >= 0; q = truoc[q]!) chuoi.push(q);
  chuoi.reverse();
  if (chuoi.length < 4) return null;

  // điểm từng bước của đoạn
  const v = chuoi.map((q, t) => {
    const p = t > 0 ? chuoi[t - 1]! : -1;
    let al = 1;
    if (p >= 0) {
      const sx = PX[q]! - PX[p]!, sy = PY[q]! - PY[p]!;
      al = (DX[q]! * sx + DY[q]! * sy) / (Math.hypot(sx, sy) || 1);
    }
    return Math.min(1, R[q]!) * al * al;
  });
  // Cắt hai đầu yếu: quy hoạch động có thể "nối dài" đường thật bằng vài vết vân da ở cuối → bỏ dần từ mỗi đầu cho tới
  // khi trung bình 5 điểm kế tiếp đủ mạnh.
  const TB = (t0: number, t1: number) => { let s = 0, c = 0; for (let t = Math.max(0, t0); t <= Math.min(v.length - 1, t1); t++) { s += v[t]!; c++; } return c ? s / c : 0; };
  let dau = 0, cuoi = v.length - 1;
  while (dau < cuoi && TB(dau, dau + 4) < catDau) dau++;
  while (cuoi > dau && TB(cuoi - 4, cuoi) < catDau) cuoi--;
  if (cuoi - dau < 3) return null;
  const doan = chuoi.slice(dau, cuoi + 1);
  const vd = v.slice(dau, cuoi + 1);

  // làm mượt độ lệch (trung bình trượt 5 điểm) rồi dựng lại toạ độ
  const iDau = Math.floor(doan[0]! / J);
  const off = doan.map((q) => (q % J) - M);
  const muot = off.map((_, t) => {
    let s = 0, c = 0;
    for (let u = Math.max(0, t - 2); u <= Math.min(off.length - 1, t + 2); u++) { s += off[u]!; c++; }
    return s / c;
  });
  const diem: P2[] = muot.map((o, t) => {
    const i = iDau + t;
    return [T[i]![0] + nx[i]! * o, T[i]![1] + ny[i]! * o];
  });
  const tong = vd.reduce((s, x) => s + x, 0);
  const tren = vd.filter((x) => x >= 0.3).length;
  return { diem, diem_tb: tong / vd.length, ti_le_dai: vd.length / N, lien: tren / vd.length };
}

/** Xoá nếp quanh đường đã chọn (bán kính r px) để đường sau không chọn lại. */
function xoaQuanh(nep: BanDoNep, a: AnhChuan, diem: P2[], r: number) {
  const { w, h, X0, Y0 } = a;
  const r2 = r * r;
  for (const [X, Y] of diem) {
    const cx = Math.round(X - X0), cy = Math.round(Y - Y0);
    for (let y = Math.max(0, cy - r); y <= Math.min(h - 1, cy + r); y++) {
      for (let x = Math.max(0, cx - r); x <= Math.min(w - 1, cx + r); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) nep.R[y * w + x] = 0;
      }
    }
  }
}

function doCong(diem: P2[]): number {
  const pA = diem[0]!, pB = diem[diem.length - 1]!;
  const chord = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]) || 1;
  let maxDev = 0;
  for (const [x, y] of diem) {
    const dev = Math.abs((pB[1] - pA[1]) * x - (pB[0] - pA[0]) * y + pB[0] * pA[1] - pB[1] * pA[0]) / chord;
    if (dev > maxDev) maxDev = dev;
  }
  return Math.min(1, (maxDev / chord) * 2.5);
}

// ───────────────────────────── điểm vào ─────────────────────────────

/** Ngưỡng (đo trên 2 ảnh tay thật + ảnh tổng hợp, docs/CHI-TAY-ANH.md mục CT-CV2):
 *  - TUONG_PHAN_TOI_THIEU: độ tương phản nếp của cả lòng tay (log độ sáng × σ²) dưới mức này = ảnh mờ / thiếu sáng.
 *  - NEP_TUYET_DOI: độ mạnh TUYỆT ĐỐI trung bình dọc đường (điểm đã chuẩn hoá × tương phản). Vân da xâu chuỗi trên ảnh
 *    tổng hợp ≤ 0,015; đường mờ nhất trên ảnh thật còn chấp nhận được ≈ 0,03.
 *  - DIEM_TOI_THIEU: điểm tương đối (so với nếp rõ nhất của chính lòng tay đó). */
const TUONG_PHAN_TOI_THIEU = 0.015;
const NEP_TUYET_DOI = 0.02;
const NEP_RO_HAN = 0.065;
const DIEM_TOI_THIEU = 0.33;
const LIEN_TOI_THIEU = 0.5;
// Đường Sự Nghiệp mờ hơn ba đường chính: cắt đầu / trừ mỗi bước nhẹ tay hơn, ngưỡng điểm giữ như cũ (đo: ảnh thật 0,36–0,46).
const DINH_DIEM_MIN = 0.33;
const DINH_TUYET_DOI_MIN = 0.02;

const RONG: DuongChiSignal = { do_ro: 0, chieu_dai_uoc_luong: 0, do_cong: 0 };

/** Bản thuần (không cần canvas) — dùng cho kiểm thử và cho `trichXuatDuongChi`. `diem2d` toạ độ 0..1 theo khung ảnh. */
export function trichXuatDuongChiRGBA(rgba: Uint8ClampedArray, iw: number, ih: number, diem2d: DiemTay[]): KetQuaDuongChiCV | null {
  if (diem2d.length !== 21 || iw < 32 || ih < 32) return null;
  const kh = dungKhung(diem2d.map(([x, y]) => [x * iw, y * ih] as P2));
  if (!kh) return null;
  if (kh.k * W < 90) {
    const phuRong = Object.fromEntries(DUONG_PHU.map((m) => [m, RONG])) as Record<MaDuongPhu, DuongChiSignal>;
    const netRong = Object.fromEntries(DUONG_PHU.map((m) => [m, [] as Net])) as Record<MaDuongPhu, Net>;
    return { do_ro_tong: 0, tam_dao: RONG, tri_dao: RONG, sinh_dao: RONG, ...phuRong, polylines: { tam_dao: [], tri_dao: [], sinh_dao: [], ...netRong }, do_tin: "goi_y_tham_khao", chan_doan: { phien_ban: 3, tuong_phan: 0, ly_do: "tay_nho" } };
  }
  const a = layMau(rgba, iw, ih, kh);
  if (!a) return null;
  const nep = locNep(a);
  giuNepDai(nep, a);
  const mo = nep.tuong_phan < TUONG_PHAN_TOI_THIEU;
  const mau = duongMau(kh);

  const ketQua = {} as Record<MaDuong, { sig: DuongChiSignal; line: Net }>;
  const thongKe: Partial<Record<MaDuong, { diem: number; lien: number; dai: number; tuyet_doi: number }>> = {};
  const ra = (kq: KetQuaDai | null, m: Mau) => {
    if (kq && !thongKe[m.ma]) thongKe[m.ma] = { diem: r3(kq.diem_tb), lien: r3(kq.lien), dai: r3(kq.ti_le_dai), tuyet_doi: Number((kq.diem_tb * nep.tuong_phan).toFixed(4)) };
    if (!kq || mo) return { sig: RONG, line: [] as [number, number][] };
    const chieuDai = clamp01(kq.ti_le_dai);
    const tuyetDoi = kq.diem_tb * nep.tuong_phan;
    const tdMin = m.tuyet_doi_min ?? NEP_TUYET_DOI;
    const chac = kq.diem_tb >= (m.diem_min ?? DIEM_TOI_THIEU) && tuyetDoi >= tdMin && kq.lien >= LIEN_TOI_THIEU && chieuDai >= m.dai_toi_thieu &&
      (m.cong_toi_da === undefined || doCong(kq.diem) <= m.cong_toi_da);
    if (!chac) return { sig: { do_ro: r3(Math.min(NGUONG_HIEN - 0.01, (tuyetDoi / tdMin) * 0.17)), chieu_dai_uoc_luong: 0, do_cong: 0 }, line: [] as [number, number][] };
    // "Độ rõ trên ảnh": theo độ mạnh tuyệt đối của nếp (ngưỡng vẽ → 0,18; rõ hẳn → 1)
    const doRo = NGUONG_HIEN + (1 - NGUONG_HIEN) * clamp01((tuyetDoi - tdMin) / (NEP_RO_HAN - tdMin));
    const buocVe = Math.max(1, Math.round(kq.diem.length / 28));
    const line = kq.diem
      .filter((_, i) => i % buocVe === 0 || i === kq.diem.length - 1)
      .map(([X, Y]) => { const [px, py] = raAnh(kh, X, Y); return [r4(px / iw), r4(py / ih)] as [number, number]; });
    return { sig: { do_ro: r3(doRo), chieu_dai_uoc_luong: r3(chieuDai), do_cong: r3(doCong(kq.diem)) }, line };
  };

  // Ràng buộc "nằm trên" một đường đã tìm (so theo toạ độ ngang trong khung chuẩn).
  const nhinTren = (diem: P2[], cach: number) => {
    const d = [...diem].sort((p, q) => p[0] - q[0]);
    return (X: number, Y: number) => {
      if (X < d[0]![0] || X > d[d.length - 1]![0]) return false;
      let lo = 0, hi = d.length - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (d[mid]![0] <= X) lo = mid; else hi = mid; }
      const [ax, ay] = d[lo]!, [bx, by] = d[hi]!;
      const yD = bx === ax ? ay : ay + ((by - ay) * (X - ax)) / (bx - ax);
      return Y > yD - cach; // cấm: thấp hơn (gần cổ tay hơn) đường đã tìm trừ khoảng cách
    };
  };

  // 1. Sinh Đạo — nếp rõ nhất, hình cung đặc trưng.
  const kqSinh = truyVet(nep, a, mau.sinh_dao);
  ketQua.sinh_dao = ra(kqSinh, mau.sinh_dao);
  // Đường Trí thường CHUNG GỐC với đường Sinh ở kẽ cái–trỏ → chỉ xoá phần đường Sinh từ 30 % trở đi.
  if (kqSinh) xoaQuanh(nep, a, kqSinh.diem.slice(Math.floor(kqSinh.diem.length * 0.3)), 4);
  // 2. Trí Đạo — dải tìm của nó (quanh giữa lòng tay) gần như không chạm đường Tâm.
  const kqTri = truyVet(nep, a, mau.tri_dao);
  ketQua.tri_dao = ra(kqTri, mau.tri_dao);
  if (kqSinh) xoaQuanh(nep, a, kqSinh.diem, 4);
  if (kqTri) xoaQuanh(nep, a, kqTri.diem, 4);
  // 3. Tâm Đạo — luôn nằm TRÊN đường Trí (cách ≥ 5 px khung chuẩn) ở đoạn hai đường cùng phủ.
  const camTam = kqTri && ketQua.tri_dao.line.length ? nhinTren(kqTri.diem, 5) : undefined;
  const kqTam = truyVet(nep, a, mau.tam_dao, camTam);
  ketQua.tam_dao = ra(kqTam, mau.tam_dao);

  // 4. Đường Sự Nghiệp — sau khi đã xoá ba đường chính; luôn nằm về phía ngón út so với đoạn dọc của đường Sinh (không
  //    lấy lại nhánh cuối đường Sinh).
  if (kqTam) xoaQuanh(nep, a, kqTam.diem, 4);
  let camDinh: ((X: number, Y: number) => boolean) | undefined;
  if (kqSinh) {
    const doc = kqSinh.diem.filter(([, Y]) => Y > 0.4 * W).sort((p, q) => p[1] - q[1]);
    if (doc.length > 1) {
      camDinh = (X, Y) => {
        if (Y < doc[0]![1] || Y > doc[doc.length - 1]![1]) return false;
        let lo = 0, hi = doc.length - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (doc[mid]![1] <= Y) lo = mid; else hi = mid; }
        const [ax, ay] = doc[lo]!, [bx, by] = doc[hi]!;
        const xS = by === ay ? ax : ax + ((bx - ax) * (Y - ay)) / (by - ay);
        return X < xS + 6;
      };
    }
  }
  // Đường phụ hay đứt thành 2–3 đoạn, có khi so le (Sự Nghiệp), hoặc có vài vạch song song (vòng cổ tay, vạch tình cảm)
  // → mỗi lượt lấy đoạn tốt nhất rồi xoá nó, tối đa `toiDa` đoạn; đoạn dài nhất là nét chính, còn lại vào `nhanh`.
  const nhanh: { ma: MaDuong; line: Net }[] = [];
  const nhieuDoan = (m: Mau, cam: ((X: number, Y: number) => boolean) | undefined, toiDa: number): KetQuaDai[] => {
    const doan: { kq: KetQuaDai; r: { sig: DuongChiSignal; line: Net } }[] = [];
    let dau: { sig: DuongChiSignal; line: Net } | null = null;
    // Đoạn tốt nhất bị loại vì DÁNG (vd. vạch cổ tay cong theo bóng gân) thì xoá nó và thử đoạn kế — tối đa hai lần thử thêm.
    let thuThem = m.cong_toi_da !== undefined ? 2 : 0;
    for (let lan = 0; lan < toiDa; lan++) {
      const kq = truyVet(nep, a, m, cam);
      const r = ra(kq, m);
      if (!dau) dau = r;
      if (kq && !r.line.length && thuThem > 0 && doCong(kq.diem) > (m.cong_toi_da ?? 1)) {
        thuThem--; lan--;
        xoaQuanh(nep, a, kq.diem, 4);
        continue;
      }
      if (!kq || !r.line.length) break;
      doan.push({ kq, r });
      xoaQuanh(nep, a, kq.diem, 4);
    }
    if (!doan.length) { ketQua[m.ma] = dau ?? { sig: RONG, line: [] }; return []; }
    doan.sort((p, q) => q.kq.diem.length - p.kq.diem.length);
    const tongDai = doan.reduce((t, d) => t + d.kq.diem.length, 0);
    const chinh = doan[0]!.r;
    ketQua[m.ma] = {
      sig: {
        do_ro: r3(doan.reduce((t, d) => t + d.r.sig.do_ro * d.kq.diem.length, 0) / tongDai),
        chieu_dai_uoc_luong: r3(Math.min(1, doan.reduce((t, d) => t + d.r.sig.chieu_dai_uoc_luong, 0))),
        do_cong: chinh.sig.do_cong,
      },
      line: chinh.line,
    };
    for (const d of doan.slice(1)) nhanh.push({ ma: m.ma, line: d.r.line });
    return doan.map((d) => d.kq);
  };
  nhieuDoan(mau.dinh_menh, camDinh, 3);

  // 5. Đường phụ CT-CV3 — sau khi đã xoá bốn đường trên, mỗi đường một dải riêng theo giải phẫu.
  const c = kh.c;
  //   Thái Dương: phía ngón út so với trục ngón giữa, chưa tới mép ngón út.
  nhieuDoan(mau.thai_duong, (X) => X < c[9]![0] + 0.12 * W || X > c[17]![0] - 0.02 * W, 2);
  //   Thuỷ Tinh: nửa lòng bàn tay phía ngón út.
  nhieuDoan(mau.thuy_tinh, (X) => X < 0.55 * W, 2);
  //   Hoả Tinh: dựng từ đường Sinh vừa tìm (chỉ khi đường Sinh đủ chắc để vẽ).
  const mHoa = kqSinh && ketQua.sinh_dao.line.length ? mauHoaTinh(kh, kqSinh.diem) : null;
  if (mHoa) nhieuDoan(mHoa, undefined, 1);
  else ketQua.hoa_tinh = { sig: RONG, line: [] };
  //   Vòng Kim Tinh + vạch tình cảm: luôn nằm TRÊN đường Tâm (nếu có), không thì trên dải gốc ngón.
  const camTrenTam = kqTam && ketQua.tam_dao.line.length ? nhinTren(kqTam.diem, 4) : (_X: number, Y: number) => Y > 0.13 * W;
  nhieuDoan(mau.dai_venus, camTrenTam, 2);
  nhieuDoan(mau.hon_nhan, (X, Y) => X < c[17]![0] - 0.14 * W || camTrenTam(X, Y), 3);
  //   Vòng cổ tay: chỉ dưới điểm cổ tay (một ít phía trên để bắt vạch nằm ngay điểm 0).
  nhieuDoan(mau.vong_co_tay, (_X, Y) => Y < kh.L - 0.1 * W, 3);

  // Chỉ một đường ngang chạy suốt lòng tay: không thấy đường Tâm, còn đường Trí chạy cao (ngang tầm đường Tâm thường gặp) và
  // dài về phía ngón út. Đường Trí thường gặp dốc xuống — tới nửa phía ngón út đã thấp hơn 0,45 W.
  let motDuongNgang = false;
  if (!ketQua.tam_dao.line.length && ketQua.tri_dao.line.length && kqTri) {
    const xa = kqTri.diem.reduce((m, p) => (p[0] > m[0] ? p : m), kqTri.diem[0]!);
    motDuongNgang = xa[0] >= 0.85 * W && xa[1] <= 0.42 * W;
  }

  const ro = [ketQua.tam_dao.sig.do_ro, ketQua.tri_dao.sig.do_ro, ketQua.sinh_dao.sig.do_ro];
  const phuSig = Object.fromEntries(DUONG_PHU.map((m) => [m, (ketQua[m] ?? { sig: RONG }).sig])) as Record<MaDuongPhu, DuongChiSignal>;
  const phuNet = Object.fromEntries(DUONG_PHU.map((m) => [m, (ketQua[m] ?? { line: [] }).line])) as Record<MaDuongPhu, Net>;
  return {
    do_ro_tong: r3(ro.reduce((s, v) => s + v, 0) / 3),
    tam_dao: ketQua.tam_dao.sig,
    tri_dao: ketQua.tri_dao.sig,
    sinh_dao: ketQua.sinh_dao.sig,
    ...phuSig,
    polylines: { tam_dao: ketQua.tam_dao.line, tri_dao: ketQua.tri_dao.line, sinh_dao: ketQua.sinh_dao.line, ...phuNet },
    ...(nhanh.length ? { nhanh } : {}),
    ...(motDuongNgang ? { mot_duong_ngang: true } : {}),
    do_tin: "goi_y_tham_khao",
    chan_doan: { phien_ban: 3, tuong_phan: Number(nep.tuong_phan.toFixed(4)), ...(mo ? { ly_do: "anh_mo" as const } : {}), duong: thongKe },
  };
}

/**
 * Trích xuất tín hiệu 3 đường chỉ chính từ ảnh bàn tay trên canvas và 21 điểm mốc 2D (0..1).
 * Chạy hoàn toàn trên thiết bị người dùng, không dùng mô hình nặng.
 */
export function trichXuatDuongChi(canvas: HTMLCanvasElement, diem2d: DiemTay[]): KetQuaDuongChiCV | null {
  if (!canvas || diem2d.length !== 21) return null;
  const cw = canvas.width, ch = canvas.height;
  if (cw < 32 || ch < 32) return null;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const data = ctx.getImageData(0, 0, cw, ch).data;
  return trichXuatDuongChiRGBA(data, cw, ch, diem2d);
}

