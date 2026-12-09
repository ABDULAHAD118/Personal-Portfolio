# Writing a post

Posts are Markdown files in `content/blog/`. There is no CMS and no database: add a file, commit, deploy.

```md
---
title: 'A title for the post'
seoTitle: 'A shorter, search-facing title (50-60 characters)'
description: 'One or two sentences used for the list page, meta description and RSS.'
date: '2026-12-07'
updated: '2026-12-07'
tags: ['React', 'AI']
cover: '/work/banners/some-project.jpg'
coverAlt: 'What the cover shows'
takeaways:
    - 'The one thing a reader should remember.'
    - 'A concrete detail search engines and AI answers can quote.'
faq:
    - question: 'What is this post about?'
      answer: 'A direct 40-60 word answer, written to stand alone in a featured snippet.'
draft: false
---

Body text in Markdown.
```

| Field         | Required | Notes                                                                                         |
| ------------- | -------- | --------------------------------------------------------------------------------------------- |
| `title`       | yes      | H1 and list title. Narrative is fine; it does not have to match the search query.             |
| `seoTitle`    | no       | `<title>` and social title, 50-60 characters. Defaults to `title`; the brand is not appended. |
| `description` | yes      | Meta description, list summary, social card and RSS summary.                                  |
| `date`        | yes      | `YYYY-MM-DD`. Posts are sorted newest first.                                                  |
| `updated`     | no       | `YYYY-MM-DD`. Shown under the title and used for sitemap `lastmod`.                           |
| `tags`        | no       | Shown after the reading time, used as `article:tag` and schema keywords.                      |
| `cover`       | no       | Path under `public/`, ideally 1600×1000. Used on the list, the post and the OG image.         |
| `coverAlt`    | no       | Describes the cover; defaults to the title.                                                   |
| `takeaways`   | no       | 2-4 short lines rendered as "The short version" and used as the schema `abstract`.            |
| `faq`         | no       | Question/answer pairs rendered as "Common questions" and as `FAQPage` structured data.        |
| `draft`       | no       | `true` keeps it out of production; it still renders in `npm run dev`.                         |

## Rules

- **The filename is the slug.** `my-first-post.md` becomes `/blog/my-first-post`. Use lowercase words separated by hyphens; any other filename is skipped.
- **No file in this folder is ignored** unless it ends in something other than `.md`. A file without `title`, `description` and `date` fails the build with a clear message rather than publishing a broken page.
- **Post files are built at deploy time.** Routes are generated from the folder, so a new post needs a deploy (or the dev server) to appear.
- **HTML in Markdown is not sanitised.** Only write posts yourself; do not render user-supplied Markdown with this pipeline.

## Images in a post

Plain Markdown images get their width and height read from the file, so the page does not shift while they load:

```md
![What the screenshot shows](/work/hyper-stream/home.jpg)
```

For a screenshot with a caption, or two phone screenshots side by side, use a figure. The same image handling applies inside it:

```html
<figure class="post-figure">
    <img src="/work/cliqbot.jpg" alt="The CliqBot dashboard" />
    <figcaption>
        The admin dashboard: conversations, queue health and approvals.
    </figcaption>
</figure>

<figure class="post-figure post-figure--pair">
    <img src="/education/screens/en-scan.jpg" alt="Scanning a leaf" />
    <img src="/education/screens/ur-chat.jpg" alt="The chat in Urdu" />
    <figcaption>Scan and chat, both on an ordinary Android phone.</figcaption>
</figure>
```

## Answer-engine checklist

Google's AI Overviews, Perplexity and ChatGPT Search all reward the same three
things; write for them or the post competes only for blue links.

- **Answer first.** Open with a 40-60 word paragraph that answers the target
  query directly, before any context. That paragraph is what gets lifted.
- **Question headings.** Make H2s the actual questions people type
  (`How does focus navigation work on Android TV?`), not labels (`Focus`).
- **Scannable formats.** One comparison table, one numbered sequence, or one
  short bulleted list. AI summaries and featured snippets both pull these.
- **Specifics over adjectives.** Version numbers, timings, sizes, error text.
  "Focus jumped two cards" is citable; "focus felt wrong" is not.
- **Entity clarity.** Name the project, the stack and yourself the same way the
  rest of the site does, so the page attaches to the existing entity graph.
- **One source of truth per claim.** Link to the project page or the docs;
  do not restate a number you cannot back up.

## Stock photos

When a post needs a real-world image, download it into `public/work/<project>/` instead of hotlinking. Resize to about 1600px wide and keep the file under ~200KB. Unsplash and Pexels photos are free to use; credit the photographer in the caption with a link to their profile, even though Unsplash does not require it:

```html
<figcaption>
    Paper arrives folded and partly legible. Photo:
    <a href="https://unsplash.com/@brett_jordan">Brett Jordan</a> on Unsplash.
</figcaption>
```

Do not add a stock photo that only repeats the cover or the diagram. Every image should show something the text does not: a real screen, a physical constraint or the person doing the work.

## What gets generated

- `/blog`: the list, newest first, with cover, date, reading time and tags, plus `Blog` JSON-LD with every post.
- `/blog/<slug>`: the post, a table of contents, an author box, related posts, `BlogPosting` and breadcrumb JSON-LD, and article Open Graph fields.
- `/blog/<slug>/opengraph-image`: a 1200×630 social card with the title and cover.
- `/sitemap.xml`, `/llms.txt` and `/rss.xml`: each published post is included automatically, with its cover in the RSS item.

## Styling

Body styles live under `.post-body` in `app/globals.css`. Code blocks are highlighted at build time with highlight.js using the `github-dark-dimmed` theme, so a fenced block with a language name is enough:

````md
```ts
const answer: number = 42;
```
````
