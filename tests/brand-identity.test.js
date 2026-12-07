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

test('publishing prompt uses the public TRTT Voyage website, not the retired profile', () => {
  const prompt = fs.readFileSync(path.join(root, 'bot.js'), 'utf8');
  assert.ok(prompt.includes('https://www.trttvoyage.com/'));
  assert.doesNotMatch(prompt, /Cocvghuj/i);
});

test('public contributor guide does not publish private contact details', () => {
  assert.doesNotMatch(contributor, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
});
