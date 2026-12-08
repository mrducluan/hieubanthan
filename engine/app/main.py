# -*- coding: utf-8 -*-
"""FastAPI — lớp vỏ mỏng của tầng CALC.

Chỉ làm ba việc: kiểm tra đầu vào, gọi hàm thuần, trả JSON kèm phiên bản.
Không DB, không LLM, không trạng thái. Nghiệp vụ nằm hết trong app/calc/.

Mọi response đều mang `engine_version` — bắt buộc để tái lập kết quả về sau.
"""
from __future__ import annotations

import contextlib
import datetime as _dt
import hmac
import os
import threading
from typing import Annotated, Literal

from fastapi import BackgroundTasks, FastAPI, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app import config, giam_sat, gioi_han, loi_http
from app.cong_khai import PhanHoiCongKhai
from app.kb import tu_dien
from app.kb.loi import L
from app.calc import thanso, timebase
from app import ngon_ngu, truong_phai
from app.kb import store as kb_store
from app.kb import trang as kb_trang
from app.kb import tham_dinh as kb_tham_dinh
from app.config import ENGINE_VERSION, HourConfidence, Region
from app.luangiai import hom_nay
from app.luangiai import nhip_ca_nhan as nhip
from app.luangiai import thanso_chaldean as luangiai_chaldea
from app.luangiai import thanso as luangiai_thanso
from app.luangiai import ban_do_con_so, noi_dau, phai_nao_dung, the_ngay, tong_hop
from app.luangiai.hop_doi import luan_hop_doi, luan_hop_doi_tu_chi_so
from app import nhat_ky
from app.narrative import hoi_van, ngan_sach, phan_loai_en
from app.battu_api import router as battu_router
from app.y_dinh_api import router as y_dinh_router
from app.push_api import router as push_router
from app.kinhdich_api import router as kinhdich_router
from app.lich_api import router as lich_router
from app.hoang_lich_api import router as hoang_lich_router
from app.truong_phai_api import router as truong_phai_router
from app.tuoi_dan_gian_api import router as tuoi_dan_gian_router
from app.thoi_gian_toi_api import router as thoi_gian_toi_router  # noqa: E402 — NAM-2
from app.phongthuy_api import router as phongthuy_router
from app.quan_tri_api import router as quan_tri_router
from app.tuvi_api import _MaMau, _Phieu
from app.tuvi_api import router as tuvi_router
from app.tuvi_v2_api import router as tuvi_v2_router
from app.nhung_api import router as nhung_router
from app.goi_y_cheo_api import router as goi_y_cheo_router
from app.nhan_tuong_api import router as nhan_tuong_router  # NT-1
from app.ky_mon_api import router as ky_mon_router  # Kỳ Môn Độn Giáp (KM-2)
from app.chi_tay_api import router as chi_tay_router  # chỉ tay (quyển 10 Toàn Biên)
from app.chan_dung_api import router as chan_dung_router
from app.tarot_api import router as tarot_router  # noqa: E402 — TR-1: Tarot /v1/tarot/*
from app.giao_thoa_api import router as giao_thoa_router  # HTT-1
from app.sinh_nuoc_ngoai_api import router as sinh_nuoc_ngoai_router  # Ý3

giam_sat.khoi_tao()   # Sentry — chỉ bật khi có SENTRY_DSN, không gửi dữ liệu cá nhân

# SEC-1: trang tài liệu API (/docs, /redoc, /openapi.json) chỉ mở khi chạy máy — production (Render) tắt, không phô
# bản đồ endpoint cho người dò.
_TAI_LIEU = not os.environ.get("RENDER") and not os.environ.get("ENGINE_API_KEY")

# SEC-2: chạy trên Render mà thiếu khoá = engine mở cho cả internet (middleware bên dưới bỏ qua kiểm khoá) → không
# khởi động, để Render báo deploy hỏng thay vì âm thầm phục vụ công khai.
if os.environ.get("RENDER") and not os.environ.get("ENGINE_API_KEY"):
    raise RuntimeError("Thiếu ENGINE_API_KEY — engine không chạy công khai khi không có khoá (SEC-2).")

# SEC-2: trần kích thước thân yêu cầu (uvicorn đọc hết thân trước khi pydantic kiểm). Ảnh nhà ≤ 4 MB; kiểm định quản
# trị ≤ 200 mục × 2 × 20 KB; còn lại (phiếu kiểm chứng ≤ 5000 dòng…) dưới 2 MB.
_TRAN_THAN = {"/v1/phongthuy/doc-anh": 6_000_000, "/v1/nhan-tuong/doc-anh": 5_000_000, "/v1/quan-tri/kiem-dinh": 9_000_000}
_TRAN_THAN_MAC_DINH = 2_000_000

@contextlib.asynccontextmanager
async def _vong_doi(_app: FastAPI):
    """SEC-2: route đồng bộ chạy trong pool luồng AnyIO (mặc định 40). Lượt gọi AI chờ 40–60 giây → ~40 lượt cùng lúc
    làm treo mọi route khác. Nâng lên 120 luồng (chủ yếu chờ mạng, không tốn CPU); hạn mức AI RL-1 vẫn giữ tổng lượt."""
    import anyio.to_thread
    anyio.to_thread.current_default_thread_limiter().total_tokens = int(os.environ.get("ENGINE_SO_LUONG", "120"))
    if os.environ.get("ENGINE_LAM_NONG", "1") != "0":
        threading.Thread(target=_lam_nong, name="lam-nong", daemon=True).start()
    yield


def _lam_nong() -> None:
    """EN-4 (mục 4): làm nóng lúc khởi động (luồng nền, không chặn): dựng sẵn tiến trình iztro chạy sẵn bằng một lá mẫu
    và nạp KB hay dùng — lượt người dùng đầu tiên không phải chờ. Lỗi → bỏ qua (lượt đầu tự làm như cũ)."""
    import datetime as _d  # noqa: PLC0415
    try:
        from app.calc import tuvi_an_sao  # noqa: PLC0415
        from app.kb import tu_dien, tuvi_doi_song_kb  # noqa: PLC0415
        tu_dien.tat_ca()
        tuvi_doi_song_kb.cum_cam()
        if tuvi_an_sao._dung_chay_san():
            for _ in range(tuvi_an_sao._so_env("NODE_CHAY_SAN_SO", 2)):
                tuvi_an_sao.an_sao_tho(_d.date(1990, 1, 1), 0, "nam")
                tuvi_an_sao._xoa_nho()               # lượt sau đi tiếp tiến trình còn lại
    except Exception:  # noqa: BLE001
        pass


app = FastAPI(
    lifespan=_vong_doi,
    title="HieuBanThan Engine",
    version=ENGINE_VERSION,
    description="Tầng CALC — tính toán tất định, không LLM.",
    docs_url="/docs" if _TAI_LIEU else None,
    redoc_url="/redoc" if _TAI_LIEU else None,
    openapi_url="/openapi.json" if _TAI_LIEU else None,
    default_response_class=PhanHoiCongKhai,   # BM-1: lọc chữ nội bộ khỏi mọi JSON trả ra
)


