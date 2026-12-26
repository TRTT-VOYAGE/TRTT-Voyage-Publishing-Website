import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {validateBlogPayload} from "../scripts/validate_blog_content.mjs";

test("current editorial feed satisfies the content contract", async () => {
  const payload = JSON.parse(await readFile("blog.json", "utf8"));
  const result = validateBlogPayload(payload);
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.ok(result.post_count > 0, "editorial feed must contain at least one post");
});

test("rejects missing required editorial fields and malformed dates", () => {
  const result = validateBlogPayload({posts:[{title:"",html:"body",date:"not-a-date",marker:"1",category:"News"}]});
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes(".title")));
  assert.ok(result.errors.some((error) => error.includes(".date")));
});

test("rejects non-HTTP and malformed URLs when optional links are supplied", () => {
  for (const url of ["javascript:alert(1)", "ftp://example.com/image.png", "https://", "https://?missing-host"]) {
    const result = validateBlogPayload({posts:[{title:"Title",html:"body",date:"2026-12-08",marker:"1",category:"News",url}]});
    assert.equal(result.valid, false, url + " must be rejected");
    assert.ok(result.errors.some((error) => error.includes(".url")));
  }
});

test("rejects optional URLs containing embedded credentials", () => {
  for (const url of ["https://user:pass@example.com/article", "http://token@example.com/image.png"]) {
    const result = validateBlogPayload({posts:[{title:"Title",html:"body",date:"2026-12-08",marker:"1",category:"News",url}]});
    assert.equal(result.valid, false, "credential-bearing URL must be rejected");
    assert.ok(result.errors.some((error) => error.includes(".url")));
  }
});

test("accepts valid absolute HTTP(S) URLs", () => {
  const result = validateBlogPayload({posts:[{title:"Title",html:"body",date:"2026-12-08",marker:"1",category:"News",url:"https://example.com/article",imageUrl:"http://example.com/image.png"}]});
  assert.equal(result.valid, true, result.errors.join("\n"));
});

test("allows absent optional article and image URLs", () => {
  const result = validateBlogPayload({posts:[{title:"Title",html:"body",date:"2026-12-08",marker:"1",category:"News"}]});
  assert.equal(result.valid, true, result.errors.join("\n"));
});
