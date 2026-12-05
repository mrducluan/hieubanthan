// CT-CV2 — kiểm thử bộ dò ba đường chỉ trên ẢNH TỔNG HỢP (không dùng ảnh tay người dùng: quy tắc "không lưu ảnh người dùng",
// repo công khai). Ảnh tổng hợp: nền khác màu da, lòng bàn tay có đổ bóng + nhiễu + vân da nhỏ, ba nếp chỉ biết trước toạ độ.
// Kiểm: vẽ đúng chỗ (lệch trung bình ≤ 5 px), đủ dài, bất biến khi xoay / soi gương / thu nhỏ, KHÔNG vẽ bừa khi lòng tay không
// có nếp rõ, tay quá nhỏ thì báo `tay_nho`, đầu ra chỉ số 0..1 đúng khuôn route `/api/chi-tay/do-tay`.
// QC trên ảnh thật (máy người dùng gửi qua chat, không đưa vào repo): docs/CHI-TAY-ANH.md mục CT-CV2.
import assert from "node:assert/strict";
import test from "node:test";
import { DUONG_PHU, NGUONG_HIEN, trichXuatDuongChiRGBA } from "./duong-chi-tay-cv.ts";

const IW = 600, IH = 800;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 21 điểm mốc (px) — bàn tay trái ngửa, ngón cái bên trái
const DIEM = [
  [300, 700], [205, 640], [150, 560], [120, 490], [100, 430],
  [220, 360], [210, 270], [205, 210], [200, 160],
  [290, 345], [292, 245], [294, 180], [295, 125],
  [355, 355], [362, 262], [366, 200], [368, 150],
  [410, 380], [422, 310], [428, 262], [432, 220],
];

// Khung chuẩn giống thư viện (gốc = điểm 5, đơn vị 128 = điểm 5 → 17) để đặt nếp theo giải phẫu.
function khung(diem) {
  const [p0, p5, p17] = [diem[0], diem[5], diem[17]];
  let ux = p17[0] - p5[0], uy = p17[1] - p5[1];
  const wp = Math.hypot(ux, uy); ux /= wp; uy /= wp;
  let vx = p0[0] - (p5[0] + p17[0]) / 2, vy = p0[1] - (p5[1] + p17[1]) / 2;
  const d = vx * ux + vy * uy; vx -= d * ux; vy -= d * uy;
  const vl = Math.hypot(vx, vy); vx /= vl; vy /= vl;
  const k = wp / 128;
  const ra = (X, Y) => [p5[0] + (X * ux + Y * vx) * k, p5[1] + (X * uy + Y * vy) * k];
  const L = ((p0[0] - p5[0]) * vx + (p0[1] - p5[1]) * vy) / k;
  return { ra, L, k };
}

function catmull(ctrl, n = 60) {
  const pts = [ctrl[0], ...ctrl, ctrl.at(-1)];
  const out = [];
  for (let i = 1; i < pts.length - 2; i++) {
    for (let t = 0; t < 1; t += 1 / n) {
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3);
      out.push([0, 1].map((j) => f(pts[i - 1][j], pts[i][j], pts[i + 1][j], pts[i + 2][j])));
    }
  }
  out.push(ctrl.at(-1));
  return out;
}

function nepChuan(diem) {
  const { ra, L } = khung(diem);
  const b2 = (a, c, b) => Array.from({ length: 121 }, (_, i) => {
    const t = i / 120, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  });
  const canon = {
    tam_dao: catmull([[166, 25], [130, 23], [92, 22], [58, 17], [34, 9]]),
    tri_dao: catmull([[-10, 30], [20, 34], [55, 45], [90, 57], [118, 66]]),
    sinh_dao: b2([-12, 29], [88, 30], [66, 0.9 * L]),
    dinh_menh: catmull([[96, 0.92 * L], [88, 0.6 * L], [76, 0.3 * L]]),
  };
  return Object.fromEntries(Object.entries(canon).map(([k, v]) => [k, v.map(([X, Y]) => ra(X, Y))]));
}

