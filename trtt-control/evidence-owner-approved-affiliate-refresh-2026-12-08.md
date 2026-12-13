# Owner-approved affiliate refresh — 2026-12-08

**Scope:** Only files under `trtt-control/` were changed, in accordance with the repository's `CLAUDE.md` worker rule. No production Blogger theme, external post, deployment, or file outside this directory was changed.

**Registry:** `owner-approved-affiliates-2026-12-08.json` contains 43 owner-supplied Travelpayouts destinations and 6 Amazon product short links. Travelpayouts entries preserve marker `787950` and `trs=606759`; full `tp.media` campaign URLs are retained as metadata where supplied. The Welcome Pickups campaign is labelled separately from the general Travelpayouts network.

**Consumers:** `trtt-app.js` and `trtt-app-106.js` have their matched partner destinations refreshed. The Thinking Room Blogger menu now references the new partner URLs and lists the six approved Amazon picks. PR: https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website/pull/213

**GitHub CI evidence at head `9cdf145e5b1c2e17ca0a7ee4aaebff5f253287aa`:**
- PASS — PR Asset & Syntax Validation, run `48063420525`; Blogger theme XML, TRTT tests, and static build validation completed successfully.
- PASS — TRTT Repository CI, run `48063420710`; Python regression tests, Answer Engine validation, and static production build completed successfully.
- PASS — TRTT 24/7 Development Pipeline, run `48063420569`; content contract, JSON, CSS, HTML/XML and backup-prep steps succeeded.
- PASS — GitHub Pages safe build, run `48063420550`; artifact built successfully. Deploy job SKIPPED.
- SKIPPED — V106 protected validation is owner-merge-only.

**Not tested:** The added standalone `node trtt-control/test-owner-approved-affiliates.js` was not directly invoked by the observed CI jobs. Live affiliate redirects, marker attribution/commission tracking, production Blogger publication and runtime behavior are NOT TESTED.

**Safety:** No publishing, deployment, booking, payment, secret access or production configuration changes were performed. Link destinations are owner-supplied and have not been independently validated by a live redirect test.


## Follow-up — live Blogger loader refresh, 2026-12-13

The Owner re-supplied the current Travelpayouts and Amazon destinations on 2026-12-13. The existing 2026-12-08 registry already contained the same 43 Travelpayouts links and six Amazon product links; a dated 2026-12-13 registry snapshot is now added at `trtt-control/owner-approved-affiliates-2026-12-13.json`.

### Root cause found in source
PR #213 was already merged at `c4a55d9310b7b14b645e9577d76e95e027358a67`, and its updated V106 app contained the refreshed links. However, the Blogger loader still referenced a different, older pinned commit. That meant the live Blogger page could continue downloading stale JavaScript even though the updated app was already merged. This is the source-level cause identified; actual browser delivery and affiliate redirects remain NOT TESTED.

### Changes in this follow-up PR
- Update `trtt-control/trtt-loader.js` to load current `@main/trtt-control/` assets and use cache key `106-affiliate-refresh-20261213`.
- Update both V106 and legacy in-folder app link references for AirHelp+, Welcome Pickups, Localrent, Yesim and DrimSim.
- Add the missing owner-supplied Travelpayouts destinations so the V106 Thinking Room catalog exposes all 43 partner destinations.
- Preserve all six exact Amazon short links.
- Add a test requiring all 43 Travelpayouts URLs and six Amazon URLs to be present in V106, tracking metadata to retain marker `787950` and TRS `606759`, and old known short codes to be absent.
- All changes remain inside `trtt-control/`, honoring the repository worker rule.

### Verification status
- PASS — GitHub read-back: registry has 43 Travelpayouts destinations and 6 Amazon product links.
- PASS — source-level consistency: every registry URL is present in V106; all supplied tracking URLs retain marker `787950` and TRS `606759`; no known stale codes remain in V106.
- PASS — loader source now targets `@main` and has a fresh cache version.
- NOT TESTED — executing `node trtt-control/test-owner-approved-affiliates.js` in CI; PR checks must provide this evidence.
- NOT TESTED — live Blogger browser rendering, CDN cache propagation, click-through redirects, locale routing, Amazon destination pages, Travelpayouts attribution and commissions.
- No production Blogger theme, published post, external deployment or payment settings were changed.
