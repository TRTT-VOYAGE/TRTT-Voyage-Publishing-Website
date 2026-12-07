const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const contributing = fs.readFileSync(path.join(root, 'CONTRIBUTING.md'), 'utf8');

test('package metadata uses the canonical TRTT Voyage project name', () => {
  assert.equal(pkg.name, 'trttvoyage-publishing');
});

test('contributor guide points to the verified TRTT-VOYAGE owner and repository', () => {
  assert.match(contributing, /https:\/\/github\.com\/TRTT-VOYAGE/);
  assert.match(contributing, /TRTT-Voyage-Publishing-Website/);
  assert.doesNotMatch(contributing, /github\.com\/Cocvghuj/i);
});

test('contributor guide does not publish private contact details', () => {
  assert.doesNotMatch(contributing, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
});
