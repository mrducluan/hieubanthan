// KO-1 — mảnh dùng chung của trang tiếng Hàn (máy chủ).
import Lien from "@/components/khung/Lien";
import { duongMucKo, GOC_KO, type MaCumKo } from "@/lib/ko/goc";
import type { MucKo } from "@/lib/ko/engine";

export function DuongDanKo({ cap }: { cap: { ten: string; duong: string }[] }) {
  return (
    <nav aria-label="현재 위치" className="mb-4 text-sm text-fg-muted">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li><Lien className="inline-flex min-h-9 items-center hover:underline" href={GOC_KO}>홈</Lien></li>
        {cap.map((c, i) => (
          <li key={c.duong} className="flex items-center gap-x-2"><span aria-hidden>›</span>
            {i === cap.length - 1 ? <span aria-current="page">{c.ten}</span> : <Lien className="inline-flex min-h-9 items-center hover:underline" href={c.duong}>{c.ten}</Lien>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function LuoiMucKo({ cum, ds }: { cum: MaCumKo; ds: MucKo[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ds.map((m) => (
        <li key={m.slug}><Lien href={duongMucKo(cum, m.slug)} className="glass block h-full rounded-2xl p-4 hover:border-jade">
          <span className="font-semibold">{m.ten}</span><span className="mt-1 block text-sm text-fg-muted">{m.net}</span></Lien></li>
      ))}
    </ul>
  );
}

export function HoiDapKo({ ds }: { ds: { hoi: string; dap: string }[] }) {
  return (
    <section className="mt-10"><h2 className="text-xl">자주 묻는 질문</h2>
      <div className="mt-3 space-y-2">
        {ds.map((x) => (
          <details key={x.hoi} className="glass rounded-2xl px-4 py-1"><summary className="flex min-h-11 cursor-pointer items-center font-medium">{x.hoi}</summary><p className="pb-3 text-fg-muted">{x.dap}</p></details>
        ))}
      </div>
    </section>
  );
}
