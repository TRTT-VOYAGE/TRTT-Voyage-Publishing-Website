# TRTT Voyage — canonical identity and deployment map

**Status:** source-of-truth documentation; checked 2026-12-07.

## Canonical identity

| Layer | Canonical value | Evidence / boundary |
|---|---|---|
| Public brand | TRTT Voyage | Public-facing product identity |
| Founder / owner | Abu Taher | Owner attribution |
| GitHub owner and profile destination | `TRTT-VOYAGE` | Live GitHub repository metadata confirms this account owns the canonical repositories |
| Publishing repository | `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website` | Public repository; default branch `main` |
| Node package | `trttvoyage-publishing` | Repository `package.json` |
| Public website | `https://www.trttvoyage.com/` | Blogger-managed public site; keep separate from the Vercel app |
| Vercel project | `trttvoyage` | Connected Vercel project for this GitHub repository |

## Identity migration findings

- A GitHub API lookup of the historical repository name `TRTT-VOYAGE/Cocvghuj-trtt-news-bot` resolves to the same repository ID and current canonical repository `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`. It is a rename/redirect, not a second repository.
- Public profile and repository ownership references should point to `TRTT-VOYAGE` and the current canonical repository.
- Historical audit records, old commit authorship, immutable commit SHAs and append-only memory entries must remain intact. Do not rewrite Git history.
- The GitHub account login itself is not changed by a repository PR. Account-level profile/login settings require the account owner.

## Deployment boundaries

- Blogger remains the public website/editorial platform for `www.trttvoyage.com`.
- Vercel project `trttvoyage` is a separate application/build deployment linked to this repository. A READY deployment record is not proof that every route or integration works.
- Vercel's current production-domain inventory still lists `cocvghuj-trtt-news-bot.vercel.app` as a verified domain on project `trttvoyage`. This is an active compatibility hostname, not the public brand or GitHub owner identity. Do not remove or replace it until a new alias is explicitly assigned and tested.
- Historical `cocvghuj.github.io` GitHub Pages URLs and jsDelivr/raw GitHub asset URLs remain in code/content. Their redirect/CDN behavior has not been verified end-to-end. They remain on the compatibility audit list until replacement assets are checked.
- Existing production links, affiliate destinations and marker `787950` must not be changed by blind string replacement.
- No DNS, Blogger, Vercel project/domain, environment variable, secret, production deployment or GitHub account login is changed by this PR.

## Release naming convention

- First stable public release: `TRTT Voyage v1.0.0`
- Backward-compatible feature release: `TRTT Voyage v1.1.0`
- Backward-compatible fix: `TRTT Voyage v1.0.1`
- Breaking public/runtime change: `TRTT Voyage v2.0.0`

A GitHub Release must not be created until its tag points to the approved main commit and the release notes include the source commit, changelog, exact test evidence and deployment status. Existing tags/releases must be inventoried before selecting the first version.

## Migration acceptance criteria

1. Inventory all tracked references to the retired profile/repository identity across the nine canonical repositories.
2. Replace user-facing GitHub profile/repository attribution with the verified `TRTT-VOYAGE` owner and current repository names.
3. Preserve historical audit records and append-only logs; add corrections as new entries rather than rewriting history.
4. Verify each runtime URL (Vercel, GitHub Pages, raw GitHub and jsDelivr) before changing it.
5. Keep deployment and publishing approvals separate from source-code merge approval.

**Current result:** canonical GitHub owner/repository attribution is established in the current PR's contributor, compliance and deployment docs. A full nine-repository sweep, runtime URL migration, release inventory and end-to-end production route verification remain **IN PROGRESS / NOT TESTED**.
