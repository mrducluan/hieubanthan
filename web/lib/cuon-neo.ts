"use client";
// NEO-1 — trang có hồ sơ dựng dần (bài luận, bản đồ… tải xong sau lại đẩy khối phía dưới xuống), nên cuộn tới #neo MỘT lần là
// lệch hàng nghìn px. `giuNeo` cuộn tới khối rồi giữ khối ở đầu màn hình mỗi khi chiều cao trang đổi, dừng ngay khi người dùng
// chạm / cuộn / bấm phím, hoặc sau `toiDa` ms. Trả hàm dừng.
let dungTruoc: (() => void) | null = null;

export function giuNeo(el: Element, toiDa = 20_000): () => void {
  dungTruoc?.();                                        // chỉ một neo được giữ mỗi lúc
  const toi = () => { if (el.isConnected) el.scrollIntoView({ behavior: "instant", block: "start" }); };
  const ro = new ResizeObserver(toi);
  const SK = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const dung = () => {
    ro.disconnect(); window.clearTimeout(hen);
    SK.forEach((s) => window.removeEventListener(s, dung));
    if (dungTruoc === dung) dungTruoc = null;
  };
  const hen = window.setTimeout(dung, toiDa);
  dungTruoc = dung;
  SK.forEach((s) => window.addEventListener(s, dung, { passive: true }));
  toi();
  ro.observe(document.body);
  return dung;
}
