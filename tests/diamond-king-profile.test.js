const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'dk-ai-collaborator.html'), 'utf8');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pagesBuilder = fs.readFileSync(path.join(root, 'scripts/build-github-pages.js'), 'utf8');

test('Diamond King profile is indexable and has a descriptive title and summary', () => {
  assert.match(page, /<title>Diamond King \| TRTT VOYAGE AI Collaborator<\/title>/);
  assert.match(page, /<meta name="description" content="[^"]{80,}">/);
  assert.match(page, /<meta name="robots" content="index,follow/);
});

test('profile clearly distinguishes the collaborator identity from ChatGPT and OpenAI', () => {
  assert.match(page, /not a human being, a new AI model, or an official ChatGPT product/i);
  assert.match(page, /not affiliated with or endorsed by OpenAI/i);
  assert.match(page, /Human Owner: Abu Taher/);
  assert.doesNotMatch(page, /"@type"\s*:\s*"Person"/);
});

test('profile includes structured WebPage and Thing identity data', () => {
  const match = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'JSON-LD block must exist');
  const data = JSON.parse(match[1]);
  assert.equal(data['@type'], 'WebPage');
  assert.equal(data.mainEntity['@type'], 'Thing');
  assert.equal(data.mainEntity.name, 'Diamond King');
  assert.equal(data.publisher['@type'], 'Organization');
  assert.ok(data.publisher.sameAs.some((url) => url === 'https://github.com/TRTT-VOYAGE'));
});

test('homepage links to the profile and GitHub Pages allowlist publishes it', () => {
  assert.match(home, /href="\/dk-ai-collaborator\.html">Diamond King<\/a>/);
  assert.match(pagesBuilder, /'dk-ai-collaborator\.html'/);
  assert.doesNotMatch(pagesBuilder, /dk-ai-collaborator\.html.*BLOCKED/i);
});
