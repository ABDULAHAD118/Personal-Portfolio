import { siteConfig } from './site-config';

// Search-facing titles for the service pages, written around what clients type into Google.
export const serviceTitles: Record<string, string> = {
    'full-stack': 'Hire a Full Stack Developer: Next.js, React & Node.js',
    frontend: 'Frontend Developer for Hire: React, Next.js & Vue',
    backend: 'Backend & REST API Development: Node.js, Express, AdonisJS',
    'mobile-app': 'React Native Mobile App Development (Android & iOS)',
    devops: 'DevOps & Deployment: Docker, CI/CD, Nginx & Cloud Servers',
    'ai-integration':
        'AI Integration & Chatbot Development: OpenAI, Gemini, LangChain',
    dashboards: 'Admin Panel & Dashboard Development',
    maintenance: 'Website Performance Optimisation & Maintenance',
    saas: 'SaaS Development: Multi-tenant Web Applications',
    cms: 'Custom CMS Development for Websites',
    ecommerce: 'E-commerce & Online Ordering App Development',
    'api-integrations': 'API & Third-party Integration Development',
};

// Appended to page descriptions so every page says who and where, for local and remote searches.
export const byline = `By ${siteConfig.name}, full stack developer in Lahore, Pakistan, working with clients worldwide.`;

export const personRef = { '@id': `${siteConfig.url}/#person` };

// Google's article rich results expect a publisher with a logo, separate from the author.
export const publisherRef = {
    '@type': 'Organization',
    '@id': `${siteConfig.url}/#publisher`,
    name: siteConfig.name,
    url: siteConfig.url,
    logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/icon-512.png`,
        width: 512,
        height: 512,
    },
};

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...items].map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: `${siteConfig.url}${item.path}`,
    })),
});

// Title, description, canonical URL and link-preview tags in one place, so they never disagree.
// A page that sets openGraph replaces the root one, so the preview image has to be set here too.
// `absoluteTitle` skips the layout's "| Abdulahad Hussain" suffix when a page needs the full
// 50-60 characters for its own keywords instead of repeating the brand Google already shows.
export const pageMeta = (
    title: string,
    description: string,
    path: string,
    image = '/og/home.jpg',
    type: 'website' | 'article' = 'website',
    { absoluteTitle = false }: { absoluteTitle?: boolean } = {}
) => ({
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
        canonical: path,
        types: { 'application/rss+xml': '/rss.xml' },
    },
    openGraph: {
        type,
        title: `${title} | ${siteConfig.name}`,
        description,
        url: path,
        siteName: siteConfig.siteName,
        locale: 'en_US',
        images: [
            {
                url: image,
                width: 1200,
                height: 630,
                alt: title,
                type: /\.jpe?g$/i.test(image) ? 'image/jpeg' : 'image/png',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image' as const,
        title: `${title} | ${siteConfig.name}`,
        description,
        site: '@abdulahadhussain',
        creator: '@abdulahadhussain',
        images: [{ url: image, alt: title }],
    },
});

// Article metadata: the extra fields search engines and social previews use for a post.
// `seoTitle` is the search-facing title; the on-page H1 can stay narrative.
export const articleMeta = (
    title: string,
    description: string,
    path: string,
    image: string,
    {
        published,
        modified,
        tags,
        seoTitle,
    }: {
        published: string;
        modified: string;
        tags: string[];
        seoTitle?: string;
    }
) => {
    const searchTitle = seoTitle ?? title;
    const base = pageMeta(searchTitle, description, path, image, 'article', {
        absoluteTitle: true,
    });
    return {
        ...base,
        openGraph: {
            ...base.openGraph,
            type: 'article' as const,
            publishedTime: published,
            modifiedTime: modified,
            authors: [`${siteConfig.url}/about`],
            tags,
            section: 'Engineering',
        },
    };
};
