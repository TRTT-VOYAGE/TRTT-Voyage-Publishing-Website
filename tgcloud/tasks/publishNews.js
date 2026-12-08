import { api, fetch, kv } from 'sdk';

const FEEDS = [
  { key: 'trtt-voyage', name: 'TRTT Voyage', url: 'https://trttvoyage.blogspot.com/feeds/posts/default?alt=json&max-results=50' },
  { key: 'trtt-news-24-bd', name: 'TRTT News 24 BD', url: 'https://trttnews24bd.blogspot.com/feeds/posts/default?alt=json&max-results=50' }
];

function plainText(value) {
  return String(value || '')
    .replace(/<script\\b[^>]*>[\\s\\S]*?<\\/script\\s*>/gi, ' ')
    .replace(/<style\\b[^>]*>[\\s\\S]*?<\\/style\\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    // Keep entity-encoded markup encoded; never turn feed text back into HTML.
    .replace(/&(?:nbsp|amp|quot|#39|lt|gt);/gi, ' ')
    .replace(/&#(?:x[0-9a-f]+|[0-9]+);/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function postFromEntry(entry, source) {
  const links = Array.isArray(entry.link) ? entry.link : [];
  const alternate = links.find((link) => link.rel === 'alternate' && typeof link.href === 'string');
  const id = entry.id && entry.id.$t;
  const url = alternate && alternate.href;
  if (!id || !url || !url.startsWith('https://')) return null;

  const html = (entry.content && entry.content.$t) || (entry.summary && entry.summary.$t) || '';
  const imageMatch = html.match(/<img\b[^>]*\bsrc=["'](https:\/\/[^"'\s>]+)["']/i);
  return {
    id: String(id),
    source: source.name,
    title: plainText(entry.title && entry.title.$t).slice(0, 180) || 'TRTT Voyage update',
    summary: plainText(html).slice(0, 700),
    url,
    image: imageMatch ? imageMatch[1] : '',
    published: Date.parse((entry.published && entry.published.$t) || '') || 0
  };
}

async function readFeed(source) {
  const response = await fetch(source.url, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(source.name + ' feed returned HTTP ' + response.status);
  const payload = await response.json();
  const entries = payload && payload.feed && payload.feed.entry;
  if (!Array.isArray(entries)) throw new Error(source.name + ' feed has an unexpected JSON structure');
  return entries.map((entry) => postFromEntry(entry, source)).filter(Boolean);
}

function postKey(post) {
  const input = post.source + ':' + post.id;
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return 'drdk-news:' + (hash >>> 0).toString(16);
}

async function markSent(post) {
  const key = postKey(post);
  const added = await kv.add(key, post.id);
  if (!added && await kv.get(key) !== post.id) {
    throw new Error('News idempotency-key collision; refusing to skip an article.');
  }
}

async function deliver(post, channelId) {
  const text = [
    '💎 ' + post.title,
    '',
    post.summary || 'Open the article to read the full story.',
    '',
    '📖 ' + post.url,
    '🌍 ' + post.source + ' · TRTT Voyage'
  ].join('\n').slice(0, 3900);

  if (post.image) {
    try {
      await api.sendPhoto({
        chat_id: channelId,
        photo: post.image,
        caption: text.slice(0, 1000)
      });
      return;
    } catch (error) {
      console.warn('Photo delivery failed; retrying article as text.', error && error.message);
    }
  }
  await api.sendMessage({ chat_id: channelId, text, disable_web_page_preview: false });
}

export default async function (input = {}) {
  const channelId = typeof input.channelId === 'string' ? input.channelId.trim() : '';
  if (!channelId) {
    console.warn('DR-DK OS News schedule is disabled until the Owner supplies the new channel username or numeric chat id.');
    return { status: 'BLOCKED_CHANNEL_NOT_CONFIGURED' };
  }

  // Fetch every source before changing deduplication state. A feed outage must
  // never turn a partial fetch into a false first-run baseline.
  const batches = await Promise.all(FEEDS.map(readFeed));
  const posts = batches.flat().sort((a, b) => a.published - b.published);
  const initialized = await kv.get('drdk-news:initialized');

  if (!initialized) {
    for (const post of posts) await markSent(post);
    await kv.set('drdk-news:initialized', true);
    console.info('Baseline saved for ' + posts.length + ' existing posts; no archive was forwarded.');
    return { status: 'BASELINE_CREATED', count: posts.length };
  }

  let delivered = 0;
  for (const post of posts) {
    const key = postKey(post);
    if (await kv.get(key) === post.id) continue;
    await deliver(post, channelId);
    // Persist each successful delivery immediately so a later failed post
    // does not cause the already-sent items to be replayed on the next tick.
    await markSent(post);
    delivered += 1;
  }

  console.info('DR-DK OS News forwarded ' + delivered + ' new post(s).');
  return { status: 'OK', delivered };
}
