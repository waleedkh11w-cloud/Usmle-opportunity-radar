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
- Scheduled scan runs in rotating batches (see v3 below). Initial official page snapshots are medium-priority leads; changes are flagged for review, not presumed to be application openings. RSS items are deduplicated by normalized link; feed dates older than 90 days are skipped.
- High-priority mail is grouped by scan and sent only when configured. Unsent high-priority items from the past two days are retried; a notification is marked sent only on successful provider response. Daily digest is generated once per Pakistan calendar day after 09:00 PKT, retried on failure; no empty digest sent.
- Source status reports HTTP/parse errors instead of implying completeness. A public page may change due to irrelevant updates, or be inaccessible to automatic requests. These leads must be verified manually. Do not bypass publisher access controls.
- The dashboard supports manual submission of public Instagram/LinkedIn announcement URLs. Direct automatic social scanning requires authorized platform access; it is not enabled. Private accounts are not scraped. Use official announcement pages as complementary coverage.
- Saved/applied tracking is now synchronized to D1 (see v3 below).

## Local tests

Node.js 22.13+ (built-in SQLite), no dependencies: `npm test`. This uses SQLite and mocked fetch for Worker API, schema and scanner tests, not live Cloudflare/Resend. For local Wrangler development: `npx wrangler dev` with a local .dev.vars file containing a test RADAR_TOKEN. Never commit .dev.vars.

## Official starter sources

USMLE, ECFMG, Johns Hopkins, Weill Cornell, UIC, AAMC VSLO, IFMSA meetings and student exchanges, ACP abstract competitions, NIH funding notices (eligibility varies; not specifically student scholarships), and AMA medical student leadership. These are starter sources rather than exhaustive coverage. All pages require verification of current availability, membership restrictions and IMG eligibility.

## Expanded monitoring and email verification
The additional idempotent migration seeds 21 official starter sources (including the previously added HEC and IFMSA leadership pages), without deleting custom sources. USMLE, ECFMG and NRMP announcement listings now extract individual article titles and direct URLs instead of recording an entire news index as one lead. For ordinary webpages, changed content is a medium-priority review lead, not evidence that applications opened. The scanner rotates least-recently-checked sources, so larger registries take multiple runs to cover. This implementation does not guarantee publisher access or real-time updates.

### Email activation
1. Create a free Resend account with your intended personal recipient email, verify it and create an API key restricted to sending.
2. In the Cloudflare Worker production runtime secrets, add `RESEND_API_KEY` and `ALERT_FROM`. The sender must be permitted by Resend. Its development sender may be restricted to the account email; use it only as permitted for testing. For durable production sending, use a verified sending domain.
3. Unlock the live Radar, enter the recipient in Alert preferences, and save both alert choices.
4. Select **Send test email**. Successful acceptance is not proof of delivery; verify in the inbox. The UI shows the last provider response status without revealing keys or recipient publicly. Test requests are limited to one per minute and the saved recipient.
5. Keep all credentials out of GitHub, including screenshots or logs.

Unrestricted direct social monitoring is not available. See the v3 public Bluesky and optional indexed-search connector below. Manually add permitted public announcement links and verify them with original organizers.

