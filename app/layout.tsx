import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Toaster } from 'react-hot-toast';
import { siteConfig } from './lib/site-config';
import { generateStructuredData } from './lib/schema';
import './globals.css';

import SmoothScroll from './components/providers/SmoothScroll';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Chatbot from './components/Chatbot/ChatbotLoader';

// Runs before paint: dark by default, light only if the visitor chose it (read by app/lib/use-theme.ts).
const themeScript = `try{document.documentElement.classList.toggle('dark',localStorage.getItem('theme')!=='light')}catch(e){}`;

const grotesk = Space_Grotesk({
    subsets: ['latin'],
    variable: '--font-grotesk',
});
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrains = JetBrains_Mono({
    subsets: ['latin'],
    variable: '--font-jetbrains',
});

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.url),
    title: {
        default: siteConfig.title,
        template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: `${siteConfig.name} Portfolio`,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    category: 'technology',
    keywords: siteConfig.keywords,
    alternates: {
        canonical: '/',
        types: {
            'application/rss+xml': '/rss.xml',
        },
    },
    openGraph: {
        type: 'profile',
        firstName: siteConfig.givenName,
        lastName: siteConfig.familyName,
        username: 'ABDULAHAD118',
        gender: 'male',
        locale: 'en_US',
        siteName: siteConfig.siteName,
        title: siteConfig.title,
        description: siteConfig.shortDescription,
        images: [
            {
                url: '/og/home.jpg',
                width: 1200,
                height: 630,
                alt: `${siteConfig.name} - ${siteConfig.role}`,
                type: 'image/jpeg',
            },
            {
                url: '/abdulahad-hussain.jpg',
                width: 1200,
                height: 1600,
                alt: `${siteConfig.name} Profile Photo`,
                type: 'image/jpeg',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: siteConfig.title,
        description: siteConfig.shortDescription,
        creator: '@abdulahadhussain',
        images: ['/og/home.jpg'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
        },
    },
    icons: {
        icon: [
            { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
            { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
            { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        shortcut: '/favicon.ico',
        apple: [
            {
                url: '/apple-touch-icon.png',
                sizes: '180x180',
                type: 'image/png',
            },
        ],
    },
    manifest: '/manifest.webmanifest',
    verification: process.env.GOOGLE_SITE_VERIFICATION
        ? { google: process.env.GOOGLE_SITE_VERIFICATION }
        : undefined,
    other: {
        'geo.region': `${siteConfig.location.country}-${siteConfig.location.region}`,
        'geo.placename': siteConfig.location.locality,
    },
};

const structuredData = generateStructuredData();

// Production only, and never on Vercel preview builds, so test traffic stays out of analytics.
const gtmId =
    process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV !== 'preview'
        ? siteConfig.gtmId
        : undefined;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`dark ${grotesk.variable} ${inter.variable} ${jetbrains.variable}`}
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="overflow-x-hidden font-sans leading-8 antialiased">
                {gtmId && (
                    <noscript>
                        <iframe
                            src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
                            height="0"
                            width="0"
                            title="Google Tag Manager"
                            style={{
                                display: 'none',
                                visibility: 'hidden',
                            }}
                        />
                    </noscript>
                )}
                {gtmId && (
                    <Script id="gtm" strategy="afterInteractive">
                        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
                    </Script>
                )}
                <a
                    href="#main-content"
                    className="bg-accent text-on-accent fixed top-3 left-3 z-[100] -translate-y-24 rounded-md px-4 py-2 font-mono text-sm transition-transform focus:translate-y-0"
                >
                    skip to content
                </a>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(structuredData).replace(
                            /</g,
                            '\\u003c'
                        ),
                    }}
                />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 4000,
                        style: {
                            borderRadius: '12px',
                            background: '#1f2937',
                            color: '#fff',
                            fontSize: '14px',
                        },
                        success: {
                            iconTheme: {
                                primary: '#ff7a6b',
                                secondary: '#fff',
                            },
                        },
                        error: {
                            iconTheme: {
                                primary: '#ef4444',
                                secondary: '#fff',
                            },
                        },
                    }}
                />
                <SmoothScroll>
                    <div id="top" />
                    <Navbar />
                    {children}
                    <Footer />
                    <Chatbot />
                </SmoothScroll>
                <Analytics />
                <SpeedInsights />
            </body>
        </html>
    );
}
