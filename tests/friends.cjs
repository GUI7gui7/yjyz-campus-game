// Exercise the road conversations and callbacks without WebGL or browser APIs.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname, '../game-source/src/', file), 'utf8');
const sim = read('core/sim.js'), menus = read('ui/menus.js');
const roster = sim.slice(sim.indexOf('const walkers='), sim.indexOf('const studentPool='));
const board = menus.slice(menus.indexOf('const friendBoard='), menus.indexOf('function currentInvite()'));
let scene, visits=0, slot={a:500,place:'a'};
const world = {
  progress:{chats:[]},day:0,time:410,schoolYear:1,now:()=>slot,isRecess:s=>s.name==='课间',seniorBoard:{interval:()=>273},
  byId:{a:{kind:'school'},food:{kind:'food'},court:{},lib:{},track:{},swan:{},d1:{},pool:{},food2:{}},yearProfile:()=>({school:'a',dorm:'d1'}),
  novel:{show:s=>{scene=s}},save(){},closeMenu(){},finishChat(){visits++}
};
const load = () => vm.runInNewContext(roster+board+'\n({friendBoard,campusNicknames,studentName,names})',{...world});
const pick = i => scene.choices[i][1]();
const {studentName,campusNicknames,names}=load();
assert.equal(Object.keys(campusNicknames).length,5);
const topics=new Set();
for(let i=0;i<265;i++) {
  if(!campusNicknames[i]) {assert.equal(studentName(i),names[i%names.length]);continue}
  const pupil={i,name:studentName(i)};
  load().friendBoard.talk(pupil);pick(0);topics.add(scene.title);pick(i%2);scene.next();
  assert.equal(world.progress.smallTalk[i].answer,i%2);
  world.progress=JSON.parse(JSON.stringify(world.progress));
  load().friendBoard.talk(pupil);pick(0);
  assert.equal(scene.lines.length,2,'Return visit recalls the previous decision');
}
assert.equal(visits,5);assert.equal(topics.size,5);
// First meetings, two different replies and two distinct follow-ups per person.
const cast=[...names.map((name,i)=>({name,i})),...Object.keys(campusNicknames).map(id=>({name:studentName(+id),i:+id}))];
const greet = new Set(), titles = new Set(), personas = new Set();
const callers=['林溪','周遥','许棠','陆扬'];
world.result=(_,minutes)=>assert.equal(minutes,5);
for(const actor of [...cast,...callers.map(name=>({name}))]) {
  const call=()=> {
    const {friendBoard}=load();
    if(actor.i===undefined)friendBoard.call(callers.indexOf(actor.name));
    else friendBoard.talk(actor);
    assert.equal(scene.actor,actor.name);
  };
  const replies = new Set(), callbacks = new Set();
  for(const index of [0,1]) {
    world.progress={chats:[]};
    call();greet.add(scene.lines[0][1]);personas.add(scene.title.split(' · ')[1]);
    const greeting=scene.lines[0][1];
    pick(0);titles.add(scene.title);assert.equal(scene.choices.length,2);
    pick(index);replies.add(scene.lines[1][1]);scene.next();
    world.progress=JSON.parse(JSON.stringify(world.progress));
    call();assert.notEqual(scene.lines[0][1],greeting,'Repeat encounters use a different greeting');
    pick(0);assert.equal(scene.lines.length,2);callbacks.add(scene.lines[0][1]);
  }
  assert.equal(replies.size,2,actor.name);
  assert.equal(callbacks.size,2,actor.name);
}
for(const collection of [greet,titles,personas])assert.equal(collection.size,25);
world.progress={chats:[],smallTalk:{0:{topic:'dawn',answer:1}}};
load().friendBoard.talk({i:0,name:studentName(0)});pick(0);
assert.match(scene.lines[0][1],/帽子/,'Older actor-ID saves are remembered');
pick(1);scene.next();
const periods = new Set();
for(const minute of [410,490,515,720,800,1040,1210]) {
  world.time=minute;load().friendBoard.talk({i:16,name:studentName(16)});pick(0);periods.add(scene.title);
  assert.equal(scene.lines.length,2,'Same classmate on a different path remembers our talk');
}
assert.equal(periods.size,7);
slot.name='课间';world.time=580;
load().friendBoard.talk({i:0,name:studentName(0)});pick(0);
assert.equal(scene.title,'下课铃后','Honor a custom recess in a classroom');
world.progress={};world.day=0;
const rumor=name=>{
  const {friendBoard}=load();
  if(callers.includes(name))friendBoard.call(callers.indexOf(name));
  else friendBoard.talk(cast.find(w=>w.name===name));
  return scene.choices.findIndex(([s])=>s.startsWith('群聊 · '));
};
const hear=name=>{
  const i=rumor(name);assert.ok(i>=0,name);
  pick(i);
  const title=scene.title;
  pick(0);scene.next();
  world.progress=JSON.parse(JSON.stringify(world.progress));
  assert.equal(rumor(name),-1,'Do not repeat '+title);
  return title;
};
pick(rumor('小v'));assert.match(scene.lines[0][1],/康神开播了？真的假的/);
scene.back(); // cancelling does not consume a topic
assert.equal(hear('小v'),'康神开播了？');
assert.equal(rumor('周遥'),-1,'No duplicate stream gossip on the same day');
world.day++;
assert.equal(hear('周遥'),'康神的试音');
assert.equal(hear('阿乐'),'顺路的水');
assert.equal(hear('小程'),'下课铃延迟');
slot.name='语文';
for(const [mins,name] of [[410,'舍'],[550,'丁真'],[700,'阿杰'],[710,'阿源'],[790,'小晴'],[1050,'许棠'],[1200,'晓雨']]){
  world.time=mins;hear(name)
}
assert.equal(rumor('陆扬'),-1);
world.progress.brother={rounds:1};
assert.equal(hear('陆扬'),'赛后发布会');
world.progress.broadcast={takes:{sound:{value:'ducks'},cover:{value:'photo'}}};
assert.equal(hear('分志'),'最后一名逆袭');
assert.equal(hear('林溪'),'合影显眼包');
world.day++;
assert.equal(rumor('分志'),-1,'A specific story milestone is discussed only once');
world.progress.broadcast.takes.sound.value='sport';
assert.equal(hear('周遥'),'球场原声');
console.log('PASS 25 voices, 50 personal outcomes, old saves, seven times, 15 local jokes with event and day awareness');
