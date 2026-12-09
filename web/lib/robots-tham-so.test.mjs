// SEO-SR: link nội bộ có tham số phải được phân loại (chặn / giữ có lý do) — chặn tái phát lỗi "URL trùng" kiểu /co-van?cau=.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { dongChanThamSo, THAM_SO_CHAN, THAM_SO_CHAN_MOI_TRANG, THAM_SO_GIU } from "./robots-tham-so.ts";

const GOC = new URL("..", import.meta.url).pathname;
// Đường dẫn đã chặn cả trang trong robots.ts (CHAN) hoặc không phải trang HTML — không cần phân loại tham số.
const BO_QUA = /^\/(api|og|the|md|_next|v1|khung|dang-nhap|tai-khoan|quan-tri|auth|chia-se|qua|li-xi)(\/|$)|^\/(nap-sao|ban-than)\/|^\/en\/(sign-in|account)(\/|$)/;

function* tep(d) {
  for (const t of readdirSync(d)) {
    const p = join(d, t);
    if (statSync(p).isDirectory()) { if (!/node_modules|\.next/.test(p)) yield* tep(p); }
    else if (/\.(tsx?|json)$/.test(t) && !/\.test\./.test(t)) yield p;
  }
}

test("mọi link nội bộ có tham số đã được phân loại", () => {
  const chan = new Set(THAM_SO_CHAN.map(([a, b]) => `${a} ${b}`));
  const thieu = new Set();
  for (const thuMuc of ["app", "components", "lib"]) {
    for (const p of tep(join(GOC, thuMuc))) {
      for (const m of readFileSync(p, "utf8").matchAll(/["`](\/[a-z0-9/._-]*)\?([a-z_]+)=/g)) {
        const [, duong, ts] = m;
        if (BO_QUA.test(duong) || duong === "/a/b" || duong === "/pulls") continue;
        if (chan.has(`${duong} ${ts}`) || THAM_SO_GIU[ts] || THAM_SO_CHAN_MOI_TRANG.includes(ts)) continue;
        thieu.add(`${duong}?${ts}= (${p.slice(GOC.length)})`);
      }
    }
  }
  assert.deepEqual([...thieu], [], "Thêm vào THAM_SO_CHAN (trạng thái giao diện) hoặc THAM_SO_GIU (có lý do) ở lib/robots-tham-so.ts");
});

test("dòng robots không bao giờ chặn ảnh /og hay ?tu=", () => {
  const d = dongChanThamSo();
  assert.ok(d.includes("/co-van?cau=") && d.includes("/co-van?*&cau="));
  for (const x of d) {
    assert.ok(!/[?&]tu=$/.test(x), x);
    if (x.startsWith("/*")) assert.ok(THAM_SO_CHAN_MOI_TRANG.some((t) => x.endsWith(`${t}=`)), x);
  }
  // Ảnh /og dùng các tham số này — luật chung cho mọi trang không được trùng.
  for (const og of ["tieu_de", "mang", "nam", "khung", "kieu", "so", "lang"]) assert.ok(!THAM_SO_CHAN_MOI_TRANG.includes(og), og);
});
