# Repository structure map

**Repository:** TRTT Voyage Publishing Website  
**Default branch inspected:** `main`  
**Inventory snapshot:** 2026-12-08  
**Purpose:** explain the existing multi-surface repository and define a safe path toward a cleaner layout without breaking live integrations.

## 1. Architecture at a glance

This repository is a multi-component workspace. It contains independent runtime and content surfaces; it is not accurately described as only a static PWA.

| Surface | Current source locations | Responsibility | Boundary |
|---|---|---|---|
| Static website / PWA | `index.html`, `app.html`, root HTML pages, `assets/`, `manifest.json`, `sw.js` | Public website, browser tools and installable PWA assets | Static build and deployment rules must preserve public URLs |
| Static build | `build.js`, `scripts/build-github-pages.js`, `dist/` | Generate static output and GitHub Pages artifacts | Generated output is not the source of truth |
| Next.js application | `next-app/` | Separate Next.js app, React UI, feeds and partner marketplace | Own package manifest, TypeScript config and build |
| Serverless APIs | `api/` | Answer Engine and command-center endpoints | Server-side credentials only; never expose secrets to browser bundles |
| Editorial content | `blog/`, `posts/`, `pages/`, `news/`, `diary/`, `content/`, `editorial-drafts/`, `drafts/` | Published-source material, page content and unpublished drafts | Drafts must not become public output without review |
| Publishing integrations | `blogger/`, `blogger-pages/`, `scripts/`, root publishing scripts, `.github/workflows/` | Blogger draft preparation, validation and controlled handoff | No live publishing or theme changes without explicit owner approval |
| Command center | `command-center/`, `trtt-control/`, `api/command-center/`, related root HTML/JS | Owner-facing control interfaces and integration endpoints | Treat credentials and connected-account data as sensitive |
| Shared UI and assets | `assets/`, `components/`, `lib/`, `public/` | Brand, CSS, images, reusable browser assets | Check mirrored copies and URL references before editing |
| Documentation and policy | `docs/`, root Markdown policy files, `wiki/` | Architecture, operating procedures, security and provenance | Keep operational claims evidence-backed |
| Tests and automation | `tests/`, `scripts/`, `.github/workflows/` | Regression tests, validators and CI | Tests must not invoke publishing or deployment side effects |

## 2. Important repository entry points

- `README.md` — public repository overview and owner-facing navigation.
- `AGENTS.md` — mandatory repository-specific implementation and safety rules.
- `package.json` — root Node.js build and test commands.
- `next-app/package.json` — independent Next.js application commands.
- `requirements.txt` — root Python dependency set.
- `build.js` — root static build entry point.
- `vercel.json` — Vercel routing/build configuration.
- `.github/workflows/` — CI, validation, draft and integration workflows.
- `docs/handbook/` — operator handbook.
- `docs/SECURITY-BASELINE.md` and `docs/LICENSE-AND-PROVENANCE.md` — security and rights boundaries.

## 3. Safe organization rules

1. Preserve all existing content, history, public URLs, affiliate markers, Blogger mappings and generated-output boundaries.
2. Do not bulk-move or rename files based only on their names. First search imports, relative links, workflow paths, build allow/deny lists, Vercel routes, service-worker caches, Blogger references and external embed URLs.
3. Keep the root entry points stable until a dedicated migration proves compatibility.
4. Keep unpublished editorial material out of public build output. In particular, preserve the existing exclusion of `editorial-drafts/` from the production build.
5. Keep credentials, private vault material and connected-account data out of public assets and logs. Do not inspect or reproduce secret values in reports.
6. Treat `dist/` as generated output unless a workflow explicitly documents otherwise; do not hand-edit generated files as a substitute for source changes.
7. Keep the Next.js app's dependencies and build independent from the root static-site build unless an explicit integration is designed and tested.
8. Treat Blogger publication, Blogger theme replacement, Vercel production deployment, DNS, Telegram posting and external service mutations as separate owner-approved actions.
9. Every structural change must be made on a feature branch, reviewed as a PR, checked by CI and read back from GitHub. Do not merge or delete branches on the owner's behalf.

## 4. Recommended phased cleanup

| Phase | Work | Exit evidence |
|---|---|---|
| A — Inventory | Map file ownership, imports, duplicate assets, workflows, routes and generated outputs | Machine-readable inventory and path-reference report |
| B — Naming | Propose consistent names for ambiguous root-level files; preserve old paths during transition | Rename plan with all references accounted for |
| C — Grouping | Move only low-risk documentation/assets/scripts in small batches | Passing tests, clean diff and URL/reference checks |
| D — Runtime boundaries | Clarify root static site, Next.js app and serverless API ownership | Independent build/test evidence for each surface |
| E — Publishing controls | Consolidate draft validation and approval documentation without enabling publishing | Dry-run validation evidence; no live post created |
| F — Final audit | Check links, workflows, build outputs, privacy boundaries and release notes | Owner-reviewable readiness report |

## 5. What this document does not claim

This map is a source-tree inventory and organization policy, not proof that every page, API, workflow, external integration or deployment is currently operational. Runtime behavior must be tested separately. No production service was changed by creating this document.
