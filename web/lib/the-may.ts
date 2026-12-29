// CS-BAN — thẻ kết quả VẼ TẠI MÁY người dùng (canvas 1080 × 1350, hợp Story và khung chat). Ba bản Hàn / Hoa không có phông chữ
// của mình ở máy chủ (ảnh /og vẽ bằng phông Latin), còn máy người đọc thì luôn có — nên ảnh vẽ ngay trong trình duyệt:
// không gửi gì lên máy chủ, không ký mã, không lưu. Thẻ CHỈ mang dữ kiện trang đã hiện (lá đã rút, sáu hào, con số, tên cung…)
// — không ngày sinh, không can chi năm sinh, không câu người dùng gõ. Tệp này không có chữ của ngôn ngữ nào: mọi chữ do nơi gọi đưa vào.
import { maHoaQr, veQrCanvas } from "@/lib/qr";

export const RONG_THE = 1080, CAO_THE = 1350;

export type HinhThe =
  /** Lá Tarot đã rút (tối đa 10): tranh tự lưu của site, lá ngược xoay 180°. */
  | { kieu: "la"; ds: { src: string; nguoc?: boolean; ten: string }[] }
  /** Sáu hào từ DƯỚI lên: 7 / 9 = hào dương, 6 / 8 = hào âm; 6 và 9 là hào động. */
  | { kieu: "que"; hao: number[]; ten?: string }
  /** Một con số lớn trong vòng. */
  | { kieu: "so"; so: string; nho?: string }
  /** 1–3 cột chữ lớn kèm chú thích (cung Mặt Trời · Mặt Trăng · Mọc; nhật chủ…). */
  | { kieu: "chu"; ds: { lon: string; nho: string }[] };

export interface TheMay {
  /** Dòng nhỏ trên cùng: tên môn / trải bài. */ nhan: string;
  /** Tên người (tuỳ chọn, người dùng tự gõ). */ ten?: string;
  /** Câu chính của thẻ. */ tieuDe: string;
  /** ≤ 3 dòng phụ. */ dong?: string[];
  hinh: HinhThe;
  /** Lời mời cạnh mã QR. */ moi: string;
  /** Link mã QR trỏ tới. */ url: string;
}

const MAU = { nen1: "#1c1740", nen2: "#0b0a1a", vang: "#E9C46A", vangNhat: "#F3DC9B", chu: "#F4F1FA", mo: "#B9B3D6", lam: "#3F7FE0", ho: "#E0A050" };

/** Ngắt dòng theo bề rộng: có dấu cách thì ngắt theo từ (tiếng Hàn, Anh), không có thì theo chữ (tiếng Hoa). Tối đa `toiDa` dòng, dòng cuối thêm "…". */
export function ngatDong(do_: (s: string) => number, chu: string, rong: number, toiDa: number): string[] {
  const s = chu.replace(/\s+/g, " ").trim();
  if (!s) return [];
  const manh = s.includes(" ") ? s.split(" ").flatMap((w, i) => (i ? [" ", w] : [w])) : [...s];
  const ra: string[] = [];
  let dong = "";
  const day = (d: string) => { if (d.trim()) ra.push(d.trim()); };
  for (const m of manh) {
    if (do_(dong + m) <= rong) { dong += m; continue; }
    if (dong.trim()) { day(dong); dong = ""; }
    if (m === " ") continue;
    if (do_(m) <= rong) { dong = m; continue; }
    for (const k of [...m]) {      // một "từ" dài hơn cả dòng → cắt theo chữ
      if (do_(dong + k) > rong && dong) { day(dong); dong = ""; }
      dong += k;
    }
  }
  day(dong);
  if (ra.length <= toiDa) return ra;
  const cat = ra.slice(0, toiDa);
  let cuoi = cat[toiDa - 1]!;
  while (cuoi && do_(cuoi + "…") > rong) cuoi = [...cuoi].slice(0, -1).join("");
  cat[toiDa - 1] = cuoi.trimEnd() + "…";
  return cat;
}

function taiAnh(src: string): Promise<HTMLImageElement | null> {
  return new Promise((xong) => {
    const a = new Image();
    a.decoding = "async";
    a.onload = () => xong(a);
    a.onerror = () => xong(null);
    a.src = src;
  });
}

/** Số giả ngẫu nhiên tất định (sao nền không nhảy giữa hai lần vẽ). */
function taoRng(hat: number) { let x = hat >>> 0 || 1; return () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); }

