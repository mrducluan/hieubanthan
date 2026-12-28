// Proxy mỏng web → engine cho route handler: giữ ENGINE key phía server, không tự tính gì.
import { NextResponse } from "next/server";
import { LA_MA_KHAC_VIET } from "@/lib/ngon-ngu";
import type { ZodTypeAny } from "zod";
import { baoLoi } from "@/lib/giam-sat";
import { mienPhiTheoMa } from "@/lib/mien-phi-ban";
import { ganNgonNgu } from "@/lib/engine-ngon-ngu";

const ENGINE_URL = process.env.ENGINE_URL ?? "http://localhost:8000";
const ENGINE_API_KEY = process.env.ENGINE_API_KEY;

// Lời báo lỗi cho người dùng từ phản hồi lỗi của engine. Engine tự viết `detail` tiếng Việt cho lỗi nghiệp
// vụ (vd "Nơi sinh không có trong danh sách") → giữ nguyên. Lỗi chung của FastAPI ("Not Found", danh sách lỗi
// validate…) → câu tiếng Việt, không lộ chữ kỹ thuật. 404 "Not Found" = engine đang chạy bản cũ thiếu route
// (web và engine deploy lệch nhánh) → 503 để phân biệt với "không có dữ liệu".
const CHUNG = new Set(["Not Found", "Method Not Allowed", "Internal Server Error", "Unauthorized", "Forbidden"]);

/** EN-ALL GĐ 4 — thông báo lỗi CHUNG của route API theo ngôn ngữ lượt gọi (bản Việt: đúng chữ cũ). */
const LOI_CHUNG = {
  cu: ["Máy tính toán chưa có tính năng này (đang chạy phiên bản cũ). Vui lòng thử lại sau ít phút.", "This feature is not available on the calculation server yet. Please try again in a few minutes."],
  khong_hop_le: ["Thông tin chưa hợp lệ — kiểm tra lại ngày, giờ, nơi sinh.", "Something in your details is not valid — please check the date, time and birthplace."],
  tu_choi: ["Máy tính toán từ chối kết nối. Vui lòng báo quản trị.", "The calculation server refused the connection. Please let us know."],
  loi: ["Máy tính toán đang gặp lỗi, thử lại sau ít phút.", "The calculation server hit an error. Please try again in a few minutes."],
  khong_ket_noi: ["Không kết nối được máy tính toán. Thử lại sau.", "Could not reach the calculation server. Please try again later."],
  khong_ket_noi_phut: ["Không kết nối được máy tính toán. Thử lại sau ít phút.", "Could not reach the calculation server. Please try again in a few minutes."],
  dau_vao: ["Đầu vào không hợp lệ", "Invalid input"],
  cap_nhat: ["Máy tính toán đang cập nhật, thử lại sau ít phút.", "The calculation server is updating. Please try again in a few minutes."],
  khong_json: ["Body không phải JSON", "The request body is not JSON"],
} as const;
export type MaLoiChung = keyof typeof LOI_CHUNG;
/** BA-6 — cùng các câu ấy ở ba bản Hán / Hàn. */
const LOI_CHUNG_BAN: Record<string, Record<MaLoiChung, string>> = {
  ko: {
    cu: "이 기능은 아직 계산 서버에 없어요. 몇 분 뒤에 다시 시도해 주세요.", khong_hop_le: "입력한 내용에 맞지 않는 것이 있어요. 날짜, 시각, 태어난 곳을 확인해 주세요.",
    tu_choi: "계산 서버가 연결을 받지 않았어요. 저희에게 알려 주세요.", loi: "계산 서버에 문제가 생겼어요. 몇 분 뒤에 다시 시도해 주세요.",
    khong_ket_noi: "계산 서버에 연결하지 못했어요. 나중에 다시 시도해 주세요.", khong_ket_noi_phut: "계산 서버에 연결하지 못했어요. 몇 분 뒤에 다시 시도해 주세요.",
    dau_vao: "입력한 내용을 확인해 주세요.", cap_nhat: "계산 서버를 새로 고치고 있어요. 몇 분 뒤에 다시 시도해 주세요.", khong_json: "요청을 읽지 못했어요. 다시 시도해 주세요.",
  },
  "zh-hant": {
    cu: "計算伺服器還沒有這項功能，請過幾分鐘再試。", khong_hop_le: "填寫的內容有誤，請檢查日期、時間和出生地。",
    tu_choi: "計算伺服器拒絕連線，請告訴我們。", loi: "計算伺服器出了問題，請過幾分鐘再試。",
    khong_ket_noi: "連不上計算伺服器，請稍後再試。", khong_ket_noi_phut: "連不上計算伺服器，請過幾分鐘再試。",
    dau_vao: "請檢查填寫的內容。", cap_nhat: "計算伺服器正在更新，請過幾分鐘再試。", khong_json: "讀不到這次的請求，請再試一次。",
  },
  "zh-hans": {
    cu: "计算服务器还没有这项功能，请过几分钟再试。", khong_hop_le: "填写的内容有误，请检查日期、时间和出生地。",
    tu_choi: "计算服务器拒绝连接，请告诉我们。", loi: "计算服务器出了问题，请过几分钟再试。",
    khong_ket_noi: "连不上计算服务器，请稍后再试。", khong_ket_noi_phut: "连不上计算服务器，请过几分钟再试。",
    dau_vao: "请检查填写的内容。", cap_nhat: "计算服务器正在更新，请过几分钟再试。", khong_json: "读不到这次的请求，请再试一次。",
  },
};
/** `nn`: `laBanAnh(req)` — mã ngôn ngữ của lượt gọi, hoặc false ở bản Việt. */
export const loiChung = (ma: MaLoiChung, nn: string | boolean = false): string => LOI_CHUNG_BAN[String(nn)]?.[ma] ?? LOI_CHUNG[ma][nn ? 1 : 0];
/** Lượt gọi không phải bản Việt (trình duyệt gửi `x-ngon-ngu`) → mã ngôn ngữ ấy; bản Việt → false. */
export const laBanAnh = (req: Request): string | false => dauNgonNgu(req)["x-ngon-ngu"] || false;

