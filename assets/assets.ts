import user_image from './user-image.png';
import code_icon from './code-icon.png';
import code_icon_dark from './code-icon-dark.png';
import edu_icon from './edu-icon.png';
import edu_icon_dark from './edu-icon-dark.png';
import project_icon from './project-icon.png';
import project_icon_dark from './project-icon-dark.png';
import vscode from './vscode.png';
import firebase from './firebase.png';
import github from './github.png';
import figma from './figma.png';
import vite from './vite.png';
import npm from './npm.png';
import vercel from './vercel.svg';
import postman from './postman.png';
import git from './git.png';
import mongodb from './mongodb.png';
import webstorm from './webstorm.svg';
import pycharm from './pycharm.svg';
import apidog from './apidog.ico';
import docker from './docker.svg';
import right_arrow_white from './right-arrow-white.png';
import logo from './logo.png';
import logo_dark from './logo_dark.png';
import mail_icon from './mail_icon.png';
import mail_icon_dark from './mail_icon_dark.png';
import profile_img from './profile-img.png';
import download_icon from './download-icon.png';
import hand_icon from './hand-icon.png';
import header_bg_color from './header-bg-color.png';
import moon_icon from './moon_icon.png';
import sun_icon from './sun_icon.png';
import arrow_icon from './arrow-icon.png';
import arrow_icon_dark from './arrow-icon-dark.png';
import menu_black from './menu-black.png';
import menu_white from './menu-white.png';
import close_black from './close-black.png';
import close_white from './close-white.png';
import web_icon from './web-icon.png';
import mobile_icon from './mobile-icon.png';
import ui_icon from './ui-icon.png';
import graphics_icon from './graphics-icon.png';
import right_arrow from './right-arrow.png';
import send_icon from './send-icon.png';
import right_arrow_bold from './right-arrow-bold.png';
import right_arrow_bold_dark from './right-arrow-bold-dark.png';
import linkedin_icon from './InBug-Black.png';
import linkedin_icon_dark from './InBug-White.png';
import instagram_icon from './Instagram_Glyph_Black.png';
import instagram_icon_dark from './Instagram_Glyph_White.png';
export const assets = {
    user_image,
    code_icon,
    code_icon_dark,
    edu_icon,
    edu_icon_dark,
    project_icon,
    project_icon_dark,
    vscode,
    vite,
    npm,
    vercel,
    firebase,
    figma,
    git,
    github,
    postman,
    mongodb,
    webstorm,
    pycharm,
    apidog,
    docker,
    right_arrow_white,
    logo,
    logo_dark,
    mail_icon,
    mail_icon_dark,
    profile_img,
    download_icon,
    hand_icon,
    header_bg_color,
    moon_icon,
    sun_icon,
    arrow_icon,
    arrow_icon_dark,
    menu_black,
    menu_white,
    close_black,
    close_white,
    web_icon,
    mobile_icon,
    ui_icon,
    graphics_icon,
    right_arrow,
    send_icon,
    right_arrow_bold,
    right_arrow_bold_dark,
    linkedin_icon,
    linkedin_icon_dark,
    instagram_icon,
    instagram_icon_dark,
};

export type Project = {
    slug: string;
    title: string;
    type: string;
    kind: 'personal' | 'client';
    summary: string;
    overview: string[];
    features: string[];
    stack: string[];
    role: string;
    responsibilities?: string[];
    url?: string;
    repo?: string;
    // Per-platform installers, shown as buttons on the project page.
    // Installers from the latest GitHub release of `release`, matched by file-name ending.
    release?: string;
    downloads?: { label: string; file: string; note: string }[];
    // QR code image that opens the latest release on a phone.
    downloadQr?: string;
    // Installable app details for search engines (SoftwareApplication).
    app?: { os: string; category: string; license?: string };
    // Phone-only products, so structured data says MobileApplication rather than WebApplication.
    mobileApp?: boolean;
    faq?: { q: string; a: string }[];
    logo?: string;
    // Desktop screenshots; the page shows only the files that exist in /public.
    screens?: { src: string; label: string }[];
    // Search result title and description, when they should differ from title and summary.
    seoTitle?: string;
    seoDescription?: string;
    // Internal links out of the project page, so it and the pages it points at share
    // keyword-bearing anchors instead of only prev/next project titles.
    links?: { label: string; href: string; note: string }[];
    bgImage?: string;
    // App recording plus the English/Urdu screenshots, shown on the project page.
    demo?: {
        video: string;
        poster: string;
        durationSec: number;
        uploadDate: string;
    };
    featured?: boolean;
};

// Final year project demo, shown on both /education and its work page.
const fypDemo = {
    video: '/education/zabaan-e-kissan-demo.mp4',
    poster: '/education/zabaan-e-kissan-demo.jpg',
    durationSec: 268,
    uploadDate: '2026-11-26T10:45:00+05:00',
};

// Android app download, shown on both /education and its work page.
const fypRelease = 'ABDULAHAD118/Zabaan-E-Kissan-App';
const fypDownload = {
    href: `https://github.com/${fypRelease}/releases/latest`,
    qr: '/work/zabaan-e-kissan/download-qr.svg',
};

