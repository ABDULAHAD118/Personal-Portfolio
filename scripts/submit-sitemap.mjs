#!/usr/bin/env node
// Submit the production sitemap to IndexNow (Bing, Yandex, Seznam, Naver) and,
// when credentials are present, to the Google Search Console API.
// Run locally with `npm run seo:submit:dry` to see what would be sent.
import { createSign } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const site = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://abdulahadhussain.tech'
).replace(/\/$/, '');
const dryRun = process.argv.includes('--dry-run');
const sitemapUrl = `${site}/sitemap.xml`;
const log = (message) => console.log(`[seo] ${message}`);

function findIndexNowKey() {
    if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY;
    const file = readdirSync(path.join(process.cwd(), 'public')).find((name) =>
        /^[a-f0-9]{32}\.txt$/.test(name)
    );
    return file ? file.replace(/\.txt$/, '') : null;
}

async function sitemapUrls() {
    // CI builds the site and reads the generated sitemap, because Vercel's WAF
    // can return 403 to GitHub runners. Local runs fall back to the live URL.
    const file = process.env.SITEMAP_FILE
        ? path.resolve(process.env.SITEMAP_FILE)
        : null;
    let xml;
    if (file && existsSync(file)) {
        xml = readFileSync(file, 'utf8');
        log(`Sitemap: ${process.env.SITEMAP_FILE} (local build)`);
    } else {
        const response = await fetch(sitemapUrl, {
            headers: { 'user-agent': 'portfolio-sitemap-submit/1.0' },
        });
        if (!response.ok) {
            throw new Error(
                `Could not read ${sitemapUrl}: HTTP ${response.status}`
            );
        }
        xml = await response.text();
    }
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
        match[1].replace(/&amp;/g, '&')
    );
    if (!urls.length) throw new Error(`No URLs found in ${sitemapUrl}`);
    return urls;
}

async function submitIndexNow(urls, key) {
    if (!key) {
        log(
            'IndexNow skipped: no 32-character key file in public/ or INDEXNOW_KEY set.'
        );
        return false;
    }

    const payload = {
        host: new URL(site).host,
        key,
        keyLocation: `${site}/${key}.txt`,
        urlList: urls.slice(0, 10000),
    };

    if (dryRun) {
        log(
            `IndexNow dry run: would submit ${payload.urlList.length} URLs to https://api.indexnow.org/indexnow.`
        );
        return true;
    }

    const response = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
    });
    if (![200, 202].includes(response.status)) {
        throw new Error(
            `IndexNow rejected the submission: HTTP ${response.status} ${await response.text()}`
        );
    }
    log(`IndexNow accepted ${payload.urlList.length} URLs.`);
    return true;
}

function base64url(value) {
    return Buffer.from(value).toString('base64url');
}

// The JSON can come from an environment variable (CI) or a downloaded key file
// (local setup, before it is added to GitHub).
function googleCredentials() {
    const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
    if (raw) return JSON.parse(raw);

    const file = process.env.GOOGLE_SERVICE_ACCOUNT_FILE;
    if (file) return JSON.parse(readFileSync(path.resolve(file), 'utf8'));

    return null;
}

async function googleAccessToken(credentials) {
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${base64url(
        JSON.stringify({
            iss: credentials.client_email,
            scope: 'https://www.googleapis.com/auth/webmasters',
            aud: 'https://oauth2.googleapis.com/token',
            iat: now,
            exp: now + 3600,
        })
    )}`;
    const signer = createSign('RSA-SHA256');
    signer.update(unsigned);
    const assertion = `${unsigned}.${signer.sign(credentials.private_key, 'base64url')}`;

    const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            assertion,
        }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) {
        throw new Error(
            `Google token exchange failed: HTTP ${response.status} ${data.error_description ?? ''}`.trim()
        );
    }
    return data.access_token;
}

async function submitGoogle() {
    const credentials = googleCredentials();
    if (!credentials) {
        log(
            'Google Search Console skipped: set GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_FILE.'
        );
        return false;
    }

    const gscSite = process.env.GSC_SITE_URL || `${site}/`;

    if (dryRun) {
        log(`Google dry run: would submit ${sitemapUrl} for ${gscSite}.`);
        return true;
    }

    const token = await googleAccessToken(credentials);
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
        gscSite
    )}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
    const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
        throw new Error(
            `Google Search Console rejected ${sitemapUrl}: HTTP ${response.status} ${await response.text()}`
        );
    }
    log(`Google Search Console accepted ${sitemapUrl} for ${gscSite}.`);
    return true;
}

// Read-only: show which properties the service account can actually see, so
// GSC_SITE_URL can be copied instead of guessed. This catches the most common
// failure, which is a valid key that was never added to the property.
async function listGoogleSites() {
    const credentials = googleCredentials();
    if (!credentials) {
        throw new Error(
            'Set GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_FILE to the service-account key first.'
        );
    }

    log(`Service account: ${credentials.client_email}`);
    const token = await googleAccessToken(credentials);
    const response = await fetch(
        'https://www.googleapis.com/webmasters/v3/sites',
        { headers: { authorization: `Bearer ${token}` } }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(
            `Could not list Search Console properties: HTTP ${response.status} ${data.error?.message ?? ''}`.trim()
        );
    }

    const sites = data.siteEntry ?? [];
    if (!sites.length) {
        log('No Search Console properties are shared with this account.');
        log(
            'Add the service-account email above as an owner of the property, then run this again.'
        );
        return;
    }

    log('Properties visible to this service account:');
    for (const entry of sites) {
        console.log(`  ${entry.siteUrl}  (${entry.permissionLevel})`);
    }
    log('Copy one of these exact values into GSC_SITE_URL.');
}

async function main() {
    if (process.argv.includes('--list-sites')) {
        await listGoogleSites();
        return;
    }

    log(`Site: ${site}${dryRun ? ' (dry run)' : ''}`);
    const urls = await sitemapUrls();
    log(`Sitemap: ${urls.length} URLs.`);

    const key = findIndexNowKey();
    const results = await Promise.allSettled([
        submitIndexNow(urls, key),
        submitGoogle(),
    ]);

    const failures = results.filter((result) => result.status === 'rejected');
    for (const failure of failures) {
        console.error(`[seo] ${failure.reason?.message ?? failure.reason}`);
    }
    const submitted = results.some(
        (result) => result.status === 'fulfilled' && result.value
    );
    if (!submitted && !failures.length) {
        log('Nothing submitted. Add a key file or set the Google credentials.');
    }
    if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
    console.error(`[seo] ${error.message}`);
    process.exitCode = 1;
});
