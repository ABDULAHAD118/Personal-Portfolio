import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

// Head-and-shoulders square from the transparent portrait, on opaque white.
const SRC = 'assets/portrait.webp';
const CROP = { left: 141, top: 74, width: 868, height: 868 };

// Flatten before resizing so edge pixels blend into white, not into black.
const bust = await sharp(SRC).extract(CROP).flatten({ background: '#ffffff' }).png().toBuffer();
// ensureAlpha: Next only accepts RGBA PNGs inside an .ico.
const square = (size) =>
    sharp(bust).resize(size, size).ensureAlpha().png({ compressionLevel: 9 }).toBuffer();

const sizes = [512, 192, 96, 48];
for (const size of sizes) writeFileSync(`public/icon-${size}.png`, await square(size));
writeFileSync('public/apple-touch-icon.png', await square(180));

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