_LOI_PYDANTIC_EN: dict[str, str] = {
    "Tên tối đa 80 ký tự": "Name must be 80 characters or fewer.",
    "Cần ít nhất một tên không rỗng": "At least one non-empty name is required.",
    "Khoảng năm không hợp lệ (tối đa 30 năm)": "Invalid year range (maximum 30 years).",
    "Hai số khởi quẻ cần là số nguyên dương 1–9999.": "The two casting numbers must be positive integers between 1 and 9999.",
    "mã câu / lựa chọn không hợp lệ": "Invalid question or option code.",
    "quá nhiều câu trả lời": "Too many answers provided.",
    "tên chỉ số 3D không hợp lệ": "Invalid 3D landmark name.",
    "mỗi bên tối đa một ảnh nghiêng": "At most one profile photo per side.",
    "cần đồng ý xử lý điểm đo gương mặt": "Consent to process facial landmarks is required.",
    "cần đồng ý xử lý ảnh gương mặt": "Consent to process face photos is required.",
    "mỗi góc chụp một ảnh": "Only one photo per camera angle is allowed.",
    "cần một ảnh chính diện": "A front-facing photo is required.",
    "toạ độ phải trong khoảng 0..1": "Coordinates must be between 0 and 1.",
    "toạ độ 3D phải là số hữu hạn": "3D coordinates must be finite numbers.",
    "mã vân không hợp lệ": "Invalid print code.",
    "phái Tây không nhận vân / cung của sách tướng xưa": "Western palmistry does not accept classical palm mounts or prints.",
    "cần ít nhất một lựa chọn dáng tay, gò hoặc đường chỉ": "Select at least one hand shape, mount, or palm line.",
    "dáng tay / gò chỉ có ở phái Tây": "Hand shapes and mounts are only available in the Western system.",
    "cần ít nhất một vân, một lựa chọn cung hoặc một lựa chọn đường chỉ": "Select at least one print, mount, or palm line.",
    "cần người dùng đồng ý": "User consent is required.",
    "cần ít nhất một bàn tay (trai hoặc phai)": "At least one hand (left or right) is required.",
    "cần birth_date hoặc birth_year": "Either birth_date or birth_year is required.",
    "Toạ độ không hợp lệ": "Invalid coordinates.",
    "bac = 'that' cần toa_do để tính độ lệch từ": "True north (bac='that') requires coordinates to calculate magnetic declination.",
    "cần đúng một trong hai: do_huong hoặc mau": "Provide exactly one of do_huong or mau.",
    "mau_2 / sai_so chỉ đi cùng mau": "mau_2 and sai_so can only be used together with mau.",
    "số độ phải trong [0, 360)": "Degree value must be in [0, 360).",
    "Mỗi ảnh tối đa khoảng 1,2 MB — hãy thu nhỏ ảnh trước khi gửi.": "Each image can be at most ~1.2 MB — please resize before uploading.",
    "Dữ liệu ảnh không phải base64 hợp lệ (bỏ tiền tố data: nếu có).": "Image data is not valid base64 (strip any data: prefix).",
    "Tổng dung lượng ảnh quá lớn — gửi tối đa 6 ảnh, mỗi ảnh đã thu nhỏ.": "Total image size is too large — send at most 6 resized images.",
    "chỉ gửi một trong hai: nam_xay hoặc van_xay": "Provide only one of nam_xay or van_xay.",
    "cần đúng một trong ba: toa, do hoặc huong_do": "Provide exactly one of toa, do, or huong_do.",
    "cần nam_xay hoặc van_xay": "Either nam_xay or van_xay is required.",
    "cần huong_do hoặc huong": "Either huong_do or huong is required.",
    "mỗi vật cần đúng một trong hai: mau (la bàn) hoặc diem (khung)": "Each item requires exactly one of mau (compass) or diem (floorplan point).",
    "kich_thuoc / huong_cua chỉ đi với điểm trên khung": "kich_thuoc and huong_cua only apply with floorplan points.",
    "kích thước phòng phải trong 0,3–200 m": "Room dimensions must be between 0.3 and 200 m.",
    "điểm phải trong khung 0..1": "Point coordinates must be within 0..1.",
    "mỗi loại vật chỉ một lần mỗi tầng": "Each item type may appear only once per floor.",
    "mỗi tầng chỉ một lần": "Each floor may appear only once.",
    "số độ trục phải trong [0, 360)": "Axis degree value must be in [0, 360).",
    "có điểm trên khung thì cần kích thước khung": "Floorplan dimensions are required when floorplan points are provided.",
}


def _dich_loi_validation_en(msg: str) -> str:
    tien_to = "Value error, " if msg.startswith("Value error, ") else ""
    than = msg[len(tien_to):]
    if than in _LOI_PYDANTIC_EN:
        return tien_to + _LOI_PYDANTIC_EN[than]
    if any(ord(c) > 127 for c in than):
        return tien_to + loi_http.chi_tiet("du_lieu_khong_hop_le", "Dữ liệu đầu vào không hợp lệ.")
    return msg


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    if ngon_ngu.la_viet():
        return await request_validation_exception_handler(request, exc)
    errs = []
    for e in exc.errors():
        x = dict(e)
        if isinstance(x.get("msg"), str):
            x["msg"] = _dich_loi_validation_en(x["msg"])
        if isinstance(x.get("ctx"), dict) and "error" in x["ctx"]:
            x["ctx"] = {**x["ctx"], "error": _dich_loi_validation_en(str(x["ctx"]["error"]))}
        errs.append(x)
    return JSONResponse(status_code=422, content={"detail": jsonable_encoder(errs)})


