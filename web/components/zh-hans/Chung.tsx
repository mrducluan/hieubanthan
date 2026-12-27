/* SINH TỰ ĐỘNG từ bản phồn thể (engine/scripts/sinh_gian_the.py) — không sửa tay. */
// ZH-1 — mảnh dùng chung của trang giản thể (máy chủ).
import Lien from "@/components/khung/Lien";
import { duongMuc, GOC_ZH, type MaCum } from "@/lib/zh-hans/goc";
import type { MucZh } from "@/lib/zh-hans/engine";

export function DuongDanZh({ cap }: { cap: { ten: string; duong: string }[] }) {
  return (
    <nav aria-label="目前位置" className="mb-4 text-sm text-fg-muted">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li><Lien className="inline-flex min-h-9 items-center hover:underline" href={GOC_ZH}>首页</Lien></li>
        {cap.map((c, i) => (
          <li key={c.duong} className="flex items-center gap-x-2"><span aria-hidden>›</span>
            {i === cap.length - 1 ? <span aria-current="page">{c.ten}</span> : <Lien className="inline-flex min-h-9 items-center hover:underline" href={c.duong}>{c.ten}</Lien>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function LuoiMuc({ cum, ds }: { cum: MaCum; ds: MucZh[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ds.map((m) => (
        <li key={m.slug}><Lien href={duongMuc(cum, m.slug)} className="glass block h-full rounded-2xl p-4 hover:border-jade">
          <span className="font-semibold">{m.ten}</span><span className="mt-1 block text-sm text-fg-muted">{m.net}</span></Lien></li>
      ))}
    </ul>
  );
}

export function HoiDapZh({ ds }: { ds: { hoi: string; dap: string }[] }) {
  return (
    <section className="mt-10"><h2 className="text-xl">常见问题</h2>
      <div className="mt-3 space-y-2">
        {ds.map((x) => (
          <details key={x.hoi} className="glass rounded-2xl px-4 py-1"><summary className="flex min-h-11 cursor-pointer items-center font-medium">{x.hoi}</summary><p className="pb-3 text-fg-muted">{x.dap}</p></details>
        ))}
      </div>
    </section>
  );
}
