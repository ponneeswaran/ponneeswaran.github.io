// Draws the 1200x630 pictures shown when a link to the site is shared (WhatsApp, LinkedIn, X...)
// and saves them in public/og/. Not part of the build: run it by hand after editing CARDS,
// on a machine with Playwright and the Inter font, then commit the images.
//   node scripts/og-images.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = new URL('..', import.meta.url);
const photo = (slug) =>
  `data:image/jpeg;base64,${readFileSync(new URL(`src/assets/sketches/${slug}.jpg`, root)).toString('base64')}`;

// Coins are drawn, not photographed: the collection's photos belong to Numista contributors.
const metal = {
  gold: ['#fbe7a6', '#d7a53a', '#8a5c12'],
  silver: ['#ffffff', '#b9bcc1', '#666b73'],
  copper: ['#f6c39a', '#b5651d', '#6b3410'],
  bronze: ['#d9c08a', '#8d6f3a', '#4b3818'],
};
const defs = Object.entries(metal)
  .map(([n, [a, b, c]]) => `<linearGradient id="${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`)
  .join('');
const beads = (r, n) => Array.from({ length: n }, (_, i) => {
  const t = (i / n) * Math.PI * 2;
  return `<circle cx="${(Math.cos(t) * r).toFixed(1)}" cy="${(Math.sin(t) * r).toFixed(1)}" r="1.7"/>`;
}).join('');
const rays = (n, a, b) => Array.from({ length: n }, (_, i) => `<path d="M0 ${-a}V${-b}" transform="rotate(${(360 / n) * i})"/>`).join('');
const star = (r) => `<path d="M${Array.from({ length: 10 }, (_, i) => {
  const t = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.42 : r;
  return `${(Math.cos(t) * q).toFixed(1)} ${(Math.sin(t) * q).toFixed(1)}`;
}).join('L')}Z"/>`;

const disc = (m) => `<circle r="100" fill="url(#${m})"/><circle r="99" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`;
const designs = {
  star: (m) => `${disc(m)}<circle r="88" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2"/><g fill="#000" fill-opacity=".3">${beads(80, 48)}${star(46)}</g>`,
  bimetal: () => `${disc('gold')}<circle r="68" fill="url(#silver)" stroke="#000" stroke-opacity=".3" stroke-width="2"/><g fill="none" stroke="#000" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"><circle r="20"/>${rays(12, 30, 46)}</g><g fill="#000" fill-opacity=".3">${beads(84, 24)}</g>`,
  holed: (m) => `<path fill-rule="evenodd" fill="url(#${m})" d="M-100 0a100 100 0 1 0 200 0a100 100 0 1 0-200 0ZM-26-26H26V26H-26Z"/><g fill="none" stroke="#000" stroke-opacity=".35" stroke-width="5"><circle r="90"/><rect x="-34" y="-34" width="68" height="68"/></g>`,
  punch: (m) => `<path fill="url(#${m})" stroke="#000" stroke-opacity=".3" stroke-width="2" d="M-88-52L-30-92L52-86L94-30L88 48L34 92L-48 86L-94 22Z"/><g fill="none" stroke="#000" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"><g transform="translate(-34-30)"><circle r="10"/>${rays(8, 16, 25)}</g><g transform="translate(36-32)"><circle r="22"/><path d="M-22 0H22M0-22V22M-15-15L15 15M15-15L-15 15"/></g><path d="M-58 48q14-34 28 0q14-34 28 0"/><path d="M34 22v44M18 36q16 16 32 0"/></g>`,
};
const coin = (x, y, r, design, m, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${r / 100})" filter="url(#sh)">${designs[design](m)}</g>`;
const svg = (body) =>
  `<svg viewBox="0 0 1200 630" width="1200" height="630"><defs>${defs}<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity=".5"/></filter></defs>${body}</svg>`;

const coins = svg([
  coin(1010, 130, 118, 'star', 'silver', -12),
  coin(790, 92, 72, 'holed', 'bronze', 14),
  coin(815, 300, 112, 'bimetal', '', 8),
  coin(1075, 372, 104, 'punch', 'silver', -8),
  coin(888, 520, 98, 'star', 'copper', 16),
  coin(1120, 580, 76, 'holed', 'gold', -18),
].join(''));
const frame = (slug, css) => `<img class="frame" src="${photo(slug)}" style="${css}">`;

const CARDS = {
  home: { title: 'Ponneeswaran Natarajan', text: 'Coins, game streams, pencil sketches and writing',
    art: svg(coin(1040, 480, 150, 'star', 'copper', 12) + coin(800, 530, 92, 'bimetal', '', -8)) + frame('cherry-blossoms-fuji', 'left:790px;top:64px;width:340px;height:266px;rotate:3deg') },
  coins: { eyebrow: 'Ponneeswaran Natarajan', title: 'The coin collection', text: 'A small museum of coins from around the world', art: coins },
  sketches: { eyebrow: 'Ponneeswaran Natarajan', title: 'The sketchbook', text: 'Drawings in pencil, ink and charcoal, and a little paint',
    art: frame('portrait-in-pencil', 'left:700px;top:70px;width:270px;height:380px;rotate:-4deg') + frame('cherry-blossoms-fuji', 'left:850px;top:330px;width:300px;height:234px;rotate:3deg') + frame('music', 'left:985px;top:46px;width:180px;height:250px;rotate:5deg') },
  // Blog posts: use the post's file name as the key and its page picks the picture up by itself.
  'the-joy-of-numismatics': { eyebrow: 'Ponneeswaran’s blog', title: 'History in your pocket', text: 'Why I collect coins, and a short history of numismatics', art: coins },
};

const page = ({ eyebrow, title, text, art }) => `<!doctype html><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0 }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; color: #faf9f7; font-family: Inter, sans-serif;
    background: radial-gradient(circle at 78% 45%, #4a2c17, #1a1918 62%) }
  .art, .art > * { position: absolute } .art { inset: 0 } .art > svg { inset: 0 }
  .frame { object-fit: cover; object-position: 50% 20%; object-view-box: inset(3%); border: 12px solid #5b2414; outline: 2px solid #2b0f07; box-shadow: 0 12px 30px #000a }
  .words { position: absolute; left: 72px; top: 0; bottom: 0; width: 570px; display: flex; flex-direction: column; justify-content: center; gap: 26px }
  .eyebrow { font-size: 26px; font-weight: 600; color: #e8a368 }
  h1 { font-size: 78px; line-height: 1.06; letter-spacing: -.03em; font-weight: 700 }
  .words p:last-child { font-size: 32px; line-height: 1.35; color: #d3cec6 }
</style><div class="art">${art}</div><div class="words">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1>${title}</h1><p>${text}</p></div>`;

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, card] of Object.entries(CARDS)) {
  await tab.setContent(page(card));
  await tab.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  // Kept well under WhatsApp's size limit for preview pictures.
  await tab.screenshot({ path: new URL(`public/og/${name}.jpg`, root).pathname, type: 'jpeg', quality: 86 });
}
await browser.close();
