# Blog plan: search-first topics

The blog exists to bring developers and potential clients to the site through
search, then hand them a project page or a service page. The four current posts
are project stories. They are good for trust and AI citations, but most of them
do not target a query someone types into Google.

This plan adds technical, query-led posts that still use real work as the source
material. Every post should point at a project page, a service page, or both.

## Before writing

- **Validate the query.** The volumes below are not from a keyword tool. Check
  each one in Google Search Console (Queries), Google Keyword Planner, or Bing
  Webmaster Tools before committing. Keep the post if it has a clear intent,
  even at low volume; drop it if the results are all unrelated.
- **One post, one primary query.** Put it in `seoTitle`, the first paragraph and
  one H2. Use natural variants elsewhere; do not repeat it in every heading.
- **Use original material.** A screenshot from the actual project, a code
  snippet that runs, or a decision you can defend. That is what makes the post
  worth citing and hard to copy.
- **Link both ways.** A new post links to the relevant project and service. Add
  a link from the most relevant old post back to the new one before publishing.

## Clusters

| Cluster | Search intent | Supporting pages | Posts |
| --- | --- | --- | --- |
| AI engineering | How to build a RAG/chat feature safely | `/services/ai-integration`, `/work/cliqbot`, `/work/zabaan-e-kissan` | 1, 6, 9, 10 |
| Cross-platform apps | Desktop/TV/mobile from one codebase | `/services/mobile-app`, `/work/hyper-stream`, `/work/zabaan-e-kissan` | 2, 3, 5, 13 |
| Full-stack architecture | Schema, order state, API boundaries | `/services/full-stack`, `/services/backend`, `/work/bite-savor` | 4, 7, 11 |
| Delivery and operations | Ship and keep it running | `/services/devops`, `/services/maintenance` | 8, 12 |
| Buying a build | How to scope and hire | `/services`, `/contact`, `/about` | 14 |

## Priority posts

### 1. Human-in-the-loop RAG: doctor approval with pgvector

- **Target query:** `rag chatbot human approval` / `pgvector rag nodejs`
- **Intent:** developers adding RAG to a regulated or high-risk workflow.
- **H1:** Human-in-the-loop RAG: why the approval queue is the architecture
- **seoTitle:** Human-in-the-Loop RAG With pgvector and Node.js
- **Outline:** the failure mode of answer-first RAG; job states (drafted,
  waiting, approved, rejected); only embed approved answers; OCR quality gate;
  provider adapters; the audit trail.
- **Links:** `/work/cliqbot`, `/services/ai-integration`, existing CliqBot post.
- **CTA:** "Have a workflow where a wrong answer is expensive? Tell me about it."
- **Effort:** medium. Reuses the CliqBot post but goes deeper on schema and code.

### 2. Compose Multiplatform desktop packaging

- **Target query:** `compose multiplatform desktop app dmg exe`
- **Intent:** Kotlin developers trying to ship a desktop build.
- **H1:** Packaging a Compose Multiplatform app for macOS, Windows and Linux
- **seoTitle:** Compose Multiplatform Desktop Packaging Guide
- **Outline:** the five artefacts; Apple silicon vs Intel; signing and
  notarisation; AppImage vs tarball; self-updating; what GitHub Actions can and
  cannot build without a Mac.
- **Links:** `/work/hyper-stream`, `/services/mobile-app`, existing Compose post.
- **CTA:** link to the Hyper Stream download.
- **Effort:** medium-high. Needs real build commands and a release screenshot.

### 3. Android TV focus navigation in Compose Multiplatform

- **Target query:** `jetpack compose tv focus` (autocomplete: `android tv compose focus`, `compose tv focus`)
- **Intent:** developers whose TV app looks fine but is unusable with a remote.
- **H1:** Designing focus for Android TV in Compose Multiplatform
- **seoTitle:** Android TV Focus Navigation in Compose Multiplatform
- **Outline:** focus as part of the model; explicit next/previous; D-pad vs
  keyboard; lazy rows and focus restoration; testing with a remote; the layout
  rules that make touch and mouse better too.
- **Links:** `/work/hyper-stream`, existing Compose post.
- **CTA:** "Building a TV app? I can review the focus model."
- **Effort:** low-medium. One code sample and a TV screenshot.

### 4. Food delivery database schema and order state machine

