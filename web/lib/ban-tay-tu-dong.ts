// CT-2 — tìm 21 điểm mốc BÀN TAY ngay trên máy người dùng (MediaPipe Hand Landmarker, WebAssembly, tệp tự phục vụ ở
// /mediapipe/<phiên bản>/ như bộ gương mặt ANH-3). Ảnh không rời máy; chỉ ra toạ độ 0..1 của 21 điểm (thứ tự MediaPipe Hand:
// 0 cổ tay, 1–4 ngón cái, 5–8 trỏ, 9–12 giữa, 13–16 áp út, 17–20 út) + worldLandmarks 3D + tín hiệu đường chỉ ROI tham khảo
// + tỉ lệ khung ảnh → web gửi engine `/v1/chi-tay/do-tay` hoặc `/v1/chi-tay/luan-giai-hai-tay` sau thoả thuận `ct3`.
// Chỉ nạp khi người dùng đã chọn ảnh (import động — trang khác không tải gì thêm).
import cfg from "./bo-do-mat.json";
import { trichXuatDuongChi, type KetQuaDuongChiCV } from "./duong-chi-tay-cv";
import { CA_KHUNG, coKhung, nenPhong, veGoc, vungQuanh, vungThu, type Vung } from "./tu-zoom";

export type DiemTay = [number, number];
export type DiemTay3D = [number, number, number];
export type KetQuaTimTay =
  | {
      trang_thai: "xong";
      diem: DiemTay[];
      diem_3d?: DiemTay3D[];
      ty_le: number;
      tay_mp: "Left" | "Right";
      duong_chi_goi_y?: KetQuaDuongChiCV | null;
      /** ANH-ZOOM: máy đã tự phóng vào vùng bàn tay trước khi đo (chỉ để hiện một dòng báo; không gửi đi). */
      da_phong?: boolean;
    }
  | { trang_thai: "khong_thay" | "nhieu_tay" | "ngoai_khung" | "loi" };

type BoDoTay = {
  detect: (anh: HTMLCanvasElement) => {
    landmarks: { x: number; y: number }[][];
    worldLandmarks?: { x: number; y: number; z: number }[][];
    handedness?: { categoryName: string }[][];
  };
};
const GOC = `/mediapipe/${cfg.phien_ban}`;
let napBo: Promise<BoDoTay> | null = null;

function boDo(): Promise<BoDoTay> {
  napBo ??= (async () => {
    const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
    const fs = await FilesetResolver.forVisionTasks(`${GOC}/wasm`);
    return (await HandLandmarker.createFromOptions(fs, {
      // CPU: một ảnh tĩnh chạy đều trên mọi máy (WebGL trên điện thoại cũ hay lỗi) — như bộ gương mặt
      baseOptions: { modelAssetPath: `${GOC}/${cfg.tay.mo_hinh}`, delegate: "CPU" },
      runningMode: "IMAGE", numHands: 2,
    })) as unknown as BoDoTay;
  })().catch((e) => { napBo = null; throw e; });
  return napBo;
}

const TOI_DA = 1280;

/** Một vùng của ảnh đang hiện (đã xoay đúng chiều theo EXIF như trên màn hình) → khung vẽ ≤ 1280 px, cắt TỪ ẢNH GỐC. */
function veVung(img: HTMLImageElement, v: Vung): HTMLCanvasElement | null {
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) return null;
  const k = coKhung(v, w, h, TOI_DA);
  const c = document.createElement("canvas");
  c.width = k.w; c.height = k.h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, k.sx, k.sy, k.sw, k.sh, 0, 0, k.w, k.h);
  return c;
}

/** Lệch ra ngoài khung một chút (mép ngón chạm mép ảnh) thì kẹp lại; ra ngoài nhiều = bàn tay không nằm trọn trong ảnh. */
const LE = 0.02;

type Luot = { c: HTMLCanvasElement; v: Vung; kq: ReturnType<BoDoTay["detect"]> };
const motTay = (kq: ReturnType<BoDoTay["detect"]>) => kq.landmarks.length === 1 && kq.landmarks[0]!.length === 21;
const trongVung = (ds: { x: number; y: number }[]) => !ds.some((p) => p.x < -LE || p.x > 1 + LE || p.y < -LE || p.y > 1 + LE);

