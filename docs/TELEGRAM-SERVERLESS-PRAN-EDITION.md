# Telegram Serverless — TRTT Voyage PRAN Edition

## Architecture

This project uses Telegram Serverless as the bot backend and Mini App host. It does not require Vercel or a separately provisioned VPS for the Telegram bot.

- Bot handlers: `tgcloud/handlers/`
- Mini App endpoints: `tgcloud/endpoints/`
- Background tasks: `tgcloud/tasks/`
- Shared modules: `tgcloud/lib/`
- Mini App static files: `pran-invoice/`
- Platform config: `tgcloud.jsonc`

Telegram serves the static app at `https://app<app_id>.tgcloud.ai/` after a successful Serverless deployment. The exact app URL is printed by `tgcloud push`. The Mini App is still a web front-end; Telegram hosts its built/static files as part of the Serverless project.

## Owner activation — required before deployment

1. Open @BotFather and select the TRTT Voyage bot.
2. Open **Serverless** and turn it on.
3. In **Serverless → CLI Access**, create/copy the CLI access token. This is separate from the Telegram Bot API token and from `OS_AI_FLEET_TOKEN`.
4. Add that token to this repository's GitHub Actions secrets as `TGCLOUD_TOKEN`. Never paste it into chat or commit it.
5. Review and merge the PR.
6. Run **Telegram Serverless — Deploy PRAN Edition** with `confirm_deploy=true`.
7. Read the exact `https://app<app_id>.tgcloud.ai/` URL from the successful deployment log, then configure the bot's Menu Button in @BotFather to open that URL.
8. Open the bot in Telegram, tap **PRAN Invoice**, and verify the Mini App health indicator reports the authenticated Serverless endpoint.

The deployment workflow is manual and Owner-gated. It runs `tgcloud status` before `tgcloud push`. It never runs automatically on a PR or merge.

## PRAN invoice scope

The current PRAN app calculates invoice line items, subtotal, VAT/tax and total locally, and supports browser print / Save as PDF. It does not yet save drafts to the cloud database, send invoices, issue fiscal documents, or collect payments. The `health` endpoint verifies that the Mini App can call its authenticated Serverless backend without exposing bot credentials.

## DR-DK OS News

The `publishNews` task reads the two public Blogger JSON feeds, creates a no-send baseline on first execution, then forwards newly published posts oldest-first. It uses Telegram Serverless KV to record each successfully delivered post immediately, preventing a later failure in the same batch from replaying earlier successful sends.

The schedule is deliberately disabled in `tgcloud.jsonc` until the Owner:
1. Creates a separate Telegram channel named **DR-DK OS News**.
2. Adds the TRTT Voyage bot as an administrator with permission to post.
3. Supplies the channel's actual public @username or numeric chat id in the schedule input `channelId`.
4. Reviews the schedule and explicitly enables it before a Serverless deployment.

The schedule checks every 15 minutes (UTC). Existing TRTT Telegram destinations are not repurposed. WhatsApp is not changed.

## Security and cost

- No Telegram token is committed to this repository.
- Mini App endpoint identity comes from Telegram Serverless' validated `ctx.initData`; client-provided `initDataUnsafe` is not used for server authorization.
- Telegram Serverless is Telegram-hosted infrastructure. Pricing, availability and account limits must be confirmed in the Owner's BotFather / Telegram account; this repository does not assume unlimited free usage.
- The deployment workflow requires a separate `TGCLOUD_TOKEN` secret.
