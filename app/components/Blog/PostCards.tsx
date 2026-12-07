import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { formatDate, type PostMeta } from '@/app/lib/blog';

function Meta({ post }: { post: PostMeta }) {
    return (
        <p className="text-muted flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6875rem]">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden>/</span>
            <span>{post.readingTime} min read</span>
            {post.draft && <span className="text-accent">draft</span>}
        </p>
    );
}

function Tags({ tags }: { tags: string[] }) {
    if (!tags.length) return null;
    return (
        <ul className="text-muted mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.6875rem]">
            {tags.map((tag) => (
                <li key={tag}>#{tag}</li>
            ))}
        </ul>
    );
}

// The lead story: image and text side by side, with one link stretched over the whole block.
export function FeaturedPost({ post }: { post: PostMeta }) {
    return (
        <article className="group relative grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
            <div className="border-line bg-panel relative aspect-[16/10] overflow-hidden rounded-xl border">
                {post.cover ? (
                    <Image
                        src={post.cover}
                        alt={post.coverAlt}
                        fill
                        priority
                        sizes="(min-width: 1024px) 620px, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="bg-hex absolute inset-0" />
                )}
            </div>

            <div>
                <Meta post={post} />
                <h2 className="font-heading mt-4 text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.08] font-bold tracking-tight">
                    <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-accent transition-colors after:absolute after:inset-0"
                    >
                        {post.title}
                    </Link>
                </h2>
                <p className="text-muted mt-4 max-w-[52ch] leading-relaxed">
                    {post.description}
                </p>
                <span className="text-accent mt-6 inline-flex items-center gap-2 font-mono text-sm">
                    read the post
                    <ArrowUpRight
                        className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                        aria-hidden
                    />
                </span>
                <Tags tags={post.tags} />
            </div>
        </article>
    );
}

export function PostCard({ post }: { post: PostMeta }) {
    return (
        <article className="group relative">
            <div className="border-line bg-panel relative aspect-[16/10] overflow-hidden rounded-lg border">
                {post.cover ? (
                    <Image
                        src={post.cover}
                        alt={post.coverAlt}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="bg-hex absolute inset-0" />
                )}
            </div>

            <div className="mt-5">
                <Meta post={post} />
                <h3 className="font-heading mt-2 text-xl leading-snug font-semibold tracking-tight">
                    <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-accent transition-colors after:absolute after:inset-0"
                    >
                        {post.title}
                    </Link>
                </h3>
                <p className="text-muted mt-2 line-clamp-2 text-sm leading-relaxed">
                    {post.description}
                </p>
                <Tags tags={post.tags} />
            </div>
        </article>
    );
}
