undefined

## Operational Contract — Headless Publishing

**System role:** editorial source workspace and controlled publishing handoff. Content remains separate from the website/theme presentation layer and from the OS-AI governance control plane.

### Content lifecycle and state contract
INTAKE → RESEARCHED → DRAFTED → FACT_CHECKED → SEO_REVIEWED → EDITORIAL_REVIEW → OWNER_APPROVED → PUBLISH_READY → PUBLISHED → MEASURED.

A state transition must be supported by a dated record or review artifact. OWNER_APPROVED is a human decision, not an AI-generated status. PUBLISHED requires a verified destination URL or platform read-back; a generated draft is not a published post.

### Required content record
Each content item should identify its title, canonical slug, intended channel, author/editor, creation/update date, primary sources, fact-check notes, image/media provenance, affiliate disclosure where relevant, SEO metadata, editorial state and publication evidence. Do not invent sources, quotations, images, dates, prices or product claims.

### GitOps for publishing code
Use inspect → plan → feature branch → implement → relevant tests → diff/read-back → PR → Owner review/merge. Do not use a content publishing workflow as a substitute for software tests. Keep draft generation, publishing handoff and live publication as separate actions.

### Quality gates
- Verify material factual claims against primary or authoritative sources.
- Check attribution, image rights/provenance, accessibility, links, metadata and affiliate disclosures.
- Keep editorial drafts out of public build output unless explicitly approved.
- Run relevant repository tests/build checks and report exact outcomes.
- Record PASS, FAIL, NOT TESTED, NOT VERIFIED or BLOCKED; never infer publication from a successful build.

### Owner approval boundary
Owner approval is required before live Blogger publication, theme/layout mutation, production deployment, external distribution, paid promotion or changes to credentials/settings. Record destination URL and platform read-back before marking an item PUBLISHED.
