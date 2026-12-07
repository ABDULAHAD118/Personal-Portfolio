import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');
const WORDS_PER_MINUTE = 200;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type TocItem = { id: string; text: string; depth: 2 | 3 };

export type FaqItem = { question: string; answer: string };

export type PostMeta = {
    slug: string;
    title: string;
    seoTitle: string;
    description: string;
    date: string;
    updated: string | null;
    tags: string[];
    readingTime: number;
    cover: string | null;
    coverAlt: string;
    takeaways: string[];
    faq: FaqItem[];
    draft: boolean;
};

export type Post = PostMeta & { html: string; toc: TocItem[] };

marked.use(
    markedHighlight({
        langPrefix: 'hljs language-',
        highlight(code, lang) {
            const language =
                lang && hljs.getLanguage(lang) ? lang : 'plaintext';
            return hljs.highlight(code, { language }).value;
        },
    })
);

const plainText = (html: string) =>
    html
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();

const slugify = (text: string) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'section';

// The pixels of a local image, so Markdown images reserve space and don't shift the page.
function localImageSize(src: string) {
    if (!src.startsWith('/')) return null;
    const file = path.join(process.cwd(), 'public', src);
    if (!fs.existsSync(file)) return null;

    const buf = fs.readFileSync(file);
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e) {
        return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (buf[0] === 0xff && buf[1] === 0xd8) {
        let i = 2;
        while (i < buf.length - 9) {
            if (buf[i] !== 0xff) {
                i += 1;
                continue;
            }
            const marker = buf[i + 1];
            if (marker >= 0xc0 && marker <= 0xcf) {
                if ([0xc4, 0xc8, 0xcc].includes(marker)) {
                    i += 2;
                    continue;
                }
                return {
                    height: buf.readUInt16BE(i + 5),
                    width: buf.readUInt16BE(i + 7),
                };
            }
            i += 2 + buf.readUInt16BE(i + 2);
        }
    }
    return null;
}

// Markdown images get dimensions, lazy loading and a modest width, without asking authors for HTML.
function prepareImages(html: string) {
    return html.replace(
        /<img\s+([^>]*?)src="([^"]+)"([^>]*?)>/g,
        (match, before: string, src: string, after: string) => {
            if (/loading=/.test(before + after)) return match;
            const size = localImageSize(src);
            const dims = size
                ? ` width="${size.width}" height="${size.height}"`
                : '';
            const rest = `${before}${after}`
                .replace(/\s+/g, ' ')
                .trim()
                .replace(/\s*\/$/, '');
            return `<img src="${src}"${dims} loading="lazy" decoding="async"${rest ? ` ${rest}` : ''}>`;
        }
    );
}

// Headings get stable ids for deep links, and the same list drives the on-page contents.
function withAnchors(html: string) {
    const toc: TocItem[] = [];
    const used = new Map<string, number>();

    const out = html.replace(
        /<h([23])>([\s\S]*?)<\/h\1>/g,
        (_match, level: string, inner: string) => {
            const text = plainText(inner);
            let id = slugify(text);
            const seen = used.get(id) ?? 0;
            used.set(id, seen + 1);
            if (seen > 0) id = `${id}-${seen + 1}`;
            toc.push({ id, text, depth: Number(level) as 2 | 3 });
            return `<h${level} id="${id}">${inner}</h${level}>`;
        }
    );

    return { html: out, toc };
}

const countWords = (content: string) =>
    content.split(/\s+/).filter(Boolean).length;

function readPost(file: string): Post | null {
    const slug = file.replace(/\.md$/, '');
    if (!SLUG_PATTERN.test(slug)) return null;

    const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8');
    const { data, content } = matter(raw);

    if (!data.title || !data.description || !data.date) {
        throw new Error(
            `content/blog/${file} needs title, description and date in its frontmatter.`
        );
    }

    const draft = data.draft === true;
    if (draft && process.env.NODE_ENV === 'production') return null;

    const cover = typeof data.cover === 'string' ? data.cover : null;
    const { html, toc } = withAnchors(
        prepareImages(marked.parse(content, { async: false }) as string)
    );

    const takeaways = Array.isArray(data.takeaways)
        ? data.takeaways.map(String).filter(Boolean)
        : [];
    const faq: FaqItem[] = Array.isArray(data.faq)
        ? data.faq
              .filter(
                  (item): item is { question: unknown; answer: unknown } =>
                      typeof item === 'object' &&
                      item !== null &&
                      'question' in item &&
                      'answer' in item
              )
              .map((item) => ({
                  question: String(item.question),
                  answer: String(item.answer),
              }))
              .filter((item) => item.question && item.answer)
        : [];

    return {
        slug,
        title: String(data.title),
        seoTitle: String(data.seoTitle ?? data.title),
        description: String(data.description),
        date: new Date(String(data.date)).toISOString(),
        updated: data.updated
            ? new Date(String(data.updated)).toISOString()
            : null,
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        readingTime: Math.max(
            1,
            Math.round(countWords(content) / WORDS_PER_MINUTE)
        ),
        cover,
        coverAlt: String(data.coverAlt ?? data.title),
        takeaways,
        faq,
        draft,
        html,
        toc,
    };
}

const metaOf = (post: Post): PostMeta => ({
    slug: post.slug,
    title: post.title,
    seoTitle: post.seoTitle,
    description: post.description,
    date: post.date,
    updated: post.updated,
    tags: post.tags,
    readingTime: post.readingTime,
    cover: post.cover,
    coverAlt: post.coverAlt,
    takeaways: post.takeaways,
    faq: post.faq,
    draft: post.draft,
});

export function getAllPosts(): PostMeta[] {
    if (!fs.existsSync(BLOG_DIR)) return [];

    return fs
        .readdirSync(BLOG_DIR)
        .filter((file) => file.endsWith('.md'))
        .map(readPost)
        .filter((post): post is Post => post !== null)
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
        .map(metaOf);
}

export async function getPost(slug: string): Promise<Post | null> {
    if (!SLUG_PATTERN.test(slug)) return null;
    const file = `${slug}.md`;
    if (!fs.existsSync(path.join(BLOG_DIR, file))) return null;
    return readPost(file);
}

// Posts that share a tag with this one, newest first, then the newest posts to fill the row.
export function getRelated(post: PostMeta, count = 2): PostMeta[] {
    const others = getAllPosts().filter((p) => p.slug !== post.slug);
    const scored = others
        .map((p) => ({
            post: p,
            shared: p.tags.filter((tag) => post.tags.includes(tag)).length,
        }))
        .sort(
            (a, b) =>
                b.shared - a.shared ||
                Date.parse(b.post.date) - Date.parse(a.post.date)
        );
    return scored.slice(0, count).map((s) => s.post);
}

export function formatDate(date: string): string {
    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(date));
}

export function wordCount(post: Post): number {
    return post.html
        .replace(/<[^>]+>/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length;
}
