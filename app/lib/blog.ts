import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');
const WORDS_PER_MINUTE = 200;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PostMeta = {
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    readingTime: number;
    draft: boolean;
};

export type Post = PostMeta & { html: string };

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

const readingTime = (content: string) =>
    Math.max(
        1,
        Math.round(
            content.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE
        )
    );

const draftsVisible = process.env.NODE_ENV !== 'production';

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
    if (draft && !draftsVisible) return null;

    return {
        slug,
        title: String(data.title),
        description: String(data.description),
        date: new Date(String(data.date)).toISOString(),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        readingTime: readingTime(content),
        draft,
        html: marked.parse(content, { async: false }) as string,
    };
}

export function getAllPosts(): PostMeta[] {
    if (!fs.existsSync(BLOG_DIR)) return [];

    return fs
        .readdirSync(BLOG_DIR)
        .filter((file) => file.endsWith('.md'))
        .map(readPost)
        .filter((post): post is Post => post !== null)
        .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
        .map((post) => ({
            slug: post.slug,
            title: post.title,
            description: post.description,
            date: post.date,
            tags: post.tags,
            readingTime: post.readingTime,
            draft: post.draft,
        }));
}

export async function getPost(slug: string): Promise<Post | null> {
    if (!SLUG_PATTERN.test(slug)) return null;
    const file = `${slug}.md`;
    if (!fs.existsSync(path.join(BLOG_DIR, file))) return null;
    return readPost(file);
}

export function formatDate(date: string): string {
    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(date));
}
