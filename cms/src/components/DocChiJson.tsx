"use client";
// Ô json CHỈ ĐỌC (biến của mẫu cụm, chữ gốc trong code). Ô json có sẵn của Payload dùng trình soạn mã Monaco, tải script từ
// cdn.jsdelivr.net vào phiên quản trị → thay bằng danh sách chữ thường: không script ngoài, đọc và chép được.
import { useField } from "@payloadcms/ui";

type Muc = { duong: string; chu: string };
/** json → từng dòng "đường.dẫn.khoá: chữ". Bảng chữ (chu.*) có dạng { nhan, mac_dinh } → chỉ lấy nhãn + chữ gốc. */
function trai(v: unknown, duong = ""): Muc[] {
  if (v == null || v === "") return [];
  if (typeof v !== "object") return [{ duong, chu: String(v) }];
  if (Array.isArray(v)) return v.flatMap((x, i) => trai(x, typeof x === "object" ? `${duong} ${i + 1}` : duong));
  const o = v as Record<string, unknown>;
  if (typeof o.nhan === "string" && "mac_dinh" in o) return [{ duong: o.nhan, chu: String(o.mac_dinh ?? "") }];
  return Object.entries(o).flatMap(([k, x]) => trai(x, duong ? `${duong} · ${k}` : k));
}

export function DocChiJson({ path, field }: { path: string; field?: { label?: unknown; admin?: { description?: unknown } } }) {
  const { value } = useField<unknown>({ path });
  const nhan = typeof field?.label === "string" ? field.label : path;
  const ds = trai(value);
  const chip = Array.isArray(value) && value.every((x) => typeof x === "string");
  return (
    <div className="field-type hbt-doc" data-testid={`doc-chi-${path}`}>
      <p className="field-label">{nhan}</p>
      {!ds.length ? <p className="hbt-doc-mo">Không có.</p>
        : chip ? <p className="hbt-doc-chip">{(value as string[]).map((b) => <code key={b}>{`{${b.replace(/[{}]/g, "")}}`}</code>)}</p>
          : <dl>{ds.map((m, i) => <div key={i}><dt>{m.duong}</dt><dd>{m.chu}</dd></div>)}</dl>}
      {typeof field?.admin?.description === "string" && <p className="hbt-doc-mo">{field.admin.description}</p>}
    </div>
  );
}