# --------------------------------------------------------------------------- #
# Xác thực service-to-service: chỉ web (biết khoá) mới gọi được engine.
# TẮT HOÀN TOÀN khi ENGINE_API_KEY không set → dev local và test không đổi.
# Khi deploy: đặt cùng một khoá bí mật ở engine (env) và ở web (env), engine
# công khai trên internet nhưng chỉ trả lời request mang đúng khoá.
# /health được miễn để host kiểm tra sống.
# --------------------------------------------------------------------------- #
@app.middleware("http")
async def require_engine_key(request: Request, call_next):
    expected = os.environ.get("ENGINE_API_KEY")
    _nn_tho = request.headers.get("x-ngon-ngu") or request.query_params.get("ngon_ngu")
    try:
        dai = int(request.headers.get("content-length") or 0)
    except ValueError:
        dai = -1
    tran = _TRAN_THAN.get(request.url.path, _TRAN_THAN_MAC_DINH)
    if dai < 0 or dai > tran:
        with ngon_ngu.dung(_nn_tho):
            return JSONResponse({"detail": loi_http.chi_tiet("du_lieu_qua_lon", "Dữ liệu gửi lên quá lớn")}, status_code=413)
    if expected and request.url.path != "/health":
        # SEC-1: so sánh hằng thời gian (không lộ khoá qua thời gian phản hồi).
        if not hmac.compare_digest(request.headers.get("x-engine-key", "").encode(), expected.encode()):
            with ngon_ngu.dung(_nn_tho):
                return JSONResponse(
                    {"detail": loi_http.chi_tiet("sai_khoa_engine", "Thiếu hoặc sai X-Engine-Key")}, status_code=401
                )
    # RL-1: web chuyển IP người dùng qua `x-nguoi-goi` → băm ngay (hạn mức lượt AI + hạn mức yêu cầu SEC-1).
    ai = ngan_sach.bam(request.headers.get("x-nguoi-goi"))
    if request.url.path.startswith("/v1/") and not gioi_han.xin(ai):
        with ngon_ngu.dung(_nn_tho):
            return JSONResponse(
                {"detail": loi_http.chi_tiet("qua_nhanh", "Bạn thao tác quá nhanh — vui lòng chờ một phút rồi thử lại.")},
                status_code=429, headers={"Retry-After": "60"},
            )
    if not request.headers.get("content-length") and request.method in ("POST", "PUT", "PATCH"):
        # EN-1 (sau kiểm khoá + hạn mức — review): gửi "chunked" (không có content-length) lách được trần ở trên → đếm byte thật khi đọc; Starlette giữ lại
        # thân đã đọc cho route phía sau.
        da, phan = 0, []
        async for khuc in request.stream():
            da += len(khuc)
            if da > tran:
                with ngon_ngu.dung(_nn_tho):
                    return JSONResponse({"detail": loi_http.chi_tiet("du_lieu_qua_lon", "Dữ liệu gửi lên quá lớn")}, status_code=413)
            phan.append(khuc)
        request._body = b"".join(phan)          # Starlette phát lại thân đã đọc cho route phía sau
    # TP-1: công tắc trường phái theo ngữ cảnh (lịch: Dương Công kỵ) — header `x-<mã>` (web chuyển tiếp) thắng query
    # `?<mã>=`; giá trị lạ → 422 (cùng một chỗ kiểm cho mọi route). Không gửi → mặc định (đầu ra như cũ).
    tok_tp = []
    for _ma in truong_phai.NGU_CANH:
        _gt = request.headers.get("x-" + _ma.replace("_", "-")) or request.query_params.get(_ma)
        if _gt:
            try:
                tok_tp.append((_ma, truong_phai.dat(_ma, _gt)))
            except ValueError:
                for _m, _t in reversed(tok_tp):
                    truong_phai.bo(_m, _t)
                from app.kb.loi import L as _Lp  # noqa: PLC0415
                with ngon_ngu.dung(_nn_tho):
                    _thong = _Lp("tp.loi.gia_tri", "Lựa chọn trường phái không hợp lệ: {muc}", muc=_ma)
                return JSONResponse({"detail": _thong}, status_code=422)
    tok = ngan_sach.NGUOI_GOI.set(ai)
    # QTE-2: ngôn ngữ của lượt gọi — header `x-ngon-ngu` (web gửi) thắng query `?ngon_ngu=`; lạ → "vi". Chỉ lớp CHỮ
    # (kb.nap, kb.ten, lời RULES) đọc; phép tính không đổi theo ngôn ngữ.
    tok_nn = ngon_ngu.HIEN_TAI.set(ngon_ngu.chuan(_nn_tho))
    tok_bt = ngon_ngu.BIEN_THE.set(ngon_ngu.bien_the_cua(_nn_tho))   # Ý7: biến thể thị trường (en-us…) nếu có bản phủ
    try:
        return await call_next(request)
    finally:
        ngon_ngu.BIEN_THE.reset(tok_bt)
        ngon_ngu.HIEN_TAI.reset(tok_nn)
        ngan_sach.NGUOI_GOI.reset(tok)
        for _m, _t in reversed(tok_tp):
            truong_phai.bo(_m, _t)


app.include_router(tuvi_router)
app.include_router(y_dinh_router)
app.include_router(push_router)
app.include_router(tuvi_v2_router)
app.include_router(kinhdich_router)
from app.gia_dinh_api import router as gia_dinh_router  # noqa: E402 — GD-1
app.include_router(gia_dinh_router)
app.include_router(battu_router)
app.include_router(phongthuy_router)
app.include_router(lich_router)
app.include_router(hoang_lich_router)
app.include_router(truong_phai_router)
app.include_router(tuoi_dan_gian_router)
app.include_router(quan_tri_router)
app.include_router(nhung_router)
app.include_router(goi_y_cheo_router)
app.include_router(thoi_gian_toi_router)
app.include_router(nhan_tuong_router)
app.include_router(chi_tay_router)
app.include_router(ky_mon_router)
app.include_router(chan_dung_router)
app.include_router(tarot_router)
app.include_router(giao_thoa_router)
app.include_router(sinh_nuoc_ngoai_router)
from app.doanh_chu_api import router as doanh_chu_router  # noqa: E402 — Bậc 2 & 3 Doanh chủ
app.include_router(doanh_chu_router)
from app.co_van_api import router as co_van_router  # noqa: E402 — Chặng 2: Cổng Cố vấn Liên mảng Tam Tài
app.include_router(co_van_router)
from app.chiem_tinh_api import router as chiem_tinh_router  # noqa: E402 — Chặng 4: Chiêm tinh phương Tây & Cầu nối Đông–Tây
app.include_router(chiem_tinh_router)
from app.cung_hoang_dao_api import router as cung_hoang_dao_router  # noqa: E402 — CHT-1: 12 cung hoàng đạo
app.include_router(cung_hoang_dao_router)


# --------------------------------------------------------------------------- #
# Sức khoẻ + cấu hình
# --------------------------------------------------------------------------- #
@app.get("/health")
async def health() -> dict:
    """Báo sống, kèm trạng thái chính sách. `ty_boundary_set=False` nghĩa là
    engine chưa sẵn sàng phục vụ các phép cần can chi (tử vi, bát tự)."""
    return {
        "ok": True,
        "engine_version": ENGINE_VERSION,
        "ty_boundary_set": config.TY_BOUNDARY_POLICY is not None,
        # SEC-1: production phải là True (engine chỉ trả lời web có khoá). False = ai cũng gọi thẳng được.
        "khoa_engine": bool(os.environ.get("ENGINE_API_KEY")),
    }


@app.get("/v1/kb/trang")
def api_kb_trang() -> dict:
    """Mục lục trang kiến thức công khai (SEO-B) — chỉ trang `index=True` được đưa vào sitemap."""
    return {"engine_version": ENGINE_VERSION, "trang": kb_trang.danh_sach()}


@app.get("/v1/kb/trang/{loai}/{slug}")
def api_kb_trang_mot(loai: str, slug: str) -> dict:
    t = kb_trang.lay(loai, slug) if loai in kb_trang.LOAI else None
    if t is None:
        raise loi_http.loi(404, "khong_co_trang", "Không có trang này")
    return t


@app.get("/v1/kb/chuyen-gia/{slug}")
def api_chuyen_gia(slug: str) -> dict:
    """EEAT-1 — số trang chuyên gia làm chủ biên / tác giả / đã thẩm định (cho trang /tac-gia/{slug})."""
    hs = kb_tham_dinh.ho_so(slug)
    if hs is None:
        raise loi_http.loi(404, "khong_co_chuyen_gia", "Không có chuyên gia này")
    return {"engine_version": ENGINE_VERSION, **hs}


@app.get("/v1/kb/status")
def kb_status() -> dict:
    """Chẩn đoán tầng KB: đang đọc từ Supabase hay file, có lỗi gì không."""
    return {"engine_version": ENGINE_VERSION, **kb_store.chan_doan()}