## Independent networking radar (v3)
- The Cloudflare cron runs at minute 0, 15, 30 and 45 UTC. It checks up to 10 oldest unattended sources per run, so full coverage depends on the queue size, errors and provider limits. A short database lock prevents overlapping scans. It continues without a ChatGPT session.
- Migration 0004 preserves the user's database and all existing sources. It adds APPNA calendars, Young Physicians Committee, APPNA Academy, RMCAANA events/observership and RMU alumni, ACP/AMA IMG resources, four official public Bluesky search queries, and optional five indexed-search queries. Source health and Pause/Enable are available in the dashboard.
- Bluesky is accessed using its official public AppView search endpoint. Community posts are only unverified review leads and are limited to relevant recent results. Private groups and restricted posts are not accessed. Public search can omit content.
- The optional public indexed-search connector uses Brave Search API (not a social platform scraping service). Configure `BRAVE_SEARCH_API_KEY` only if you choose a provider plan that permits the intended result usage/storage and accept its terms/pricing; it's absent by default and makes zero requests without a key. It requests up to five searches per day, on a rotating schedule, for publicly indexed LinkedIn, Instagram, Facebook, Reddit and open-web results. No guarantee of coverage, freshness or ongoing free pricing. Never enter a key in the public repository.
- A permitted Google Alerts RSS feed (if offered on your account) or any genuine published RSS/Atom feed can be added through Monitoring sources, without ChatGPT. Public direct search shortcuts are also available, and the official APPNA YPC Facebook group link is included. Google Alerts may offer email instead. Instagram/LinkedIn/Facebook/Reddit APIs need authorization; no private scraping or access-control bypass.
- Saved and applied status is now stored in D1; the old browser-local selection is imported once when you unlock. Light and dark themes follow your system by default and remember your selection on that browser.
- IMPORTANT: A free cloud system requires you to retain Cloudflare, GitHub and Resend access and stay inside provider limits. The existing Resend development sender is restricted to approved recipients; check delivery periodically and use a verified domain for production if available. Keep a private backup of the token and export your D1 database periodically. All scripts and migrations are in this repo.
- Seeded event leads are dated or flagged for verification, and are not confirmed eligibility or registrations. The dashboard keeps older records as an archive.

The current non-secret development sender is pinned in wrangler.toml and keep_vars is enabled so GitHub deployments retain dashboard configuration. If migrating to a verified sender, update ALERT_FROM in wrangler.toml too. The API key remains an encrypted Worker secret.

## v4 – compact opportunity discovery

Discover and My shortlist are the only primary workflow tabs. Settings groups provider coverage, monitoring, email and security. Filter by opportunity family or detailed type, and choose community leads or source changes separately. Known expired deadlines and routine source snapshots are excluded from the default feed. Saved/applied items are returned ahead of unsaved items, even when old.

The fifth migration adds verified official program directories and public-index queries for clinical experience, research, conferences, funding, residency and leadership. Program directories are not promises of open applications or IMG eligibility. The optional Brave integration requires a permitted API plan and `BRAVE_SEARCH_API_KEY`; an atomic D1 request counter caps attempts at 25/day and 775/month UTC. This is a request-count ceiling, not a provider billing guarantee. It does not access private groups, personal feeds or accounts. Platform APIs, indexing and provider eligibility can change. Google Alerts RSS feeds can be added independently when available.

## v5 – open applications first

The sixth migration adds an application-evidence watch table and independently researched current calls. Discover defaults to **Open applications**. A listing needs a current (48 hours) confirmation from an allowlisted official organizer source, an explicit rolling application or unambiguous future deadline, or a source-specific confirmed application window. Known closed and expired entries are excluded from Discover (saved history is retained). Unverified social posts, directories and page changes are separate. The scheduled scanner checks previously verified URLs daily, attempts to verify new official candidate links, and demotes unconfirmed or inaccessible pages rather than guessing. This conservative heuristic may miss valid calls and does not guarantee individual eligibility, availability of places or a functioning third-party form. Email alerts now select only newly discovered officially confirmed open calls. The public search key still needs activation for indexed social discovery.

## v6 – Local Activities (Islamabad and Rawalpindi)

A separate Local Activities view has the same open applications / other leads filters as the international radar. Dedicated categories cover local research conferences, medical journal submission portals, online abstract submissions, MUNs, debates, olympiads, extracurricular competitions, networking, volunteering, workshops and arts. The seventh migration adds 27 organizer/academic sources, seven public-index search queries (including each of Facebook, Instagram, LinkedIn and Reddit), 12 researched initial entries and source-specific availability evidence for four open calls. Known event end dates are stored separately from application deadlines. Journal submission portals are leads unless actual acceptance is confirmed, since most require complete manuscripts. ISCOMS submission is online but presentations are in person. Local organizer link extraction excludes generic archives and clearly retrospective reports. Public-index discovery still needs a search API key. The count limit is 30/day, 930/month, below 1,000 web requests at the currently advertised $5 monthly credit; provider pricing may change. Official sources continue to work without that key.
