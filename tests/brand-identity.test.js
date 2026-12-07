const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const contributor = fs.readFileSync(path.join(root, 'CONTRIBUTING.md'), 'utf8');
const compliance = fs.readFileSync(path.join(root, 'COMPLIANCE.md'), 'utf8');
const bloggerGuide = fs.readFileSync(path.join(root, 'pages/BLOGGER_PAGES_SETUP_GUIDE.md'), 'utf8');
const deploymentGuide = fs.readFileSync(path.join(root, 'ANSWER-ENGINE-DEPLOYMENT.md'), 'utf8');
const hubGuide = fs.readFileSync(path.join(root, 'docs/TRTT-CENTRAL-HUB-ARCHITECTURE.md'), 'utf8');
const copilotPrompt = fs.readFileSync(path.join(root, 'COPILOT_ONE_SHOT_PROMPT.md'), 'utf8');
const appPage = fs.readFileSync(path.join(root, 'next-app/app/page.tsx'), 'utf8');
const autoSync = fs.readFileSync(path.join(root, 'trtt-auto-sync.js'), 'utf8');
const runtimePaths = [
  'trtt-app.js',
  'trtt-loader.js',
  'public/trtt-loader.js',
  'trtt-app.css',
  'trtt-control/trtt-loader.js',
  'trtt-control/trtt-app.js',
  'trtt-all-in-one.js',
  'public/trtt-all-in-one.js',
  'trtt-voyage-menu.js',
  'scripts/draft_news.py',
  'scripts/validate-answer-engine.js',
  'api/command-center/github-repo.js',
  'scripts/build-github-pages.js',
  'about.html',
  'contact.html',
  'latest_travel_news.html',
  'blogger-vault-embed.html',
  'next-app/public/trtt-blog-menu.js',
  'next-app/public/blog-control.json',
  'flightscoutpro-control.json',
  'flightscoutpro-menu.js',
  'trtt-future-blog.js',
  'trtt-enhancements.js',
  'trtt-final-menu-valid.js',
  'engine/trtt_auto_builder.py',
  'trtt_787950_master.py'
];
const runtime = runtimePaths.map(file => [file, fs.readFileSync(path.join(root, file), 'utf8')]);

test('package metadata uses the canonical TRTT Voyage project name', () => {
  assert.equal(pkg.name, 'trttvoyage-publishing');
});

test('public contributor and compliance documents use the canonical GitHub owner', () => {
  for (const content of [contributor, compliance, bloggerGuide]) {
    assert.match(content, /https:\/\/github\.com\/TRTT-VOYAGE/);
    assert.doesNotMatch(content, /github\.com\/Cocvghuj/i);
  }
});

test('Answer Engine deployment docs use the canonical repository identity', () => {
  assert.match(deploymentGuide, /TRTT-VOYAGE\/TRTT-Voyage-Publishing-Website/);
  assert.doesNotMatch(deploymentGuide, /Cocvghuj\/Cocvghuj-trtt-news-bot/i);
});

test('active GitHub repository references use the canonical owner and repository', () => {
  for (const content of [hubGuide, copilotPrompt, appPage, autoSync]) {
    assert.ok(content.includes('TRTT-VOYAGE/TRTT-Voyage-Publishing-Website') || content.includes('github.com/TRTT-VOYAGE'));
    assert.doesNotMatch(content, /github\.com\/Cocvghuj/i);
  }
});

test('active runtime endpoints use the assigned canonical Vercel alias', () => {
  for (const [file, content] of runtime) {
    assert.doesNotMatch(content, /cocvghuj-trtt-news-bot\.vercel\.app/i, file);
  }
  assert.match(runtime.find(([file]) => file === 'trtt-voyage-menu.js')[1], /trttvoyage\.vercel\.app/);
  assert.match(runtime.find(([file]) => file === 'scripts/validate-answer-engine.js')[1], /trttvoyage\.vercel\.app/);
});

test('CDN and raw GitHub loaders use the current repository path with their pinned refs intact', () => {
  for (const file of ['trtt-app.js', 'trtt-loader.js', 'public/trtt-loader.js', 'trtt-app.css', 'trtt-control/trtt-loader.js', 'trtt-control/trtt-app.js']) {
    const content = fs.readFileSync(path.join(root, file), 'utf8');
    assert.match(content, /TRTT-VOYAGE\/TRTT-Voyage-Publishing-Website/, file);
    assert.doesNotMatch(content, /Cocvghuj\/Cocvghuj-trtt-news-bot/i, file);
  }
});

test('unverified legacy Pages destinations are not exposed by active auto-sync', () => {
  assert.doesNotMatch(autoSync, /cocvghuj\.github\.io/i);
  assert.match(autoSync, /ROKSANA_FINAL: null/);
  assert.match(autoSync, /Boutique catalogue link pending verification/);
  const pagesBuilder = fs.readFileSync(path.join(root, 'scripts/build-github-pages.js'), 'utf8');
  assert.ok(pagesBuilder.includes('cocvghuj\\.github\\.io'), 'The Pages builder must retain a compatibility rewrite while the destination is unverified.');
  assert.match(pagesBuilder, /TRTT-VOYAGE\/TRTT-Voyage-Publishing-Website/);
});

test('publishing prompt uses the public TRTT Voyage website, not the retired profile', () => {
  const prompt = fs.readFileSync(path.join(root, 'bot.js'), 'utf8');
  assert.ok(prompt.includes('https://www.trttvoyage.com/'));
  assert.doesNotMatch(prompt, /Cocvghuj/i);
});

test('public contributor guide does not publish private contact details', () => {
  assert.doesNotMatch(contributor, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
});