# --------------------------------------------------------------------------- #
# Thần số học
# --------------------------------------------------------------------------- #
class ThanSoInput(BaseModel):
    ho_ten: list[str] = Field(min_length=1, max_length=5,
                              description="Các biến thể tên: khai sinh, thường gọi…")
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    # TS-V3: cách cộng Đường đời — "tong_het" (mặc định, phổ biến ở VN) | "tung_phan" (Decoz).
    quy_uoc_duong_doi: Literal["tong_het", "tung_phan"] = "tong_het"

    @field_validator("ho_ten")
    @classmethod
    def ten_khong_rong(cls, v: list[str]) -> list[str]:
        cleaned = [t.strip() for t in v if t.strip()]
        if not cleaned:
            raise ValueError("Cần ít nhất một tên không rỗng")
        if any(len(t) > 80 for t in cleaned):          # SEC-1: chặn chuỗi khổng lồ
            raise ValueError("Tên tối đa 80 ký tự")
        return cleaned

    def kiem_tra_ngay(self) -> None:
        try:
            _dt.date(self.nam, self.thang, self.ngay)
        except ValueError:
            raise loi_http.loi(422, "ngay_khong_ton_tai_ct", "Ngày không tồn tại: {ngay:02d}/{thang:02d}/{nam}",
                               ngay=self.ngay, thang=self.thang, nam=self.nam)


@app.post("/v1/thanso/do-nhay")
def api_do_nhay(inp: ThanSoInput) -> dict:
    """Khoảng kết quả theo mọi quy ước hợp lý — bước G1 phía client dựa vào đây
    để bắt người dùng chốt quy ước trước khi xem luận chi tiết."""
    inp.kiem_tra_ngay()
    dn = thanso.do_nhay(inp.ho_ten, inp.ngay, inp.thang, inp.nam)
    canh_bao = [
        L("ts.api.do_nhay.khong_xd", "Chỉ số '{k}' KHÔNG xác định: ra {n} giá trị khác nhau ({v}) "
          "tuỳ quy ước phiên âm / cộng gộp. Phải chốt quy ước rồi mới luận.", k=k, n=len(v), v=v,
          ten=L(f"thanso.vi_tri.{k}", k))
        for k, v in dn.items() if len(v) > 1
    ] or [L("ts.api.do_nhay.on_dinh", "Mọi quy ước cho cùng kết quả — trường hợp ổn định, hiếm.")]
    return {
        "engine_version": ENGINE_VERSION,
        "ten_bien_the_da_quet": inp.ho_ten,
        "ngay_sinh": f"{inp.ngay:02d}/{inp.thang:02d}/{inp.nam}",
        "khoang_ket_qua_co_the": dn,
        "so_ket_qua_khac_nhau": {k: len(v) for k, v in dn.items()},
        "canh_bao": canh_bao,
    }


class DacBietInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    cau_hoi: str = Field(min_length=1, max_length=500)


@app.post("/v1/hoi/dac-biet")
def api_hoi_dac_biet(inp: DacBietInput) -> dict:
    """SAO-2: 'an_toan' (khủng hoảng) | 'tu_choi_nhe' | None — web gọi trước khi chặn vì hết lượt hỏi miễn phí, để câu
    khủng hoảng / ngoài phạm vi luôn được trả lời miễn phí. RULES thuần (cùng danh sách với hỏi đáp), không LLM."""
    from app.hoidap import chung
    return {"loai": chung.dac_biet(chung.chuan_hoa(inp.cau_hoi), inp.cau_hoi)}


@app.post("/v1/thanso/luan-giai")
def api_luan_giai(inp: ThanSoInput) -> dict:
    """Luận giải thần số đầy đủ — con số + nghĩa CÓ NGUỒN + mặt tối + phản chứng.

    Đây là tầng KB+RULES+NARRATIVE: chỉ ghép nội dung từ kho quy tắc, tôn trọng
    độ nhạy (chỉ số chưa xác định thì nói thẳng, không luận bừa).
    """
    inp.kiem_tra_ngay()
    return luangiai_thanso.luan_giai(inp.ho_ten, inp.ngay, inp.thang, inp.nam, quy_uoc=inp.quy_uoc_duong_doi)


@app.post("/v1/thanso/chaldea")
def api_chaldea(inp: ThanSoInput) -> dict:
    """TS-PHAI — thần số phái Chaldea (Cheiro): số tên gọi, họ tên, ngày sinh, đường đời, linh hồn, nhân cách;
    số kép 10–52 + số gốc, nghĩa từ KB, đối chiếu với phái Pitago. Biến thể tên thứ hai = tên thường gọi."""
    inp.kiem_tra_ngay()
    return {"engine_version": ENGINE_VERSION, **luangiai_chaldea.luan_chaldea(inp.ho_ten, inp.ngay, inp.thang, inp.nam,
                                                                                 inp.quy_uoc_duong_doi)}


@app.post("/v1/thanso/phillips")
def api_phillips(inp: ThanSoInput) -> dict:
    """Đợt 2A — thần số phái David A. Phillips: 11 Số Chủ Đạo (2–11 & 22/4), 4 Đỉnh Kim Tự Tháp,
    biểu đồ ngày sinh và đối chiếu nhanh với phái Pitago. Không lưu."""
    from app.luangiai import thanso_phillips_luan as tp
    inp.kiem_tra_ngay()
    return {"engine_version": ENGINE_VERSION, **tp.luan_phillips(inp.ho_ten, inp.ngay, inp.thang, inp.nam,
                                                                  inp.quy_uoc_duong_doi)}


class TongHopInput(ThanSoInput):
    ngay_xem: _dt.date | None = Field(default=None, ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))  # trống = hôm nay (VN)


class NguCanhInput(TongHopInput):
    cau_hoi: str = Field(min_length=3, max_length=400)


def _hom_nay_vn() -> _dt.date:
    return _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=7))).date()


@app.post("/v1/thanso/tong-hop")
def api_tong_hop(inp: TongHopInput) -> dict:
    """TS-V3 — tổng hợp hai phái (Pitago · Chaldea): số lặp lại giữa các phái, tương tác liên phái (cộng hưởng / hai góc nhìn / bổ sung /
    nhịp thời gian). Không lưu."""
    inp.kiem_tra_ngay()
    return {"engine_version": ENGINE_VERSION,
            **tong_hop.tong_hop(inp.ho_ten, inp.ngay, inp.thang, inp.nam, inp.ngay_xem or _hom_nay_vn(),
                                inp.quy_uoc_duong_doi)}


class TheNgayInput(BaseModel):
    ho_ten: list[str] | None = Field(default=None, min_length=1, max_length=5)
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    ngay_xem: _dt.date | None = Field(default=None, ge=_dt.date(1900, 1, 1), le=_dt.date(2100, 12, 31))
    quy_uoc_duong_doi: Literal["tong_het", "tung_phan"] = "tong_het"

    @field_validator("ho_ten")
    @classmethod
    def ten_gon(cls, v: list[str] | None) -> list[str] | None:
        if v is None:
            return None
        v = [t.strip() for t in v if t.strip()]
        if any(len(t) > 80 for t in v):
            raise ValueError("Tên tối đa 80 ký tự")
        return v or None


