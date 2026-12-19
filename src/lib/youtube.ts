// Latest videos from the YouTube channel, read at build time from the channel's public RSS feed
// (no API key). The site rebuilds on every push and daily after the Numista job, so the list
// stays fresh. If YouTube can't be reached, the page just shows a link to the channel.
export const youtube = {
  handle: 'thewindpacer',
  url: 'https://www.youtube.com/@thewindpacer',
  // Filled in once known; otherwise looked up from the channel page at build time.
  channelId: 'UCjk5Y9DWmKg8G9C0kxpMpaA' as string,
};

export interface Video { id: string; title: string; published: string; thumb: string; url: string }

const get = async (url: string) => {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (site build)', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+1' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.text();
};

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

async function channelId(): Promise<string> {
  if (youtube.channelId) return youtube.channelId;
  const html = await get(youtube.url);
  const m = html.match(/feeds\/videos\.xml\?channel_id=(UC[\w-]{22})/)
    ?? html.match(/"externalId":"(UC[\w-]{22})"/)
    ?? html.match(/itemprop="identifier" content="(UC[\w-]{22})"/)
    ?? html.match(/"channelId":"(UC[\w-]{22})"/);
  if (!m) throw new Error('channel id not found on the channel page');
  return m[1];
}

export function parseFeed(xml: string, limit = 6): Video[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, limit).map(([, e]) => {
    const id = e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] ?? '';
    return {
      id,
      title: decode(e.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
      published: e.match(/<published>([^<]+)<\/published>/)?.[1] ?? '',
      thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${id}`,
    };
  }).filter((v) => v.id);
}

let cache: Promise<Video[]> | undefined;
export function latestVideos(): Promise<Video[]> {
  cache ??= (async () => {
    try {
      const id = await channelId();
      return parseFeed(await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`));
    } catch (err) {
      console.warn(`[youtube] could not load latest videos: ${(err as Error).message}`);
      return [];
    }
  })();
  return cache;
}
