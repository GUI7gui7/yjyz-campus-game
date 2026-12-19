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
  const hints = html.match(/<div id="controls">([\s\S]*?)<\/div>/)?.[1] || '';
  for (const key of ['WASD', 'V', 'Tab']) {
    assert.ok(hints.includes('<kbd>' + key + '</kbd>'), name + ': missing grouped hint for ' + key);
  }
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, name === 'site' ? 2 : 3, `${name}: unexpected inline scripts`);
  for (const [index, match] of scripts.entries()) {
    new Script(match[1], { filename: `${name}-script-${index + 1}.js` });
  }
  assert.doesNotMatch(html, /\/\*(LIB|GAME)\*\/|__CAMPUS_SONG__/);
}

const music = bytes('game-source/assets/breeze.mp3');
for (const name of ['classmates.webp','boys.webp','girls.webp','brother.png','extras.webp','guozhu.webp']) {
  const source = bytes('game-source/assets/' + name);
  const ext = path.extname(name).slice(1);
  if (ext === 'png') {
    assert.equal(source.toString('ascii', 1, 4), 'PNG');
    assert.equal(source.readUInt32BE(20), 221);
  } else assert.equal(source.toString('ascii', 8, 12), 'WEBP');
  assert.deepEqual(bytes('dist/' + name), source);
  assert.ok(read('dist/campus.js').includes(versioned(name, source)));
  assert.ok(offline.includes('data:image/' + ext + ';base64,' + source.toString('base64')));
}
assert.doesNotMatch(read('dist/campus.js'), /__PORTRAIT_\d+__/);
assert.deepEqual(bytes('dist/breeze.mp3'), music);
assert.ok(offline.includes('data:audio/mpeg;base64,' + music.toString('base64')));
assert.ok(offline.includes('drawCampus(cam)'));
assert.doesNotMatch(offline, /<script [^>]*src=/);
assert.ok(Buffer.byteLength(site) < 96 * 1024, 'Keep the initial page small');
for(const page of [site,offline]){
  assert.ok(page.includes('<div id="loading"><b>做好眼前的事</b></div>'));
  assert.ok(page.includes('id="flyBtn"')&&page.includes('id="weekBtn"'));
}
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
for(const source of [read('dist/campus.js'),offline]){
  assert.ok(source.includes('<h3>做好眼前的事</h3><footer>规7.</footer>'));
}
assert.doesNotMatch(site, /breeze\.mp3|data:audio\/mpeg/);
assert.ok(site.includes("serviceWorker.register('./campus-offline.js'"));
// The offline copy carries the same shell, but it must never register the
// offline worker: the guard keeps it away from the file protocol.
assert.ok(offline.includes("location.protocol!=='file:'"));
assert.ok(offline.includes("serviceWorker.register('./campus-offline.js'"));
assert.equal(read('dist/favicon.svg'), read('game-source/assets/favicon.svg'));

// The title screen and the retry path must live in the page shell, not in the
// game bundle. If they were bundled, a failed download would leave the player
// with a bare loading message and no way forward.
const shell = read('game-source/web/start-screen.js');
const startup = read('game-source/web/startup.js');
for (const [name, html] of [['site', site], ['standalone', offline]]) {
  assert.ok(html.includes("'startScreen'"), name + ': missing the title screen');
  assert.ok(html.includes('做好眼前的事'), name + ': missing the author motto');
  assert.ok(html.includes('window.campusReady'), name + ': missing the ready signal');
  assert.ok(html.includes('window.campusFailed'), name + ': missing the failure signal');
}
assert.ok(!read('dist/campus.js').includes("'startScreen'"), 'The title screen must stay outside the bundle');
assert.ok(!read('dist/campus.js').includes('id="startScreen"'));
// The bundle has to report in, otherwise the title screen waits forever.
assert.ok(read('dist/campus.js').includes('window.campusReady'));
assert.ok(read('dist/campus.js').includes('window.campusFailed'));
// A retry that only reloads can replay the same broken cache.
assert.ok(startup.includes('caches.delete'), 'The retry must clear the site cache');
assert.ok(startup.includes('unregister'), 'The retry must unregister the offline worker');
assert.ok(shell.includes('ss-motto'), 'The title screen needs the motto style');
// A version mismatch makes the browser refuse the file silently, so the
// shell has to notice that the bundle never reported in and repair it.
assert.ok(startup.includes('yj-game-repair'), 'The shell must repair a mismatched version pair');
assert.ok(startup.includes("attempts>=2"), 'The repair must not loop forever');
// The boot sequence must be guarded so a thrown init cannot strand the page.
assert.ok(read('dist/campus.js').includes('function bootCampus()'));
assert.ok(read('dist/campus.js').includes("window.campusFailed('校园启动失败，请重新加载。')"));
// The postcard classmates have to ship with the game, not only in the source.
const bundle = read('dist/campus.js');
assert.ok(bundle.includes('const campusFriends'), 'The campus classmates module must be bundled');
assert.ok(bundle.includes('stationWalker'), 'The standing classmates must be in the bundle');
for (const name of ['林溪', '周遥', '许棠', '陆扬'])
  assert.ok(bundle.includes("'" + name + "'"), name + ' must ship with the game');
const worker = read('dist/campus-offline.js');
const photo = bytes('dist/brother.png');
expected[versioned('brother.png',photo)] = integrity(photo);
assert.ok(!worker.includes('__REV__'));
assert.deepEqual(JSON.parse(worker.match(/const manifest=(.*);/)[1]), expected);
new Script(worker, { filename: 'campus-offline.js' });
console.log('PASS website, standalone HTML and offline worker');