@app.post("/v1/thanso/the-ngay")
def api_the_ngay(inp: TheNgayInput) -> dict:
    """TS-V3b — thẻ hôm nay: ngày cá nhân + số nổi bật qua hai phái (khi có họ tên)."""
    try:
        _dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError:
        raise loi_http.loi(422, "ngay_khong_ton_tai", "Ngày không tồn tại")
    return {"engine_version": ENGINE_VERSION,
            **the_ngay.the_ngay(inp.ho_ten, inp.ngay, inp.thang, inp.nam, inp.ngay_xem or _hom_nay_vn(),
                                inp.quy_uoc_duong_doi)}


class BanDoInput(TongHopInput):
    model_config = ConfigDict(extra="forbid")
    dien_dat_toi_da: int | None = Field(default=None, ge=0, le=20)   # web gửi chung khuôn Luận giải toàn bộ; template
    # Tầng HỌC (như /v1/tuvi/luan-giai): web máy chủ gửi — chỉ mã + số đếm, không chữ người dùng.
    trong_so: dict[_MaMau, _Phieu] | None = Field(default=None, max_length=5000)
    ca_nhan: dict[_MaMau, Literal["dung", "chua_dung"]] | None = Field(default=None, max_length=500)


@app.post("/v1/thanso/ban-do-con-so")
def api_ban_do_con_so(inp: BanDoInput) -> dict:
    """Gói Sao "Bản đồ con số" (Luận giải toàn bộ thần số): Tổng quan (miễn phí ở tầng web) + Nghịch lý bên trong ·
    12 tháng tới · Sự nghiệp & tiền bạc. Web cắt chương khoá, trừ Sao ở máy chủ. Không lưu."""
    inp.kiem_tra_ngay()
    return {"engine_version": ENGINE_VERSION,
            **ban_do_con_so.bao_cao(inp.ho_ten, inp.ngay, inp.thang, inp.nam, inp.ngay_xem or _hom_nay_vn(),
                                    inp.quy_uoc_duong_doi,
                                    trong_so={m: v.model_dump() for m, v in inp.trong_so.items()} if inp.trong_so else None,
                                    ca_nhan=inp.ca_nhan)}


class BaGocNhinInput(ThanSoInput):
    linh_vuc: str | None = Field(default=None, max_length=30, pattern=r"^[a-z_]+$")


@app.post("/v1/thanso/ba-goc-nhin")
def api_ba_goc_nhin(inp: BaGocNhinInput) -> dict:
    """TS-V3b — "Phái nào nói đúng về bạn?": mỗi phái một câu ngắn (Pitago theo lĩnh vực câu hỏi, Chaldea số tên gọi)
    để người dùng bấm chọn. Phiếu đếm ở máy người dùng, engine không lưu."""
    inp.kiem_tra_ngay()
    return {"engine_version": ENGINE_VERSION,
            **phai_nao_dung.ba_goc_nhin(inp.ho_ten, inp.ngay, inp.thang, inp.nam, inp.linh_vuc, inp.quy_uoc_duong_doi)}


class DoiChieuDaPhaiThanSoInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay_sinh: _dt.date
    ho_ten: str = Field(default="", max_length=120)
    quy_uoc_duong_doi: Literal["tong_het", "tung_phan"] = "tong_het"
    ngay_xem: _dt.date | None = None


@app.post("/v1/thanso/doi-chieu-phai")
def api_thanso_doi_chieu_phai(inp: DoiChieuDaPhaiThanSoInput) -> dict:
    from app.kb.loi import L  # noqa: PLC0415
    if not (1900 <= inp.ngay_sinh.year and inp.ngay_sinh <= config.hom_nay_vn()):
        raise HTTPException(422, detail=L("chang3.ngay_sinh", "Ngày sinh cần trong khoảng từ năm 1900 đến hôm nay."))
    from app.luangiai import thanso_da_phai as tsdp  # noqa: PLC0415
    return {
        "engine_version": ENGINE_VERSION,
        **tsdp.doi_chieu_da_phai(
            ngay_sinh=inp.ngay_sinh,
            ho_ten=inp.ho_ten,
            quy_uoc_duong_doi=inp.quy_uoc_duong_doi,
            ngay_xem=inp.ngay_xem,
        ),
    }


class ChuKySoInput(ThanSoInput):
    phai: Literal["pitago", "chaldea", "tong_hop"] = "pitago"


# Chỉ những con số RÚT GỌN mà rất nhiều người có chung — không ngày sinh, không tổng thô (QC TS-V3: giảm khả năng nhận
# diện). Mỗi phái chỉ gửi số của chính phái được góp ý; Chaldea chỉ gửi số gốc 1–9.
CHU_KY_KHOA = {"pitago": ("duong_doi", "su_menh", "linh_hon", "nhan_cach"),
               "chaldea": ("so_ten", "ten_goi", "linh_hon", "nhan_cach")}


@app.post("/v1/thanso/chu-ky-so")
def api_chu_ky_so(inp: ChuKySoInput) -> dict:
    """TS-V3 tầng HỌC: CHỈ các con số rút gọn của phái được góp ý (không tên, không ngày sinh) — web lưu chữ ký này kèm
    góp ý đúng/chưa đúng để gom cụm cải thiện KB; họ tên và ngày sinh không rời khỏi lượt gọi."""
    inp.kiem_tra_ngay()
    hs = tong_hop.ho_so(inp.ho_ten, inp.ngay, inp.thang, inp.nam, inp.quy_uoc_duong_doi)
    phai = ("pitago",) if inp.phai == "tong_hop" else (inp.phai,)
    # Rà vòng HỌC 2026-10-22: SQL `thanso_chu_ky_hop_le` (0016) nhận Pitago 1–33 / Chaldea 0–9, số nguyên. Chỉ số không
    # tính được (tên thiếu nguyên âm / phụ âm / chữ cái → 0 hoặc None ở Pitago) bị BỎ khỏi chữ ký — trước đây làm DB từ
    # chối CẢ góp ý mà không ai biết.
    def _so(p: str, vt: str):
        x = hs[p][vt]["goc"] if p == "chaldea" else hs[p][vt]["so"]
        return x if isinstance(x, int) and (x >= 1 or (p == "chaldea" and x == 0)) else None

    ck = {p: {vt: v for vt in CHU_KY_KHOA[p] if vt in hs[p] and (v := _so(p, vt)) is not None}
          for p in phai if hs[p]}
    return {"chu_ky": {p: v for p, v in ck.items() if v}}


@app.post("/v1/thanso/ngu-canh")
def api_ngu_canh(inp: NguCanhInput) -> dict:
    """TS-V3 — gói ngữ cảnh cho tầng diễn đạt (thay fn_assemble_llm_context_payload_v3 của bản SQL): ý định, hồ sơ
    hai phái, mục KB kích hoạt, tương tác liên phái, gói bằng chứng, quy tắc diễn đạt bắt buộc. Không lưu."""
    inp.kiem_tra_ngay()
    return {"engine_version": ENGINE_VERSION,
            **tong_hop.ngu_canh(inp.ho_ten, inp.ngay, inp.thang, inp.nam, inp.cau_hoi.strip(),
                                inp.ngay_xem or _hom_nay_vn(), inp.quy_uoc_duong_doi)}


class NguoiKia(BaseModel):
    """Người thứ hai (người yêu, con, sếp…). Tên không bắt buộc."""
    ho_ten: list[Annotated[str, Field(max_length=80)]] | None = Field(default=None, max_length=5)
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)


