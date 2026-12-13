# TRTT Voyage — Canonical URL & Navigation Matrix

**Snapshot date:** 2026-12-13  
**Repository:** `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`  
**Branch:** `docs/canonical-url-navigation-matrix-20261213`  
**Scope:** read-only source mapping of public runtimes, URL ownership, canonical declarations, sitemap/robots ownership and navigation destinations.  
**Status:** SOURCE-LEVEL MATRIX — proposed mapping only; no live route, redirect, canonical header, sitemap endpoint or production behavior is certified.

## 1. Decision summary

The repository describes several distinct web surfaces. They must not be collapsed into one hostname:

1. **Blogger** is documented as the public editorial website at `https://www.trttvoyage.com/`.
2. **Vercel root static application** is a separate application associated in source documentation with project `trttvoyage`; its production-domain inventory in the identity document names `cocvghuj-trtt-news-bot.vercel.app` as a verified compatibility hostname.
3. **GitHub Pages** is a separate privacy-filtered project-site build with its own base path and generated sitemap/robots files.
4. **Next.js** exists as a separate source application under `next-app/`; the root Vercel configuration does not establish that it is deployed or owns a public hostname.

A canonical URL must identify the same page on its actual serving runtime. Do not copy Blogger URLs into a Vercel sitemap, use a GitHub Pages project URL as a Blogger canonical, or replace historical URLs without redirect and content-identity evidence.

## 2. Runtime ownership matrix

| Surface | Source evidence | URL / route identity in source | Sitemap and robots owner | Current confidence |
|---|---|---|---|---|
| Blogger public site | `docs/IDENTITY-AND-DEPLOYMENT.md` identifies Blogger as the public website | `https://www.trttvoyage.com/` | Blogger platform / Blogger settings. Exact live sitemap URL and robots settings were not verified. | **DOCUMENTED; LIVE NOT VERIFIED** |
| Blogger feed identity | `trtt-enhancements.js` reads `https://trttnews24bd.blogspot.com` | Blogspot feed host is a content/feed source, not automatically the public canonical host | Blogger owns its feed endpoints; do not treat the feed URL as a page sitemap | **SOURCE CONFIRMED; LIVE NOT VERIFIED** |
| Vercel root static app | `vercel.json` declares Vite and `npm run build`; root `build.js` creates `dist/` | Identity doc names project `trttvoyage`; it lists `cocvghuj-trtt-news-bot.vercel.app` as a verified compatibility hostname. Other source links reference `trttvoyage.vercel.app`. | Root static build copies root `robots.txt` and `sitemap.xml`; these files currently contain the legacy `cocvghuj-trtt-news-bot.vercel.app` host. | **SOURCE CONFIRMED; DOMAIN INVENTORY NEEDS LIVE RECHECK** |
| GitHub Pages project site | `docs/GITHUB-PAGES-DEPLOYMENT.md` and `scripts/build-github-pages.js` describe a separate allowlisted artifact | Deployment doc records `https://trtt-voyage.github.io/Cocvghuj-trtt-news-bot/`; current builder derives `https://<owner>.github.io/<repository>/` from `GITHUB_REPOSITORY`. | `scripts/build-github-pages.js` generates its own `dist-pages/robots.txt` and `dist-pages/sitemap.xml`. | **BUILDER SOURCE CONFIRMED; DOCUMENTATION/BUILDER BASE-PATH CONFLICT** |
| Next.js app | `AGENTS.md`, `docs/REPOSITORY-MAP.md` and `next-app/package.json` identify a separate Next.js application | No authoritative public hostname or route base found in the inspected source | No Next.js sitemap/robots ownership established by this matrix | **SOURCE EXISTS; DEPLOYMENT NOT VERIFIED** |
| Historical GitHub Pages / Vercel URLs | Canonical tags and old editorial links remain in source | Historical `cocvghuj.github.io/Cocvghuj-trtt-news-bot/` and old Vercel paths appear in selected files | Do not assume these hosts still serve the pages or redirect correctly | **LEGACY REFERENCES FOUND; CURRENT BEHAVIOR NOT VERIFIED** |

## 3. Page-group canonical and menu matrix

