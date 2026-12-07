import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getAllPosts } from '@/app/lib/blog';
import SectionHeading from '../ui/SectionHeading';
import { PostCard } from './PostCards';

// Three recent posts on the home page, so the strongest page on the site links into the blog.
export default function WritingTeaser() {
    const posts = getAllPosts().slice(0, 3);
    if (!posts.length) return null;

    return (
        <section
            id="writing"
            className="border-line scroll-mt-20 overflow-x-clip border-t px-6 py-24 sm:px-10 sm:py-32 lg:px-16"
        >
            <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHeading
                    index="08"
                    label="writing"
                    title={
                        <>
                            Notes from the{' '}
                            <span className="text-accent">build</span>.
                        </>
                    }
                />
                <Link
                    href="/blog"
                    className="hover:text-accent flex items-center gap-2 font-mono text-sm transition-colors"
                >
                    all posts
                    <ArrowUpRight className="size-4" aria-hidden />
                </Link>
            </div>

            <p className="text-muted mt-6 max-w-2xl leading-relaxed">
                How the apps on this page were built: the trade-offs, the
                mistakes and the parts that were harder than they looked.
            </p>

            <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                    <li key={post.slug}>
                        <PostCard post={post} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
