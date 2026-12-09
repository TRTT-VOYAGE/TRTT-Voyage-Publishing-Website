# Repository instructions — TRTT Voyage Publishing Website

Read this file before changing code, workflows, content or deployment configuration.

## 1. Repository identity and architecture

This repository is a **multi-component publishing workspace**, not a single static PWA. It contains several distinct surfaces:

- **Static website/PWA:** root HTML, CSS and JavaScript assets, `manifest.json` and `sw.js`.
- **Root static build:** `build.js` and the GitHub Pages builder in `scripts/build-github-pages.js`.
- **Next.js application:** the independent app under `next-app/`, with its own `package.json` and TypeScript configuration.
- **Serverless API:** `api/`, including the Answer Engine and command-center endpoints.
- **Editorial and publishing workspace:** `blog/`, `posts/`, `pages/`, `news/`, `diary/`, `editorial-drafts/`, `drafts/`, Blogger integration files and related scripts.
- **Command-center interfaces:** `command-center/`, `trtt-control/`, `api/command-center/` and their related assets.
- **Governance, tests and automation:** `docs/`, `tests/`, `scripts/` and `.github/workflows/`.

See [docs/REPOSITORY-MAP.md](docs/REPOSITORY-MAP.md) for the source-tree map, boundaries and phased cleanup plan.

## 2. Mandatory safety boundaries

- Never deploy to Vercel, publish to Blogger, replace a live Blogger theme, alter DNS, or post to Telegram unless the owner explicitly authorizes that exact production action in the current task.
- A draft-generation workflow is not permission to publish. Do not run publishing scripts as tests.
- Do not expose, copy, print or commit OAuth tokens, API keys, passwords, private vault content or connected-account data.
- Keep TRTT Voyage and FlightScoutPro credentials and integrations isolated.
- Preserve the affiliate marker `787950` wherever the relevant approved affiliate links require it; do not invent, rewrite or silently remove tracking identifiers.
- Preserve third-party license, attribution and provenance notices. The root MIT license does not grant rights to third-party media, trademarks or imported projects.
- Do not claim a page, feature, workflow, backup, integration or deployment is live without direct evidence.

## 3. Runtime and build boundaries

| Surface | Entry point | Validation |
|---|---|---|
| Root static website | `index.html`, root HTML/CSS/JS and PWA assets | `npm run build` |
| Root regression suite | `package.json` | `npm test` |
| Python tooling | root Python modules and `scripts/` | `python -m unittest discover -s tests -v` |
| Next.js application | `next-app/` | `npm run build` and `npm run lint` from that directory |
| Serverless APIs | `api/` | Use targeted offline tests/validators; never invoke production credentials as a test |

The root `npm run build` invokes `build.js`. The Next.js app is a separate project and must be validated from `next-app/`. Do not assume one build validates the other.

Do not run `main.py`, `scripts/next_gen_engine.py`, publishing scripts or Blogger sync scripts merely to check the website. Some content-generation jobs can rewrite generated content or require external credentials. Use the documented offline test and validation commands instead.

## 4. Structural change policy

- Do not bulk-move, rename or delete files as a cosmetic cleanup.
- Before a move, inspect imports, relative links, workflow path filters, build configuration, Vercel routes, service-worker caches, Blogger mappings, public URLs and external embeds.
- Keep existing entry-point paths stable until a staged migration has passing compatibility checks.
- Do not hand-edit `dist/` when the source/build pipeline is authoritative.
- Keep unpublished material in `editorial-drafts/`; preserve its exclusion from production build output.
- Treat `private/`, vault-related files and connected-account data as sensitive. Do not include their contents in public docs or logs.

## 5. GitHub workflow

- Inspect the current default branch and relevant files before editing.
- Make scoped changes on a feature branch; never commit directly to `main`.
- Run relevant tests, inspect the complete diff and read back every changed file.
- Report each check as PASS, FAIL, NOT TESTED or BLOCKED. A CI workflow being configured is not proof that it passed.
- Open a PR for owner review. Do not merge it or delete branches on the owner's behalf.

## 6. Evidence standard

A source change proves only that source changed. A passing test proves only the behavior covered by that test. A workflow run, preview, or documentation statement does not by itself prove a live Blogger publication, Vercel deployment, external API integration or production runtime.


## 7. Current Owner Memory and Governance
Read `docs/OWNER-MEMORY-AND-GITHUB-RULES.md` before substantive work.
- Abu Taher is the human Owner; AI is a worker and prepares PRs. Owner reviews and merges.
- Current trigger freeze: T-0 through T-99 only; this supersedes older conflicting historical target references.
- Never live-publish to Blogger, deliver to Telegram, deploy to Vercel/Cloudflare, change DNS or alter production routing without separate explicit Owner approval.
- Keep private vault and connected-account data excluded from public docs/logs.
- Free/no-cost by default. Report PASS / FAIL / NOT TESTED / NOT VERIFIED / BLOCKED accurately.
