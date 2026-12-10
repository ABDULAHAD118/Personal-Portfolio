import { siteConfig } from './site-config';

// Search-facing titles for the service pages, written around what clients type into Google.
export const serviceTitles: Record<string, string> = {
    'full-stack': 'Hire a Freelance Next.js and Node.js Full Stack Engineer',
    frontend: 'Hire a React, Vue and Nuxt Frontend Engineer for Your App',
    backend: 'Node.js Backend and REST API Development for Growing Apps',
    'mobile-app': 'React Native Engineer for Hire to Ship iOS and Android Apps',
    devops: 'CI/CD Pipeline Setup With GitHub Actions, Docker and Nginx',
    'ai-integration': 'RAG Chatbot for Company Documents, Built and Deployed',
    dashboards: 'Admin Dashboard Development That Turns Data Into Decisions',
    maintenance: 'Core Web Vitals Optimization to Fix Your Slow Website',
    saas: 'SaaS MVP Development With Multi-Tenant Roles and Billing',
    cms: 'Custom CMS Development Services for Easy Content Editing',
    ecommerce: 'E-commerce and Food Ordering App Development',
    'api-integrations': 'Third-Party API Integration Services for Payments and CRMs',
};

// One hand-written description per service, 150-160 characters, each with a different
// opening and its own stack, so no two service pages read like the same page.
export const serviceDescriptions: Record<string, string> = {
    'full-stack':
        'Full stack web development in Next.js, React, Vue and Node.js: database design, secure REST APIs, responsive frontend, Docker deployment and handover.',
    frontend:
        'Frontend development in React, Next.js, Vue and Nuxt: accessible, responsive interfaces, reusable components, API integration and Core Web Vitals tuning.',
    backend:
        'Backend and REST API development in Node.js, AdonisJS and Express: JWT auth and roles, MySQL and MongoDB schemas, Redis caching and Docker deployments.',
    'mobile-app':
        'React Native and Flutter app development for Android and iOS: API integration, device features like location, navigation, and store-ready Expo builds.',
    devops: 'DevOps and deployment for Next.js and Node.js apps: GitHub Actions CI/CD, Ubuntu servers, Docker, Nginx, SSL certificates and zero-downtime releases.',
    'ai-integration':
        'AI integration for web apps: RAG chatbots over your own content, LangChain and LangGraph agents, image models and speech-to-text with OpenAI and Gemini.',
    dashboards:
        'Admin panel and dashboard development: role-based access, charts and KPIs, searchable data tables, CSV exports, notifications and activity logs.',
    maintenance:
        'Website performance and maintenance: Core Web Vitals audits and fixes, database query optimisation, dependency upgrades, bug fixes and monthly support.',
    saas: 'SaaS development: multi-tenant architecture with separated data, onboarding and roles, subscription billing, customer and admin dashboards, and cloud hosting.',
    cms: 'Custom CMS development: an admin panel for pages, news, documents and media, editor roles and approvals, multi-language content and SEO fields built in.',
    ecommerce:
        'E-commerce and online ordering development: product catalogue, cart, checkout and payments, order tracking, plus an admin panel for products, orders and stock.',
    'api-integrations':
        'API and third-party integration development: REST and webhook integrations with payment, email, AI and CRM providers, with retries and error monitoring.',
};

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
