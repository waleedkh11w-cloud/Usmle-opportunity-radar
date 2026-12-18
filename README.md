# USMLE Opportunity Radar

Personal monitoring dashboard for an international medical student pursuing USMLE. Existing Cloudflare Worker and D1 database are retained.

## Deployment

Cloudflare Worker: `usmle-opportunity-radar`; D1 binding `DB` points to `usmledatabase` (existing ID in wrangler.toml).
Connect the Worker to this repository's main branch with repository root as working directory and deploy command `npx wrangler deploy`. No frontend build is required.
The Worker automatically applies an idempotent schema and seeds its official sources when the first scheduled scan or authorized API request runs. Alternatively use `npx wrangler d1 migrations apply usmledatabase --remote` with authorized Cloudflare credentials. No existing data is deleted.
Set a random, private `RADAR_TOKEN` in Worker Settings → Variables and Secrets (Secret type). A previously configured `SCAN_SECRET` works as a fallback. Do **not** commit credentials to GitHub. Enter the token using Unlock radar in the dashboard; it is stored only in the browser's session storage. Close the tab to clear its session. All data APIs fail closed without a configured token.
Set `RESEND_API_KEY` and `ALERT_FROM` as Worker secrets after configuring a verified Resend sender. Enter your recipient email and preferences in the authenticated dashboard. Email requires a sender authorized by Resend; there is no automatic mail until configuration is complete.

## Verify

- Open the deployed Worker URL and `/api/health`; the health endpoint reports database readiness, email configuration and access-token status, without disclosing personal data.
- Unlock the dashboard with the token and press Scan now. Verify source status, last-run time and new leads; confirm actual eligibility and deadlines on original sites.
- Scheduled scan runs hourly (12 sources per invocation, least recently checked first). Initial official page snapshots are medium-priority leads; changes are flagged for review, not presumed to be application openings. RSS items are deduplicated by normalized link; feed dates older than 90 days are skipped.
- High-priority mail is grouped by scan and sent only when configured. Unsent high-priority items from the past two days are retried; a notification is marked sent only on successful provider response. Daily digest is generated once per Pakistan calendar day after 09:00 PKT, retried on failure; no empty digest sent.
- Source status reports HTTP/parse errors instead of implying completeness. A public page may change due to irrelevant updates, or be inaccessible to automatic requests. These leads must be verified manually. Do not bypass publisher access controls.
- The dashboard supports manual submission of public Instagram/LinkedIn announcement URLs. Direct automatic social scanning requires authorized platform access; it is not enabled. Private accounts are not scraped. Use official announcement pages as complementary coverage.
- Saved/applied tracking remains local to the browser.

## Local tests

Node.js 22.13+ (built-in SQLite), no dependencies: `npm test`. This uses SQLite and mocked fetch for Worker API, schema and scanner tests, not live Cloudflare/Resend. For local Wrangler development: `npx wrangler dev` with a local .dev.vars file containing a test RADAR_TOKEN. Never commit .dev.vars.

## Official starter sources

USMLE, ECFMG, Johns Hopkins, Weill Cornell, UIC, AAMC VSLO, IFMSA meetings and student exchanges, ACP abstract competitions, NIH funding notices (eligibility varies; not specifically student scholarships), and AMA medical student leadership. These are starter sources rather than exhaustive coverage. All pages require verification of current availability, membership restrictions and IMG eligibility.
