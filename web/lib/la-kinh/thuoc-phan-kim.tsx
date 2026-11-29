"use client";
// Thước phóng đại 15° tại sơn Tọa (10 phần × 1,5° · 5 ô Phân Kim Địa bàn × 3,0° · vạch ngưỡng ±3,0° & ±4,5° + dải sai số cảm biến).
// Web CHỈ vẽ từ JSON engine (`KetQuaPhanKimDo`); không tính Phân Kim trên trình duyệt.
import type { KetQuaPhanKimDo } from "@/lib/la-kinh/phan-kim";

export function ThuocPhanKim15({ data, en = false }: { data: KetQuaPhanKimDo; en?: boolean }) {
  const slots = data.nam_phan_kim_son_toa;
  if (!Array.isArray(slots) || slots.length !== 5) return null;

  const x0 = 12;
  const w = 416;
  const xOf = (off: number) => x0 + ((off + 7.5) / 15.0) * w;
  const lech = data.toa_dia_ban.lech_tam_do;
  const err = data.do_tin_cam_bien.sai_so_do;
  const xa = xOf(Math.max(-7.5, lech - err));
  const xb = xOf(Math.min(7.5, lech + err));
  const xCur = xOf(Math.max(-7.5, Math.min(7.5, lech)));

  return (
    <div className="rounded-lg border border-line/70 bg-bg/50 p-2" data-testid="thuoc-phan-kim-15">
      <svg
        viewBox="0 0 440 106"
        className="block h-auto w-full"
        role="img"
        aria-label={en ? "15-degree sitting mountain magnifier with 3° and 4.5° thresholds" : "Thước phóng đại 15° sơn Tọa với vạch 3° và 4,5°"}>
        {/* Dải giao thoa 3.0°–4.5° hai bên */}
        <rect x={xOf(-4.5)} y={16} width={xOf(-3.0) - xOf(-4.5)} height={64} fill="rgba(111,211,160,0.12)" />
        <rect x={xOf(3.0)} y={16} width={xOf(4.5) - xOf(3.0)} height={64} fill="rgba(111,211,160,0.12)" />

        {/* 10 phần (240 Phân Số, 1,5° / phần) */}
        {Array.from({ length: 10 }, (_, idx) => {
          const x = xOf(-7.5 + idx * 1.5);
          const bw = w / 10;
          const active = data.toa_dia_ban.phan_thu_10 === idx + 1;
          return (
            <g key={idx}>
              <rect x={x} y={18} width={bw} height={18}
                fill={active ? "rgba(126,172,255,0.28)" : "transparent"}
                stroke="currentColor" strokeOpacity={0.2} strokeWidth={0.6} />
              <text x={x + bw / 2} y={27} textAnchor="middle" dominantBaseline="central"
                fontSize={8.5} fill="currentColor" opacity={active ? 0.95 : 0.6}>
                {idx + 1}
              </text>
            </g>
          );
        })}

        {/* 5 ô Phân Kim Địa bàn (3,0° / ô) từ Engine */}
        {slots.map((pk, idx) => {
          const x = xOf(-7.5 + idx * 3.0);
          const bw = w / 5;
          const isCur = pk.o_thu === data.toa_dia_ban.phan_kim.o_thu;
          const fill = pk.cat
            ? "rgba(111,211,160,0.26)"
            : pk.loai === "quy_giap_sat"
              ? "rgba(217,151,58,0.22)"
              : "rgba(148,163,184,0.14)";
          return (
            <g key={pk.o_thu}>
              <rect x={x} y={40} width={bw} height={32} rx={3}
                fill={fill}
                stroke={isCur ? "rgb(233,196,106)" : "currentColor"}
                strokeOpacity={isCur ? 0.95 : 0.24}
                strokeWidth={isCur ? 1.8 : 0.7} />
              <text x={x + bw / 2} y={52} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="currentColor">
                {pk.ky_hieu_han} · {pk.ky_hieu_loai_han}
              </text>
              <text x={x + bw / 2} y={64} textAnchor="middle" fontSize={7.8} fill="currentColor" opacity={0.75}>
                {pk.can_chi}
              </text>
            </g>
          );
        })}

        {/* Vạch ngưỡng ±3,0° (Huyền Không Thế Quái) & ±4,5° (Tam Thất) */}
        {[-4.5, -3.0, 0, 3.0, 4.5].map((off) => {
          const x = xOf(off);
          const col = Math.abs(off) === 3.0 ? "rgb(126,172,255)" : Math.abs(off) === 4.5 ? "rgb(196,154,255)" : "currentColor";
          return (
            <g key={off}>
              <line x1={x} y1={14} x2={x} y2={82} stroke={col} strokeOpacity={off === 0 ? 0.4 : 0.85}
                strokeWidth={off === 0 ? 0.9 : 1.2} strokeDasharray={off === 0 ? "2,2" : "3,2"} />
              <text x={x} y={11} textAnchor="middle" fontSize={8.2} fontWeight={600} fill={col}>
                {off === 0 ? "0°" : off > 0 ? `+${off}°` : `${off}°`}
              </text>
            </g>
          );
        })}

        {/* Thanh sai số đo thực tế + kim chỉ tọa độ */}
        <rect x={xa} y={76} width={Math.max(4, xb - xa)} height={7} rx={3.5}
          fill="rgba(217,151,58,0.45)" stroke="rgb(217,151,58)" strokeWidth={0.9} />
        <line x1={xCur} y1={16} x2={xCur} y2={86} stroke="rgb(233,196,106)" strokeWidth={2} />
        <circle cx={xCur} cy={79.5} r={3.5} fill="rgb(233,196,106)" />

        <text x={220} y={99} textAnchor="middle" fontSize={8.2} fill="currentColor" opacity={0.7}>
          {en
            ? `Blue ±3.0°: Xuan Kong Ti Gua · Violet ±4.5°: 3/7 mark · Amber bar: ±${err}° margin`
            : `Xanh ±3,0°: Thế Quái Huyền Không · Tím ±4,5°: Mốc Tam Thất · Thanh cam: Sai số ±${err}°`}
        </text>
      </svg>
    </div>
  );
}
