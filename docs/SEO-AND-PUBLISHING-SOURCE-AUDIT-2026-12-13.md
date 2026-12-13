# TRTT Voyage — SEO & Publishing Source Audit

**Audit date:** 2026-12-13  
**Repository inspected:** `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website` (`main`)  
**Scope:** source-level SEO, URL identity, sitemap/robots configuration, Blogger integration, navigation, editorial trust and publishing boundaries.  
**Status:** DOCUMENTATION AUDIT — no production changes.

## Executive summary

The repository contains useful SEO and publishing building blocks, but the public web identity is not represented consistently across all source surfaces. The most important next step is to establish one verified canonical public blog URL and map each separate runtime (Blogger, root static/Vercel app, and GitHub Pages) to its own correct sitemap, robots rules, canonical tags and navigation.

**This audit does not prove that the live Blogger site is misconfigured.** Repository documentation identifies `https://www.trttvoyage.com/` as the Blogger-managed public website, while other files describe separate Vercel and GitHub Pages surfaces. The actual live Blogger theme, Blogger custom-robots settings, Search Console property, indexed URLs and production response headers were not accessible/verified in this audit.

## Evidence-based findings

### P0 — Canonical site/runtime map must be confirmed before changing SEO files

- `README.md` and `docs/IDENTITY-AND-DEPLOYMENT.md` identify `https://www.trttvoyage.com/` as the public Blogger website.
- The same deployment map treats Vercel as a separate application and retains `cocvghuj-trtt-news-bot.vercel.app` as a compatibility hostname.
- `trtt-enhancements.js` reads the Blogger feed from `https://trttnews24bd.blogspot.com`.
- `trtt-all-in-one.js` has a host allowlist for `trttnews24bd.blogspot.com`, `trttnews24bd.com` and `www.trttnews24bd.com`; it does not list `www.trttvoyage.com`.
- The Blogger menu configuration, static hub and separate Vercel application use different combinations of blog labels and hostnames.

**Risk:** changes made to a repository sitemap or Blogger gadget could affect the wrong property/runtime. Confirm the current Blogger custom domain and the intended canonical hostname for every runtime before editing live SEO settings.

### P1 — Root robots and sitemap files contain a legacy Vercel hostname

Source files:
- `robots.txt` points its Sitemap directive to `https://cocvghuj-trtt-news-bot.vercel.app/sitemap.xml`.
- `sitemap.xml` lists URLs under the same legacy Vercel hostname and carries a static `lastmod` of `2026-11-05`.
- The root `build.js` copies these root `robots.txt` and `sitemap.xml` files into its static build output.
- Separately, `scripts/build-github-pages.js` generates a GitHub Pages-specific sitemap and robots file using the repository's `github.io/TRTT-Voyage-Publishing-Website/` base URL.

**Interpretation:** these are repository/static-build findings, not proof of the robots.txt or sitemap served by the Blogger custom domain. Do not copy the Vercel or GitHub Pages sitemap into Blogger. Each runtime needs its own correct sitemap and robots configuration.

### P1 — Canonical tags still point to retired GitHub Pages / Vercel locations

Source-level examples found by repository search:
- `pages/travel-guide.html` and `pages/news-verification.html` declare canonicals on the historical `cocvghuj.github.io/Cocvghuj-trtt-news-bot/` path.
- `blog/ultimate-europe-travel-guide-2026.html` also declares a historical GitHub Pages canonical.
- `latest_travel_news.html` declares a canonical on `trttvoyage.vercel.app`, a separate Vercel app hostname.
- The static Blogger news hub links to the old Vercel compatibility hostname for Tools.

These canonical URLs must be reviewed against the actual serving host and redirect behavior. Do not replace them with `www.trttvoyage.com` mechanically: some files are Vercel/GitHub Pages app pages, not Blogger posts.

### P1 — Navigation and blog taxonomy are inconsistent across surfaces

- `blog-control.json` uses labels/paths such as `Travel`, `News`, `/super-app.html` and `/p/about-us.html`.
- `blog/trtt-voyage-news-hub.html` links to Blogger labels `TRTT News24BD`, `Travel` and `AI`, while its Tools link uses the legacy Vercel hostname.
- `index.html` and other static pages have their own navigation and route conventions.
- The Blogger loader's hostname allowlist does not currently include the documented `www.trttvoyage.com` public domain.

