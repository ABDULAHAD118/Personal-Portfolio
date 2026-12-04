// Builds a distinct cover banner for every project into public/work/banners.
// Run: node scripts/make-banners.mjs
// shortcut: project text is written here, not read from assets/assets.ts (it imports images, so Node can't load it).
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import sharp from 'sharp';

const W = 1600;
const H = 1000;
const OUT = 'public/work/banners';
const esc = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Multi-line text at a fixed line height.
const lines = (rows, x, y, lh, attrs) =>
    rows
        .map(
            (r, i) =>
                `<text x="${x}" y="${y + i * lh}" ${attrs}>${esc(r)}</text>`
        )
        .join('');

// A screenshot inside a browser window, with its own drop shadow, as a PNG.
async function browser(src, w, { bar = '#1c1f26', h, dots = true } = {}) {
    const P = 70;
    const meta = await sharp(src).metadata();
    const fullH = Math.round((w * meta.height) / meta.width);
    const sh = Math.min(h ?? fullH, fullH);
    const BAR = 40;
    const shot = await sharp(src)
        .resize(w, fullH)
        .extract({ left: 0, top: 0, width: w, height: sh })
        .composite([
            {
                input: Buffer.from(
                    `<svg width="${w}" height="${sh}"><rect y="-30" width="${w}" height="${sh + 30}" rx="16" fill="#fff"/></svg>`
                ),
                blend: 'dest-in',
            },
        ])
        .png()
        .toBuffer();
    const fw = w + 2 * P;
    const fh = sh + BAR + 2 * P;
    const frame = `<svg width="${fw}" height="${fh}" xmlns="http://www.w3.org/2000/svg">
<defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter></defs>
<rect x="${P + 8}" y="${P + 30}" width="${w - 16}" height="${sh + BAR}" rx="18" fill="#000" opacity="0.45" filter="url(#s)"/>
<rect x="${P}" y="${P}" width="${w}" height="${sh + BAR}" rx="16" fill="${bar}"/>
${dots ? `<circle cx="${P + 24}" cy="${P + 20}" r="6.5" fill="#ff5f57"/><circle cx="${P + 46}" cy="${P + 20}" r="6.5" fill="#febc2e"/><circle cx="${P + 68}" cy="${P + 20}" r="6.5" fill="#28c840"/>` : ''}
</svg>`;
    return sharp(Buffer.from(frame))
        .composite([{ input: shot, left: P, top: P + BAR }])
        .png()
        .toBuffer();
}

// A screenshot inside a phone body, with shadow, as a PNG.
async function phone(src, w) {
    const P = 60;
    const B = 12;
    const sw = w - 2 * B;
    const sh = Math.round(sw * 2.2);
    const r = Math.round(w * 0.15);
    const screen = await sharp(src)
        .resize(sw, sh, { fit: 'cover', position: 'top' })
        .composite([
            {
                input: Buffer.from(
                    `<svg width="${sw}" height="${sh}"><rect width="${sw}" height="${sh}" rx="${r - B}" fill="#fff"/></svg>`
                ),
                blend: 'dest-in',
            },
        ])
        .png()
        .toBuffer();
    const fw = w + 2 * P;
    const fh = sh + 2 * B + 2 * P;
    const body = `<svg width="${fw}" height="${fh}" xmlns="http://www.w3.org/2000/svg">
<defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter></defs>
<rect x="${P + 6}" y="${P + 24}" width="${w - 12}" height="${sh + 2 * B}" rx="${r}" fill="#000" opacity="0.5" filter="url(#s)"/>
<rect x="${P}" y="${P}" width="${w}" height="${sh + 2 * B}" rx="${r}" fill="#0e0e10"/>
</svg>`;
    return sharp(Buffer.from(body))
        .composite([
            { input: screen, left: P + B, top: P + B },
            {
                input: Buffer.from(
                    `<svg width="${w}" height="40"><rect x="${w / 2 - 38}" y="10" width="76" height="20" rx="10" fill="#0e0e10"/></svg>`
                ),
                left: P,
                top: P + B,
            },
        ])
        .png()
        .toBuffer();
}

