// The postcard classmates must live in the campus, not in a menu.
// These checks guard the whole loop: a body on the map, a spot the walking
// guide can reach, the E key, the marker over her head and the route to her.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname, '../game-source/src/', file), 'utf8');

const mods = require('../game-source/modules.json');
const friends = read('life/campus-friends.js');
const bonds = read('life/bonds.js');
const people = read('world/people.js');
const sim = read('core/sim.js');
const hud = read('ui/hud.js');
const fx = read('ui/quest-fx.js');

// --- the module is wired in -------------------------------------------------
assert.ok(mods.client.includes('life/campus-friends.js'), 'the campus friends module must be registered');
assert.ok(mods.client.indexOf('life/bonds.js') < mods.client.indexOf('life/campus-friends.js'),
  'the diary has to exist before the campus reads it');
assert.ok(mods.client.indexOf('life/campus-friends.js') < mods.client.indexOf('core/main.js'),
  'the campus friends module must load before the game starts');

// --- the four classmates ----------------------------------------------------
const roster = ['林溪', '周遥', '许棠', '陆扬'];
for (const name of roster) {
  assert.ok(friends.includes("name:'" + name + "'"), name + ' must be on campus');
  assert.ok(sim.includes("stationWalker(30" + roster.indexOf(name) + ",'" + name + "'"),
    name + ' must have a body on the map');
  assert.ok(people.includes("'" + name + "':{seed:"), name + ' must have a stable face');
}

// They wait in the campus, not in the classroom: the room cast stays the same.
const roomCast = people.slice(people.indexOf('const friendLooks={'), people.indexOf('const postcardLooks={'));
for (const name of roster) assert.ok(!roomCast.includes("'" + name + "'"), name + ' must not take a desk');
assert.ok(people.includes('const postcardLooks={'), 'the campus cast needs its own look table');
assert.ok(people.includes('lookOf=name=>friendLooks[name]||postcardLooks[name]'));
// The fixed-id cast is for road conversations only and must not grow.
const nicknames = sim.slice(sim.indexOf('const campusNicknames='), sim.indexOf('const studentName='));
assert.equal((nicknames.match(/:/g) || []).length, 5, 'the road cast keeps its five fixed names');

// --- the body, the spot and the route ---------------------------------------
assert.ok(sim.includes('function stationWalker('), 'station walkers must exist');
assert.ok(sim.includes('if(w.station){'), 'the crowd loop must handle a standing classmate');
assert.ok(sim.includes('w.cx=w.station.x;w.cz=w.station.z;w.keep=true;crowdShown.push(w)'),
  'a standing classmate must always be drawn');
assert.ok(sim.includes('if(nearestPost)nearPerson=nearestPost;'),
  'a waiting classmate must outrank a passer-by for the E key');
assert.ok(sim.includes('giveWay(f.x,f.z,.92)'), 'the crowd must walk around the story classmates');

// Every post has to sit inside a spot the walking guide already calls reached,
// so the guide can always walk the player to the classmate.
const reached = vm.runInNewContext(`(()=>{
  const spots=[{id:'swan',x:40.7,z:-72.8},{id:'chunhui',x:48,z:-83},{id:'westSouth',x:-100,z:14},{id:'office',x:0,z:-46}];
  const byId=Object.fromEntries(spots.map(s=>[s.id,s]));
  function atOutdoorGoal(b){
    const {x,z}=atOutdoorGoal.p;
    if(!b)return false;
    if(b.id==='swan')return Math.hypot(x-40.7,z+72.8)<8.72;
    if(b.id==='chunhui')return Math.hypot(x-b.x,z-b.z)<4.07;
    if(b.id==='office')return Math.hypot(x,z+33)<13;
    return Math.hypot(x-b.x,z-b.z)<4;
  }
  atOutdoorGoal.p={x:0,z:0};
  return {byId,atOutdoorGoal};
})()`, { console, Math, JSON });

const posts = [...friends.matchAll(/\{name:'([^']+)',where:'([^']+)',zone:'([^']+)',x:(-?[\d.]+),z:(-?[\d.]+),spot:'([^']+)'/g)];
assert.equal(posts.length, 4, 'four classmates, four posts');
for (const [, name, where, , x, z, spot] of posts) {
  assert.ok(reached.byId[spot], name + ' needs a spot the guide can aim at');
  reached.atOutdoorGoal.p = { x: +x, z: +z };
  assert.ok(reached.atOutdoorGoal(reached.byId[spot]), name + ' must stand where the guide can reach');
  assert.ok(friends.includes("where:'" + where + "'"), name + ' needs a place name for the hint');
}

// --- the interaction --------------------------------------------------------
assert.ok(bonds.includes('function worldInfo()'), 'the diary must tell the campus who is waiting');
assert.ok(bonds.includes('worldInfo,'), 'worldInfo has to be exported');
assert.ok(friends.includes('classPostcards.worldInfo()'), 'the campus reads the diary state');
assert.ok(hud.includes('campusFriends.sceneOf(nearPerson.name)'), 'the E key must offer the classmate');
assert.ok(hud.includes('campusFriends.notice()'), 'the HUD must say who is waiting');
assert.ok(fx.includes('campusFriends.waiting(w.name)'), 'a waiting classmate needs a marker');
assert.ok(fx.includes('campusFriends.isFriend(w.name)'), 'the story cast is marked before the crowd');
assert.ok(friends.includes("questFX.banner('✦','遇见新同学'"), 'meeting somebody has to be an event');
assert.ok(friends.includes('walkGuide.to('), 'the game must be able to walk the player to her');

// --- the loop, with a stubbed diary -----------------------------------------
const ctx = {
  console, Math, JSON,
  classPostcards: {
    worldInfo: () => [{
      name: '林溪', index: 0, state: 'meet', step: 1, pending: true, letter: '',
      started: true, canAsk: false, canMeet: false, dates: 0, dateReady: false
    }],
    choose: i => { ctx.chosen = i; }
  },
  questFX: { banner: (...a) => { ctx.banner = a; } },
  progress: { social: 0 },
  save: () => {},
  walkGuide: { to: (...a) => { ctx.route = a; } },
  routeStop: null
};
const campusFriends = vm.runInNewContext(friends + '\n;campusFriends', ctx);
assert.equal(campusFriends.roster.length, 4);
assert.ok(campusFriends.isFriend('林溪'), '林溪 is part of the campus cast');
assert.ok(!campusFriends.isFriend('子轩'), 'a passer-by is not part of the cast');
assert.ok(campusFriends.waiting('林溪'), 'a pending note means she is waiting');
const notice = campusFriends.notice();
assert.ok(notice && notice.name === '林溪', 'the hint must point at the classmate who waits');
assert.match(campusFriends.objective(), /林溪/, 'the objective names her');
assert.ok(campusFriends.guide(), 'the guide can be aimed at her');
assert.deepEqual(ctx.route.slice(0, 3), ['swan', 0, 0], 'the guide aims at her spot');
assert.ok(campusFriends.sceneOf('林溪').act, 'pressing E must do something');
assert.equal(ctx.chosen, undefined, 'the guide must not open the story by itself');

console.log('PASS campus classmates on the map, reachable posts, E key, markers, route and the diary loop');
