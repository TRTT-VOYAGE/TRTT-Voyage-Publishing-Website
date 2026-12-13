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
for (const item of registry.links) {
  assert.equal(item.marker, "787950");
  assert.equal(item.trs, "606759");
  if (item.tracking_url) {
    const tracking = new URL(item.tracking_url);
    assert.equal(tracking.hostname, "tp.media");
    assert.equal(tracking.searchParams.get("marker"), "787950");
    assert.equal(tracking.searchParams.get("trs"), "606759");
  }
}
const app106 = fs.readFileSync(path.join(__dirname, "trtt-app-106.js"), "utf8");
const loader = fs.readFileSync(path.join(__dirname, "trtt-loader.js"), "utf8");
assert.ok(loader.includes("@main/trtt-control/"), "Blogger loader must load the current main-branch assets");
assert.ok(loader.includes("106-affiliate-refresh-20261213"), "Blogger loader cache version must be refreshed");
for (const item of registry.links) {
  if (["aviasales", "klook", "yesim", "kiwitaxi", "localrent", "welcome-pickups", "tiqets", "airalo", "gettransfer", "drimsim", "getrentacar", "gocity", "economybookings", "bikesbooking", "qeeq", "wegotrip", "autoeurope", "radicalstorage", "intui", "compensair", "saily", "kkday"].includes(item.id)) {
    assert.ok(app106.includes(item.url), "runtime partner link missing: " + item.id);
  }
}
for (const item of registry.amazon) assert.ok(app106.includes(item.url), item.id);
for (const stale of ["4shg6Hn", "Fb8U9yav", "TWKnemhz", "ZZoQC7Mz", "tIZcbMOB", "1u8zRU5s", "3ItXS0E4", "h3LrTZcS", "4jd1IRQG", "krzFKLpg", "Ly7ywlY8", "Ly7ywIY8"]) {
  assert.ok(!app106.includes(stale), "stale link remains: " + stale);
}
console.log("PASS: 43 Travelpayouts links, 6 Amazon picks, tracking metadata, runtime destinations, live main-branch loader and stale-link checks");
