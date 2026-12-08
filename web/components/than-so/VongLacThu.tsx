// Vòng trang trí: 3 vòng tròn + 9 cung lạc thư + 24 vạch — SVG thuần, dùng cho nghi thức và thẻ danh tính.
export function VongLacThu({ className = "", quay = false }: { className?: string; quay?: boolean }) {
  const vach = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <g className={quay ? "origin-center animate-spin-slow" : ""} style={{ transformBox: "fill-box" }}>
        <circle cx="100" cy="100" r="96" fill="none" stroke="rgb(var(--gold) / 0.48)" strokeWidth="1" />
        {vach.map((g) => (
          <line key={g} x1="100" y1="6" x2="100" y2={g % 45 === 0 ? 16 : 11}
            stroke={g % 45 === 0 ? "rgb(var(--gold) / 0.75)" : "var(--chart-axis)"} strokeWidth={g % 45 === 0 ? 1.2 : 0.85} transform={`rotate(${g} 100 100)`} />
        ))}
      </g>
      <circle cx="100" cy="100" r="74" fill="none" stroke="rgb(var(--moon) / 0.38)" strokeWidth="0.9" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="52" fill="none" stroke="rgb(var(--tot) / 0.5)" strokeWidth="1" />
    </svg>
  );
}