| Page / group | Current source declaration or link | Runtime owner candidate | Canonical decision | Navigation / sitemap treatment |
|---|---|---|---|---|
| Public Blogger homepage and posts | Identity doc names `www.trttvoyage.com`; hub links to Blogger labels on that host | Blogger | Keep the Blogger custom domain as the documented public identity, subject to live verification of Blogger custom-domain settings and page canonicals | Blogger owns post/label navigation and its own sitemap. Do not add these URLs to the Vercel or GitHub Pages sitemap. |
| Blogger News label | Hub links to `/search/label/TRTT%20News24BD`; `blog-control.json` separately uses `/search/label/News` | Blogger | Both labels may be distinct; confirm which label actually contains approved news posts before choosing one menu target | Do not silently rename labels or assume the two labels are equivalent. |
| Blogger Travel label/search | Hub links to `/search?q=travel`; `blog-control.json` uses `/search/label/Travel` | Blogger | Search query and label are different route types; no equivalence established | Owner/editorial decision needed for one consistent menu destination. |
| Blogger AI label | Hub links to `/search/label/AI` | Blogger | Blogger label route, subject to live existence/content check | Include only if the label is populated and intended for public navigation. |
| Blogger Tools menu | `blog-control.json` uses `/super-app.html`; hub points to legacy Vercel `/super-app`; root homepage links to `https://trttvoyage.vercel.app/?marker=787950` | Vercel app candidate, not Blogger content | Treat as an external app destination, not a Blogger canonical page. Verify which Vercel hostname is the intended public entry point and preserve marker `787950`. | One approved app URL should be selected after domain/redirect verification; do not rewrite links yet. |
| Root static homepage `index.html` | Relative root links; no canonical declaration found in inspected head | Vercel root static app and separately GitHub Pages artifact | Host-specific canonical must be emitted/verified per deployment; no single canonical can be safely inferred from this source alone | Root app navigation and Pages-rewritten navigation are separate build outputs. |
| Root static `/blog` route | `vercel.json` rewrites `/blog` and `/blog/` to `/blog/trtt-voyage-news-hub.html` | Vercel root static app | Canonical should resolve to the final intended Vercel page URL only if that page is intended to be indexable there; not set by this matrix | Do not confuse this static hub route with Blogger's News/Travel label pages. |
| `latest_travel_news.html` | Canonical currently points to `https://trttvoyage.vercel.app/latest_travel_news.html` | Vercel root static app candidate | Verify whether `trttvoyage.vercel.app` is an active assigned domain and whether it serves this exact page before retaining or changing the canonical | Include in Vercel sitemap only if the route is publicly served, indexable and canonical to that host. |
| `pages/travel-guide.html` | Canonical currently points to historical `cocvghuj.github.io/Cocvghuj-trtt-news-bot/pages/travel-guide.html` | GitHub Pages artifact candidate | Recalculate from the actual Pages project URL generated by the current builder; do not substitute the Blogger domain | Include only if the allowlisted Pages artifact contains this page and the Pages deployment is active. |
| `pages/news-verification.html` | Canonical currently points to historical `cocvghuj.github.io/Cocvghuj-trtt-news-bot/pages/news-verification.html` | GitHub Pages artifact candidate | Same verification required as the travel guide; historical canonical conflicts with current builder-derived base path | Include only if the generated Pages artifact and live Pages site contain this page. |
| `blog/ultimate-europe-travel-guide-2026.html` | Canonical and structured-data URLs reference historical GitHub Pages; body also links old GitHub/Vercel identities | GitHub Pages artifact candidate; content may also have Blogger source counterpart | Establish whether this is a static article, a Blogger post, or a duplicate before assigning a canonical. Do not redirect/canonicalize until content identity and live URL are checked. | Check duplicate-content relationship and publication status; sitemap membership follows the chosen serving runtime only. |

## 4. Sitemap and robots ownership rules

### Blogger
- Blogger is the documented owner of the public editorial domain.
- Verify the live custom domain, Blogger search visibility, custom robots settings, sitemap processing and representative post canonicals in the matching Search Console property.
- Do not copy the repository root `robots.txt` or `sitemap.xml` into Blogger by assumption.
- The Blogspot feed URL is not itself proof of the public sitemap or canonical host.

### Vercel root static application
- Root `build.js` copies root `robots.txt` and `sitemap.xml` into the static build.
- The checked-in files currently name `cocvghuj-trtt-news-bot.vercel.app` and list static URLs with `lastmod` `2026-11-05`.
- Before changing them, verify the current Vercel production domain inventory, route responses, redirects, canonical tags and whether each listed URL is actually served and indexable.
- The separate Next.js source directory is not automatically covered by the root Vite/static build.

