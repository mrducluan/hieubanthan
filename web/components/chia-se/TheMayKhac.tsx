"use client";
// CS-BAN2 — thẻ vẽ tại máy của Phong thuỷ, Nhân tướng và "90 ngày tới" (ba bản Hàn / Hoa). Như TheMayMon: chỉ XẾP dữ kiện trang đã hiện.
// Luật riêng tư: Phong thuỷ không mang mệnh quái / hướng hợp (suy ngược ra năm sinh), không số độ, không năm xây; Nhân tướng không mang
// tuổi, vị trí lưu niên, số đo ảnh; 90 ngày tới chỉ mang ngày và mức.
import { NutTheMay } from "@/components/chia-se/NutTheMay";
import { D } from "@/components/khung/cau";
import type { MucThe, TheMay } from "@/lib/the-may";
import { mocThang, viTri90, type KetQua90 } from "@/lib/chin-muoi-ngay";

const tenThe = (ten: string) => (ten ? D("{0}'s card", ten) : undefined);
const HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
const LUOI = ["Tây Bắc", "Bắc", "Đông Bắc", "Tây", "Trung cung", "Đông", "Tây Nam", "Nam", "Đông Nam"];
const BAC: Record<MucThe, number> = { can_chu_dong: 0, can_bang: 1, thuan: 2 };

export function TheMayNha({ huongNha, tenHuong, phong, className }: { /** Mã hướng nhà quay ra. */ huongNha: string; tenHuong: (ma: string) => string; phong: { ten: string; cung: string; muc: MucThe }[]; className?: string }) {
  const nhan = D("Feng shui"), td = D("My home faces {0}", tenHuong(huongNha)), moi = D("Scan to check your own home — free"), cua = D("Front"), giua = D("Centre");
  const tot = phong.filter((p) => p.muc === "thuan").length, y = phong.filter((p) => p.muc === "can_chu_dong").length;
  const dong = [tot ? D("Rooms in a good spot: {0}", tot) : "", y ? D("Rooms worth a small change: {0}", y) : ""].filter(Boolean);
  const hinh: TheMay["hinh"] = phong.length ? { kieu: "o9", nhanCua: cua, o: LUOI.map((h) => {
    const ds = phong.filter((p) => p.cung === h);
    return { ten: h === "Trung cung" ? giua : tenHuong(h), phong: ds.map((p) => p.ten), muc: ds.map((p) => p.muc).sort((a, b) => BAC[a] - BAC[b])[0] ?? null, cua: h === huongNha };
  }) } : { kieu: "la_ban", nhan: HUONG.map(tenHuong), chi: HUONG.indexOf(huongNha) };
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, dong, hinh, moi, url });
  return <NutTheMay mon="phong_thuy" className={className} nhanNut={D("Share my home plan")} phuNut={D("No address, no birth year")} tieuDe={D("My home card to share")} tenTep="feng-shui.png" the={the}
    loiNhan={[
      { ma: "may.nha.so_do", chu: D("I checked my home room by room — which spots are good and what to move. Try yours:") },
      { ma: "may.nha.chuyen", chu: D("Looking for a new place, or about to move furniture? Check the layout first:") },
    ]} />;
}

export function TheMayTuong({ tenHinh, cot, className }: { /** Tên hình gương mặt engine trả. */ tenHinh: string; cot: { ten: string; so: number; chinh: boolean }[]; className?: string }) {
  const nhan = D("Face reading"), td = D("My face shape in old Chinese face reading"), moi = D("Scan to read your own face — free"), ghi = D("Numbers count the features I noticed for each shape");
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, dong: cot.some((x) => x.so > 0) ? [ghi] : [], hinh: { kieu: "cot", ten: tenHinh, ds: cot }, moi, url });
  return <NutTheMay mon="nhan_tuong" className={className} nhanNut={D("Share my face shape")} phuNut={D("No photo, no age on the card")} tieuDe={D("My face shape card to share")} tenTep="face-reading.png" the={the}
    loiNhan={[
      { ma: "may.nt.hinh", chu: D("Old face-reading books sort faces into five shapes. Mine is {0}. Which one are you?", tenHinh) },
      { ma: "may.nt.guong", chu: D("Grab a mirror and answer a few questions about your own face. It is fun to do together:") },
    ]} />;
}

export function TheMay90({ kq, khoang, thang, className }: { kq: KetQua90; khoang: (tu: string, den: string) => string; thang: (ngay: string) => string; className?: string }) {
  const nhan = D("Year ahead"), td = D("My next 90 days"), moi = D("Scan to see your next 90 days — free");
  const hinh: TheMay["hinh"] = { kieu: "truc", moc: mocThang(kq).map((m) => ({ nhan: thang(m.ngay), trai: m.trai })),
    hang: kq.hang.map((h) => ({ ten: h.ten, doan: h.doan.map((d) => ({ ...viTri90(d.tu, d.den, kq), muc: d.muc, nhan: d.nhan_muc })) })) };
  const dong = kq.dang_de_y.slice(0, 2).map((q) => `${khoang(q.tu, q.den)} · ${q.tieu_de}`);
  const the = (url: string, ten: string): TheMay => ({ nhan, ten: tenThe(ten), tieuDe: td, dong, hinh, moi, url });
  return <NutTheMay mon="van_nam" className={className} nho nhanNut={D("Share my next 90 days")} tieuDe={D("My 90-day card to share")} tenTep="next-90-days.png" the={the}
    loiNhan={[
      { ma: "may.vn.nhip", chu: D("I put my next three months on one line: when to push, when to slow down. See yours:") },
      { ma: "may.vn.viec", chu: D("Got something big coming up? Check which weeks look smoother for you:") },
    ]} />;
}
