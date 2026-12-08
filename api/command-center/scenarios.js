"use strict";

const { authorize } = require("../../lib/command-center/auth");
const { appendAuditEvent } = require("../../lib/command-center/audit");
const { runScenario } = require("../../lib/command-center/scenarios");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const auth = authorize(req);
  if (!auth.ok) return res.status(auth.status).json({ error: auth.error });

  const body = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
  if (JSON.stringify(body).length > 12000) return res.status(413).json({ error: "Request too large." });

  try {
    const result = await runScenario(body.scenarioId, body.input || {}, { auditFn: appendAuditEvent });
    res.setHeader("Cache-Control", "no-store");
    return res.status(result.status === "FAILED" ? 502 : 200).json(result);
  } catch (error) {
    const status = error.statusCode || 503;
    return res.status(status).json({ error: String(error.message || "Scenario could not be started.") });
  }
};