- **Target query:** `food delivery app database schema` / `order state machine nodejs`
- **Intent:** developers and founders building a delivery MVP.
- **H1:** A food delivery schema that survives real orders
- **seoTitle:** Food Delivery App Schema and Order State Machine
- **Outline:** restaurants, menu items, options, orders and line items; price
  snapshots; integer minor units; allowed transitions; idempotency; what to add
  for payments and couriers.
- **Links:** `/work/bite-savor`, `/services/backend`, existing Bite Savor post.
- **CTA:** "Need the API and admin side built? See the e-commerce service."
- **Effort:** medium. Include an ER diagram and the transition table.

### 5. Offline-first React Native with Expo and SQLite

- **Target query:** `react native offline first sqlite expo`
- **Intent:** mobile developers shipping to unreliable networks.
- **H1:** Offline-first React Native: scans, history and sync that survive a dead signal
- **seoTitle:** Offline-First React Native With Expo and SQLite
- **Outline:** local schema; write path; queue and replay; conflict rules; what
  can stay online; showing stale data honestly; testing with airplane mode.
- **Links:** `/work/zabaan-e-kissan`, `/services/mobile-app`, farming post.
- **CTA:** link to the app project page.
- **Effort:** medium. Needs a small local database example.

### 6. Urdu voice input with Whisper, FastAPI and LangGraph

- **Target query:** `urdu speech to text whisper` / `whisper fastapi streaming`
- **Intent:** developers building voice interfaces for non-English users.
- **H1:** Building an Urdu voice assistant with Whisper, FastAPI and LangGraph
- **seoTitle:** Urdu Voice Assistant With Whisper and FastAPI
- **Outline:** record and upload; transcription; streaming the answer over a
  WebSocket; reading it aloud; failure states for each step; why translation is
  not localisation.
- **Links:** `/work/zabaan-e-kissan`, `/services/ai-integration`, farming post.
- **CTA:** "Adding voice to an existing app? Let's scope it."
- **Effort:** high. Audio and streaming code take space.

### 7. A Next.js blog with real SEO and no CMS

- **Target query:** `next.js blog seo` / `next.js markdown blog sitemap`
- **Intent:** developers who want a fast blog without a CMS.
- **H1:** A Next.js blog with metadata, sitemap, RSS and schema, without a CMS
- **seoTitle:** Next.js Blog SEO Without a CMS
- **Outline:** Markdown at build time; one metadata helper; canonical and OG
  images; sitemap dates; RSS; `BlogPosting` and `FAQPage`; the mistakes that
  cost the most (duplicate titles, missing `og:site_name`, thin indexes).
- **Links:** `/blog`, `/services/full-stack`, this plan.
- **CTA:** link to the site's RSS and the contact page.
- **Effort:** low-medium. The code already exists; explain the decisions.

### 8. CloudStream extensions on desktop: the JVM compatibility layer

- **Target query:** `cloudstream extensions desktop` / `cloudstream extension jvm`
- **Intent:** users and developers of the CloudStream ecosystem.
- **H1:** Running CloudStream extensions on desktop: the JVM compatibility layer
- **seoTitle:** CloudStream Extensions on Desktop: The JVM Layer
- **Outline:** how Android-shaped extension APIs differ on the JVM; the adapter
  surface; per-extension failures; testing and reporting; why compatibility is a
  first-class feature.
- **Links:** `/work/hyper-stream`, Hyper Stream download.
- **CTA:** report a broken extension / try the app.
- **Effort:** medium-high. Requires care with third-party code.

### 9. BullMQ queues you can actually see

- **Target query:** `bullmq retry backoff` / `bullmq queue dashboard`
- **Intent:** Node.js developers running background jobs.
- **H1:** BullMQ in production: retries, backpressure and a queue you can see
- **seoTitle:** BullMQ Retries, Backpressure and Queue Visibility
- **Outline:** job states; retry and backoff; idempotency; stalled jobs; metrics
  worth showing; a small admin view; what to alert on.
- **Links:** `/work/cliqbot`, `/services/backend`, CliqBot post.
- **CTA:** "Queue falling over? I can help."
- **Effort:** medium.

### 10. AdonisJS vs Express for a production API

- **Target query:** `adonisjs vs express`
- **Intent:** developers choosing a Node.js framework.
- **H1:** AdonisJS vs Express: choosing for a real API, not a hello world
- **seoTitle:** AdonisJS vs Express for a Production API
- **Outline:** structure, validation, auth, migrations, testing, ecosystem;
  where Express still wins; migration cost; the decision rule.
