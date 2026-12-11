import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalKhac } from "./canonical-khac.ts";

test("canonical về trang khác → true; trống / tự trỏ → false", () => {
  assert.equal(canonicalKhac({ slug: "than-so-hoc-so-7", canonical: "https://hieuban.com/than-so/y-nghia-so/so-7" }), true);
  assert.equal(canonicalKhac({ slug: "than-so-hoc-so-7", canonical: "" }), false);
  assert.equal(canonicalKhac({ slug: "than-so-hoc-so-7", canonical: "https://hieuban.com/blog/than-so-hoc-so-7/" }), false);
  assert.equal(canonicalKhac({ slug: "x", canonical: null }), false);
});
