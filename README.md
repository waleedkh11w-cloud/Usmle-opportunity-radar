# USMLE Opportunity Radar

A Cloudflare Workers + D1 opportunity monitor for USMLE aspirants and international medical graduates.

## Included
- Responsive dashboard with category filters, saved/applied tracking and manual opportunity entry.
- Cloudflare Worker API and D1 schema.
- Scheduled RSS/Atom feed scanner (hourly), duplicate suppression and high-priority email alerts.
- Daily digest email and user alert preferences.
- User-managed source registry for official/public HTTPS RSS or Atom feeds.

## Deploy (Cloudflare free-tier-friendly)
1. Create a D1 database named `usmle-opportunity-radar` in Cloudflare dashboard.
2. Copy its database ID into `wrangler.toml` replacing `REPLACE_WITH_D1_DATABASE_ID`.
3. In Cloudflare Workers & Pages, create a Worker connected to this GitHub repository, root directory `/`, build command blank, deploy command `npx wrangler deploy` (or deploy with Wrangler CLI).
4. Apply schema: `npx wrangler d1 migrations apply usmle-opportunity-radar --remote`.
5. Add Worker secrets `SCAN_SECRET`, `RESEND_API_KEY`, `ALERT_FROM` (email provider config optional; leave email alerts inactive until verified sender configured).
6. Deploy. The cron trigger runs hourly.

## Local development
`npm install -D wrangler`
`npx wrangler dev`

## Add sources
Open Preferences → Monitoring sources. Add HTTPS RSS/Atom feeds from official organisations, universities, hospitals, medical societies, conference organisers and research publishers. The scanner polls them hourly.

## Important coverage limitation
This project does not scrape private accounts or bypass platform restrictions. Instagram and LinkedIn are not unrestricted RSS sources; use platform-authorized APIs/integrations or manually add public announcement links and feeds where permitted. Search engine alerts and official newsletters can supplement these sources. Every opportunity should be verified at the publisher's original page.