export const workData: Project[] = [
    {
        slug: 'hyper-stream',
        featured: true,
        title: 'Hyper Stream',
        type: 'Cross-platform Media App',
        kind: 'personal',
        seoTitle:
            'Hyper Stream Free Media Center App for Android TV and Mac',
        seoDescription:
            'Download Hyper Stream, a free, open source media center for macOS, Windows, Linux, Android and Android TV: CloudStream extensions, offline downloads and sync.',
        summary:
            'A media center for Mac, Windows, Linux, Android phones and tablets, and Android TV, built as one Compose Multiplatform app.',
        overview: [
            'Hyper Stream is a free, open source media center I build with Kamran Allahyar on top of the CloudStream project. One Kotlin codebase runs on macOS, Windows, Linux, Android phones and tablets, and Android TV, with an interface made for the mouse, touch and TV remotes.',
            'It loads the same .cs3 extensions as CloudStream’s Android app. On Android they load as they are; on desktop they are converted to run on the JVM, so the same extensions work on a Mac or a Windows PC. Hyper Stream ships no video sources of its own, has no ads and no tracking, and is free software under the GPL v3.',
            'Playback uses VLC on desktop and ExoPlayer on Android. Progress, library, settings and extensions can sync between devices through a small Supabase backend, and a TV can sign in with a code shown on a phone or a Mac. Everything also works without an account.',
            'Releases are built on a Mac and through GitHub Actions for every platform, and the app updates itself: it checks GitHub for the build made for your system, downloads it and opens the installer.',
        ],
        features: [
            'One app for macOS, Windows, Linux, Android phones, tablets and Android TV',
            'Native builds for Apple silicon and Intel Macs',
            'Installs CloudStream extensions and repositories',
            'VLC player on desktop and ExoPlayer on Android, with subtitles, audio tracks, quality, speed and zoom',
            'Encrypted live channels',
            'Touch gestures on phones and full remote navigation on TVs',
            'Offline downloads that resume where they left off',
            'Library, bookmarks, watch status and Continue watching',
            'Google TV home screen row and Watch Next integration',
            'Optional sync of progress, library and settings through Supabase, with TV sign-in by code',
            'In-app updates from GitHub releases for every platform',
            'No ads, no tracking, free and open source (GPL v3)',
        ],
        responsibilities: [
            'Made streaming faster and more reliable across sources',
            'Added support for encrypted live channels',
            'Fixed freezes when closing live channels and wrong video lengths on slow hosts',
            'Added extension assets and the Hyper Stream data folder on desktop',
            'Built small UI additions to the desktop app',
            'Tested and shipped releases for Mac, Windows, Linux and Android',
        ],
        stack: [
            'Kotlin',
            'Compose Multiplatform',
            'Android',
            'VLC',
            'Supabase',
            'Gradle',
            'GitHub Actions',
        ],
        role: 'Co-developer with Kamran Allahyar',
        repo: 'https://github.com/Hyperdsk/hyper-stream',
        logo: '/work/hyper-stream/logo.svg',
        bgImage: '/work/banners/hyper-stream.jpg',
        app: {
            os: 'macOS, Windows, Linux, Android, Android TV',
            category: 'MultimediaApplication',
            license: 'https://www.gnu.org/licenses/gpl-3.0.html',
        },
        screens: [
            { src: '/work/hyper-stream/home.jpg', label: 'Home' },
            { src: '/work/hyper-stream/browse.jpg', label: 'Browse rows' },
            { src: '/work/hyper-stream/details.jpg', label: 'Title details' },
            { src: '/work/hyper-stream/player.jpg', label: 'Player' },
            { src: '/work/hyper-stream/library.jpg', label: 'Library' },
            { src: '/work/hyper-stream/extensions.jpg', label: 'Extensions' },
            {
                src: '/work/hyper-stream/settings.jpg',
                label: 'Settings and sync',
            },
            { src: '/work/hyper-stream/android-tv.jpg', label: 'Android TV' },
        ],
        release: 'Hyperdsk/hyper-stream',
        downloads: [
            {
                label: 'Android & TV',
                file: 'android-and-tv.apk',
                note: 'One APK for Android phones, tablets, Android TV and Google TV. When Android asks, allow installs from this source.',
            },
            {
                label: 'macOS (Apple silicon)',
                file: 'macos-apple-silicon.dmg',
                note: 'For Macs with an M-series chip. Install VLC first. The app isn’t notarized, so the first time, right-click it and choose Open.',
            },
            {
                label: 'macOS (Intel)',
                file: 'macos-intel.dmg',
                note: 'For Macs with an Intel processor. Install VLC first, then right-click the app and choose Open the first time.',
            },
            {
                label: 'Windows',
                file: 'windows-x64.msi',
                note: 'Installer for 64-bit Windows. Install VLC first. A portable .zip is also on the releases page.',
            },
            {
                label: 'Linux',
                file: 'linux-x64.deb',
                note: 'Package for Debian and Ubuntu. Install VLC first. A portable .tar.gz and a Flatpak are on the releases page.',
            },
        ],
        faq: [
            {
                q: 'Is Hyper Stream free?',
                a: 'Yes. Hyper Stream is free to download and use on every platform, and it’s open source under the GPL v3 licence.',
            },
            {
                q: 'Is Hyper Stream ad-free?',
                a: 'Yes. Hyper Stream shows no ads and has no tracking, on desktop, phones or TVs.',
            },
            {
                q: 'Does Hyper Stream come with movies or shows?',
                a: 'No. Hyper Stream has no video sources of its own. You add sources by installing extensions, which are made by third parties.',
            },
            {
                q: 'Which Mac version should I download?',
                a: 'Open the Apple menu and choose About This Mac. If it lists a Chip such as Apple M1 or later, download the Apple silicon build. If it lists an Intel processor, download the Intel build.',
            },
            {
                q: 'Why does macOS say Hyper Stream can’t be opened?',
                a: 'The app isn’t notarized by Apple. The first time, right-click Hyper Stream in Applications and choose Open. After that it opens normally.',
            },
            {
                q: 'Do I need VLC?',
                a: 'On Mac, Windows and Linux, yes: the desktop player uses VLC, so install it first. On Android the app uses its built-in ExoPlayer and needs nothing else.',
            },
            {
                q: 'Does Hyper Stream work on Android TV and Google TV?',
                a: 'Yes. The same APK runs on phones, tablets and TVs, with full remote navigation. On Google TV, Continue watching appears as a row on the home screen.',
            },
            {
                q: 'Can I sync Hyper Stream between devices?',
                a: 'Yes, optionally. Sign in to keep progress, library, settings and extensions the same on every device. A TV can sign in with a code shown on your phone or Mac. Everything also works without an account.',
            },
            {
                q: 'How do I update Hyper Stream?',
                a: 'The app updates itself. Settings, then Updates, checks GitHub for the build made for your system, downloads it and opens the installer. Automatic checks are on by default.',
            },
        ],
    },
    {
        slug: 'zabaan-e-kissan',
        featured: true,
        title: 'Zabaan-e-Kissan',
        type: 'Final Year Project · AI Mobile App',
        kind: 'personal',
        mobileApp: true,
        seoTitle: 'Zabaan-e-Kissan Plant Disease Detection App With Urdu AI',
        seoDescription:
            'Zabaan-e-Kissan is an Urdu and English farming app for Android: crop disease detection from a leaf photo, voice chat and daily market prices for farmers.',
        summary:
            'My final year project at UET Lahore: a bilingual Urdu and English farming app that detects crop diseases from a photo, answers questions by voice and shows live market prices.',
        overview: [
            'Zabaan-e-Kissan ("the farmer\'s language") is my final year project. Many farmers in Pakistan cannot easily read English apps or reach an agriculture expert in time, so the app puts that help on their phone in their own language.',
            'It has three parts: a React Native app for farmers, a FastAPI backend that runs the AI models, chatbot, speech-to-text, accounts and price data, and a Next.js website where farmers download the Android app. The backend is live on my own server at fyp.abdulahadhussain.tech and deploys through GitHub Actions.',
            'The latest version brings a new Mint Leaf design, free accounts that keep scans and chats, and in-app updates: every merge builds a new Android release on GitHub, and installed apps offer to update with a changelog.',
        ],
        features: [
            'Crop disease detection from a leaf photo, using a Keras model trained on 17 classes across wheat, rice, corn, potato and sugarcane',
            'Diagnosis report with confidence, severity, treatment and prevention tips',
            'Urdu and English AI chat built with LangGraph and LangChain, streamed over WebSockets',
            'Voice questions transcribed with Whisper, and answers read aloud',
            'Live crop prices scraped daily with Selenium, with city filters, comparison and price trends',
            'Field analysis from GPS location and weather data to suggest suitable crops',
            'Free accounts with email verification; guests get 3 scans and 10 chat messages before signing up',
            'Scans and chats saved to the account, plus offline scan history in SQLite',
            'Warns when a photo is not a plant instead of guessing a disease',
            'New Mint Leaf design, full Urdu and English UI, light and dark themes',
            'Checks for new versions and installs updates in the app, with a changelog',
        ],
        stack: [
            'React Native',
            'Expo',
            'TypeScript',
            'FastAPI',
            'Python',
            'TensorFlow',
            'Keras',
            'LangChain',
            'MongoDB',
            'Selenium',
            'Next.js',
            'GitHub Actions',
            'DigitalOcean',
        ],
        role: 'Final year project: mobile app, AI models, backend API and deployment',
        responsibilities: [
            'Trained the crop disease image model and served it from the FastAPI backend',
            'Built the React Native app with Expo Router, i18next translations and SQLite history',
            'Built the streaming chatbot, Whisper speech-to-text and the Selenium price scraper',
            'Set up CI/CD with GitHub Actions to a DigitalOcean droplet',
            'Added accounts with email verification, guest limits and saved chats',
            'Automated Android APK releases on GitHub with in-app updates',
        ],
        bgImage: '/work/banners/zabaan-e-kissan.jpg',
        demo: fypDemo,
        app: { os: 'Android', category: 'LifestyleApplication' },
        release: fypRelease,
        downloads: [
            {
                label: 'Android',
                file: '.apk',
                note: 'APK for Android phones and tablets. When Android asks, allow installs from this source. After that the app updates itself.',
            },
        ],
        downloadQr: fypDownload.qr,
        faq: [
            {
                q: 'How do I download Zabaan-e-Kissan?',
                a: 'Tap Download for Android on this page, or scan the QR code with your phone. It opens the latest APK on GitHub. When Android asks, allow installs from this source.',
            },
            {
                q: 'Is Zabaan-e-Kissan free?',
                a: 'Yes. The app is free. Guests get 3 disease scans and 10 chat messages, and a free account removes those limits and saves your scans and chats.',
            },
            {
                q: 'Which crops can it diagnose?',
                a: 'Wheat, rice, corn, potato and sugarcane. The model recognises 17 disease and healthy-leaf classes, and it tells you when a photo is not a plant.',
            },
            {
                q: 'Does the app work in Urdu?',
                a: 'Yes. The whole interface switches between Urdu and English, you can ask questions by voice in Urdu, English or Punjabi, and answers can be read aloud.',
            },
            {
                q: 'How does the app update?',
                a: 'On launch the app checks GitHub for a new version, shows the changelog and installs the update.',
            },
        ],
    },
    {
        slug: 'bite-savor',
        title: 'Bite Savor',
        type: 'Full Stack Project',
        kind: 'personal',
        seoTitle: 'Bite Savor MERN Food Delivery App With an Admin Panel',
        seoDescription:
            'Bite Savor is a full stack food delivery app built with React, Node.js, Express and MongoDB: browse restaurants, place orders and follow the delivery live.',
        summary:
            'A food delivery web app where users browse restaurants, place orders and track deliveries.',
        overview: [
            'Bite Savor is a full stack food delivery platform. Customers browse restaurants and menus, place orders and follow their delivery in real time.',
            'The codebase is split into three apps: a customer-facing frontend, an admin panel for managing the catalogue and orders, and a Node.js and Express backend backed by MongoDB.',
        ],
        features: [
            'Browse restaurants and menus',
            'Cart and order placement',
            'Real-time delivery tracking',
            'Separate admin panel for managing items and orders',
            'REST API backend with MongoDB storage',
        ],
        stack: ['React', 'Node.js', 'Express', 'MongoDB'],
        role: 'Solo developer: frontend, admin panel and API',
        bgImage: '/work/banners/bite-savor.jpg',
        url: 'https://bitesavor.vercel.app/',
        repo: 'https://github.com/ABDULAHAD118/Bite-Savor-Food-Delivery',
        faq: [
            {
                q: 'What is Bite Savor?',
                a: 'A full stack food delivery web app where customers browse restaurants and menus, place orders and track their delivery in real time.',
            },
            {
                q: 'What is Bite Savor built with?',
                a: 'React for the customer site and admin panel, and a Node.js and Express REST API with MongoDB for storage.',
            },
            {
                q: 'Can I try Bite Savor?',
                a: 'Yes. The live demo is at bitesavor.vercel.app and the source code is on GitHub.',
            },
        ],
    },
    {
        slug: 'wealthsync',
        featured: true,
        title: 'WealthSync',
        type: 'Full Stack Project',
        kind: 'personal',
        seoTitle: 'WealthSync MERN Stack Expense Tracker With Budget Charts',
        seoDescription:
            'WealthSync is a full stack expense tracker built with React, Node.js and MongoDB: JWT login, monthly budgets, spending charts and Excel and PDF exports.',
        summary:
            'An expense tracker with budgets, charts and Excel and PDF exports.',
        overview: [
            'WealthSync helps people keep track of where their money goes. Users log expenses and income by category, set monthly budgets and see their spending as charts.',
            'It is a React and Vite frontend talking to a Node.js and Express REST API, with JWT authentication and MongoDB for storage, so the same data is available on any device.',
        ],
        features: [
            'Secure sign up and login with JWT',
            'Add, edit and delete expenses by category',
            'Monthly budgets with spending tracking',
            'Pie and bar charts of spending',
            'Export expenses and income to Excel or PDF',
            'Sync across devices',
        ],
        stack: [
            'React',
            'Vite',
            'Tailwind CSS',
            'Recharts',
            'Node.js',
            'Express',
            'MongoDB',
            'JWT',
        ],
        role: 'Solo developer: UI, API and data model',
        bgImage: '/work/banners/wealthsync.jpg',
        url: 'https://wealthsync-expense-tracking-system.vercel.app/',
        repo: 'https://github.com/ABDULAHAD118/WealthSync-Expense-Tracking-System',
        faq: [
            {
                q: 'What does WealthSync do?',
                a: 'It tracks expenses and income by category, sets monthly budgets and shows spending as pie and bar charts.',
            },
            {
                q: 'Can I export my data from WealthSync?',
                a: 'Yes. Expenses and income can be exported to Excel or PDF.',
            },
            {
                q: 'How is WealthSync built?',
                a: 'A React and Vite frontend with Tailwind CSS and Recharts, and a Node.js and Express API with JWT authentication and MongoDB.',
            },
        ],
    },
    {
        slug: 'url-shortener',
        title: 'Url Shortener',
        type: 'Backend Project',
        kind: 'personal',
        seoTitle: 'URL Shortener Project in Node.js With Express and MongoDB',
        seoDescription:
            'A Node.js URL shortener built with Express, Mongoose and nanoid: paste a long link, get a short one, and see a visit count for every link you create.',
        summary:
            'A Node.js service that turns long links into short ones and counts every visit.',
        overview: [
            'A small, fast URL shortener. Paste a long link, get a short one back, and see how many times each short link has been visited.',
            'Built with Express and Mongoose using an MVC layout (routes, controllers, models, views), nanoid for collision-resistant IDs and server-rendered EJS views, deployed on Vercel.',
        ],
        features: [
            'Shorten any URL from a simple form',
            'Unique short IDs generated with nanoid',
            'Redirect from the short link to the original URL',
            'Visit count tracked per link',
            'Table of previously shortened URLs',
        ],
        stack: ['Node.js', 'Express', 'MongoDB', 'EJS', 'Vercel'],
        role: 'Solo developer',
        bgImage: '/work/banners/url-shortener.jpg',
        url: 'https://myurlshort.vercel.app/',
        repo: 'https://github.com/ABDULAHAD118/URL-Shortener',
        faq: [
            {
                q: 'How does the URL shortener work?',
                a: 'Paste a long link into the form and get a short one back. Visiting the short link redirects to the original URL and counts the visit.',
            },
            {
                q: 'How are short IDs generated?',
                a: 'With nanoid, which creates short, collision-resistant IDs.',
            },
            {
                q: 'What is it built with?',
                a: 'Node.js, Express and Mongoose in an MVC layout, with server-rendered EJS views and MongoDB, deployed on Vercel.',
            },
        ],
    },
    {
        slug: 'weather-app',
        title: 'Weather App',
        type: 'Mobile App',
        kind: 'personal',
        seoTitle: 'React Native Weather App With Expo and Live Forecasts',
        seoDescription:
            'A React Native weather app built with Expo, WeatherAPI and expo-location: current conditions, wind, humidity and a 3-day forecast for any city you search.',
        summary:
            'A React Native weather app with current conditions, wind, humidity and a 3-day forecast for your location or any city you search for.',
        overview: [
            'A cross-platform weather app built with React Native and Expo. It opens on the weather where you are: the current temperature and condition, wind speed, humidity and sunrise, then a 3-day daily forecast underneath.',
            'Location comes from expo-location. The app asks for foreground permission on launch, and if the permission was denied for good it offers to open the system settings instead of leaving you on a blank screen.',
            'Weather and city search both come from WeatherAPI. One axios call sends the device coordinates or a city name and gets back current conditions plus three forecast days; a second call searches city names as you type. Search is debounced by 1.2 seconds with lodash, so typing a city makes one request instead of one per keystroke.',
            'Styling is NativeWind, with the icon and background changing to match the condition, and light and dark colour tokens so the screen still reads at night.',
        ],
        features: [
            'Current temperature and condition for your location',
            'Wind speed, humidity and sunrise time',
            '3-day daily forecast',
            'City search debounced by 1.2 seconds',
            'Location permission handling that opens app settings when denied',
            'Condition-based icons and backgrounds',
            'Light and dark themes',
            'Bottom tab navigation',
        ],
        stack: ['React Native', 'Expo', 'TypeScript', 'NativeWind', 'Axios'],
        role: 'Solo developer',
        app: { os: 'Android, iOS', category: 'WeatherApplication' },
        mobileApp: true,
        links: [
            {
                label: 'React Native app development',
                href: '/services/mobile-app',
                note: 'How I build Android and iOS apps',
            },
            {
                label: 'Zabaan-e-Kissan',
                href: '/work/zabaan-e-kissan',
                note: 'An AI farming app for smallholder farmers',
            },
        ],
        bgImage: '/work/banners/weather-app.jpg',
        url: 'https://mega.nz/file/myJQgJ5B#iYi9wFctf4cXXrLMD2BLm4fwgEVdLmmxFlfgHQsp2P8',
        repo: 'https://github.com/ABDULAHAD118/Weather-App-Using-React-Native',
        faq: [
            {
                q: 'How do you build a weather app in React Native?',
                a: 'Use Expo for the project, expo-location for the device coordinates and a weather API for the data. This app makes two axios calls: one to WeatherAPI\u2019s forecast endpoint with latitude and longitude, and one to its search endpoint for city names. NativeWind handles the styling.',
            },
            {
                q: 'Which weather API does the app use?',
                a: 'WeatherAPI.com. The forecast endpoint returns current conditions plus three forecast days, and the search endpoint resolves city names as you type. The key sits in EXPO_PUBLIC_API_KEY, so it ships with the app and has to be treated as public.',
            },
            {
                q: 'Does the app need location permission?',
                a: 'It asks for foreground location on launch, but you can deny it and search for a city by name instead. If the permission was denied permanently, the app offers to open the system settings.',
            },
            {
                q: 'Which platforms does it run on?',
                a: 'Android and iOS, from the same Expo project. Version 1.1.0 is the current build.',
            },
            {
                q: 'Where can I get the Weather App?',
                a: 'An Android build is linked from this page, and the source code is on GitHub.',
            },
        ],
    },
    // Client work, built and run at BitLogicx.
    {
        slug: 'ola-lssu',
        featured: true,
        title: 'OLA LSSU',
        type: 'Training & Certification Platform',
        kind: 'client',
        seoTitle:
            'OLA LSSU Training Portal and Certificate Verification System',
        seoDescription:
            'The training and certification portal for the Logistics Sector Skills Unit of the Oman Logistics Association: browse trainings and verify certificates online.',
        summary:
            'The training and certification portal for the Logistics Sector Skills Unit (LSSU) of the Oman Logistics Association.',
        overview: [
            'LSSU (Logistics Sector Skills Unit) is the skills body of the Oman Logistics Association. Its platform is where candidates and organisations across Oman’s logistics sector find trainings and assessments, enrol, get certified and prove it.',
            'Employers and the public can verify a learner or a certificate online, and training providers can apply to become partners. The site runs in English and Arabic.',
            'The catalogue groups trainings by category with search around it, and occupational standards, governance, media and services pages sit beside the course flow. Every screen has an Arabic counterpart laid out right to left, so a candidate can go from browsing to a verified certificate in either language.',
        ],
        features: [
            'Training and assessment catalogue with search and categories',
            'Sign up as a candidate or as an organisation',
            'Certificate and learner verification portals',
            'Training partner onboarding',
            'Governance, media, services and occupational standards pages',
            'English and Arabic (RTL) support',
        ],
        responsibilities: [
            'Built frontend screens and the APIs behind them',
            'Set up CI/CD pipelines for automated deployments',
            'Configured the Ubuntu and Nginx production servers',
            'Performance optimisation and ongoing maintenance',
        ],
        stack: ['Nuxt', 'Vue', 'Node.js', 'Nginx', 'Ubuntu'],
        role: 'Full stack developer at BitLogicx',
        url: 'https://lssu.ola.om/',
        bgImage: '/work/banners/ola-lssu.jpg',
        links: [
            {
                label: 'Full stack development',
                href: '/services/full-stack',
                note: 'Nuxt, Node.js and the APIs behind the screens',
            },
            {
                label: 'OPAL SIP',
                href: '/work/opal-sip',
                note: 'Another Oman sector platform, for energy',
            },
        ],
        faq: [
            {
                q: 'What is the Logistics Sector Skills Unit?',
                a: 'LSSU is the skills body of the Oman Logistics Association. It runs the trainings, assessments and certification for the country’s logistics sector, and this platform is where that happens.',
            },
            {
                q: 'Who uses the LSSU portal?',
                a: 'Candidates and organisations enrol in trainings and assessments, employers and the public verify learners and certificates, and training providers apply to become partners.',
            },
            {
                q: 'Can certificates be verified online?',
                a: "Yes. Employers and the public can verify a learner or a certificate through the platform's verification portals.",
            },
            {
                q: 'Does the platform work in Arabic?',
                a: 'Yes. It runs in English and Arabic, with right-to-left layout and translated content for the Arabic version.',
            },
            {
                q: 'What did Abdulahad build on OLA LSSU?',
                a: 'Frontend screens and their APIs, CI/CD pipelines, the Ubuntu and Nginx production servers, and ongoing performance work, as a full stack developer at BitLogicx.',
            },
        ],
    },
    {
        slug: 'opal-sip',
        featured: true,
        title: 'OPAL SIP',
        type: 'Multi-tenant Platform',
        kind: 'client',
        seoTitle: 'OPAL SIP Multi-Tenant SaaS Platform for Energy Training',
        seoDescription:
            'OPAL SIP is a multi-tenant platform for the Oman Energy Association: training, inspections, IVMS monitoring and journey management in one portal.',
        summary:
            'A Smart Integrated Platform that brings training, inspection, vehicle monitoring and journey management for Oman’s energy sector into one system.',
        overview: [
            'SIP (Smart Integrated Platform) is a multi-tenant system for OPAL, the Oman Energy Association. It replaces separate tools with one portal for organisations, drivers, training providers, IVMS vendors and administrators.',
            'Each role gets its own workspace: providers run training and certification, inspectors record technical inspections, and operators plan safe journeys and monitor in-vehicle systems, with a public portal to verify records.',
        ],
        features: [
            'Training enrolment, assessment and certificate issuing',
            'Technical inspection scheduling and compliance records',
            'IVMS vendor onboarding and monitoring',
            'Safe journey management: routes, risk assessment and approvals',
            'Traffic insight and incident data',
            'Role-based portals and a public verification portal',
            'English and Arabic support',
        ],
        responsibilities: [
            'Built multi-tenant frontend modules and REST APIs',
            'Implemented role-based access for each user type',
            'Set up CI/CD and the Ubuntu and Nginx deployment servers',
            'Optimisation, monitoring and maintenance in production',
        ],
        stack: ['Nuxt', 'Vue', 'Node.js', 'Nginx', 'Ubuntu'],
        role: 'Full stack developer at BitLogicx',
        url: 'https://sip.opaloman.om/',
        bgImage: '/work/banners/opal-sip.jpg',
        faq: [
            {
                q: 'What is OPAL SIP?',
                a: 'A multi-tenant Smart Integrated Platform for OPAL, the Oman Energy Association, covering training, technical inspection, vehicle monitoring and journey management.',
            },
            {
                q: 'Who uses OPAL SIP?',
                a: 'Organisations, drivers, training providers, IVMS vendors, inspectors and administrators, each with their own role-based workspace, plus a public verification portal.',
            },
            {
                q: 'What did Abdulahad build on OPAL SIP?',
                a: 'Multi-tenant frontend modules and REST APIs, role-based access for each user type, CI/CD and the Ubuntu and Nginx servers, as a full stack developer at BitLogicx.',
            },
        ],
    },
    {
        slug: 'information-commission-gambia',
        featured: true,
        title: 'Information Commission Gambia',
        type: 'Government Platform',
        kind: 'client',
        seoTitle: 'Access to Information Request Portal for The Gambia',
        seoDescription:
            'The Information Commission of The Gambia platform: request public information, file complaints, and search case decisions and documents in three languages.',
        summary:
            'The official platform of The Gambia’s Information Commission, where citizens request public information and file complaints.',
        overview: [
            'The Information Commission is the independent statutory body set up under The Gambia’s Access to Information Act, 2021. Its platform lets citizens request information from public institutions, file complaints when access is denied, and follow the commission’s decisions.',
            'It also publishes a searchable document repository, case decisions, news and the commissioners’ profiles, in English, French and Arabic.',
        ],
        features: [
            'Online information request and complaint forms',
            'Institutional compliance tracking',
            'Searchable public document repository',
            'Case decisions, news and resources',
            'Commissioners and officers directory',
            'English, French and Arabic',
        ],
        responsibilities: [
            'Built the Next.js frontend and the backend APIs',
            'Set up CI/CD pipelines and the production server',
            'Configured Nginx on Ubuntu for deployment',
            'Performance tuning and ongoing maintenance',
        ],
        stack: ['Next.js', 'React', 'Node.js', 'Nginx', 'Ubuntu'],
        role: 'Full stack developer at BitLogicx',
        url: 'https://informationcommission.gm/',
        bgImage: '/work/banners/information-commission-gambia.jpg',
        faq: [
            {
                q: 'What is the Information Commission Gambia platform?',
                a: "The official platform of The Gambia's Information Commission, set up under the Access to Information Act, 2021.",
            },
            {
                q: 'What can citizens do on the platform?',
                a: "Request information from public institutions, file complaints when access is denied, and read the commission's decisions, documents and news.",
            },
            {
                q: 'Which languages does it support?',
                a: 'English, French and Arabic.',
            },
        ],
    },
    {
        slug: 'cliqbot',
        title: 'CliqBot',
        type: 'AI Assistant · Dashboard · Mobile App',
        kind: 'client',
        seoTitle: 'Zoho Cliq AI Bot That Answers Only After a Doctor Approves',
        seoDescription:
            'CliqBot is an AI assistant for Home Doctor USA inside Zoho Cliq: OCR on scanned files, pgvector retrieval over approved answers and a Flutter review app.',
        summary:
            'An AI assistant inside Zoho Cliq for Home Doctor USA, with an admin dashboard and a mobile app for doctors.',
        overview: [
            'CliqBot is an AI assistant that lives in Home Doctor USA’s Zoho Cliq workspace. It reads incoming messages and uploaded files, including scanned documents through OCR, and answers using retrieval-augmented generation over a memory of approved doctor responses.',
            'Doctors review and approve answers from a Flutter mobile app with push notifications, and administrators manage everything from a web dashboard: usage and queue health, conversations, approvals, the embedding pipeline and AI provider settings.',
        ],
        features: [
            'Zoho Cliq bot with webhooks, channels and file handling',
            'Multiple AI providers: OpenAI, Anthropic, Gemini and local Ollama models',
            'RAG memory with pgvector embeddings of approved doctor answers',
            'OCR for images and PDFs with Tesseract, Google Vision or AWS Textract',
            'Doctor approval flow in a Flutter app with Firebase push notifications',
            'Admin dashboard with token usage, queue health and review queues',
            'Background jobs and retries with BullMQ and Redis',
        ],
        responsibilities: [
            'Built backend APIs and queue workers in AdonisJS',
            'Built admin dashboard features in Vue',
            'Worked on the Flutter mobile app for doctors',
            'GitHub Actions CI/CD to DigitalOcean, plus APK release builds',
        ],
        stack: [
            'AdonisJS',
            'TypeScript',
            'PostgreSQL',
            'Redis',
            'Vue',
            'Tailwind CSS',
            'Flutter',
            'Firebase',
            'GitHub Actions',
            'DigitalOcean',
        ],
        role: 'Full stack developer at BitLogicx',
        bgImage: '/work/banners/cliqbot.jpg',
        links: [
            {
                label: 'AI integration',
                href: '/services/ai-integration',
                note: 'RAG, chatbots and approved-answer pipelines',
            },
            {
                label: 'Inside CliqBot',
                href: '/blog/inside-cliqbot-rag-assistant-doctor-approval',
                note: 'How the approval flow actually works',
            },
        ],
        faq: [
            {
                q: 'What is CliqBot?',
                a: "An AI assistant inside Home Doctor USA's Zoho Cliq workspace that answers messages and files using retrieval-augmented generation over approved doctor responses.",
            },
            {
                q: 'Which AI models does CliqBot use?',
                a: 'It supports OpenAI, Anthropic, Gemini and local Ollama models, chosen from the admin dashboard.',
            },
            {
                q: 'Where does CliqBot run?',
                a: 'Inside Zoho Cliq, with an admin dashboard on the web and a Flutter app for doctors. Background jobs and retries run on BullMQ and Redis, and the stack is deployed to DigitalOcean through GitHub Actions.',
            },
            {
                q: 'Do doctors have to approve every answer?',
                a: 'New answers go to a review queue in the mobile app, and only approved answers are embedded and reused. The assistant answers from material a doctor has already signed off.',
            },
            {
                q: 'How do doctors review answers?',
                a: 'Through a Flutter mobile app with Firebase push notifications, where they approve answers before they are used.',
            },
        ],
    },
    {
        slug: 'bitlogicx-website',
        title: 'BitLogicx Website',
        type: 'Company Website',
        kind: 'client',
        seoTitle: 'Software Company Website Development for BitLogicx',
        seoDescription:
            'The BitLogicx website: services, products like Dot HRM and BitERP, industries and case studies for a software company in Lahore serving Europe and the USA.',
        summary:
            'The website of BitLogicx, a software company in Lahore serving clients in Europe, the Middle East and the USA.',
        overview: [
            'The public website for BitLogicx Development. It presents the company’s services, its own products such as Dot HRM, BitERP and Restaurant POS, the industries it serves and its case studies.',
            'It is built to turn visitors into leads, with free consultation, demo request and hiring flows, plus careers and a blog.',
            'Because the site has to rank for the services and industries the company sells, pages are server-rendered in Nuxt and cached behind Cloudflare, with their own titles, descriptions and link previews rather than a single client-rendered shell.',
        ],
        features: [
            'Services, products and industries mega menus',
            'Case studies, careers and blog',
            'Consultation, demo request and hire flows',
            'Server-rendered, SEO-friendly pages behind Cloudflare',
            'Animated hero slider and responsive layout',
        ],
        responsibilities: [
            'Built and maintained pages and components in Nuxt',
            'Set up the CI/CD pipeline and deployment',
            'Performance and SEO optimisation',
        ],
        stack: ['Nuxt', 'Vue', 'Node.js', 'Cloudflare'],
        role: 'Full stack developer at BitLogicx',
        url: 'https://bitlogicx.com/',
        bgImage: '/work/banners/bitlogicx-website.jpg',
        links: [
            {
                label: 'Frontend development',
                href: '/services/frontend',
                note: 'Nuxt and Vue pages built for search',
            },
            {
                label: 'BitLogicx experience',
                href: '/experience/bitlogicx',
                note: 'What I do there day to day',
            },
        ],
        faq: [
            {
                q: 'What does BitLogicx do?',
                a: 'BitLogicx Development is a software company in Lahore, Pakistan, building web and mobile products for clients in Europe, the Middle East and the USA. Its own products include Dot HRM, BitERP and Restaurant POS.',
            },
            {
                q: 'Is this the official BitLogicx website?',
                a: 'No. This page is a case study of the work I did on the site. The live website is bitlogicx.com.',
            },
            {
                q: 'What is it built with?',
                a: 'Nuxt and Vue with server-rendered pages behind Cloudflare.',
            },
            {
                q: 'What did Abdulahad work on?',
                a: 'Pages and components in Nuxt, the CI/CD pipeline and deployment, and performance and SEO optimisation.',
            },
        ],
    },
];

