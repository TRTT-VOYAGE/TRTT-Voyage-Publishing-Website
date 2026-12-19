# Contributing to TRTT Voyage

Thank you for helping improve **TRTT Voyage**, the independent travel, publishing and digital-tools project.

---

## Code of Conduct

All contributors are expected to follow the [Code of Conduct](./CODE_OF_CONDUCT.md). Be respectful, constructive and transparent.

## How to contribute

### Report a bug
Search the [repository issues](https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website/issues) first. Include reproducible steps, expected and actual behavior, and relevant environment details. Do not include credentials or private personal data.

### Suggest an improvement
Open a feature request in this repository. Explain the user problem, proposed outcome and any privacy, licensing or operational implications.

### Submit a pull request
1. Create a descriptive feature branch from `main`.
2. Keep the change scoped and preserve existing content and integrations.
3. Run the relevant tests and `npm run build`.
4. Record any checks that could not be run as **NOT TESTED**.
5. Explain the change, evidence and production boundaries in the PR.

The approved affiliate marker `787950 LOCKED` must be preserved where affiliate integration requires it. Do not add credentials or private account data.

### Local checks

Run the aggregate test suite and build from the repository root:

```bash
npm test
npm run build
```

`npm test` currently runs the command-center, legacy, identity, PRAN invoice, Telegram serverless, and Spider Web static-render suites. For a focused change, run the matching script listed in `package.json` as well. Report any unavailable check as **NOT TESTED**; a successful local build does not prove a live deployment.

## Editorial and content standards

- Date and source-check factual/news content.
- Distinguish verified facts from commentary and AI-assisted drafts.
- Preserve image, font, code and article provenance.
- Disclose affiliate relationships clearly near applicable links.
- A draft or merged source file is not proof of a live Blogger publication.

## Ownership and project identity

- Public brand: **TRTT Voyage**.
- GitHub owner: [TRTT-VOYAGE](https://github.com/TRTT-VOYAGE).
- Canonical source repository: [TRTT-Voyage-Publishing-Website](https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website).
- Founder and repository owner: **Abu Taher**.

Technical legacy identifiers may remain where existing workflows or deployed integrations still depend on them. Do not rename or remove those identifiers without a compatibility audit.

## Contact

For collaboration, use the repository's [GitHub issues](https://github.com/TRTT-VOYAGE/TRTT-Voyage-Publishing-Website/issues) or the official links in the [README](./README.md).
