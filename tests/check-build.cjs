// Check the assembled scripts, including the browser-only half omitted by walkcheck.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const site = read('dist/index.html');
const offline = read('outputs/阳江一中·校园日记.html');

for (const [name, html] of [['site', site], ['standalone', offline]]) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length >= 2, `${name}: missing game or library`);
  for (const [index, match] of scripts.entries()) {
    new Script(match[1], { filename: `${name}-script-${index + 1}.js` });
  }
  assert.doesNotMatch(html, /\/\*(LIB|GAME)\*\/|__CAMPUS_SONG__/);
  assert.ok(html.includes('data:audio/mpeg;base64,'));
  assert.ok(html.includes('drawCampus(cam)'));
}

assert.ok(site.includes("serviceWorker.register('./campus-offline.js'"));
assert.ok(!offline.includes('serviceWorker.register('));
assert.equal(read('dist/favicon.svg'), read('game-source/assets/favicon.svg'));
const worker = read('dist/campus-offline.js');
assert.ok(!worker.includes('__REV__'));
new Script(worker, { filename: 'campus-offline.js' });
console.log('PASS website, standalone HTML and offline worker');
