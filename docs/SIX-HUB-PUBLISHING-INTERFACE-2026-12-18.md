# Six-Hub Publishing Interface — TRTT Voyage Publishing Website

**Hub:** Publishing  
**Canonical repository:** `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`  
**Authorization:** `TRTT-GUP-SPIDER-WEB-ECOSYSTEM-002`  
**Status:** Documentation contract only; no publishing automation or production behavior changed.

## 1. Responsibility

This repository owns the TRTT Voyage publishing workspace: editorial source, fact-checking, SEO preparation, content quality, draft workflows and documented publishing handoff.

The repository is multi-surface. Its static website/PWA, Next.js application, serverless APIs, editorial workspace and command-center interfaces remain distinct surfaces with their own source and validation boundaries.

## 2. Six-hub relationship map

| Hub | Repository | Publishing relationship |
|---|---|---|
| Governance | [TheRules](https://github.com/TRTT-VOYAGE/TheRules) | Defines Owner authority, privacy, security and evidence policy |
| Factory / OS-AI | [DR-DK SOVEREIGN AI OS](https://github.com/TRTT-VOYAGE/DR-DK-SOVEREIGN-AI-OS) | Prepares scoped engineering plans and PR evidence |
| Discovery | [Discovery Hub](https://github.com/TRTT-VOYAGE/TRTT-VOYAGE-DISCOVERY-HUB) | Provides public directory and PLAN_ONLY portfolio planning |
| CRM Product | [TRTT-CLIENTFLOW](https://github.com/TRTT-VOYAGE/TRTT-CLIENTFLOW) | Independent CRM product; no editorial data dependency is implied |
| Publishing | This repository | Owns editorial workflow and publishing handoff |
| Presentation | [Blogger Theme Design Center](https://github.com/TRTT-VOYAGE/TRTTVOYAG-BLOG-THEME-DESIGH-TEST-AND-DAILY-UPDATE-CENTER) | Owns Blogger theme and presentation source |

The relationships above are navigation and responsibility labels, not proof of technical integration.

## 3. Editorial handoff contract

A content item should move through:
`SOURCE DISCOVERY → FACT RECORD → DRAFT → EDITORIAL / TECHNICAL REVIEW → COPYRIGHT / PRIVACY REVIEW → OWNER APPROVAL → PUBLISH → DISTRIBUTE → MEASURE → CORRECT`.

Before a publishing handoff, retain:
- Source URLs and publication dates for factual claims.
- Author/editor ownership and draft path.
- Copyright, image provenance and affiliate disclosure where relevant.
- Canonical URL and destination-channel mapping.
- Owner approval evidence for publication or distribution.
- Read-back evidence for any actual platform action.

AI-generated summaries remain drafts, not primary sources. Never invent news, prices, partner status, metrics, traffic, indexing, commissions or publication state.

## 4. GUP / Spider Web boundary

GUP may inspect public repository metadata and public documentation, classify readiness evidence and prepare a scoped PR. Spider Web may list this repository in its public portfolio directory.

Neither system may infer that a draft has been published, that a URL is indexed, or that traffic/revenue exists from a GitHub commit or directory link. No customer data or private connected-account data may be copied into public evidence.

## 5. Production and privacy controls

- No live Blogger publish, Telegram send, Vercel/Cloudflare deployment, DNS/routing change or production API write without separate explicit Owner approval.
- A draft-generation workflow is not permission to publish.
- Keep OAuth tokens, API keys, private vault content and connected-account data out of public docs and logs.
- Preserve the affiliate marker and verified source links wherever relevant; do not invent partner URLs or tracking identifiers.
- Preserve existing public URLs, generated-output boundaries and editorial-draft exclusions.

## 6. Current evidence status

This document does not run or activate any workflow. Under authorization `TRTT-GUP-SPIDER-WEB-ECOSYSTEM-002`, tests, CI, workflow dispatch, crawler runs and runtime checks are **NOT RUN — OWNER INSTRUCTION**.

A merged documentation PR is not proof of Blogger publication, Telegram delivery, indexing, deployment, traffic or revenue.

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**
