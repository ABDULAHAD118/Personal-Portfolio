import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

// Cut the portrait out cleanly: the source cut-out still carries a white fringe
// from background removal, which reads as a halo on a dark tab strip.
const SRC = 'public/abdulahad-hussain.png';
const CROP = { left: 148, top: 44, width: 392, height: 392 };

const { data, info } = await sharp(SRC)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const alpha = new Uint8Array(width * height);
for (let i = 0; i < width * height; i++) alpha[i] = data[i * channels + 3];

// Erode then feather: kills the contaminated ring, keeps the silhouette.
const erode = (mask, radius) => {
    const out = new Uint8Array(mask.length);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let min = 255;
            for (let dy = -radius; dy <= radius && min > 0; dy++) {
                const yy = y + dy;
                if (yy < 0 || yy >= height) {
                    min = 0;
                    break;
                }
                for (let dx = -radius; dx <= radius; dx++) {
                    const xx = x + dx;
                    if (xx < 0 || xx >= width) {
                        min = 0;
                        break;
                    }
                    const v = mask[yy * width + xx];
                    if (v < min) min = v;
                }
            }
            out[y * width + x] = min;
        }
    }
    return out;
};

// One blur pass over the eroded mask softens the edge by about a pixel.
const feather = (mask) => {
    const out = new Uint8Array(mask.length);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let sum = 0;
            let n = 0;
            for (let dy = -1; dy <= 1; dy++) {
                const yy = y + dy;
                if (yy < 0 || yy >= height) continue;
                for (let dx = -1; dx <= 1; dx++) {
                    const xx = x + dx;
                    if (xx < 0 || xx >= width) continue;
                    sum += mask[yy * width + xx];
                    n++;
                }
            }
            out[y * width + x] = Math.round(sum / n);
        }
    }
    return out;
};

const clean = feather(erode(erode(alpha, 2), 1));
for (let i = 0; i < clean.length; i++) data[i * channels + 3] = clean[i];

const cleaned = await sharp(data, { raw: { width, height, channels } }).png().toBuffer();

// Square bust, then pad so the head does not touch the tab edge.
const bust = await sharp(cleaned).extract(CROP).png().toBuffer();
const trimmed = await sharp(bust).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
console.log('trimmed', trimmed.info.width + 'x' + trimmed.info.height);

// Bust composition: the shoulders run off the bottom edge, as in an avatar,
// instead of stopping in mid-air with a hard line.
const pad = 0.06;
const square = async (size) => {
    const art = await sharp(trimmed.data)
        .resize({
            width: Math.round(size * (1 - pad * 2)),
            height: Math.round(size),
            fit: 'inside',
            position: 'bottom',
            withoutEnlargement: false,
        })
        .toBuffer();
    const meta = await sharp(art).metadata();
    return sharp({
        create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
        .composite([
            {
                input: art,
                left: Math.round((size - meta.width) / 2),
                top: size - meta.height,
            },
        ])
        .png({ compressionLevel: 9 })
        .toBuffer();
};

const sizes = [512, 192, 96, 48];
const pngs = {};
for (const size of sizes) {
    pngs[size] = await square(size);
    writeFileSync(`public/icon-${size}.png`, pngs[size]);
}

// iOS fills a transparent touch icon with black, so that one keeps the navy
// background. Same bust, same framing as the rest of the set.
const apple = await square(180);
const appleBg = await sharp({
    create: { width: 180, height: 180, channels: 4, background: '#0b1324' },
})
    .composite([{ input: apple, left: 0, top: 0 }])
    .flatten({ background: '#0b1324' })
    .png({ compressionLevel: 9 })
    .toBuffer();
writeFileSync('public/apple-touch-icon.png', appleBg);

// ICO with PNG entries: 16, 32, 48.
const icoSizes = [16, 32, 48];
const entries = [];
for (const size of icoSizes) entries.push({ size, png: await square(size) });
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(entries.length, 4);
let offset = 6 + entries.length * 16;
const dir = Buffer.alloc(entries.length * 16);
entries.forEach((entry, i) => {
    const base = i * 16;
    dir.writeUInt8(entry.size === 256 ? 0 : entry.size, base + 0);
    dir.writeUInt8(entry.size === 256 ? 0 : entry.size, base + 1);
    dir.writeUInt8(0, base + 2);
    dir.writeUInt8(0, base + 3);
    dir.writeUInt16LE(1, base + 4);
    dir.writeUInt16LE(32, base + 6);
    dir.writeUInt32LE(entry.png.length, base + 8);
    dir.writeUInt32LE(offset, base + 12);
    offset += entry.png.length;
});
writeFileSync('app/favicon.ico', Buffer.concat([header, dir, ...entries.map((e) => e.png)]));
console.log('written icons', sizes.join(', '), '+ favicon.ico');
