"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist-pages");
const registry = JSON.parse(fs.readFileSync(path.join(root, "public-spider-web.json"), "utf8"));

test("GitHub Pages build pre-renders every public Spider Web repository safely", () => {
  const build = spawnSync(process.execPath, ["scripts/build-github-pages.js"], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, GITHUB_REPOSITORY: "TRTT-VOYAGE/TRTT-Voyage-Publishing-Website" }
  });

  assert.equal(build.status, 0, build.stderr || build.stdout);
  const html = fs.readFileSync(path.join(output, "spider-web.html"), "utf8");
  const articles = [...html.matchAll(/<article class="repo(?: primary)?" data-repo-id="([^"]+)">([\s\S]*?)<\/article>/g)];
  const renderedIds = articles.map(match => match[1]);

  assert.equal(articles.length, registry.nodes.length, "one static card must exist for every registry node");
  assert.match(html, new RegExp("<title>TRTT Voyage Public Spider Web \\| " + registry.nodes.length + " Public Repositories</title>"),
    "page title must use the live public registry count");
  assert.match(html, new RegExp('<strong id="public-count">' + registry.nodes.length + '</strong>'),
    "no-JavaScript repository statistic must use the registry count");
  assert.match(html, new RegExp('<strong id="edge-count">' + registry.edges.length + '</strong>'),
    "no-JavaScript navigation statistic must use the registry edge count");
  assert.equal(new Set(renderedIds).size, renderedIds.length, "static repository cards must be unique");

  for (const node of registry.nodes) {
    assert.ok(renderedIds.includes(node.id), "missing static card: " + node.id);
    const card = articles.find(match => match[1] === node.id)[2];
    assert.ok(card.includes('href="' + node.url + '"'), "card must link to its canonical public repository: " + node.id);
    assert.ok(card.includes('rel="noopener noreferrer"'), "external repository links must be isolated: " + node.id);
  }

  const primary = articles.find(match => match[1] === "TRTT-VOYAGE/TRTT-LOOP-BOSS-CRM");
  assert.ok(primary, "primary TRTT LOOP BOSS CRM product card must be pre-rendered");
  assert.match(primary[0], /class="repo primary"/, "TRTT LOOP BOSS CRM must retain primary-product emphasis");
  assert.match(html, /aria-label="Search public repositories"/, "accessible search control must remain");
  assert.match(html, /aria-label="Filter by project category"/, "accessible category filter must remain");
  assert.match(html, /fetch\('public-spider-web\.json'/, "client-side enhancement must retain registry fetch");
  assert.doesNotMatch(html, /<script[^>]*data-repo-id=/i, "repository metadata must not become executable script markup");
});
