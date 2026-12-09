import { existsSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import * as si from 'simple-icons';
import { workData, type Project } from '@/assets/assets';
import PageHeader from '../../components/ui/PageHeader';
import ProjectCover from '../../components/ui/ProjectCover';
import StackTags from '../../components/ui/StackTags';
import TechIcon from '../../components/ui/TechIcon';
import DemoVideo from '../../components/Education/DemoVideo';
import AppScreens from '../../components/Education/AppScreens';
import JsonLd from '../../components/ui/JsonLd';
import { breadcrumbs, pageMeta, personRef } from '../../lib/seo';
import { siteConfig } from '../../lib/site-config';
import { latestDownloads } from '../../lib/github';

type Props = { params: Promise<{ slug: string }> };

// Screenshots listed in the data but not yet added to /public are skipped.
const shownScreens = (p: Project) =>
    (p.screens ?? []).filter((s) =>
        existsSync(path.join(process.cwd(), 'public', s.src))
    );

// 1200x630 card generated from the project banner, so og:image matches the size it declares.
const ogCard = (p: Project) => {
    const file = `/og/work/${p.slug}.jpg`;
    return existsSync(path.join(process.cwd(), 'public', file)) ? file : null;
};

export const dynamicParams = false;
// Re-render hourly so a new GitHub release appears without a redeploy.
export const revalidate = 3600;

export function generateStaticParams() {
    return workData.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const project = workData.find((p) => p.slug === slug);
    if (!project) return {};
    const title =
        project.seoTitle ??
        `${project.title}: ${project.type} built with ${project.stack.slice(0, 3).join(', ')}`;
    return {
        ...pageMeta(
            title,
            project.seoDescription ?? project.summary,
            `/work/${project.slug}`,
            ogCard(project) ??
                project.bgImage ??
                shownScreens(project)[0]?.src,
            'article',
            // A hand-written seoTitle carries the query on its own; the brand suffix
            // only pushes it past the 60 characters Google shows.
            { absoluteTitle: Boolean(project.seoTitle) }
        ),
        ...(project.app && {
            keywords: [
                project.title,
                `${project.title} download`,
                `${project.title} app`,
                ...project.app.os
                    .split(', ')
                    .map((os) => `${project.title} ${os}`),
                ...project.stack,
            ],
        }),
    };
}

export default async function ProjectPage({ params }: Props) {
    const { slug } = await params;
    const index = workData.findIndex((p) => p.slug === slug);
    if (index === -1) notFound();
    const project = workData[index];
    const prev = workData[(index - 1 + workData.length) % workData.length];
    const next = workData[(index + 1) % workData.length];
    const host = project.url
        ? new URL(project.url).host
        : `${project.slug}.app`;

    const url = `${siteConfig.url}/work/${project.slug}`;
    const mobile = project.mobileApp === true;
    const screens = shownScreens(project);
    // Prefer the 1200x630 card for structured data too, so image sizes stay consistent.
    const schemaImage = ogCard(project) ?? project.bgImage ?? project.logo;
    const { version, downloads } = await latestDownloads(project);
    // Section numbers follow the sections actually shown.
    let section = project.responsibilities ? 3 : 2;
    const num = () => String(++section).padStart(2, '0');

    return (
        <main id="main-content" tabIndex={-1}>
            <JsonLd
                data={{
                    '@graph': [
                        {
                            '@type': mobile
                                ? 'MobileApplication'
                                : project.app
                                  ? 'SoftwareApplication'
                                  : 'WebApplication',
                            '@id': `${url}#app`,
                            name: project.title,
                            description: project.summary,
                            url,
                            applicationCategory:
                                project.app?.category ??
                                (mobile
                                    ? 'LifestyleApplication'
                                    : 'BusinessApplication'),
                            operatingSystem:
                                project.app?.os ??
                                (mobile ? 'Android' : 'Web browser'),
                            ...(project.app && {
                                ...(version && { softwareVersion: version }),
                                license: project.app.license,
                                isAccessibleForFree: true,
                                offers: {
                                    '@type': 'Offer',
                                    price: 0,
                                    priceCurrency: 'USD',
                                },
                            }),
                            ...(downloads.length > 0 && {
                                downloadUrl: downloads.map((d) => d.href),
                            }),
                            ...(screens.length > 0 && {
                                screenshot: screens.map(
                                    (sc) => `${siteConfig.url}${sc.src}`
                                ),
                            }),
                            keywords: project.stack.join(', '),
                            author: personRef,
                            ...(schemaImage && {
                                image: `${siteConfig.url}${schemaImage}`,
                            }),
                            ...(project.url && { sameAs: project.url }),
                            ...(project.repo && {
                                codeRepository: project.repo,
                            }),
                        },
                        ...(project.demo
                            ? [
                                  {
                                      '@type': 'VideoObject',
                                      name: `${project.title} app demo`,
                                      description: project.summary,
                                      thumbnailUrl: `${siteConfig.url}${project.demo.poster}`,
                                      contentUrl: `${siteConfig.url}${project.demo.video}`,
                                      uploadDate: project.demo.uploadDate,
                                      duration: `PT${project.demo.durationSec}S`,
                                      author: personRef,
                                  },
                              ]
                            : []),
                        ...(project.faq
                            ? [
                                  {
                                      '@type': 'FAQPage',
                                      '@id': `${url}#faq`,
                                      mainEntity: project.faq.map((f) => ({
                                          '@type': 'Question',
                                          name: f.q,
                                          acceptedAnswer: {
                                              '@type': 'Answer',
                                              text: f.a,
                                          },
                                      })),
                                  },
                              ]
                            : []),
                        breadcrumbs([
                            { name: 'Work', path: '/work' },
                            {
                                name: project.title,
                                path: `/work/${project.slug}`,
                            },
                        ]),
                    ],
                }}
            />
            <PageHeader
                path={[
                    { label: 'work', href: '/work' },
                    { label: project.slug },
                ]}
                title={
                    project.logo ? (
                        <span className="flex items-center gap-4 sm:gap-6">
                            <Image
                                src={project.logo}
                                alt=""
                                width={96}
                                height={96}
                                unoptimized
                                priority
                                className="size-[0.85em] shrink-0 rounded-[22%]"
                            />
                            {project.title}
                        </span>
                    ) : (
                        project.title
                    )
                }
                intro={project.summary}
            >
                <div className="flex flex-wrap gap-3 font-mono text-sm">
                    {project.url && (
                        <a
                            href={project.url}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-accent text-on-accent flex items-center gap-2 rounded-md px-4 py-2 transition-opacity hover:opacity-90"
                        >
                            {project.type === 'Mobile App'
                                ? 'download app'
                                : 'visit live site'}
                            <ArrowUpRight className="size-4" aria-hidden />
                        </a>
                    )}
                    {project.repo && (
                        <a
                            href={project.repo}
                            target="_blank"
                            rel="noreferrer"
                            className="border-line hover:border-accent flex items-center gap-2 rounded-md border px-4 py-2 transition-colors"
                        >
                            <TechIcon icon={si.siGithub} className="size-4" />
                            source code
                        </a>
                    )}
                    {downloads.map((d) => (
                        <a
                            key={d.label}
                            href={d.href}
                            rel="noreferrer"
                            className="bg-accent text-on-accent flex items-center gap-2 rounded-md px-4 py-2 transition-opacity hover:opacity-90"
                        >
                            {d.label}
                            <ArrowDown className="size-4" aria-hidden />
                        </a>
                    ))}
                    {!project.url && !project.repo && (
                        <span className="border-line text-muted rounded-md border px-4 py-2">
                            {project.kind === 'client'
                                ? 'private client project'
                                : 'source code private'}
                        </span>
                    )}
                </div>
            </PageHeader>

            <div className="px-6 sm:px-10 lg:px-16">
                <figure className="animate-rise border-line bg-panel overflow-hidden rounded-2xl border [animation-delay:300ms]">
                    <div className="border-line flex items-center gap-3 border-b px-4 py-2.5">
                        <span className="flex gap-1.5" aria-hidden>
                            <span className="bg-line size-2.5 rounded-full" />
                            <span className="bg-line size-2.5 rounded-full" />
                            <span className="bg-line size-2.5 rounded-full" />
                        </span>
                        <span className="text-muted bg-bg truncate rounded px-3 py-0.5 font-mono text-xs">
                            {host}
                        </span>
                    </div>
                    <div className="group aspect-[16/9] overflow-hidden">
                        <ProjectCover
                            project={project}
                            sizes="(min-width: 1024px) 90vw, 100vw"
                            priority
                        />
                    </div>
                </figure>
            </div>

            <div className="grid gap-14 px-6 py-20 sm:px-10 sm:py-28 lg:grid-cols-[1.5fr_1fr] lg:gap-20 lg:px-16">
                <div>
                    <h2 className="text-muted font-mono text-sm">
                        <span className="text-accent">01</span> / overview
                    </h2>
                    <div className="mt-6 space-y-5 text-lg leading-relaxed sm:text-xl">
                        {project.overview.map((para) => (
                            <p key={para}>{para}</p>
                        ))}
                    </div>

                    <h2 className="text-muted mt-16 font-mono text-sm">
                        <span className="text-accent">02</span> / features
                    </h2>
                    <ul className="border-line mt-6 border-t">
                        {project.features.map((f, i) => (
                            <li
                                key={f}
                                className="border-line flex gap-5 border-b py-4"
                            >
                                <span className="text-accent font-mono text-sm">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                                <span>{f}</span>
                            </li>
                        ))}
                    </ul>

                    {project.responsibilities && (
                        <>
                            <h2 className="text-muted mt-16 font-mono text-sm">
                                <span className="text-accent">03</span> / my
                                role
                            </h2>
                            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                                {project.responsibilities.map((r) => (
                                    <li
                                        key={r}
                                        className="bg-panel border-line flex gap-3 rounded-xl border p-4 text-sm leading-relaxed"
                                    >
                                        <ArrowRight
                                            className="text-accent mt-[0.4em] size-4 shrink-0"
                                            aria-hidden
                                        />
                                        {r}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>

                <aside className="lg:sticky lg:top-28 lg:self-start">
                    <dl className="bg-panel border-line divide-line divide-y rounded-2xl border font-mono text-sm">
                        <div className="p-5">
                            <dt className="text-muted text-xs">type</dt>
                            <dd className="mt-1">{project.type}</dd>
                        </div>
                        <div className="p-5">
                            <dt className="text-muted text-xs">role</dt>
                            <dd className="mt-1">{project.role}</dd>
                        </div>
                        <div className="p-5">
                            <dt className="text-muted text-xs">stack</dt>
                            <dd className="mt-3">
                                <StackTags stack={project.stack} />
                            </dd>
                        </div>
                    </dl>

                    {project.links && (
                        <nav
                            aria-label="Related pages"
                            className="border-line mt-8 border-t pt-6"
                        >
                            <h2 className="text-muted font-mono text-xs">
                                related
                            </h2>
                            <ul className="mt-4 space-y-4">
                                {project.links.map((l) => (
                                    <li key={l.href}>
                                        <Link
                                            href={l.href}
                                            className="group block"
                                        >
                                            <span className="group-hover:text-accent flex items-center gap-2 transition-colors">
                                                {l.label}
                                                <ArrowRight
                                                    className="size-4 transition-transform group-hover:translate-x-0.5"
                                                    aria-hidden
                                                />
                                            </span>
                                            <span className="text-muted mt-0.5 block text-xs leading-relaxed">
                                                {l.note}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}
                </aside>
            </div>

            {screens.length > 0 && (
                <section className="px-6 pb-20 sm:px-10 sm:pb-28 lg:px-16">
                    <h2 className="text-muted font-mono text-sm">
                        <span className="text-accent">{num()}</span> / screens
                    </h2>
                    <ul className="mt-6 grid gap-6 md:grid-cols-2">
                        {screens.map((sc) => (
                            <li key={sc.src}>
                                <figure className="border-line bg-panel overflow-hidden rounded-2xl border">
                                    <Image
                                        src={sc.src}
                                        alt={`${sc.label} screen of the ${project.title} app`}
                                        width={1600}
                                        height={1000}
                                        sizes="(min-width: 768px) 45vw, 100vw"
                                        className="aspect-[16/10] w-full object-cover object-top"
                                    />
                                    <figcaption className="text-muted border-line border-t px-4 py-3 font-mono text-xs">
                                        {sc.label.toLowerCase()}
                                    </figcaption>
                                </figure>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {downloads.length > 0 && (
                <section
                    id="download"
                    className="px-6 pb-20 sm:px-10 sm:pb-28 lg:px-16"
                >
                    <h2 className="text-muted font-mono text-sm">
                        <span className="text-accent">{num()}</span> / download
                        guide
                    </h2>
                    <p className="mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
                        Pick the build for your device. Each button downloads
                        the latest release
                        {version ? ` (version ${version})` : ''} straight from
                        GitHub.
                    </p>
                    <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {downloads.map((d) => (
                            <li
                                key={d.label}
                                className="bg-panel border-line flex flex-col rounded-2xl border p-6"
                            >
                                <h3 className="font-heading text-xl font-semibold tracking-tight">
                                    {project.title} for {d.label}
                                </h3>
                                {d.file && (
                                    <p className="text-muted mt-1 font-mono text-xs break-all">
                                        {d.file}
                                    </p>
                                )}
                                <p className="text-muted mt-4 flex-1 leading-relaxed">
                                    {d.note}
                                </p>
                                <a
                                    href={d.href}
                                    rel="noreferrer"
                                    aria-label={`Download ${project.title} for ${d.label}`}
                                    className="bg-accent text-on-accent mt-6 flex items-center justify-center gap-2 rounded-md px-4 py-2 font-mono text-sm transition-opacity hover:opacity-90"
                                >
                                    Download
                                    <ArrowDown className="size-4" aria-hidden />
                                </a>
                            </li>
                        ))}
                        {project.downloadQr && (
                            <li className="bg-panel border-line flex flex-col items-center justify-center gap-4 rounded-2xl border p-6 text-center">
                                {/* White background so the code scans in dark mode too */}
                                <Image
                                    src={project.downloadQr}
                                    alt={`QR code that opens the ${project.title} download`}
                                    width={176}
                                    height={176}
                                    className="size-44 rounded-xl bg-white p-3"
                                />
                                <p className="text-muted font-mono text-xs">
                                    scan with your phone to download
                                </p>
                            </li>
                        )}
                    </ul>
                </section>
            )}

            {project.faq && (
                <section className="px-6 pb-20 sm:px-10 sm:pb-28 lg:px-16">
                    <h2 className="text-muted font-mono text-sm">
                        <span className="text-accent">{num()}</span> / questions
                    </h2>
                    <div className="border-line mt-6 max-w-4xl border-t">
                        {project.faq.map((f) => (
                            <div
                                key={f.q}
                                className="border-line border-b py-6"
                            >
                                <h3 className="font-heading text-xl font-semibold tracking-tight">
                                    {f.q}
                                </h3>
                                <p className="text-muted mt-3 max-w-3xl leading-relaxed">
                                    {f.a}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {project.demo && (
                <section className="grid gap-14 px-6 pb-20 sm:px-10 sm:pb-28 lg:px-16">
                    <div className="grid items-center gap-10 md:grid-cols-[17rem_1fr] lg:gap-16">
                        <figure className="mx-auto w-full max-w-[17rem]">
                            <DemoVideo
                                src={project.demo.video}
                                poster={project.demo.poster}
                            />
                        </figure>
                        <div>
                            <h2 className="text-muted font-mono text-sm">
                                <span className="text-accent">{num()}</span> /
                                app demo
                            </h2>
                            <p className="mt-6 max-w-xl text-lg leading-relaxed sm:text-xl">
                                A walkthrough of the app on a real phone:
                                scanning a leaf, reading the diagnosis, asking
                                the chatbot and checking market prices.
                            </p>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-muted font-mono text-sm">
                            <span className="text-accent">{num()}</span> /
                            screens
                        </h2>
                        <div className="mt-6">
                            <AppScreens />
                        </div>
                    </div>
                </section>
            )}

            <nav
                aria-label="More projects"
                // -mb-24 cancels the footer's top margin, so its border closes this row.
                className="border-line -mb-24 grid border-t sm:grid-cols-2"
            >
                <Link
                    href={`/work/${prev.slug}`}
                    className="group border-line hover:bg-panel px-6 py-10 transition-colors sm:border-r sm:px-10 lg:px-16"
                >
                    <span className="text-muted flex items-center gap-2 font-mono text-xs">
                        <ArrowLeft
                            className="size-3.5 transition-transform group-hover:-translate-x-1"
                            aria-hidden
                        />
                        previous
                    </span>
                    <span className="font-heading mt-2 block text-2xl font-semibold sm:text-3xl">
                        {prev.title}
                    </span>
                </Link>
                <Link
                    href={`/work/${next.slug}`}
                    className="group border-line hover:bg-panel border-t px-6 py-10 text-right transition-colors sm:border-t-0 sm:px-10 lg:px-16"
                >
                    <span className="text-muted flex items-center justify-end gap-2 font-mono text-xs">
                        next
                        <ArrowRight
                            className="size-3.5 transition-transform group-hover:translate-x-1"
                            aria-hidden
                        />
                    </span>
                    <span className="font-heading mt-2 block text-2xl font-semibold sm:text-3xl">
                        {next.title}
                    </span>
                </Link>
            </nav>
        </main>
    );
}
