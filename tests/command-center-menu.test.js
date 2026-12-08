"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("ashes-king-command-center.html", "utf8");

test("Command Center exposes four direct click-to-run scenario menu actions", () => {
  for (const id of ["news", "pran", "voyage", "blog"]) {
    assert.match(html, new RegExp('data-run="' + id + '"'));
    assert.match(html, new RegExp('data-scenario="' + id + '"'));
  }
  assert.match(html, /fetch\("\/api\/command-center\/scenarios"/);
});

test("Scenario menu shows the requested ordered steps under each menu", () => {
  assert.match(html, /Fetch News<\/strong> → Publish Blog → WhatsApp → Sheet/);
  assert.match(html, /Bill<\/strong> → VAT → WhatsApp Bill/);
  assert.match(html, /New Route<\/strong> → Deploy Vercel → WhatsApp 1,200 Users/);
  assert.match(html, /Fetch Posts<\/strong> → Validate Source → Prepare Draft → Publish Blog/);
});

test("Scenario status labels use ON only for running or success and OFF for blocked states", () => {
  assert.match(html, /RUNNING: "ON · RUNNING"/);
  assert.match(html, /SUCCESS: "ON · SUCCESS"/);
  assert.match(html, /PARTIAL: "OFF · PARTIAL"/);
  assert.match(html, /BLOCKED: "OFF · BLOCKED"/);
});

test("Scenario panel does not leak a literal newline escape into rendered HTML", () => {
  assert.ok(!html.includes("\\n<div class=\"grid\">"));
});

test("Owner token is password-only and never stored in browser persistence", () => {
  assert.match(html, /id="scenario-token"[^>]*type="password"/);
  assert.doesNotMatch(html, /localStorage\.(setItem|getItem).*scenario-token/);
});
