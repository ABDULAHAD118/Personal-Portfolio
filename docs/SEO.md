# Sitemap submission

Google no longer supports the old `google.com/ping?sitemap=...` endpoint. This
repo submits through two supported paths instead:

- **IndexNow** for Bing, Yandex, Seznam and Naver. It takes the URLs from
  `/sitemap.xml` and pings them after a production deploy.
- **Google Search Console API** for Google, using a service account and the
  sitemap API rather than a ping.

Both are optional and independent. If neither is configured, the script exits
cleanly.

## Local check

```bash
npm run seo:submit:dry
```

This reads the live sitemap and prints what would be sent. It does not need
credentials and does not send anything. A normal run is:

```bash
npm run seo:submit
```

## IndexNow

The key is public by design. This repo ships one as
`public/91cc2b24926cd0d7ff37b3ce5990b0cd.txt`; the filename is the key and the
file contains the same value. The script finds any 32-character hex `.txt` file
in `public/`, so no environment variable is required.

To rotate the key:

1. Generate 32 hex characters: `openssl rand -hex 16`.
2. Add `public/<key>.txt` containing the key.
3. Delete the old file.
4. Optionally set `INDEXNOW_KEY` in the environment; it overrides the file.

The key file must be live at `https://<domain>/<key>.txt` when the submission
runs. The workflow waits for a successful production deployment, so it is.

## Google Search Console

1. Create or choose a Google Cloud project and enable the **Search Console API**.
2. Create a **service account**, then create a JSON key for it.
3. In Search Console, add the service-account email as an **owner** of the
   property. A URL-prefix property (`https://example.com/`) and a domain
   property (`sc-domain:example.com`) both work; the value must match.
4. Add `GOOGLE_SERVICE_ACCOUNT_JSON` as a repository secret. Paste the whole
   JSON object on one line.
5. Add `GSC_SITE_URL` as a repository variable with the exact property, for
   example `https://abdulahadhussain.tech/`. If omitted, the script uses the
   site URL with a trailing slash.

The script signs a JWT with the service-account private key, exchanges it for an
access token, then calls:

```
PUT https://www.googleapis.com/webmasters/v3/sites/<site>/sitemaps/<sitemap>
```

## GitHub Actions

`.github/workflows/seo-submit.yml` runs on:

- a successful Vercel production deployment (`deployment_status`), skipping
  previews;
- manual **Run workflow** from the Actions tab.

The workflow only exists on the default branch once this lands on `main`. Until
then, run `npm run seo:submit` locally or trigger it after merging.

The workflow builds the site and reads the generated
`.next/server/app/sitemap.xml.body` instead of fetching the public sitemap.
Vercel's firewall can return `403` to GitHub's runners, which made the first
version of the job fail even though the site was live. Local runs still fetch
the public sitemap unless `SITEMAP_FILE` is set.

If Vercel is not connected to GitHub deployments, the `deployment_status` event
will not fire. Use the manual run after a deploy, or add a scheduled trigger.

## What success looks like

- IndexNow returns `200` or `202`.
- Google returns `2xx` for the sitemap PUT.
- Search Console shows the sitemap under **Sitemaps** with a recent
  "Last read" date.
- Bing Webmaster Tools shows the submitted URLs under **IndexNow**.

A submission is a request to crawl, not a ranking guarantee. Keep the content
plan in `docs/BLOG-PLAN.md` moving so there is something worth indexing.
