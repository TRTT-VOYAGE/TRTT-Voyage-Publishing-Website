"use strict";

const { calculateInvoice } = require("../../pran-invoice/invoice-core");

const FEEDS = Object.freeze([
  { source: "TRTT Voyage", url: "https://trttvoyage.blogspot.com/feeds/posts/default?alt=json&max-results=20" },
  { source: "TRTT News 24 BD", url: "https://trttnews24bd.blogspot.com/feeds/posts/default?alt=json&max-results=20" }
]);

function cleanText(value, max = 500) {
  return String(value || "")
    .replace(/<script\\b[^>]*>[\\s\\S]*?<\\/script\\s*>/gi, " ")
    .replace(/<style\\b[^>]*>[\\s\\S]*?<\\/style\\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    // Keep entity-encoded markup encoded; never turn feed text back into HTML.
    .replace(/&(?:nbsp|amp|quot|#39|lt|gt);/gi, " ")
    .replace(/&#(?:x[0-9a-f]+|[0-9]+);/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function safeArticleUrl(entry) {
  const links = Array.isArray(entry && entry.link) ? entry.link : [];
  const link = links.find((item) => item && item.rel === "alternate" && typeof item.href === "string");
  if (!link) return "";
  try {
    const url = new URL(link.href);
    const allowed = url.protocol === "https:" &&
      (url.hostname.endsWith(".blogspot.com") || url.hostname === "trttvoyage.com" || url.hostname === "www.trttvoyage.com");
    return allowed ? url.toString() : "";
  } catch {
    return "";
  }
}

function normalizeEntry(entry, source) {
  const url = safeArticleUrl(entry);
  const id = entry && entry.id && entry.id.$t;
  if (!url || !id) return null;
  const content = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || "";
  return {
    id: String(id).slice(0, 300),
    source,
    title: cleanText(entry.title && entry.title.$t, 180) || "Untitled article",
    summary: cleanText(content, 700),
    url,
    published: (entry.published && entry.published.$t) || ""
  };
}

async function fetchBloggerPosts(fetchFn = fetch) {
  const batches = await Promise.all(FEEDS.map(async (feed) => {
    const response = await fetchFn(feed.url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(feed.source + " feed returned HTTP " + response.status);
    const payload = await response.json();
    const entries = payload && payload.feed && payload.feed.entry;
    if (!Array.isArray(entries)) throw new Error(feed.source + " feed returned an unexpected response.");
    return entries.map((entry) => normalizeEntry(entry, feed.source)).filter(Boolean);
  }));
  return batches.flat().sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
}

function step(id, label, status, detail, data) {
  const result = { id, label, status, detail: cleanText(detail, 300) };
  if (data !== undefined) result.data = data;
  return result;
}

async function tryAudit(auditFn, scenarioId, status, summary) {
  if (typeof auditFn !== "function") throw new Error("Google Sheets audit integration is not configured.");
  await auditFn({
    action: "integration.check",
    resource: "scenario/" + scenarioId,
    status,
    summary
  });
}

async function runScenario(scenarioId, input = {}, deps = {}) {
  const fetchFn = deps.fetchFn || fetch;
  const auditFn = deps.auditFn;
  const steps = [];
  let output = {};

  if (!["news", "pran", "voyage", "blog"].includes(scenarioId)) {
    const error = new Error("Unknown scenario.");
    error.statusCode = 404;
    throw error;
  }

  if (scenarioId === "news" || scenarioId === "blog") {
    try {
      const posts = await fetchBloggerPosts(fetchFn);
      output.posts = posts.slice(0, 10);
      steps.push(step("fetch", "Fetch News", "PASS", posts.length + " verified Blogger feed item(s) fetched."));
      if (scenarioId === "blog") {
        const candidate = posts[0] || null;
        if (candidate) {
          output.draftPreview = {
            title: candidate.title,
            source: candidate.source,
            sourceUrl: candidate.url,
            summary: candidate.summary
          };
          steps.push(step("validate", "Validate Source", "PASS", "Latest post has a title, approved HTTPS source URL and feed identifier."));
          steps.push(step("draft", "Prepare Blog Draft", "PASS", "Draft preview prepared in this response; no Blogger content was written."));
        } else {
          steps.push(step("validate", "Validate Source", "BLOCKED", "No published feed item is available to prepare a draft."));
          steps.push(step("draft", "Prepare Blog Draft", "BLOCKED", "A source article is required before preparing a draft."));
        }
        steps.push(step("publish", "Publish Blog", "BLOCKED", "Live Blogger publishing is approval-gated; no verified publish action is enabled in this scenario runner."));
      } else {
        steps.push(step("publish", "Publish Blog", "BLOCKED", "The existing direct-publish workflow is disabled. No Blogger post was published."));
        steps.push(step("whatsapp", "WhatsApp", "BLOCKED", "No verified WhatsApp Business send integration is configured; no message was sent."));
        try {
          await tryAudit(auditFn, "news", "completed", "Fetched " + posts.length + " public Blogger feed item(s); publishing and WhatsApp steps remain gated.");
          steps.push(step("sheet", "Sheet", "PASS", "Scenario receipt appended to the configured Google audit Sheet."));
        } catch (error) {
          steps.push(step("sheet", "Sheet", "BLOCKED", error.message));
        }
      }
    } catch (error) {
      steps.push(step("fetch", "Fetch News", "FAIL", error.message));
      if (scenarioId === "news") {
        steps.push(step("publish", "Publish Blog", "BLOCKED", "News fetch failed; publishing was not attempted."));
        steps.push(step("whatsapp", "WhatsApp", "BLOCKED", "News fetch failed; no message was sent."));
        steps.push(step("sheet", "Sheet", "BLOCKED", "No complete fetch result was available to record."));
      } else {
        steps.push(step("validate", "Validate Source", "BLOCKED", "Feed fetch failed; source validation was not attempted."));
        steps.push(step("draft", "Prepare Blog Draft", "BLOCKED", "Feed fetch failed; no draft preview was prepared."));
        steps.push(step("publish", "Publish Blog", "BLOCKED", "No content was published."));
      }
    }
  }

  if (scenarioId === "pran") {
    const customer = cleanText(input.customerName, 120);
    try {
      if (!customer) throw new Error("Customer name is required.");
      if (!Array.isArray(input.items) || input.items.length === 0) throw new Error("At least one invoice line item is required.");
      if (input.taxPercent === "" || input.taxPercent === null || input.taxPercent === undefined) throw new Error("VAT/tax percentage is required.");
      if (input.items.some((item) => !item || item.quantity === "" || item.quantity === null || item.quantity === undefined || item.unitPrice === "" || item.unitPrice === null || item.unitPrice === undefined)) {
        throw new Error("Every line item needs a quantity and unit price.");
      }
      const invoice = calculateInvoice(input.items, input.taxPercent);
      output.invoice = { customerName: customer, currency: cleanText(input.currency || "EUR", 3), ...invoice };
      steps.push(step("bill", "Bill", "PASS", "Invoice line items and subtotal calculated.", { subtotal: invoice.subtotal, currency: output.invoice.currency }));
      steps.push(step("vat", "VAT", "PASS", "VAT/tax calculated at " + Number(input.taxPercent) + "%.", { tax: invoice.tax, total: invoice.total }));
    } catch (error) {
      steps.push(step("bill", "Bill", "BLOCKED", error.message));
      steps.push(step("vat", "VAT", "BLOCKED", "Complete valid invoice details before calculating VAT."));
    }
    steps.push(step("whatsapp", "WhatsApp Bill", "BLOCKED", "No verified WhatsApp Business sender or recipient consent record is configured; no invoice was sent."));
  }

  if (scenarioId === "voyage") {
    const origin = cleanText(input.origin, 100);
    const destination = cleanText(input.destination, 100);
    const departureDate = cleanText(input.departureDate, 20);
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(departureDate) ? new Date(departureDate + "T00:00:00Z") : null;
    const validDate = Boolean(parsedDate && !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === departureDate);
    if (origin && destination && origin.toLowerCase() !== destination.toLowerCase() && validDate) {
      output.routeDraft = { origin, destination, departureDate };
      steps.push(step("route", "New Route", "PASS", "Route request validated and draft created; no fare or live route is claimed.", output.routeDraft));
    } else {
      steps.push(step("route", "New Route", "BLOCKED", "Enter different origin and destination plus a valid YYYY-MM-DD departure date."));
    }
    steps.push(step("deploy", "Deploy Vercel", "BLOCKED", "Production deployment requires a separately approved release; this menu runner does not deploy."));
    steps.push(step("whatsapp", "WhatsApp · 1,200 users", "BLOCKED", "Bulk messaging is disabled until a verified WhatsApp Business integration, recipient opt-in and campaign approval exist. No recipients were contacted."));
  }

  const failed = steps.some((item) => item.status === "FAIL");
  const blocked = steps.some((item) => item.status === "BLOCKED");
  const passed = steps.some((item) => item.status === "PASS");
  const status = failed ? "FAILED" : blocked ? (passed ? "PARTIAL" : "BLOCKED") : "SUCCESS";
  return {
    scenarioId,
    status,
    startedAt: deps.startedAt || new Date().toISOString(),
    completedAt: new Date().toISOString(),
    steps,
    output
  };
}

module.exports = { cleanText, safeArticleUrl, normalizeEntry, fetchBloggerPosts, runScenario };
