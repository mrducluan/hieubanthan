// GET /api/luan-giai/phi?mo_dun=<tuvi|battu|thanso> — giao diện hỏi giá "Luận giải toàn bộ" và công tắc thu Sao (SAO-LG).
// GIA-99: giá theo báo cáo (mo_dun có giá riêng thì trả giá riêng).
// UX-TD: kèm `hoi_vien {gia_vnd, sao_thang}` khi Hội viên năm đang bán.
// SAO-V: công tắc chung HOẶC công tắc riêng của mảng đang xem (luan_giai.thu_sao.<mảng>). Không có mo_dun → công tắc chung.
import { NextResponse } from "next/server";
import { dangThuSao, giaLuanGiaiSao } from "@/lib/luan-giai-sao";
import { uuDaiCho } from "@/lib/uu-dai-may-chu";
import { hoiVienMo } from "@/lib/thanh-toan/dich-vu";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const moDun = new URL(req.url).searchParams.get("mo_dun");
  const [thu, gia, hv] = await Promise.all([dangThuSao(moDun), giaLuanGiaiSao(moDun), hoiVienMo()]);
  // UX-TD: `hoi_vien` chỉ có khi Hội viên năm ĐANG BÁN (cùng điều kiện trang /hoi-vien) và báo cáo đang thu Sao — nơi hiện
  // lời mời Hội viên đọc trường này, không tự đoán.
  const hoi_vien = thu && hv.mo && hv.gia_vnd > 0 ? { gia_vnd: hv.gia_vnd, sao_thang: hv.sao_thang } : undefined;
  // UD-1: đang có đợt ưu đãi → `gia` là giá đang áp dụng, `uu_dai` mang giá thường + hạn chót + suất còn lại.
  const uuDai = thu ? await uuDaiCho(gia) : null;
  return NextResponse.json({ thu, gia: uuDai ? uuDai.gia : gia, ...(uuDai ? { uu_dai: uuDai } : {}), ...(hoi_vien ? { hoi_vien } : {}) });
}
