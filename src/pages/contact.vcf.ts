// /contact.vcf: the contact card that the QR code and "Add to contacts" button open.
import type { APIRoute } from 'astro';
import { buildVcard } from '../lib/contact';

export const GET: APIRoute = async ({ site }) => {
  const body = await buildVcard(new URL('/', site).href);
  return new Response(body, { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } });
};
