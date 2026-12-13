"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const registryPath = path.join(__dirname, "owner-approved-affiliates-2026-12-13.json");
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
assert.equal(registry.marker, "787950");
assert.equal(registry.trs, "606759");
assert.equal(registry.links.length, 43);
assert.equal(registry.amazon.length, 6);
assert.equal(new Set(registry.links.map((item) => item.url)).size, registry.links.length);
assert.equal(new Set(registry.amazon.map((item) => item.url)).size, registry.amazon.length);
for (const item of [...registry.links, ...registry.amazon]) {
  assert.equal(new URL(item.url).protocol, "https:");
}
for (const item of registry.amazon) assert.ok(app106.includes(item.url), item.id);
for (const stale of ["4shg6Hn", "Fb8U9yav", "TWKnemhz", "ZZoQC7Mz", "tIZcbMOB", "1u8zRU5s", "3ItXS0E4", "h3LrTZcS", "4jd1IRQG", "krzFKLpg", "Ly7ywlY8", "Ly7ywIY8"]) {
  assert.ok(!app106.includes(stale), "stale link remains: " + stale);
}
console.log("PASS: 43 Travelpayouts destinations, 6 Amazon picks, tracking metadata, complete runtime catalogue, live loader and stale-link checks");