class HoiInput(ThanSoInput):
    cau_hoi: str = Field(min_length=3, max_length=400)
    nguoi_kia: NguoiKia | None = None
    ngay_xem: _dt.date | None = Field(default=None, description="Mặc định: hôm nay")
    # TS-PHAI-2: trả lời theo phái người dùng đang xem ở /than-so.
    phai: Literal["pitago", "chaldea", "tong_hop"] = "pitago"


@app.get("/v1/tu-dien")
def api_tu_dien(mo_dun: str | None = None) -> dict:
    """GN — từ điển thuật ngữ dễ hiểu (KB) cho trang /tu-dien và khung giải nghĩa."""
    m = tu_dien.meta()
    return {"engine_version": ENGINE_VERSION, "nguon": m["_nguon"], "trang_thai": m["trang_thai"],
            "muc": tu_dien.tat_ca(mo_dun)}


@app.get("/v1/hoi/cau-chuan")
def api_cau_chuan() -> dict:
    """HD-CS — danh mục câu hỏi chuẩn theo mảng (thẻ chia sẻ câu trả lời chỉ mang câu trong danh mục này)."""
    from app.luangiai import truc_quan
    return {"engine_version": ENGINE_VERSION, "cau": truc_quan.cau_chuan_tat_ca()}


@app.get("/v1/hoi/goi-y")
def api_goi_y_dau(mang: str) -> dict:
    """EN-AI — câu gợi ý đầu khung hỏi đáp (chip, bấm là hỏi) theo mảng + ngôn ngữ lượt gọi; mảng lạ → danh sách rỗng."""
    from app.luangiai import truc_quan
    return {"engine_version": ENGINE_VERSION, "cau": truc_quan.goi_y_dau(mang)}


@app.post("/v1/thanso/hoi")
def api_hoi(inp: HoiInput, background: BackgroundTasks, request: Request) -> dict:
    """Q&A v2 — phân loại câu hỏi (RULES) → gói bằng chứng từ KB → diễn đạt.

    Chạy được KHÔNG cần LLM (template). Có key OpenRouter thì LLM chỉ diễn đạt
    lại gói bằng chứng, qua bộ kiểm tra; vi phạm → rơi về template.
    Xem docs/KIEN-TRUC-THANSO-V2.md.
    """
    inp.kiem_tra_ngay()
    kia = None
    if inp.nguoi_kia:
        try:
            _dt.date(inp.nguoi_kia.nam, inp.nguoi_kia.thang, inp.nguoi_kia.ngay)
        except ValueError:
            raise loi_http.loi(422, "ngay_sinh_nguoi_hai", "Ngày sinh người thứ hai không tồn tại")
        kia = inp.nguoi_kia.model_dump()
    nguoi = {"ho_ten": inp.ho_ten, "ngay": inp.ngay, "thang": inp.thang, "nam": inp.nam,
             "quy_uoc": inp.quy_uoc_duong_doi}
    if not ngon_ngu.la_viet():
        # EN-ALL GĐ 7 (nhóm H): tiếng Anh → cùng bộ phân loại + gói bằng chứng bản Việt, lời theo ngôn ngữ (hoi_en);
        # từ điển / câu liên quan là chữ Việt nên để trống.
        from app.luangiai import hoi_en  # noqa: PLC0415
        with phan_loai_en.ap_dung(inp.cau_hoi.strip(), "thanso", request.headers.get("x-phan-loai-ai") == "1"):
            kq = hoi_en.tra_loi(inp.cau_hoi.strip(), nguoi, inp.ngay_xem, kia, phai=inp.phai)
        background.add_task(nhat_ky.ghi, inp.cau_hoi, kq)
        return {"engine_version": ENGINE_VERSION, **kq, "thuat_ngu": [], "cau_lien_quan": []}
    kq = hoi_van.tra_loi(inp.cau_hoi.strip(), nguoi, kia, inp.ngay_xem, phai=inp.phai)
    background.add_task(nhat_ky.ghi, inp.cau_hoi, kq)
    return {"engine_version": ENGINE_VERSION, **kq, "thuat_ngu": tu_dien.nhan_dien(kq.get("cau_tra_loi", ""), "thanso"),
            "cau_lien_quan": noi_dau.lien_quan(inp.cau_hoi.strip())}


@app.get("/v1/thanso/so/{so}")
def api_so(so: int) -> dict:
    """QTE — một con số (1–9, 11, 22, 33) cho trang kiến thức theo ngôn ngữ lượt gọi: nghĩa + chân dung 4 mặt + số × lĩnh vực
    + năm cá nhân (số 1–9). Chỉ tra KB, không nhận dữ liệu cá nhân."""
    from app.kb import thanso_v2 as kb2  # noqa: PLC0415
    if so not in (1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33):
        raise loi_http.loi(404, "khong_co_so", "Không có số này")
    m = luangiai_thanso._nghia_cua(so)
    if not m:
        raise loi_http.loi(404, "chua_co_nghia_so", "Chưa có nghĩa cho số này")
    cd = kb2.chan_dung(so) or {}
    from app.kb import ngay_cap_nhat as _ncn  # noqa: PLC0415
    dang, sua = (_ncn.CAP_NHAT_EN, _ncn.CAP_NHAT_EN) if ngon_ngu.la_viet() else _ncn.ngay("en_so", str(so), _ncn.CAP_NHAT_EN)
    return {"engine_version": ENGINE_VERSION, "so": so, "ngay_dang": dang, "cap_nhat": sua, "nghia": m,
            "chan_dung": {k: cd.get(k) for k in ("tong_quan", "tinh_cam", "cong_viec", "bien_co")},
            "ten_mat": kb2.ten_mat_chan_dung(),
            "linh_vuc": {lv: kb2.nghia_linh_vuc(so, lv) for lv in ("ban_than", "tinh_yeu", "gia_dinh", "su_nghiep", "tai_chinh", "suc_khoe")},
            "ten_linh_vuc": {lv: kb2.ten_linh_vuc(lv) for lv in ("ban_than", "tinh_yeu", "gia_dinh", "su_nghiep", "tai_chinh", "suc_khoe")},
            "nam_ca_nhan": kb_store.nghia_nam_ca_nhan(so) if so <= 9 else None,
            "vi_tri": {v: kb_store.khung_vi_tri(v) for v in luangiai_thanso.VI_TRI_THU_TU}}


class NoiDauInput(ThanSoInput):
    ngay_xem: _dt.date | None = None     # trống = hôm nay theo giờ Việt Nam


@app.post("/v1/thanso/noi-dau")
def api_noi_dau(inp: NoiDauInput) -> dict:
    """TS-NOIDAU — "Bạn đang vướng ở đâu?": 5 trụ đời × câu hỏi nỗi đau, mỗi câu kèm con số của người này trả lời nó."""
    inp.kiem_tra_ngay()
    ngay_xem = inp.ngay_xem or _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=7))).date()
    return {"engine_version": ENGINE_VERSION, **noi_dau.ban_do(inp.ho_ten, inp.ngay, inp.thang, inp.nam, ngay_xem,
                                                                inp.quy_uoc_duong_doi)}


QuanHe = Literal["nguoi_yeu", "ban_be", "dong_nghiep", "sep", "gia_dinh"]


