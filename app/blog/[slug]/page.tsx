import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import 'highlight.js/styles/github-dark-dimmed.css';
import { breadcrumbs, pageMeta, personRef } from '@/app/lib/seo';
import { siteConfig } from '@/app/lib/site-config';
import { formatDate, getAllPosts, getPost } from '@/app/lib/blog';
import PageHeader from '../../components/ui/PageHeader';
import JsonLd from '../../components/ui/JsonLd';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const post = await getPost(slug);
    if (!post) return {};
    return pageMeta(
        post.title,
        post.description,
        `/blog/${post.slug}`,
        '/opengraph-image',
        'article'
    );
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params;
    const post = await getPost(slug);
    if (!post) notFound();

    const url = `${siteConfig.url}/blog/${post.slug}`;

    return (
        <main>
            <JsonLd
                data={{
                    '@graph': [
                        breadcrumbs([
                            { name: 'Blog', path: '/blog' },
                            {
                                name: post.title,
                                path: `/blog/${post.slug}`,
                            },
                        ]),
                        {
                            '@type': 'BlogPosting',
                            '@id': `${url}#post`,
                            headline: post.title,
                            description: post.description,
                            datePublished: post.date,
                            dateModified: post.date,
                            url,
                            mainEntityOfPage: url,
                            author: personRef,
                            publisher: personRef,
                            image: `${siteConfig.url}/opengraph-image`,
                            keywords: post.tags.join(', '),
                            inLanguage: 'en',
                        },
                    ],
                }}
            />
            <PageHeader
                path={[{ label: 'blog', href: '/blog' }, { label: 'post' }]}
                title={post.title}
                intro={post.description}
            />

            <article className="border-line border-t px-6 py-16 sm:px-10 sm:py-20 lg:px-16">
                <div className="mx-auto max-w-3xl">
                    <div className="text-muted flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs">
                        <time dateTime={post.date}>
                            {formatDate(post.date)}
                        </time>
                        <span>{post.readingTime} min read</span>
                        {post.tags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                        ))}
                    </div>

                    <div
                        className="post-body mt-10"
                        dangerouslySetInnerHTML={{ __html: post.html }}
                    />

                    <div className="border-line mt-14 border-t pt-8">
                        <Link
                            href="/blog"
                            className="hover:text-accent flex items-center gap-2 font-mono text-sm transition-colors"
                        >
                            <ArrowLeft className="size-4" aria-hidden />
                            all posts
                        </Link>
                    </div>
                </div>
            </article>
        </main>
    );
}
