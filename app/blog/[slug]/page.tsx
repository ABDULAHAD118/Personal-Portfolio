import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import 'highlight.js/styles/github-dark-dimmed.css';
import portrait from '@/assets/portrait.webp';
import {
    articleMeta,
    breadcrumbs,
    personRef,
    publisherRef,
} from '@/app/lib/seo';
import { siteConfig } from '@/app/lib/site-config';
import {
    formatDate,
    getAllPosts,
    getPost,
    getRelated,
    wordCount,
} from '@/app/lib/blog';
import JsonLd from '../../components/ui/JsonLd';
import TableOfContents, {
    TableOfContentsDisclosure,
} from '../../components/Blog/TableOfContents';
import ShareLinks from '../../components/Blog/ShareLinks';
import { PostCard } from '../../components/Blog/PostCards';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const post = await getPost(slug);
    if (!post) return {};
    return articleMeta(
        post.title,
        post.description,
        `/blog/${post.slug}`,
        `/blog/${post.slug}/opengraph-image`,
        {
            published: post.date,
            modified: post.updated ?? post.date,
            tags: post.tags,
            seoTitle: post.seoTitle,
        }
    );
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params;
    const post = await getPost(slug);
    if (!post) notFound();

    const url = `${siteConfig.url}/blog/${post.slug}`;
    const related = getRelated(post);
    const toc = post.faq.length
        ? [
              ...post.toc,
              {
                  id: 'common-questions',
                  text: 'Common questions',
                  depth: 2 as const,
              },
          ]
        : post.toc;

    return (
        <main id="main-content" tabIndex={-1}>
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
                            '@type': 'Blog',
                            '@id': `${siteConfig.url}/blog#blog`,
                            name: `${siteConfig.name} — Writing`,
                            url: `${siteConfig.url}/blog`,
                        },
                        {
                            '@type': 'BlogPosting',
                            '@id': `${url}#post`,
                            headline: post.title,
                            description: post.description,
                            image: post.cover
                                ? `${siteConfig.url}${post.cover}`
                                : `${url}/opengraph-image`,
                            datePublished: post.date,
                            dateModified: post.updated ?? post.date,
                            url,
                            mainEntityOfPage: {
                                '@type': 'WebPage',
                                '@id': url,
                            },
                            author: personRef,
                            publisher: publisherRef,
                            keywords: post.tags.join(', '),
                            articleSection: 'Engineering',
                            wordCount: wordCount(post),
                            timeRequired: `PT${post.readingTime}M`,
                            inLanguage: 'en',
                            isAccessibleForFree: true,
                            isPartOf: { '@id': `${siteConfig.url}/blog#blog` },
                            ...(post.takeaways.length > 0 && {
                                abstract: post.takeaways.join(' '),
                            }),
                            ...(post.tags.length > 0 && {
                                about: post.tags.map((tag) => ({
                                    '@type': 'Thing',
                                    name: tag,
                                })),
                            }),
                        },
                        ...(post.faq.length > 0
                            ? [
                                  {
                                      '@type': 'FAQPage',
                                      '@id': `${url}#faq`,
                                      mainEntity: post.faq.map((item) => ({
                                          '@type': 'Question',
                                          name: item.question,
                                          acceptedAnswer: {
                                              '@type': 'Answer',
                                              text: item.answer,
                                          },
                                      })),
                                  },
                              ]
                            : []),
                    ],
                }}
            />

            <header className="relative isolate overflow-hidden px-6 pt-36 pb-10 sm:px-10 sm:pt-44 lg:px-16">
                <div
                    aria-hidden
                    className="bg-hex absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_20%_0%,black,transparent_70%)]"
                />
                <div className="mx-auto max-w-5xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="text-muted font-mono text-xs sm:text-sm"
                    >
                        <Link
                            href="/"
                            className="hover:text-fg transition-colors"
                        >
                            ~
                        </Link>
                        <span className="text-accent">/</span>
                        <Link
                            href="/blog"
                            className="hover:text-fg transition-colors"
                        >
                            blog
                        </Link>
                        <span className="text-accent">/</span>
                        <span
                            className="text-fg inline-block max-w-[22ch] truncate align-bottom sm:max-w-none"
                            aria-current="page"
                        >
                            {post.slug}
                        </span>
                    </nav>

                    <h1 className="font-heading mt-6 max-w-4xl text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.03] font-bold tracking-tight text-balance">
                        {post.title}
                    </h1>
                    <p className="text-muted mt-5 max-w-3xl text-lg leading-relaxed">
                        {post.description}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
                        <Image
                            src={portrait}
                            alt=""
                            width={36}
                            height={36}
                            className="size-9 rounded-full object-cover object-top"
                        />
                        <div className="font-mono text-xs">
                            <p className="text-fg">{siteConfig.name}</p>
                            <p className="text-muted mt-0.5">
                                <time dateTime={post.date}>
                                    {formatDate(post.date)}
                                </time>
                                <span aria-hidden> · </span>
                                {post.readingTime} min read
                                {post.updated && (
                                    <>
                                        <span aria-hidden> · </span>
                                        updated {formatDate(post.updated)}
                                    </>
                                )}
                            </p>
                        </div>
                        <ShareLinks
                            url={url}
                            title={post.title}
                            className="sm:ml-auto"
                        />
                    </div>
                </div>
            </header>

            {post.cover && (
                <figure className="px-6 sm:px-10 lg:px-16">
                    <div className="mx-auto max-w-5xl">
                        <div className="border-line bg-panel relative aspect-[16/9] overflow-hidden rounded-xl border">
                            <Image
                                src={post.cover}
                                alt={post.coverAlt}
                                fill
                                priority
                                sizes="(min-width: 1024px) 1024px, 100vw"
                                className="object-cover"
                            />
                        </div>
                        <figcaption className="text-muted mt-3 font-mono text-[0.6875rem]">
                            {post.coverAlt}
                        </figcaption>
                    </div>
                </figure>
            )}

            {post.takeaways.length > 0 && (
                <section
                    aria-labelledby="post-summary"
                    className="px-6 pt-10 sm:px-10 lg:px-16"
                >
                    <div className="mx-auto max-w-5xl">
                        <div className="border-line bg-panel/50 rounded-xl border p-6 sm:p-8">
                            <h2
                                id="post-summary"
                                className="text-muted font-mono text-[0.6875rem] tracking-[0.2em] uppercase"
                            >
                                The short version
                            </h2>
                            <ul className="mt-4 grid gap-4 sm:grid-cols-3 sm:gap-6">
                                {post.takeaways.map((point) => (
                                    <li
                                        key={point}
                                        className="border-accent/60 text-fg/90 border-l-2 pl-3 text-sm leading-relaxed"
                                    >
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>
            )}

            <section className="px-6 pt-12 pb-20 sm:px-10 sm:pt-16 lg:px-16">
                <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-16">
                    <div className="min-w-0">
                        <TableOfContentsDisclosure items={toc} />

                        <article
                            className="post-body max-w-[68ch]"
                            dangerouslySetInnerHTML={{ __html: post.html }}
                        />

                        {post.faq.length > 0 && (
                            <section
                                aria-labelledby="common-questions"
                                className="border-line mt-14 border-t pt-10"
                            >
                                <h2
                                    id="common-questions"
                                    className="font-heading text-2xl font-semibold tracking-tight"
                                >
                                    Common questions
                                </h2>
                                <div className="mt-6 space-y-7">
                                    {post.faq.map((item) => (
                                        <div key={item.question}>
                                            <h3 className="font-heading text-lg leading-snug font-semibold">
                                                {item.question}
                                            </h3>
                                            <p className="text-muted mt-2 leading-relaxed">
                                                {item.answer}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        <div className="border-line mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t pt-6">
                            <ul className="text-muted flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs">
                                {post.tags.map((tag) => (
                                    <li key={tag}>#{tag}</li>
                                ))}
                            </ul>
                            <ShareLinks url={url} title={post.title} />
                        </div>

                        <aside className="border-line bg-panel/50 mt-12 flex flex-col gap-6 rounded-xl border p-6 sm:flex-row sm:items-center">
                            <Image
                                src={portrait}
                                alt=""
                                width={64}
                                height={64}
                                className="size-16 shrink-0 rounded-full object-cover object-top"
                            />
                            <div className="min-w-0">
                                <p className="text-muted font-mono text-[0.6875rem] tracking-[0.2em] uppercase">
                                    written by
                                </p>
                                <p className="font-heading mt-1 text-lg font-semibold">
                                    {siteConfig.name}
                                </p>
                                <p className="text-muted mt-1 text-sm leading-relaxed">
                                    Full stack developer in Lahore, Pakistan. I
                                    build web apps, AI features and mobile
                                    products for clients worldwide.
                                </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-x-5 gap-y-2 font-mono text-xs sm:ml-auto">
                                <a
                                    href={siteConfig.socialLinks[0]}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="hover:text-accent transition-colors"
                                >
                                    github
                                </a>
                                <a
                                    href={siteConfig.socialLinks[1]}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="hover:text-accent transition-colors"
                                >
                                    linkedin
                                </a>
                                <Link
                                    href="/about"
                                    className="hover:text-accent transition-colors"
                                >
                                    about
                                </Link>
                                <Link
                                    href="/contact"
                                    className="hover:text-accent transition-colors"
                                >
                                    hire me
                                </Link>
                            </div>
                        </aside>

                        {related.length > 0 && (
                            <section className="border-line mt-16 border-t pt-10">
                                <h2 className="font-heading text-2xl font-semibold tracking-tight">
                                    Keep reading
                                </h2>
                                <ul className="mt-8 grid gap-x-10 gap-y-10 sm:grid-cols-2">
                                    {related.map((item) => (
                                        <li key={item.slug}>
                                            <PostCard post={item} />
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>

                    <aside className="hidden lg:block">
                        <div className="sticky top-28">
                            <TableOfContents items={toc} />
                            <div className="border-line mt-8 border-t pt-6">
                                <p className="text-muted font-mono text-[0.6875rem] tracking-[0.2em] uppercase">
                                    building something?
                                </p>
                                <Link
                                    href="/contact"
                                    className="hover:text-accent mt-2 inline-flex items-center gap-1.5 text-sm transition-colors"
                                >
                                    tell me about it
                                    <ArrowUpRight
                                        className="size-3.5"
                                        aria-hidden
                                    />
                                </Link>
                            </div>
                        </div>
                    </aside>
                </div>
            </section>
        </main>
    );
}
