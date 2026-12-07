import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

export default function NotFound() {
    return (
        <main
            id="main-content"
            tabIndex={-1}
            className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden px-6 pt-32 pb-24 sm:px-10 lg:px-16"
        >
            <div
                aria-hidden
                className="bg-hex absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_65%)]"
            />

            <p className="text-muted font-mono text-xs sm:text-sm">
                <span className="text-accent">404</span> / not-found
            </p>
            <h1 className="font-heading mt-5 text-[clamp(3rem,10vw,9rem)] leading-[0.95] font-bold tracking-tight">
                Wrong
                <br />
                <span className="text-accent">turn</span>.
            </h1>
            <p className="text-muted mt-7 max-w-md text-lg leading-relaxed">
                The page you were looking for isn&apos;t here. It may have
                moved, or the link was mistyped.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4 font-mono text-sm">
                <Link
                    href="/"
                    className="bg-accent text-on-accent flex items-center gap-2 rounded-md px-6 py-3 font-medium transition-opacity hover:opacity-85"
                >
                    <ArrowLeft className="size-4" aria-hidden />
                    back home
                </Link>
                <Link
                    href="/work"
                    className="hover:text-accent flex items-center gap-2 transition-colors"
                >
                    see the work
                    <ArrowUpRight className="size-4" aria-hidden />
                </Link>
            </div>
        </main>
    );
}
