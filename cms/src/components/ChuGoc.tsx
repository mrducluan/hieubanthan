"use client";
// CMS-10 — dưới mỗi ô chữ: chữ web đang dùng khi ô để trống, "Sửa từ chữ này" (chép vào ô) và "Trả về chữ gốc". Ô danh sách (đoạn, hỏi đáp,
// đọc thêm, mục văn bản): chép cả danh sách gốc vào form bằng một nút. Lưu mà không đổi gì thì máy chủ trả ô về trống (hook boTrungGoc).
import { useField, useForm, useFormFields, useLocale } from "@payloadcms/ui";
import type { FormState } from "payload";
import { useGocKhung } from "./goc-khung";

type Dong = Record<string, unknown>;
const useMacDinh = () => (useFormFields(([f]) => f.mac_dinh?.value) ?? {}) as Dong;
const CHI_VI = "Trang tiếng Anh chưa đọc ô này. Bản Anh chỉ dùng tab Chữ trên trang.";

export function ChuGoc({ path }: { path: string }) {
  const { value, setValue } = useField<string | null>({ path });
  const khung = useGocKhung();
  const goc = String(useMacDinh()[path] || khung[path] || "");
  if (useLocale()?.code === "en") return <p className="hbt-goc hbt-goc--luu-y">{CHI_VI}</p>;
  if (!goc) return value?.trim() ? <p className="hbt-goc" data-testid={`goc-${path}`}><span className="hbt-chip hbt-chip--chay">Đã sửa</span> <span className="hbt-goc-chu">Xoá trống ô này thì web về chữ gốc.</span></p>
    : <p className="hbt-goc hbt-goc--luu-y">Bấm &quot;Xem web cạnh form&quot; để thấy chữ web đang hiện ở đây.</p>;
  const coSua = Boolean(value?.trim()) && value!.trim() !== goc.trim();
  return (
    <div className="hbt-goc" data-testid={`goc-${path}`}>
      <span className={`hbt-chip hbt-chip--${coSua ? "chay" : "goc"}`}>{coSua ? "Đã sửa" : "Chữ gốc"}</span>
      <span className="hbt-goc-chu">{coSua ? "Chữ gốc: " : "Web đang hiện: "}{goc}</span>
      {coSua ? <button type="button" className="hbt-nut" onClick={() => setValue("")}>Trả về chữ gốc</button>
        : !value?.trim() && <button type="button" className="hbt-nut" onClick={() => setValue(goc)}>Sửa từ chữ này</button>}
    </div>
  );
}

const DOI: Record<string, (x: unknown) => Dong> = {
  doan: (x) => ({ chu: x }),
  hoi_dap: (x) => ({ cau_hoi: (x as Dong).hoi, tra_loi: (x as Dong).dap }),
  lien_ket: (x) => ({ nhan: (x as Dong).ten, loai: "duong_dan", duong_dan: (x as Dong).href }),
  muc: (x) => ({ neo: (x as Dong).id, tieu_de: (x as Dong).tieu_de }),
};
const chuDong = (path: string, x: unknown): [string, string] => (path === "doan" ? ["", String(x)] : path === "hoi_dap" ? [String((x as Dong).hoi), String((x as Dong).dap)]
  : path === "lien_ket" ? [String((x as Dong).ten), String((x as Dong).href)] : [String((x as Dong).tieu_de), `#${(x as Dong).id}`]);

export function ChuGocMang({ path }: { path: string }) {
  const md = useMacDinh()[path];
  const goc = Array.isArray(md) ? md : [];
  const so = useFormFields(([f]) => f[path]?.rows?.length ?? 0);
  const { addFieldRow } = useForm();
  if (useLocale()?.code === "en") return <p className="hbt-goc hbt-goc--luu-y">{CHI_VI}</p>;
  if (!goc.length) return null;
  if (so) return <p className="hbt-goc">{path === "muc" ? "Mục không có nội dung ở đây thì web giữ nội dung gốc của mục đó." : "Web dùng danh sách bên dưới thay cho danh sách gốc. Xoá hết dòng thì về chữ gốc."}</p>;
  const chep = () => goc.forEach((x, i) => {
    const sub: FormState = Object.fromEntries(Object.entries(DOI[path]!(x)).map(([k, v]) => [k, { value: v, initialValue: v, valid: true, passesCondition: true }]));
    addFieldRow({ path, schemaPath: path, rowIndex: i, subFieldState: sub });
  });
  return (
    <div className="hbt-goc hbt-goc--mang" data-testid={`goc-${path}`}>
      <p><span className="hbt-chip hbt-chip--goc">Chữ gốc</span> Web đang hiện {goc.length} mục này:
        <button type="button" className="hbt-nut" onClick={chep}>Chép xuống để sửa</button></p>
      <ol>{goc.map((x, i) => { const [a, b] = chuDong(path, x); return <li key={i}>{a && <b>{a} </b>}{b}</li>; })}</ol>
    </div>
  );
}
