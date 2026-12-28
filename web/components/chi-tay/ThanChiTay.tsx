// Thân trang chỉ tay (máy chủ): công tắc trường phái, khối chụp ảnh, đồ hình tám cung, tự soi hình vân, thư viện hình vân, chỉ tay phương Tây.
// Dùng chung cho /chi-tay, /en/palmistry và ba bản Hán / Hàn (BA-8 — ba bản chưa mở khối chụp ảnh bàn tay: `chupAnh` = false).
import { ChuHan } from "@/components/huyen-hoc/CauHan";
import { DoHinhPhu } from "@/components/nhan-tuong/DoHinhPhu";
import { ChonVanTay } from "@/components/chi-tay/ChonVanTay";
import { ChupBanTay } from "@/components/chi-tay/ChupBanTay";
import { CongTacPhai, TheoPhai } from "@/components/chi-tay/PhaiChiTay";
import { ChonChiTayTay, MucTayView } from "@/components/chi-tay/ChonChiTayTay";
import { anhVan, noiCau, tachCau, type ThuVienChiTay, type ThuVienChiTayTay } from "@/lib/chi-tay";
import type { ChuTrangChiTay } from "@/lib/chu/chi-tay-trang";

export function ThanChiTay({ tv, tvTay, c, chupAnh = false, ban = false }: { tv: ThuVienChiTay; tvTay: ThuVienChiTayTay | null; c: ChuTrangChiTay; chupAnh?: boolean; /** Người đọc đọc được chữ Hán: nguyên văn câu nặng cũng gập lại. */ ban?: boolean }) {
  const theoChuDe = tv.chu_de.map((x) => ({ ...x, van: tv.van.filter((v) => v.chu_de === x.ma) })).filter((x) => x.van.length);
  return (
    <>
      {tvTay && <CongTacPhai />}

      {chupAnh && <ChupBanTay />}

      <TheoPhai tay={tvTay ? <PhanTay tv={tvTay} c={c} /> : null} dong={<>

      {tv.do_hinh && (
        <section aria-labelledby="tam-cung" className="mb-12">
          <h2 id="tam-cung" className="mb-2 text-2xl">{c.tam_cung}</h2>
          <p className="mb-4 text-fg-muted">{noiCau(tv.do_hinh.mo_ta, c.cham_chu)}</p>
          <DoHinhPhu dh={tv.do_hinh} />
        </section>
      )}

      <section aria-labelledby="tu-soi" className="mb-12">
        <h2 id="tu-soi" className="mb-2 text-2xl">{c.tu_soi}</h2>
        <p className="mb-4 text-fg-muted">{c.tu_soi_ghi}</p>
        <ChonVanTay van={tv.van} chuDe={tv.chu_de} tenCung={Object.fromEntries((tv.do_hinh?.diem ?? []).map((p) => [p.id, p.ten]))} duongChi={tv.duong_chi} />
      </section>


      <section aria-labelledby="thu-vien">
        <h2 id="thu-vien" className="text-2xl">{c.thu_vien(tv.van.length)}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.thu_vien_ghi(tv.nguon_hien_thi)}</p>
        {theoChuDe.map((cd) => (
          <div key={cd.ma} className="mt-8">
            <h3 className="text-xl">{cd.ten}</h3>
            <ul className="mt-3 grid gap-3 md:grid-cols-2" data-testid="thu-vien-van">
              {cd.van.map((v) => (
                <li key={v.ma} id={`van-${v.ma}`} className="flex gap-3 rounded-xl border border-line/70 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh bản khắc tự phục vụ */}
                  <img src={anhVan(v.anh)} width={v.rong} height={v.cao} alt={c.anh_van(v.ten_han || v.ten, tv.nguon_hien_thi)} loading="lazy"
                    className="h-40 w-16 shrink-0 rounded-md bg-[#e9dcc0] object-cover object-top" />
                  <div className="min-w-0">
                    <p className="text-fg">{v.ten}{v.ten_han && <> · <ChuHan className="font-serif">{v.ten_han}</ChuHan></>}
                      <span className="ml-2 text-xs text-fg-faint">{c.nhan[v.nhom]}</span></p>
                    {!(ban && v.nhom === "C") && <p className="mt-1 text-sm text-fg-muted"><ChuHan className="font-serif">{tachCau(v.han).join("，")}</ChuHan></p>}
                    {v.am && <p className="mt-0.5 text-xs italic text-fg-faint">{v.am}</p>}
                    {v.nhom === "C" ? (
                      <details className="mt-1.5 text-sm">
                        <summary className="cursor-pointer text-fg-muted">{c.c_gap}</summary>
                        {ban && <p className="mt-1 text-fg-muted"><ChuHan className="font-serif">{tachCau(v.han).join("，")}</ChuHan></p>}
                        <p className="mt-1 leading-relaxed">{noiCau(v.y, v.ham_y)}</p>
                        {v.viec && <p className="mt-1 text-xs text-fg-muted">{c.viec}{v.viec}</p>}
                      </details>
                    ) : (
                      <>
                        <p className="mt-1.5 text-sm leading-relaxed">{noiCau(v.y, v.ham_y)}</p>
                        {v.viec && <p className="mt-1 text-xs text-fg-muted">{c.viec}{v.viec}</p>}
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="mt-8 text-sm text-fg-faint">{tv.cau_ket}</p>
      </section>

      </>} />
    </>
  );
}

/** TK-2 — phần chỉ tay phương Tây: tự soi (client) + thư viện đầy đủ dựng ở máy chủ (gập), nguồn công khai. */
function PhanTay({ tv, c }: { tv: ThuVienChiTayTay; c: ChuTrangChiTay }) {
  return (
    <>
      <section aria-labelledby="tu-soi-tay" className="mb-12">
        <h2 id="tu-soi-tay" className="mb-2 text-2xl">{c.tay_tu_soi}</h2>
        <p className="mb-4 text-fg-muted">{tv.gioi_thieu}</p>
        <ChonChiTayTay tv={tv} />
      </section>

      <section aria-labelledby="thu-vien-tay" className="mb-10">
        <h2 id="thu-vien-tay" className="text-2xl">{c.tay_thu_vien}</h2>
        <p className="mt-2 text-sm text-fg-muted">{c.tay_thu_vien_ghi(tv.nguon_hien_thi.join(c.va))}</p>
        <details className="mt-4 rounded-2xl border border-line/70 p-4" data-testid="thu-vien-tay">
          <summary className="cursor-pointer text-fg">{c.bay_dang}</summary>
          <ul className="mt-3 space-y-3">
            {tv.dang_tay.lua_chon.map((d) => (
              <li key={d.ma}><h3 className="text-base text-fg">{d.ten}</h3><p className="text-xs text-fg-muted">{d.mo_ta}</p><MucTayView m={d} nho /></li>
            ))}
          </ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.bay_go}</summary>
          <ul className="mt-3 space-y-4">
            {tv.go.muc.map((g) => (
              <li key={g.ma}>
                <h3 className="text-base text-fg">{g.ten}</h3>
                <p className="text-xs text-fg-muted">{g.vi_tri}</p>
                <div className="mt-1 space-y-2"><MucTayView m={g.day} nho /><MucTayView m={g.trung} nho /></div>
              </li>
            ))}
          </ul>
        </details>
        <details className="mt-3 rounded-2xl border border-line/70 p-4">
          <summary className="cursor-pointer text-fg">{c.cac_duong}</summary>
          {tv.luu_y_do_dai && <div className="mt-3 text-sm"><p className="font-medium text-fg">{tv.luu_y_do_dai.ten}</p><MucTayView m={tv.luu_y_do_dai} nho /></div>}
          <ul className="mt-3 space-y-4">
            {tv.duong.map((du) => (
              <li key={du.ma}>
                <h3 className="text-base text-fg">{du.ten}</h3>
                <p className="text-xs text-fg-muted">{du.vi_tri}</p>
                {du.cau.flatMap((x) => x.lua_chon).map((l) => (
                  <div key={l.ma} className="mt-2"><p className="text-sm text-fg">{l.ten}</p><MucTayView m={l} nho /></div>
                ))}
              </li>
            ))}
          </ul>
        </details>
        {tv.khong_dua_vao.length > 0 && (
          <div className="mt-4 text-xs text-fg-faint">
            <p>{c.khong_dua}</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">{tv.khong_dua_vao.map((k) => <li key={k.ten}>{k.ten} – {k.ly_do}</li>)}</ul>
          </div>
        )}
        <p className="mt-3 text-sm text-fg-faint">{tv.cau_ket}</p>
      </section>
    </>
  );
}
