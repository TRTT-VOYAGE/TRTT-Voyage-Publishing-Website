"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "..", "ashes-king-command-center.html"), "utf8");
const homepage = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test("Ashes King page uses public GitHub API endpoints and displays only public telemetry", () => {
  assert.match(html, /const API="https:\/\/api\.github\.com"/);
  assert.match(html, /API\+"\/users\/TRTT-VOYAGE"/);
  assert.match(html, /API\+"\/users\/TRTT-VOYAGE\/events\/public\?per_page=5"/);
  assert.match(html, /public_repos/);
  assert.match(html, /followers/);
});

test("public GitHub polling stays below the unauthenticated hourly request budget", () => {
  assert.match(html, /setInterval\(sync,300000\)/);
  assert.match(html, /refreshes every 5 minutes/);
});

test("page does not mislabel every GitHub event as automated GitOps", () => {
  assert.match(html, /not assumed to be automated/);
  assert.match(html, /not a complete audit log/);
});

test("audio starts only from an explicit user click and has a stop control", () => {
  assert.match(html, /drum-btn.*addEventListener\("click"/s);
  assert.match(html, /STOP WAR DRUMS/);
  assert.doesNotMatch(html, /autoplay/i);
});

test("terminal renders untrusted input as text, not HTML", () => {
  assert.match(html, /document\.createTextNode/);
  assert.doesNotMatch(html, /terminal\.innerHTML/);
});

test("page includes accessible labels and reduced-motion support", () => {
  assert.match(html, /aria-live/);
  assert.match(html, /prefers-reduced-motion/);
});

test("TRTT Voyage homepage exposes a direct navigation link to the ASHES KING command center", () => {
  assert.ok(homepage.includes('href="/ashes-king-command-center.html"'));
});

test("GitHub Pages explicit public allowlist includes the ASHES KING command-center page", () => {
  const pagesBuild = fs.readFileSync(path.join(__dirname, "..", "scripts", "build-github-pages.js"), "utf8");
  assert.ok(pagesBuild.includes("'ashes-king-command-center.html'"));
});
