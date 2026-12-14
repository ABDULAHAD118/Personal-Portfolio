# Personal Portfolio

My portfolio and case-study site: a single-page home plus project, experience, service, education and certificate pages, a contact form and an AI assistant.

Live at [abdulahadhussain.com](https://abdulahadhussain.com).

## Stack

- **Next.js 16** (App Router, Turbopack) and **React 19**
- **Tailwind CSS v4** with theme tokens in `app/globals.css`
- **Motion** for animation and **Lenis** for smooth scrolling
- **Nodemailer** for the contact form, **Groq + Google Gemini** for the chatbot
- **Vercel Analytics / Speed Insights**

## Getting started

```bash
npm install
cp .env.example .env   # then fill in the values you need
npm run dev
```

The dev server runs on `http://localhost:3000`.

## Environment variables

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, robots, structured data, `llms.txt` and emails. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Contact form delivery. |
| `CONTACT_EMAIL` | Where contact messages are sent (defaults to `SMTP_USER`). |
| `GEMINI_API_KEY` | Chatbot fallback provider. |
| `GROQ_API_KEY` | Chatbot primary provider. |
| `GROQ_MODEL`, `GEMINI_MODEL` | Optional provider model overrides. |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console verification tag. |
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager container, loaded on production builds only (defaults to `GTM-MNKQNS9Q`). |
| `GITHUB_URL`, `LINKEDIN_URL`, `INSTAGRAM_URL` | Links used in the auto-reply email footer. |

Without AI keys the chatbot still answers with a canned introduction. Without SMTP settings the contact form tells visitors to use WhatsApp.

## Scripts

```bash
npm run dev        # dev server on 0.0.0.0:3000
npm run dev:port   # dev server on port 4000
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
```

## Where content lives

| File | Contents |
|---|---|
| `app/lib/site-config.ts` | Name, role, links, SEO keywords, location, `contentUpdated`. |
| `app/lib/content.ts` | Navigation, tech stack, socials, work process. |
| `assets/assets.ts` | Projects, experience, education, certificates, stats, images. |
| `app/lib/chatbot-knowledge.ts` | What the assistant knows and says. |
| `docs/REDESIGN_PLAN.md` | The current design direction and how the site is built. |
| `docs/BLOG.md` | How to write, illustrate and publish a post. |
| `docs/BLOG-PLAN.md` | Keyword-targeted post ideas, clusters and publishing order. |
| `docs/SEO.md` | Sitemap submission to IndexNow and Google Search Console. |

When you change projects, experience or services, bump `contentUpdated` in `site-config.ts` so the sitemap reports a useful `lastmod`.

## Routes

- `/` — home: hero, about, work, experience, education, stack, services, certificates, contact
- `/about`, `/work`, `/work/[slug]`, `/experience`, `/experience/[slug]`
- `/education`, `/services`, `/services/[slug]`, `/certificates`, `/contact`
- `/api/contact` — validates and rate-limits messages, then sends the owner email and an auto-reply
- `/api/chat` — streams answers from Groq, falling back to Gemini
- `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/llms.txt`, `/og/home.jpg`, `/icon-*.png`

## Deployment

Deployed on Vercel. Set the variables above in the project settings, with `NEXT_PUBLIC_SITE_URL=https://abdulahadhussain.com`. `next.config.ts` redirects `www`, the old `abdulahadhussain.tech` domain and the old Vercel hostname to the canonical domain, and adds security headers.

The API rate limits are held in memory per serverless instance; they stop bursts but are not a global quota across regions. Use a shared store such as Upstash Redis if that is needed.
