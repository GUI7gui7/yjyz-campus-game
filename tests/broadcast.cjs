// Play the real school broadcast chapter without a renderer or browser storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../game-source/src/life/broadcast.js'), 'utf8');

function start(stamps = [false, false, false, false]) {
  let saved = JSON.stringify({social: 12});
  function reload() {
    const progress = JSON.parse(saved);
    const moments = [];
    const game = {
      progress, day: 0, daynames: ['Mon', 'Tue'], time: 410, fmt: String,
      character: {name: 'Test'}, yearProfile: () => ({}), formName: () => '1A',
      save() { saved = JSON.stringify(progress) },
      schoolFair: {stamps: () => stamps}, heartStory: {onMoment: k => moments.push(k)},
      journal() {}, modal() {}, novel: {show() {}}, characterBadge: () => '', esc: String,
      btn: (_, fn) => fn, $: () => null, initSound() {}, tone() {},
      performance: {now: () => 5000}
    };
    const story = vm.runInNewContext(source + '\nchapterPath', game);
    return {story, progress, moments, reload};
  }
  return reload();
}

function checkEnding(session, choice) {
  const {story, progress} = session;
  assert.equal(story.info().i, 6);
  assert.equal(story.info().count, 6);
  story.finale();
  story.sign('invalid');
  assert.equal(story.finished(), false);
  const before = progress.social;
  story.sign(choice);
  assert.equal(story.finished(), true);
  const alternate = choice === 'laugh' ? 'name' : 'laugh';
  story.sign(alternate);
  assert.equal(progress.social, before + 5);
  const next = session.reload();
  assert.equal(next.story.finished(), true);
  next.story.finale();
  next.story.play();
  next.story.sign(alternate);
  assert.equal(next.progress.broadcast.outro, choice);
  assert.equal(next.progress.social, before + 5, 'Only one reward per saved chapter');
}

for (const route of ['sport', 'ducks']) {
  const first = start();
  const story = first.story;
  story.intro();
  story.accept('invalid');
  story.note('lesson');
  story.note('lights');
  story.sign('name');
  assert.equal(story.info().count, 0);
  assert.equal(first.progress.social, 12);
  story.accept(route);
  story.accept(route === 'sport' ? 'ducks' : 'sport');
  assert.equal(first.progress.broadcast.route, route);
  assert.equal(story.info().i, 1);
  story.note('lesson');
  story.note('lesson');
  assert.equal(story.info().i, 2);
  if (route === 'sport') {
    // The invitation completes before the generic meal notification in result().
    story.friendMeal();
    assert.equal(first.progress.broadcast.takes.meal.value,'meal');
  }
  story.note('meal');
  const next = first.reload();
  const takes = next.progress.broadcast.takes;
  assert.equal(takes.meal.value, route === 'sport' ? 'meal' : 'solo');
  assert.equal(next.story.info().i, 3);
  next.story.note(route);
  assert.equal(takes.sound.value, route);
  assert.equal(next.story.info().i, 4);
  next.story.note(route === 'sport' ? 'sale' : 'photo');
  assert.equal(next.story.info().i, 5);
  next.story.note('lights');
  assert.deepEqual(next.moments, ['festival']);
  checkEnding(next, route === 'sport' ? 'laugh' : 'name');
}

// A legacy player may have already bought every item or taken every photo.
for (const cover of ['sale', 'photo']) {
  const {story, progress} = start([true, true, cover === 'sale', cover === 'photo']);
  story.accept('ducks');
  assert.equal(progress.broadcast.takes.cover.value, cover);
  assert.equal(story.info().i, 1, 'A cover must not skip classroom work');
  story.note('lesson');
  story.note('meal');
  story.note('sport');
  assert.equal(story.info().i, 5, 'The stage is reachable without another purchase');
  story.note('lights');
  assert.equal(story.info().i, 6);
}

const early = start();
early.story.accept('sport');
early.story.note('lights');
early.story.note('photo');
early.story.note('ducks');
early.story.note('meal');
early.story.sign('laugh');
assert.equal(early.story.info().i, 1);
assert.equal(early.progress.social, 12);
const resumed = early.reload();
resumed.story.note('lesson');
assert.equal(resumed.story.info().i, 5);
assert.equal(resumed.progress.broadcast.takes.sound.value, 'ducks');
resumed.story.note('lights');
checkEnding(resumed, 'name');
console.log('PASS broadcast routes, meal choices, legacy badges, early events, reload and ending rewards');
