// CMS-10 — mở đúng tab và cuộn tới ô có mã `o` (lib/o-chu.ts). Payload không có API chuyển tab nên bấm chính nút tab.
const TAB: [RegExp, string][] = [
  [/^(h1|loi_dan)$/, "Đầu trang"], [/^(tieu_de_seo|mo_ta_seo|anh_chia_se)$/, "SEO"], [/^(doan|hoi_dap|lien_ket)$/, "Giới thiệu & hỏi đáp"],
  [/^muc:/, "Mục văn bản"], [/^chu:/, "Chữ trên trang"], [/^hinh:/, "Hình trên trang"], [/^khoi_/, "Khối thêm"], [/^loi_di_tiep$/, "Lối đi tiếp"],
];
const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));

function tim(o: string, hang: number): HTMLElement | null {
  if (o.startsWith("chu:")) return document.getElementById(`chu-${o.slice(4)}`);
  if (o.startsWith("hinh:")) return document.querySelector<HTMLElement>(`[data-testid="hinh-tren-trang"] [data-khoa="${CSS.escape(o.slice(5))}"]`);
  if (o.startsWith("muc:")) return (hang >= 0 ? document.getElementById(`muc-row-${hang}`) : null) ?? document.getElementById("field-muc");
  return document.getElementById(`field-${o}`);
}

/** `hang`: vị trí dòng trong mảng (mục văn bản). Trả false nếu không thấy ô. */
export async function moO(o: string, hang = -1): Promise<boolean> {
  const ten = TAB.find(([re]) => re.test(o))?.[1];
  window.dispatchEvent(new CustomEvent("hbt:bo-loc-chu"));   // ô tìm ở tab Chữ trên trang đang lọc thì ô đích có thể bị ẩn
  for (let i = 0; i < 40; i++) {
    const nut = [...document.querySelectorAll<HTMLButtonElement>(".tabs-field__tab-button")].find((b) => ten && b.textContent?.trim().startsWith(ten));
    if (nut && !nut.className.includes("--active")) nut.click();
    const x = tim(o, hang);
    if (x && x.getClientRects().length) {
      x.closest("details")?.setAttribute("open", "");
      x.scrollIntoView({ block: "center" });
      const nhap = x.matches("input,textarea,select") ? x : x.querySelector<HTMLElement>("input,textarea");
      nhap?.focus({ preventScroll: true });
      const vo = (x.closest("[data-khoa]") ?? x.closest(".field-type") ?? x) as HTMLElement;
      // Payload tải "tab mở lần trước" sau khi trang hiện, có thể nhảy khỏi tab vừa mở → còn thấy ô thì mới coi là xong.
      if (ten && i < 38) { await cho(400); if (!x.isConnected || !x.getClientRects().length) continue; }
      vo.classList.remove("hbt-nhay"); void vo.offsetWidth; vo.classList.add("hbt-nhay");
      return true;
    }
    await cho(100);
  }
  return false;
}

/** Mã ô của phần tử đang được gõ (để khung xem trực tiếp sáng đúng câu). */
export function maOCua(e: Element | null): string | null {
  const id = e?.id ?? "";
  if (id.startsWith("chu-")) return `chu:${id.slice(4)}`;
  const m = /^field-(h1|loi_dan|tieu_de_seo|mo_ta_seo)$/.exec(id);
  return m ? m[1]! : null;
}
