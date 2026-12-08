# TRTT Voyage OS-AI Command Center

## Page
`/os-ai-command-center.html` is a static, responsive owner-facing dashboard.

## Visual contract
- Black compact navigation with TRTT Voyage identity and Repo / PR / Issues / News / Blog destinations.
- White, GitHub-inspired content surfaces and readable typography.
- Static SVG workflow canvas with rounded nodes and connector lines. No colored animation.
- README-style article reader and green action buttons.
- Mobile navigation collapses into an accessible menu.

## Evidence contract
The dashboard reflects the repository state observed on 2026-12-08:
- Publishing Website PR #212 is OPEN, not merged.
- PR #212 checks must be verified against its current head SHA in GitHub Actions; this document does not pin a stale commit hash.
- Production deployment was not performed.
- WhatsApp Business sender integration and recipient consent are not verified; messaging is blocked.
- Google Sheets live write is not verified.
The page intentionally labels these as OPEN / NOT LIVE / NOT DEPLOYED / BLOCKED / NOT VERIFIED. It must not be changed to LIVE or SUCCESS without fresh service evidence.

## Actions
- `বিল বানাও` opens the existing local PRAN invoice builder at `/pran-invoice/`.
- `আরো পড়ো` opens the source PR #212 for release evidence.
- The Repo, PR and Issues menu links open the corresponding GitHub destinations.

## Scope
This is a new static dashboard page. It does not replace the repository's existing `index.html`, alter its PWA entrypoint, publish Blogger content, send WhatsApp messages, or deploy production.