/** Đường phụ CT-CV3 trên cùng bàn tay mẫu (khung chuẩn: L ≈ 221, gốc ngón áp út X ≈ 90, ngón út X = 128). */
function nepPhu(diem) {
  const { ra, L } = khung(diem);
  // Hoả Tinh: chạy song song phía trong đường Sinh (dời 10 px khung chuẩn về phía gò ngón cái), 25 % → 80 % chiều dài
  const C1 = [9.6, 187.6]; // điểm 1 trong khung chuẩn
  const b2 = (a, c, b) => Array.from({ length: 121 }, (_, i) => {
    const t = i / 120, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  });
  const sinh = b2([-12, 29], [88, 30], [66, 0.9 * L]).slice(30, 97);
  const hoa = sinh.map(([x, y], i) => {
    const a0 = sinh[Math.max(0, i - 1)], a1 = sinh[Math.min(sinh.length - 1, i + 1)];
    let nx = -(a1[1] - a0[1]), ny = a1[0] - a0[0];
    const l = Math.hypot(nx, ny); nx /= l; ny /= l;
    if (nx * (C1[0] - x) + ny * (C1[1] - y) < 0) { nx = -nx; ny = -ny; } // về phía gốc ngón cái (điểm 1)
    return [x + nx * 10, y + ny * 10];
  });
  const canon = {
    thai_duong: catmull([[104, 122], [101, 80], [99, 34]]),
    thuy_tinh: catmull([[115, 195], [124, 130], [126, 42]]),
    hoa_tinh: hoa,
    dai_venus: catmull([[25, 3], [66, 11], [107, 3]]),
    hon_nhan: catmull([[145, 10], [132, 11], [118, 12]]),
    vong_co_tay: catmull([[48, L + 8], [77, L + 8], [106, L + 8]]),
    vong_co_tay_2: catmull([[48, L + 24], [77, L + 24], [106, L + 24]]),
  };
  return Object.fromEntries(Object.entries(canon).map(([k, v]) => [k, v.map(([X, Y]) => ra(X, Y))]));
}

/** Vẽ bàn tay tổng hợp; `nep` = các đường tối (px), `phu` = nếp nhiễu nhỏ. */
const BA = (n) => ({ tam_dao: n.tam_dao, tri_dao: n.tri_dao, sinh_dao: n.sinh_dao });
function veTay({ diem = DIEM, nep = BA(nepChuan(DIEM)), sau = 0.24, seed = 7, soVanNho = 900, sauVan = 0.05 } = {}) {
  const r = rng(seed);
  const buf = new Float32Array(IW * IH * 3);
  // nền xanh nhạt
  for (let i = 0; i < IW * IH; i++) { buf[i * 3] = 120 + r() * 8; buf[i * 3 + 1] = 168 + r() * 8; buf[i * 3 + 2] = 132 + r() * 8; }
  // hình bàn tay: đa giác lòng + bốn ngón + ngón cái (đủ để có màu da quanh vùng tìm)
  const da = [
    [diem[2][0] - 40, diem[2][1] - 20], [diem[5][0] - 30, diem[5][1] - 260], [diem[17][0] + 40, diem[17][1] - 210],
    [diem[17][0] + 55, diem[17][1] + 60], [diem[0][0] + 110, diem[0][1] + 60], [diem[0][0] - 120, diem[0][1] + 60],
    [diem[1][0] - 90, diem[1][1]], [diem[3][0] - 50, diem[3][1] - 60],
  ];
  const trong = (x, y) => {
    let t = false;
    for (let i = 0, j = da.length - 1; i < da.length; j = i++) {
      const [xi, yi] = da[i], [xj, yj] = da[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) t = !t;
    }
    return t;
  };
  const toi = new Float32Array(IW * IH); // độ tối của nếp (0..1)
  const dong = (pts, d, s) => {
    for (const [cx, cy] of pts) {
      for (let y = Math.max(0, Math.floor(cy - 3 * s)); y <= Math.min(IH - 1, Math.ceil(cy + 3 * s)); y++) {
        for (let x = Math.max(0, Math.floor(cx - 3 * s)); x <= Math.min(IW - 1, Math.ceil(cx + 3 * s)); x++) {
          const v = d * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
          if (v > toi[y * IW + x]) toi[y * IW + x] = v;
        }
      }
    }
  };
  for (const pts of Object.values(nep)) dong(pts, sau, 2.2);
  // vân da nhỏ: nét ngắn, mờ, hướng ngẫu nhiên
  for (let i = 0; i < soVanNho; i++) {
    const x = 120 + r() * 360, y = 330 + r() * 380, a = r() * Math.PI, l = 4 + r() * 8;
    dong(Array.from({ length: 6 }, (_, t) => [x + Math.cos(a) * l * (t / 5 - 0.5), y + Math.sin(a) * l * (t / 5 - 0.5)]), sauVan, 0.9);
  }
  for (let y = 0; y < IH; y++) {
    for (let x = 0; x < IW; x++) {
      if (!trong(x, y)) continue;
      const i = y * IW + x;
      const bong = 0.86 + 0.12 * Math.sin(x / 85) * Math.cos(y / 110) + 0.04 * (x / IW);
      const m = bong * (1 - toi[i]);
      buf[i * 3] = 212 * m + (r() - 0.5) * 8;
      buf[i * 3 + 1] = 162 * m + (r() - 0.5) * 8;
      buf[i * 3 + 2] = 142 * m + (r() - 0.5) * 8;
    }
  }
  const rgba = new Uint8ClampedArray(IW * IH * 4);
  for (let i = 0; i < IW * IH; i++) { rgba[i * 4] = buf[i * 3]; rgba[i * 4 + 1] = buf[i * 3 + 1]; rgba[i * 4 + 2] = buf[i * 3 + 2]; rgba[i * 4 + 3] = 255; }
  return rgba;
}

