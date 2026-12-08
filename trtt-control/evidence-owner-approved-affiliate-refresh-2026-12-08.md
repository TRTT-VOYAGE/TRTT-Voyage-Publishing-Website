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
