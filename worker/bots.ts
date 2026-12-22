// Decides whether a visit looks automated: a bot, a script, or anything running in a data center.
// It only looks at the request while handling it. Nothing it reads here is stored.
//
// Cloudflare's own bot scores need a paid plan, so this uses what the free plan gives: the
// user agent and the network the request came from (request.cf.asn / asOrganization).

// Names that bots, crawlers, link previews and scripts give themselves.
// "Cubot" is a phone brand, so it doesn't count as "bot".
const BOT_AGENT = new RegExp(
  [
    '(?<!cu)bot', 'crawl', 'spider', 'slurp', 'scrap', 'scan', 'preview', 'fetch', 'monitor', 'archive',
    'headless', 'lighthouse', 'phantomjs', 'puppeteer', 'playwright', 'selenium',
    'python', 'curl', 'wget', 'httpclient', 'http-client', 'okhttp', 'axios', 'libwww', '^java/', '^node',
    // AI assistants reading a page for someone, and other agents without "bot" in the name
    'chatgpt', 'claude-', 'anthropic', 'perplexity', 'mistralai', 'cohere', 'externalagent', 'facebookexternalhit',
    'googleother', 'google-', 'mediapartners', 'inspectiontool',
    // Most crawlers link to a page about themselves: "(+https://example.com/about)"
    '\\+https?://',
  ].join('|'),
  'i',
);

// Cloud and hosting networks, by network number (ASN).
// Left out on purpose: Cloudflare, Akamai's edge network and Fastly. iCloud Private Relay and
// WARP send ordinary people (mostly iPhone and Mac users) through them.
const CLOUD_ASN = new Set([
  16509, 14618, 8987, // Amazon
  396982, 15169, 19527, // Google
  8075, 8069, 8070, // Microsoft
  31898, // Oracle
  37963, 45102, // Alibaba
  132203, 45090, // Tencent
  14061, // DigitalOcean
  63949, // Linode (Akamai's cloud, not its edge)
  20473, // Vultr
  16276, // OVH
  24940, // Hetzner
  51167, // Contabo
]);

// The same idea by network name, for the many smaller hosts.
const CLOUD_NAME =
  /\b(amazon|google cloud|digitalocean|linode|vultr|ovh|hetzner|contabo|scaleway|leaseweb|softlayer|hostinger|alibaba|tencent|huawei cloud|oracle|web ?hosting|hosting|data ?cent(er|re)s?|vps|colocation|dedicated servers?)\b/i;

export function isBot(agent: string | null, asn?: number, network?: string): boolean {
  if (!agent || BOT_AGENT.test(agent)) return true;
  return CLOUD_ASN.has(Number(asn)) || CLOUD_NAME.test(network ?? '');
}
