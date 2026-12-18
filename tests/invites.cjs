// Exercise the real invitation state machine without rendering the 3D scene.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../game-source/src/life/meal-invites.js'), 'utf8');
const daily = [
  {a:630,b:670,name:'物理',place:'a'}, {a:675,b:730,name:'午餐',place:'food'},
  {a:1005,b:1045,name:'班会',place:'a'}, {a:1050,b:1110,name:'晚餐',place:'food2'}
];
const storage = new Map();
let date = 30, shared = 0, tones = 0;
const game = {
  day:0,time:410,schoolYear:1,daynames:['周一','周二','周三','周四','周五'],
  week:Array(5).fill(daily),progress:{social:0,card:300},menu:'',activeB:null,activeF:0,
  byId:{a:{id:'a',kind:'school'},food:{id:'food',kind:'food',name:'二饭'},food2:{id:'food2',kind:'food',name:'一饭'}},
  document:{hidden:false},listening:{active:()=>false},festival:{active:false},air:null,
  seniorBoard:{interval:()=>date},chapterPath:{friendMeal(){shared++}},
  getItem:k=>JSON.parse(storage.get(k) || 'null'),putItem:(k,v)=>storage.set(k,JSON.stringify(v)),
  destination:(_,slot)=>({level:slot.level??1,room:slot.room??2}),roomAt:()=>game.room,
  walkGuide:{dinner(q){game.journey=q;game.closeMenu()}},
  reachTable(){const {place,level,room}=game.journey;game.activeB=game.byId[place];game.activeF=level;game.room=room},
  setCampusTime(d,m){game.day=d;game.time=m},
  novel:{show(){game.menu='novel'}},
  modal(key){game.menu=key},closeMenu(){game.menu=''},meal(){game.menu='meal'},
  $:()=>({insertAdjacentHTML(){}}),btn:()=>'',characterBadge:()=>'',fmt:String,toast(){},tone(){tones++}
};
const load = globals => vm.runInNewContext(source + '\nmealInvites', globals);
const invites = load(game);
function at(day, minute, expected) {
  game.setCampusTime(day, minute);
  assert.equal(invites.summary().alert, expected, `day ${day}, minute ${minute}`);
}
for (let d = 0; d < 5; d++) {
  for (const [start,end] of [[670,730],[1045,1110]]) {
    at(d,start-1,false); at(d,start,true); at(d,end-1,true); at(d,end,false);
  }
}
at(0,410,false);
invites.open(); invites.skip();
assert.equal(game.time,670);
invites.tick();
assert.equal(tones,0, 'Do not interrupt a modal');
game.closeMenu(); invites.tick();
const signal = tones;
invites.tick();
assert.equal(tones,signal, 'Do not repeat a reminder');
invites.open(); invites.reply(2);
at(0,685,false);
invites.open(); invites.reply(0);
assert.equal(game.activeB,null,'Accepting starts a walk, never teleports');
game.reachTable();invites.open();invites.reply(0);
assert.equal(game.menu,'meal');
assert.equal(shared,0, 'Accepting is not eating');
game.closeMenu();
at(0,690,true);
invites.open(); invites.reply(1);
assert.equal(game.activeB,game.byId.food);
invites.note('lesson'); assert.equal(shared,0);
invites.note('meal'); invites.note('meal');
assert.equal(shared,1);
assert.equal(game.progress.social,2);
at(0,670,false);
assert.equal(load({...game}).summary().alert,false, 'Reload retains completed meals');
at(0,1045,true);
invites.open(); invites.reply(3);
at(0,1050,false);
at(1,670,true);
date--;
at(0,670,true);

game.week[0]=[
  {a:700,b:740,name:'数学',place:'a'}, {a:750,b:810,name:'午饭',place:'food2',level:2,room:3},
  {a:1050,b:1090,name:'语文',place:'a'}
];
at(0,739,false); at(0,740,true);
invites.open(); invites.reply(0);
game.reachTable();
assert.deepEqual([game.activeB,game.activeF,game.room],[game.byId.food2,2,3]);
game.room=1; invites.note('meal'); assert.equal(shared,1);
game.room=3; invites.note('meal'); assert.equal(shared,2);
at(0,1089,false); at(0,1090,true);
for(const [index,name,role] of [[1,'大哥','兄弟'],[3,'小v','闺蜜']]){
  date--;
  invites.select(index);invites.reply(0);
  const person=invites.companion();
  assert.equal(person.name,name);
  assert.equal(person.role,role);
  assert.equal(load({...game}).companion().name,name);
  invites.open();invites.reply(3);
  assert.equal(invites.companion(),null);
}
console.log('PASS meal invitations, timetable changes, cancellation, persisted rewards and rollover');
