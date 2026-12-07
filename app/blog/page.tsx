import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { breadcrumbs, pageMeta, personRef } from '@/app/lib/seo';
import { getAllPosts } from '@/app/lib/blog';
import { siteConfig } from '@/app/lib/site-config';
import PageHeader from '../components/ui/PageHeader';
import JsonLd from '../components/ui/JsonLd';
import { FeaturedPost, PostCard } from '../components/Blog/PostCards';

export const metadata: Metadata = pageMeta(
    'Blog: Next.js, AI and Cross-Platform Development Notes',
    'Practical notes from Abdulahad Hussain on Next.js and React apps, AI features, React Native and Compose Multiplatform, and the decisions behind them.',
    '/blog',
    '/opengraph-image',
    'website',
    { absoluteTitle: true }
);

export default function BlogPage() {
    const posts = getAllPosts();
    const [lead, ...rest] = posts;

    return (
        <main id="main-content" tabIndex={-1}>
            <JsonLd
                data={{
                    '@graph': [
                        breadcrumbs([{ name: 'Blog', path: '/blog' }]),
                        {
                            '@type': 'Blog',
                            '@id': `${siteConfig.url}/blog#blog`,
                            name: `Writing by ${siteConfig.name}`,
                            description:
                                'Practical notes on Next.js, React, AI features, React Native and Compose Multiplatform from real projects.',
                            url: `${siteConfig.url}/blog`,
                            inLanguage: 'en',
                            author: personRef,
                            blogPost: posts.map((post) => ({
                                '@type': 'BlogPosting',
                                '@id': `${siteConfig.url}/blog/${post.slug}#post`,
                                headline: post.title,
                                description: post.description,
                                url: `${siteConfig.url}/blog/${post.slug}`,
                                datePublished: post.date,
                                dateModified: post.updated ?? post.date,
                                ...(post.cover && {
                                    image: `${siteConfig.url}${post.cover}`,
                                }),
                                ...(post.tags.length && {
                                    keywords: post.tags.join(', '),
                                }),
                                author: personRef,
                            })),
                        },
                    ],
                }}
            />
            <PageHeader
                path={[{ label: 'blog' }]}
                title={
                    <>
                        Notes from the{' '}
                        <span className="text-accent">build</span>.
                    </>
                }
                intro="What I learn building web apps, AI features and mobile products: the trade-offs, the mistakes and the parts that were harder than they looked."
            />

            <section className="border-line border-t px-6 py-14 sm:px-10 sm:py-16 lg:px-16">
                <div className="mx-auto max-w-6xl">
                    {!lead ? (
                        <p className="text-muted font-mono text-sm">
                            No posts yet.
                        </p>
                    ) : (
                        <>
                            <FeaturedPost post={lead} />

                            {rest.length > 0 && (
                                <>
                                    <div className="mt-16 mb-10 flex items-center gap-4">
                                        <span className="bg-line h-px flex-1" />
                                        <span className="text-muted font-mono text-[0.6875rem] tracking-[0.2em] uppercase">
                                            more posts
                                        </span>
                                    </div>

                                    <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                                        {rest.map((post) => (
                                            <li key={post.slug}>
                                                <PostCard post={post} />
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}

                            <div className="border-line mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
                                <p className="text-muted font-mono text-xs">
                                    {posts.length} post
                                    {posts.length === 1 ? '' : 's'} so far
                                </p>
                                <Link
                                    href="/rss.xml"
                                    className="text-muted hover:text-accent inline-flex items-center gap-2 font-mono text-xs transition-colors"
                                >
                                    follow via rss
                                    <ArrowUpRight
                                        className="size-3.5"
                                        aria-hidden
                                    />
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </section>
        </main>
    );
}
