# Owner-approved affiliate refresh — 2026-12-08

**Scope:** Only files under `trtt-control/` were changed, in accordance with the repository's `CLAUDE.md` worker rule. No Blogger production theme, external post, deployment, or file outside this directory was changed.

**Registry:** `owner-approved-affiliates-2026-12-08.json` contains 43 owner-supplied Travelpayouts destinations and 6 Amazon product short links. Travelpayouts entries preserve the supplied marker `787950` and `trs=606759`; full `tp.media` campaign URLs are retained as metadata where the owner supplied them.

**Consumers:** `trtt-app.js` and `trtt-app-106.js` have their matched partner destinations refreshed. The Thinking Room Blogger menu now references the new partner URLs and lists the six approved Amazon picks.

**Verification plan:** Run `node --check trtt-control/trtt-app.js`, `node --check trtt-control/trtt-app-106.js`, and `node trtt-control/test-owner-approved-affiliates.js`. Production Blogger deployment and live redirect attribution are NOT TESTED.

**Safety:** No affiliate destination was opened or booked during this change. Link ownership and destination functionality are based on the URLs supplied by the owner; live redirects and commission attribution require external verification.
