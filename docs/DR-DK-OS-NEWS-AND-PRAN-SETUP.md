# DR-DK OS News and PRAN Edition — activation runbook

This legacy runbook is superseded by [Telegram Serverless — TRTT Voyage PRAN Edition](./TELEGRAM-SERVERLESS-PRAN-EDITION.md). The current implementation runs the bot backend, Mini App static hosting, authenticated health endpoint, and Blogger feed schedule on Telegram Serverless.

- The separate DR-DK OS News channel must be created by the Owner in Telegram and the bot must be made an administrator.
- The news schedule is intentionally disabled until the actual channel username or numeric chat id is added to `tgcloud.jsonc`.
- PRAN static files are hosted by Telegram Serverless after the Owner enables Serverless in @BotFather and runs the reviewed deployment workflow.
- The separate Telegram Serverless CLI credential belongs in GitHub Actions secret `TGCLOUD_TOKEN`; it is not `OS_AI_FLEET_TOKEN` or the Bot API token.
- WhatsApp and existing TRTT Telegram destinations remain unchanged.
- Bengali ↔ English automatic translation remains NOT ENABLED pending an approved provider and privacy/cost review.
