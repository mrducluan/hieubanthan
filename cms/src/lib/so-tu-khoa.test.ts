// BV-1 — sổ từ khoá + bộ nhận bài trùng ý định (cửa tự xuất bản NotFair / RankYak).
import assert from "node:assert/strict";
import { test } from "node:test";
import { dauTieuDe, SO_TU_KHOA, SO_TU_KHOA_EN, trungYDinh, tuNoiDung } from "./so-tu-khoa.ts";

test("đầu tiêu đề: phần trước dấu ':' / '?' / gạch, bỏ dấu", () => {
  assert.equal(dauTieuDe("Tử vi là gì? Cấu trúc lá số"), "tu vi la gi");
  assert.equal(dauTieuDe("Lá số tử vi miễn phí: lập trong 1 phút"), "la so tu vi mien phi");
  assert.equal(dauTieuDe("Cách đo hướng nhà — 5 bước"), "cach do huong nha");
});

test("'hướng dẫn' là từ đệm, 'hướng nhà' là từ nội dung", () => {
  assert.deepEqual(tuNoiDung("hướng dẫn lập lá số"), ["lap", "la", "so"]);
  assert.deepEqual(tuNoiDung("xem hướng nhà hợp tuổi"), ["xem", "huong", "nha", "hop", "tuoi"]);
});

test("sổ: mỗi ý định (sau khi bỏ từ đệm) chỉ một chủ", () => {
  const chu = new Map<string, string>();
  for (const [y, c] of Object.entries(SO_TU_KHOA)) {
    const k = tuNoiDung(y).join(" ");
    assert.ok(k, `ý định rỗng: ${y}`);
    if (chu.has(k)) assert.equal(chu.get(k), c, `"${y}" hai chủ: ${chu.get(k)} và ${c}`);
    chu.set(k, c);
  }
});

test("bài mới tranh ý định của trang công cụ / bài trụ → báo trùng", () => {
  assert.equal(trungYDinh({ slug: "x", tieu_de: "Lá số tử vi miễn phí: lập trong 1 phút" }, [])?.chu, "/tu-vi");
  assert.equal(trungYDinh({ slug: "x", tieu_de: "Hướng dẫn cách đo hướng nhà chi tiết" }, [])?.chu, "/blog/cach-do-huong-nha");
  assert.equal(trungYDinh({ slug: "x", tieu_de: "Thần số học là gì? Cẩm nang cho người mới" }, [])?.chu, "/blog/than-so-hoc-la-gi");
});

test("bài trụ không trùng chính nó; bài chỉ CHỨA cụm của ý định khác không trùng", () => {
  assert.equal(trungYDinh({ slug: "than-so-hoc-la-gi", tieu_de: "Thần số học là gì?" }, []), null);
  assert.equal(trungYDinh({ slug: "y", tieu_de: "Cách đọc cung Phu Thê trên lá số tử vi" }, []), null);
});

test("cùng từ khoá chính cụ thể → trùng; từ khoá chung chung không tính", () => {
  const ds = [{ slug: "a", tieu_de: "Một bài khác hẳn", tu_khoa_chinh: "mệnh thuỷ hợp màu gì" }];
  assert.equal(trungYDinh({ slug: "b", tieu_de: "Chọn màu sơn nhà", tu_khoa_chinh: "mệnh thuỷ hợp màu gì" }, ds)?.chu, "/blog/a");
  const ds2 = [{ slug: "a", tieu_de: "Số 7 nói gì", tu_khoa_chinh: "thần số học" }];
  assert.equal(trungYDinh({ slug: "b", tieu_de: "Năm cá nhân 4", tu_khoa_chinh: "thần số học" }, ds2), null);
});

test("đầu tiêu đề gần trùng → trùng; con số khác nhau là chủ đề khác", () => {
  const ds = [{ slug: "a", tieu_de: "Cây phong thuỷ hợp mệnh trong nhà" }];
  assert.equal(trungYDinh({ slug: "b", tieu_de: "Cây phong thuỷ hợp mệnh: chọn sao cho đúng" }, ds)?.chu, "/blog/a");
  const ds2 = [{ slug: "a", tieu_de: "Thần số học số 7" }];
  assert.equal(trungYDinh({ slug: "b", tieu_de: "Thần số học số 9" }, ds2), null);
});

test("BLOG-HOP: cột tiếng Anh — mỗi ý định một chủ, bài Anh tranh công cụ bản Anh bị giữ, bài Việt không đụng sổ Anh", () => {
  const chu = new Map<string, string>();
  for (const [y, c] of Object.entries(SO_TU_KHOA_EN)) {
    const k = tuNoiDung(y, true).join(" ");
    assert.ok(k && c.startsWith("/en/"), y);
    if (chu.has(k)) assert.equal(chu.get(k), c, `"${y}" hai chủ`);
    chu.set(k, c);
  }
  assert.equal(trungYDinh({ slug: "x", ngon_ngu: "en", tieu_de: "Kua Number Calculator: Find Yours Free" }, [])?.chu, "/en/feng-shui");
  assert.equal(trungYDinh({ slug: "x", ngon_ngu: "en", tieu_de: "The Complete Guide to Your BaZi Chart" }, [])?.chu, "/en/bazi");
  // Câu "what is" / "how to" là ý định riêng của blog — không trùng công cụ.
  assert.equal(trungYDinh({ slug: "x", ngon_ngu: "en", tieu_de: "How to Calculate Your Kua Number by Hand" }, []), null);
  assert.equal(trungYDinh({ slug: "what-is-bazi-four-pillars", ngon_ngu: "en", tieu_de: "What Is BaZi? A Plain-English Guide" }, []), null);
  assert.equal(trungYDinh({ slug: "y", ngon_ngu: "en", tieu_de: "What Is BaZi? Four Pillars for Beginners" }, [])?.chu, "/en/blog/what-is-bazi-four-pillars");
  assert.equal(trungYDinh({ slug: "x", tieu_de: "Kua number" }, []), null);
});
