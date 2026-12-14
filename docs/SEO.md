# Sitemap submission

Google no longer supports the old `google.com/ping?sitemap=...` endpoint. This
repo submits through two supported paths instead:

- **IndexNow** for Bing, Yandex, Seznam and Naver. It takes the URLs from
  `/sitemap.xml` and pings them after a production deploy.
- **Google Search Console API** for Google, using a service account and the
  sitemap API rather than a ping.

Both are optional and independent. If neither is configured, the script exits
cleanly.

## Metadata rules

Every page in the sitemap is kept inside the range Google shows, and the whole set
is checked against the built site before a release:

| Field | Target | Where it comes from |
| --- | --- | --- |
| `<title>` | 30-60 characters | page metadata, absolute where the page sets its own |
| `<meta description>` | 120-160 characters, unique | page metadata; never a shared byline |
| canonical | exactly one, matching the served URL | `pageMeta` |
| `og:image` | 1200x630 | `/og/home.jpg`, `/og/work/<slug>.jpg` or the blog OG route |
| `<h1>` | exactly one | page header |
| `<img alt>` | present on every image | components |

Details worth knowing:

- **Absolute titles.** Pages that carry their own query in the title
  (`serviceTitles`, project `seoTitle`, experience `seoTitle`) pass
  `absoluteTitle: true`, so the `| Abdulahad Hussain` template suffix does not
  push them over 60 characters. Pages without one keep the brand suffix.
- **Service descriptions.** `serviceDescriptions` in `app/lib/seo.ts` holds one
  hand-written 150-160 character description per service. The old shared byline
  made all twelve descriptions 180+ characters and nearly identical.
- **Project OG cards.** Banners are 1440x900 or 1600x1000, so each project also
  gets a cropped 1200x630 card at `public/og/work/<slug>.jpg`, used for
  `og:image` and the `SoftwareApplication` schema image.
- **Schema type.** A project is `MobileApplication` only when
  `mobileApp: true`; installable desktop/web products use `SoftwareApplication`
  through the `app` field, everything else is `WebApplication`.
- **One indexed host.** Only `abdulahadhussain.com` is indexed. `next.config.ts`
  308s `www.abdulahadhussain.com` and the old `abdulahadhussain.tech` (and its
  `www`) to it. The domain is fixed in `app/lib/site-config.ts`, not an env var.
  Keep `.tech` attached in Vercel and renewed so the redirects keep passing its
  ranking.
- **Icons.** The favicon and PWA icons are transparent cut-outs, so no dark
  square shows on a light tab strip. `apple-touch-icon.png` stays opaque navy
  because iOS fills a transparent touch icon with black. Regenerate the set with
  `node scripts/make-icons.mjs`; it rebuilds every size and the multi-size ICO
  from `public/abdulahad-hussain.png`.

To re-check after a content change, build, run `next start`, then crawl
`sitemap.xml` and assert the table above on every URL.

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

Google needs three things: an enabled API, a service account, and that account
added to the property you already verified.

### 1. Enable the API

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a
   project (or pick an existing one).
2. Go to **APIs & Services → Library**, search for **Google Search Console
   API**, and click **Enable**.

### 2. Create the service account and key

1. Go to **IAM & Admin → Service accounts → Create service account**.
2. Name it something recognisable, for example `gsc-sitemap-submitter`. No
   project-level role is needed; access comes from the Search Console property.
3. Open the new account, go to **Keys → Add key → Create new key → JSON**, and
   download the file. Keep it out of git.
4. Copy the account email, which looks like
   `gsc-sitemap-submitter@your-project.iam.gserviceaccount.com`.

### 3. Add the account to the property

1. In [Search Console](https://search.google.com/search-console), open the
   property and go to **Settings → Users and permissions → Add user**.
2. Paste the service-account email and give it **Owner** permission.

Which property string to use:

- **Domain property:** `sc-domain:abdulahadhussain.com`
- **URL-prefix property:** `https://abdulahadhussain.com/` (trailing slash
  included)

Both work, but the value must match the property the account was added to. If
you are unsure which one you created, use the check below.

### 4. Check which properties the key can see

```bash
GOOGLE_SERVICE_ACCOUNT_FILE="$HOME/Downloads/your-key.json" npm run seo:google:check
```

This prints the service-account email and every property it can access, with
the exact `siteUrl` to copy. If it prints nothing, the account was not added to
the property or the key is wrong.

### 5. Submit locally once

```bash
GOOGLE_SERVICE_ACCOUNT_FILE="$HOME/Downloads/your-key.json" \
  GSC_SITE_URL="sc-domain:abdulahadhussain.com" \
  npm run seo:submit
```

A successful run prints `Google Search Console accepted …`. This also sends the
URLs to IndexNow, which is harmless.

### 6. Add it to GitHub Actions

With the GitHub CLI, from the repository root:

```bash
gh secret set GOOGLE_SERVICE_ACCOUNT_JSON < "$HOME/Downloads/your-key.json"
gh variable set GSC_SITE_URL --body "sc-domain:abdulahadhussain.com"
```

Or use the web UI: **Settings → Secrets and variables → Actions**. Add
`GOOGLE_SERVICE_ACCOUNT_JSON` as a secret (paste the whole JSON) and
`GSC_SITE_URL` as a variable.

Then run **Actions → Submit sitemap → Run workflow** and check the log for:

```
[seo] Google Search Console accepted https://abdulahadhussain.com/sitemap.xml for sc-domain:abdulahadhussain.com.
```

The script signs a JWT with the private key, exchanges it for an access token,
then calls:

```
PUT https://www.googleapis.com/webmasters/v3/sites/<site>/sitemaps/<sitemap>
```

### Troubleshooting

| Error | Cause |
| --- | --- |
| `403 The caller does not have permission` | The account is not an owner of that property, or `GSC_SITE_URL` names a different property. |
| `404 Site not found` | Wrong property string: missing trailing slash on a URL-prefix property, or missing `sc-domain:` prefix. |
| `403 SERVICE_DISABLED` | The Search Console API is not enabled in the Cloud project. |
| `invalid_grant` on token exchange | The JSON is truncated, the key was deleted, or the system clock is wrong. |

Submitting the sitemap does not request indexing for individual URLs. Use
**URL Inspection → Request indexing** for a new post you want crawled sooner.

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
