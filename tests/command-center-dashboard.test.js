"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("os-ai-command-center.html", "utf8");
const pagesBuild = fs.readFileSync("scripts/build-github-pages.js", "utf8");

test("OS-AI dashboard has GitHub-style top navigation and responsive menu", () => {
  for (const label of ["Repo", "PR", "Issues", "News", "Blog"]) assert.ok(html.includes(">" + label + "</a>"));
  assert.match(html, /aria-controls="primary-nav"/);
  assert.match(html, /nav\.classList\.toggle\("open",open\)/);
});

test("dashboard and static PRAN app are included in the explicit public Pages allowlist", () => {
  assert.ok(pagesBuild.includes("'os-ai-command-center.html'"));
  assert.ok(pagesBuild.includes("['pran-invoice'"));
});

test("workflow canvas contains four connected, evidence-labelled nodes", () => {
  for (const label of ["PR Merge হইলো", "Vercel Deploy", "WhatsApp Message", "Google Sheet"]) assert.ok(html.includes(label));
  assert.match(html, /class="connector"/);
  assert.match(html, /WAITING · PR #212 OPEN/);
  assert.match(html, /NOT DEPLOYED/);
  assert.match(html, /BLOCKED · NOT CONFIGURED/);
  assert.match(html, /NOT VERIFIED LIVE/);
  assert.match(html, /STATIC VIEW · NO ANIMATION/);
  assert.doesNotMatch(html, /@keyframes|animation:\s*[^;]+/);
});

test("news list does not falsely mark the open PR as live or merged", () => {
  assert.match(html, /সংবাদ #১/);
  assert.match(html, /সংবাদ #২/);
  assert.match(html, /OPEN · NOT LIVE/);
  assert.match(html, /NOT DEPLOYED/);
  assert.doesNotMatch(html, /PR #212[^<]*Merged|সংবাদ #\d[^<]*Live/);
});

test("README-style article has readable text and working invoice/read-more actions", () => {
  assert.match(html, /class="article"/);
  assert.match(html, /line-height:1\.85/);
  assert.match(html, /href="\/pran-invoice\/"[^>]*>বিল বানাও/);
  assert.match(html, /href="https:\/\/github\.com\/TRTT-VOYAGE\/TRTT-Voyage-Publishing-Website\/pull\/212"[^>]*>আরো পড়ো/);
});
