// ANH-3 — tìm điểm mốc gương mặt TỰ ĐỘNG, ngay trên máy người dùng (WebAssembly, tệp tự phục vụ ở /mediapipe/<phiên bản>/).
// Ảnh không rời máy; chỉ ra toạ độ 0..1 các điểm mốc như khi người dùng tự chấm → web gửi engine (sau thoả thuận dm2) như cũ.
// Chỉ nạp khi người dùng đã chọn ảnh (import động — trang khác không tải gì thêm). Mọi phép đo tướng vẫn ở engine.
import cfg from "./bo-do-mat.json";
import { CA_KHUNG, coKhung, nenPhong, veGoc, vungQuanh, vungThu, type Vung } from "./tu-zoom";
import { trichXuatDacTrung3D, type BlendshapeItem, type Diem3D } from "./dac-trung-mat-3d";
import { timChanToc, tuLuoi, uocLuongChanToc, type Anh, type Diem } from "./diem-moc";

export type KetQuaTim =
  | { trang_thai: "xong"; diem: Record<string, Diem>; thieu: string[]; dac_trung_3d?: Record<string, number> }
  | { trang_thai: "khong_thay" | "nhieu_mat" | "loi" };

type BoDo = {
  detect: (anh: HTMLCanvasElement) => {
    faceLandmarks: Diem3D[][];
    faceBlendshapes?: { categories?: BlendshapeItem[] }[];
  };
};
const GOC = `/mediapipe/${cfg.phien_ban}`;
let napBo: Promise<BoDo> | null = null;

function boDo(): Promise<BoDo> {
  napBo ??= (async () => {
    const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
    const fs = await FilesetResolver.forVisionTasks(`${GOC}/wasm`);
    const baseOpts = {
      // CPU: một ảnh tĩnh ~0,1–0,5 giây, chạy đều trên mọi máy (WebGL trên điện thoại cũ hay lỗi)
      baseOptions: { modelAssetPath: `${GOC}/${cfg.mo_hinh}`, delegate: "CPU" as const },
      runningMode: "IMAGE" as const,
      numFaces: 2,
    };
    try {
      return (await FaceLandmarker.createFromOptions(fs, {
        ...baseOpts,
        outputFaceBlendshapes: true,
      })) as unknown as BoDo;
    } catch {
      // Mô hình cũ không có blendshapes → nạp lại không bật outputFaceBlendshapes
      return (await FaceLandmarker.createFromOptions(fs, baseOpts)) as unknown as BoDo;
    }
  })().catch((e) => { napBo = null; throw e; });
  return napBo;
}

const TOI_DA = 1280;

/** Một vùng của ảnh đang hiện (đã xoay đúng chiều theo EXIF) → khung vẽ ≤ 1280 px, cắt TỪ ẢNH GỐC, để đo và dò màu chân tóc. */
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

/** Tìm 19 điểm từ lưới + chân tóc (dò màu, có ước lượng dự phòng) + đặc trưng 3D/blendshapes/ROI pixel. */
export async function timDiemMoc(img: HTMLImageElement): Promise<KetQuaTim> {
  try {
    const c0 = veVung(img, CA_KHUNG);
    if (!c0) return { trang_thai: "loi" };
    const bo = await boDo();
    let c = c0, v: Vung = CA_KHUNG, res = bo.detect(c0);
    // ANH-ZOOM: cả khung không thấy mặt (chụp xa) → thử vài vùng cắt cố định.
    if (res.faceLandmarks.length === 0) {
      for (const vt of vungThu()) {
        const ct = veVung(img, vt);
        if (!ct) continue;
        const r = bo.detect(ct);
        if (r.faceLandmarks.length === 1) { c = ct; v = vt; res = r; break; }
      }
    }
    if (res.faceLandmarks.length === 0) return { trang_thai: "khong_thay" };
    if (res.faceLandmarks.length > 1) return { trang_thai: "nhieu_mat" };
    // ANH-ZOOM: cắt sát mặt từ ảnh gốc (chừa nhiều phía trên cho tóc) rồi tìm lại — điểm mốc + màu chân tóc dùng điểm ảnh thật.
    const vq = vungQuanh(res.faceLandmarks[0]!.map((p) => veGoc(p, v)), { tren: 0.55, duoi: 0.12, ngang: 0.22 });
    if (vq && nenPhong(vq, img.naturalWidth, img.naturalHeight, TOI_DA)) {
      const ct = veVung(img, vq);
      const r = ct ? bo.detect(ct) : null;
      if (ct && r && r.faceLandmarks.length === 1) { c = ct; v = vq; res = r; }
    }
    const luoi = res.faceLandmarks[0]!;
    const diem = tuLuoi(luoi, c.width, c.height);
    if (!diem) return { trang_thai: "khong_thay" };
    const g = c.getContext("2d", { willReadFrequently: true })!;
    const imgData: Anh = { data: g.getImageData(0, 0, c.width, c.height).data, width: c.width, height: c.height };
    const ct = timChanToc(luoi, imgData);
    const thieu: string[] = [];
    let chanTocUocLuong = false;
    if (ct) {
      diem.chan_toc = ct;
    } else {
      const est = uocLuongChanToc(luoi, c.width, c.height);
      if (est) {
        diem.chan_toc = est;
        chanTocUocLuong = true;
      } else {
        thieu.push("chan_toc");
      }
    }
    const blendshapes = res.faceBlendshapes?.[0]?.categories;
    const dac_trung_3d = trichXuatDacTrung3D(luoi, blendshapes, imgData, { chanTocUocLuong });
    if (v !== CA_KHUNG) for (const m of Object.keys(diem)) diem[m] = veGoc(diem[m]!, v);   // về toạ độ ảnh gốc
    return { trang_thai: "xong", diem, thieu, dac_trung_3d };
  } catch {
    return { trang_thai: "loi" };
  }
}
