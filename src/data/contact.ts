// The public contact card: /contact/ page, its QR code and the downloadable /contact.vcf.
// Everything here is PUBLIC: anyone (and any scraper) can download the .vcf.
// The phone number is deliberately left off (owner's choice). Leave email as '' to hide it.
// The photo is src/assets/contact/photo.jpg (optional; the card works without it).
export const contact = {
  firstName: 'Ponneeswaran',
  lastName: 'Natarajan',
  email: 'ponneeswaran.natarajan@asu.edu',
  links: [
    { label: 'Twitch', url: 'https://www.twitch.tv/kongucholan' },
    { label: 'YouTube', url: 'https://www.youtube.com/@thewindpacer' },
  ],
};

export const vcfPath = '/contact.vcf';
