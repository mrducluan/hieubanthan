/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — gọi engine từ máy chủ cho trang /zh-hans. 404 → null (trang 404), lỗi máy → ném (5xx tạm thời, không để Google thấy trang rỗng).
import "server-only";
import type { MaCum } from "@/lib/zh-hans/goc";

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;

export interface MucZh { slug: string; ten: string; h1: string; net: string }
export interface MucLucZh { cum: Record<MaCum, MucZh[]>; noi_sinh: { ma: string; ten: string }[] }
export interface TrangZh {
  slug: string; ten: string; tieu_de: string; h1: string; mo_ta: string; tra_loi: string;
  muc: { h2: string; doan: string[] }[]; hoi_dap: { hoi: string; dap: string }[];
  tom: Partial<Record<"net" | "noi" | "manh" | "luu_y" | "viec", string>>;
  sach: { han: string; ten_sach: string; y: string } | null;
  nhac?: string | null; bang?: { ten: string; slug: string; hay: string; luu: string; viec: string }[]; ke: { slug: string; ten: string }[];
}

async function lay<T>(duong: string): Promise<T | null> {
  const ban = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? "dev";
  const r = await fetch(`${ENGINE_URL}/v1/ban-gon/zh-hans${duong}?b=${ban}`, {
    headers: ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}, next: { revalidate: 21_600 } });
  if (r.status === 404 && duong) return null;
  if (!r.ok) throw new Error(`engine ban-gon ${r.status}`);
  return (await r.json()) as T;
}
export const mucLucZh = async () => (await lay<MucLucZh>(""))!;
export const trangZh = (cum: MaCum, slug: string) => lay<TrangZh>(`/trang/${cum}/${encodeURIComponent(slug)}`);
