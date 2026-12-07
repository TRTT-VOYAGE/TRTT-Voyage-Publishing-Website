# TRTT Answer Engine — Deployment and Blogger connection

This repository is the source of truth for the Answer Engine.

## Architecture
- Blogger displays the Answer Engine UI from `trtt-all-in-one.js`.
- The browser currently sends questions to `https://cocvghuj-trtt-news-bot.vercel.app/api/answer`.
- Vercel runs the server-only function in `api/answer.js`.
- Gemini and OpenRouter credentials must remain in Vercel Environment Variables. Never put keys in Blogger HTML, browser JavaScript, GitHub source, or this document.

## Required Vercel environment variables
- `GEMINI_API_KEY`
- `OPENROUTER_API_KEY`

Never paste secret values into GitHub issues, commits, chat, Blogger, or browser code.

## Vercel project configuration
- Canonical GitHub repository: `TRTT-VOYAGE/TRTT-Voyage-Publishing-Website`.
- Vercel project slug: `trttvoyage`.
- Branch: `main`.
- Root Directory: repository root.
- Build Command: `npm run build`.
- Output Directory: `dist`.
- Keep `api/answer.js` at the repository root. Vercel discovers supported functions from the root `api` directory.
- `build.js` intentionally excludes `api` from static browser assets; do not remove that exclusion.
- `vercel.json` sets the Answer Engine function duration to 30 seconds.

## Current production endpoint compatibility
The current Vercel project-domain inventory lists `cocvghuj-trtt-news-bot.vercel.app` as a verified production domain on project `trttvoyage`. This old hostname is retained as a live compatibility endpoint, not as the public brand or GitHub owner identity. Do not change it until a replacement alias has been assigned by the Owner and tested.

## Allowed Blogger origins (strict three-domain allowlist)
- `https://trttnews24bd.blogspot.com`
- `https://trttnews24bd.com`
- `https://www.trttnews24bd.com`

Do not broaden this list without the Owner's explicit approval.

## Files that must stay synchronized
- `trtt-all-in-one.js`
- `public/trtt-all-in-one.js`

These two browser files must contain identical code. Keep existing product-specific design tokens unchanged unless separately approved.

## Safe verification after the Owner deploys
1. Confirm the deployment completed successfully.
2. Confirm `https://cocvghuj-trtt-news-bot.vercel.app/api/answer` responds with HTTP 405 to a normal GET request (the endpoint accepts POST only; a GET check does not call either AI provider).
3. From each allowed Blogger origin, submit one simple test question and confirm provider results and source links render.
4. If the test fails, inspect Vercel Function Logs and fix the API/configuration before changing Blogger.
5. Do not repeatedly submit questions while debugging: every successful question can call providers and incur usage charges.

## Important limitations
- AI answers are not guaranteed to be correct; users must inspect the source links, especially for high-impact topics.
- The in-memory rate limit is best-effort and can reset when serverless instances restart.
- Do not claim the Blogger integration is live until the Owner has deployed the GitHub commit and completed the one-question smoke test.
