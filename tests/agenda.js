// A spotlight or fair tile selected at the gate can only set a route. Walk
// along the same arrow as the player, including the stairs to the fireworks.
const chapterPath={finished:()=>true,note(){}},dormLife={practiced:()=>false,rehearse(){}};
const bedtime={room:()=>{
 const p=yearProfile();
 return {b:byId[p.dorm],level:p.dormLevel,room:p.dormRoom}
}};
const air=false,portraitPaused=false,character={costume:-1};
function closeMenu(){menu=''}
function toast(){}
function btn(){return ''}
function modal(key){menu=key}
function esc(v){return v}
function start(){started=true}
const pose=()=>[P.x,P.y,P.z,P.yaw,P.pitch];
function follow(action,site,expected){
 const before=pose(),when=time;
 action();
 assert.deepEqual(pose(),before,'choosing an event moved the player');
 assert.equal(when,time,'the clock changed before arrival');
 assert.equal(routeStop?.place,site,expected);
 for(let j=0;j<7200;j++){
  if(j%30===0)walkGuide.update();
  const guide=walkGuide.guidance();
  if(guide.here)return;
  const heading=guide.angle-P.yaw;
  walkTo(P.x+sin(heading)*.092,P.z);
  walkTo(P.x,P.z-cos(heading)*.092);
  updateLayer()
 }
 assert.fail(expected+' blocked at '+pose()+' heading to '+routeStop.at)
}
const planSites=[
 ['a','walk','track','a'],
 ['swan','swan','court','d3'],
 ['a','zhuangyuan','pool','a'],
 ['lake','walk','volley','walk'],
 ['a','track','walk','a']
];
const spotsSeen=new Set();
Object.assign(P,{x:8.7,y:0,z:22.4});
schoolFair.enter(3);
assert(!fair.wall(P.x,P.z),'The stage must not appear around a player');
assert(walkTo(8.7,22.49));
for(let d=0;d<5;d++){
 for(const [n,t] of [410,675,850,1140].entries()){
  go('entry');setCampusTime(d,t);
  const q=campusAgenda.current();
  spotsSeen.add(q.title);assert(q.period&&q.next&&q.detail);
  assert(campusAgenda.card().includes(q.title));
  if(n===3&&d%2===0)assert.equal(q.title,['月考','期中考','期末考'][d/2]);
  follow(campusAgenda.join,planSites[d][n],q.title);
  console.log('PASS spotlight',q.period,q.title)
 }
}
assert.equal(spotsSeen.size,20);
setCampusTime(0,850);
assert.equal(campusAgenda.current().done,false);
schoolFair.score('run','14 秒 · 62 分');
assert.equal(campusAgenda.current().done,true);
changeSchoolYear(2);
assert.equal(campusAgenda.current().done,false,'Grades must keep separate event scores');
useCustomWeek(true);
week[0][2]={name:'月考',a:460,b:500,place:'c',level:3,room:2};
setCampusTime(0,460);term.study();
assert.equal(campusAgenda.current().title,'月考');
go('entry');
follow(campusAgenda.join,'c','custom 月考');
assert.equal(roomAt(activeB),2);assert.equal(activeF,3);
setCampusTime(0,1140);
assert.notEqual(campusAgenda.current().title,'月考');
for(const i of [2,3,0]){
 follow(()=>schoolFair.enter(i),'walk','fair '+i);
 const before=pose();
 walkGuide.use();
 assert.equal(menu,'events');
 assert.deepEqual(pose(),before,'Entering a stall moved the player')
}
follow(festival.night,'lab1','fireworks');
assert.equal(activeF,4);
assert.equal(roomAt(activeB),0);
const beforeShow=pose();walkGuide.use();
assert.equal(festival.active,true);
assert.deepEqual(pose(),beforeShow);
console.log('PASS walk to custom exam, sale, cosplay, stage and fireworks');