const rotate = (buf, deg) =>
    sharp(buf)
        .rotate(deg, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

// Composite a layer that may hang off the canvas edges.
async function place(buf, left, top) {
    const m = await sharp(buf).metadata();
    const x0 = Math.max(0, -left);
    const y0 = Math.max(0, -top);
    const w = Math.min(m.width - x0, W - Math.max(0, left));
    const h = Math.min(m.height - y0, H - Math.max(0, top));
    const input = await sharp(buf)
        .extract({ left: x0, top: y0, width: w, height: h })
        .toBuffer();
    return { input, left: Math.max(0, left), top: Math.max(0, top) };
}

async function render(slug, bg, layers, fg = '') {
    const svg = (body) =>
        Buffer.from(
            `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
        );
    const placed = await Promise.all(layers.map((l) => place(...l)));
    await sharp(svg(bg))
        .composite([...placed, { input: svg(fg), left: 0, top: 0 }])
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(`${OUT}/${slug}.jpg`);
    console.log('made', slug);
}

const pub = (p) => `public/${p}`;

const banners = {
    // Cinema: brand blue, the HS monogram as a giant outline, two overlapping app windows.
    async 'hyper-stream'() {
        const logo = readFileSync(pub('work/hyper-stream/logo.svg'));
        const icon = await sharp(logo).resize(104, 104).png().toBuffer();
        await render(
            'hyper-stream',
            `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A47F8"/><stop offset="0.65" stop-color="#06205f"/><stop offset="1" stop-color="#030c24"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<g transform="translate(700 -40) scale(2.4)" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="3">
<rect x="85" y="111" width="42" height="290" rx="4"/><rect x="85" y="235" width="219" height="42" rx="4"/>
<path d="M410 132H300A62 62 0 0 0 300 256H348A62 62 0 0 1 348 380H232" stroke-width="16"/></g>`,
            [
                [icon, 96, 96],
                [await browser(pub('work/hyper-stream/browse.jpg'), 900, { bar: '#151515', h: 470 }), 640, 230],
                [await browser(pub('work/hyper-stream/home.jpg'), 560, { bar: '#151515' }), 520, 600],
            ],
            `${lines(['Hyper', 'Stream'], 90, 330, 140, 'font-family="Avenir Next" font-weight="800" font-size="150" letter-spacing="-5" fill="#fff"')}
${lines(['One media center for Mac,', 'Windows, Linux and Android TV'], 96, 560, 42, 'font-family="Avenir Next" font-weight="500" font-size="32" fill="#c3d2ff"')}`
        );
    },

    // Field: crop green and wheat gold, Urdu name first, three phones fanned like leaves.
    async 'zabaan-e-kissan'() {
        const s = (k) => pub(`education/screens/${k}.jpg`);
        await render(
            'zabaan-e-kissan',
            `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f2a1a"/><stop offset="1" stop-color="#25552f"/></linearGradient>
<pattern id="f" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="46" height="3" fill="#e9c46a" fill-opacity="0.07"/></pattern>
<radialGradient id="sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e9c46a" stop-opacity="0.35"/><stop offset="1" stop-color="#e9c46a" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#f)"/>
<circle cx="1150" cy="140" r="420" fill="url(#sun)"/>`,
            [
                [await rotate(await phone(s('en-detection'), 250), -9), 690, 230],
                [await phone(s('en-chat'), 260), 990, 130],
                [await rotate(await phone(s('ur-prices'), 250), 9), 1230, 220],
            ],
            `<text x="96" y="300" font-family="Geeza Pro" font-weight="700" font-size="112" fill="#e9c46a">زبانِ کسان</text>
<text x="96" y="390" font-family="Futura" font-weight="700" font-size="60" fill="#f6f1d1">Zabaan-e-Kissan</text>
${lines(['Crop disease detection, voice', 'answers and mandi prices for', 'farmers in Pakistan'], 96, 470, 42, 'font-family="Avenir Next" font-weight="500" font-size="30" fill="#cfe3c4"')}
<text x="96" y="660" font-family="Avenir Next" font-weight="600" font-size="24" fill="#e9c46a">Final year project, UET Lahore</text>`
        );
    },

    // Plate: tomato orange, slab type, the site tilted on a cream plate.
    async 'bite-savor'() {
        await render(
            'bite-savor',
            `<rect width="${W}" height="${H}" fill="#ff5a1f"/>
<circle cx="1170" cy="560" r="560" fill="#fff1df"/>
<circle cx="1170" cy="560" r="500" fill="none" stroke="#ffb703" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/>`,
            [[await rotate(await browser(pub('work/bite-savor.jpg'), 820, { bar: '#2b0f05' }), -5), 640, 190]],
            `${lines(['Bite', 'Savor'], 90, 330, 150, 'font-family="Rockwell" font-weight="700" font-size="160" fill="#2b0f05"')}
${lines(['Order from local restaurants', 'and follow your delivery', 'to the door.'], 96, 560, 42, 'font-family="Avenir Next" font-weight="600" font-size="31" fill="#2b0f05" fill-opacity="0.85"')}
<text x="96" y="730" font-family="Avenir Next" font-weight="700" font-size="24" fill="#fff1df">React, Node.js, Express, MongoDB</text>`
        );
    },

    // Ledger: pale violet, the app's own donut chart as the motif, condensed numerals type.
    async wealthsync() {
        const C = 2 * Math.PI * 230;
        await render(
            'wealthsync',
            `<rect width="${W}" height="${H}" fill="#f3f0ff"/>
<g transform="rotate(-90 1380 190)"><circle cx="1380" cy="190" r="230" fill="none" stroke="#6c3df4" stroke-opacity="0.18" stroke-width="64"/>
<circle cx="1380" cy="190" r="230" fill="none" stroke="#ff5d5d" stroke-opacity="0.35" stroke-width="64" stroke-dasharray="${C * 0.42} ${C}"/></g>
${[120, 190, 160, 260, 230, 330].map((h, i) => `<rect x="${96 + i * 62}" y="${930 - h}" width="40" height="${h}" rx="8" fill="#6c3df4" fill-opacity="${0.1 + i * 0.05}"/>`).join('')}`,
            [[await browser(pub('work/wealthsync.jpg'), 900, { bar: '#ffffff' }), 620, 260]],
            `<text x="90" y="310" font-family="DIN Alternate" font-weight="700" font-size="124" fill="#1d1336">WealthSync</text>
${lines(['Track income and expenses,', 'and see where the money goes.'], 96, 390, 42, 'font-family="Avenir Next" font-weight="500" font-size="31" fill="#4b3f72"')}`
        );
    },

    // Terminal: the whole banner is a session that shortens a link.
    async 'url-shortener'() {
        const mono = 'font-family="Menlo" font-size="27"';
        const rows = [
            ['#8b949e', '~/url-shortener $ ', '#e6edf3', 'npm start'],
            ['#7ee787', 'Server listening on port 3000', '', ''],
            ['', '', '', ''],
            ['#8b949e', '$ ', '#e6edf3', 'shorten https://example.com/blog/2025/a-very-long-article-link'],
            ['#ffb454', 'short url  ', '#e6edf3', 'localhost:3000/x7Kq2'],
            ['', '', '', ''],
            ['#8b949e', '$ ', '#e6edf3', 'open localhost:3000/x7Kq2'],
            ['#ffb454', 'redirected ', '#e6edf3', 'visits: 1'],
            ['#8b949e', '$ ', '', ''],
        ];
        await render(
            'url-shortener',
            `<rect width="${W}" height="${H}" fill="#0d1117"/>
<pattern id="d" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1.3" fill="#e6edf3" fill-opacity="0.06"/></pattern>
<rect width="${W}" height="${H}" fill="url(#d)"/>
<rect x="150" y="250" width="1300" height="620" rx="18" fill="#161b22" stroke="#30363d" stroke-width="2"/>
<path d="M150 268a18 18 0 0 1 18-18h1264a18 18 0 0 1 18 18v32H150z" fill="#21262d"/>
<circle cx="182" cy="276" r="7" fill="#ff5f57"/><circle cx="206" cy="276" r="7" fill="#febc2e"/><circle cx="230" cy="276" r="7" fill="#28c840"/>
<text x="800" y="284" text-anchor="middle" font-family="Menlo" font-size="20" fill="#8b949e">node — url-shortener</text>`,
            [],
            `<text x="150" y="170" font-family="Menlo" font-weight="700" font-size="76" fill="#e6edf3">Url Shortener</text>
<text x="1450" y="170" text-anchor="end" font-family="Avenir Next" font-weight="500" font-size="28" fill="#8b949e">Node.js, Express, MongoDB, EJS</text>
${rows.map(([c1, t1, c2, t2], i) => `<text x="196" y="${370 + i * 52}" xml:space="preserve" ${mono}><tspan fill="${c1}">${esc(t1)}</tspan><tspan fill="${c2}">${esc(t2)}</tspan></text>`).join('')}
<rect x="232" y="${370 + 8 * 52 - 24}" width="16" height="30" fill="#ffb454"/>`
        );
    },

    // Dawn sky: gradient sky, sun and clouds, ultra-light type.
    async 'weather-app'() {
        const cloud = (x, y, s, o) =>
            `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" fill-opacity="${o}"><ellipse cx="0" cy="40" rx="130" ry="46"/><circle cx="-50" cy="20" r="54"/><circle cx="30" cy="0" r="74"/><circle cx="95" cy="30" r="48"/></g>`;
        const card = await sharp(pub('work-4.png'))
            .resize(760, 428)
            .extend({ top: 14, bottom: 14, left: 14, right: 14, background: '#ffffff' })
            .composite([
                {
                    input: Buffer.from(
                        `<svg width="788" height="456"><rect width="788" height="456" rx="28" fill="#fff"/></svg>`
                    ),
                    blend: 'dest-in',
                },
            ])
            .png()
            .toBuffer();
        await render(
            'weather-app',
            `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fc4"/><stop offset="0.6" stop-color="#7fbde8"/><stop offset="1" stop-color="#fde3c2"/></linearGradient>
<radialGradient id="sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd166"/><stop offset="0.35" stop-color="#ffd166" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<circle cx="1330" cy="250" r="260" fill="url(#sun)"/>
${cloud(1080, 170, 1.1, 0.55)}${cloud(260, 820, 1.6, 0.35)}${cloud(1450, 760, 1.3, 0.4)}`,
            [[await rotate(card, 4), 700, 330]],
            `${lines(['Weather', 'App'], 88, 320, 150, 'font-family="Avenir Next" font-weight="200" font-size="160" letter-spacing="-4" fill="#fff"')}
${lines(['Live weather and a multi-day', 'forecast for any city.'], 96, 550, 42, 'font-family="Avenir Next" font-weight="500" font-size="31" fill="#fff"')}
<text x="96" y="660" font-family="Avenir Next" font-weight="600" font-size="24" fill="#0f3c6e">React Native, Expo, TypeScript</text>`
        );
    },

    // Logistics: flipped layout, shipping-container ribs, English and Arabic.
    async 'ola-lssu'() {
        const ribs = Array.from(
            { length: 90 },
            (_, i) => `<rect x="${i * 18}" y="780" width="8" height="220" fill="#22c55e" fill-opacity="0.08"/>`
        ).join('');
        await render(
            'ola-lssu',
            `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05201a"/><stop offset="1" stop-color="#0b3d2e"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>${ribs}
<rect x="0" y="776" width="${W}" height="4" fill="#22c55e" fill-opacity="0.35"/>`,
            [[await browser(pub('work/ola-lssu.jpg'), 880, { bar: '#0f172a' }), -120, 200]],
            `<text x="900" y="330" font-family="Futura" font-weight="700" font-size="108" fill="#fff">OLA LSSU</text>
${lines(['Trainings, assessments and', 'certificate checks for Oman’s', 'logistics sector'], 906, 410, 42, 'font-family="Avenir Next" font-weight="500" font-size="31" fill="#b7d8c8"')}
<text x="906" y="600" font-family="Avenir Next" font-weight="700" font-size="30" fill="#22c55e">English</text>
<text x="1040" y="600" font-family="Geeza Pro" font-weight="700" font-size="34" fill="#22c55e">العربية</text>`
        );
    },

    // Energy: centred, oil-field contour lines around the platform.
    async 'opal-sip'() {
        const rings = [260, 380, 500, 620, 740, 860, 980]
            .map((r) => `<ellipse cx="800" cy="1060" rx="${r * 1.4}" ry="${r}" fill="none" stroke="#2dd4bf" stroke-opacity="0.13" stroke-width="2"/>`)
            .join('');
        await render(
            'opal-sip',
            `<defs><radialGradient id="g" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#1158c7"/><stop offset="1" stop-color="#051538"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>${rings}`,
            [[await browser(pub('work/opal-sip.jpg'), 1060, { bar: '#0b1f4d' }), 200, 300]],
            `<text x="800" y="180" text-anchor="middle" font-family="Avenir Next" font-weight="800" font-size="112" letter-spacing="-2" fill="#fff">OPAL SIP</text>
${lines(['Training, inspection, vehicle monitoring and journey', 'management for Oman’s energy sector'], 800, 245, 40, 'text-anchor="middle" font-family="Avenir Next" font-weight="500" font-size="30" fill="#a9c6f0"')}`
        );
    },

    // Civic: light page, the Gambian flag as a band, a book serif.
    async 'information-commission-gambia'() {
        await render(
            'information-commission-gambia',
            `<rect width="${W}" height="${H}" fill="#f6f7f9"/>
<rect x="0" y="0" width="110" height="333" fill="#ce1126"/>
<rect x="0" y="333" width="110" height="22" fill="#fff"/>
<rect x="0" y="355" width="110" height="290" fill="#0c1c8c"/>
<rect x="0" y="645" width="110" height="22" fill="#fff"/>
<rect x="0" y="667" width="110" height="333" fill="#3a7728"/>`,
            [[await browser(pub('work/information-commission-gambia.jpg'), 820, { bar: '#e4e7ee' }), 790, 230]],
            `${lines(['Information', 'Commission', 'Gambia'], 190, 290, 104, 'font-family="Baskerville" font-weight="700" font-size="96" fill="#0c1c8c"')}
${lines(['Information requests, complaints', 'and public records, in English,', 'French and Arabic'], 196, 590, 42, 'font-family="Avenir Next" font-weight="500" font-size="29" fill="#3b4256"')}`
        );
    },

    // Conversation: violet, chat bubbles and a typing indicator beside the dashboard.
    async cliqbot() {
        const bubble = (x, y, w, mine) =>
            `<rect x="${x}" y="${y}" width="${w}" height="58" rx="29" fill="${mine ? '#8b7bff' : '#fff'}" fill-opacity="${mine ? 0.35 : 0.1}"/>`;
        await render(
            'cliqbot',
            `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#170d3a"/><stop offset="1" stop-color="#3d2a9c"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
${bubble(96, 620, 300, false)}${bubble(220, 700, 260, true)}${bubble(96, 780, 360, false)}${bubble(180, 860, 220, true)}`,
            [
                [await browser(pub('work/cliqbot.jpg'), 900, { bar: '#ffffff' }), 640, 220],
                [
                    Buffer.from(
                        `<svg width="200" height="96" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="96" rx="48" fill="#8b7bff"/><circle cx="60" cy="48" r="12" fill="#fff"/><circle cx="100" cy="48" r="12" fill="#fff" fill-opacity="0.75"/><circle cx="140" cy="48" r="12" fill="#fff" fill-opacity="0.5"/></svg>`
                    ),
                    600,
                    760,
                ],
            ],
            `<text x="90" y="300" font-family="Avenir Next" font-weight="800" font-size="140" letter-spacing="-4" fill="#fff">CliqBot</text>
${lines(['An AI assistant in Zoho Cliq', 'that answers from approved', 'doctor responses'], 96, 380, 42, 'font-family="Avenir Next" font-weight="500" font-size="31" fill="#cfc6ff"')}`
        );
    },

    // Brand: dark, the company's red X as a huge mark.
    async 'bitlogicx-website'() {
        await render(
            'bitlogicx-website',
            `<rect width="${W}" height="${H}" fill="#090d1a"/>
<g stroke-linecap="round" fill="none"><path d="M980 60 L1640 1060 M1640 60 L980 1060" stroke="#e31e24" stroke-opacity="0.45" stroke-width="130"/>
<path d="M980 60 L1640 1060" stroke="#38e1ff" stroke-opacity="0.35" stroke-width="6"/></g>`,
            [[await browser(pub('work/bitlogicx-website.jpg'), 900, { bar: '#151a2b', h: 420 }), 600, 330]],
            `<text x="90" y="300" font-family="Futura" font-weight="700" font-size="120" fill="#fff">BitLogicx</text>
<rect x="96" y="340" width="110" height="8" rx="4" fill="#e31e24"/>
${lines(['The company website: services,', 'products, industries and', 'the AI studio'], 96, 420, 42, 'font-family="Avenir Next" font-weight="500" font-size="31" fill="#a9b3c9"')}`
        );
    },
};

mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
for (const [slug, make] of Object.entries(banners))
    if (!only || only === slug) await make();
// The dev server caches resized copies by file name, so a regenerated banner would keep showing the old one.
rmSync('.next/dev/cache/images', { recursive: true, force: true });
