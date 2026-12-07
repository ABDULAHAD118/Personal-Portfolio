import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

// Where a lost visitor should look next. The first entry is repeated in the
// primary button, so the list deliberately starts at Work.
const places = [
    {
        href: '/work',
        label: 'Work',
        path: '~/work',
        note: 'Client platforms, products and case studies.',
    },
    {
        href: '/blog',
        label: 'Blog',
        path: '~/blog',
        note: 'Notes on building, shipping and what broke.',
    },
    {
        href: '/services',
        label: 'Services',
        path: '~/services',
        note: 'Web, SaaS, mobile and AI development.',
    },
    {
        href: '/contact',
        label: 'Contact',
        path: '~/contact',
        note: 'Say hello, or start a project.',
    },
];

export default function NotFound() {
    return (
        <main
            id="main-content"
            tabIndex={-1}
            className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden px-6 pt-32 pb-20 sm:px-10 sm:pb-24 lg:px-16"
        >
            <div
                aria-hidden
                className="bg-hex absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_75%_25%,black,transparent_60%)]"
            />

            <div className="mx-auto grid w-full max-w-6xl items-start gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-24">
                <div>
                    <h1 className="font-heading">
                        <span className="animate-rise text-accent block text-[clamp(5.5rem,14vw,9.5rem)] leading-[0.78] font-bold tracking-[-0.04em]">
                            404
                        </span>
                        <span className="animate-rise mt-8 block max-w-[18ch] text-[clamp(1.9rem,3.6vw,3.1rem)] leading-[1.04] font-bold tracking-tight text-balance [animation-delay:80ms]">
                            Nothing lives at this address.
                        </span>
                    </h1>

                    <p className="animate-rise text-muted mt-7 max-w-[46ch] text-base leading-relaxed [animation-delay:160ms] sm:text-lg">
                        The link may be broken, or the page moved. Everything
                        else is one step from here.
                    </p>

                    <Link
                        href="/"
                        className="animate-rise bg-accent text-on-accent mt-9 inline-flex items-center gap-2 rounded-md px-6 py-3 font-mono text-sm transition-opacity [animation-delay:240ms] hover:opacity-85"
                    >
                        <ArrowLeft className="size-4" aria-hidden />
                        back home
                    </Link>
                </div>

                <nav
                    aria-label="Where to go next"
                    className="animate-rise [animation-delay:320ms]"
                >
                    {/* A dashed rule that ends in a stop: the connection to this page. */}
                    <div aria-hidden className="flex items-center gap-3 pb-2">
                        <span className="h-px flex-1 bg-[repeating-linear-gradient(90deg,color-mix(in_oklab,var(--color-fg)_28%,transparent)_0_4px,transparent_4px_9px)]" />
                        <span className="bg-accent size-1.5 rounded-full" />
                    </div>

                    <ul>
                        {places.map((place) => (
                            <li key={place.href}>
                                <Link
                                    href={place.href}
                                    className="group border-line hover:border-accent/50 flex items-baseline justify-between gap-4 border-b py-5 transition-colors"
                                >
                                    <span className="min-w-0">
                                        <span className="font-heading group-hover:text-accent block text-xl font-semibold tracking-tight transition-colors">
                                            {place.label}
                                        </span>
                                        <span className="text-muted mt-1 block text-sm leading-relaxed">
                                            {place.note}
                                        </span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-3">
                                        <span className="text-muted hidden font-mono text-xs sm:inline">
                                            {place.path}
                                        </span>
                                        <ArrowUpRight
                                            className="text-muted group-hover:text-accent size-4 transition-all motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                                            aria-hidden
                                        />
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </main>
    );
}
