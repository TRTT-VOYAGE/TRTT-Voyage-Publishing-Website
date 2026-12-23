# DIAMOND KING ENGINE — Mother Record

**Repository:** `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`  
**Repository ID:** `1397728099`  
**Default branch:** `main` · **Visibility:** Public · **Archived:** No · **Fork:** No  
**Owner:** ABU TAHER — Human Owner  
**AI collaborator:** DIAMOND KING ASSISTANT  
**Record status:** MOTHER PR OPEN — REFERENCE-ONLY INTEGRATION

> BISMILLAH FIRST. TRUTH ALWAYS. HUMAN LEADS. AI ASSISTS. GITHUB PROVES.

## 1. Product responsibility and source of truth

This repository is the canonical source workspace for the TRTT Voyage website, editorial preparation, travel resources, browser tools and controlled publishing handoff. It is a multi-component workspace, not a single static PWA.

Repository-local `AGENTS.md` identifies these main surfaces:
- Static website/PWA and root build.
- Independent Next.js application under `next-app/`.
- Serverless APIs under `api/`.
- Editorial and publishing workspace across `blog/`, `posts/`, `pages/`, `news/`, `diary/`, `editorial-drafts/` and related scripts.
- Command-center interfaces and APIs.
- Governance, tests, scripts and GitHub workflows.

The repository remains the source of truth for its website, content, application code, tests, editorial records and publishing handoff. The Engine may coordinate work through metadata, contracts, dependency references and evidence; it must not copy the repository wholesale or become the publishing runtime.

## 2. Identity, policy and provenance

| Check | Observed result |
|---|---|
| GitHub identity | PASS — repository ID and canonical owner/name verified |
| Visibility / archive / fork | PASS — public, not archived, not a fork |
| Default branch | PASS — `main` |
| Root `AGENTS.md` | PASS — repository-specific instructions present |
| Root `LICENSE` | PASS — MIT text present with explicit first-party scope limitations |
| Third-party assets / imported material | NOT VERIFIED — retain individual provenance and licence notices |
| Live publishing / production deployment | NOT VERIFIED |

The root MIT licence is explicitly limited to original first-party software and associated documentation authored by Abu Taher or contributors who granted those rights. It does not grant rights to trademarks, logos, editorial articles, photographs, videos, fonts, third-party code or other third-party materials. Do not treat the repository-wide licence as clearance for every asset or imported component.

## 3. Mandatory local operating boundaries

The repository's `AGENTS.md` is binding for work in this repository:
- Never deploy to Vercel, publish to Blogger, replace a live Blogger theme, alter DNS or post to Telegram without explicit authorization for that exact production action.
- A draft-generation workflow is not permission to publish; publishing scripts must not be used as tests.
- Keep secrets, private vault content and connected-account data out of source, public docs and logs.
- Keep TRTT Voyage and FlightScoutPro credentials and integrations isolated.
- Preserve affiliate marker `787950` where approved links require it.
- Preserve third-party licences, attribution and provenance.
- Use feature branches, relevant tests, complete diff review and file read-back.
- The local instructions explicitly reserve PR review and merge to the Owner. This Mother PR therefore remains for Owner review; the portfolio delegation does not override this repository-specific restriction.

## 4. Existing-work deduplication

No existing canonical Mother PR was identified in the repository's PR-title search. The following work was found:

- [PR #249 — reconcile Publishing and ALL-LIVE identity](https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website/pull/249) — merged; a distinct Spider Web identity task, not a Mother PR.
- [PR #228 — OpenRouter daily blog draft](https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website/pull/228) — open at audit time; separate editorial-draft scope and not replaced by this record.

The repository contains extensive prior work across publishing, PWA, SEO, tests, identity and workflow areas. This record does not reclassify those PRs or claim their individual runtime effects are all verified.

## 5. Engine integration contract

**Integration mode:** `reference_only`  
**Source of truth:** `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`  
**Parent governance:** `TRTT-VOYAGE/TRTT-LOOP-BOSS-CORE` and TheRules  
**Product boundary:** this repository owns the website, editorial source, tools, content workflows and publishing handoff.

**Documented relationship surfaces:**
- OS-AI governance and scoped task handoff.
- TheRules policy and public Spider Web navigation.
- Repository-local build/test commands and workflow evidence.
- Editorial draft → source verification → validation → human editorial approval → publishing handoff.

These are documented coordination paths. They do not prove a live API, shared database, autonomous end-to-end publishing, Blogger synchronization, Vercel production deployment, DNS integration or Telegram delivery.

## 6. Validation map

The repository instructions distinguish these independent validation surfaces:
- Root static website: `npm run build`.
- Root regression suite: `npm test`.
- Python tooling: `python -m unittest discover -s tests -v`.
- Next.js application: run `npm run build` and `npm run lint` from `next-app/`.
- Serverless APIs: targeted offline tests only; do not invoke production credentials as tests.

No test, build, deployment, Blogger publication, Telegram delivery or external-service action was executed for this documentation-only Mother PR. All remain NOT TESTED / NOT VERIFIED for this change.

## 7. Dependency and follow-up map

1. **Mother — this PR:** establish canonical identity, ownership, local policy, source boundaries, integration mode and evidence references.
2. **Potential Child — validation matrix:** add or reconcile offline test coverage across root static build, Python tooling and Next.js app without running production publishing scripts.
3. **Potential Child — editorial handoff contract:** verify draft provenance, source/date fields and build exclusion rules using synthetic fixtures.
4. **Grandchild:** only create follow-on work when a merged Child exposes a distinct dependency or acceptance requirement.

Candidate follow-ups are not opened PRs or completed implementations. No two-child quota applies.

## 8. Safety and acceptance

- Private vault data, customer data, connected-account records and secrets are excluded.
- Production publishing, Blogger theme/layout, Telegram delivery, Vercel deployment, DNS and production routing remain separately authorized actions.
- Do not bulk-move, rename or delete files as cosmetic cleanup; preserve paths until imports, workflows, builds, caches and public URLs are audited.
- A README, preview, workflow definition or merged documentation PR is not proof of a live product or production service.

**Engine rule:** one repository → one canonical Mother PR → distinct evidence-backed Child work → integration by contract and reference, never by bulk source copying.

**Truth boundary:** this record is an onboarding and coordination artefact. It does not certify production readiness, live publishing, external integrations, security, or deployment.