function bo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function veHinh(ctx: CanvasRenderingContext2D, h: HinhThe, phong: string, y0: number, cao: number) {
  const W = RONG_THE, cx = W / 2;
  if (h.kieu === "la") {
    const ds = h.ds.slice(0, 10), n = ds.length;
    const hang = n <= 3 ? 1 : 2, moiHang = Math.ceil(n / hang);
    const kheNgang = 28, caoO = (cao - (hang - 1) * 60) / hang - 50;
    const rongLa = Math.min((W - 140 - (moiHang - 1) * kheNgang) / moiHang, (caoO * 300) / 520, 300), caoLa = (rongLa * 520) / 300;
    const anh = await Promise.all(ds.map((l) => taiAnh(l.src)));
    ds.forEach((l, i) => {
      const hg = Math.floor(i / moiHang), cot = i % moiHang, soCot = hg === hang - 1 ? n - moiHang * (hang - 1) : moiHang;
      const tong = soCot * rongLa + (soCot - 1) * kheNgang, x = cx - tong / 2 + cot * (rongLa + kheNgang);
      const y = y0 + (cao - hang * (caoLa + 50) - (hang - 1) * 10) / 2 + hg * (caoLa + 60);
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
      bo(ctx, x, y, rongLa, caoLa, 14); ctx.fillStyle = "#f3ead7"; ctx.fill();
      ctx.restore();
      ctx.save();
      bo(ctx, x, y, rongLa, caoLa, 14); ctx.clip();
      const a = anh[i];
      if (a) {
        if (l.nguoc) { ctx.translate(x + rongLa / 2, y + caoLa / 2); ctx.rotate(Math.PI); ctx.drawImage(a, -rongLa / 2, -caoLa / 2, rongLa, caoLa); }
        else ctx.drawImage(a, x, y, rongLa, caoLa);
      }
      ctx.restore();
      ctx.strokeStyle = MAU.vang; ctx.lineWidth = 3; bo(ctx, x, y, rongLa, caoLa, 14); ctx.stroke();
      ctx.fillStyle = MAU.mo; ctx.textAlign = "center"; ctx.textBaseline = "top";
      const co = n <= 3 ? 30 : n <= 6 ? 26 : 20;
      ctx.font = `500 ${co}px ${phong}`;
      const ten = ngatDong((s) => ctx.measureText(s).width, l.ten, rongLa + kheNgang - 6, 1)[0] ?? "";
      ctx.fillText(ten, x + rongLa / 2, y + caoLa + 12);
    });
    return;
  }
  if (h.kieu === "que") {
    const rong = 420, day = 34, khe = 30, tong = 6 * day + 5 * khe, yDau = y0 + (cao - tong) / 2 - (h.ten ? 30 : 0);
    h.hao.slice(0, 6).forEach((v, i) => {
      const y = yDau + (5 - i) * (day + khe), duong = v === 7 || v === 9, dong = v === 6 || v === 9;
      ctx.fillStyle = dong ? MAU.vang : MAU.chu;
      if (duong) { bo(ctx, cx - rong / 2, y, rong, day, 8); ctx.fill(); }
      else { const nua = (rong - 70) / 2; bo(ctx, cx - rong / 2, y, nua, day, 8); ctx.fill(); bo(ctx, cx + 35, y, nua, day, 8); ctx.fill(); }
      if (dong) { ctx.beginPath(); ctx.arc(cx + rong / 2 + 44, y + day / 2, 9, 0, Math.PI * 2); ctx.fill(); }
    });
    if (h.ten) { ctx.fillStyle = MAU.vangNhat; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.font = `600 54px ${phong}`; ctx.fillText(h.ten, cx, yDau + tong + 34); }
    return;
  }
  if (h.kieu === "so") {
    const r = Math.min(cao / 2 - 20, 210), cy = y0 + cao / 2;
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.5);
    g.addColorStop(0, "rgba(233,196,106,.28)"); g.addColorStop(1, "rgba(233,196,106,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = MAU.vang; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 9; i++) {      // chín vạch của logo
      const a = (i / 9) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = MAU.lam; ctx.lineWidth = 6; ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18)); ctx.lineTo(cx + Math.cos(a) * (r + 42), cy + Math.sin(a) * (r + 42)); ctx.stroke();
    }
    ctx.fillStyle = MAU.vang; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `700 ${h.so.length > 2 ? 170 : 240}px ${phong}`; ctx.fillText(h.so, cx, cy + 8);
    if (h.nho) { ctx.fillStyle = MAU.mo; ctx.textBaseline = "top"; ctx.font = `500 30px ${phong}`; ctx.fillText(h.nho, cx, cy + r + 58); }
    return;
  }
  const ds = h.ds.slice(0, 3), n = ds.length, rongO = Math.min((W - 160 - (n - 1) * 36) / n, n === 1 ? 560 : 400), caoO = Math.min(cao - 40, n === 1 ? 480 : 440);
  const tong = n * rongO + (n - 1) * 36, y = y0 + (cao - caoO) / 2;
  ds.forEach((o, i) => {
    const x = cx - tong / 2 + i * (rongO + 36);
    ctx.fillStyle = "rgba(255,255,255,.05)"; bo(ctx, x, y, rongO, caoO, 26); ctx.fill();
    ctx.strokeStyle = "rgba(233,196,106,.55)"; ctx.lineWidth = 2.5; bo(ctx, x, y, rongO, caoO, 26); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = MAU.vang;
    let co = ([...o.lon].length <= 2 ? 150 : [...o.lon].length <= 4 ? 96 : 64) * (n === 1 ? 1.3 : 1);
    ctx.font = `700 ${co}px ${phong}`;
    while (co > 34 && ctx.measureText(o.lon).width > rongO - 36) { co -= 4; ctx.font = `700 ${co}px ${phong}`; }
    ctx.fillText(o.lon, x + rongO / 2, y + caoO / 2 - 26);
    ctx.fillStyle = MAU.mo; ctx.font = `500 32px ${phong}`;
    ngatDong((s) => ctx.measureText(s).width, o.nho, rongO - 30, 2).forEach((d, k) => ctx.fillText(d, x + rongO / 2, y + caoO - 84 + k * 40));
  });
}