/** Biến đổi ảnh (xoay quanh tâm, soi gương ngang, co giãn) — lấy mẫu láng giềng gần nhất; trả ảnh + hàm đổi điểm. */
function bienDoi(rgba, { goc = 0, guong = false, ti = 1 }) {
  const a = (goc * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const cx = IW / 2, cy = IH / 2;
  const toi = ([x, y]) => {
    let dx = (x - cx) * ti, dy = (y - cy) * ti;
    if (guong) dx = -dx;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  };
  const ra = new Uint8ClampedArray(rgba.length);
  for (let y = 0; y < IH; y++) {
    for (let x = 0; x < IW; x++) {
      const dx = x - cx, dy = y - cy;
      let ux = (dx * c + dy * s) / ti;
      const uy = (-dx * s + dy * c) / ti;
      if (guong) ux = -ux;
      const sx = Math.round(cx + ux), sy = Math.round(cy + uy);
      const o = (y * IW + x) * 4;
      if (sx < 0 || sy < 0 || sx >= IW || sy >= IH) { ra[o] = 124; ra[o + 1] = 172; ra[o + 2] = 136; ra[o + 3] = 255; continue; }
      const q = (sy * IW + sx) * 4;
      ra[o] = rgba[q]; ra[o + 1] = rgba[q + 1]; ra[o + 2] = rgba[q + 2]; ra[o + 3] = 255;
    }
  }
  return { rgba: ra, toi };
}

const chuan01 = (pts) => pts.map(([x, y]) => [x / IW, y / IH]);

/** Lệch trung bình (px) từ nét máy vẽ tới nét thật + tỉ lệ phần nét thật được phủ. */
function soVoiThat(line01, that) {
  const ve = line01.map(([x, y]) => [x * IW, y * IH]);
  const day = [];
  for (let i = 1; i < ve.length; i++) {
    const n = Math.max(1, Math.ceil(Math.hypot(ve[i][0] - ve[i - 1][0], ve[i][1] - ve[i - 1][1]) / 2));
    for (let t = 0; t < n; t++) day.push([ve[i - 1][0] + ((ve[i][0] - ve[i - 1][0]) * t) / n, ve[i - 1][1] + ((ve[i][1] - ve[i - 1][1]) * t) / n]);
  }
  day.push(ve.at(-1));
  const gan = (p, ds) => Math.min(...ds.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
  const lech = day.reduce((s, p) => s + gan(p, that), 0) / day.length;
  const phu = that.filter((p) => gan(p, day) < 6).length / that.length;
  return { lech, phu };
}

const MA = ["tam_dao", "tri_dao", "sinh_dao"];

function kiemDung(kq, that, ten) {
  assert.ok(kq, `${ten}: có kết quả`);
  for (const ma of MA) {
    assert.ok(kq[ma].do_ro >= NGUONG_HIEN, `${ten}/${ma}: đủ rõ để vẽ (do_ro=${kq[ma].do_ro})`);
    assert.ok(kq.polylines[ma].length >= 6, `${ten}/${ma}: có nét vẽ`);
    const { lech, phu } = soVoiThat(kq.polylines[ma], that[ma]);
    assert.ok(lech <= 5, `${ten}/${ma}: lệch ${lech.toFixed(1)} px > 5`);
    assert.ok(phu >= 0.6, `${ten}/${ma}: chỉ phủ ${(phu * 100).toFixed(0)} % nét thật`);
  }
}

test("vẽ đúng chỗ ba đường chỉ trên ảnh tổng hợp", () => {
  const that = nepChuan(DIEM);
  const kq = trichXuatDuongChiRGBA(veTay(), IW, IH, chuan01(DIEM));
  kiemDung(kq, that, "gốc");
  assert.equal(kq.chan_doan?.phien_ban, 3);
  // đường Sinh là cung quanh gò ngón cái → độ cong rõ hơn đường Tâm
  assert.ok(kq.sinh_dao.do_cong > kq.tam_dao.do_cong);
});

test("nếp chỉ mờ (sâu 12 %) giữa vân da dày vẫn vẽ đúng", () => {
  const kq = trichXuatDuongChiRGBA(veTay({ sau: 0.12, soVanNho: 1200, sauVan: 0.1, seed: 3 }), IW, IH, chuan01(DIEM));
  kiemDung(kq, nepChuan(DIEM), "mờ + vân dày");
});

test("bất biến: xoay ±35°, soi gương (tay phải), thu nhỏ 0,7", () => {
  const goc = veTay();
  for (const bd of [{ goc: 35 }, { goc: -35 }, { guong: true }, { ti: 0.7 }, { goc: 20, guong: true, ti: 0.85 }]) {
    const { rgba, toi } = bienDoi(goc, bd);
    const diem = DIEM.map(toi);
    const that = Object.fromEntries(Object.entries(nepChuan(DIEM)).map(([k, v]) => [k, v.map(toi)]));
    kiemDung(trichXuatDuongChiRGBA(rgba, IW, IH, chuan01(diem)), that, JSON.stringify(bd));
  }
});

test("không vẽ bừa: lòng tay chỉ có vân da nhỏ (dày, sâu 12 %), không có nếp chỉ lớn", () => {
  const kq = trichXuatDuongChiRGBA(veTay({ nep: {}, soVanNho: 1200, sauVan: 0.12 }), IW, IH, chuan01(DIEM));
  assert.ok(kq);
  for (const ma of [...MA, ...DUONG_PHU]) {
    assert.ok(kq[ma].do_ro < NGUONG_HIEN, `${ma}: do_ro=${kq[ma].do_ro} lẽ ra dưới ngưỡng`);
    assert.equal(kq.polylines[ma].length, 0, `${ma}: không được vẽ`);
  }
  assert.equal(kq.nhanh, undefined);
});

test("đường Trí không nhảy lên đường Tâm; đường Tâm không chọn lại đường Sinh", () => {
  // chỉ có đường Tâm + đường Sinh: đường Trí phải bỏ trống (không vẽ chồng lên đường Tâm)
  const { tam_dao, sinh_dao } = nepChuan(DIEM);
  const kq = trichXuatDuongChiRGBA(veTay({ nep: { tam_dao, sinh_dao } }), IW, IH, chuan01(DIEM));
  assert.ok(kq.tam_dao.do_ro >= NGUONG_HIEN && kq.sinh_dao.do_ro >= NGUONG_HIEN);
  if (kq.polylines.tri_dao.length) {
    const { lech } = soVoiThat(kq.polylines.tri_dao, tam_dao);
    assert.ok(lech > 8, `đường Trí vẽ chồng đường Tâm (lệch ${lech.toFixed(1)} px)`);
  }
});

test("đường Sự Nghiệp: có thì vẽ đúng chỗ (kể cả đứt hai đoạn), không có thì không vẽ", () => {
  const n = nepChuan(DIEM);
  const co = trichXuatDuongChiRGBA(veTay({ nep: n }), IW, IH, chuan01(DIEM));
  kiemDung(co, n, "có Sự Nghiệp");
  assert.ok(co.dinh_menh.do_ro >= NGUONG_HIEN);
  const { lech, phu } = soVoiThat(co.polylines.dinh_menh, n.dinh_menh);
  assert.ok(lech <= 5 && phu >= 0.6, `Sự Nghiệp lệch ${lech.toFixed(1)} px, phủ ${(phu * 100).toFixed(0)} %`);
  // đứt giữa + so le 7 px: mọi đoạn máy vẽ đều nằm trên đường thật và phủ được cả hai đoạn (nét chính + đoạn phụ, hoặc
  // một nét bắc qua khe ngắn)
  const m = n.dinh_menh.length;
  const d1 = n.dinh_menh.slice(0, Math.floor(m * 0.45)), d2 = n.dinh_menh.slice(Math.floor(m * 0.6)).map(([x, y]) => [x + 7, y]);
  const dut = { ...n, dinh_menh: [...d1, ...d2] };
  const kq = trichXuatDuongChiRGBA(veTay({ nep: dut }), IW, IH, chuan01(DIEM));
  const cacDoan = [kq.polylines.dinh_menh, ...(kq.nhanh ?? []).filter((d) => d.ma === "dinh_menh").map((d) => d.line)].filter((l) => l.length);
  const gop = cacDoan.flat();
  for (const [ten, doan] of [["dưới", d1], ["trên", d2]]) {
    const phuDoan = doan.filter((p) => Math.min(...gop.map(([x, y]) => Math.hypot(x * IW - p[0], y * IH - p[1]))) < 6).length / doan.length;
    assert.ok(phuDoan >= 0.6, `đoạn ${ten} chỉ phủ ${(phuDoan * 100).toFixed(0)} %`);
  }
  // không có đường Sự Nghiệp → không vẽ
  const khong = trichXuatDuongChiRGBA(veTay(), IW, IH, chuan01(DIEM));
  assert.ok(khong.dinh_menh.do_ro < NGUONG_HIEN);
  assert.equal(khong.polylines.dinh_menh.length, 0);
});

test("tay quá nhỏ trong ảnh → không vẽ, báo tay_nho", () => {
  const { rgba, toi } = bienDoi(veTay(), { ti: 0.4 });
  const kq = trichXuatDuongChiRGBA(rgba, IW, IH, chuan01(DIEM.map(toi)));
  assert.equal(kq.chan_doan?.ly_do, "tay_nho");
  for (const ma of MA) assert.equal(kq.polylines[ma].length, 0);
});

test("đầu ra đúng khuôn route: mọi số trong 0..1, điểm mốc hỏng → null", () => {
  const kq = trichXuatDuongChiRGBA(veTay(), IW, IH, chuan01(DIEM));
  const so = [kq.do_ro_tong, ...MA.flatMap((m) => [kq[m].do_ro, kq[m].chieu_dai_uoc_luong, kq[m].do_cong])];
  for (const v of so) assert.ok(Number.isFinite(v) && v >= 0 && v <= 1);
  for (const ma of MA) for (const [x, y] of kq.polylines[ma]) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
  assert.deepEqual(Object.keys(kq.tam_dao).sort(), ["chieu_dai_uoc_luong", "do_cong", "do_ro"]);
  assert.equal(kq.do_tin, "goi_y_tham_khao");
  assert.equal(trichXuatDuongChiRGBA(veTay(), IW, IH, chuan01(DIEM).slice(0, 20)), null);
  // điểm mốc dồn một chỗ (máy tìm tay hỏng)
  assert.equal(trichXuatDuongChiRGBA(veTay(), IW, IH, Array(21).fill([0.5, 0.5])), null);
});

// ───────────────────────── CT-CV3: đường phụ ─────────────────────────
const PHU_MOI = DUONG_PHU.filter((m) => m !== "dinh_menh");

/** Mọi nét máy vẽ cho một đường (nét chính + đoạn / vạch phụ). */
const moiNet = (kq, ma) => [kq.polylines[ma] ?? [], ...(kq.nhanh ?? []).filter((d) => d.ma === ma).map((d) => d.line)].filter((l) => l.length);

test("đường phụ (Thái Dương, Thuỷ Tinh, Hoả Tinh, vòng Kim Tinh, vạch tình cảm, hai vòng cổ tay): có thì vẽ đúng chỗ", () => {
  const n = nepChuan(DIEM), p = nepPhu(DIEM);
  const kq = trichXuatDuongChiRGBA(veTay({ nep: { ...n, ...p } }), IW, IH, chuan01(DIEM));
  kiemDung(kq, n, "đủ đường phụ");
  for (const ma of PHU_MOI) {
    assert.ok(kq[ma].do_ro >= NGUONG_HIEN, `${ma}: do_ro=${kq[ma].do_ro}`);
    const that = ma === "vong_co_tay" ? [...p.vong_co_tay, ...p.vong_co_tay_2] : p[ma];
    for (const net of moiNet(kq, ma)) {
      const { lech } = soVoiThat(net, that);
      assert.ok(lech <= 5, `${ma}: lệch ${lech.toFixed(1)} px`);
    }
    const gop = moiNet(kq, ma).flat();
    const can = ma === "vong_co_tay" ? [p.vong_co_tay, p.vong_co_tay_2] : [p[ma]];
    for (const doan of can) {
      const phu = doan.filter((q) => Math.min(...gop.map(([x, y]) => Math.hypot(x * IW - q[0], y * IH - q[1]))) < 6).length / doan.length;
      assert.ok(phu >= 0.6, `${ma}: chỉ phủ ${(phu * 100).toFixed(0)} % nét thật`);
    }
  }
});

test("đường phụ bất biến khi soi gương + xoay (tay phải nghiêng)", () => {
  const n = nepChuan(DIEM), p = nepPhu(DIEM);
  const { rgba, toi } = bienDoi(veTay({ nep: { ...n, ...p } }), { goc: -25, guong: true });
  const kq = trichXuatDuongChiRGBA(rgba, IW, IH, chuan01(DIEM.map(toi)));
  for (const ma of ["thai_duong", "thuy_tinh", "vong_co_tay"]) {
    assert.ok(kq[ma].do_ro >= NGUONG_HIEN, `${ma}: do_ro=${kq[ma].do_ro}`);
    const that = (ma === "vong_co_tay" ? [...p.vong_co_tay, ...p.vong_co_tay_2] : p[ma]).map(toi);
    assert.ok(soVoiThat(kq.polylines[ma], that).lech <= 5, ma);
  }
});

test("chỉ có đường chính + vân da: không bịa đường phụ", () => {
  for (const seed of [7, 11, 23]) {
    const kq = trichXuatDuongChiRGBA(veTay({ nep: nepChuan(DIEM), seed, soVanNho: 1200, sauVan: 0.1 }), IW, IH, chuan01(DIEM));
    for (const ma of PHU_MOI) {
      assert.equal(kq.polylines[ma].length, 0, `seed ${seed} / ${ma}: vẽ bừa (do_ro=${kq[ma].do_ro})`);
    }
    assert.equal(kq.mot_duong_ngang, undefined);
  }
});

test("một đường ngang chạy suốt (đường Tâm và Trí nhập một) → gợi ý mot_duong_ngang", () => {
  const { ra } = khung(DIEM);
  const n = nepChuan(DIEM);
  const mot = catmull([[-10, 30], [30, 33], [70, 36], [110, 38], [150, 40]]).map(([X, Y]) => ra(X, Y));
  const kq = trichXuatDuongChiRGBA(veTay({ nep: { sinh_dao: n.sinh_dao, tri_dao: mot } }), IW, IH, chuan01(DIEM));
  assert.equal(kq.polylines.tam_dao.length, 0);
  assert.ok(kq.polylines.tri_dao.length > 0);
  assert.equal(kq.mot_duong_ngang, true);
});