export function loiEngine(status: number, body: unknown, en: string | boolean = false): { error: string; status: number } {
  // Lệch phiên bản (404) và lỗi máy (5xx) là việc của người vận hành → báo Sentry; lỗi nhập liệu (4xx) thì không.
  if (status === 404 || status >= 500 || status === 401 || status === 403) baoLoi(new Error(`engine ${status}`), { engine_status: status });
  const detail = body && typeof body === "object" && "detail" in body ? (body as { detail: unknown }).detail : null;
  if (status === 404 && (detail === "Not Found" || detail === null)) {
    return { error: loiChung("cu", en), status: 503 };
  }
  if (typeof detail === "string" && detail && !CHUNG.has(detail)) return { error: detail, status };
  if (status === 422) return { error: loiChung("khong_hop_le", en), status };
  if (status === 401 || status === 403) return { error: loiChung("tu_choi", en), status: 502 };
  return { error: loiChung("loi", en), status: status >= 500 ? status : 502 };
}

/** RL-1: IP người dùng → engine (băm ngay, chỉ dùng giới hạn lượt AI, không lưu). Trên Vercel `x-real-ip` /
 *  `x-forwarded-for` do Vercel đặt, người dùng không tự giả được. */
export function dauNguoiGoi(req: Request): Record<string, string> {
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return { ...(ip ? { "x-nguoi-goi": ip.slice(0, 64) } : {}), ...dauNgonNgu(req), ...dauTruongPhaiReq(req) };
}

/** TP-1: công tắc trường phái theo ngữ cảnh (trình duyệt gửi `x-duong-cong`) → chuyển tiếp nguyên header; giá trị lạ bỏ
 *  qua (engine còn kiểm lần nữa, lạ → 422). Không có → không gửi (engine dùng mặc định). */