/** Vẽ thẻ lên canvas (đã đặt cỡ RONG_THE × CAO_THE). `phong` = họ phông của trang (đã có đủ chữ của ngôn ngữ đang mở). */
export async function veTheMay(canvas: HTMLCanvasElement, the: TheMay, phong: string): Promise<void> {
  const W = RONG_THE, H = CAO_THE;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const nen = ctx.createRadialGradient(W * 0.5, H * 0.36, 60, W * 0.5, H * 0.36, H * 0.8);
  nen.addColorStop(0, MAU.nen1); nen.addColorStop(1, MAU.nen2);
  ctx.fillStyle = nen; ctx.fillRect(0, 0, W, H);
  const rng = taoRng(the.tieuDe.length * 131 + the.nhan.length * 17 + 7);
  for (let i = 0; i < 90; i++) {
    const x = rng() * W, y = rng() * H * 0.86, r = rng() * 1.9 + 0.4;
    ctx.fillStyle = `rgba(255,255,255,${(0.15 + rng() * 0.5).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(233,196,106,.35)"; ctx.lineWidth = 2; bo(ctx, 28, 28, W - 56, H - 56, 34); ctx.stroke();

  const le = 84, rong = W - le * 2, do_ = (s: string) => ctx.measureText(s).width;
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  ctx.fillStyle = MAU.vang; ctx.font = `600 30px ${phong}`;
  ctx.fillText(ngatDong(do_, the.nhan, rong, 1)[0] ?? "", W / 2, 78);
  let y = 126;
  if (the.ten?.trim()) { ctx.fillStyle = MAU.mo; ctx.font = `500 30px ${phong}`; ctx.fillText(ngatDong(do_, the.ten.trim(), rong, 1)[0] ?? "", W / 2, y); y += 44; }

  // Phần chữ dưới hình: đo trước để hình nhận phần còn lại
  ctx.font = `700 58px ${phong}`;
  const td = ngatDong(do_, the.tieuDe, rong, 3);
  ctx.font = `500 32px ${phong}`;
  const dong = (the.dong ?? []).flatMap((d) => ngatDong(do_, d, rong, 2)).slice(0, 4);
  const caoChu = td.length * 72 + (dong.length ? 18 + dong.length * 46 : 0);
  const yChan = H - 250, yChu = yChan - 36 - caoChu;
  await veHinh(ctx, the.hinh, phong, y + 14, yChu - y - 40);

  ctx.textAlign = "center"; ctx.textBaseline = "top";
  ctx.fillStyle = MAU.chu; ctx.font = `700 58px ${phong}`;
  td.forEach((d, i) => ctx.fillText(d, W / 2, yChu + i * 72));
  ctx.fillStyle = MAU.mo; ctx.font = `500 32px ${phong}`;
  dong.forEach((d, i) => ctx.fillText(d, W / 2, yChu + td.length * 72 + 18 + i * 46));

  // Dải chân: mã QR (nền sáng) + lời mời + tên miền
  ctx.strokeStyle = "rgba(233,196,106,.3)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(le, yChan); ctx.lineTo(W - le, yChan); ctx.stroke();
  const canh = 150, xq = le, yq = yChan + 34;
  ctx.fillStyle = "#fff"; bo(ctx, xq - 10, yq - 10, canh + 20, canh + 20, 14); ctx.fill();
  try { veQrCanvas(ctx, maHoaQr(the.url), xq, yq, canh, "#14112b"); } catch { /* link quá dài cho mã QR: thẻ vẫn có tên miền */ }
  ctx.textAlign = "left"; ctx.textBaseline = "top";
  ctx.fillStyle = MAU.chu; ctx.font = `600 34px ${phong}`;
  const xt = xq + canh + 40, rt = W - le - xt;
  const moi = ngatDong(do_, the.moi, rt, 2);
  moi.forEach((d, i) => ctx.fillText(d, xt, yq + 4 + i * 46));
  ctx.fillStyle = MAU.vang; ctx.font = `600 30px ${phong}`;
  ctx.fillText("hieuban.com", xt, yq + canh - 34);
}

/** Canvas → tệp PNG (để gửi qua hộp chia sẻ của máy hoặc tải về). */
export function tepTuCanvas(canvas: HTMLCanvasElement, ten: string): Promise<File | null> {
  return new Promise((xong) => {
    try { canvas.toBlob((b) => xong(b ? new File([b], ten, { type: "image/png" }) : null), "image/png"); } catch { xong(null); }
  });
}
