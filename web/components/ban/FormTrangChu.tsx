"use client";
// UI-5 — form ở đầu trang chủ: giữ dữ kiện trong bộ nhớ rồi mở trang công cụ, công cụ tự lập lá số (lib/ban/cho.ts).
import { useRouter } from "next/navigation";
import { FormBan } from "@/components/ban/FormBan";
import { datCho } from "@/lib/ban/cho";
import type { ChuForm, MaMon } from "@/lib/ban/kieu";

export function FormTrangChu({ chu, rieng, mon }: { chu: ChuForm; rieng: string; mon: { mon: MaMon; ten: string; nut: string; duong: string }[] }) {
  const r = useRouter();
  return <FormBan chu={chu} rieng={rieng} nut={mon[0]!.nut} mon={mon}
    khiGui={async (v, m) => { const k = mon.find((x) => x.mon === m) ?? mon[0]!; datCho(k.mon, v); r.push(k.duong); return null; }} />;
}
