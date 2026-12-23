// Ý 3 (2026-12-23) — phiếu "Đúng với mình" làm TRỌNG TÀI cho việc sửa lời: xếp lời nào viết lại trước, và so tỉ lệ đúng trước ↔ sau
// một lần sửa. Hàm thuần, không import gì (chạy được bằng node --test). Chỉ mã + số phiếu gộp; máy không tự sửa KB.
//
// Vì sao không xếp theo tỉ lệ thô: 1/5 phiếu đúng (20%) chưa nói lên gì, 45/150 (30%) thì chắc. Xếp theo CẬN TRÊN khoảng tin cậy
// Wilson 95%: cận trên thấp = "dù tính rộng tay thì lời này vẫn ít người thấy đúng".

export interface PhieuMa { loai: string; mau: string; dung: number; chua_dung: number }

const Z = 1.96;

/** Khoảng tin cậy Wilson 95% của tỉ lệ đúng → [cận dưới, cận trên]; chưa có phiếu → [0, 1]. */
export function wilson(dung: number, tong: number): [number, number] {
  if (tong <= 0) return [0, 1];
  const p = dung / tong, z2 = Z * Z, m = 1 + z2 / tong;
  const giua = (p + z2 / (2 * tong)) / m;
  const nua = (Z * Math.sqrt((p * (1 - p)) / tong + z2 / (4 * tong * tong))) / m;
  return [Math.max(0, giua - nua), Math.min(1, giua + nua)];
}

export type MucChac = "chac" | "nghi";
export interface DongVietLai extends PhieuMa { tong: number; ti_le: number; tren: number; muc: MucChac }

/** Lời nên viết lại trước: đủ `toiThieu` phiếu và dưới một nửa thấy đúng. "chac" = cả cận trên cũng dưới một nửa. */
export function xepVietLai(ds: PhieuMa[], toiThieu = 10): DongVietLai[] {
  return ds
    .map((d) => {
      const tong = d.dung + d.chua_dung, tren = wilson(d.dung, tong)[1];
      return { ...d, tong, ti_le: tong ? d.dung / tong : 0, tren, muc: (tren < 0.5 ? "chac" : "nghi") as MucChac };
    })
    .filter((d) => d.tong >= toiThieu && d.ti_le < 0.5)
    .sort((a, b) => a.tren - b.tren || b.tong - a.tong || a.mau.localeCompare(b.mau));
}

/** Nhóm của mã: `ds.bt.suc_khoe.x.y` → `ds.bt.suc_khoe`; `ds.tinh_cam.hoi.ben.z` → `ds.tinh_cam`; loại khác → `loại`. */
export function nhomCuaMa(loai: string, mau: string): string {
  if (!mau.startsWith("ds.")) return loai;
  const p = mau.split(".");
  const sau = ["bt", "phongthuy", "kinhdich", "nhantuong", "tarot", "chan_dung", "tgt", "bdcs", "thanso", "giao_thoa", "tam_tai", "chiem_tinh", "hn"].includes(p[1] ?? "");
  return p.slice(0, sau ? 3 : 2).join(".");
}

/** Lúc còn ít phiếu, từng mã không đủ mẫu: gộp theo nhóm (mảng + chương) để vẫn thấy chương nào yếu. */
export function gopNhom(ds: PhieuMa[]): PhieuMa[] {
  const g = new Map<string, PhieuMa>();
  for (const d of ds) {
    const k = nhomCuaMa(d.loai, d.mau), o = g.get(k) ?? { loai: "nhom", mau: k, dung: 0, chua_dung: 0 };
    o.dung += d.dung; o.chua_dung += d.chua_dung;
    g.set(k, o);
  }
  return [...g.values()];
}

export interface Moc { phien_ban: 1; ngay: string; phieu: PhieuMa[] }

export const taoMoc = (ds: PhieuMa[], ngay: string): Moc => ({
  phien_ban: 1, ngay, phieu: ds.map(({ loai, mau, dung, chua_dung }) => ({ loai, mau, dung, chua_dung })),
});

/** Đọc tệp mốc người duyệt đưa lại; sai khuôn → null (không đoán). */
export function docMoc(s: string): Moc | null {
  try {
    const m = JSON.parse(s) as Moc;
    const so = (x: unknown) => Number.isInteger(x) && (x as number) >= 0;
    if (m?.phien_ban !== 1 || !/^\d{4}-\d\d-\d\d$/.test(m.ngay) || !Array.isArray(m.phieu)) return null;
    return m.phieu.every((d) => typeof d?.loai === "string" && typeof d?.mau === "string" && so(d.dung) && so(d.chua_dung)) ? m : null;
  } catch { return null; }
}

export type KetLuan = "tot_hon" | "kem_hon" | "chua_ro" | "thieu_phieu";
export interface DongSoSanh { loai: string; mau: string; n_truoc: number; ti_le_truoc: number; n_sau: number; ti_le_sau: number; z: number | null; ket_luan: KetLuan }

/** So tỉ lệ đúng TRƯỚC mốc ↔ phiếu MỚI thêm từ mốc tới nay (số cộng dồn trừ đi số ở mốc). Người đổi ý hoặc phiếu hết hạn có thể
 *  làm số giảm → phần âm tính là 0. Kiểm định hai tỉ lệ hai phía, mỗi bên cần `toiThieu` phiếu. */
export function soTruocSau(moc: Moc, nay: PhieuMa[], toiThieu = 30): DongSoSanh[] {
  const cu = new Map(moc.phieu.map((d) => [`${d.loai}|${d.mau}`, d]));
  const thu: Record<KetLuan, number> = { kem_hon: 0, tot_hon: 1, chua_ro: 2, thieu_phieu: 3 };
  return nay
    .flatMap((d): DongSoSanh[] => {
      const c = cu.get(`${d.loai}|${d.mau}`);
      if (!c) return [];
      const n1 = c.dung + c.chua_dung, d2 = Math.max(0, d.dung - c.dung), s2 = Math.max(0, d.chua_dung - c.chua_dung), n2 = d2 + s2;
      if (!n1 || !n2) return [];
      const p1 = c.dung / n1, p2 = d2 / n2, p = (c.dung + d2) / (n1 + n2), se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
      const du = n1 >= toiThieu && n2 >= toiThieu, z = du ? (se ? (p2 - p1) / se : 0) : null;
      const ket_luan: KetLuan = z == null ? "thieu_phieu" : z >= Z ? "tot_hon" : z <= -Z ? "kem_hon" : "chua_ro";
      return [{ loai: d.loai, mau: d.mau, n_truoc: n1, ti_le_truoc: p1, n_sau: n2, ti_le_sau: p2, z, ket_luan }];
    })
    .sort((a, b) => thu[a.ket_luan] - thu[b.ket_luan] || Math.abs(b.z ?? 0) - Math.abs(a.z ?? 0) || b.n_sau - a.n_sau);
}
