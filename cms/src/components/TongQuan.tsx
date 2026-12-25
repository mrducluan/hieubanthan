// CMS-11 — "Bàn làm việc" đầu bảng điều khiển: hôm nay cần làm gì (bài chờ duyệt, bản sửa chưa lên web, bài sắp cũ theo năm, từ khoá tranh
// nhau, thiếu nguồn…). Luật chọn việc ở lib/ban-lam-viec.ts. Không điểm trung bình, không số tổng — số nào cũng mở ra đúng danh sách cần sửa.
import type { Payload, TypedUser } from "payload";
import { TIEU_DE_TAM } from "../kiem-dinh/kiem-dinh";
import { viecCanLam } from "../lib/ban-lam-viec.ts";
import { napBai, napTrang } from "../lib/ban-lam-viec-may-chu";
import { tomChiMuc, viecGoogle } from "../lib/google-bai.ts";
import { docChiMuc, docGoogle } from "../lib/google-may-chu";
import { lichHong, viecLich } from "../lib/lich-tu-chay";
import { webUrl } from "../lib/web";
import { TimToanSite } from "./TinhTrangTrang";
import { SoanBanNam } from "./SoanBanNam";

type Bai = { id: number | string; tieu_de?: string; _status?: string; trang_thai_duyet?: string; ghi_chu_duyet?: string | null };

export async function TongQuan({ payload, user }: { payload: Payload; user?: TypedUser }) {
  if (!user) return null;
  const q = { user, overrideAccess: false } as const;
  const ctv = !["quan_tri", "chu_bien", "bien_tap"].includes(String((user as { vai_tro?: string }).vai_tro));
  // Cộng tác viên chỉ thấy bài của mình (quyền ở DB); ban biên tập thấy danh sách việc của cả phòng.
  const [bai, trang, gg, chiMuc, lich] = ctv ? [[], [], null, null, []] : await Promise.all([napBai(payload), napTrang(payload), docGoogle({ hanMs: 6_000 }), docChiMuc(),
    lichHong(payload).catch((e: Error) => { console.error("[cms] đọc lịch hẹn lỗi", e.message); return []; })]);
  const cm = tomChiMuc(chiMuc);
  // Lịch hẹn hỏng đứng trước tất cả: người hẹn đang tin là bài đã lên web.
  // CMS-15: việc rút từ số Google đứng đầu (đang mất người đọc thật), rồi tới việc biên tập.
  const viec = ctv ? [] : [...viecLich(lich), ...(gg?.ok ? viecGoogle(bai, gg.du, chiMuc) : []), ...viecCanLam(bai, trang)];
  const cuaToi = ctv ? await payload.find({ collection: "bai-viet", ...q, draft: true, limit: 10, depth: 0, sort: "-updatedAt",
    where: { tieu_de: { not_equals: TIEU_DE_TAM } }, select: { tieu_de: true, _status: true, trang_thai_duyet: true, ghi_chu_duyet: true } }) : null;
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
          Tài khoản chưa bật <b>xác thực 2 bước</b> — lộ mật khẩu là người khác vào được phòng biên tập.{" "}
          <a href="/admin/xac-thuc-2-buoc"><b>Bật ngay (1 phút)</b></a>
        </p>
      )}
      <div className="hbt-tq-nut">
        <a className="hbt-nut" href="/admin/collections/bai-viet/create" data-testid="tq-viet-moi">Viết bài mới</a>
        {!ctv && <><a className="hbt-nut" href="/admin/collections/noi-dung-trang">Sửa trang website</a>
          <a className="hbt-nut" href="/admin/ban-do-tu-khoa">Bản đồ từ khoá</a>
          <a className="hbt-nut" href={`${webUrl()}/quan-tri`} target="_blank" rel="noreferrer">Quản trị web</a></>}
      </div>
      {!ctv && <TimToanSite />}
      {gg && !gg.ok && <p className="hbt-tq-phu" data-testid="tq-google-chua">{gg.chuaKetNoi
        ? <>Chưa nối Google Search Console nên chưa có việc rút từ số liệu tìm kiếm. Cách nối: mục Q7 trong docs/VIEC-CUA-ANH.md.</>
        : <>Chưa đọc được số Google: {gg.loi}</>}</p>}
      {cm && <p className="hbt-tq-phu" data-testid="tq-chi-muc">
        <b>Google đang giữ {cm.da_lap} / {cm.tong} bài blog trong chỉ mục.</b>{" "}
        {cm.tai_chua_lap > 0 && <>{cm.tai_chua_lap} bài Google đã đọc nhưng không giữ (cần gộp hoặc viết thêm phần riêng). </>}
        {cm.chua_tai > 0 && <>{cm.chua_tai} bài Google chưa tải (cần link, không cần thêm bài). </>}
        {cm.da_lap < cm.tong * 0.6 && <>Khi con số này dưới 60 %, đăng thêm bài mới làm bài cũ chờ lâu hơn.</>}
      </p>}
      {!ctv && (viec.length ? (
        <div className="hbt-viec" data-testid="tq-viec">{viec.map((v) => (
          <section key={v.ma} data-testid={`viec-${v.ma}`}>
            <h3><span className="hbt-viec-so">{v.so}</span> {v.ten}</h3>
            <p>{v.vi_sao}</p>
            <ul>{v.muc.map((m, n) => <li key={n}><a href={m.mo}>{m.ten || "(chưa có tiêu đề)"}</a>{m.phu && <small>{m.phu}</small>}{m.soan_nam && <SoanBanNam {...m.soan_nam} />}</li>)}</ul>
            {v.so > v.muc.length && (v.tat_ca ? <a className="hbt-viec-them" href={v.tat_ca}>Xem cả {v.so}</a> : <small>Còn {v.so - v.muc.length} mục nữa, làm xong mục nào thì mục sau hiện lên.</small>)}
          </section>))}</div>
      ) : <p data-testid="tq-viec">Không có việc nào đang chờ. </p>)}
      {cuaToi && cuaToi.docs.length > 0 && (
        <div className="hbt-tq-can-sua"><p><b>Bài của bạn</b></p>
          <ul>{(cuaToi.docs as Bai[]).map((b) => (
            <li key={b.id}><a href={`/admin/collections/bai-viet/${b.id}`}>{b.tieu_de}</a><span> — {b._status === "published" ? "đang trên web" : b.trang_thai_duyet === "cho_duyet" ? "chờ Chủ biên đọc" : "đang viết"}</span>
              {b.ghi_chu_duyet && <p className="hbt-doc-mo">Chủ biên ghi: {b.ghi_chu_duyet.slice(0, 200)}</p>}</li>))}</ul></div>)}
    </section>
  );
}
