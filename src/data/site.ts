// One place for names, navigation and social links, so every page stays consistent.
export const site = {
  name: 'Ponneeswaran Natarajan',
  shortName: 'Ponneeswaran',
  description: 'Ponneeswaran Natarajan: coins, game streams, pencil sketches and writing.',
};

export const nav = [
  { href: '/coins/', label: 'Coins' },
  { href: '/streams/', label: 'Streams' },
  { href: '/sketches/', label: 'Sketches' },
  { href: '/blog/', label: 'Blog' },
  { href: '/about/', label: 'About' },
] as const;

export const social = [
  { href: 'https://www.twitch.tv/kongucholan', label: 'Twitch' },
  { href: 'https://www.youtube.com/@thewindpacer', label: 'YouTube' },
  { href: 'https://github.com/ponneeswaran', label: 'GitHub' },
] as const;

// Counter for the home page globe and for blog views and likes (worker/index.ts). The live site (ponnesh.velagam.co.in,
// on GitHub Pages)
// calls the Worker's production copy; preview links call their own copy on the same origin.
export const visitorApi = 'https://ponneeswaran-github-io.pnatara8.workers.dev/api';