export const experienceData = [
    {
        slug: 'bitlogicx',
        role: 'Full-Stack Web Developer',
        company: 'BitLogicx',
        period: 'June 2025 - Present',
        location: 'On-site · Lahore, Pakistan',
        seoTitle: 'Full Stack Software Engineer Shipping SaaS at BitLogicx',
        seoDescription:
            'Full stack developer at BitLogicx in Lahore since June 2025: Nuxt, Vue, React and Next.js frontends, Node.js and AdonisJS APIs, and Docker CI/CD pipelines.',
        summary:
            'Contributing to enterprise-grade frontend and backend systems using Vue, Nuxt, React, Next.js, Node.js, and AdonisJS.',
        highlights: [
            'Designed and optimized 15+ RESTful APIs, improving response performance by 30%.',
            'Implemented JWT authentication, role-based authorization, and scalable MongoDB, MySQL, and Redis integrations.',
            'Automated Docker-based CI/CD workflows, reducing deployment time by 40%.',
        ],
        stack: [
            'Vue',
            'Nuxt',
            'React',
            'Next.js',
            'Node.js',
            'AdonisJS',
            'MongoDB',
            'MySQL',
            'Redis',
            'Docker',
        ],
    },
    {
        slug: 'webdev-masters',
        role: 'Frontend Web Development Intern',
        company: 'WebDev Masters × ECC International',
        period: 'May 2024 - August 2024',
        location: 'Remote',
        seoTitle: 'Frontend Engineering Internship at WebDev Masters',
        seoDescription:
            'Frontend development internship at WebDev Masters with ECC International in 2024: responsive React interfaces, reusable components and real client projects.',
        summary:
            'Built responsive web interfaces and reusable components with HTML, CSS, JavaScript, React.js, and Bootstrap.',
        highlights: [
            'Improved interface consistency, maintainability, performance, and responsiveness across devices.',
            'Collaborated with mentors and team members on real-world frontend projects.',
            'Achieved 1st position among internship participants for performance and project delivery.',
        ],
        stack: ['HTML', 'CSS', 'JavaScript', 'React', 'Bootstrap'],
    },
];

