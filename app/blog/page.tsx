import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { breadcrumbs, pageMeta } from '@/app/lib/seo';
import { formatDate, getAllPosts } from '@/app/lib/blog';
import PageHeader from '../components/ui/PageHeader';
import JsonLd from '../components/ui/JsonLd';

export const metadata: Metadata = pageMeta(
    'Writing: Notes on Full Stack, AI and Shipping',
    'Notes from Abdulahad Hussain on building full stack web apps, AI features, mobile apps and the decisions behind them.',
    '/blog'
);

export default function BlogPage() {
    const posts = getAllPosts();

    return (
        <main>
            <JsonLd data={breadcrumbs([{ name: 'Blog', path: '/blog' }])} />
            <PageHeader
                path={[{ label: 'blog' }]}
                title={
                    <>
                        Notes from the{' '}
                        <span className="text-accent">build</span>.
                    </>
                }
                intro="What I learn building web apps, AI features and mobile products, written for the next person who has to ship the same thing."
            />

            <section className="border-line border-t px-6 py-16 sm:px-10 sm:py-20 lg:px-16">
                {posts.length === 0 ? (
                    <p className="text-muted mx-auto max-w-4xl font-mono text-sm">
                        No posts yet.
                    </p>
                ) : (
                    <ul className="mx-auto max-w-4xl">
                        {posts.map((post) => (
                            <li
                                key={post.slug}
                                className="border-line border-b"
                            >
                                <Link
                                    href={`/blog/${post.slug}`}
                                    className="group grid gap-3 py-8 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-8"
                                >
                                    <time
                                        dateTime={post.date}
                                        className="text-muted font-mono text-xs"
                                    >
                                        {formatDate(post.date)}
                                    </time>
                                    <div>
                                        <h2 className="font-heading group-hover:text-accent text-2xl font-semibold tracking-tight transition-colors">
                                            {post.title}
                                        </h2>
                                        <p className="text-muted mt-2 leading-relaxed">
                                            {post.description}
                                        </p>
                                        <p className="text-muted mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6875rem]">
                                            <span>
                                                {post.readingTime} min read
                                            </span>
                                            {post.tags.map((tag) => (
                                                <span key={tag}>#{tag}</span>
                                            ))}
                                            {post.draft && (
                                                <span className="text-accent">
                                                    draft
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                    <ArrowUpRight
                                        className="text-muted group-hover:text-accent hidden size-5 transition-colors sm:block"
                                        aria-hidden
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    );
}
