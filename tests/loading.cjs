// The player must never be stranded on the loading screen. The title screen
// and the retry path have to live in the page shell, outside the game
// bundle, so that a failed download still leaves the player a way forward.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

const site = read('dist/index.html');
const offline = read('outputs/阳江一中·校园日记.html');
const bundle = read('dist/campus.js');
const startup = read('game-source/web/startup.js');
const shell = read('game-source/web/start-screen.js');

// Both scripts have to parse on their own.
for (const [name, source] of [['startup', startup], ['start-screen', shell]]) {
  new Script(source, { filename: name });
}

// The title screen is built by the shell, so it exists before the bundle
// ever runs.
assert.ok(shell.includes("document.getElementById") || shell.includes("createElement('div')"));
assert.ok(shell.includes("'startScreen'"));
assert.ok(shell.includes('ss-motto'));
assert.ok(shell.includes('做好眼前的事'));

// The bundle must not carry its own copy of the title screen.
assert.ok(!bundle.includes("'startScreen'"), 'the title screen must stay out of the bundle');

// The bundle reports in, and the shell listens.
assert.ok(bundle.includes('window.campusReady'));
assert.ok(bundle.includes('window.campusFailed'));
assert.ok(shell.includes('window.campusReady'));
assert.ok(shell.includes('window.campusFailed'));
assert.ok(shell.includes('campus-loaded'));
assert.ok(shell.includes('campus-problem'));

// A failure must leave a retry button on the title screen, not just a
// disabled control.
assert.ok(shell.includes('ss-retry'));
assert.ok(shell.includes('location.reload()'));

// A version mismatch makes the browser refuse the file without an error, so
// the shell has to notice the silence and repair it. The repair must be
// bounded, or a broken network becomes a reload loop.
assert.ok(startup.includes('yj-game-repair'));
assert.ok(startup.includes('attempts>=2'));
assert.ok(startup.includes('caches.delete'));
assert.ok(startup.includes('unregister'));

// The boot sequence has to be guarded so a thrown init cannot strand the page.
assert.ok(bundle.includes('function bootCampus()'));
assert.ok(bundle.includes('try{'));
assert.ok(bundle.includes('window.campusFailed'));

// Both builds carry the shell.
for (const [name, html] of [['site', site], ['standalone', offline]]) {
  assert.ok(html.includes('做好眼前的事'), name + ': missing the author motto');
  assert.ok(html.includes("'startScreen'"), name + ': missing the title screen');
  assert.ok(html.includes('window.campusReady'), name + ': missing the ready signal');
}

console.log('PASS loading screen, retry path and version repair');