const TRUONG_PHAI_NGU_CANH: Record<string, RegExp> = { "x-duong-cong": /^(lich_viet|hiep_ky)$/ };
export function dauTruongPhaiReq(req: Request): Record<string, string> {
  const ra: Record<string, string> = {};
  for (const [k, re] of Object.entries(TRUONG_PHAI_NGU_CANH)) {
    const v = req.headers.get(k);
    if (v && re.test(v)) ra[k] = v;
  }
  return ra;
}

/** QTE: ngôn ngữ của lượt gọi (trang /en gửi `x-ngon-ngu: en`) → chuyển tiếp nguyên header tới engine; giá trị lạ bỏ qua. */
export function dauNgonNgu(req: Request): Record<string, string> {
  const nn = (req.headers.get("x-ngon-ngu") ?? "").toLowerCase();
  return LA_MA_KHAC_VIET.test(nn) ? { "x-ngon-ngu": nn } : {};
}

/** Bản ngoài tiếng Việt miễn phí ở môn đã có lời bằng đúng ngôn ngữ ấy — danh sách và lý do ở lib/mien-phi-ban.ts. */
export function mienPhiBanAnh(req: Request, loai: "luan_giai" | "hoi", moDun: string): boolean {
  return mienPhiTheoMa(dauNgonNgu(req)["x-ngon-ngu"] ?? "", loai, moDun);
}

/** EN-ALL việc 5: ngôn ngữ của một lượt gọi route GET có đệm — header `x-ngon-ngu` HOẶC `?ngon_ngu=` (trình duyệt nên dùng
 *  query: bộ đệm CDN khoá theo URL). Trả đường dẫn engine đã gắn ngôn ngữ (bản Việt giữ nguyên) + header kèm theo. */
export function engineTheoReq(req: Request, duong: string): { duong: string; dau: Record<string, string> } {
  let nn = (req.headers.get("x-ngon-ngu") ?? "").toLowerCase();
  if (!LA_MA_KHAC_VIET.test(nn)) { try { nn = (new URL(req.url).searchParams.get("ngon_ngu") ?? "").toLowerCase(); } catch { nn = ""; } }
  return ganNgonNgu(duong, LA_MA_KHAC_VIET.test(nn) ? nn : "vi");
}

/** Gọi engine với dữ liệu ĐÃ kiểm (dùng chung cho goiEngine và các route cần xử lý thêm, vd trừ Sao). */
export async function goiEngineDaKiem(data: unknown, path: string, them: Record<string, string> = {}): Promise<{ ok: true; body: unknown } | { ok: false; res: NextResponse }> {
  try {
    const r = await fetch(`${ENGINE_URL}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(ENGINE_API_KEY ? { "x-engine-key": ENGINE_API_KEY } : {}),
        ...them,
      },
      body: JSON.stringify(data),
      cache: "no-store",
    });
    const body: unknown = await r.json().catch(() => null);
    if (!r.ok) {
      const l = loiEngine(r.status, body, Boolean(them["x-ngon-ngu"]));
      return { ok: false, res: NextResponse.json({ error: l.error }, { status: l.status }) };
    }
    return { ok: true, body };
  } catch (e) {
    baoLoi(e, { noi: "goi_engine", duong: path });
    return { ok: false, res: NextResponse.json({ error: loiChung("khong_ket_noi", Boolean(them["x-ngon-ngu"])) }, { status: 502 }) };
  }
}

export async function goiEngine(req: Request, schema: ZodTypeAny, path: string,
  lui?: (data: unknown) => unknown | null): Promise<NextResponse> {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: loiChung("dau_vao", laBanAnh(req)) }, { status: 422 });
  }
  const dau = dauNguoiGoi(req);
  let kq = await goiEngineDaKiem(parsed.data, path, dau);
  // Deploy lệch (web mới, engine cũ): engine từ chối trường mới (422) → gọi lại một lần không kèm phần đó.
  const banLui = !kq.ok && kq.res.status === 422 && lui ? lui(parsed.data) : null;
  if (banLui) kq = await goiEngineDaKiem(banLui, path, dau);
  return kq.ok ? NextResponse.json(kq.body) : kq.res;
}
