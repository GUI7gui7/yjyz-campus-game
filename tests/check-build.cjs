// Check the assembled scripts, including the browser-only half omitted by walkcheck.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const bytes = name => fs.readFileSync(path.join(root, name));
const read = name => bytes(name).toString('utf8');
const digest = (data, format) => createHash('sha256').update(data).digest(format);
const integrity = data => 'sha256-' + digest(data, 'base64');
const versioned = (name, data) => './' + name + '?v=' + digest(data, 'hex').slice(0, 16);
const site = read('dist/index.html');
const offline = read('outputs/阳江一中·校园日记.html');

for (const [name, html] of [['site', site], ['standalone', offline]]) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, name === 'site' ? 1 : 2, `${name}: unexpected inline scripts`);
  for (const [index, match] of scripts.entries()) {
    new Script(match[1], { filename: `${name}-script-${index + 1}.js` });
  }
  assert.doesNotMatch(html, /\/\*(LIB|GAME)\*\/|__CAMPUS_SONG__/);
}

const music = bytes('game-source/assets/breeze.mp3');
assert.deepEqual(bytes('dist/breeze.mp3'), music);
assert.ok(offline.includes('data:audio/mpeg;base64,' + music.toString('base64')));
assert.ok(offline.includes('drawCampus(cam)'));
assert.doesNotMatch(offline, /<script [^>]*src=/);
assert.ok(Buffer.byteLength(site) < 96 * 1024, 'Keep the initial page small');
const loaderIndex = site.indexOf("getElementById('loading')");
assert.ok(loaderIndex >= 0 && loaderIndex < site.indexOf('<script defer'));
const tags = [...site.matchAll(/<script defer src="([^"]+)" integrity="([^"]+)"><\/script>/g)];
assert.equal(tags.length, 2);
const expected = {'./': integrity(site), './favicon.svg': integrity(read('dist/favicon.svg'))};
for (const [i, name] of ['three.js', 'campus.js'].entries()) {
  const source = read('dist/' + name);
  new Script(source, { filename: name });
  assert.doesNotMatch(source, /__CAMPUS_SONG__|data:audio\/mpeg;base64,/);
  assert.equal(tags[i][1], versioned(name, source));
  assert.equal(tags[i][2], integrity(source));
  expected[tags[i][1]] = tags[i][2];
}
assert.ok(read('dist/campus.js').includes(versioned('breeze.mp3', music)));
assert.ok(read('dist/campus.js').includes('drawCampus(cam)'));
assert.doesNotMatch(site, /breeze\.mp3|data:audio\/mpeg/);
assert.ok(site.includes("serviceWorker.register('./campus-offline.js'"));
assert.ok(!offline.includes('serviceWorker.register('));
assert.equal(read('dist/favicon.svg'), read('game-source/assets/favicon.svg'));
const worker = read('dist/campus-offline.js');
assert.ok(!worker.includes('__REV__'));
assert.deepEqual(JSON.parse(worker.match(/const manifest=(.*);/)[1]), expected);
new Script(worker, { filename: 'campus-offline.js' });
console.log('PASS website, standalone HTML and offline worker');