**Risk:** visitors and crawlers can encounter different menus, labels and destinations depending on which host/page they enter. Build one verified route/taxonomy matrix before changing the menu.

### P2 — Visual brand tokens differ between the approved system and Blogger stylesheet

- `trtt-theme.css` currently defines a legacy palette including `#241B2F`, `#ff2e63`, `#FFC300` and `#AF7AC5`.
- The repository Owner rules reference the TRTT Voyage Diamond palette, including Royal Navy `#11152D`, Gold `#D6A542`, Rose `#E98BAF`, Rosewood `#B77991`, Cyan `#67E8F9` and White `#FFFFFF`.

The stylesheet's live installation and current Blogger theme are NOT VERIFIED. Treat this as a source design inconsistency, not proof that the live blog currently renders these colors.

### P2 — Editorial quality and provenance need a controlled content audit

The repository has a documented six-point news verification policy, but search results also surfaced older dated news HTML files with repeated route/article patterns and unsupported promotional or authority claims. Some legacy source content also appears to include personal contact information.

Before publishing or promoting these files:
1. Check whether each item is actually live, draft-only, duplicated or obsolete.
2. Verify each factual travel, fare, schedule and passenger-rights claim against primary sources and show the source/date near the claim.
3. Remove unsupported claims and unnecessary personal data from any public-facing content through a separately reviewed change.
4. Keep affiliate disclosure clear and preserve the approved marker `787950` where required.
5. Do not use bulk AI rewrites or repetitive near-duplicate pages as an SEO tactic.

This audit does not reproduce any private contact value or assert that the flagged files are live Blogger posts.

## What was not verified

- Live HTTP status, redirects, canonical response headers and rendered page source for `www.trttvoyage.com`.
- The live Blogger theme XML, gadget installation, custom robots.txt/header-tag settings and blog visibility setting.
- Google Search Console property ownership, sitemap processing, Page Indexing, URL Inspection, Manual Actions or Security Issues.
- GA4/search traffic, clicks, leads, affiliate conversions or revenue.
- Whether old GitHub Pages/Vercel URLs are indexed, redirected or still receiving traffic.
- Whether all source pages are included in the live Blogger sitemap.

A web search returning no result is not proof that a page is not indexed. Search Console evidence is required for a reliable index-status conclusion.

## Recommended remediation sequence

1. **Owner confirms canonical mapping:** public Blogger domain, Blogger blog/feed identity, Vercel app hostname(s), GitHub Pages project URL, and which host is authoritative for each page.
2. **Read-only live verification:** inspect homepage, representative post, robots.txt, sitemap.xml, canonical tags, redirects and mobile URL behavior for each host. Capture date and HTTP results.
3. **Search Console evidence:** review the exact matching property, submitted sitemap status, Page Indexing reasons and representative URL Inspections. Do not request indexing repeatedly or promise rankings.
4. **Route/canonical matrix:** map every public URL to one serving runtime, one canonical URL and one sitemap owner. Preserve existing indexed URLs and redirects.
5. **Scoped source PR:** fix only verified stale references for the correct runtime, with link/route tests and a sitemap-generation check.
6. **Blogger production step:** any live theme, robots, custom-domain, publishing or DNS change remains a separate explicit Owner approval.

## Validation record

- Repository policy files read: `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/OWNER-MEMORY-AND-GITHUB-RULES.md`.
- Source files inspected: `README.md`, `index.html`, `robots.txt`, `sitemap.xml`, `build.js`, `scripts/build-github-pages.js`, `blog-control.json`, `trtt-theme.css`, `trtt-enhancements.js`, `trtt-all-in-one.js`, `blog/trtt-voyage-news-hub.html`, selected canonical-tagged pages and deployment documentation.
- Repository search: PASS — legacy hostname, canonical tags, sitemap references and Blogger feed/host allowlist located.
- Live website and Search Console checks: NOT VERIFIED / NOT ACCESSIBLE in this audit.
- Build/tests: NOT RUN — documentation-only audit.
- Production changes: NONE.
- Blogger publication, Vercel deployment, DNS, settings, credentials and Actions schedules: NOT CHANGED.

---

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**  
**TRTT VOYAGE · TRUTH FIRST · EVIDENCE BEFORE CLAIMS**
