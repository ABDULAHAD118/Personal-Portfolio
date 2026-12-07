import { getAllPosts } from '@/app/lib/blog';
import { siteConfig } from '@/app/lib/site-config';

export const dynamic = 'force-static';

const esc = (value: string) =>
    value.replace(
        /[&<>"']/g,
        (ch) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&apos;',
            })[ch] ?? ch
    );

export function GET() {
    const posts = getAllPosts();
    const latest = posts[0]?.date ?? new Date().toISOString();

    const items = posts
        .map(
            (post) => `<item>
<title>${esc(post.title)}</title>
<link>${siteConfig.url}/blog/${post.slug}</link>
<guid isPermaLink="true">${siteConfig.url}/blog/${post.slug}</guid>
<pubDate>${new Date(post.date).toUTCString()}</pubDate>
<description>${esc(post.description)}</description>
${post.tags.map((tag) => `<category>${esc(tag)}</category>`).join('\n')}
${post.cover ? `<media:content url="${esc(`${siteConfig.url}${post.cover}`)}" medium="image" />` : ''}
</item>`
        )
        .join('\n');

    const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>${esc(siteConfig.name)} — Writing</title>
<link>${siteConfig.url}/blog</link>
<description>${esc(siteConfig.shortDescription)}</description>
<language>en</language>
<lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>
<atom:link href="${siteConfig.url}/rss.xml" rel="self" type="application/rss+xml" />
${items}
</channel>
</rss>`;

    return new Response(body, {
        headers: {
            'Content-Type': 'application/rss+xml; charset=utf-8',
        },
    });
}
