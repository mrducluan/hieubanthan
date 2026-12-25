// Đầu bảng điều khiển: số bài theo trạng thái, bài chờ duyệt, điểm kiểm định trung bình, bài cần sửa — để biết hôm nay
// làm gì trước. Mọi truy vấn chạy BẰNG QUYỀN người đang xem (cộng tác viên chỉ thấy số và tên bài của chính mình).
import type { Payload, TypedUser } from "payload";
import { TIEU_DE_TAM } from "../kiem-dinh/kiem-dinh";
import { webUrl } from "../lib/web";

type Bai = { id: number | string; tieu_de?: string; diem_kiem_dinh?: number | null; _status?: string; slug?: string; ghi_chu_duyet?: string | null };
/** Lý do máy chưa tự xuất bản (dòng "BLOG-10: chưa tự xuất bản: …" ở Ghi chú của Chủ biên), cắt gọn. */
const lyDoChua = (b: Bai) => /BLOG-10: chưa tự xuất bản: ([^\n]*)/.exec(String(b.ghi_chu_duyet ?? ""))?.[1]?.replace(/ — sửa rồi bấm Xuất bản tay\.?$/, "").slice(0, 160);

export async function TongQuan({ payload, user }: { payload: Payload; user?: TypedUser }) {
  if (!user) return null;
  const q = { user, overrideAccess: false } as const;
  const ctv = (user as { vai_tro?: string }).vai_tro === "cong_tac_vien";
  const [xb, nhap, choDuyet, thap] = await Promise.all([
    payload.count({ collection: "bai-viet", where: { _status: { equals: "published" } }, ...q }),
    payload.count({ collection: "bai-viet", where: { _status: { equals: "draft" } }, ...q }),
    payload.count({ collection: "bai-viet", where: { trang_thai_duyet: { equals: "cho_duyet" } }, ...q }),
    payload.find({
      collection: "bai-viet", ...q, limit: 6, depth: 0, sort: "diem_kiem_dinh",
      where: { and: [{ diem_kiem_dinh: { less_than: 70 } }, { tieu_de: { not_equals: TIEU_DE_TAM } }] },
      select: { tieu_de: true, diem_kiem_dinh: true, _status: true, slug: true },
    }),
  ]);
  const tb = await payload.find({
    collection: "bai-viet", ...q, limit: 200, depth: 0, pagination: false,
    select: { diem_kiem_dinh: true },
  });
  // BLOG-9e: bài NotFair cron tự nhập (BLOG-9d) — nháp chưa đạt ngưỡng tự xuất bản, hoặc đã được máy tự xuất bản (BLOG-10,
  // vẫn "Gửi duyệt") — nêu ở đây cho Chủ biên đọc. Bài đã gộp vào bài khác (BLOG-9, "da_duyet" + nháp) và bài Chủ biên đã
  // bấm Xuất bản ("da_duyet") không tính.
  const nf = ctv ? null : await payload.find({
    collection: "bai-viet", ...q, draft: true, limit: 8, depth: 0, sort: "-createdAt",
    where: { and: [{ nguon_goc: { in: ["notfair", "rankyak"] } }, { trang_thai_duyet: { not_equals: "da_duyet" } }] },
    select: { tieu_de: true, diem_kiem_dinh: true, _status: true, slug: true, ghi_chu_duyet: true },
  });
  const diem = tb.docs.map((d) => (d as Bai).diem_kiem_dinh).filter((d): d is number => typeof d === "number");
  const trungBinh = diem.length ? Math.round(diem.reduce((a, b) => a + b, 0) / diem.length) : null;

  const o = (nhan: string, so: string | number, href?: string) => (
    <a className="hbt-tq-o" href={href ?? "#"} data-testid={`tq-${nhan}`}>
      <span className="hbt-tq-so">{so}</span><span>{nhan}</span>
    </a>
  );
  return (
    <section className="hbt-tq" aria-label="Tổng quan phòng biên tập">
      <h2 className="hbt-tq-tieu-de">Phòng biên tập</h2>
      {ctv ? (
        <p className="hbt-tq-phu">
          Chào bạn! Viết bài trong mục <b>Bài viết</b>, xem khung <b>Kiểm định</b> bên phải để sửa, xong thì chọn
          <b> Duyệt bài → Gửi duyệt</b>. Chủ biên đọc, ghi chỗ cần sửa hoặc xuất bản kèm tên bạn.
        </p>
      ) : (
      <p className="hbt-tq-phu">
        Bài xuất bản hiện ở <a href={`${webUrl()}/blog`} target="_blank" rel="noreferrer">{webUrl().replace(/^https?:\/\//, "")}/blog</a>.
        Biên tập viên lưu nháp → Chủ biên bấm <b>Xuất bản</b>. Khung <b>Kiểm định</b> bên phải mỗi bài chấm SEO, GEO, E-E-A-T khi gõ.
      </p>
      )}
      {!(user as { mfa_bat?: boolean | null }).mfa_bat && (user as { vai_tro?: string }).vai_tro !== "may_doc" && (
        <p className="hbt-tq-phu" data-testid="tq-bat-mfa" role="note">
          🔒 Tài khoản chưa bật <b>xác thực 2 bước</b> — lộ mật khẩu là người khác vào được phòng biên tập.{" "}
          <a href="/admin/xac-thuc-2-buoc"><b>Bật ngay (1 phút)</b></a>
        </p>
      )}
      <div className="hbt-tq-luoi">
        {o("đã xuất bản", xb.totalDocs, "/admin/collections/bai-viet?where[_status][equals]=published")}
        {o("bản nháp", nhap.totalDocs, "/admin/collections/bai-viet?where[_status][equals]=draft")}
        {o("chờ duyệt", choDuyet.totalDocs, "/admin/collections/bai-viet?where[trang_thai_duyet][equals]=cho_duyet")}
        {o("điểm trung bình", trungBinh ?? "—")}
        <a className="hbt-tq-o hbt-tq-moi" href="/admin/collections/bai-viet/create" data-testid="tq-viet-moi">
          <span className="hbt-tq-so">+</span><span>Viết bài mới</span>
        </a>
      </div>
      {nf && nf.docs.length > 0 && (
        <div className="hbt-tq-can-sua" data-testid="tq-notfair-moi">
          <p><b>Bài NotFair / RankYak mới chờ anh/chị đọc</b> ({nf.totalDocs}) — máy đã nhập, chuẩn hoá SEO, thay ảnh. Bài đạt điểm
            kiểm định thì máy đã tự xuất bản (đang hiện trên web); bài còn là nháp thì chưa hiện — đọc, sửa rồi bấm <b>Xuất bản</b>.</p>
          <ul>
            {(nf.docs as Bai[]).map((b) => (
              <li key={b.id}>
                <a href={`/admin/collections/bai-viet/${b.id}`}>{b.tieu_de || "(chưa có tiêu đề)"}</a>
                <span> — {typeof b.diem_kiem_dinh === "number" ? `${b.diem_kiem_dinh}/100` : "chưa chấm"}
                  {" · "}{b._status === "published" ? "máy đã tự xuất bản" : "nháp, chưa lên web"}
                  {b._status !== "published" && lyDoChua(b) ? ` — ${lyDoChua(b)}` : ""}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {thap.docs.length > 0 && (
        <div className="hbt-tq-can-sua">
          <p><b>Nên sửa trước</b> (điểm kiểm định dưới 70):</p>
          <ul>
            {(thap.docs as Bai[]).map((b) => (
              <li key={b.id}>
                <a href={`/admin/collections/bai-viet/${b.id}`}>{b.tieu_de || "(chưa có tiêu đề)"}</a>
                <span> — {b.diem_kiem_dinh}/100 · {b._status === "published" ? "đang xuất bản" : "nháp"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
