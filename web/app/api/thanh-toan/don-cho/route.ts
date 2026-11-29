// NAP-QR — đơn nạp Sao đang chờ của CHÍNH người mua (RLS).
//   GET  → đơn "chờ" còn hạn gần nhất (loai = sao) kèm thông tin chuyển khoản để hộp nạp hiện lại đúng mã QR cũ,
//          thay vì tạo đơn mới (tránh lỗi "quá nhiều đơn" và tránh khách chuyển hai lần).
//   POST {huy: ma_don} → huỷ đơn đang chờ của mình (huy_don_nap, migration 0012) để chọn gói khác.
import { NextResponse } from "next/server";
import { z } from "zod";
import { congDangBat, khachNguoiMua } from "@/lib/thanh-toan/cong";
import { thongTinChuyenKhoan } from "@/lib/thanh-toan/chuyen-khoan";

const KHONG_CACHE = { "cache-control": "no-store" };

export async function GET(req: Request) {
  const cong = congDangBat();
  if (!cong) return NextResponse.json({ don: null }, { headers: KHONG_CACHE });
  const nm = await khachNguoiMua(req);
  if (!nm) return NextResponse.json({ error: "Hãy đăng nhập.", can: "dang_nhap" }, { status: 401 });
  const { data } = await nm.sb.from("don_nap").select("ma_don,goi,so_tien,sao,cong,trang_thai,het_han,loai,tao_luc")
    .eq("trang_thai", "cho").eq("cong", cong).gt("het_han", new Date(Date.now() + 60_000).toISOString())
    .order("tao_luc", { ascending: false }).limit(5);
  const d = (data ?? []).find((x) => (x.loai ?? "sao") === "sao");
  if (!d) return NextResponse.json({ don: null }, { headers: KHONG_CACHE });
  const { data: g } = await nm.sb.from("goi_sao").select("ten").eq("ma", d.goi).maybeSingle();
  const ck = thongTinChuyenKhoan({ ma_don: d.ma_don, so_tien: d.so_tien, sao: d.sao, ten_goi: g?.ten ?? d.goi,
    het_han: d.het_han, loai: "sao" }, cong);
  return NextResponse.json({ don: ck }, { headers: KHONG_CACHE });
}

const Huy = z.object({ huy: z.number().int().positive().max(999_999_999_999) });

export async function POST(req: Request) {
  const nm = await khachNguoiMua(req);
  if (!nm) return NextResponse.json({ error: "Hãy đăng nhập.", can: "dang_nhap" }, { status: 401 });
  const v = Huy.safeParse(await req.json().catch(() => null));
  if (!v.success) return NextResponse.json({ error: "Đầu vào không hợp lệ" }, { status: 422 });
  const { error } = await nm.sb.rpc("huy_don_nap", { p_ma_don: v.data.huy });
  if (error) return NextResponse.json({ error: "Chưa huỷ được đơn." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
