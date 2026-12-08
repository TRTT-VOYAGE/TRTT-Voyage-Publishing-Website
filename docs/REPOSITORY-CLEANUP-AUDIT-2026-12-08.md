# Repository Cleanup Audit — Phase A

**Repository:** TRTT-VOYAGE/TRTT-Voyage-Publishing-Website  
**Audit date:** 2026-12-08  
**Baseline:** `main` at `2605223a47301ed326599e35eee12b875d6dd8b3`  
**Scope:** source-tree inventory, static-build privacy boundary, documentation metadata and architecture risks.

## Executive findings

- The recursive Git tree contains **619 entries** and is not truncated.
- The root contains **184 entries: 139 files and 45 directories**. This confirms substantial root-level sprawl; it does not, by itself, prove that individual files are duplicates or safe to move.
- The repository contains distinct static-site, Next.js, serverless API, editorial, Blogger, command-center, documentation and automation surfaces.
- The root static build had no exclusion for `drafts/` or `editorial-drafts/`, despite copying HTML files recursively. Both directories contain HTML draft material. The root `package.json` build command invokes `node build.js`, and `vercel.json` invokes `npm run build`. This creates a draft-publication risk in the root build output.
- The GitHub Pages builder is safer by design: it uses an explicit public root-file allowlist and selected directory rules. That separate builder does not repair the root `build.js` behavior.
- `mkdocs.yml` identified a different repository (`TRTT-VOYAGE-ALL-LIVE`) in both `site_name` and `repo_url`, although this handbook lives in the Publishing Website repository.
- `vercel.json` declares the Vite framework, while the root `package.json` exposes a custom Node build script and does not declare Vite. This is a configuration inconsistency to validate against the actual Vercel project settings before changing deployment configuration.

## Changes in this phase

1. Add `drafts` and `editorial-drafts` to the root build's ignored directories.
2. Add a defensive build assertion that fails if either draft directory appears in `dist/`.
3. Correct MkDocs repository metadata to point to this repository.
4. Preserve all original source files, paths, public URLs, publishing integrations and production settings.

## Structural cleanup constraints

Do not move or rename files until references have been inventoried across:

- JavaScript, TypeScript, Python, HTML and CSS imports/references;
- root and nested package/build configuration;
- GitHub Actions path filters, working directories and script invocations;
- Vercel rewrites, functions, framework and output configuration;
- GitHub Pages allowlists, URL rewrites and service-worker caches;
- Blogger theme mappings, page paths and external embeds;
- generated artifacts and public URLs.

Treat `private/`, vault-related files, credentials and connected-account data as sensitive. Do not copy secret values into this report.

## Remaining Phase A work

- Complete automated path-reference and import inventory.
- Identify probable duplicate assets using content hashes, then review each candidate manually.
- Map workflow triggers to scripts and side effects; distinguish validation, draft generation, publishing and deployment.
- Validate the root and Next.js build surfaces independently.
- Verify Vercel project settings and production output directory before proposing changes.

## Evidence and limitations

This is a source-tree and configuration audit, not a full runtime audit. No production deployment, Blogger publication, DNS change or external service mutation was performed. No claim is made that every route or integration works. CI results for this branch must be read from GitHub after the PR is opened.
