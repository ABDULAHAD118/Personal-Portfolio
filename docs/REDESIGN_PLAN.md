# Design and Build Notes

Status: implemented. Branch `redesign/3d-portfolio` was merged; this file now describes the site as it exists, not the original proposal.

## Direction

- Dark, premium and roomy: near-black navy with a coral accent.
- Big editorial type and code/terminal details (`// labels`, blinking cursor, `<tags>`) instead of generic SaaS styling.
- One memorable interaction per section, driven by Motion and Lenis, rather than many small effects.

The original plan described a violet/cyan theme and real WebGL with `@react-three/fiber`. Both changed during the build: the theme moved to navy + coral, and the tech sphere is a dependency-free CSS 3D implementation. Treat this file as the source of truth.

## Identity

- **Theme tokens** (`app/globals.css`):
  - Light: cool paper `#f3f5fa`, navy ink `#0f1a2e`, coral accent `#c93a2b`.
  - Dark (default): navy `#0b1324`, slate panel `#111b31`, coral accent `#ff7a6b`.
  - White-on-coral and coral-on-navy combinations keep readable contrast.
- **Fonts** via `next/font`: `Space Grotesk` for headings, `Inter` for body, `JetBrains Mono` for labels.
- **Background**: honeycomb SVG mask that follows the theme, with a radial fade per section.
- **Theme**: dark by default; the inline script in `app/layout.tsx` reads `localStorage` before paint, so there is no flash. `app/lib/use-theme.ts` tracks the `<html class="dark">` state.

## Sections as shipped

| Section | What it does |
|---|---|
| Navbar | Hides on scroll down, shows on scroll up, theme toggle and hire link; full-screen mobile dialog with focus trap. |
| Hero | Large name, terminal intro, portrait card that tilts toward the cursor, code card on a raised 3D layer, stat counters. |
| About | Short bio, portrait, stats grid, personal details. |
| Work | Sticky stacking project cards; client work leads. Each project has a case-study page. |
| Experience | Vertical timeline with a glowing line and per-role detail pages. |
| Education | Degree, coursework and the Zabaan-e-Kissan final year project. |
| Stack | CSS 3D sphere of tech logos (Fibonacci sphere, drag to spin, auto-rotates in view). |
| Services | Numbered list of 12 services, each with its own SEO-focused page and process section. |
| Certificates | Scroll-driven flip book with a contents page and keyboard controls. |
| Contact | Form posting to `/api/contact`, email/WhatsApp links and Fiverr/Upwork cards. |
| Chatbot | "Jinny", streamed from Groq with a Gemini fallback and canned quick answers. |

## Architecture

```
app/
  layout.tsx                 root shell: fonts, theme script, Navbar, Footer, Chatbot, Lenis
  page.tsx                   home section composition
  about|work|experience|...  route segments, metadata and JSON-LD
  api/contact                validation, rate limit, Nodemailer templates
  api/chat                   Groq stream -> Gemini fallback
  lib/site-config.ts         identity, SEO, links, contentUpdated
  lib/content.ts             navigation, stack, socials, process
  lib/seo.ts                 pageMeta, breadcrumbs, byline
  lib/schema.ts              Person/WebSite + per-page schema
  lib/contact.ts             shared field limits and validation
  lib/rate-limit.ts          in-memory fixed-window limiter
  components/                sections, UI, providers
assets/assets.ts             projects, experience, education, certificates, images
docs/                        this file
```

Content is data-driven: update `assets/assets.ts`, `app/lib/content.ts` or `app/lib/site-config.ts` instead of editing markup.

## Accessibility and performance

- Keyboard focus ring on every control; skip-to-content link; `main` landmark per page.
- Mobile menu traps focus, locks Lenis/body scroll, closes on Escape or desktop resize and restores focus.
- `prefers-reduced-motion` disables Lenis, the sphere spin and the reveal animations.
- 3D is CSS transforms only, so there is no WebGL bundle; the sphere pauses off-screen.
- The demo video uses `preload="none"` and a poster; server data is static and images go through `next/image`.
- Security headers, including a production CSP, live in `next.config.ts`; contact and chat routes are validated and rate-limited.

## SEO

- Per-page titles, descriptions, canonicals, OG/Twitter tags and `article` type for case studies.
- JSON-LD for the person, site, projects, services, experience breadcrumbs, FAQs and video.
- `sitemap.xml` (with video entries), `robots.txt` (AI crawlers allowed), `manifest` and `llms.txt`.
- `contentUpdated` in `site-config.ts` drives the sitemap `lastmod`; bump it when content changes.

## Still open

- Optional: captions for the demo video, a shared rate-limit store, and a blog section.
