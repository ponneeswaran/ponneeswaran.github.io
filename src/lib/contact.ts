// Builds the vCard (/contact.vcf) at build time.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { contact } from '../data/contact';

export const fullName = `${contact.firstName} ${contact.lastName}`;
const photoFile = join(process.cwd(), 'src/assets/contact/photo.jpg');

// vCard 3.0 escaping for text values (RFC 2426).
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

// Lines longer than 75 characters are folded with CRLF + space (needed for the base64 photo).
function fold(line: string) {
  if (line.length <= 75) return line;
  const parts = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) parts.push(line.slice(i, i + 74));
  return parts.join('\r\n ');
}

async function photoBase64() {
  if (!existsSync(photoFile)) return undefined;
  // Small square JPEG: contact apps show it small, and it keeps the .vcf around 30 KB.
  const buf = await sharp(photoFile).rotate().resize(400, 400, { fit: 'cover', position: 'centre' }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  return buf.toString('base64');
}

export async function buildVcard(siteUrl: string) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(contact.lastName)};${esc(contact.firstName)};;;`,
    `FN:${esc(fullName)}`,
  ];
  if (contact.email) lines.push(`EMAIL;TYPE=INTERNET,PREF:${contact.email}`);
  // itemN.X-ABLabel gives iPhone a readable label; Android keeps the URL and ignores the label.
  [{ label: 'Website', url: siteUrl }, ...contact.links].forEach((u, i) => {
    lines.push(`item${i + 1}.URL:${u.url}`, `item${i + 1}.X-ABLabel:${u.label}`);
  });
  const b64 = await photoBase64();
  if (b64) lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${b64}`);
  lines.push('END:VCARD');
  return lines.map(fold).join('\r\n') + '\r\n';
}