export const educationData = {
    degree: 'B.Sc. Computer Science',
    school: 'University of Engineering and Technology (UET), Lahore',
    period: 'Class of 2026',
    location: 'Lahore, Pakistan',
    summary:
        'Built a strong foundation in software engineering, algorithms, databases, web development and problem solving, supported by practical full-stack and AI-based projects.',
    focus: [
        'Software Engineering',
        'Data Structures & Algorithms',
        'Databases',
        'Web Development',
        'Artificial Intelligence',
    ],
    project: {
        title: 'Zabaan-e-Kissan',
        label: 'Final year project',
        summary:
            'My B.Sc. Computer Science final year project: an AI-powered mobile assistant that lets farmers ask for agricultural help by voice, in Urdu or English.',
        highlights: [
            'Crop disease detection with AI treatment recommendations',
            'Voice interaction in Urdu and English',
            'Real-time market prices',
            'Weather-based crop suitability analysis',
            'Free accounts with saved scans and chats',
            'Android app that updates itself',
        ],
        demo: fypDemo,
        download: fypDownload,
        overview: [
            'Many farmers in Pakistan cannot easily read English apps or reach an agriculture expert in time. Zabaan-e-Kissan ("the farmer\'s language") puts that help on a phone: a farmer photographs a sick leaf, speaks a question in Urdu, or checks today\'s mandi rate, and gets an answer in their own language.',
            'The system has three parts: a React Native mobile app for farmers, a FastAPI backend that runs the AI models and data services, and a Next.js website for the project and app downloads. I worked across all three, from training the disease model to deploying the API, which is now live at fyp.abdulahadhussain.tech.',
        ],
        parts: [
            {
                name: 'Mobile app',
                text: 'React Native with Expo Router. Tabs for scanning, AI chat, crop prices and settings, with offline history in SQLite, a map for field location, Urdu and English UI, and a Mint Leaf design in light and dark. Every merge builds an Android APK on GitHub, and the app checks for new versions and updates itself.',
            },
            {
                name: 'Backend API',
                text: 'FastAPI service that serves the disease model, the chatbot over WebSockets, speech-to-text, accounts with email verification and the crop price endpoints, backed by MongoDB. Live at fyp.abdulahadhussain.tech, deployed by a GitHub Actions workflow on every push.',
            },
            {
                name: 'Website',
                text: 'Next.js site that introduces the project and lets farmers download the Android app from a QR code.',
            },
        ],
        features: [
            {
                title: 'Crop disease detection',
                text: 'A Keras image model trained on 17 disease and healthy-leaf classes across wheat, rice, corn, potato and sugarcane. The farmer takes a photo or picks one from the gallery and gets the result in seconds.',
            },
            {
                title: 'Diagnosis report',
                text: 'Each scan shows the disease, a confidence score, how severe it is, recommended treatment and prevention tips, with a button to ask the chatbot follow-up questions about that scan.',
            },
            {
                title: 'Scan history',
                text: 'Recent scans are saved on the phone with SQLite, so a farmer can look back at earlier results without internet, and signed-in farmers also keep their scans and chats in their account.',
            },
            {
                title: 'Urdu and English AI chat',
                text: 'A farming assistant built with LangGraph and LangChain that streams answers in real time over a WebSocket and keeps the conversation context.',
            },
            {
                title: 'Voice questions',
                text: "Speech is transcribed with OpenAI Whisper in Urdu, English or Punjabi, so farmers who don't type can just ask.",
            },
            {
                title: 'Answers read aloud',
                text: 'Chat replies can be played back with text-to-speech in the selected language, for farmers who find reading hard.',
            },
            {
                title: 'Live crop prices',
                text: 'A Selenium scraper collects daily market rates into MongoDB. The app searches by crop or city, filters by city, compares cities side by side and refreshes with a pull.',
            },
            {
                title: 'Price trends',
                text: 'A detail screen for each crop shows minimum and maximum price, price history and the trend, and the price can be shared with others.',
            },
            {
                title: 'Field analysis',
                text: "From the field's GPS location (checked against Pakistan's boundary), remote sensing and weather data suggest which crops suit the land.",
            },
            {
                title: 'Bilingual, themed app',
                text: 'The whole interface switches between Urdu and English with i18next, in a new Mint Leaf design with light and dark themes. Urdu text no longer gets cut off.',
            },
            {
                title: 'Accounts',
                text: 'A free account with email, phone and location, verified by email. Guests get 3 free scans and 10 chat messages; accounts are unlimited. Phone numbers work for every country, with country, state and city lists.',
            },
            {
                title: 'Not-a-plant check',
                text: 'If the photo is not a plant, the scan says so instead of guessing a disease.',
            },
            {
                title: 'In-app updates',
                text: 'The app checks GitHub for a new version on launch, shows the changelog and installs the update.',
            },
        ],
        stack: [
            'React Native',
            'Expo',
            'TypeScript',
            'FastAPI',
            'Python',
            'TensorFlow',
            'Keras',
            'LangChain',
            'MongoDB',
            'Selenium',
            'Next.js',
            'GitHub Actions',
            'DigitalOcean',
        ],
    },
};

