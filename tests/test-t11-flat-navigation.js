"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");

function decodeHtmlEntities(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function findPrimaryNavigation(source) {
  const navStart = source.indexOf('<nav class="main-nav" id="primary-nav"');
  assert.notEqual(navStart, -1, "primary navigation must exist");

  const navEnd = source.indexOf("</nav>", navStart);
  assert.notEqual(navEnd, -1, "primary navigation must have a closing tag");

  return source.slice(navStart, navEnd + "</nav>".length);
}

const nav = findPrimaryNavigation(html);
const anchorPattern = /<a\b([^>]*)>([^<]*(?:<[^>]+>[^<]*)*)<\/a>/gi;
const links = Array.from(nav.matchAll(anchorPattern));

function getAttribute(anchorAttributes, name) {
  const match = anchorAttributes.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"));
  return match ? decodeHtmlEntities(match[1]) : null;
}

const labels = links.map(([, , content]) => decodeHtmlEntities(content.replace(/<[^>]*>/g, "")).trim());
const hrefs = links.map(([, attributes]) => getAttribute(attributes, "href"));

assert.deepEqual(labels, [
  "Home",
  "News",
  "Flights",
  "Passenger Rights",
  "Explore",
  "About",
  "Travel Tools ↗"
]);
assert.equal(links.length, 7, "primary menu must stay compact");
assert.ok(
  hrefs.includes("https://trttvoyage.vercel.app/?marker=787950"),
  "existing Travel Tools URL and marker must be preserved"
);
assert.match(html, /aria-controls="primary-nav"/, "mobile toggle must still control the menu");
assert.match(html, /id="ride-stay"/, "secondary travel destinations remain reachable in page content");
assert.match(html, /id="experiences"/, "experience destination remains reachable in page content");
assert.match(html, /id="sanluri"/, "local diary remains reachable in page content");

console.log("PASS: compact seven-link primary navigation preserves the tools destination and secondary travel sections.");