class HopDoiInput(BaseModel):
    """Hai người — tên không bắt buộc (không có tên → chỉ so đường đời). `quan_he`: người ấy là ai với bạn."""
    a: NguoiKia
    b: NguoiKia
    quan_he: QuanHe = "nguoi_yeu"
    quy_uoc_duong_doi: Literal["tong_het", "tung_phan"] = "tong_het"


@app.post("/v1/thanso/hop-doi")
def api_hop_doi(inp: HopDoiInput) -> dict:
    """Hợp đôi có cấu trúc: cặp số theo vị trí + điểm hoà / điểm va / việc cùng làm. Không chấm điểm."""
    for n in (inp.a, inp.b):
        try:
            _dt.date(n.nam, n.thang, n.ngay)
        except ValueError:
            raise loi_http.loi(422, "ngay_sinh_khong_ton_tai", "Ngày sinh không tồn tại")
    return luan_hop_doi(inp.a.model_dump(), inp.b.model_dump(), inp.quan_he, quy_uoc=inp.quy_uoc_duong_doi)


SoHopLe = Literal[1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]


class BoSo(BaseModel):
    duong_doi: SoHopLe
    su_menh: SoHopLe | None = None
    linh_hon: SoHopLe | None = None
    nhan_cach: SoHopLe | None = None


class CapSoInput(BaseModel):
    a: BoSo
    b: BoSo
    quan_he: QuanHe = "nguoi_yeu"


@app.post("/v1/thanso/cap-so")
def api_cap_so(inp: CapSoInput) -> dict:
    """Hợp đôi từ các con số đã tính (lời mời chỉ mang số, không mang ngày sinh người mời)."""
    return luan_hop_doi_tu_chi_so(inp.a.model_dump(exclude_none=True), inp.b.model_dump(exclude_none=True),
                                  inp.quan_he)


class DoiChieuNamInput(BaseModel):
    """Ngày sinh + tối đa 12 năm có biến cố người dùng muốn đối chiếu. Không lưu."""
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    cac_nam: list[int] = Field(min_length=1, max_length=12)


@app.post("/v1/thanso/doi-chieu-nam")
def api_doi_chieu_nam(inp: DoiChieuNamInput) -> dict:
    """Đặt những năm có biến cố lên trục đời: năm cá nhân, giai đoạn (đỉnh), thử thách, mốc bước ngoặt."""
    from app.calc import thanso_dong_doi
    from app.luangiai.thanso import _nhan_moc
    try:
        _dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError:
        raise loi_http.loi(422, "ngay_sinh_khong_ton_tai", "Ngày sinh không tồn tại")
    ra = []
    for n in inp.cac_nam:
        if n < inp.nam or n > inp.nam + 120:
            raise loi_http.loi(422, "nam_ngoai_doi", "Năm {nam} nằm ngoài đời người này", nam=n)
        r = thanso_dong_doi.doi_chieu_nam(inp.ngay, inp.thang, inp.nam, n)
        ra.append({**r,
                   "nghia_nam": kb_store.nghia_nam_ca_nhan(r["nam_ca_nhan"]),
                   "nghia_dinh": kb_store.nghia_dinh_cao(r["so_dinh"]),
                   "nghia_thu_thach": kb_store.nghia_thu_thach(r["thu_thach"]),
                   "nhan_moc": [_nhan_moc(m, r["so_dinh"]) for m in r["moc"]]})
    return {
        "engine_version": ENGINE_VERSION,
        "cac_nam": ra,
        "cach_doc": L("ts.api.doi_chieu_nam.cach_doc",
                      "Mỗi năm được đặt lên nhịp số của bạn. Nếu nhiều biến cố rơi đúng năm mở/khép chu kỳ hay năm "
                      "chuyển giai đoạn, đó là một mẫu hình để bạn tự ngẫm — nếu không trùng, con số chưa nói gì về "
                      "những biến cố đó. Năm theo mốc dương lịch; mốc sinh nhật được ghi kèm."),
    }


class ChuKyInput(BaseModel):
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    tu_nam: int = Field(ge=1900, le=2100)
    den_nam: int = Field(ge=1900, le=2100)
    quy_uoc_duong_doi: Literal["tong_het", "tung_phan"] = "tong_het"

    @field_validator("den_nam")
    @classmethod
    def khoang_hop_le(cls, v: int, info) -> int:
        tu = info.data.get("tu_nam")
        if tu is not None and (v < tu or v - tu > 30):
            raise ValueError("Khoảng năm không hợp lệ (tối đa 30 năm)")
        return v


class HomNayInput(BaseModel):
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    ngay_xem: _dt.date | None = None     # trống = hôm nay theo giờ Việt Nam
    y_dinh: list[str] = Field(default_factory=list, max_length=11)   # HN-2: mã ý định chọn sẵn
    du_dinh: str | None = Field(default=None, max_length=200)        # HN-2: câu gõ tay — chỉ nhận diện, không lưu


@app.post("/v1/thanso/hom-nay")
def api_hom_nay(inp: HomNayInput) -> dict:
    """HN-1 — "Hôm nay của bạn": ngày/tháng/năm cá nhân + âm lịch, can chi ngày + câu tự soi + ngày mai."""
    try:
        _dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError:
        raise loi_http.loi(422, "ngay_khong_ton_tai", "Ngày không tồn tại")
    ngay_xem = inp.ngay_xem or _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=7))).date()
    return {"engine_version": ENGINE_VERSION, **hom_nay.the_hom_nay(inp.ngay, inp.thang, inp.nam, ngay_xem,
                                                                          inp.y_dinh, inp.du_dinh)}


class TuanInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    ngay_xem: _dt.date | None = None     # trống = hôm nay theo giờ Việt Nam
    gioi_tinh: Literal["nam", "nu"] | None = None   # chỉ để biết mệnh quái cho dòng phong thuỷ tháng (không bắt buộc)


@app.post("/v1/thanso/tuan")
def api_tuan(inp: TuanInput) -> dict:
    """BT-UI đợt 2 — "Tuần này của bạn": bảy ngày + tối đa ba ngày đáng để ý (ngày cá nhân × hoàng lịch theo tuổi)."""
    from app.luangiai import tuan_hai_nguoi  # noqa: PLC0415
    try:
        _dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError:
        raise loi_http.loi(422, "ngay_khong_ton_tai", "Ngày không tồn tại")
    return {"engine_version": ENGINE_VERSION, **tuan_hai_nguoi.tuan(inp.ngay, inp.thang, inp.nam, inp.ngay_xem or config.hom_nay_vn(), inp.gioi_tinh)}


class HomNayHaiInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    # Người thứ hai: chỉ ngày + tháng sinh; năm chỉ cần khi nhập âm lịch (để đổi sang dương). Không tên, không lưu.
    kia_ngay: int = Field(ge=1, le=31)
    kia_thang: int = Field(ge=1, le=12)
    kia_nam: int | None = Field(default=None, ge=1900, le=2100)
    kia_lich: Literal["duong", "am"] = "duong"
    kia_nhuan: bool = False
    kia_vung: Literal["north", "south"] | None = None      # chỉ để đổi ngày âm theo đúng lịch lá số của người đó
    kia_lich_am: Literal["viet", "trung"] | None = None
    quan_he: str | None = Field(default=None, pattern=r"^[a-z_]{2,20}$")
    ngay_xem: _dt.date | None = None


