// CD-C · tải thẻ khi mở (2026-11-30): bài luận Tử vi / Bát tự chỉ mang phần tóm của khối "Các cách đọc khác"; thẻ đầy đủ
// đi qua /api/<tuvi|battu>/luan-giai/cach-doc khi người đọc bấm mở khối. Quyền đọc = ĐÚNG luật của báo cáo (daMoBaoCaoHoi:
// công tắc thu Sao, chủ sở hữu, hội viên, đã mở hôm nay, chương miễn phí + chương được tặng) — không trừ Sao, không ghi DB.
// Chương chưa có quyền bị bỏ ở máy chủ, không xuống trình duyệt (SAO-2).
import { NextResponse } from "next/server";
import { z } from "zod";
import { LaSoVao } from "@/lib/la-so-vao";
import { daMoBaoCaoHoi } from "@/lib/luan-giai-sao";
import { themHocLuanGiai } from "@/lib/hoc-tuvi";
import { dauNguoiGoi, goiEngineDaKiem, laBanAnh, loiChung } from "@/lib/proxy";

const Input = z.object({ la_so: LaSoVao }).strict();

import { locChuongThe, type ChuongThe } from "@/lib/cach-doc-loc";

export async function taiTheCachDoc(req: Request, moDun: "tuvi" | "battu"): Promise<NextResponse> {
  const vao = Input.safeParse(await req.json().catch(() => null));
  if (!vao.success) return NextResponse.json({ error: loiChung("dau_vao", laBanAnh(req)) }, { status: 422 });
  const [quyen, hoc] = await Promise.all([
    daMoBaoCaoHoi(req, moDun, vao.data.la_so),
    themHocLuanGiai({ loai: "doi_song", tienTo: "ds." }).catch(() => ({})),
  ]);
  const dau = dauNguoiGoi(req);
  const duong = `/v1/${moDun}/luan-giai/cach-doc`;
  let kq = await goiEngineDaKiem({ ...vao.data, ...hoc }, duong, dau);
  if (!kq.ok && kq.res.status === 422 && Object.keys(hoc).length) kq = await goiEngineDaKiem(vao.data, duong, dau);
  if (!kq.ok) return kq.res;
  const ds = ((kq.body as { chuong?: ChuongThe[] }).chuong ?? []).filter((c) => c && typeof c.ma === "string");
  const loc = locChuongThe(ds, quyen);
  // RS-5: nói rõ chương nào bị bỏ vì CHƯA có quyền (vd đã qua 0 giờ — "đã mở hôm nay" hết hiệu lực) để trình duyệt không
  // hiện nút "Thử lại" vô ích (thử lại vẫn ra đúng kết quả này).
  const co = new Set(loc.map((c) => c.ma));
  return NextResponse.json({ chuong: loc, khoa: ds.filter((c) => !co.has(c.ma)).map((c) => c.ma) });
}
