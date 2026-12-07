'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const api = read('api/answer.js');
const browser = read('trtt-all-in-one.js');
const publicBrowser = read('public/trtt-all-in-one.js');
// The root-level legacy and final vault files are separate implementations.
const legacyVault = read('roksana-vault.js');
const vault = read('roksana-vault-final.js');
const build = read('build.js');
const vercel = JSON.parse(read('vercel.json'));

assert.equal(browser, publicBrowser, 'Root and public Answer Engine scripts must be byte-identical.');
assert.ok(vault.includes('rv-ai-question') && vault.includes('rv-ai-ask'), 'The published Vault must include the dual-AI question interface.');
const answerFetch = vault.match(/fetch\(\s*(['"])(https:\/\/[^'"]+)\1/);
assert.ok(answerFetch, 'The Vault must call the production Answer Engine API.');
const expectedAnswerEndpoint = new URL('https://trttvoyage.vercel.app/api/answer');
const actualAnswerEndpoint = new URL(answerFetch[2]);
assert.equal(actualAnswerEndpoint.href, expectedAnswerEndpoint.href, 'The Vault must use the exact approved Answer Engine endpoint.');
assert.ok(vault.includes('trttnews24bd.blogspot.com') && vault.includes('trttnews24bd.com') && vault.includes('www.trttnews24bd.com'), 'Strict three-domain lock is missing.');
assert.ok(vault.includes("name:'Signature',g:'#ff2e63',k:'#FFC300',p:'#AF7AC5'"), 'Signature colors must remain exact.');
assert.ok(!/AIza[0-9A-Za-z_-]{20,}|sk-or-v1-[0-9a-f]{20,}/.test(vault + legacyVault), 'A provider secret appears in a Vault source file.');
assert.ok(api.includes('process.env.GEMINI_API_KEY'), 'Gemini key must be server-side.');
assert.ok(api.includes('process.env.OPENROUTER_API_KEY'), 'OpenRouter key must be server-side.');
assert.ok(!/AIza[0-9A-Za-z_-]{20,}|sk-or-v1-[0-9a-f]{20,}/.test(api + browser), 'A provider secret appears hard-coded.');
assert.ok(api.includes('max_tool_calls: 3'), 'OpenRouter web-search tool-call limit is missing.');
assert.ok(api.includes('max_results: 5') && api.includes('max_uses: 3'), 'OpenRouter web-search result and use limits are missing.');
assert.ok(!api.includes('temperature: 0.2') && !api.includes('max_tokens: 900'), 'Provider request includes unsupported legacy generation parameters.');
assert.ok(browser.includes('trtt-blog-menu.js'), 'Legacy loader must load the canonical navigation script.');
const requiredAnswerApiUrl = 'https://trttvoyage.vercel.app/api/answer';
const vaultUrls = [...vault.matchAll(/https:\/\/[^\s"'`<>]+/g)].map((m) => m[0]);
assert.ok(vaultUrls.includes(requiredAnswerApiUrl), 'Final Vault browser client must call the Answer Engine API.');
assert.ok(build.includes("'api'"), 'Static build must exclude server-only API source.');
assert.ok(build.includes("'scripts'"), 'Static build must exclude private validation and automation scripts.');
assert.equal(vercel.framework, 'vite', 'Vercel framework must remain Vite.');
assert.equal(vercel.buildCommand, 'npm run build', 'Vercel must use the reviewed build command.');
assert.ok(build.includes("const dist = path.join(root, 'dist')"), 'The reviewed build script must emit the dist directory.');
assert.equal(vercel.functions?.['api/answer.js']?.maxDuration, 30, 'Answer API maxDuration must remain 30 seconds.');

const allowedOrigins = [
  'https://trttnews24bd.blogspot.com',
  'https://trttnews24bd.com',
  'https://www.trttnews24bd.com'
];
for (const origin of allowedOrigins) assert.ok(api.includes(origin), 'Missing allowed origin: ' + origin);
const configuredOrigins = [...api.matchAll(/"https:\/\/(?:www\.)?trttnews24bd(?:\.blogspot)?\.com"/g)].map((m) => m[0]);
assert.equal(configuredOrigins.length, 3, 'The API must retain exactly the approved three-origin allowlist.');

for (const [file, source] of [['api/answer.js', api], ['trtt-all-in-one.js', browser], ['roksana-vault.js', legacyVault], ['roksana-vault-final.js', vault]]) {
  new vm.Script(source, { filename: file });
}

console.log('PASS: Answer Engine source, Vault guards, dual-AI UI, syntax, strict origins, secrets and Vercel config checks.');
