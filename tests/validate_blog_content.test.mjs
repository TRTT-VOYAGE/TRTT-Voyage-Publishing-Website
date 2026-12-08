import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateBlogPayload} from "../scripts/validate_blog_content.mjs";

test("current editorial feed satisfies the content contract", async () => {
  const payload = JSON.parse(await readFile("blog.json", "utf8"));
  const result = validateBlogPayload(payload);
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.equal(result.post_count, 22);
});

test("rejects missing required editorial fields and malformed dates", () => {
  const result = validateBlogPayload({posts:[{title:"",html:"body",date:"not-a-date",marker:"1",category:"News"}]});
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes(".title")));
  assert.ok(result.errors.some((error) => error.includes(".date")));
});

test("rejects non-HTTP URLs when optional links are supplied", () => {
  const result = validateBlogPayload({posts:[{title:"Title",html:"body",date:"2026-12-08",marker:"1",category:"News",url:"javascript:alert(1)"}]});
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes(".url")));
});

test("allows absent optional article and image URLs", () => {
  const result = validateBlogPayload({posts:[{title:"Title",html:"body",date:"2026-12-08",marker:"1",category:"News"}]});
  assert.equal(result.valid, true, result.errors.join("\n"));
});