export async function timBanTay(img: HTMLImageElement): Promise<KetQuaTimTay> {
  try {
    const c0 = veVung(img, CA_KHUNG);
    if (!c0) return { trang_thai: "loi" };
    const bo = await boDo();
    let luot: Luot = { c: c0, v: CA_KHUNG, kq: bo.detect(c0) };
    let daPhong = false;
    // ANH-ZOOM: cả khung không thấy bàn tay (chụp xa — bàn tay quá nhỏ so với khung) → thử vài vùng cắt cố định.
    if (luot.kq.landmarks.length === 0) {
      for (const v of vungThu()) {
        const c = veVung(img, v);
        if (!c) continue;
        const kq = bo.detect(c);
        if (motTay(kq) && trongVung(kq.landmarks[0]!)) { luot = { c, v, kq }; daPhong = true; break; }
      }
    }
    if (luot.kq.landmarks.length === 0) return { trang_thai: "khong_thay" };
    if (luot.kq.landmarks.length > 1) return { trang_thai: "nhieu_tay" };
    if (luot.kq.landmarks[0]!.length !== 21) return { trang_thai: "khong_thay" };
    // ANH-ZOOM: cắt sát bàn tay từ ảnh gốc rồi tìm lại — điểm mốc chắc hơn, nếp tay giữ được điểm ảnh thật.
    const goc0 = luot.kq.landmarks[0]!.map((p) => veGoc(p, luot.v));
    const vq = vungQuanh(goc0, { tren: 0.2, duoi: 0.2, ngang: 0.2 });
    if (vq && nenPhong(vq, img.naturalWidth, img.naturalHeight, TOI_DA)) {
      const c = veVung(img, vq);
      const kq = c ? bo.detect(c) : null;
      if (c && kq && motTay(kq) && trongVung(kq.landmarks[0]!)) { luot = { c, v: vq, kq }; daPhong = true; }
    }
    const { c, v, kq } = luot;
    const ds = kq.landmarks[0]!;
    const goc = ds.map((p) => veGoc(p, v));
    if (!trongVung(goc)) return { trang_thai: "ngoai_khung" };
    const kep = (x: number) => Number(Math.min(1, Math.max(0, x)).toFixed(4));
    const diem = goc.map((p) => [kep(p.x), kep(p.y)] as DiemTay);

    const wds = kq.worldLandmarks?.[0];
    const diem_3d =
      wds && wds.length === 21
        ? wds.map((p) => [Number(p.x.toFixed(5)), Number(p.y.toFixed(5)), Number(p.z.toFixed(5))] as DiemTay3D)
        : undefined;

    let duong_chi_goi_y: KetQuaDuongChiCV | null = null;
    try {
      // đường chỉ dò trên chính khung vừa tìm điểm (vùng cắt), nét vẽ đổi về toạ độ ảnh gốc
      const trong = ds.map((p) => [Math.min(1, Math.max(0, p.x)), Math.min(1, Math.max(0, p.y))] as DiemTay);
      const d = trichXuatDuongChi(c, trong);
      const ve = (n: [number, number][]) => n.map(([x, y]) => { const q = veGoc({ x, y }, v); return [q.x, q.y] as [number, number]; });
      duong_chi_goi_y = d && v !== CA_KHUNG
        ? { ...d, polylines: Object.fromEntries(Object.entries(d.polylines).map(([m, n]) => [m, ve(n as [number, number][])])) as KetQuaDuongChiCV["polylines"],
            ...(d.nhanh ? { nhanh: d.nhanh.map((x) => ({ ...x, line: ve(x.line) })) } : {}) }
        : d;
    } catch {
      duong_chi_goi_y = null;
    }

    const ten = kq.handedness?.[0]?.[0]?.categoryName;
    return {
      trang_thai: "xong",
      diem,
      ...(diem_3d ? { diem_3d } : {}),
      ty_le: Number((img.naturalWidth / img.naturalHeight).toFixed(4)),
      tay_mp: ten === "Left" ? "Left" : "Right",
      duong_chi_goi_y,
      da_phong: daPhong,
    };
  } catch {
    return { trang_thai: "loi" };
  }
}
