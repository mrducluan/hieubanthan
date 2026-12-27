// KO-1 — gọi engine từ máy chủ cho trang /ko. 404 → null; lỗi máy → ném (5xx tạm thời, không để Google thấy trang rỗng).
import "server-only";
import type { MaCumKo } from "@/lib/ko/goc";

export interface MucKo { slug: string; ten: string; h1: string; net: string }
export interface MucLucKo { cum: Record<MaCumKo, MucKo[]>; noi_sinh: { ma: string; ten: string }[] }
export interface TrangKo {
  slug: string; ten: string; tieu_de: string; h1: string; mo_ta: string; tra_loi: string;
  muc: { h2: string; doan: string[] }[]; hoi_dap: { hoi: string; dap: string }[];
  sach: { han: string; ten_sach: string; y: string } | null; ke: { slug: string; ten: string }[];
}

async function lay<T>(duong: string): Promise<T | null> {
  const khoa = process.env.ENGINE_API_KEY, ban = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? "dev";
  const r = await fetch(`${process.env.ENGINE_URL ?? "http://localhost:8000"}/v1/ban-gon/ko${duong}?b=${ban}`, {
    headers: khoa ? { "x-engine-key": khoa } : {}, next: { revalidate: 21_600 } });
  if (r.status === 404 && duong) return null;
  if (!r.ok) throw new Error(`engine ban-gon ko ${r.status}`);
  return (await r.json()) as T;
}
export const mucLucKo = async () => (await lay<MucLucKo>(""))!;
export const trangKo = (cum: MaCumKo, slug: string) => lay<TrangKo>(`/trang/${cum}/${encodeURIComponent(slug)}`);
