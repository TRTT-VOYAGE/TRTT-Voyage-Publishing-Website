# DR-DK OS News and PRAN Edition — activation runbook

## Scope and compatibility

- Adds a separate Telegram destination named DR-DK OS News; the existing TRTT Voyage WhatsApp channel is untouched.
- The existing trttnews24bd Telegram channel is not silently repurposed.
- Blogger forwarding uses the existing RSS-only publisher. It forwards newly published feed items, never Blogger drafts.
- PRAN Invoice is a browser-side invoice draft tool that can be opened as a Telegram Mini App. It does not collect payments or persist customer data.

## 1. Create the DR-DK OS News channel

This is an owner action in Telegram; the GitHub connector cannot create Telegram channels in the owner's account.

1. In Telegram, create a new Channel named DR-DK OS News.
2. Choose a public username if desired and available; do not assume a username is free.
3. Create or select the TRTT Voyage bot through BotFather.
4. Add the bot to the new channel as an administrator with permission to post messages.
5. Copy the channel's @username or numeric chat ID into the GitHub Actions secret DR_DK_OS_NEWS_CHAT_ID.

## 2. Enable Blogger auto-posting

Repository: TRTT-VOYAGE/TRTT-Voyage-Publishing-Website

Required Actions secrets:
- TELEGRAM_BOT_TOKEN — BotFather token.
- DR_DK_OS_NEWS_CHAT_ID — the new channel username or numeric chat ID.

Required Actions variable:
- DR_DK_OS_NEWS_AUTOPUBLISH_ENABLED — set to the exact string true only after the channel and bot permissions have been verified.

The workflow DR-DK OS News — Blogger Auto-Post checks feeds every 15 minutes. Its first successful run creates a baseline and intentionally sends no historical archive. Later runs send newly published posts oldest-first and save a channel-specific delivery state. A manual run also requires the Owner's explicit confirm_manual_run input.

Activation is NOT TESTED until the new channel exists, the bot is an administrator, both secrets and the opt-in variable are configured, and a real test post is observed in the channel. The existing manual TRTT Telegram workflow and existing channel are left unchanged.

## 3. PRAN Invoice Mini App

The static app is served at /pran-invoice/ after the website's static build/deployment includes this repository revision. It supports:
- Issuer and customer labels, invoice number/date, currency selection.
- Line items, quantities, unit rates, optional tax/VAT percentage and totals.
- Browser print / Save as PDF.

It does not send, store, or settle invoices. It does not validate jurisdiction-specific invoice or VAT requirements. The Owner must review the invoice before issuing it.

To attach it to the bot:
1. Configure TELEGRAM_BOT_TOKEN as a repository Actions secret.
2. Configure PRAN_MINI_APP_URL as a repository Actions variable with the final deployed absolute HTTPS URL for /pran-invoice/.
3. Run Telegram — Set PRAN Mini App Menu Button as the repository owner.
4. Open the bot in Telegram and confirm the PRAN Invoice menu button opens the app.

The menu-button workflow calls Telegram's setChatMenuButton API. It is not run automatically by CI. The URL must be a deployed HTTPS URL; a source file or GitHub PR is not a deployment.

## 4. Bengali ↔ English translation

NOT ENABLED. The uploaded Blogger theme currently has only a CSS selector for #google_translate_element; it does not contain a Google Translate bootstrap or translation API integration. A production-quality automatic translation integration needs an approved provider, privacy review, API credentials and (for Google Cloud Translation) an explicit billing/quota decision. No paid translation API has been enabled and no token is requested in chat.

## 5. WhatsApp

No WhatsApp channel, links, settings or workflows are removed or disabled. Telegram is an additional distribution and bot interface.