- **Links:** `/services/backend`, `/work/cliqbot`, `/work/wealthsync`.
- **CTA:** link to the backend service.
- **Effort:** low-medium. Opinionated comparison, no fake benchmarks.

### 11. Next.js contact form security

- **Target query:** `next.js contact form spam protection`
- **Intent:** developers shipping a public form.
- **H1:** A Next.js contact form that does not become a spam relay
- **seoTitle:** Next.js Contact Form Spam Protection and Rate Limits
- **Outline:** server-side validation; body caps; rate limiting; honeypot;
  escaping email HTML; SMTP failure handling; what not to trust from the client.
- **Links:** `/contact`, `/services/full-stack`, `/services/maintenance`.
- **CTA:** "Want a form that behaves? See the maintenance service."
- **Effort:** low. The code exists; generalise it.

### 12. Docker + GitHub Actions deploy for Next.js

- **Target query:** `deploy next.js vps github actions docker`
- **Intent:** developers moving off a managed host.
- **H1:** Deploying Next.js to a VPS with Docker, Nginx and GitHub Actions
- **seoTitle:** Deploy Next.js to a VPS With Docker and GitHub Actions
- **Outline:** the Dockerfile; standalone output; Nginx and TLS; zero-downtime
  swap; health checks; rollback; secrets; what to monitor.
- **Links:** `/services/devops`, `/services/maintenance`, this site's CI.
- **CTA:** link to the DevOps service.
- **Effort:** medium-high. Needs a working compose file and a diagram.

### 13. Compose Multiplatform vs React Native for desktop and TV

- **Target query:** `compose multiplatform vs react native`
- **Intent:** teams choosing a cross-platform stack.
- **H1:** Compose Multiplatform vs React Native for desktop and TV
- **seoTitle:** Compose Multiplatform vs React Native for Desktop and TV
- **Outline:** what is shared; playback and input; packaging; ecosystem;
  hiring; when not to go cross-platform. Compare against real constraints, not
  a synthetic benchmark.
- **Links:** `/work/hyper-stream`, `/work/zabaan-e-kissan`, `/services/mobile-app`.
- **CTA:** "Not sure which fits? Describe the app."
- **Effort:** medium. Needs a comparison table.

### 14. How to brief a full-stack developer

- **Target query:** `how to hire full stack developer` / `freelance developer brief`
- **Intent:** buyers, not developers.
- **H1:** How to brief a full-stack developer without wasting the first week
- **seoTitle:** How to Brief a Full Stack Developer
- **Outline:** the one-page brief; must-haves vs nice-to-haves; access and data;
  acceptance criteria; budget ranges and what changes them; red flags; a
  template to copy.
- **Links:** `/services`, `/contact`, `/about`, `/work`.
- **CTA:** "Send the brief; I'll tell you what it takes."
- **Effort:** low. Strong buyer intent; link it from the contact page.

## Order and cadence

| Order | Post | Why first | Effort |
| --- | --- | --- | --- |
| 1 | Human-in-the-loop RAG (1) | Builds on an existing case study; high-value AI query | M |
| 2 | Android TV focus (3) | Low competition; unique experience | S |
| 3 | Food delivery schema (4) | Clear builder intent; project already documented | M |
| 4 | Next.js blog SEO (7) | Meta proof; links to the blog and service | S |
| 5 | Compose desktop packaging (2) | Strong developer intent; download CTA | M |
| 6 | Offline-first React Native (5) | Mobile cluster; farming project | M |
| 7 | BullMQ visibility (9) | Backend cluster; CliqBot proof | M |
| 8 | AdonisJS vs Express (10) | Comparison traffic; service link | S |
| 9 | CloudStream JVM layer (8) | Project-name search; niche but qualified | M |
| 10 | Next.js form security (11) | Reuses existing code; maintenance CTA | S |
| 11 | Urdu voice assistant (6) | Differentiated; high effort | L |
| 12 | Docker deploy (12) | DevOps cluster; high effort | L |
| 13 | Compose vs React Native (13) | Comparison; needs care | M |
| 14 | How to brief a developer (14) | Buyer intent; keep for when the service pages are refreshed | S |

Publish one every two to three weeks. Do not batch thin posts to look busy; one
post with a diagram, a code sample and a real screenshot is worth more than
four summaries.