export const professionalStats = [
    { value: '2+', label: 'Year Professional Experience' },
    { value: '15+', label: 'REST APIs Built' },
    { value: '30%', label: 'API Performance Improvement' },
    { value: '40%', label: 'Faster Deployments' },
];

export const certificateData = [
    {
        title: 'Full-Stack Development Internship',
        issuer: 'BitLogicx',
        date: 'June - September 2025',
        image: '/Certificates/bitlogicx-internship-preview.png',
        href: '/Certificates/A.%20Ahad%20EL.pdf',
    },
    {
        title: 'Frontend Web Development Internship',
        issuer: 'WebDev Masters × ECC International',
        date: 'May - August 2024',
        image: '/Certificates/Abdulahad%20Hussain%20Front%20End%20Internship.png',
        href: '/Certificates/Abdulahad%20Hussain%20Front%20End%20Internship.png',
    },
    {
        title: 'Become a Professional React Developer',
        issuer: 'Scrimba · Coursera',
        date: 'February 2025',
        image: '/Certificates/coursera-react-developer.png',
        href: '/Certificates/Coursera%20Become%20a%20Professional%20React%20Developer.pdf',
    },
    {
        title: 'Developing Back-End Apps with Node.js and Express',
        issuer: 'IBM · Coursera',
        date: 'January 2025',
        image: '/Certificates/coursera-node-express.png',
        href: '/Certificates/Coursera%20Developing%20Backend%20Apps%20With%20Nodejs%20and%20Express.pdf',
    },
    {
        title: 'Introduction to MongoDB',
        issuer: 'MongoDB · Coursera',
        date: 'August 2024',
        image: '/Certificates/coursera-mongodb.png',
        href: '/Certificates/Coursera%20Introduction%20to%20MongoDB.pdf',
    },
    {
        title: 'AI For Everyone',
        issuer: 'DeepLearning.AI · Coursera',
        date: 'January 2025',
        image: '/Certificates/coursera-ai-for-everyone.png',
        href: '/Certificates/Coursera%20AI%20for%20Everyone.pdf',
    },
    {
        title: 'Developing Front-End Apps with React',
        issuer: 'IBM · Coursera',
        date: 'February 2025',
        image: '/Certificates/coursera-frontend-react.png',
        href: '/Certificates/Coursera%20Developing%20Front-End%20Apps%20with%20React.pdf',
    },
    {
        title: 'JavaScript Programming Essentials',
        issuer: 'IBM · Coursera',
        date: 'January 2025',
        image: '/Certificates/coursera-javascript-essentials.png',
        href: '/Certificates/Coursera%20Javascript%20Essentials.pdf',
    },
    {
        title: 'Learn Advanced React',
        issuer: 'Scrimba · Coursera',
        date: 'February 2025',
        image: '/Certificates/coursera-advanced-react.png',
        href: '/Certificates/Coursera%20Learn%20Advanced%20React.pdf',
    },
    {
        title: 'Learn React',
        issuer: 'Scrimba · Coursera',
        date: 'October 2024',
        image: '/Certificates/coursera-learn-react.png',
        href: '/Certificates/Coursera%20Learn%20React%20Certificate.pdf',
    },
    {
        title: 'Introduction to Git and GitHub',
        issuer: 'Google · Coursera',
        date: 'January 2025',
        image: '/Certificates/coursera-git-github.png',
        href: '/Certificates/Coursera%20Introduction%20to%20Git%20%26%20GitHub.pdf',
    },
    {
        title: 'Programming with JavaScript',
        issuer: 'Meta · Coursera',
        date: 'July 2026',
        image: '/Certificates/coursera-programming-javascript.png',
        href: '/Certificates/Coursera%20Programming%20with%20JavaScript.pdf',
    },
];

