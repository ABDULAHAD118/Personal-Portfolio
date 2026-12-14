import type { NextConfig } from 'next';

const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://abdulahadhussain.com'
).replace(/\/$/, '');

// CSP is production-only: the dev server relies on eval for HMR.
const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    // Next inlines the bootstrap and theme scripts; Vercel Analytics and Tag Manager load their own.
    "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://www.googletagmanager.com",
    // Tailwind and React style props produce inline styles.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "media-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    // Tag Manager's noscript iframe loads from the same host as its script.
    "frame-src 'self' https://www.googletagmanager.com",
    "connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
    'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    },
    {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
    },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
    ...(process.env.NODE_ENV === 'production'
        ? [{ key: 'Content-Security-Policy', value: csp }]
        : []),
];

const nextConfig: NextConfig = {
    images: {
        // 90 is used for the portrait, where compression softness shows on faces.
        qualities: [75, 90],
    },
    async headers() {
        return [{ source: '/:path*', headers: securityHeaders }];
    },
    // Only the bare canonical host is indexed: www and old domains 301 to it (and pass their ranking).
    // Done here too because Vercel's domain-level www redirect was not applied in every region.
    async redirects() {
        return [
            'abdulahad-hussain.vercel.app',
            'abdulahadhussain.tech',
            'www.abdulahadhussain.tech',
            'www.abdulahadhussain.com',
        ].map((host) => ({
            source: '/:path*',
            has: [{ type: 'host' as const, value: host }],
            destination: `${siteUrl}/:path*`,
            permanent: true,
        }));
    },
};

export default nextConfig;