@app.post("/v1/thanso/hom-nay-hai")
def api_hom_nay_hai(inp: HomNayHaiInput) -> dict:
    """BT-UI đợt 2 — "Hôm nay của hai người": ngày cá nhân của hai người + một việc nên làm cùng (không chấm điểm)."""
    from app.luangiai import tuan_hai_nguoi  # noqa: PLC0415
    try:
        _dt.date(2000, inp.thang, inp.ngay)
        kq = tuan_hai_nguoi.hai_nguoi(inp.ngay, inp.thang, inp.kia_ngay, inp.kia_thang, inp.ngay_xem or config.hom_nay_vn(),
                                      quan_he=inp.quan_he, kia_lich=inp.kia_lich, kia_nam=inp.kia_nam, kia_nhuan=inp.kia_nhuan,
                                      kia_vung=inp.kia_vung, kia_lich_am=inp.kia_lich_am)
    except ValueError:
        raise loi_http.loi(422, "ngay_sinh_khong_hop_le", "Ngày sinh không hợp lệ")
    return {"engine_version": ENGINE_VERSION, **kq}


class NhipInput(BaseModel):
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    ngay_xem: _dt.date | None = None     # trống = hôm nay theo giờ Việt Nam


@app.post("/v1/thanso/nhip")
def api_nhip(inp: NhipInput) -> dict:
    """NHIP-1 — nhịp cá nhân gọn (ngày · tháng · tháng tới · năm còn N ngày · năm tới) cho trang chủ, /ban-than, thẻ chia sẻ."""
    try:
        _dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError:
        raise loi_http.loi(422, "ngay_khong_ton_tai", "Ngày không tồn tại")
    ngay_xem = inp.ngay_xem or _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=7))).date()
    return {"engine_version": ENGINE_VERSION, **nhip.nhip_ca_nhan(inp.ngay, inp.thang, inp.nam, ngay_xem)}


@app.post("/v1/thanso/chu-ky")
def api_chu_ky(inp: ChuKyInput) -> dict:
    """Bảng năm cá nhân, đỉnh cao, thử thách — để đối chiếu hồi tố."""
    try:
        _dt.date(inp.nam, inp.thang, inp.ngay)
    except ValueError:
        raise loi_http.loi(422, "ngay_khong_ton_tai", "Ngày không tồn tại")
    dd = thanso.duong_doi(inp.ngay, inp.thang, inp.nam, inp.quy_uoc_duong_doi)
    return {
        "engine_version": ENGINE_VERSION,
        "ngay_sinh": f"{inp.ngay:02d}/{inp.thang:02d}/{inp.nam}",
        "duong_doi": dd,
        "dinh_cao": thanso.dinh_cao(inp.ngay, inp.thang, inp.nam, dd),
        "thu_thach": thanso.thu_thach(inp.ngay, inp.thang, inp.nam),
        "bang_nam_ca_nhan": thanso.chu_ky_9_nam(
            inp.ngay, inp.thang, inp.nam, inp.tu_nam, inp.den_nam
        ),
        "trung_chu_ky": thanso.so_nguoi_trung_chu_ky(),
        "canh_bao": [
            L("ts.api.chu_ky.canh_bao", "Chu kỳ 9 năm là TIỀN ĐỊNH từ ngày+tháng sinh — nó không phải dự báo, "
              "mà là một mẫu hình lặp có thể ĐỐI CHIẾU HỒI TỐ với đời thực.")
        ],
    }


# --------------------------------------------------------------------------- #
# Nền thời gian — dùng chung cho tử vi / bát tự về sau
# --------------------------------------------------------------------------- #
class TimebaseInput(BaseModel):
    ngay: int = Field(ge=1, le=31)
    thang: int = Field(ge=1, le=12)
    nam: int = Field(ge=1900, le=2100)
    gio: int = Field(ge=0, le=23)
    phut: int = Field(ge=0, le=59, default=0)
    vung: Region = Field(description="north | south — theo NƠI SINH")
    do_tin_gio: HourConfidence = HourConfidence.EXACT


@app.post("/v1/timebase/resolve")
def api_timebase(inp: TimebaseInput) -> dict:
    """Quy đổi giờ đồng hồ lúc sinh → giờ kinh tuyến lịch, kèm mọi cờ cảnh báo.

    Đây là hiện thân của cổng G0: mọi hiệu chỉnh phải được PHƠI RA cho người
    dùng xác nhận, không được âm thầm áp dụng.
    """
    try:
        clock_dt = _dt.datetime(inp.nam, inp.thang, inp.ngay, inp.gio, inp.phut)
    except ValueError:
        raise loi_http.loi(422, "ngay_gio_khong_ton_tai", "Ngày giờ không tồn tại")

    kq = timebase.to_calendar_time(clock_dt, inp.vung)

    flags: list[dict] = []
    if kq.clock_offset != config.CALENDAR_MERIDIAN_TZ:
        flags.append({
            "loai": "tz_adjusted",
            "chi_tiet": L("timebase.tz_adjusted",
                          f"Đồng hồ lúc sinh chạy UTC+{kq.clock_offset:g}; giờ theo "
                          f"kinh tuyến lịch (UTC+7) là "
                          f"{kq.calendar_dt.strftime('%H:%M ngày %d/%m/%Y')}.",
                          utc=f"{kq.clock_offset:g}", gio=kq.calendar_dt.strftime("%H:%M"),
                          ngay=kq.calendar_dt.strftime("%d/%m/%Y")),
        })
    if kq.tz_disputed:
        flags.append({
            "loai": "tz_disputed",
            "chi_tiet": L("timebase.tz_disputed", "Ngày sinh nằm trong giai đoạn các nguồn sử liệu về múi giờ "
                          "mâu thuẫn. Kết quả cần được đối chiếu cả hai giả thiết."),
        })
    if timebase.sat_bien_gio_ty(kq.calendar_dt):
        flags.append({
            "loai": "ty_edge",
            "chi_tiet": L("timebase.ty_edge", "Giờ sinh sát ranh giới giờ Tý (23:00–00:59) — trụ ngày "
                          "nhạy với sai số vài phút."),
        })
    if inp.do_tin_gio is not HourConfidence.EXACT:
        flags.append({
            "loai": "hour_confidence",
            "chi_tiet": L("timebase.hour_confidence", f"Độ tin giờ sinh: {inp.do_tin_gio.value}. Nên đối chiếu "
                          "các canh giờ lân cận thay vì tin một lá số duy nhất.", muc=inp.do_tin_gio.value),
        })

    ngay_cc: str | None = None
    if config.TY_BOUNDARY_POLICY is not None:
        ngay_cc = timebase.ngay_can_chi(kq.calendar_dt).isoformat()

    return {
        "engine_version": ENGINE_VERSION,
        "dong_ho_luc_sinh": clock_dt.isoformat(),
        "mui_gio_dong_ho": kq.clock_offset,
        "gio_kinh_tuyen_lich": kq.calendar_dt.isoformat(),
        "ngay_can_chi": ngay_cc,
        "ty_boundary_policy": (config.TY_BOUNDARY_POLICY.value
                               if config.TY_BOUNDARY_POLICY else None),
        "co_canh_bao": flags,
    }
