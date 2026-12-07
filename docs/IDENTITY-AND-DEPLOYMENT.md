# TRTT Voyage — canonical identity and deployment map

**Status:** source-of-truth documentation; checked 2026-12-07.

## Canonical identity

| Layer | Canonical value | Evidence / boundary |
|---|---|---|
| Public brand | TRTT Voyage | Public-facing product identity |
| GitHub owner | `TRTT-VOYAGE` | Live repository metadata confirms this owner |
| Source repository | `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website` | Public repository; default branch `main` |
| Node package | `trttvoyage-publishing` | Repository `package.json` |
| Public website | `https://www.trttvoyage.com/` | Blogger-managed public site; keep separate from the Vercel app |
| Vercel project | `trttvoyage` | Connected Vercel project for this GitHub repository |

## Deployment boundaries

- Blogger remains the public website/editorial platform for `www.trttvoyage.com`.
- Vercel project `trttvoyage` is a separate application/build deployment linked to this repository. A READY deployment record is not proof that every route or integration works.
- A deployment-specific `*.vercel.app` URL is an immutable deployment address, not automatically the canonical public alias.
- The homepage currently contains the historical `cocvghuj-trtt-news-bot.vercel.app` Travel Tools destination and the build checks for that exact compatibility URL. It is intentionally **not** rewritten in this identity-only change: the replacement alias and redirect behavior have not yet been verified end-to-end.
- Historical GitHub branch names and Vercel creator/account metadata are audit history, not the public brand or repository owner. Do not bulk-rename them.
- No DNS, Blogger, Vercel project, domain, environment variable, secret, production deployment or GitHub account handle is changed by this document.

## Release naming convention

- First stable public release: `TRTT Voyage v1.0.0`
- Backward-compatible feature release: `TRTT Voyage v1.1.0`
- Backward-compatible fix: `TRTT Voyage v1.0.1`
- Breaking public/runtime change: `TRTT Voyage v2.0.0`

A GitHub Release must not be created until its tag points to the approved main commit and the release notes include the source commit, changelog, exact test evidence and deployment status. Existing tags/releases must be inventoried before selecting the first version.

## Migration acceptance criteria

1. Confirm the replacement Travel Tools URL and test it in a real browser.
2. Verify old URL redirects or remains supported; preserve affiliate marker `787950`.
3. Check all tracked references and generated build output before removing any legacy identifier.
4. Verify Blogger links, Vercel routes, GitHub Pages routes and mobile navigation independently.
5. Keep deployment and publishing approvals separate from source-code merge approval.

**Current result:** canonical repository owner, source repository, package name and Vercel project slug are identified. Full legacy URL migration, release inventory and end-to-end production route verification remain **NOT TESTED**.