export const serviceData = [
    {
        icon: assets.web_icon,
        slug: 'full-stack',
        title: 'Full Stack Developer',
        description:
            'End-to-end web applications with responsive interfaces, secure APIs, databases, testing, and production deployment.',
        intro: 'I take a product from an idea to a running app: the database, the API, the interface and the deployment, built to keep working as it grows.',
        deliverables: [
            'Data model and database design',
            'REST APIs with authentication and roles',
            'Responsive web frontend',
            'Docker-based deployment and CI/CD',
            'Handover docs and support',
        ],
        stack: [
            'Next.js',
            'React',
            'Vue',
            'Node.js',
            'AdonisJS',
            'MongoDB',
            'MySQL',
            'Docker',
        ],
        projects: ['opal-sip', 'ola-lssu', 'cliqbot', 'wealthsync'],
    },
    {
        icon: assets.web_icon,
        slug: 'frontend',
        title: 'Frontend Developer',
        description:
            'Accessible, responsive interfaces built with React, Next.js, Vue, Nuxt, TypeScript, and modern CSS.',
        intro: 'Fast, accessible interfaces that look right on every screen and are easy for the next developer to work on.',
        deliverables: [
            'Pixel-accurate builds from Figma',
            'Reusable component libraries',
            'Responsive and accessible layouts',
            'API integration and state management',
            'Performance and SEO tuning',
        ],
        stack: [
            'React',
            'Next.js',
            'Vue',
            'Nuxt',
            'TypeScript',
            'Tailwind CSS',
            'Figma',
        ],
        projects: [
            'bitlogicx-website',
            'information-commission-gambia',
            'wealthsync',
        ],
    },
    {
        icon: assets.ui_icon,
        slug: 'backend',
        title: 'Backend Developer',
        description:
            'Scalable Node.js and AdonisJS services with REST APIs, JWT authorization, MySQL, MongoDB, and Redis.',
        intro: 'Secure, well-structured APIs and services that stay fast under load, with the data model to back them.',
        deliverables: [
            'REST API design and implementation',
            'JWT authentication and role-based access',
            'Database schema and query optimisation',
            'Caching with Redis',
            'Dockerised services and CI/CD',
        ],
        stack: [
            'Node.js',
            'AdonisJS',
            'Express',
            'MongoDB',
            'MySQL',
            'Redis',
            'Docker',
            'Postman',
        ],
        projects: ['cliqbot', 'opal-sip', 'url-shortener'],
    },
    {
        icon: assets.mobile_icon,
        slug: 'mobile-app',
        title: 'Mobile App',
        description:
            'Cross-platform mobile experiences using React Native, API integrations, and user-focused interaction design.',
        intro: 'Cross-platform mobile apps from one codebase, connected to your API and designed around how people use their phones.',
        deliverables: [
            'React Native and Flutter apps for iOS and Android',
            'API integration',
            'Device features such as location',
            'Navigation and app structure',
            'Store-ready builds with Expo',
        ],
        stack: ['React Native', 'Expo', 'Flutter', 'Firebase', 'TypeScript'],
        projects: ['zabaan-e-kissan', 'cliqbot', 'weather-app'],
    },
    {
        icon: assets.ui_icon,
        slug: 'devops',
        title: 'DevOps & Deployment',
        description:
            'CI/CD pipelines, Linux servers, Docker, Nginx and SSL, so every push reaches production safely.',
        intro: 'I set up the servers and pipelines that take code from a git push to a live, secure site, and keep it running.',
        deliverables: [
            'CI/CD pipelines with GitHub Actions',
            'Ubuntu server setup on DigitalOcean or a VPS',
            'Nginx reverse proxy, domains and SSL',
            'Docker and PM2 process management',
            'Zero-downtime deploys and rollbacks',
        ],
        stack: [
            'GitHub Actions',
            'Docker',
            'Nginx',
            'Ubuntu',
            'DigitalOcean',
            'PM2',
            "Let's Encrypt",
            'Cloudflare',
        ],
        projects: ['ola-lssu', 'opal-sip', 'cliqbot', 'bitlogicx-website'],
    },
    {
        icon: assets.ui_icon,
        slug: 'ai-integration',
        title: 'AI Integration',
        description:
            'Chatbots, image models and speech-to-text added to your product with LLM APIs and LangChain.',
        intro: 'I add AI features that solve a real problem in your product, from a chatbot that knows your content to image and voice models.',
        deliverables: [
            'LLM chatbots trained on your own content',
            'LangChain and LangGraph agent workflows',
            'Image classification models with TensorFlow',
            'Speech-to-text and text-to-speech',
            'Streaming responses over WebSockets',
        ],
        stack: [
            'Google Gemini',
            'LangChain',
            'TensorFlow',
            'Keras',
            'FastAPI',
            'Python',
        ],
        projects: ['zabaan-e-kissan'],
    },
    {
        icon: assets.web_icon,
        slug: 'dashboards',
        title: 'Dashboards & Admin Panels',
        description:
            'Admin panels and dashboards with roles, charts, tables and reports to run the business behind an app.',
        intro: 'The internal tools that run your product: managing users and content, tracking numbers and handling day-to-day operations.',
        deliverables: [
            'Role-based admin panels',
            'Charts, KPIs and reports',
            'Data tables with search, filters and export',
            'Content and user management',
            'Notifications and activity logs',
        ],
        stack: ['Vue', 'Nuxt', 'React', 'Chart.js', 'Tailwind CSS', 'AdonisJS'],
        projects: ['cliqbot', 'opal-sip', 'wealthsync'],
        links: [
            {
                label: 'Build vs buy software',
                href: '/blog/build-vs-buy-software-pros-and-cons',
                note: 'How to decide, and when not to build',
            },
        ],
    },
    {
        icon: assets.web_icon,
        slug: 'maintenance',
        title: 'Performance & Maintenance',
        description:
            'Speed audits, Core Web Vitals, bug fixes, upgrades and ongoing support for live apps.',
        intro: 'I keep existing apps fast, secure and up to date, so the product keeps working after launch.',
        deliverables: [
            'Performance audits and Core Web Vitals fixes',
            'API and database query optimisation',
            'Bug fixing and dependency upgrades',
            'Error monitoring and uptime checks',
            'Monthly support and small features',
        ],
        stack: ['Lighthouse', 'Sentry', 'Redis', 'Cloudflare', 'Node.js'],
        projects: [
            'ola-lssu',
            'information-commission-gambia',
            'bitlogicx-website',
        ],
    },
    {
        icon: assets.web_icon,
        slug: 'saas',
        title: 'SaaS Development',
        description:
            'Multi-tenant SaaS platforms with user roles, subscriptions, dashboards and APIs, built to grow with your customers.',
        intro: 'I build software-as-a-service products where many organisations share one platform, each with its own users, data and settings.',
        deliverables: [
            'Multi-tenant architecture with data separation',
            'Sign-up, onboarding and role-based access',
            'Subscription plans and billing',
            'Customer and admin dashboards',
            'Scalable APIs, CI/CD and cloud hosting',
        ],
        stack: [
            'Next.js',
            'Vue',
            'Nuxt',
            'Node.js',
            'AdonisJS',
            'MySQL',
            'Redis',
            'Stripe',
        ],
        projects: ['opal-sip', 'cliqbot', 'wealthsync'],
        links: [
            {
                label: 'Build vs buy software',
                href: '/blog/build-vs-buy-software-pros-and-cons',
                note: 'How to decide, and when not to build',
            },
        ],
    },
    {
        icon: assets.web_icon,
        slug: 'cms',
        title: 'CMS Development',
        description:
            'Custom content management systems so your team can publish pages, news, documents and media without a developer.',
        intro: 'A content system shaped around your organisation, so editors can update the site themselves while it stays fast and search-friendly.',
        deliverables: [
            'Custom admin panel for pages, news and media',
            'Document libraries with search and filters',
            'Roles and approval for editors',
            'Multi-language content',
            'SEO fields, sitemaps and fast page loads',
        ],
        stack: [
            'Next.js',
            'Nuxt',
            'Node.js',
            'MySQL',
            'MongoDB',
            'Tailwind CSS',
        ],
        projects: ['information-commission-gambia', 'bitlogicx-website'],
    },
    {
        icon: assets.web_icon,
        slug: 'ecommerce',
        title: 'E-commerce & Ordering',
        description:
            'Online stores and ordering systems with catalogues, carts, checkout, order tracking and an admin panel.',
        intro: 'Shops and ordering apps that make it easy to browse, buy and track an order, with the back office to run it.',
        deliverables: [
            'Product or menu catalogue with search',
            'Cart, checkout and online payments',
            'Order tracking for customers',
            'Admin panel for products, orders and stock',
            'Email notifications and receipts',
        ],
        stack: ['React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'Stripe'],
        projects: ['bite-savor'],
    },
    {
        icon: assets.ui_icon,
        slug: 'api-integrations',
        title: 'API & Third-party Integrations',
        description:
            'Connect your product to payment gateways, chat platforms, maps, email, SMS and AI services.',
        intro: 'I connect your app to the services it depends on, with secure authentication, webhooks and error handling that copes when the other side fails.',
        deliverables: [
            'Payment gateway integration',
            'Chat platforms and bots such as Zoho Cliq',
            'OAuth and single sign-on',
            'Webhooks and background jobs',
            'Email, SMS and push notifications',
        ],
        stack: [
            'Node.js',
            'AdonisJS',
            'Redis',
            'Firebase',
            'Postman',
            'Stripe',
        ],
        projects: ['cliqbot', 'opal-sip', 'weather-app'],
    },
];

export const infoList = [
    {
        icon: assets.code_icon,
        iconDark: assets.code_icon_dark,
        title: 'Languages',
        description:
            'TypeScript, JavaScript, Python, C++, SQL, React, Next.js, Vue, Nuxt, Node.js, AdonisJS',
    },
    {
        icon: assets.edu_icon,
        iconDark: assets.edu_icon_dark,
        title: 'Education',
        description: 'B.Sc. Computer Science · UET Lahore · Completed',
    },
    {
        icon: assets.project_icon,
        iconDark: assets.project_icon_dark,
        title: 'Projects',
        description: 'Built more than 10 projects',
    },
];
