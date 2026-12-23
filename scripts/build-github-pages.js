'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'dist-pages');
const repo = process.env.GITHUB_REPOSITORY || 'TRTT-VOYAGE/TRTT-Voyage-Publishing-Website';
const [owner, repository] = repo.split('/');
if (!owner || !repository) throw new Error('GITHUB_REPOSITORY must be owner/name.');
const BASE_PATH = '/' + repository + '/';
const BASE_URL = 'https://' + owner.toLowerCase() + '.github.io' + BASE_PATH;

// Explicit public allowlist: never publish arbitrary root HTML, admin pages, diaries or vault files.
const ROOT_FILES = [
  'index.html', 'spider-web.html', 'public-spider-web.json', 'about.html', 'app.html', 'contact.html', 'disclaimer.html',
  'ashes-king-command-center.html', 'dk-ai-collaborator.html',
  'os-ai-command-center.html',
  'privacy.html', 'terms.html', 'travel-guide.html', 'latest_travel_news.html',
  'flightscoutpro-itinerary.html', 'super-app.html', 'manifest.json', 'sw.js',
  'trtt-hub.css', 'trtt-voyage-menu.js', 'trtt-voyage-logo.svg', 'hero-flight.svg', 'trtt-owned-navigation.js', 'affiliate-links.js', 'affiliate-services.json'
];
const DIRECTORY_RULES = [
  ['assets/css', /^trtt-voyage-site\.css$/i],
  ['news', /\.html$/i],
  ['news/images', /\.(?:svg|png|jpe?g|webp|gif|ico)$/i],
  ['destinations', /\.html$/i],
  ['tools', /\.html$/i],
  ['pran-invoice', /^(?:index\.html|app\.js|invoice-core\.js)$/i],
  ['trtt-shop', /\.html$/i],
  ['blog', /^(?!index\.html$).+\.html$/i]
];
const BLOCKED_OUTPUT = /(?:^|\/)(?:diamond-king|trttmagic|trtt-control|blogger-vault|oshudh-routine|diary|backups|private|credentials?|tokens?)(?:[-./]|$)/i;
const PUBLIC_EXT = new Set(['.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.xml', '.json', '.webmanifest']);

function copyFile(relative) {
  const src = path.join(ROOT, relative);
  const dest = path.join(OUT, relative);
  if (!fs.existsSync(src) || !fs.statSync(src).isFile()) throw new Error('Required public source is missing: ' + relative);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}
