'use client';
import { MAX_FILE as MAX_BYTES } from './files.js';

// Shrinks photos before upload so free storage lasts for years.
export async function prepare(file) {
  if (file.type.startsWith('video')) {
    if (file.size > MAX_BYTES) throw new Error(`${file.name} is over 200 MB. Trim or compress the video first.`);
    return file;
  }
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { throw new Error(`${file.name} can't be read here. Save it as JPG or PNG and try again.`); }
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}

// A downloadable greeting card made from one photo and its note.
export async function downloadCard({ url, note, heading, sky, names }) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  await img.decode();
  await document.fonts.load("800 72px 'Bricolage Grotesque Variable'");
  await document.fonts.load('500 52px Caveat');
  const W = 1080, H = 1350;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  sky.forEach((col, i) => g.addColorStop(i / (sky.length - 1), col));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.fillStyle = '#fff';
  x.font = "800 72px 'Bricolage Grotesque Variable'"; x.fillText(heading, W / 2, 130, W - 100);
  x.fillStyle = '#fffaf6'; x.fillRect(90, 190, 900, 1080);
  const s = Math.max(840 / img.width, 780 / img.height), sw = 840 / s, sh = 780 / s;
  x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 120, 220, 840, 780);
  x.fillStyle = '#35173f'; x.font = '500 52px Caveat';
  let line = '', y = 1080;
  for (const word of note.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (x.measureText(next).width > 800 && line) { x.fillText(line, W / 2, y); line = word; y += 60; } else line = next;
  }
  x.fillText(line, W / 2, y);
  x.font = '500 34px Caveat'; x.fillText(names, W / 2, 1245);
  const a = Object.assign(document.createElement('a'), { href: c.toDataURL('image/png'), download: 'our card.png' });
  a.click();
}