### GitHub Pages
- The Pages builder creates a separate `dist-pages/` artifact and generates its own sitemap and robots file using `GITHUB_REPOSITORY`.
- The deployment documentation's legacy project URL and the builder's dynamically derived current repository path do not match. Confirm the configured GitHub Pages source/repository and successful deployment URL before correcting documentation or canonicals.
- A Pages sitemap must contain only URLs in the Pages artifact and must use the exact deployed project-site base path.

### Next.js
- `next-app/` is documented as an independent application with its own build and lint commands.
- No deployed hostname, rewrite, canonical policy or sitemap owner for this app was established in the inspected source.
- Do not add it to another runtime's sitemap or claim it is deployed based only on the source directory.

## 5. Conflicts to resolve before any URL edits

1. **Vercel host identity:** identity documentation lists `cocvghuj-trtt-news-bot.vercel.app` as a verified compatibility hostname; source also links `trttvoyage.vercel.app`. Current domain assignment and redirects must be checked.
2. **GitHub Pages base path:** deployment documentation names `/Cocvghuj-trtt-news-bot/`, while the builder derives the current repository path from `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`. The deployed Pages setting and current live URL are not established here.
3. **Blogger taxonomy:** `News` vs `TRTT News24BD`, and `Travel` label vs `?q=travel`, are distinct paths. Confirm content and preferred editorial taxonomy.
4. **Tools destination:** Blogger config, static hub and homepage use different Tools paths/hosts. Select one public Vercel destination only after verification.
5. **Canonical ownership of static articles:** selected HTML files contain historical GitHub Pages canonicals while some content may overlap with Blogger posts. Check content identity, redirects and live publication before changing.
6. **Missing canonical declarations:** root `index.html` did not show a canonical in the inspected head. Decide host-specific canonical generation only after runtime ownership is confirmed.

## 6. Required read-only verification before a remediation PR

- [ ] Open the Blogger homepage, one representative post, News label, Travel destination and Tools link; record final URL after redirects.
- [ ] Inspect Blogger custom-domain settings, live canonical tags, robots response and sitemap response in the correct account/property. Do not change settings.
- [ ] Inspect Vercel production-domain inventory for project `trttvoyage`; test each candidate hostname and representative routes with redirect chains and canonical tags.
- [ ] Confirm GitHub Pages settings and the exact deployed project URL; compare it with the current builder output.
- [ ] Confirm whether the Next.js app has a separate Vercel project/domain or is currently source-only.
- [ ] Check Search Console URL Inspection and sitemap status for representative URLs; distinguish discovered, crawled, indexed, duplicate and redirected states.
- [ ] Build a route inventory mapping each indexable page to exactly one runtime, canonical URL, sitemap owner and menu destination.
- [ ] Preserve existing URLs, affiliate marker `787950`, redirects, editorial provenance and privacy boundaries.

## 7. Explicit non-goals and validation boundary

- No canonical tags, navigation links, robots files, sitemap files, DNS records, Vercel settings, Blogger theme/settings, Search Console settings or deployment configuration were changed.
- No page was published, indexed, redirected, removed or requested for indexing.
- No production HTTP/redirect checks or Search Console checks were performed as part of this source-only matrix.
- Build/runtime tests are **NOT RUN** because this change is documentation-only.
- The matrix records source declarations and conflicts; it does not certify that any candidate URL is live, indexed, canonicalized or receiving traffic.

## 8. Source files inspected

- `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`
- `docs/OWNER-MEMORY-AND-GITHUB-RULES.md`
- `docs/IDENTITY-AND-DEPLOYMENT.md`
- `docs/GITHUB-PAGES-DEPLOYMENT.md`
- `docs/REPOSITORY-MAP.md`
- `vercel.json`, `package.json`, `next-app/package.json`
- `build.js`, `scripts/build-github-pages.js`
- `robots.txt`, `sitemap.xml`, `blog-control.json`
- `index.html`, `latest_travel_news.html`, `pages/travel-guide.html`, `pages/news-verification.html`, `blog/ultimate-europe-travel-guide-2026.html`, `blog/trtt-voyage-news-hub.html`
- `trtt-enhancements.js`, `trtt-all-in-one.js`

---

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**  
**TRTT VOYAGE · TRUTH FIRST · EVIDENCE BEFORE CLAIMS**
