// /api/luan-giai/luu — LG-ĐS: bài luận người dùng CHỦ ĐỘNG lưu (migration 0017, bảng luan_giai_luu).
//   POST {mo_dun, tieu_de, noi_dung} → {id}   ·   GET → {ds: [{id, mo_dun, tieu_de, tao_luc}]}
// EN-ALL GĐ 9 (§3.3): ghi `noi_dung.ngon_ngu` trong JSON (không đổi schema bảng) khi yêu cầu mang `x-ngon-ngu` hoặc đã có.
import { NextResponse } from "next/server";
import { z } from "zod";
import { coTaiKhoan, phienNguoiDung } from "@/lib/cua-sao";
import { khacNguon } from "@/lib/hoc-tuvi";
import { LA_MA_EN } from "@/lib/ngon-ngu";

const TRAN_BAI = 256 * 1024;

const Input = z.object({
  mo_dun: z.string().regex(/^[a-z0-9_]{2,20}$/),
  tieu_de: z.string().trim().min(1).max(200),
  noi_dung: z.record(z.string(), z.unknown()),
}).strict();

const CHUA_BAT = { ok: false, ly_do: "chua_bat" } as const;

function ngonNguReq(req: Request, noiDung?: Record<string, unknown>): "vi" | "en" | null {
  const hdr = (req.headers.get("x-ngon-ngu") ?? "").toLowerCase();
  if (LA_MA_EN.test(hdr)) return "en";
  if (hdr === "vi") return "vi";
  const trong = typeof noiDung?.ngon_ngu === "string" ? noiDung.ngon_ngu.toLowerCase() : "";
  if (LA_MA_EN.test(trong)) return "en";
  if (trong === "vi") return "vi";
  return null;
}

export async function POST(req: Request) {
  const en = LA_MA_EN.test((req.headers.get("x-ngon-ngu") ?? "").toLowerCase());
  if (khacNguon(req)) return NextResponse.json({ error: en ? "Invalid request origin." : "Sai nguồn gửi." }, { status: 403 });
  if (!coTaiKhoan()) return NextResponse.json(CHUA_BAT);
  const tho = await req.text().catch(() => "");
  if (Buffer.byteLength(tho) > TRAN_BAI + 4096) {
    return NextResponse.json({ error: en ? "Reading is too large to save (max 256 KB)." : "Bài quá dài để lưu (tối đa 256 KB)." }, { status: 413 });
  }
  let json: unknown = null;
  try { json = JSON.parse(tho); } catch { /* để zod báo */ }
  const vao = Input.safeParse(json);
  if (!vao.success) return NextResponse.json({ error: en ? "Invalid input." : "Đầu vào không hợp lệ" }, { status: 422 });

  const nn = ngonNguReq(req, vao.data.noi_dung);
  const noiDung = nn ? { ...vao.data.noi_dung, ngon_ngu: nn } : vao.data.noi_dung;
  if (Buffer.byteLength(JSON.stringify(noiDung)) > TRAN_BAI) {
    return NextResponse.json({ error: en ? "Reading is too large to save (max 256 KB)." : "Bài quá dài để lưu (tối đa 256 KB)." }, { status: 413 });
  }
  const phien = await phienNguoiDung();
  if (!phien) {
    return NextResponse.json({ error: en ? "Sign in to save this reading." : "Đăng nhập để lưu bài luận.", can: "dang_nhap" }, { status: 401 });
  }
  const ev = noiDung.engine_version;
  const { data, error } = await phien.sb.from("luan_giai_luu").insert({
    mo_dun: vao.data.mo_dun, tieu_de: vao.data.tieu_de, noi_dung: noiDung,
    engine_version: typeof ev === "string" ? ev.slice(0, 20) : null,
  }).select("id").single();
  if (error) {
    if (error.message?.includes("qua_100_bai")) {
      return NextResponse.json({
        error: en ? "You have saved 100 readings — delete an older one to save a new one." : "Bạn đã lưu 100 bài — xoá bớt bài cũ để lưu bài mới.",
        can: "xoa_bot",
      }, { status: 409 });
    }
    if (error.message?.includes("bai_qua_lon")) {
      return NextResponse.json({ error: en ? "Reading is too large to save (max 256 KB)." : "Bài quá dài để lưu (tối đa 256 KB)." }, { status: 413 });
    }
    return NextResponse.json(CHUA_BAT);
  }
  return NextResponse.json({ ok: true, id: (data as { id: string }).id });
}

export async function GET(req: Request) {
  const en = LA_MA_EN.test((req.headers.get("x-ngon-ngu") ?? "").toLowerCase());
  if (!coTaiKhoan()) return NextResponse.json({ ...CHUA_BAT, ds: [] });
  const phien = await phienNguoiDung();
  if (!phien) {
    return NextResponse.json({ error: en ? "Sign in to view saved readings." : "Đăng nhập để lưu bài luận.", can: "dang_nhap" }, { status: 401 });
  }
  const { data, error } = await phien.sb.from("luan_giai_luu").select("id, mo_dun, tieu_de, tao_luc")
    .order("tao_luc", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ ...CHUA_BAT, ds: [] });
  return NextResponse.json({ ok: true, ds: data ?? [] }, { headers: { "cache-control": "private, no-store" } });
}