function copyDirectory(relative, matcher) {
  const src = path.join(ROOT, relative);
  if (!fs.existsSync(src)) throw new Error('Required public directory is missing: ' + relative);
  function walk(current, prefix) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const rel = prefix + '/' + entry.name;
      if (BLOCKED_OUTPUT.test(rel)) continue;
      if (entry.isDirectory()) {
        walk(path.join(current, entry.name), rel);
      } else if (entry.isFile() && matcher.test(entry.name)) {
        copyFile(rel);
      }
    }
  }
  walk(src, relative);
}
function rewriteHtml(text) {
  text = text.replace(/\/trtt-original-logo\.jpeg/gi, BASE_PATH + 'trtt-voyage-logo.svg');
  text = text.replace(/\/blog\/index\.html/gi, BASE_PATH + 'blog/trtt-voyage-news-hub.html');
  text = text.replace(/(href=["'])\/blog\/(["'])/gi, '$1' + BASE_PATH + 'blog/trtt-voyage-news-hub.html$2');
  text = text.replace(/<script\b[^>]*src=["']\/trtt-auto-sync\.js["'][^>]*>\s*<\/script>/gi, '');
  text = text.replace(/https:\/\/cocvghuj-trtt-news-bot\.vercel\.app\/super-app/gi, BASE_URL + 'super-app.html');
  text = text.replace(/https:\/\/cocvghuj-trtt-news-bot\.vercel\.app\//gi, BASE_URL);
  text = text.replace(/https:\/\/cocvghuj\.github\.io\/Cocvghuj-trtt-news-bot\//gi, BASE_URL);
  text = text.replace(/\b(href|src|action|poster)=("|')\/(?!\/)/gi,
    (match, attr, quote, offset, source) => {
      const remainder = source.slice(offset + match.length);
      if (remainder.startsWith(repository + '/')) return match;
      return attr + '=' + quote + BASE_PATH;
    });
  if (!text.includes('trtt-owned-navigation.js')) {
    const navTag = '<script src="' + BASE_PATH + 'trtt-owned-navigation.js" defer></script>';
    const close = text.toLowerCase().lastIndexOf('</body>');
    text = close >= 0 ? text.slice(0, close) + navTag + '\n' + text.slice(close) : text + '\n' + navTag;
  }
  return text;
}
function rewriteCss(text) {
  return text.replace(/url\((\s*["']?)\/(?!\/)/gi, (_, prefix) => 'url(' + prefix + BASE_PATH);
}
function rewriteJs(text) {
  return text.replace(/(["'`])\/(?!\/)([^"'`\r\n]*)\1/g,
    (_, quote, rest) => quote + BASE_PATH + rest + quote);
}
function writePublicText(relative) {
  const file = path.join(OUT, relative);
  const ext = path.extname(file).toLowerCase();
  let text = fs.readFileSync(file, 'utf8');
  if (ext === '.html') text = rewriteHtml(text);
  else if (ext === '.css') text = rewriteCss(text);
  else if (ext === '.js') text = rewriteJs(text);
  else if (path.basename(file) === 'manifest.json') {
    const manifest = JSON.parse(text);
    manifest.start_url = BASE_PATH;
    manifest.scope = BASE_PATH;
    manifest.icons = (manifest.icons || []).map(icon => ({
      ...icon, src: icon.src && icon.src.startsWith('/') ? BASE_PATH + icon.src.slice(1) : icon.src
    }));
    text = JSON.stringify(manifest, null, 2) + '\n';
  }
  fs.writeFileSync(file, text, 'utf8');
}
function listFiles(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    const rel = path.posix.join(prefix, entry.name);
    return entry.isDirectory() ? listFiles(full, rel) : [rel];
  });
}
function validateLocalLinks(files) {
  const attr = /\b(?:href|src|action|poster)=["']([^"']+)["']/gi;
  const errors = [];
  for (const rel of files.filter(x => x.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(OUT, rel), 'utf8');
    let match;
    while ((match = attr.exec(html))) {
      const value = match[1];
      if (!value.startsWith(BASE_PATH)) continue;
      const clean = decodeURIComponent(value.slice(BASE_PATH.length).split(/[?#]/)[0]);
      let target = path.join(OUT, clean);
      if (value.endsWith('/') || !path.extname(clean)) target = path.join(target, 'index.html');
      if (!fs.existsSync(target)) errors.push(rel + ' -> ' + value);
    }
  }
  if (errors.length) throw new Error('Broken local links:\n' + errors.slice(0, 30).join('\n'));
}
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const file of ROOT_FILES) copyFile(file);
for (const [dir, matcher] of DIRECTORY_RULES) copyDirectory(dir, matcher);

for (const [dir, matcher] of DIRECTORY_RULES) copyDirectory(dir, matcher);

// Pre-render the public repository directory into HTML so it remains discoverable
// when JavaScript is unavailable or has not yet executed.
const spiderRegistry = JSON.parse(fs.readFileSync(path.join(OUT, 'public-spider-web.json'), 'utf8'));
if (spiderRegistry.visibility !== 'public_only' || !Array.isArray(spiderRegistry.nodes) || spiderRegistry.nodes.length === 0) {
  throw new Error('Cannot pre-render an invalid public Spider Web registry.');
}
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const staticCards = [...spiderRegistry.nodes]
  .sort((a, b) => (a.hub ? -1 : 0) - (b.hub ? -1 : 0) || String(a.name || a.id).localeCompare(String(b.name || b.id)))
  .map(node => {
    if (!node || typeof node.id !== 'string' || !node.id.startsWith(owner + '/') ||
        node.url !== 'https://github.com/' + node.id) {
      throw new Error('Cannot pre-render an invalid or non-public Spider Web node.');
    }
    const primary = node.id === owner + '/TRTT-LOOP-BOSS-CRM';
    const category = String(node.category || 'uncategorized').replaceAll('_', ' ');
    const tag = node.hub ? 'Operational hub' : primary ? 'Primary product focus' : category;
    const description = category + ' · ' +
      (node.classification === 'NOT_CLASSIFIED'
        ? 'Purpose not yet classified from README evidence'
        : 'README category recorded');
    return '<article class="repo' + (primary ? ' primary' : '') + '" data-repo-id="' + escapeHtml(node.id) + '">' +
      '<span class="tag">' + escapeHtml(tag) + '</span>' +
      '<h3>' + escapeHtml(node.name || node.id.split('/').pop()) + '</h3>' +
      '<p>' + escapeHtml(description) + '</p>' +
      '<a href="' + escapeHtml(node.url) + '" target="_blank" rel="noopener noreferrer">Open public repository ↗</a>' +
      '</article>';
  }).join('\\n');
const spiderPageFile = path.join(OUT, 'spider-web.html');
let spiderPageSource = fs.readFileSync(spiderPageFile, 'utf8');
const emptyGrid = '<div class="grid" id="repositories"></div>';
if (!spiderPageSource.includes(emptyGrid)) {
  throw new Error('Spider Web repository grid placeholder is missing or already rendered.');
}
spiderPageSource = spiderPageSource.replace(emptyGrid, '<div class="grid" id="repositories">\\n' + staticCards + '\\n</div>');
spiderPageSource = spiderPageSource.replace(
  'Loading public repository directory…',
  spiderRegistry.nodes.length + ' public repositories · Search and filter the directory.'
);
// Keep page metadata and no-JavaScript statistics synchronized with the public registry.
const repositoryCount = spiderRegistry.nodes.length;
const navigationLinkCount = spiderRegistry.edges.length;
spiderPageSource = spiderPageSource.replace(
  /<title>[^<]*<\/title>/i,
  '<title>TRTT Voyage Public Spider Web | ' + repositoryCount + ' Public Repositories</title>'
);
spiderPageSource = spiderPageSource.replace(
  /(<strong id="public-count">)[^<]*(<\/strong>)/,
  '$1' + repositoryCount + '$2'
);
spiderPageSource = spiderPageSource.replace(
  /(<strong id="edge-count">)[^<]*(<\/strong>)/,
  '$1' + navigationLinkCount + '$2'
);

// Publish a machine-readable CollectionPage and ItemList using only the public registry.
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'TRTT Voyage Public Spider Web',
  description: 'Public repository directory for TRTT Voyage projects, tools, technology and publishing.',
  url: BASE_URL + 'spider-web.html',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: spiderRegistry.nodes.length,
    itemListElement: spiderRegistry.nodes.map((node, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: String(node.name || node.id),
      url: node.url
    }))
  }
};
const jsonLd = JSON.stringify(structuredData)
  .replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e')
  .replace(/&/g, '\\u0026');
if (!spiderPageSource.includes('</head>')) throw new Error('Spider Web head element is missing for structured data.');
spiderPageSource = spiderPageSource.replace('</head>', '<script type="application/ld+json">' + jsonLd + '</script>\n</head>');
fs.writeFileSync(spiderPageFile, spiderPageSource, 'utf8');
const renderedCardCount = (spiderPageSource.match(/<article class="repo(?: primary)?" data-repo-id="/g) || []).length;
if (renderedCardCount !== spiderRegistry.nodes.length ||
    !spiderPageSource.includes('data-repo-id="' + owner + '/TRTT-LOOP-BOSS-CRM"')) {
  throw new Error('Static Spider Web HTML directory is incomplete or missing the primary product.');
}
const jsonLdMatch = spiderPageSource.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!jsonLdMatch) throw new Error('Spider Web JSON-LD structured data is missing.');
const parsedJsonLd = JSON.parse(jsonLdMatch[1]);
if (parsedJsonLd['@type'] !== 'CollectionPage' ||
    parsedJsonLd.url !== BASE_URL + 'spider-web.html' ||
    parsedJsonLd.mainEntity?.['@type'] !== 'ItemList' ||
    parsedJsonLd.mainEntity.numberOfItems !== spiderRegistry.nodes.length ||
    parsedJsonLd.mainEntity.itemListElement.length !== spiderRegistry.nodes.length ||
    parsedJsonLd.mainEntity.itemListElement.some((item, index) =>
      item['@type'] !== 'ListItem' || item.position !== index + 1 ||
      !spiderRegistry.nodes.some(node => node.url === item.url && String(node.name || node.id) === item.name))) {
  throw new Error('Spider Web JSON-LD does not accurately describe the public repository collection.');
}

for (const rel of listFiles(OUT)) {
  if (BLOCKED_OUTPUT.test(rel)) throw new Error('Blocked private path in output: ' + rel);
  if (!PUBLIC_EXT.has(path.extname(rel).toLowerCase())) throw new Error('Unexpected public file type: ' + rel);
  if (/\.(?:html|css|js|json|webmanifest)$/i.test(rel)) writePublicText(rel);
}
const htmlFiles = listFiles(OUT).filter(file => file.endsWith('.html')).sort();
const urls = [BASE_URL, ...htmlFiles.map(file => BASE_URL + file)];
const today = new Date().toISOString().slice(0, 10);
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(url => '  <url><loc>' + url.replace(/&/g, '&amp;') + '</loc><lastmod>' + today + '</lastmod></url>').join('\n') +
  '\n</urlset>\n';
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), xml, 'utf8');
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + BASE_URL + 'sitemap.xml\n', 'utf8');
const files = listFiles(OUT);
for (const required of ['index.html', 'manifest.json', 'sw.js', 'robots.txt', 'sitemap.xml', 'trtt-hub.css', 'trtt-owned-navigation.js', 'trtt-voyage-logo.svg']) {
  if (!files.includes(required)) throw new Error('Required output missing: ' + required);
}
const index = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
if (!index.includes('TRTT Voyage') || !index.includes('787950 LOCKED')) throw new Error('Brand or marker validation failed.');
if (files.some(file => BLOCKED_OUTPUT.test(file))) throw new Error('Private/admin path detected in public output.');
validateLocalLinks(files);

// Spider Web crawlability and public-registry integrity gate.
const spiderPagePath = path.join(OUT, 'spider-web.html');
const registryPath = path.join(OUT, 'public-spider-web.json');
const robotsPath = path.join(OUT, 'robots.txt');
const sitemapPath = path.join(OUT, 'sitemap.xml');
for (const required of ['spider-web.html', 'public-spider-web.json']) {
  if (!files.includes(required)) throw new Error('Spider Web SEO asset missing from Pages output: ' + required);
}
const spiderHtml = fs.readFileSync(spiderPagePath, 'utf8');
const canonical = BASE_URL + 'spider-web.html';
if (!spiderHtml.includes('<meta name="robots" content="index,follow">')) {
  throw new Error('Spider Web page must be explicitly indexable.');
}
if (!spiderHtml.includes('<link rel="canonical" href="' + canonical + '">')) {
  throw new Error('Spider Web canonical URL does not match the GitHub Pages base URL.');
}
if (!/<title>[^<]{12,}<\/title>/i.test(spiderHtml) ||
    !/<meta name="description" content="[^"]{40,}">/i.test(spiderHtml)) {
  throw new Error('Spider Web title or meta description is missing or too short.');
}
if (!spiderHtml.includes("fetch('public-spider-web.json'") ||
    !spiderHtml.includes('aria-label="Search public repositories"') ||
    !spiderHtml.includes('aria-label="Filter by project category"')) {
  throw new Error('Spider Web registry fetch or accessible search controls are missing.');
}
const publicGraph = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
if (publicGraph.visibility !== 'public_only' ||
    !Array.isArray(publicGraph.nodes) || !Array.isArray(publicGraph.edges) ||
    publicGraph.nodes.length === 0) {
  throw new Error('Spider Web registry public-only contract is invalid.');
}
const nodeIds = new Set();
for (const node of publicGraph.nodes) {
  if (!node || typeof node.id !== 'string' || nodeIds.has(node.id) ||
      node.url !== 'https://github.com/' + node.id ||
      !node.id.startsWith(owner + '/')) {
    throw new Error('Spider Web registry contains an invalid, duplicate, or non-owner node.');
  }
  nodeIds.add(node.id);
}
if (!nodeIds.has(owner + '/TRTT-LOOP-BOSS-CRM')) {
  throw new Error('Primary TRTT LOOP BOSS CRM product node is missing from the public registry.');
}
for (const edge of publicGraph.edges) {
  if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target) || edge.dependency !== false) {
    throw new Error('Spider Web edge is unresolved or incorrectly presented as a technical dependency.');
  }
}
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const expectedSitemapUrls = new Set([BASE_URL, ...htmlFiles.map(file => BASE_URL + file)]);
if (sitemapUrls.length !== expectedSitemapUrls.size ||
    sitemapUrls.some(url => !expectedSitemapUrls.has(url)) ||
    !expectedSitemapUrls.has(canonical)) {
  throw new Error('Generated sitemap is incomplete, duplicated, or missing spider-web.html.');
}
if (sitemapXml.includes('cocvghuj-trtt-news-bot.vercel.app') ||
    sitemapXml.includes('trttvoyage.com')) {
  throw new Error('Generated GitHub Pages sitemap contains an unverified alternate host.');
}
const robotsText = fs.readFileSync(robotsPath, 'utf8');
if (!robotsText.includes('User-agent: *\nAllow: /\nSitemap: ' + BASE_URL + 'sitemap.xml\n') ||
    robotsText.includes('cocvghuj-trtt-news-bot.vercel.app')) {
  throw new Error('Generated robots.txt sitemap declaration is missing or points to a legacy host.');
}
console.log('PASS: Spider Web page is indexable, canonicalized, searchable, and included in sitemap.xml.');
console.log('PASS: Public Spider Web registry has unique public nodes, resolved navigation-only edges, and TRTT LOOP BOSS CRM focus.');
const missingNetworkNav = htmlFiles.filter(file => !fs.readFileSync(path.join(OUT, file), 'utf8').includes(BASE_PATH + 'trtt-owned-navigation.js'));
if (missingNetworkNav.length) throw new Error('Owned-network navigation missing from ' + missingNetworkNav.length + ' public HTML page(s).');
console.log('Owned-network navigation injected into ' + htmlFiles.length + ' public HTML page(s).');
console.log('PASS: GitHub Pages static artifact built.');
console.log('Base URL: ' + BASE_URL);
console.log('Files: ' + files.length);
console.log('Private/admin/vault/diary files: excluded by explicit allowlist.');
console.log('Local HTML links: validated.');
