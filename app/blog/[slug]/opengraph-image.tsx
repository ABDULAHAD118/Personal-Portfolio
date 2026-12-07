import { ImageResponse } from 'next/og';
import fs from 'node:fs';
import path from 'node:path';
import { formatDate, getAllPosts, getPost } from '@/app/lib/blog';
import { siteConfig } from '@/app/lib/site-config';

// Per-post social card: the title on the left, a framed cover on the right.
export const alt = `Writing by ${siteConfig.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const bg = '#0b1324';
const panel = '#101a2f';
const fg = '#e6ebf5';
const muted = '#a6b1c7';
const accent = '#ff7a6b';
const line = 'rgba(230,235,245,0.12)';

type Props = { params: Promise<{ slug: string }> };

// Cards are generated at build time, one per post.
export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((post) => ({ slug: post.slug }));
}

function coverDataUrl(cover: string | null) {
    if (!cover?.startsWith('/')) return null;
    try {
        const file = path.join(process.cwd(), 'public', cover);
        const ext = path.extname(file).slice(1).replace('jpg', 'jpeg');
        return `data:image/${ext};base64,${fs.readFileSync(file).toString('base64')}`;
    } catch {
        return null;
    }
}

export default async function PostOpenGraphImage({ params }: Props) {
    const { slug } = await params;
    const post = await getPost(slug);
    const title = post?.title ?? siteConfig.title;
    const cover = coverDataUrl(post?.cover ?? null);
    const titleSize = title.length > 46 ? 56 : 68;

    return new ImageResponse(
        <div
            style={{
                display: 'flex',
                width: '100%',
                height: '100%',
                background: bg,
                color: fg,
                fontFamily: 'sans-serif',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    width: cover ? 760 : '100%',
                    padding: '58px 56px 54px 72px',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: muted,
                        fontSize: 24,
                        fontFamily: 'monospace',
                        letterSpacing: '0.08em',
                    }}
                >
                    <span
                        style={{
                            display: 'flex',
                            width: 40,
                            height: 3,
                            background: accent,
                            marginRight: 18,
                        }}
                    />
                    writing / engineering
                </div>

                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div
                        style={{
                            display: 'flex',
                            maxWidth: 640,
                            fontSize: titleSize,
                            fontWeight: 800,
                            lineHeight: 1.08,
                            letterSpacing: '-2px',
                        }}
                    >
                        {title}
                    </div>
                    {post && post.tags.length > 0 && (
                        <div
                            style={{
                                display: 'flex',
                                gap: 18,
                                marginTop: 28,
                                color: accent,
                                fontSize: 22,
                                fontFamily: 'monospace',
                            }}
                        >
                            {post.tags.slice(0, 3).map((tag) => (
                                <span key={tag}>#{tag}</span>
                            ))}
                        </div>
                    )}
                </div>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        color: muted,
                        fontSize: 23,
                        fontFamily: 'monospace',
                    }}
                >
                    <span style={{ color: fg }}>{siteConfig.name}</span>
                    <span style={{ color: accent }}>·</span>
                    <span>{siteConfig.domain}</span>
                </div>
            </div>

            {cover && (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 440,
                        height: '100%',
                        background: panel,
                        borderLeft: `1px solid ${line}`,
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            width: 352,
                            height: 220,
                            border: `1px solid ${line}`,
                            borderRadius: 14,
                            overflow: 'hidden',
                        }}
                    >
                        {/* Satori needs the raw image; it is already read from disk. */}
                        <img
                            src={cover}
                            alt=""
                            width={352}
                            height={220}
                            style={{
                                width: 352,
                                height: 220,
                                objectFit: 'cover',
                            }}
                        />
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            marginTop: 22,
                            color: muted,
                            fontSize: 19,
                            fontFamily: 'monospace',
                        }}
                    >
                        <span
                            style={{
                                display: 'flex',
                                width: 6,
                                height: 6,
                                borderRadius: 3,
                                background: accent,
                            }}
                        />
                        {post ? formatDate(post.date) : 'Writing'}
                        {post && (
                            <span style={{ color: muted }}>
                                · {post.readingTime} min read
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>,
        size
    );
}