## Keyword targets (checked December 2026)

Pulled from Google autocomplete (Pakistan/English) and Search Console. The
`Target query` on each post is the phrase to write for; the others are the
supporting questions to answer in H2s.

| Post | Primary query | Also cover | Demand | Winnable with this domain? |
| --- | --- | --- | --- | --- |
| 3 Android TV focus | `jetpack compose tv focus` | `android tv compose focus`, `compose tv focus`, `compose multiplatform android tv` | Low but exact | Yes — almost no competing post; the plan's original phrase had no autocomplete, this one does |
| 4 Food delivery schema | `food delivery database schema` | `food delivery database design`, `food delivery app database design`, `food delivery er diagram` | Moderate, exact | Yes — the exact phrase autocompletes and results are academic ER diagrams, not a working model |
| 5 Offline-first React Native | `react native offline first` | `react native offline first architecture`, `react native offline first database`, `react native expo offline first`, `supabase react native offline first` | Strong | Yes — long-tail, weak results |
| 6 Urdu voice input | `urdu speech to text api` | `whisper urdu model` | Strong but consumer-heavy | Hard — apps dominate; keep the API/developer angle |
| 7 Next.js blog SEO | `next.js markdown blog` | `next.js blog sitemap` | Weak (no autocomplete for `next.js blog seo`) | Yes, but reframe to the build, not "SEO" |
| 8 CloudStream JVM | `cloudstream extensions desktop` | `cloudstream desktop app`, `cloudstream extensions github`, `hyper stream app` | Good | Yes — project-name and setup intent |
| 9 BullMQ visibility | `bullmq dashboard` | `bullmq dashboard authentication`, `bullmq dashboard docker`, `bullmq retry backoff` | Strong | Partly — go for the auth/self-host long tails |
| 10 AdonisJS vs Express | `adonisjs vs express` | `adonisjs vs express performance` | Strong | Yes — comparison, honest benchmark needed |
| 11 Next.js form security | `next.js rate limit form` | `nextjs contact form spam` | Weak (no autocomplete) | Yes but low traffic; write only if it slots in |
| 12 Docker deploy | `nextjs docker github actions` | `deploy next js vps docker` | Moderate | Partly — crowded but developer intent is good |
| 13 Compose vs React Native | `compose multiplatform vs react native` | `... performance`, `kotlin compose multiplatform vs react native` | Strong | Partly — needs real numbers from Hyper Stream |
| 14 Brief a developer | `how to hire a full stack developer` | `how much does it cost to hire a full stack developer` | Strong | Hard — commercial, competitive |

Suggested order change based on this: after Android TV (3), go to offline-first
React Native (5), CloudStream (8), BullMQ (9), then AdonisJS vs Express (10) and
Compose vs React Native (13). Posts 11 and 14 are the weakest bets.

Search Console striking-distance queries worth fixing on existing pages now:

- `react native weather app` (and `react native weather`) — position 14-16, page 2.
- `logistics sector skill unit oman` — position 6.8, already page 1, no clicks yet.
- `bitlogicx` — position 23, needs a stronger title on `/work/bitlogicx-website`.
- `cliqbot` — position 8, one impression.

No ranking is guaranteed. These targets are chosen because they are specific,
match a developer's search intent, and have weak or thin existing results —
which is the only edge a new domain has.

## On-page checklist

Every post should have:

- `title` that reads like a headline, and a 50-60 character `seoTitle` with the
  query.
- A 150-160 character `description` that states the outcome, not "in this post".
- At least one original figure with descriptive alt text.
- Three `takeaways` and three `faq` items (see `docs/BLOG.md`).
- Links to one project page, one service page, and one related post.
- A visible publish date and an honest `updated` date.
- One H1; H2s that scan; no heading used only for styling.

## Measurement

- Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools once;
  the `Submit sitemap` workflow keeps Bing/IndexNow fresh after deploys.
- After 4-8 weeks, export GSC queries per post: impressions, clicks, average
  position, CTR. A post with impressions and no clicks needs a new title; a post
  with no impressions needs a different query or more internal links.
- Add the winning query to `seoTitle` and the first paragraph before rewriting
  the whole post.
- Track which posts send visitors to `/contact` and `/services/*`, not just
  pageviews.
- Refresh the two oldest posts every quarter with a new section and an updated
  date. Do not change the date without changing the content.
