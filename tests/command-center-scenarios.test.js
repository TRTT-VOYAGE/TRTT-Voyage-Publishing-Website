"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { runScenario, safeArticleUrl, normalizeEntry, cleanText } = require("../lib/command-center/scenarios");

function feedResponse(source, entries = []) {
  return {
    ok: true,
    json: async () => ({ feed: { entry: entries.map((entry, index) => ({
      id: { $t: source + "-" + index },
      title: { $t: entry.title },
      summary: { $t: entry.summary || "A verified source summary." },
      published: { $t: "2026-12-08T08:00:00.000Z" },
      link: [{ rel: "alternate", href: entry.url }]
    })) } })
  };
}

function fakeFetch() {
  const responses = [
    feedResponse("trtt", [{ title: "TRTT update", url: "https://trttvoyage.blogspot.com/2026/12/update.html" }]),
    feedResponse("news", [{ title: "News update", url: "https://trttnews24bd.blogspot.com/2026/12/news.html" }])
  ];
  return async () => responses.shift();
}

test("feed text sanitizer removes malformed script/style closers and does not decode markup", () => {
  assert.equal(cleanText("before<script>alert(1)</script >after"), "before after");
  assert.equal(cleanText("before<script>alert(1)</script \t\n bar>after"), "before after");
  assert.equal(cleanText("before<style>body{display:none}</style >after"), "before after");
  assert.equal(cleanText("&lt;script&gt;alert(1)&lt;/script&gt; &amp; safe"), "script alert(1) /script safe");
});

test("Blogger feed parser accepts only approved HTTPS Blogger/TRTT article URLs", () => {
  assert.equal(safeArticleUrl({ link: [{ rel: "alternate", href: "https://evil.example/post" }] }), "");
  assert.equal(safeArticleUrl({ link: [{ rel: "alternate", href: "javascript:alert(1)" }] }), "");
  assert.equal(safeArticleUrl({ link: [{ rel: "alternate", href: "https://trttvoyage.blogspot.com/post" }] }), "https://trttvoyage.blogspot.com/post");
  assert.equal(normalizeEntry({ id: { $t: "x" }, link: [{ rel: "alternate", href: "https://trttvoyage.blogspot.com/post" }] }, "TRTT").title, "Untitled article");
});

test("News click fetches feeds, does not publish or message without integrations, and records Sheets receipt", async () => {
  let audit = 0;
  const result = await runScenario("news", {}, {
    fetchFn: fakeFetch(),
    auditFn: async () => { audit += 1; }
  });
  assert.equal(result.status, "PARTIAL");
  assert.equal(result.steps.find((x) => x.id === "fetch").status, "PASS");
  assert.equal(result.steps.find((x) => x.id === "publish").status, "BLOCKED");
  assert.equal(result.steps.find((x) => x.id === "whatsapp").status, "BLOCKED");
  assert.equal(result.steps.find((x) => x.id === "sheet").status, "PASS");
  assert.equal(audit, 1);
});

test("News reports Sheet blocked when audit integration is not configured", async () => {
  const result = await runScenario("news", {}, { fetchFn: fakeFetch() });
  assert.equal(result.steps.find((x) => x.id === "sheet").status, "BLOCKED");
});

test("PRAN click calculates bill and VAT but never sends WhatsApp", async () => {
  const result = await runScenario("pran", {
    customerName: "Test Customer",
    taxPercent: 10,
    currency: "EUR",
    items: [{ description: "Service", quantity: 2, unitPrice: 10 }]
  });
  assert.equal(result.status, "PARTIAL");
  assert.equal(result.output.invoice.subtotal, 20);
  assert.equal(result.output.invoice.tax, 2);
  assert.equal(result.output.invoice.total, 22);
  assert.equal(result.steps.find((x) => x.id === "whatsapp").status, "BLOCKED");
});

test("PRAN requires a customer and at least one invoice line", async () => {
  const result = await runScenario("pran", {});
  assert.equal(result.steps.find((x) => x.id === "bill").status, "BLOCKED");
  assert.equal(result.steps.find((x) => x.id === "vat").status, "BLOCKED");
  assert.equal(result.status, "BLOCKED");
});

test("PRAN blocks missing VAT, quantity or unit price instead of silently treating them as zero", async () => {
  const missingVat = await runScenario("pran", { customerName: "Test", items: [{ description: "Service", quantity: 1, unitPrice: 10 }] });
  assert.equal(missingVat.steps.find((x) => x.id === "bill").status, "BLOCKED");
  const missingQty = await runScenario("pran", { customerName: "Test", taxPercent: 10, items: [{ description: "Service", unitPrice: 10 }] });
  assert.equal(missingQty.steps.find((x) => x.id === "bill").status, "BLOCKED");
});

test("TRTT route rejects impossible calendar dates", async () => {
  const result = await runScenario("voyage", { origin: "Cagliari", destination: "Rome", departureDate: "2026-02-31" });
  assert.equal(result.steps.find((x) => x.id === "route").status, "BLOCKED");
});

test("TRTT route validates route details but gates deployment and bulk WhatsApp", async () => {
  const result = await runScenario("voyage", {
    origin: "Cagliari",
    destination: "Rome",
    departureDate: "2026-12-15"
  });
  assert.equal(result.output.routeDraft.destination, "Rome");
  assert.equal(result.steps.find((x) => x.id === "route").status, "PASS");
  assert.equal(result.steps.find((x) => x.id === "deploy").status, "BLOCKED");
  assert.equal(result.steps.find((x) => x.id === "whatsapp").status, "BLOCKED");
});

test("Blog click fetches and prepares a source-linked draft preview but does not publish", async () => {
  const result = await runScenario("blog", {}, { fetchFn: fakeFetch() });
  assert.equal(result.status, "PARTIAL");
  assert.equal(result.steps.find((x) => x.id === "draft").status, "PASS");
  assert.match(result.output.draftPreview.sourceUrl, /^https:\/\//);
  assert.equal(result.steps.find((x) => x.id === "publish").status, "BLOCKED");
});

test("Unknown scenario is rejected", async () => {
  await assert.rejects(() => runScenario("not-a-scenario"), /Unknown scenario/);
});
