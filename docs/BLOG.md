# Writing a post

Posts are Markdown files in `content/blog/`. There is no CMS and no database: add a file, commit, deploy.

```md
---
title: 'A title for the post'
description: 'One or two sentences used for the list page, meta description and RSS.'
date: '2026-12-07'
tags: ['React', 'AI']
draft: false
---

Body text in Markdown.
```

| Field         | Required | Notes                                                                 |
| ------------- | -------- | --------------------------------------------------------------------- |
| `title`       | yes      | Used in the list, page heading, `<title>` and structured data.        |
| `description` | yes      | Meta description, list summary and RSS summary.                       |
| `date`        | yes      | `YYYY-MM-DD`. Posts are sorted newest first.                          |
| `tags`        | no       | Shown after the reading time.                                         |
| `draft`       | no       | `true` keeps it out of production; it still renders in `npm run dev`. |

## Rules

- **The filename is the slug.** `my-first-post.md` becomes `/blog/my-first-post`. Use lowercase words separated by hyphens; any other filename is skipped.
- **No file in this folder is ignored** unless it ends in something other than `.md`. A file without `title`, `description` and `date` fails the build with a clear message rather than publishing a broken page.
- **Post files are built at deploy time.** Routes are generated from the folder, so a new post needs a deploy (or the dev server) to appear.
- **HTML in Markdown is not sanitised.** Only write posts yourself; do not render user-supplied Markdown with this pipeline.

## What gets generated

- `/blog`: the list, newest first, with date, reading time and tags.
- `/blog/<slug>`: the post, plus `BlogPosting` and breadcrumb JSON-LD.
- `/sitemap.xml`, `/llms.txt` and `/rss.xml`: each published post is included automatically.

## Styling

Body styles live under `.post-body` in `app/globals.css`. Code blocks are highlighted at build time with highlight.js using the `github-dark-dimmed` theme, so a fenced block with a language name is enough:

````md
```ts
const answer: number = 42;
```
````
